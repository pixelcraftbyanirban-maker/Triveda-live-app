import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, validationError } from "@/lib/api-utils";
import { listNotifications, markNotificationsRead } from "@/lib/db";

const PatchNotificationsSchema = z.object({
  id: z.string().trim().optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  try {
    const items = listNotifications();
    const unreadCount = items.filter((n) => !n.isRead).length;
    return NextResponse.json({ data: items, meta: { unreadCount } });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Unable to load notifications");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PatchNotificationsSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }
    const items = markNotificationsRead(parsed.data.markAll ? undefined : parsed.data.id);
    const unreadCount = items.filter((n) => !n.isRead).length;
    return NextResponse.json({ data: items, meta: { unreadCount } });
  } catch {
    return jsonError(400, "INVALID_JSON", "Invalid JSON request body");
  }
}
