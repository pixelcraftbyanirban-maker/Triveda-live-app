import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import {
  addSutraMessage,
  clearSutraMessages,
  getMarkerSummaries,
  getUserProfile,
  listReports,
  listSutraMessages,
} from "@/lib/db";
import type { MarkerSummary, SutraChatMessage, UserProfile } from "@/lib/types";

const ChatPostSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  reportId: z.string().trim().optional(),
});

function buildSystemContext(
  profile: UserProfile,
  markers: MarkerSummary[],
  reportSummaryLines: string[]
): string {
  const markerLines = markers.map((m) =>
    m.latestValue !== null
      ? `- ${m.markerName}: ${m.latestValue} ${m.unit} (Ref: ${m.refDisplay}, Status: ${m.status}, Previous: ${
          m.previousValue !== null ? `${m.previousValue} ${m.unit}` : "none"
        }, Date: ${m.latestDate})`
      : `- ${m.markerName}: No recorded reading yet (Ref: ${m.refDisplay})`
  );

  return `You are SUTRA, the warm, calm, plain-language health-report AI companion inside Triveda Sync.
User profile:
- Name: ${profile.name}
- Preferred language: ${profile.language} (reply in English unless the user writes in Bengali/Hindi or asks for that language)
- Gender: ${profile.gender}, DOB: ${profile.dob}, Blood group: ${profile.bloodGroup}

Latest Vitality Triad & Haemoglobin readings from saved reports:
${markerLines.join("\n")}

Recent saved reports:
${reportSummaryLines.length > 0 ? reportSummaryLines.join("\n") : "- No reports saved yet."}

Rules:
1. Give practical, empathetic, real-life explanations of lab terms, units, trends, and daily nutrition/lifestyle habits (e.g., sunlight & dietary Vitamin D, iron + vitamin C absorption, calcium timing, hydration before blood draws).
2. Always reference the user's actual numbers and laboratory reference ranges above when relevant.
3. NEVER diagnose a condition, prescribe medication/dosage, or claim to replace a clinician. Always remind the user to confirm treatment or supplement plans with a qualified healthcare professional.
4. Keep responses concise, structured with short bullet points when helpful, and easy to read on a 412px mobile screen.`;
}

async function tryCloudLlm(
  systemPrompt: string,
  history: SutraChatMessage[],
  userMessage: string
): Promise<{ reply: string; provider: string } | null> {
  const geminiKey =
    process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (geminiKey) {
    try {
      const contents = [
        ...history.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: userMessage }] },
      ];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.trim()) {
          return { reply: text.trim(), provider: "gemini-2.5-flash" };
        }
      }
    } catch {
      // Fall through to OpenAI or grounded assistant
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const messages = [
        { role: "system", content: systemPrompt },
        ...history.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: "user", content: userMessage },
      ];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content;
        if (typeof text === "string" && text.trim()) {
          return { reply: text.trim(), provider: "openai-gpt-4o-mini" };
        }
      }
    } catch {
      // Fall through
    }
  }

  return null;
}

