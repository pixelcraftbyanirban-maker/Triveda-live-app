import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { createReportWithExtraction, listReports } from "@/lib/db";

const CreateReportSchema = z.object({
  title: z.string().trim().max(120).optional(),
  category: z.enum(["Blood", "Vitamin", "Diagnostic", "Shared"]).optional(),
  labName: z.string().trim().max(120).optional(),
  reportDate: z.string().trim().max(32).optional(),
  sourceType: z.enum(["camera", "gallery", "pdf"]),
  fileName: z.string().trim().min(1).max(200),
  markerKey: z.enum(["iron", "calcium", "vitamin_d", "haemoglobin"]).optional(),
  needsReview: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") ?? undefined;
    const q = searchParams.get("q") ?? undefined;
    const sort =
      searchParams.get("sort") === "oldest" ? "oldest" : "newest";

    const reports = listReports({ category, q, sort });
    return NextResponse.json({
      data: reports,
      meta: { total: reports.length },
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load health reports");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateReportSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const report = createReportWithExtraction(parsed.data);
    return NextResponse.json({ data: report }, { status: 201 });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
