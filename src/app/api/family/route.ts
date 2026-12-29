import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { createFamilyMember, listFamilyMembers } from "@/lib/db";

const CreateFamilySchema = z.object({
  name: z.string().trim().min(1).max(80),
  relation: z.string().trim().min(1).max(40),
  contact: z.string().trim().min(4).max(120),
  canViewReports: z.boolean().default(false),
  canOrganiseRecords: z.boolean().default(false),
});

export async function GET() {
  try {
    const members = listFamilyMembers();
    return NextResponse.json({ data: members });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load family members");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateFamilySchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }
    const created = createFamilyMember(parsed.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