function generateSutraAssistantReply(
  question: string,
  profile: UserProfile,
  markers: MarkerSummary[],
  reportCount: number
): string {
  const q = question.toLowerCase();
  const vitD = markers.find((m) => m.markerKey === "vitamin_d");
  const iron = markers.find((m) => m.markerKey === "iron");
  const calc = markers.find((m) => m.markerKey === "calcium");
  const hb = markers.find((m) => m.markerKey === "haemoglobin");

  const firstName = profile.name.split(" ")[0] || "Kalpana";

  if (q.includes("vitamin d") || q.includes("vit d") || q.includes("sun")) {
    if (vitD && vitD.latestValue !== null) {
      const deltaText =
        vitD.changeDelta !== null
          ? `That is up ${vitD.changeDelta >= 0 ? "+" : ""}${vitD.changeDelta} ${vitD.unit} from your previous reading (${vitD.previousValue} ${vitD.unit}).`
          : "";
      return `Hi ${firstName} — your latest **Vitamin D** is **${vitD.latestValue} ${vitD.unit}** (${vitD.latestDate}), compared to the lab reference **${vitD.refDisplay}**. ${deltaText}\n\n• **What it means in daily life:** Vitamin D helps your body absorb calcium and supports energy, muscle comfort, and immunity.\n• **Everyday habits:** 15–20 minutes of gentle morning sunlight plus fortified dairy, mushrooms, egg yolks, or fatty fish can support levels alongside clinical advice.\n• **Next step:** Ask your clinician whether your upward trend should be rechecked in 8–12 weeks.\n\n_SUTRA supports understanding — it does not diagnose or prescribe._`;
    }
  }

  if (q.includes("iron") || q.includes("haemoglobin") || q.includes("hemoglobin") || q.includes("anemia") || q.includes("tired") || q.includes("fatigue")) {
    const ironTxt =
      iron?.latestValue !== null && iron
        ? `**Iron:** ${iron.latestValue} ${iron.unit} (Ref: ${iron.refDisplay})`
        : "Iron: not recorded yet";
    const hbTxt =
      hb?.latestValue !== null && hb
        ? `**Haemoglobin:** ${hb.latestValue} ${hb.unit} (Ref: ${hb.refDisplay})`
        : "Haemoglobin: not recorded yet";
    return `Here is what your saved blood records show:\n• ${ironTxt}\n• ${hbTxt}\n\n• **Real-life tip:** Iron absorption improves when paired with Vitamin C (amla, lemon, oranges, bell peppers) and separated by ~1 hour from tea or coffee.\n• **When to talk to a doctor:** If fatigue, dizziness, or shortness of breath persists—even when numbers sit near the reference border—your clinician can also check **ferritin** (stored iron).\n\n_Guidance only, not a medical diagnosis._`;
  }

  if (q.includes("calcium") || q.includes("bone")) {
    const calcTxt =
      calc?.latestValue !== null && calc
        ? `Your latest **Calcium** is **${calc.latestValue} ${calc.unit}** (Ref: ${calc.refDisplay}, recorded ${calc.latestDate}), which sits within the lab's displayed range.`
        : "You don't have a saved Calcium reading yet.";
    return `${calcTxt}\n\n• **How it works together:** Calcium works closely with **Vitamin D**${
      vitD?.latestValue !== null && vitD ? ` (currently ${vitD.latestValue} ${vitD.unit})` : ""
    } for bone and muscle function.\n• **Everyday foods:** Curd/yogurt, paneer, ragi, sesame seeds, tofu, and leafy greens.\n\n_Review any supplement changes with your clinician._`;
  }

  if (q.includes("food") || q.includes("diet") || q.includes("eat") || q.includes("meal")) {
    return `Based on your Vitality Triad (${
      vitD?.latestValue ? `Vitamin D ${vitD.latestValue} ${vitD.unit}, ` : ""
    }${iron?.latestValue ? `Iron ${iron.latestValue} ${iron.unit}, ` : ""}${
      calc?.latestValue ? `Calcium ${calc.latestValue} ${calc.unit}` : "no markers yet"
    }):\n• **For Vitamin D:** Morning sunlight, fortified milk/plant milk, mushrooms exposed to UV, or eggs/fish.\n• **For Iron:** Lentils, spinach, chickpeas, dates, or lean meats paired with lemon/citrus (Vitamin C).\n• **For Calcium:** Curd, ragi, almonds, and sesame.\n\n_Ask your doctor or dietitian before starting high-dose supplements._`;
  }

  if (q.includes("doctor") || q.includes("clinician") || q.includes("question") || q.includes("visit") || q.includes("appointment")) {
    return `Here are 3 practical questions you can take to your next clinician visit:\n1. My **Vitamin D** moved from ${vitD?.previousValue ?? "—"} to **${vitD?.latestValue ?? "—"} ${vitD?.unit ?? "ng/mL"}** — what target range makes sense for me?\n2. Should we compare my **Iron (${iron?.latestValue ?? "—"} ${iron?.unit ?? "µg/dL"})** and **Haemoglobin (${hb?.latestValue ?? "—"} ${hb?.unit ?? "g/dL"})** with a ferritin check?\n3. When should I repeat my next routine panel?\n\n_SUTRA prepares you for your visit; your clinician confirms care._`;
  }

  if (q.includes("summary") || q.includes("compare") || q.includes("trend") || q.includes("report") || q.includes("health")) {
    return `Hi ${firstName}, you currently have **${reportCount} saved ${
      reportCount === 1 ? "report" : "reports"
    }** in Triveda:\n• **Vitamin D:** ${
      vitD?.latestValue !== null && vitD
        ? `${vitD.latestValue} ${vitD.unit} (${vitD.status === "below" ? "below ref " + vitD.refDisplay : "within ref"})`
        : "Not added yet"
    }\n• **Iron:** ${
      iron?.latestValue !== null && iron
        ? `${iron.latestValue} ${iron.unit} (${iron.status})`
        : "Not added yet"
    }\n• **Calcium:** ${
      calc?.latestValue !== null && calc
        ? `${calc.latestValue} ${calc.unit} (${calc.status})`
        : "Not added yet"
    }\n• **Haemoglobin:** ${
      hb?.latestValue !== null && hb
        ? `${hb.latestValue} ${hb.unit} (${hb.status})`
        : "Not added yet"
    }\n\nAsk me about any specific marker, everyday food tips, lab units, or questions for your doctor!`;
  }

  return `I'm **SUTRA**, your Triveda health-report assistant. Looking at your ${reportCount} saved ${
    reportCount === 1 ? "report" : "reports"
  }${
    vitD?.latestValue !== null && vitD
      ? ` (including Vitamin D at **${vitD.latestValue} ${vitD.unit}** and Iron at **${iron?.latestValue ?? "—"} ${iron?.unit ?? "µg/dL"}**)`
      : ""
  }, I can help you with:\n• Plain-language meanings of your lab parameters & reference ranges\n• Everyday food and sunlight/lifestyle habits for Iron, Calcium & Vitamin D\n• Questions to ask at your next clinician appointment\n\nWhat would you like to understand first?`;
}

