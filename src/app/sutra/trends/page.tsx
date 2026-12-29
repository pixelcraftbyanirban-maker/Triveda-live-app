"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { MarkerKey, MarkerSummary } from "@/lib/types";

const MARKER_PILLS: Array<{ key: MarkerKey; label: string }> = [
  { key: "vitamin_d", label: "Vitamin D" },
  { key: "haemoglobin", label: "Haemoglobin" },
  { key: "calcium", label: "Calcium" },
  { key: "iron", label: "Iron" },
];

const RANGES: Array<{ id: "3m" | "6m" | "1y" | "all"; label: string }> = [
  { id: "3m", label: "3 months" },
  { id: "6m", label: "6 months" },
  { id: "1y", label: "1 year" },
  { id: "all", label: "All" },
];

export default function SutraTrendsPage() {
  const [markerKey, setMarkerKey] = useState<MarkerKey>("vitamin_d");
  const [range, setRange] = useState<"3m" | "6m" | "1y" | "all">("6m");
  const [markers, setMarkers] = useState<MarkerSummary[]>([]);

  useEffect(() => {
    fetch(`/api/markers?range=${range}`)
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res?.data?.markers)) {
          setMarkers(res.data.markers);
        }
      })
      .catch(() => {});
  }, [range]);

  const current = markers.find((m) => m.markerKey === markerKey);
  const readings = current?.readings ?? [];
  const latest = current?.latestValue;
  const previous = current?.previousValue;
  const delta = current?.changeDelta;
  const unit = current?.unit || "ng/mL";

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader showGreeting />

      <div className="px-4 pb-8">
        {/* Header card matching Figma 144:4257 */}
        <div className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.05)]">
          <div className="flex items-center justify-between">
            <Link
              href="/sutra/clarity"
              aria-label="Back to clarity"
              className="w-9 h-9 rounded-full bg-[#f7f7f5] border border-[#e3e3e0] flex items-center justify-center text-[#22282b]"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#e3f3f2] text-[#086567] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" /> TRIVEDA Sync · SUTRA
              </span>
              <img
                src="/assets/sutra-avatar.png"
                alt="SUTRA"
                className="w-9 h-9 rounded-full border border-[#cde6e4]"
              />
            </div>
          </div>

          <h2 className="text-[22px] font-bold text-[#22282b] mt-3">
            Your health trends
          </h2>
          <p className="text-[12px] text-[#6b7378] mt-0.5">
            See how your recorded results change over time.
          </p>
        </div>

        {/* Marker Pills */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {MARKER_PILLS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMarkerKey(m.key)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold border whitespace-nowrap transition cursor-pointer ${
                markerKey === m.key
                  ? "bg-[#0a7779] text-white border-[#0a7779]"
                  : "bg-white text-[#22282b] border-[#e3e3e0]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Timeframe Segmented Bar */}
        <div className="mt-3 bg-white border border-[#e3e3e0] rounded-[16px] p-1.5 grid grid-cols-4 gap-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`py-2 rounded-[12px] text-[12px] font-semibold transition cursor-pointer ${
                range === r.id
                  ? "bg-[#e3f3f2] text-[#086567]"
                  : "text-[#6b7378] hover:text-[#22282b]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Trend Over Time Card */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[20px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[18px] font-bold text-[#22282b]">
                {current?.markerName || "Vitamin D"} over time
              </h3>
              <p className="text-[11px] text-[#6b7378] mt-0.5">
                Recorded compatible lab data
              </p>
            </div>
            <span className="bg-[#e3f3f2] text-[#086567] text-[11px] font-semibold px-2.5 py-1 rounded-full">
              {readings.length} {readings.length === 1 ? "report" : "reports"}
            </span>
          </div>

          <div className="mt-3.5 bg-[#f7f7f5] border border-[#e3e3e0] rounded-[14px] p-3 grid grid-cols-3 gap-2">
            <div>
              <p className="text-[11px] text-[#6b7378]">Latest</p>
              <p className="text-[16px] font-bold text-[#22282b] mt-0.5">
                {latest !== null && latest !== undefined ? `${latest} ${unit}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6b7378]">Previous</p>
              <p className="text-[16px] font-bold text-[#22282b] mt-0.5">
                {previous !== null && previous !== undefined
                  ? `${previous} ${unit}`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6b7378]">Change</p>
              <p className="text-[16px] font-bold text-[#0a7779] mt-0.5">
                {delta !== null && delta !== undefined
                  ? `${delta >= 0 ? "+" : ""}${delta} ${unit}`
                  : "—"}
              </p>
            </div>
          </div>

          {/* Chart Box */}
          <div className="mt-3.5 bg-[#f7f7f5] border border-[#e3e3e0] rounded-[16px] p-3.5">
            <div className="flex items-center justify-between text-[11px] text-[#6b7378] mb-2">
              <span>
                {current?.markerName || "Vitamin D"} ({unit})
              </span>
              <span>Sample readings</span>
            </div>

            {readings.length > 0 ? (
              <DetailedTrendChart readings={readings} unit={unit} />
            ) : (
              <p className="text-[12px] text-[#6b7378] py-8 text-center">
                No readings in this date range. Try selecting &ldquo;All&rdquo;.
              </p>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <Link href="/records" className="flex-1">
              <BrandButton variant="outline" fullWidth size="sm" className="h-[40px]">
                View records
              </BrandButton>
            </Link>
            <Link href="/sutra/premium" className="flex-1">
              <BrandButton fullWidth size="sm" className="h-[40px]">
                SUTRA Premium
              </BrandButton>
            </Link>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}

function DetailedTrendChart({
  readings,
  unit,
}: {
  readings: Array<{ id: string; value: number; recordedAt: string }>;
  unit: string;
}) {
  const vals = readings.map((r) => r.value);
  const minVal = Math.floor(Math.min(...vals, 0));
  const maxVal = Math.ceil(Math.max(...vals, 30) * 1.15);
  const span = Math.max(maxVal - minVal, 1);

  const w = 310;
  const h = 145;
  const leftPad = 28;
  const rightPad = 26;
  const topPad = 26;
  const bottomPad = 28;

  const pts = readings.map((r, i) => {
    const x =
      readings.length === 1
        ? w / 2
        : leftPad + (i / (readings.length - 1)) * (w - leftPad - rightPad);
    const y =
      h -
      bottomPad -
      ((r.value - minVal) / span) * (h - topPad - bottomPad);
    return { ...r, x, y };
  });

  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[155px] overflow-visible">
      {[0, 0.33, 0.66, 1].map((t, idx) => {
        const y = h - bottomPad - t * (h - topPad - bottomPad);
        const label = Math.round(minVal + t * span);
        return (
          <g key={idx}>
            <line x1={leftPad} y1={y} x2={w - 8} y2={y} stroke="#e3e3e0" />
            <text x="4" y={y + 3} className="fill-[#6b7378] text-[9px]">
              {label}
            </text>
          </g>
        );
      })}

      {pts.length > 1 ? (
        <path
          d={d}
          fill="none"
          stroke="#0a7779"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : null}

      {pts.map((p, idx) => {
        const isLast = idx === pts.length - 1;
        return (
          <g key={p.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={isLast ? 5.5 : 5}
              fill={isLast ? "#0a7779" : "#ffffff"}
              stroke="#0a7779"
              strokeWidth="2.5"
            />
            <rect
              x={Math.min(w - 66, Math.max(leftPad, p.x - 30))}
              y={Math.max(2, p.y - 24)}
              width="62"
              height="16"
              rx="6"
              fill={isLast ? "#144b4d" : "#ffffff"}
              stroke={isLast ? "#144b4d" : "#e3e3e0"}
            />
            <text
              x={Math.min(w - 35, Math.max(leftPad + 31, p.x))}
              y={Math.max(13, p.y - 13)}
              textAnchor="middle"
              className={`text-[9px] font-semibold ${
                isLast ? "fill-white" : "fill-[#22282b]"
              }`}
            >
              {p.value} {unit}
            </text>
            <text
              x={p.x}
              y={h - 6}
              textAnchor="middle"
              className={`text-[9px] ${
                isLast ? "fill-[#22282b] font-semibold" : "fill-[#6b7378]"
              }`}
            >
              {p.recordedAt}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
