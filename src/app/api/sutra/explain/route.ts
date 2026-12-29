import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { getMarkerSummaries, getReportById } from "@/lib/db";
import type { MarkerKey, SutraExplanation } from "@/lib/types";

const ExplainSchema = z.object({
  reportId: z.string().trim().optional(),
  markerKey: z.enum(["iron", "calcium", "vitamin_d", "haemoglobin"]).optional(),
});

const MARKER_GUIDES: Record<
  MarkerKey,
  {
    whatThisMeans: string;
    whatSutraCantConfirm: string;
    whenToSpeakWithClinician: string;
    questions: string[];
  }
> = {
  vitamin_d: {
    whatThisMeans:
      "25-Hydroxy Vitamin D reflects how much Vitamin D your body currently stores to support calcium absorption, bone strength, and immune balance. It is an educational metric — not a diagnosis.",
    whatSutraCantConfirm:
      "Symptoms, sun exposure, dietary intake, and current supplements all matter. SUTRA cannot confirm deficiency severity or recommend dosage.",
    whenToSpeakWithClinician:
      "Share this reading with a qualified clinician if your value sits below the lab's stated reference range or if you experience persistent fatigue or bone discomfort.",
    questions: [
      "Does my current 25-OH Vitamin D level align with my target for this season?",
      "Should we recheck this marker in 8–12 weeks alongside serum calcium?",
      "Are there dietary or lifestyle steps appropriate for my health history?",
    ],
  },
  haemoglobin: {
    whatThisMeans:
      "Haemoglobin measures the oxygen-carrying protein inside your red blood cells. Labs report it alongside a gender- and age-specific reference interval.",
    whatSutraCantConfirm:
      "Hydration status, menstrual history, iron stores (ferritin), and overall clinical context cannot be inferred from a single number alone.",
    whenToSpeakWithClinician:
      "Speak with a clinician if your haemoglobin falls outside your lab's printed interval or if you notice unusual tiredness, dizziness, or shortness of breath.",
    questions: [
      "Should my haemoglobin be reviewed alongside ferritin and red cell indices?",
      "Is this reading a stable baseline for me?",
    ],
  },
  iron: {
    whatThisMeans:
      "Serum Iron measures circulating iron bound to transferrin at the time of blood draw. Levels naturally fluctuate across the day and after meals.",
    whatSutraCantConfirm:
      "Fasting timing, recent supplements, and ferritin reserves aren't captured by serum iron alone.",
    whenToSpeakWithClinician:
      "Discuss with a clinician if your result is consistently below or above the lab's reference interval.",
    questions: [
      "Was this sample taken fasting, and should we compare it with ferritin or TIBC?",
      "How does this trend compare with my earlier blood count reports?",
    ],
  },
  calcium: {
    whatThisMeans:
      "Total Serum Calcium measures calcium circulating in your blood, essential for bone structure, nerve signalling, and muscle function.",
    whatSutraCantConfirm:
      "Albumin levels, Vitamin D status, and parathyroid balance influence how a clinician interprets calcium.",
    whenToSpeakWithClinician:
      "Consult your healthcare professional if values fall outside the reporting lab's reference limits.",
    questions: [
      "Should this calcium reading be interpreted with my albumin and Vitamin D?",
      "When would you suggest my next routine check?",
    ],
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ExplainSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const report = parsed.data.reportId
      ? getReportById(parsed.data.reportId)
      : null;

    const targetKey: MarkerKey =
      parsed.data.markerKey ??
      report?.parameters?.[0]?.markerKey ??
      "vitamin_d";

    const summaries = getMarkerSummaries("all");
    const summary = summaries.find((m) => m.markerKey === targetKey);
    const guide = MARKER_GUIDES[targetKey];

    const latestVal = summary?.latestValue ?? null;
    const low = summary?.refLow ?? 30;
    const high = summary?.refHigh ?? 100;

    let statusLabel = "Within displayed range";
    let positionRatio = 0.5;
    let howThisCompares =
      "Use the reference range printed by your reporting laboratory for comparison.";

    if (latestVal !== null) {
      const span = Math.max(high - low, 1);
      positionRatio = Math.min(0.92, Math.max(0.08, (latestVal - (low - span * 0.35)) / (span * 1.7)));
      if (latestVal < low) {
        statusLabel = "Below the laboratory reference interval";
        howThisCompares = `${summary?.markerName} is ${latestVal} ${summary?.unit}, which is below the stated reference (${summary?.refDisplay}).${summary?.previousValue !== null ? ` Previous reading was ${summary?.previousValue} ${summary?.unit}.` : ""}`;
      } else if (latestVal > high) {
        statusLabel = "Above the laboratory reference interval";
        howThisCompares = `${summary?.markerName} is ${latestVal} ${summary?.unit}, above the stated reference (${summary?.refDisplay}).`;
      } else {
        statusLabel = "Within displayed range";
        howThisCompares = `${summary?.markerName} is ${latestVal} ${summary?.unit}, sitting within the laboratory reference (${summary?.refDisplay}).`;
      }
    }

    const explanation: SutraExplanation = {
      reportId: report?.id,
      markerKey: targetKey,
      markerName: summary?.markerName ?? "Vitamin D",
      testTitle: report?.title ?? `${summary?.markerName ?? "Vitamin D"} Test`,
      reportDate:
        report?.reportDate ?? summary?.latestDate ?? "12 November 2026",
      recordedValue:
        latestVal !== null
          ? `${latestVal} ${summary?.unit}`
          : "No recorded reading yet",
      refRange: summary?.refDisplay ?? "As printed on report",
      positionRatio,
      statusLabel,
      inSimpleTerms:
        latestVal !== null
          ? `Your recorded ${summary?.markerName} is ${latestVal} ${summary?.unit}. ${statusLabel}.`
          : "This example result shows how SUTRA places your value against your lab's stated reference interval.",
      whatThisMeans: guide.whatThisMeans,
      howThisCompares,
      whatSutraCantConfirm: guide.whatSutraCantConfirm,
      whenToSpeakWithClinician: guide.whenToSpeakWithClinician,
      questionsForClinician: guide.questions,
      whatNext:
        "Review the original report and discuss it with a qualified healthcare professional.",
    };

    return NextResponse.json({ data: explanation });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
