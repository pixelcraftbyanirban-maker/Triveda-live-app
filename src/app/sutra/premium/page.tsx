"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  TrendingUp,
  Sparkles,
  BriefcaseMedical,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";

const FEATURES = [
  {
    icon: FileText,
    title: "Understand your reports",
    body: "Clear explanations of health parameters, units and recorded values.",
  },
  {
    icon: TrendingUp,
    title: "Track your health trends",
    body: "Follow compatible historical readings and understand how your results change over time.",
  },
  {
    icon: Sparkles,
    title: "Get personalised insights",
    body: "Receive context-aware explanations based on your available health records.",
  },
  {
    icon: BriefcaseMedical,
    title: "Know when to seek care",
    body: "Understand when a result may require attention from a qualified healthcare professional.",
  },
];

export default function SutraPremiumPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleActivate() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "annual_premium" }),
      });
      if (res.ok) {
        router.push("/sutra/activated");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/sutra" showGreeting />

      <div className="px-4 pb-8">
        <div className="bg-gradient-to-br from-[#ffffff] to-[#eef6f5] border border-[#e3e3e0] rounded-[20px] p-5 shadow-[0_8px_24px_rgba(20,41,43,0.08)]">
          <div className="w-[56px] h-[56px] rounded-full bg-white border border-[#e3e3e0] flex items-center justify-center overflow-hidden shadow-sm">
            <img
              src="/assets/sutra-mascot-excited.png"
              alt="SUTRA Premium"
              className="w-12 h-12 object-contain"
            />
          </div>

          <h2 className="text-[26px] font-bold text-[#086567] leading-tight mt-3">
            Understand more.
            <br />
            Take control.
          </h2>
          <p className="text-[13px] text-[#086567]/90 mt-2 leading-relaxed">
            Unlock intelligent health insights that help you understand your
            reports and follow your health trends over time.
          </p>
        </div>

        <h3 className="text-[16px] font-semibold text-[#22282b] mt-5 mb-3">
          What SUTRA Premium helps you do
        </h3>

        <div className="space-y-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white border border-[#e3e3e0] rounded-[16px] p-4 flex items-start gap-3.5 shadow-[0_2px_10px_rgba(20,41,43,0.04)]"
              >
                <div className="w-9 h-9 rounded-full bg-[#e3f3f2] flex items-center justify-center text-[#086567] shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[15px] font-bold text-[#22282b]">
                    {f.title}
                  </p>
                  <p className="text-[12px] text-[#6b7378] mt-0.5 leading-relaxed">
                    {f.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 space-y-2.5">
          <BrandButton
            fullWidth
            loading={submitting}
            onClick={handleActivate}
          >
            Activate Annual Premium — ₹1,999 / yr
          </BrandButton>
          <button
            type="button"
            onClick={() => router.push("/sutra")}
            className="w-full py-2 text-[13px] font-semibold text-[#6b7378] hover:text-[#22282b] cursor-pointer"
          >
            Maybe later
          </button>
        </div>
      </div>
    </PhoneShell>
  );
}
