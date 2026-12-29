"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, Info, Maximize2, X } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { HealthReport, MarkerKey } from "@/lib/types";

const MARKER_OPTIONS: Array<{ key: MarkerKey; label: string; defaultUnit: string }> = [
  { key: "vitamin_d", label: "Vitamin D", defaultUnit: "ng/mL" },
  { key: "iron", label: "Iron", defaultUnit: "µg/dL" },
  { key: "calcium", label: "Calcium", defaultUnit: "mg/dL" },
  { key: "haemoglobin", label: "Haemoglobin", defaultUnit: "g/dL" },
];

export default function VerifyReportDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<HealthReport | null>(null);
  const [markerKey, setMarkerKey] = useState<MarkerKey>("vitamin_d");
  const [valueInput, setValueInput] = useState("");
  const [unitInput, setUnitInput] = useState("ng/mL");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/reports/${params.id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) {
          setReport(res.data);
          const firstParam = res.data.parameters?.[0];
          if (firstParam) {
            setMarkerKey(firstParam.markerKey || "vitamin_d");
            setUnitInput(firstParam.unit || "ng/mL");
            if (firstParam.value !== null && firstParam.value !== undefined) {
              setValueInput(String(firstParam.value));
            }
          }
        }
      })
      .catch(() => {});
  }, [params.id]);

  const targetParam = report?.parameters?.[0];
  const selectedMarkerLabel =
    MARKER_OPTIONS.find((m) => m.key === markerKey)?.label || "Extracted parameter";

  async function handleConfirm(skipForNow = false) {
    setError(null);
    let numericVal: number | null = null;
    if (!skipForNow) {
      const parsed = Number(valueInput);
      if (!valueInput.trim() || Number.isNaN(parsed) || parsed < 0) {
        setError(
          "Enter the numeric value printed on your report, or choose Leave blank for now."
        );
        return;
      }
      numericVal = parsed;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/reports/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId: targetParam?.id,
          markerKey,
          value: numericVal,
          unit: unitInput,
          skipForNow,
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        setError(j?.error?.message || "Unable to save verified value.");
        return;
      }
      router.push("/records");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader
        backHref={`/records/processing/${params.id}`}
        backLabel="Back to processing"
        showLogo={false}
        showGreeting={false}
      />

      <div className="px-4 pb-8">
        <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase">
          REPORT REVIEW
        </p>
        <h1 className="text-[26px] font-bold text-[#22282b] leading-tight mt-1">
          Check one report detail
        </h1>
        <p className="text-[13px] text-[#6b7378] mt-1">
          One value wasn&apos;t clear. Check it against your original report.
        </p>

        <div className="mt-4 bg-[#e3f3f2] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#6b7378]">
          <AlertCircle className="w-4 h-4 text-[#0a7779] shrink-0" />
          <span>Please verify the highlighted field before saving.</span>
        </div>

        {/* Original Report Reference */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.04)]">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#6b7378]">
              ORIGINAL REPORT · REFERENCE
            </p>
            {report?.imageDataUrl ? (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0a7779] hover:underline cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" /> Zoom image
              </button>
            ) : null}
          </div>

          <div className="mt-2.5 bg-[#f7f7f5] rounded-[12px] p-3.5 border border-[#efefec]">
            {report?.imageDataUrl ? (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="w-full block rounded-[10px] overflow-hidden border border-[#e3e3e0] mb-3 cursor-pointer"
                aria-label="Inspect captured report image"
              >
                <img
                  src={report.imageDataUrl}
                  alt="Captured report document"
                  className="w-full max-h-[180px] object-cover"
                />
              </button>
            ) : (
              <>
                <p className="text-[11px] font-bold tracking-wide uppercase text-[#22282b] pb-2 border-b border-[#e3e3e0]">
                  LABORATORY REPORT
                </p>
                <div className="flex items-center justify-between py-2.5 border-b border-[#e3e3e0] text-[12px]">
                  <span className="text-[#6b7378]">
                    {selectedMarkerLabel}: [as printed]
                  </span>
                  <span className="font-semibold text-[#22282b]">[unclear]</span>
                </div>
              </>
            )}
            <p className="text-[11px] text-[#6b7378]">
              Compare the value and unit with this document ({report?.fileName || "report"}).
            </p>
          </div>
        </div>

        {/* Orange-outlined Value to Check */}
        <div className="mt-4 bg-white border-[1.5px] border-[#ea6f3a] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(234,111,58,0.08)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#6b7378]">
              VALUE TO CHECK
            </p>
            <select
              aria-label="Select parameter"
              value={markerKey}
              onChange={(e) => {
                const next = e.target.value as MarkerKey;
                setMarkerKey(next);
                const opt = MARKER_OPTIONS.find((m) => m.key === next);
                if (opt) setUnitInput(opt.defaultUnit);
              }}
              className="text-[11px] font-semibold text-[#086567] bg-[#e3f3f2] rounded-full px-2.5 py-0.5 border border-[#cfe8e7] cursor-pointer"
            >
              {MARKER_OPTIONS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[15px] font-bold text-[#22282b] mt-1">
            {selectedMarkerLabel}
          </p>

          <div className="mt-3 flex items-center border-[1.5px] border-[#ea6f3a] rounded-[12px] px-3.5 h-[48px] bg-white focus-within:ring-2 focus-within:ring-[#ea6f3a]/25">
            <input
              type="number"
              step="0.1"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              placeholder="Enter value (e.g. 28)"
              aria-label="Enter verified parameter value"
              className="w-full bg-transparent text-[15px] text-[#22282b] placeholder:text-[#6b7378] focus:outline-none"
            />
            <span className="text-[12px] font-semibold text-[#0a7779] shrink-0 ml-2">
              Edit
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px] mt-3">
            <div className="flex items-center gap-2 text-[#6b7378]">
              <span>Unit:</span>
              <input
                type="text"
                value={unitInput}
                onChange={(e) => setUnitInput(e.target.value)}
                aria-label="Unit"
                className="w-20 px-2 py-0.5 rounded border border-[#e3e3e0] text-[#22282b] font-medium bg-[#f7f7f5]"
              />
            </div>
            <span className="font-semibold text-[#22282b]">
              Confirm from report
            </span>
          </div>

          <p className="text-[11px] text-[#6b7378] mt-2 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#ea6f3a] shrink-0" />
            Enter the value exactly as printed. Don&apos;t guess.
          </p>
        </div>

        {error ? (
          <p role="alert" className="mt-3 text-[12px] font-medium text-[#b44b1e]">
            {error}
          </p>
        ) : null}

        <div className="mt-5 space-y-2.5">
          <BrandButton
            fullWidth
            loading={saving}
            onClick={() => handleConfirm(false)}
          >
            Confirm value &amp; continue
          </BrandButton>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleConfirm(true)}
            className="w-full py-2.5 text-[13px] font-semibold text-[#6b7378] hover:text-[#22282b] transition cursor-pointer"
          >
            Leave blank for now
          </button>
          <p className="text-[11px] text-[#6b7378] text-center">
            Review this value before the report is marked verified.
          </p>
        </div>
      </div>

      {/* Captured image zoom lightbox */}
      {zoomOpen && report?.imageDataUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-40 bg-[#14292b]/85 flex flex-col p-4"
        >
          <div className="flex items-center justify-between text-white mb-2">
            <span className="text-[13px] font-semibold truncate">
              {report.fileName}
            </span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close image preview"
              className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-auto rounded-[16px] bg-black/40 flex items-center justify-center">
            <img
              src={report.imageDataUrl}
              alt="Full captured report"
              className="max-w-full h-auto rounded-[12px]"
            />
          </div>
        </div>
      ) : null}
    </PhoneShell>
  );
}
