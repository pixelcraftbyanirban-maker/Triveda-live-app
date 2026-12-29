import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { getUserProfile, updateUserProfile, verifyAuthOtp } from "@/lib/db";

const VerifyOtpSchema = z.object({
  sessionToken: z.string().trim().min(4),
  otpCode: z.string().trim().min(4).max(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VerifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const ok = verifyAuthOtp(parsed.data.sessionToken, parsed.data.otpCode);
    if (!ok) {
      return jsonError(401, "INVALID_OTP", "Verification code did not match. Try 123456.");
    }

    updateUserProfile({ onboardingCompleted: true });
    const profile = getUserProfile();

    const response = NextResponse.json({ data: { verified: true, profile } });
    response.cookies.set("triveda_session", parsed.data.sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
