"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, X } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { MarkerKey, MarkerSummary } from "@/lib/types";

const RANGE_OPTIONS: Array<{ id: "all" | "3m" | "6m" | "1y"; label: string }> = [
  { id: "all", label: "All" },
  { id: "3m", label: "3 months" },
  { id: "6m", label: "6 months" },
  { id: "1y", label: "1 year" },
];

const MARKER_LIST: Array<{ key: MarkerKey; label: string }> = [
  { key: "iron", label: "Iron" },
  { key: "vitamin_d", label: "Vitamin D" },
  { key: "calcium", label: "Calcium" },
  { key: "haemoglobin", label: "Haemoglobin" },
];

export default function TrackHealthPage() {
  const [selectedMarker, setSelectedMarker] = useState<MarkerKey>("iron");
  const [range, setRange] = useState<"all" | "3m" | "6m" | "1y">("3m");
  const [markers, setMarkers] = useState<MarkerSummary[]>([]);
  const [consistency, setConsistency] = useState(68);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/markers?range=${range}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (typeof window !== "undefined") {
          const m = new URLSearchParams(window.location.search).get("marker");
          if (
            m === "iron" ||
            m === "calcium" ||
            m === "vitamin_d" ||
            m === "haemoglobin"
          ) {
            setSelectedMarker(m);
          }
        }
        if (Array.isArray(json?.data?.markers)) {
          setMarkers(json.data.markers);
        }
        if (typeof json?.data?.weeklyConsistency === "number") {
          setConsistency(json.data.weeklyConsistency);
        }
      });
    return () => {
      active = false;
    };
  }, [range]);

  const current = markers.find((m) => m.markerKey === selectedMarker);
  const readings = current?.readings ?? [];

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/" backLabel="Back to home" showLogo={false} showGreeting={false} />

      <div className="px-4 pb-8">
        <h1 className="text-[26px] font-bold text-[#22282b] leading-tight">
          Track health
        </h1>
        <p className="text-[12px] text-[#6b7378] mt-1 leading-relaxed">
          Follow recorded results over time. Trends appear when compatible
          reports are available.
        </p>

        <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#6b7378] mt-4">
          CHOOSE AN INDICATOR
        </p>

        {/* Indicator selector bar matching Figma 115:8500 */}
        <div className="mt-2 bg-[#efeaf3] rounded-[24px] px-4 h-[46px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className="flex items-center gap-3 text-[15px] font-medium text-[#22282b] cursor-pointer flex-1 text-left"
          >
            <ArrowLeft className="w-4 h-4 text-[#22282b]" />
            <span>{current?.markerName || "Iron"}</span>
          </button>
          <button
            type="button"
            aria-label="Cycle indicator"
            onClick={() => setPickerOpen((o) => !o)}
            className="text-[#22282b] hover:text-[#0a7779] cursor-pointer p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {pickerOpen ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {MARKER_LIST.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                  setSelectedMarker(m.key);
                  setPickerOpen(false);
                }}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer ${
                  selectedMarker === m.key
                    ? "bg-[#0a7779] text-white border-[#0a7779]"
                    : "bg-white text-[#22282b] border-[#e3e3e0]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        ) : null}

        {/* Timeframe filter pills */}
        <div className="mt-3 flex items-center gap-2">
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition cursor-pointer ${
                  active
                    ? "bg-[#0a7779] text-white border-[#0a7779]"
                    : "bg-white text-[#6b7378] border-[#e3e3e0] hover:border-[#0a7779]/40"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* History + Goal Progress Card */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[20px] p-4 shadow-[0_6px_18px_rgba(20,41,43,0.06)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[#22282b]">
                {current?.markerName || "Iron"} result history
              </h2>
              <p className="text-[12px] text-[#6b7378] mt-0.5">
                {readings.length > 0
                  ? `${readings.length} compatible ${
                      readings.length === 1 ? "reading" : "readings"
                    } · Ref ${current?.refDisplay}`
                  : "No compatible results to plot yet."}
              </p>
            </div>
            {current?.latestValue !== null && current?.latestValue !== undefined ? (
              <div className="text-right">
                <p className="text-[18px] font-bold text-[#086567]">
                  {current.latestValue}
                </p>
                <p className="text-[10px] text-[#6b7378]">{current.unit}</p>
              </div>
            ) : null}
          </div>

          {readings.length > 0 ? (
            <div className="mt-3 bg-[#f7f7f5] rounded-[14px] p-3 border border-[#efefec]">
              <MiniTrendSvg readings={readings} />
            </div>
          ) : null}

          <div className="mt-4 bg-[#f7f7f5] border border-[#e3e3e0] rounded-[16px] p-4">
            <h3 className="text-[15px] font-bold text-[#22282b]">
              Goal progress
            </h3>
            <p className="text-[11px] text-[#6b7378] mt-0.5">
              User-defined, clinically appropriate goal only
            </p>

            <p className="text-[13px] font-medium text-[#22282b] mt-4">
              Weekly consistency
            </p>
            <div className="mt-2 h-3 w-full bg-[#e3f3f2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0a7779] rounded-full transition-all duration-500"
                style={{ width: `${consistency || 68}%` }}
              />
            </div>

            <p className="text-[26px] font-bold text-[#0a7779] mt-2 leading-none">
              {consistency || 68}%
            </p>
            <p className="text-[11px] text-[#6b7378] mt-1">
              Example only — not a health status score
            </p>
          </div>
        </div>

        <div className="mt-4 bg-[#e3f3f2] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-[#6b7378]">
          <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
          <span>
            Only compare compatible tests, units and methods. Lab ranges may
            differ.
          </span>
        </div>

        <div className="mt-4">
          <Link href={`/sutra/explain?markerKey=${selectedMarker}`}>
            <BrandButton fullWidth>Put this report in Sutra</BrandButton>
          </Link>
        </div>
      </div>
    </PhoneShell>
  );
}

function MiniTrendSvg({
  readings,
}: {
  readings: Array<{ id: string; value: number; unit: string; recordedAt: string }>;
}) {
  const values = readings.map((r) => r.value);
  const min = Math.min(...values) * 0.85;
  const max = Math.max(...values) * 1.15;
  const span = Math.max(max - min, 1);
  const w = 310;
  const h = 90;

  const pts = readings.map((r, idx) => {
    const x =
      readings.length === 1
        ? w / 2
        : 24 + (idx / (readings.length - 1)) * (w - 48);
    const y = h - 18 - ((r.value - min) / span) * (h - 36);
    return { x, y, ...r };
  });

  const pathD = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-[96px] overflow-visible"
      role="img"
      aria-label="Marker trend sparkline"
    >
      <line x1="12" y1="20" x2={w - 12} y2="20" stroke="#e3e3e0" strokeDasharray="3 3" />
      <line x1="12" y1="54" x2={w - 12} y2="54" stroke="#e3e3e0" strokeDasharray="3 3" />
      {pts.length > 1 ? (
        <path
          d={pathD}
          fill="none"
          stroke="#0a7779"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : null}
      {pts.map((p) => (
        <g key={p.id}>
          <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#0a7779" strokeWidth="2.5" />
          <text
            x={p.x}
            y={p.y - 10}
            textAnchor="middle"
            className="fill-[#086567] text-[10px] font-semibold"
          >
            {p.value} {p.unit}
          </text>
          <text
            x={p.x}
            y={h - 2}
            textAnchor="middle"
            className="fill-[#6b7378] text-[9px]"
          >
            {p.recordedAt.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  );
}
