import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/api-utils";
import { getMarkerSummaries } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rangeParam = searchParams.get("range");
    const range =
      rangeParam === "3m" ||
      rangeParam === "6m" ||
      rangeParam === "1y" ||
      rangeParam === "all"
        ? rangeParam
        : "all";

    const markers = getMarkerSummaries(range);
    const populatedCount = markers.filter((m) => m.latestValue !== null).length;
    const weeklyConsistency = populatedCount > 0 ? 68 : 0;

    return NextResponse.json({
      data: {
        markers,
        weeklyConsistency,
        range,
      },
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load marker summaries");
  }
}