export async function GET() {
  try {
    const messages = listSutraMessages();
    const hasCloudAi = Boolean(
      process.env.GEMINI_API_KEY ||
        process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
        process.env.OPENAI_API_KEY
    );
    return NextResponse.json({
      data: messages,
      meta: {
        mode: hasCloudAi ? "cloud-ai" : "sutra-grounded",
      },
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load SUTRA chat");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ChatPostSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const profile = getUserProfile();
    const markers = getMarkerSummaries("all");
    const reports = listReports();
    const history = listSutraMessages();

    const userMsg = addSutraMessage("user", parsed.data.message, "user");

    const reportLines = reports
      .slice(0, 5)
      .map(
        (r) =>
          `- ${r.title} (${r.reportDate}, ${r.labName}): ${(r.parameters ?? [])
            .map((p) => `${p.markerName}=${p.value ?? "unclear"} ${p.unit}`)
            .join(", ")}`
      );
    const systemPrompt = buildSystemContext(profile, markers, reportLines);

    const cloud = await tryCloudLlm(
      systemPrompt,
      history,
      parsed.data.message
    );

    const replyText =
      cloud?.reply ||
      generateSutraAssistantReply(
        parsed.data.message,
        profile,
        markers,
        reports.length
      );
    const provider = cloud?.provider || "sutra-grounded";

    const assistantMsg = addSutraMessage("assistant", replyText, provider);

    return NextResponse.json(
      {
        data: {
          userMessage: userMsg,
          assistantMessage: assistantMsg,
        },
      },
      { status: 201 }
    );
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}

export async function DELETE() {
  try {
    clearSutraMessages();
    return NextResponse.json({ data: { cleared: true } });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to clear SUTRA chat");
  }
}
