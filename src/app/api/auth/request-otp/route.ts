import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { createAuthSession } from "@/lib/db";

const RequestOtpSchema = z.object({
  method: z.enum(["phone", "email"]),
  identifier: z.string().trim().min(4).max(120),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const { token, otpCode } = createAuthSession(
      parsed.data.method,
      parsed.data.identifier
    );

    return NextResponse.json(
      {
        data: {
          sessionToken: token,
          method: parsed.data.method,
          identifier: parsed.data.identifier,
          demoOtpHint: otpCode,
        },
      },
      { status: 201 }
    );
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
