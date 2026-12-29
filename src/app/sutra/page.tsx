"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FilePlus2,
  TrendingUp,
  MessageSquareHeart,
  Info,
  FileCheck2,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";

export default function SutraHubPage() {
  const router = useRouter();
  const [slide, setSlide] = useState<0 | 1 | 2>(0);

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader showGreeting />

      <div className="px-4 pb-8">
        {slide === 0 ? (
          <div>
            <div className="bg-white border border-[#22282b]/75 rounded-[24px] p-5 shadow-[0_10px_28px_rgba(20,41,43,0.12)] text-center">
              <div className="w-[210px] h-[190px] mx-auto flex items-center justify-center">
                <img
                  src="/assets/sutra-mascot.png"
                  alt="SUTRA Mascot"
                  className="w-full h-full object-contain"
                />
              </div>

              <h2 className="font-display text-[26px] font-bold text-[#0a7779] mt-2">
                Meet SUTRA
              </h2>
              <p className="text-[20px] font-bold text-[#22282b] leading-snug mt-1">
                Understand your health reports.
              </p>
              <p className="text-[12px] text-[#6b7378] mt-1.5">
                Your AI guidance companion inside TRIVEDA Sync.
              </p>

              <div className="mt-4 bg-[#e3f3f2] rounded-[12px] px-3.5 py-2.5 text-left flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12px] font-semibold text-[#22282b]">
                    Guidance, not diagnosis
                  </p>
                  <p className="text-[11px] text-[#6b7378]">
                    SUTRA supports—not replaces—professional care.
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#6b7378] text-left mt-3 leading-relaxed">
                AI guidance is optional premium access. Your records and core
                tracking stay free.
              </p>

              <Dots active={0} onSelect={setSlide} />
            </div>

            <div className="mt-5">
              <BrandButton fullWidth onClick={() => setSlide(1)}>
                Let&apos;s explore Sutra
              </BrandButton>
            </div>
          </div>
        ) : null}

        {slide === 1 ? (
          <div className="text-center">
            <div className="w-[190px] h-[165px] mx-auto flex items-center justify-center">
              <img
                src="/assets/sutra-mascot.png"
                alt="SUTRA Mascot"
                className="w-full h-full object-contain"
              />
            </div>

            <h2 className="font-display text-[26px] font-bold text-[#0a7779]">
              Meet SUTRA
            </h2>
            <p className="text-[20px] font-bold text-[#22282b] leading-snug mt-1">
              Understand your health reports.
            </p>
            <p className="text-[12px] text-[#6b7378] mt-1">
              Your AI guidance companion inside TRIVEDA Sync.
            </p>

            <p className="text-[13px] text-[#22282b] text-left mt-4 leading-snug">
              Understand reports, track trends and take informed next steps.
            </p>

            <div className="mt-3 space-y-2.5 text-left">
              <Link
                href="/sutra/explain"
                className="flex items-center gap-3 bg-white border border-[#e3e3e0] rounded-[16px] px-4 py-3 hover:border-[#0a7779] transition"
              >
                <FilePlus2 className="w-5 h-5 text-[#0a7779] shrink-0" />
                <span className="text-[14px] font-semibold text-[#22282b]">
                  Understand your health report
                </span>
              </Link>
              <Link
                href="/sutra/trends"
                className="flex items-center gap-3 bg-white border border-[#e3e3e0] rounded-[16px] px-4 py-3 hover:border-[#0a7779] transition"
              >
                <TrendingUp className="w-5 h-5 text-[#0a7779] shrink-0" />
                <span className="text-[14px] font-semibold text-[#22282b]">
                  Track key health trends
                </span>
              </Link>
              <Link
                href="/sutra/clarity"
                className="flex items-center gap-3 bg-white border border-[#e3e3e0] rounded-[16px] px-4 py-3 hover:border-[#0a7779] transition"
              >
                <MessageSquareHeart className="w-5 h-5 text-[#0a7779] shrink-0" />
                <span className="text-[14px] font-semibold text-[#22282b]">
                  Get guided report clarity
                </span>
              </Link>
            </div>

            <div className="mt-3.5 bg-[#e3f3f2] rounded-[12px] px-3.5 py-2.5 text-left flex items-start gap-2 text-[11px] text-[#6b7378]">
              <Info className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
              <span>
                SUTRA supports professional care. It does not diagnose or
                prescribe.
              </span>
            </div>

            <Dots active={1} onSelect={setSlide} />

            <div className="mt-4">
              <BrandButton fullWidth onClick={() => setSlide(2)}>
                Get started
              </BrandButton>
            </div>
          </div>
        ) : null}

        {slide === 2 ? (
          <div className="text-center">
            <div className="w-[180px] h-[155px] mx-auto flex items-center justify-center">
              <img
                src="/assets/sutra-mascot.png"
                alt="SUTRA Mascot"
                className="w-full h-full object-contain"
              />
            </div>

            <h2 className="text-[24px] font-bold text-[#22282b]">
              How SUTRA helps you
            </h2>
            <p className="text-[12px] text-[#6b7378] mt-1">
              Turn complex reports into clear insights.
            </p>

            {/* Haemoglobin range visual matching Figma 139:1094 */}
            <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[18px] p-4 text-left shadow-[0_6px_18px_rgba(20,41,43,0.06)]">
              <p className="text-[16px] font-bold text-[#22282b]">Haemoglobin</p>
              <p className="text-[11px] text-[#6b7378] mt-0.5">
                Use the range printed by the reporting lab
              </p>

              <p className="text-[12px] font-semibold text-[#22282b] mt-4">
                Your result
              </p>
              <div className="mt-2 relative h-3 rounded-full overflow-hidden flex">
                <div className="w-1/4 bg-[#fce9df]" />
                <div className="w-2/4 bg-[#d9efee] border-x border-[#22282b]/60" />
                <div className="w-1/4 bg-[#fce9df]" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0a7779] border-2 border-white shadow" />
              </div>
              <div className="flex justify-between text-[10px] text-[#6b7378] mt-1.5">
                <span>Lab low</span>
                <span>Lab high</span>
              </div>

              <p className="text-[13px] font-semibold text-[#0a7779] mt-3">
                Within displayed range
              </p>
            </div>

            <div className="mt-3 space-y-2.5 text-left">
              <div className="bg-[#e3f3f2] rounded-[14px] p-3.5 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-semibold text-[#086567]">
                    In simple terms
                  </p>
                  <p className="text-[11px] text-[#22282b] mt-0.5">
                    This example shows how SUTRA highlights values relative to
                    your lab&apos;s stated reference interval.
                  </p>
                </div>
              </div>

              <div className="bg-[#e3f3f2] rounded-[14px] p-3.5 flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-semibold text-[#086567]">
                    What Next ?
                  </p>
                  <p className="text-[11px] text-[#22282b] mt-0.5">
                    Review the original report and discuss it with a qualified
                    healthcare professional.
                  </p>
                </div>
              </div>
            </div>

            <Dots active={2} onSelect={setSlide} />

            <div className="mt-4 flex gap-2">
              <BrandButton
                variant="outline"
                onClick={() => router.push("/sutra/premium")}
                className="flex-1"
              >
                Premium
              </BrandButton>
              <BrandButton
                onClick={() => router.push("/sutra/explain")}
                className="flex-[2]"
              >
                Get started
              </BrandButton>
            </div>
          </div>
        ) : null}
      </div>
    </PhoneShell>
  );
}

function Dots({
  active,
  onSelect,
}: {
  active: 0 | 1 | 2;
  onSelect: (i: 0 | 1 | 2) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      {([0, 1, 2] as const).map((idx) => (
        <button
          key={idx}
          type="button"
          aria-label={`SUTRA overview slide ${idx + 1}`}
          onClick={() => onSelect(idx)}
          className={`h-2 rounded-full transition cursor-pointer ${
            active === idx ? "w-4 bg-[#0a7779]" : "w-2 bg-[#d7dad7]"
          }`}
        />
      ))}
    </div>
  );
}
