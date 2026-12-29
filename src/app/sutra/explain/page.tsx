"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { MarkerKey, SutraExplanation } from "@/lib/types";

const MARKERS: Array<{ key: MarkerKey; label: string }> = [
  { key: "vitamin_d", label: "Vitamin D" },
  { key: "haemoglobin", label: "Haemoglobin" },
  { key: "iron", label: "Iron" },
  { key: "calcium", label: "Calcium" },
];

export default function SutraExplainPage() {
  const router = useRouter();
  const [markerKey, setMarkerKey] = useState<MarkerKey>("vitamin_d");
  const [reportId, setReportId] = useState<string | undefined>(undefined);
  const [explanation, setExplanation] = useState<SutraExplanation | null>(null);
  const [showMoreMeaning, setShowMoreMeaning] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);

  useEffect(() => {
    let active = true;
    let targetMk = markerKey;
    let targetRid = reportId;
    if (typeof window !== "undefined" && !reportId) {
      const sp = new URLSearchParams(window.location.search);
      const mk = sp.get("markerKey") as MarkerKey | null;
      const rid = sp.get("reportId") ?? undefined;
      if (mk && ["vitamin_d", "haemoglobin", "iron", "calcium"].includes(mk)) {
        targetMk = mk;
      }
      if (rid) targetRid = rid;
    }
    fetch("/api/sutra/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId: targetRid, markerKey: targetMk }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (!active) return;
        if (targetMk !== markerKey) setMarkerKey(targetMk);
        if (targetRid && targetRid !== reportId) setReportId(targetRid);
        if (res?.data) setExplanation(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [markerKey, reportId]);

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader
        backHref="/records"
        backLabel="Report details"
        showGreeting
      />

      <div className="px-4 pb-8">
        <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase">
          SUTRA · PREMIUM AI GUIDANCE
        </p>
        <h2 className="text-[26px] font-bold text-[#22282b] leading-tight mt-1">
          Understand your report
        </h2>
        <p className="text-[13px] text-[#6b7378] mt-1">
          Understand the values in your report.
        </p>

        {/* Parameter quick switch */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {MARKERS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setReportId(undefined);
                setMarkerKey(m.key);
              }}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border whitespace-nowrap cursor-pointer ${
                markerKey === m.key
                  ? "bg-[#0a7779] text-white border-[#0a7779]"
                  : "bg-white text-[#22282b] border-[#e3e3e0]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* BASED ON YOUR REPORT card */}
        <div className="mt-3.5 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.04)]">
          <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#6b7378]">
            BASED ON YOUR REPORT
          </p>
          <p className="text-[14px] font-bold text-[#22282b] mt-1.5">
            {explanation?.testTitle || "Vitamin D Test"} ·{" "}
            {explanation?.reportDate || "12 November 2026"}
          </p>
          <p className="text-[12px] text-[#6b7378] mt-1">
            {explanation?.markerName || "Vitamin D"} ·{" "}
            <strong className="text-[#22282b]">
              {explanation?.recordedValue || "24 ng/mL"}
            </strong>
          </p>
          <p className="text-[12px] text-[#6b7378] mt-0.5">
            Lab reference range: {explanation?.refRange || "≥ 30 ng/mL"}
          </p>
        </div>

        {/* What this means */}
        <div className="mt-3 bg-[#e3f3f2] rounded-[18px] p-4">
          <h3 className="text-[15px] font-bold text-[#22282b]">
            What this means
          </h3>
          <p className="text-[12px] text-[#6b7378] mt-1 leading-relaxed">
            {showMoreMeaning
              ? explanation?.whatThisMeans
              : explanation?.inSimpleTerms ||
                "Learn what this test measures. Not a diagnosis."}
          </p>
          <button
            type="button"
            onClick={() => setShowMoreMeaning((v) => !v)}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#086567] mt-2.5 cursor-pointer hover:underline"
          >
            {showMoreMeaning
              ? "Show concise summary"
              : "Learn about this test parameter"}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* What SUTRA can't confirm */}
        <div className="mt-3 bg-white border border-[#e3e3e0] rounded-[18px] p-4">
          <h3 className="text-[15px] font-bold text-[#22282b]">
            What SUTRA can&apos;t confirm
          </h3>
          <p className="text-[12px] text-[#6b7378] mt-1 leading-relaxed">
            {explanation?.whatSutraCantConfirm ||
              "Symptoms and medical history also matter. No guessing."}
          </p>
        </div>

        {/* When to speak with a clinician */}
        <div className="mt-3 bg-[#efefec] rounded-[18px] p-4">
          <h3 className="text-[15px] font-bold text-[#22282b]">
            When to speak with a clinician
          </h3>
          <p className="text-[12px] text-[#6b7378] mt-1 leading-relaxed">
            {explanation?.whenToSpeakWithClinician ||
              "Speak to a clinician about symptoms or concerns."}
          </p>

          <button
            type="button"
            onClick={() => setShowQuestions((q) => !q)}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#086567] mt-2.5 cursor-pointer hover:underline"
          >
            {showQuestions
              ? "Hide suggested questions"
              : "Talk to a healthcare professional"}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {showQuestions && explanation?.questionsForClinician ? (
            <ul className="mt-2.5 space-y-1.5 text-[12px] text-[#22282b] list-disc pl-4">
              {explanation.questionsForClinician.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <p className="text-[11px] text-[#6b7378] mt-3">
          Source: uploaded report and lab reference.
        </p>

        <div className="mt-4 flex gap-2">
          <Link href="/sutra/trends" className="flex-1">
            <BrandButton variant="outline" fullWidth>
              Trends
            </BrandButton>
          </Link>
          <BrandButton
            onClick={() => router.push(`/sutra/clarity?marker=${markerKey}`)}
            className="flex-[2]"
          >
            Get started
          </BrandButton>
        </div>
      </div>
    </PhoneShell>
  );
}
