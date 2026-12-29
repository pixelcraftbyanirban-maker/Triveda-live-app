"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { HealthReport } from "@/lib/types";

export default function ProcessingReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<HealthReport | null>(null);
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    fetch(`/api/reports/${params.id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) setReport(res.data);
      })
      .catch(() => {});

    const t1 = setTimeout(() => setStage(2), 650);
    const t2 = setTimeout(() => setStage(3), 1350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [params.id]);

  const progressPct = stage === 1 ? "38%" : stage === 2 ? "72%" : "100%";

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/records/add" showGreeting={false} />

      <div className="px-4 pb-8">
        <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase">
          HEALTH RECORDS
        </p>
        <h1 className="text-[26px] font-bold text-[#22282b] leading-tight mt-1">
          Preparing your report
        </h1>
        <p className="text-[13px] text-[#6b7378] mt-1">
          We&apos;re reading your report. You&apos;ll review details before saving
        </p>

        {/* Uploaded file card */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.05)] flex items-center gap-3.5">
          {report?.imageDataUrl ? (
            <img
              src={report.imageDataUrl}
              alt="Captured report thumbnail"
              className="w-[54px] h-[64px] rounded-[10px] border border-[#e3e3e0] object-cover shrink-0"
            />
          ) : (
            <div className="w-[54px] h-[64px] rounded-[10px] bg-[#efefec] border border-[#e3e3e0] p-2 flex flex-col justify-between shrink-0">
              <span className="text-[9px] font-bold text-[#086567] uppercase">
                {report?.sourceType === "pdf" ? "PDF" : "SCAN"}
              </span>
              <div className="space-y-1">
                <div className="h-1 bg-[#d6d6d2] rounded-full" />
                <div className="h-1 bg-[#d6d6d2] rounded-full w-4/5" />
                <div className="h-1 bg-[#d6d6d2] rounded-full w-3/5" />
              </div>
            </div>
          )}

          <div className="min-w-0">
            <p className="text-[15px] font-bold text-[#22282b]">
              Uploaded health report
            </p>
            <p className="text-[12px] text-[#6b7378] truncate mt-0.5">
              {report?.fileName || "Document selected"}
            </p>
            <p className="text-[12px] font-semibold text-[#0a7779] mt-0.5">
              Received successfully
            </p>
          </div>
        </div>

        {/* Processing steps card */}
        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.05)]">
          <p className="text-[15px] font-bold text-[#22282b]">
            Processing steps
          </p>

          <div className="mt-3 h-1.5 w-full bg-[#efefec] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0a7779] rounded-full transition-all duration-500"
              style={{ width: progressPct }}
            />
          </div>

          <div className="mt-4 space-y-4">
            <StepRow
              title="Upload complete"
              subtitle="Your document has been received."
              state="complete"
            />
            <StepRow
              title="Reading report"
              subtitle="Finding text, values and units."
              state={stage >= 3 ? "complete" : stage === 2 ? "active" : "waiting"}
            />
            <StepRow
              title="Checking extracted details"
              subtitle="You'll review the information before saving."
              state={stage === 3 ? "active" : "waiting"}
            />
          </div>
        </div>

        <div className="mt-4 bg-[#e3f3f2] rounded-[12px] px-4 py-3 flex items-center gap-2 text-[12px] text-[#6b7378]">
          <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
          <span>Your original report stays available for reference.</span>
        </div>

        <p className="text-[11px] text-[#6b7378] mt-3">
          This may take a moment. You can keep this screen open.
        </p>

        <div className="mt-5">
          <BrandButton
            fullWidth
            onClick={() => router.push(`/records/verify/${params.id}`)}
          >
            Confirm value &amp; continue
          </BrandButton>
        </div>
      </div>
    </PhoneShell>
  );
}

function StepRow({
  title,
  subtitle,
  state,
}: {
  title: string;
  subtitle: string;
  state: "complete" | "active" | "waiting";
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-6 h-6 rounded-full shrink-0 ${
            state === "complete"
              ? "bg-[#0a7779]"
              : state === "active"
                ? "bg-[#e3f3f2] border-2 border-[#0a7779] animate-pulse"
                : "bg-[#efefec]"
          }`}
        />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-[#22282b]">{title}</p>
          <p className="text-[11px] text-[#6b7378]">{subtitle}</p>
        </div>
      </div>
      <span
        className={`text-[12px] font-semibold shrink-0 ${
          state === "complete" ? "text-[#0a7779]" : "text-[#6b7378]"
        }`}
      >
        {state === "complete"
          ? "Complete"
          : state === "active"
            ? "Ready"
            : "Waiting"}
      </span>
    </div>
  );
}
