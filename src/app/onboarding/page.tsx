"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Check } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { TrivedaLogo } from "@/components/TrivedaLogo";
import { BrandButton } from "@/components/BrandButton";
import type { AppLanguage, OnboardingGoal } from "@/lib/types";

type Step = "splash" | "welcome" | "language" | "goals" | "family";

const LANGUAGE_OPTIONS: Array<{
  id: AppLanguage;
  nativeLabel: string;
  englishLabel: string;
}> = [
  { id: "bn", nativeLabel: "বাংলা", englishLabel: "Bengali" },
  { id: "en", nativeLabel: "English", englishLabel: "English" },
  { id: "hi", nativeLabel: "हिन्दी", englishLabel: "Hindi" },
];

const GOAL_OPTIONS: Array<{
  id: OnboardingGoal;
  title: string;
  description: string;
}> = [
  {
    id: "keep_organised",
    title: "Keep reports organised",
    description: "Find and access health reports in one place",
  },
  {
    id: "understand_values",
    title: "Understand report values",
    description:
      "Make units, parameters and reference ranges easier to understand",
  },
  {
    id: "manage_family",
    title: "Manage family records",
    description: "Organise family records with each person's permission",
  },
  {
    id: "report_reminders",
    title: "Health report reminders",
    description: "Follow compatible results over time with helpful reminders",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("splash");
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [goals, setGoals] = useState<OnboardingGoal[]>([
    "keep_organised",
    "understand_values",
  ]);
  const [isRecordOwner, setIsRecordOwner] = useState(true);
  const [canViewReports, setCanViewReports] = useState(false);
  const [canOrganiseRecords, setCanOrganiseRecords] = useState(false);
  const [familyName, setFamilyName] = useState("Arjun Sarkar");
  const [familyContact, setFamilyContact] = useState("+91 98301 77812");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) {
          setLanguage(res.data.language || "en");
          if (Array.isArray(res.data.goals) && res.data.goals.length > 0) {
            setGoals(res.data.goals);
          }
          setIsRecordOwner(Boolean(res.data.isRecordOwner));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (step !== "splash") return;
    const timer = setTimeout(() => setStep("welcome"), 1100);
    return () => clearTimeout(timer);
  }, [step]);

  function toggleGoal(goalId: OnboardingGoal) {
    setGoals((prev) =>
      prev.includes(goalId)
        ? prev.filter((g) => g !== goalId)
        : [...prev, goalId]
    );
  }

  async function saveLanguageAndNext(skip = false) {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language }),
      });
      setStep(skip ? "family" : "goals");
    } finally {
      setSaving(false);
    }
  }

  async function saveGoalsAndNext() {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals }),
      });
      setStep("family");
    } finally {
      setSaving(false);
    }
  }

  async function saveFamilyAndContinue() {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRecordOwner }),
      });

      const famRes = await fetch("/api/family");
      const famData = await famRes.json();
      const firstMember = famData?.data?.[0];

      if (firstMember) {
        await fetch(`/api/family/${firstMember.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ canViewReports, canOrganiseRecords }),
        });
      } else if (canViewReports || canOrganiseRecords) {
        await fetch("/api/family", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: familyName || "Trusted Family Member",
            relation: "Family",
            contact: familyContact || "+91 98301 77812",
            canViewReports,
            canOrganiseRecords,
          }),
        });
      }

      router.push("/login");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PhoneShell>
      {step === "splash" ? (
        <button
          type="button"
          onClick={() => setStep("welcome")}
          className="w-full h-full min-h-[820px] flex flex-col items-center justify-center bg-[var(--color-bg-surface)] cursor-pointer px-6"
          aria-label="Continue to Triveda"
        >
          <TrivedaLogo size="xl" />
          <p className="mt-4 text-[12px] text-[#6b7378] tracking-wide">
            Tap anywhere to begin
          </p>
        </button>
      ) : null}

      {step === "welcome" ? (
        <div className="flex flex-col items-center justify-between min-h-[820px] px-5 pt-10 pb-8 text-center">
          <TrivedaLogo size="lg" />

          <div className="w-full rounded-[20px] overflow-hidden my-4">
            <img
              src="/assets/delivery-illustration.png"
              alt="Wellness delivered to your doorstep"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="px-2">
            <h1 className="text-[20px] font-bold text-[#086567] leading-snug">
              Wellness Is Just a Delivery Away
            </h1>
            <p className="text-[14px] text-[#086567]/90 mt-2 leading-relaxed">
              Discover the goodness of Triveda, delivered with care to your
              doorstep.
            </p>
          </div>

          <div className="w-full mt-6">
            <BrandButton
              fullWidth
              onClick={() => setStep("language")}
              className="h-[44px]"
            >
              Continue
            </BrandButton>
          </div>
        </div>
      ) : null}

      {step === "language" ? (
        <div className="pb-8">
          <AppHeader language={language} showGreeting />

          <div className="px-4 mt-2">
            <div className="flex items-center gap-2 text-[14px] tracking-wide">
              <span className="font-bold text-[#086567]">TRIVEDA</span>
              <span className="text-[11px] font-medium text-[#6b7378] tracking-[0.14em]">
                SYNC
              </span>
            </div>

            <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase mt-3">
              LET&apos;S MAKE THIS YOURS
            </p>
            <h2 className="text-[24px] font-bold text-[#22282b] leading-tight mt-1">
              Choose your language
            </h2>
            <p className="text-[14px] text-[#6b7378] mt-1">
              Choose the language you&apos;re most comfortable with.
            </p>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Language">
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setLanguage(opt.id)}
                    className={`w-full text-left px-4 py-3.5 rounded-[16px] border transition flex items-center justify-between cursor-pointer ${
                      selected
                        ? "bg-[#e3f3f2] border-[#0a7779] shadow-sm"
                        : "bg-white border-[#e3e3e0] shadow-[0_2px_10px_rgba(20,41,43,0.04)] hover:border-[#0a7779]/50"
                    }`}
                  >
                    <div>
                      <p className="text-[16px] font-semibold text-[#22282b]">
                        {opt.nativeLabel}
                      </p>
                      <p className="text-[12px] text-[#6b7378] mt-0.5">
                        {opt.englishLabel}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                        selected
                          ? "border-[#0a7779] bg-white"
                          : "border-[#d4d6d3] bg-white"
                      }`}
                    >
                      {selected ? (
                        <span className="w-3 h-3 rounded-full bg-[#0a7779]" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 bg-[#efefec] rounded-[14px] px-4 py-3 flex items-start gap-2.5 text-[12px] text-[#6b7378]">
              <Info className="w-4 h-4 text-[#0a7779] shrink-0 mt-0.5" />
              <span>
                Original report values and medical terms stay available.
              </span>
            </div>

            <div className="mt-6 flex flex-col items-center gap-3">
              <BrandButton
                fullWidth
                loading={saving}
                onClick={() => saveLanguageAndNext(false)}
              >
                Continue
              </BrandButton>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="px-4 py-2 rounded-full bg-[#e3f3f2]/70 border border-[#22282b]/50 text-[12px] text-[#6b7378] hover:bg-[#e3f3f2] transition cursor-pointer"
              >
                You can update this preference later
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {step === "goals" ? (
        <div className="pb-8">
          <AppHeader
            language={language}
            showGreeting
            backHref=""
          />

          <div className="px-4 mt-1">
            <div className="flex items-center gap-2 text-[14px] tracking-wide">
              <span className="font-bold text-[#086567]">TRIVEDA</span>
              <span className="text-[11px] font-medium text-[#6b7378] tracking-[0.14em]">
                SYNC
              </span>
            </div>

            <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase mt-2">
              YOUR HEALTH, YOUR WAY
            </p>
            <h2 className="text-[24px] font-bold text-[#22282b] leading-tight mt-1">
              What matters to you?
            </h2>
            <p className="text-[13px] text-[#6b7378] mt-1">
              Choose what you want help with. Select all that apply.
            </p>

            <div className="mt-4 space-y-2.5">
              {GOAL_OPTIONS.map((opt) => {
                const selected = goals.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleGoal(opt.id)}
                    className={`w-full text-left px-4 py-3.5 rounded-[16px] border transition flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? "bg-[#e3f3f2] border-[#0a7779]"
                        : "bg-white border-[#e3e3e0] shadow-[0_2px_10px_rgba(20,41,43,0.04)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#22282b]">
                        {opt.title}
                      </p>
                      <p className="text-[12px] text-[#6b7378] mt-0.5 leading-snug">
                        {opt.description}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center ${
                        selected
                          ? "border-[#0a7779] bg-white"
                          : "border-[#d4d6d3] bg-white"
                      }`}
                    >
                      {selected ? (
                        <span className="w-3 h-3 rounded-full bg-[#0a7779]" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col items-center gap-3">
              <BrandButton fullWidth loading={saving} onClick={saveGoalsAndNext}>
                Continue
              </BrandButton>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="px-4 py-2 rounded-full bg-[#e3f3f2]/70 border border-[#22282b]/50 text-[12px] text-[#6b7378] hover:bg-[#e3f3f2] transition cursor-pointer"
              >
                You can update this preference later
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {step === "family" ? (
        <div className="pb-8">
          <AppHeader language={language} showGreeting />

          <div className="px-4 mt-1">
            <div className="flex items-center gap-2 text-[14px] tracking-wide">
              <span className="font-bold text-[#086567]">TRIVEDA</span>
              <span className="text-[11px] font-medium text-[#6b7378] tracking-[0.14em]">
                SYNC
              </span>
            </div>

            <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase mt-2">
              YOUR HEALTH, YOUR WAY
            </p>
            <h2 className="text-[24px] font-bold text-[#22282b] leading-tight mt-1">
              What matters to you?
            </h2>
            <p className="text-[13px] text-[#6b7378] mt-1">
              Choose what you want help with. Select all that apply.
            </p>

            {/* Record owner card */}
            <button
              type="button"
              onClick={() => setIsRecordOwner(!isRecordOwner)}
              className={`mt-4 w-full text-left px-4 py-3.5 rounded-[16px] border transition flex items-center justify-between cursor-pointer ${
                isRecordOwner
                  ? "bg-[#e3f3f2] border-[#0a7779]"
                  : "bg-white border-[#e3e3e0]"
              }`}
            >
              <div>
                <p className="text-[15px] font-semibold text-[#22282b]">
                  You are the record owner
                </p>
                <p className="text-[12px] text-[#6b7378] mt-0.5">
                  Family access is never automatic.
                </p>
              </div>
              <span
                className={`w-9 h-9 rounded-full border flex items-center justify-center ${
                  isRecordOwner
                    ? "border-[#0a7779] text-[#0a7779] bg-white"
                    : "border-[#d4d6d3] text-transparent"
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>

            {/* Optional family invite card */}
            <div className="mt-3 bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_2px_12px_rgba(20,41,43,0.04)]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[15px] font-semibold text-[#22282b]">
                    Invite a trusted family member
                  </p>
                  <p className="text-[10px] font-bold tracking-wider text-[#086567] uppercase mt-0.5">
                    OPTIONAL
                  </p>
                </div>
                <span
                  className={`w-9 h-9 rounded-full border flex items-center justify-center text-[11px] font-bold ${
                    canViewReports || canOrganiseRecords
                      ? "bg-[#e3f3f2] border-[#0a7779] text-[#0a7779]"
                      : "bg-[#f7f7f5] border-[#e3e3e0] text-[#22282b]"
                  }`}
                >
                  {canViewReports || canOrganiseRecords ? "ON" : "O"}
                </span>
              </div>

              <p className="text-[12px] text-[#6b7378] mt-2 pb-3 border-b border-[#efefec]">
                A trusted person can help only after you grant access.
              </p>

              <p className="text-[13px] font-semibold text-[#22282b] mt-3">
                You control the permission
              </p>

              <div className="mt-2.5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setCanViewReports((v) => !v)}
                  className="w-full flex items-center justify-between text-[13px] py-1 cursor-pointer"
                >
                  <span className="text-[#6b7378]">
                    View selected health reports
                  </span>
                  <span
                    className={`font-semibold ${
                      canViewReports ? "text-[#0a7779]" : "text-[#6b7378]"
                    }`}
                  >
                    {canViewReports ? "Granted" : "Not granted"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCanOrganiseRecords((v) => !v)}
                  className="w-full flex items-center justify-between text-[13px] py-1 cursor-pointer"
                >
                  <span className="text-[#6b7378]">Help organise records</span>
                  <span
                    className={`font-semibold ${
                      canOrganiseRecords ? "text-[#0a7779]" : "text-[#6b7378]"
                    }`}
                  >
                    {canOrganiseRecords ? "Granted" : "Not granted"}
                  </span>
                </button>
              </div>

              {(canViewReports || canOrganiseRecords) && (
                <div className="mt-3 pt-3 border-t border-[#efefec] grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="Member name"
                    aria-label="Family member name"
                    className="px-3 py-2 rounded-[10px] border border-[#e3e3e0] text-[12px] text-[#22282b]"
                  />
                  <input
                    type="text"
                    value={familyContact}
                    onChange={(e) => setFamilyContact(e.target.value)}
                    placeholder="Phone or email"
                    aria-label="Family member contact"
                    className="px-3 py-2 rounded-[10px] border border-[#e3e3e0] text-[12px] text-[#22282b]"
                  />
                </div>
              )}
            </div>

            <div className="mt-3 bg-[#efefec] rounded-[12px] px-4 py-2.5 flex items-center gap-2 text-[12px] text-[#6b7378]">
              <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
              <span>You can review or revoke access later in Settings.</span>
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              <BrandButton
                fullWidth
                loading={saving}
                onClick={saveFamilyAndContinue}
              >
                Continue
              </BrandButton>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="px-4 py-2 rounded-full bg-[#e3f3f2]/70 border border-[#22282b]/50 text-[12px] text-[#6b7378] hover:bg-[#e3f3f2] transition cursor-pointer"
              >
                You can update this preference later
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </PhoneShell>
  );
}
