import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { deleteReport, getReportById, verifyReportDetail } from "@/lib/db";

const PatchReportSchema = z.object({
  readingId: z.string().trim().optional(),
  markerKey: z.enum(["iron", "calcium", "vitamin_d", "haemoglobin"]).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  value: z.number().finite().min(0).max(5000).nullable(),
  unit: z.string().trim().min(1).max(24).optional(),
  skipForNow: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const report = getReportById(id);
  if (!report) {
    return jsonError(404, "NOT_FOUND", "Health report not found");
  }
  return NextResponse.json({ data: report });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = PatchReportSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const updated = verifyReportDetail(id, parsed.data);
    if (!updated) {
      return jsonError(404, "NOT_FOUND", "Health report not found");
    }
    return NextResponse.json({ data: updated });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const removed = deleteReport(id);
  if (!removed) {
    return jsonError(404, "NOT_FOUND", "Health report not found");
  }
  return NextResponse.json({ data: { deleted: true, id } });
}
