import type { MarkerKey, ReportCategory } from "./types";

export interface ExtractedReportFields {
  title?: string;
  category?: ReportCategory;
  labName?: string;
  reportDate?: string;
  markerKey?: MarkerKey;
  extractedValue?: number | null;
  unit?: string;
  notes?: string;
}

/**
 * Extracts structured lab fields from a captured report image when a vision
 * API key (GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY / OPENAI_API_KEY) is
 * configured. Returns null gracefully when no key is available.
 */
export async function extractReportFromImage(
  imageDataUrl: string
): Promise<ExtractedReportFields | null> {
  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;

  const mimeType = match[1];
  const base64Data = match[2];

  const prompt = `You are a medical lab-report OCR assistant. Inspect this photographed/scanned lab report image and return ONLY valid JSON with:
{
  "title": string (e.g. "Vitamin D Test" or "Complete Blood Count"),
  "category": "Blood" | "Vitamin" | "Diagnostic",
  "labName": string (laboratory name printed on header, or "Diagnostic Laboratory"),
  "reportDate": string (YYYY-MM-DD if visible),
  "markerKey": "vitamin_d" | "iron" | "calcium" | "haemoglobin",
  "extractedValue": number | null (primary numeric result if clearly legible, else null),
  "unit": string (e.g. "ng/mL", "µg/dL", "mg/dL", "g/dL"),
  "notes": string (1-sentence summary of what is visible)
}`;

  const geminiKey =
    process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inlineData: { mimeType, data: base64Data } },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string") {
          return JSON.parse(text) as ExtractedReportFields;
        }
      }
    } catch {
      // Fallback below
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: imageDataUrl } },
              ],
            },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content;
        if (typeof text === "string") {
          return JSON.parse(text) as ExtractedReportFields;
        }
      }
    } catch {
      // Fallback below
    }
  }

  return null;
}
