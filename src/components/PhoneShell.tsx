"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RotateCcw, Sparkles, Database, Bell } from "lucide-react";
import { SutraChatWidget } from "./SutraChatWidget";

interface PhoneShellProps {
  children: React.ReactNode;
  bottomNav?: React.ReactNode;
  highContrast?: boolean;
  largeText?: boolean;
  demoMode?: "empty" | "seeded";
  onModeChanged?: () => void;
}

export function PhoneShell({
  children,
  bottomNav,
  highContrast = false,
  largeText = false,
  demoMode = "seeded",
  onModeChanged,
}: PhoneShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [busyMode, setBusyMode] = useState<string | null>(null);
  const showSutraChatFab =
    pathname.startsWith("/sutra") && pathname !== "/sutra/chat";

  async function switchDemoMode(mode: "seeded" | "empty") {
    try {
      setBusyMode(mode);
      await fetch("/api/demo/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      if (onModeChanged) {
        onModeChanged();
      } else {
        router.refresh();
        window.location.href = mode === "empty" ? "/" : "/";
      }
    } finally {
      setBusyMode(null);
    }
  }

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center sm:py-4 sm:px-4">
      {/* Desktop prototype toolbar (hidden on small mobile) */}
      <div className="hidden sm:flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-white/90 border border-[#d7dcd9] shadow-sm text-[11px] text-[#22282b]">
        <span className="font-semibold text-[#086567] flex items-center gap-1 pr-1 border-r border-[#e3e3e0]">
          <Sparkles className="w-3.5 h-3.5" /> Triveda Live
        </span>
        <button
          type="button"
          onClick={() => switchDemoMode("seeded")}
          disabled={busyMode !== null}
          className={`px-2.5 py-1 rounded-full font-medium transition cursor-pointer flex items-center gap-1 ${
            demoMode === "seeded"
              ? "bg-[#0a7779] text-white"
              : "hover:bg-[#e3f3f2] text-[#22282b]"
          }`}
        >
          <Database className="w-3 h-3" />
          {busyMode === "seeded" ? "Loading..." : "Sample Data"}
        </button>
        <button
          type="button"
          onClick={() => switchDemoMode("empty")}
          disabled={busyMode !== null}
          className={`px-2.5 py-1 rounded-full font-medium transition cursor-pointer flex items-center gap-1 ${
            demoMode === "empty"
              ? "bg-[#0a7779] text-white"
              : "hover:bg-[#e3f3f2] text-[#22282b]"
          }`}
        >
          <RotateCcw className="w-3 h-3" />
          {busyMode === "empty" ? "Resetting..." : "Empty State"}
        </button>
        <Link
          href="/onboarding"
          className="px-2.5 py-1 rounded-full font-medium hover:bg-[#e3f3f2] text-[#086567] transition"
        >
          Onboarding
        </Link>
        <Link
          href="/notifications"
          className="px-2 py-1 rounded-full font-medium hover:bg-[#e3f3f2] text-[#086567] transition flex items-center gap-1"
        >
          <Bell className="w-3 h-3" /> Alerts
        </Link>
      </div>

      {/* 412 x 917 Figma Phone Frame */}
      <div
        data-high-contrast={highContrast ? "true" : "false"}
        data-large-text={largeText ? "true" : "false"}
        className="w-full sm:w-[412px] min-h-dvh sm:min-h-0 sm:h-[880px] sm:max-h-[90dvh] bg-[var(--color-bg-surface)] sm:rounded-[30px] sm:border sm:border-[#cfd6d3] sm:shadow-[0_24px_60px_rgba(20,41,43,0.14)] flex flex-col overflow-hidden relative"
      >
        <main className="flex-1 overflow-y-auto overflow-x-hidden phone-scroll">
          {children}
        </main>
        {showSutraChatFab ? <SutraChatWidget /> : null}
        {bottomNav ? <div className="shrink-0">{bottomNav}</div> : null}
      </div>
    </div>
  );
}
