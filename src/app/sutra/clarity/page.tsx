"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Sparkles } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { MarkerKey, MarkerSummary } from "@/lib/types";

export default function SutraClarityPage() {
  const [markerKey, setMarkerKey] = useState<MarkerKey>("vitamin_d");
  const [summary, setSummary] = useState<MarkerSummary | null>(null);

  useEffect(() => {
    let active = true;
    let targetKey: MarkerKey = markerKey;
    if (typeof window !== "undefined") {
      const m = new URLSearchParams(window.location.search).get("marker");
      if (
        m === "iron" ||
        m === "calcium" ||
        m === "vitamin_d" ||
        m === "haemoglobin"
      ) {
        targetKey = m;
      }
    }
    fetch("/api/markers?range=all")
      .then((r) => r.json())
      .then((res) => {
        if (!active) return;
        if (targetKey !== markerKey) setMarkerKey(targetKey);
        const list: MarkerSummary[] = res?.data?.markers ?? [];
        const match = list.find((m) => m.markerKey === targetKey) ?? list[0];
        if (match) setSummary(match);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [markerKey]);

  const readings = summary?.readings ?? [];
  const latestVal = summary?.latestValue ?? 24;
  const prevVal = summary?.previousValue ?? 18;
  const unit = summary?.unit ?? "ng/mL";

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader showGreeting />

      <div className="px-4 pb-8">
        {/* Sub-hero card matching Figma 139:2062 */}
        <div className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.05)]">
          <div className="flex items-center justify-between">
            <Link
              href="/sutra"
              aria-label="Back to SUTRA"
              className="w-9 h-9 rounded-full bg-[#f7f7f5] border border-[#e3e3e0] flex items-center justify-center text-[#22282b] hover:bg-[#e3f3f2]"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#e3f3f2] text-[#086567] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" /> SUTRA AI
              </span>
              <img
                src="/assets/sutra-avatar.png"
                alt="SUTRA Avatar"
                className="w-9 h-9 rounded-full border border-[#cde6e4]"
              />
            </div>
          </div>

          <h2 className="text-[22px] font-bold text-[#22282b] mt-3">
            Your health, made clearer
          </h2>
          <p className="text-[12px] text-[#6b7378] mt-0.5">
            Understand your results with SUTRA.
          </p>
        </div>

        {/* Selected Parameter Card */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[20px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
          <div className="flex items-center justify-between text-[12px] text-[#6b7378]">
            <span>Selected parameter</span>
            <span>{summary?.latestDate || "12 November 2026"}</span>
          </div>

          <p className="text-[18px] font-bold text-[#22282b] mt-1">
            {summary?.markerName || "Vitamin D"}
          </p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-[32px] font-bold text-[#22282b] leading-none">
              {latestVal}
            </span>
            <span className="text-[13px] text-[#6b7378]">{unit}</span>
          </div>

          {/* Indicator trend chart */}
          <div className="mt-4 bg-[#f7f7f5] border border-[#e3e3e0] rounded-[16px] p-3.5">
            <p className="text-[15px] font-bold text-[#22282b]">
              Indicator trend
            </p>
            <p className="text-[11px] text-[#6b7378] mt-0.5">
              Illustrative readings • compatible results only
            </p>

            <svg
              viewBox="0 0 300 100"
              className="w-full h-[108px] mt-2"
              role="img"
              aria-label="Indicator trend chart"
            >
              <line x1="16" y1="22" x2="284" y2="22" stroke="#e3e3e0" />
              <line x1="16" y1="52" x2="284" y2="52" stroke="#e3e3e0" />
              <line x1="16" y1="80" x2="284" y2="80" stroke="#e3e3e0" />
              <path
                d="M 28 70 L 92 50 L 154 60 L 214 35 L 270 22"
                fill="none"
                stroke="#e86a3a"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {[
                { x: 28, y: 60 },
                { x: 92, y: 40 },
                { x: 154, y: 50 },
                { x: 214, y: 26 },
              ].map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r="5" fill="#0a7779" />
              ))}
              <text x="20" y="96" className="fill-[#6b7378] text-[9px]">
                {readings[0]?.recordedAt || "Jun"}
              </text>
              <text x="142" y="96" className="fill-[#6b7378] text-[9px]">
                {readings[1]?.recordedAt || "Aug"}
              </text>
              <text x="242" y="96" className="fill-[#6b7378] text-[9px]">
                {readings[2]?.recordedAt || "Nov"}
              </text>
            </svg>
          </div>

          <div className="mt-3 flex items-center justify-between text-[12px]">
            <span className="text-[#6b7378]">Prev: {prevVal}</span>
            <span className="font-bold text-[#a54318]">
              Current: {latestVal}
            </span>
            <span className="font-semibold text-[#086567]">
              Ref: {summary?.refDisplay || "≥ 30"}
            </span>
          </div>

          <div className="mt-3 bg-[#fdf0ea] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2.5 text-[12px] text-[#a54318]">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              {summary?.status === "within"
                ? "Within the laboratory reference interval"
                : "Below the example laboratory reference interval"}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-[#efefec] grid grid-cols-2 gap-3 text-[12px]">
            <div>
              <p className="text-[#6b7378]">Previous result</p>
              <p className="font-bold text-[#22282b] mt-0.5">
                {prevVal} {unit}
              </p>
            </div>
            <div>
              <p className="text-[#6b7378]">Previous report date</p>
              <p className="font-bold text-[#22282b] mt-0.5">
                {summary?.previousDate || "14 August 2026"}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <Link href="/sutra/trends">
              <BrandButton fullWidth>View health trends</BrandButton>
            </Link>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}
