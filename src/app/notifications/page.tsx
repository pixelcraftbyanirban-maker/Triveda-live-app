"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Home,
  Sparkles,
  Lock,
  Compass,
  TrendingUp,
  Users,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { BottomNav } from "@/components/BottomNav";
import type { NotificationItem } from "@/lib/types";

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((json) => {
        if (active && Array.isArray(json?.data)) {
          setItems(json.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    const json = await res.json();
    if (Array.isArray(json?.data)) {
      setItems(json.data);
    }
  }

  async function handleItemClick(item: NotificationItem) {
    if (!item.isRead) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
    }
    router.push(item.actionHref || "/");
  }

  const recent = items.filter((n) => n.bucket === "recent");
  const earlier = items.filter((n) => n.bucket === "earlier");

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <div className="px-4 pt-4 pb-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Back to home"
            className="w-10 h-10 rounded-full bg-white border border-[#e3e3e0] flex items-center justify-center text-[#22282b] hover:bg-[#e3f3f2] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <Link
            href="/profile"
            aria-label="My Profile"
            className="w-10 h-10 rounded-full bg-[#e3f3f2] flex items-center justify-center text-[#086567]"
          >
            <Users className="w-4 h-4" />
          </Link>
        </div>

        <h1 className="text-[26px] font-bold text-[#22282b] mt-4 leading-tight">
          Notifications
        </h1>
        <p className="text-[13px] text-[#6b7378] mt-1">
          Stay updated on your health journey.
        </p>

        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[#22282b]">Recent</h2>
          <button
            type="button"
            onClick={markAllRead}
            className="text-[12px] font-semibold text-[#0a7779] hover:underline cursor-pointer"
          >
            Mark all as read
          </button>
        </div>

        {loading ? (
          <div className="mt-3 space-y-3" role="status" aria-label="Loading notifications">
            <div className="h-[92px] rounded-[16px] bg-white border border-[#e3e3e0] animate-pulse" />
            <div className="h-[92px] rounded-[16px] bg-white border border-[#e3e3e0] animate-pulse" />
          </div>
        ) : (
          <>
            <div className="mt-3 space-y-3">
              {recent.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  onClick={() => handleItemClick(item)}
                />
              ))}
            </div>

            {earlier.length > 0 ? (
              <div className="mt-6">
                <h2 className="text-[16px] font-semibold text-[#22282b] mb-3">
                  Earlier
                </h2>
                <div className="space-y-3">
                  {earlier.map((item) => (
                    <NotificationCard
                      key={item.id}
                      item={item}
                      earlierStyle
                      onClick={() => handleItemClick(item)}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </PhoneShell>
  );
}

function NotificationCard({
  item,
  earlierStyle = false,
  onClick,
}: {
  item: NotificationItem;
  earlierStyle?: boolean;
  onClick: () => void;
}) {
  const Icon =
    item.iconType === "report"
      ? Home
      : item.iconType === "sutra"
        ? Sparkles
        : item.iconType === "family"
          ? Lock
          : earlierStyle
            ? TrendingUp
            : Compass;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-[16px] p-4 border transition flex items-start gap-3 cursor-pointer ${
        !item.isRead
          ? "bg-[#e3f3f2] border-[#cfe8e7]"
          : "bg-white border-[#e3e3e0] shadow-[0_2px_10px_rgba(20,41,43,0.04)] hover:border-[#0a7779]/50"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
          earlierStyle
            ? "bg-[#efefec] text-[#6b7378]"
            : "text-[#0a7779]"
        }`}
      >
        <Icon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-[14px] font-bold leading-snug ${
              !item.isRead ? "text-[#086567]" : "text-[#22282b]"
            }`}
          >
            {item.title}
          </p>
          {!item.isRead ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0a7779] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#0a7779]" />
              Unread
            </span>
          ) : null}
        </div>
        <p className="text-[12px] text-[#6b7378] mt-1 leading-relaxed">
          {item.body}
        </p>
        <p className="text-[11px] font-semibold text-[#0a7779] mt-2">
          {item.createdLabel}
        </p>
      </div>
    </button>
  );
}
