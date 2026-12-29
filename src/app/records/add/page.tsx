"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, FileCheck2, FileText, Info } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { compressImageFileToDataUrl } from "@/lib/image-capture";
import type { MarkerKey, ReportSourceType } from "@/lib/types";

export default function AddReportPage() {
  const router = useRouter();
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function submitUpload(
    sourceType: ReportSourceType,
    fileName: string,
    markerHint?: MarkerKey,
    imageDataUrl?: string | null
  ) {
    setUploading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          fileName,
          markerKey: markerHint,
          ...(imageDataUrl ? { imageDataUrl } : {}),
          needsReview: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.data?.id) {
        router.push(`/records/processing/${json.data.id}`);
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
    sourceType: ReportSourceType
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (sourceType === "gallery" && file.type.startsWith("image/")) {
      const dataUrl = await compressImageFileToDataUrl(file);
      await submitUpload(sourceType, file.name, undefined, dataUrl);
      return;
    }
    await submitUpload(sourceType, file.name);
  }

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/" showGreeting />

      <div className="px-4 pb-8 mt-1">
        <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase">
          HEALTH RECORDS
        </p>
        <h2 className="text-[26px] font-bold text-[#22282b] leading-tight mt-1">
          Add a health report
        </h2>
        <p className="text-[13px] text-[#6b7378] mt-1">
          Choose how to add your report. Review it before saving
        </p>

        {/* Hidden real file pickers */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileChange(e, "gallery")}
        />
        <input
          ref={pdfInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => handleFileChange(e, "pdf")}
        />

        <div className="mt-5 space-y-3.5">
          <Link
            href="/records/capture"
            className="flex items-center justify-between bg-[#0a7779] hover:bg-[#086567] text-white rounded-[16px] px-4 py-4 shadow-[0_6px_16px_rgba(10,119,121,0.2)] transition"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 shrink-0" />
              <span className="text-[15px] font-semibold">Take a photo</span>
            </div>
            <Camera className="w-5 h-5 shrink-0" />
          </Link>

          <button
            type="button"
            disabled={uploading}
            onClick={() => galleryInputRef.current?.click()}
            className="w-full flex items-center justify-between bg-[#0a7779] hover:bg-[#086567] text-white rounded-[16px] px-4 py-4 shadow-[0_6px_16px_rgba(10,119,121,0.2)] transition cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 shrink-0" />
              <span className="text-[15px] font-semibold">
                Upload from your gallery
              </span>
            </div>
            <FileCheck2 className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            disabled={uploading}
            onClick={() => pdfInputRef.current?.click()}
            className="w-full flex items-center justify-between bg-[#0a7779] hover:bg-[#086567] text-white rounded-[16px] px-4 py-4 shadow-[0_6px_16px_rgba(10,119,121,0.2)] transition cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 shrink-0" />
              <span className="text-[15px] font-semibold">Choose a PDF</span>
            </div>
            <FileText className="w-5 h-5 shrink-0" />
          </button>
        </div>

        {/* Instant sample upload helper for fast testing */}
        <div className="mt-3 flex items-center justify-between text-[12px] px-1">
          <span className="text-[#6b7378]">Don&apos;t have a file handy?</span>
          <button
            type="button"
            disabled={uploading}
            onClick={() =>
              submitUpload("pdf", "City_Lab_VitaminD_Report.pdf", "vitamin_d")
            }
            className="font-semibold text-[#0a7779] hover:underline cursor-pointer"
          >
            {uploading ? "Uploading..." : "Use sample lab PDF →"}
          </button>
        </div>

        <div className="mt-5 bg-[#efefec] rounded-[14px] px-4 py-3.5 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-[#22282b]">
              A quick note before you upload
            </p>
            <p className="text-[12px] text-[#6b7378] mt-0.5">
              Use a clear, complete report. Keep the original for reference.
            </p>
          </div>
        </div>

        <p className="mt-4 flex items-center gap-2 text-[12px] text-[#6b7378]">
          <span className="w-2 h-2 rounded-full bg-[#0a7779] shrink-0" />
          Your report stays in your account. You control family access.
        </p>
      </div>
    </PhoneShell>
  );
}
