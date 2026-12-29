import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { resetDemoDatabase } from "@/lib/db";

const ResetSchema = z.object({
  mode: z.enum(["seeded", "empty"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }
    const profile = resetDemoDatabase(parsed.data.mode);
    return NextResponse.json({ data: profile });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
