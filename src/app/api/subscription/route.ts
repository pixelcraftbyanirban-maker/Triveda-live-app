import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { updateUserProfile } from "@/lib/db";

const SubscribeSchema = z.object({
  plan: z.enum(["annual_premium", "free"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const now = new Date();
    const renewal = new Date(now);
    renewal.setFullYear(renewal.getFullYear() + 1);

    const formatNice = (d: Date) =>
      d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

    const profile =
      parsed.data.plan === "annual_premium"
        ? updateUserProfile({
            sutraPlan: "annual_premium",
            sutraActivatedAt: formatNice(now),
            sutraRenewalAt: formatNice(renewal),
          })
        : updateUserProfile({
            sutraPlan: "free",
            sutraActivatedAt: null,
            sutraRenewalAt: null,
          });

    return NextResponse.json({ data: profile });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
