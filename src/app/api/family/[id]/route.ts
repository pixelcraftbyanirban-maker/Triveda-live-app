import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { updateFamilyMember } from "@/lib/db";

const PatchFamilySchema = z.object({
  canViewReports: z.boolean().optional(),
  canOrganiseRecords: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = PatchFamilySchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }
    const updated = updateFamilyMember(id, parsed.data);
    if (!updated) {
      return jsonError(404, "NOT_FOUND", "Family member not found");
    }
    return NextResponse.json({ data: updated });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
