"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpCircle, Image as ImageIcon, Info, Zap } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";

export default function CaptureReportPage() {
  const router = useRouter();
  const galleryRef = useRef<HTMLInputElement>(null);
  const [flashOn, setFlashOn] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [capturing, setCapturing] = useState(false);

  async function handleCapture(fileName = "Captured_Lab_Report.jpg") {
    if (capturing) return;
    setCapturing(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: "camera",
          fileName,
          markerKey: "vitamin_d",
          needsReview: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.data?.id) {
        router.push(`/records/processing/${json.data.id}`);
      }
    } finally {
      setCapturing(false);
    }
  }

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/records/add" showGreeting={false} />

      <div className="px-4 pb-6">
        <div className="flex items-center justify-between text-[13px] py-1">
          <button
            type="button"
            onClick={() => router.push("/records/add")}
            className="text-[#6b7378] font-medium hover:text-[#22282b] cursor-pointer"
          >
            Cancel
          </button>
          <span className="text-[15px] font-semibold text-[#22282b]">
            Capture report
          </span>
          <button
            type="button"
            onClick={() => setFlashOn((f) => !f)}
            className={`font-medium flex items-center gap-1 cursor-pointer ${
              flashOn ? "text-[#0a7779]" : "text-[#6b7378]"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {flashOn ? "Flash on" : "Flash off"}
          </button>
        </div>

        <div className="mt-2">
          <h1 className="text-[22px] font-bold text-[#22282b] leading-tight">
            Fit the full report in the frame
          </h1>
          <p className="text-[12px] text-[#6b7378] mt-1">
            Keep the page flat, steady and well lit.
          </p>
        </div>

        {/* Camera viewfinder frame matching Figma 89:5964 */}
        <div
          className={`mt-4 relative rounded-[24px] border-2 border-[#22282b]/75 bg-[#caccc9] p-3 shadow-[0_8px_24px_rgba(20,41,43,0.12)] transition ${
            flashOn ? "ring-4 ring-[#fde68a]/60" : ""
          }`}
        >
          <div className="relative bg-[#f4f4ee] rounded-[18px] px-5 py-8 min-h-[340px] flex flex-col justify-center overflow-hidden">
            <div className="animate-scan-beam absolute left-3 right-3 top-4 h-0.5 bg-gradient-to-r from-transparent via-[#0a7779]/65 to-transparent pointer-events-none" />

            <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#6b7378] pb-3 border-b border-[#e3e3e0]">
              HEALTH REPORT
            </p>

            <div className="mt-4 space-y-5 text-[11px] text-[#6b7378]">
              {["Parameter", "Test result", "Reference range", "Unit", "Lab note"].map(
                (label) => (
                  <div key={label} className="flex items-center justify-between gap-4">
                    <span className="shrink-0">{label}</span>
                    <span className="h-2.5 w-[55%] rounded-full bg-[#e3e3e0]" />
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 bg-[#efefec] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#6b7378]">
          <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
          <span>Avoid glare, shadows and cut-off edges.</span>
        </div>

        {showTips ? (
          <div className="mt-3 bg-[#e3f3f2] border border-[#0a7779]/25 rounded-[12px] p-3 text-[12px] text-[#086567]">
            Place your printed lab sheet on a contrasting dark surface, align all
            four corners inside the frame, and keep units &amp; reference ranges legible.
          </div>
        ) : null}

        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleCapture(f.name);
          }}
        />

        {/* Shutter bar */}
        <div className="mt-5 flex items-center justify-around">
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex flex-col items-center gap-1 text-[11px] text-[#6b7378] hover:text-[#22282b] min-w-[56px] cursor-pointer"
          >
            <ImageIcon className="w-5 h-5" />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            onClick={() => handleCapture()}
            disabled={capturing}
            aria-label="Capture health report photo"
            className="w-[68px] h-[68px] rounded-full border-[3px] border-[#0a7779] p-1 flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-60"
          >
            <span className="w-full h-full rounded-full bg-[#0a7779] block" />
          </button>

          <button
            type="button"
            onClick={() => setShowTips((s) => !s)}
            className="flex flex-col items-center gap-1 text-[11px] text-[#6b7378] hover:text-[#22282b] min-w-[56px] cursor-pointer"
          >
            <HelpCircle className="w-5 h-5" />
            <span>Tips</span>
          </button>
        </div>
      </div>
    </PhoneShell>
  );
}
