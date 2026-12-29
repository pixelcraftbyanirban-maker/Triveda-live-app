"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronLeft } from "lucide-react";
import { TrivedaLogo } from "./TrivedaLogo";
import { getStrings } from "@/lib/i18n";
import type { AppLanguage } from "@/lib/types";

interface AppHeaderProps {
  userName?: string;
  language?: AppLanguage;
  showGreeting?: boolean;
  backHref?: string;
  backLabel?: string;
  showLogo?: boolean;
  unreadCount?: number;
}

export function AppHeader({
  userName = "Kalpana Sarkar",
  language = "en",
  showGreeting = true,
  backHref,
  backLabel,
  showLogo = true,
  unreadCount = 0,
}: AppHeaderProps) {
  const router = useRouter();
  const strings = getStrings(language);
  const initial = (userName.trim()[0] || "K").toUpperCase();

  return (
    <header className="px-4 pt-3 pb-2">
      <div className="flex items-center justify-between min-h-[56px]">
        <div className="flex items-center gap-1.5">
          {backHref !== undefined ? (
            <button
              type="button"
              onClick={() => (backHref ? router.push(backHref) : router.back())}
              aria-label={backLabel || "Go back"}
              className="flex items-center gap-1 min-h-[44px] min-w-[44px] -ml-2 px-2 rounded-xl text-[#22282b] hover:bg-[#e3f3f2]/60 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 shrink-0" />
              {backLabel ? (
                <span className="text-[13px] font-medium text-[#6b7378]">
                  {backLabel}
                </span>
              ) : null}
            </button>
          ) : null}
          {showLogo ? <TrivedaLogo size="sm" /> : null}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full bg-white border border-[#e3e3e0] flex items-center justify-center text-[#086567] hover:bg-[#e3f3f2] transition"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 ? (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ea6f3a]"
              />
            ) : null}
          </Link>
          <Link
            href="/profile"
            aria-label="My Profile"
            className="w-10 h-10 rounded-full bg-[#e3f3f2] border border-[#cde6e4] flex items-center justify-center text-[15px] font-semibold text-[#086567] hover:bg-[#d3ecea] transition"
          >
            {initial}
          </Link>
        </div>
      </div>

      {showGreeting ? (
        <div className="mt-1">
          <h1 className="text-[22px] font-bold tracking-[-0.01em] text-[#22282b] leading-[1.25]">
            {strings.greeting(userName)}
          </h1>
          <p className="text-[13px] text-[#6b7378] mt-0.5">{strings.subtitle}</p>
        </div>
      ) : null}
    </header>
  );
}
