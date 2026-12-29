"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2 } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { UserProfile } from "@/lib/types";

export default function SutraActivatedPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) setProfile(res.data);
      })
      .catch(() => {});
  }, []);

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <div className="px-4 pt-4 pb-8">
        <div className="bg-white border border-[#e3e3e0] rounded-[14px] py-3 px-4 text-center shadow-sm">
          <p className="text-[16px] font-bold text-[#086567] tracking-wide">
            TRIVEDA
          </p>
          <p className="text-[11px] font-semibold text-[#0a7779] tracking-wider">
            SUTRA PREMIUM
          </p>
        </div>

        {/* Mascot confirmation badge matching Figma 154:1503 */}
        <div className="mt-6 flex flex-col items-center text-center relative">
          <div className="relative w-[144px] h-[144px] rounded-full bg-[#e3f3f2] border border-[#0a7779] flex items-center justify-center">
            <img
              src="/assets/sutra-mascot-excited.png"
              alt="SUTRA Premium Activated"
              className="w-[120px] h-[120px] object-contain"
            />
            <span className="absolute -bottom-1 right-1 w-9 h-9 rounded-full bg-[#0a7779] text-white flex items-center justify-center border-2 border-white shadow">
              <Check className="w-5 h-5" />
            </span>
          </div>

          <span className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#e3f3f2] text-[#086567] text-[11px] font-bold tracking-wider uppercase">
            <CheckCircle2 className="w-3.5 h-3.5" /> PREMIUM ACTIVE
          </span>

          <h1 className="text-[28px] font-bold text-[#22282b] mt-3">
            You&apos;re all set!
          </h1>
          <p className="text-[13px] text-[#6b7378] mt-1.5 leading-relaxed max-w-[320px]">
            Your SUTRA Premium access is now active. A smarter way to understand
            and follow your health journey starts here.
          </p>
        </div>

        {/* Subscription summary card */}
        <div className="mt-5 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
          <h2 className="text-[16px] font-bold text-[#22282b] mb-3">
            Your subscription
          </h2>

          <div className="divide-y divide-[#efefec] text-[13px]">
            <Row label="Plan" value="Annual Premium" bold />
            <Row label="Amount paid" value="₹1,999" bold />
            <Row label="Billing cycle" value="Yearly" />
            <Row
              label="Status"
              value={
                <span className="inline-flex items-center gap-1 text-[#0a7779] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              }
            />
            <Row
              label="Activation date"
              value={profile?.sutraActivatedAt || "29 Dec 2026"}
            />
            <Row
              label="Next renewal"
              value={profile?.sutraRenewalAt || "29 Dec 2027"}
            />
          </div>
        </div>

        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[18px] p-4">
          <p className="text-[15px] font-bold text-[#22282b]">
            Your premium benefits are unlocked
          </p>
          <p className="text-[12px] text-[#6b7378] mt-1">
            Plain-language report explanations, multi-month biomarker trends,
            and clinician visit preparation questions are ready.
          </p>
          <div className="mt-3">
            <Link href="/sutra/clarity">
              <BrandButton fullWidth>Explore SUTRA Insights</BrandButton>
            </Link>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}

function Row({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: React.ReactNode;
  bold?: boolean;
}) {
  return (
    <div className="py-2.5 flex items-center justify-between gap-2">
      <span className="text-[#6b7378]">{label}</span>
      <span
        className={`text-[#22282b] ${bold ? "font-bold text-[14px]" : "font-medium"}`}
      >
        {value}
      </span>
    </div>
  );
}
