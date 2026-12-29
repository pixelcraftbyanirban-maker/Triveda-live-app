import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { getUserProfile, updateUserProfile } from "@/lib/db";

const PatchProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(6).max(24).optional(),
  dob: z.string().trim().min(4).max(32).optional(),
  gender: z.string().trim().min(1).max(32).optional(),
  bloodGroup: z.string().trim().min(1).max(10).optional(),
  language: z.enum(["en", "bn", "hi"]).optional(),
  goals: z
    .array(
      z.enum([
        "keep_organised",
        "understand_values",
        "manage_family",
        "report_reminders",
      ])
    )
    .optional(),
  isRecordOwner: z.boolean().optional(),
  notificationsEnabled: z.boolean().optional(),
  reportRemindersEnabled: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  largeText: z.boolean().optional(),
  onboardingCompleted: z.boolean().optional(),
});

export async function GET() {
  try {
    const profile = getUserProfile();
    return NextResponse.json({ data: profile });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load profile");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PatchProfileSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }
    const updated = updateUserProfile(parsed.data);
    return NextResponse.json({ data: updated });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
