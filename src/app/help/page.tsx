"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Pencil,
  Search,
  FileText,
  Sparkles,
  CreditCard,
  Users,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { BottomNav } from "@/components/BottomNav";

interface HelpCategory {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  topics: Array<{ title: string; answer: string }>;
}

const CATEGORIES: HelpCategory[] = [
  {
    id: "reports",
    title: "Health Reports",
    icon: FileText,
    topics: [
      {
        title: "Uploading reports",
        answer:
          "Tap Add health report on Home or Records to capture a photo, pick from your gallery, or select a PDF lab document.",
      },
      {
        title: "Understanding extracted values",
        answer:
          "Triveda reads test names, units, and reference intervals from your uploaded sheet. Unclear numbers are flagged for your review before saving.",
      },
      {
        title: "Correcting report information",
        answer:
          "Open any report card and choose Edit extracted value from the menu to verify or update a measurement against the original PDF.",
      },
      {
        title: "Finding older reports",
        answer:
          "Use the search bar or category chips (Blood Tests, Vitamin Tests, Diagnostic) on the Records tab to locate any historical report.",
      },
    ],
  },
  {
    id: "sutra",
    title: "SUTRA AI",
    icon: Sparkles,
    topics: [
      {
        title: "Understanding AI explanations",
        answer:
          "SUTRA translates laboratory terminology, units, and reference ranges into plain language without diagnosing or replacing your clinician.",
      },
      {
        title: "SUTRA Premium access",
        answer:
          "Your records and core Vitality Triad tracking stay free. SUTRA Premium unlocks guided explanations and multi-month trend comparisons.",
      },
      {
        title: "AI limitations and safety",
        answer:
          "SUTRA cannot evaluate physical symptoms, prescribe medications, or replace medical advice from a qualified clinician.",
      },
      {
        title: "Understanding health trends",
        answer:
          "Trends compare compatible markers that share consistent units and testing methods over 3-month, 6-month, or 1-year windows.",
      },
    ],
  },
  {
    id: "billing",
    title: "Account & Subscription",
    icon: CreditCard,
    topics: [
      {
        title: "Managing your account",
        answer:
          "Update your name, contact details, app language, and accessibility options anytime from My Profile.",
      },
      {
        title: "Premium subscription",
        answer:
          "SUTRA Annual Premium is ₹1,999 per year and activates immediately across all your saved health reports.",
      },
      {
        title: "Six-month purchase benefit",
        answer:
          "Eligible Triveda wellness subscribers receive extended SUTRA access as part of their care bundle.",
      },
      {
        title: "Payment and renewal questions",
        answer:
          "Renewal dates and plan status are visible in SUTRA Premium settings and your activation confirmation card.",
      },
    ],
  },
  {
    id: "family",
    title: "Family Access",
    icon: Users,
    topics: [
      {
        title: "Inviting family members",
        answer:
          "Family access is optional and never automatic. Invite a trusted person in Onboarding or My Profile -> Family access.",
      },
      {
        title: "Managing permissions",
        answer:
          "Grant separate permissions to view selected reports or help organise records, and revoke them anytime.",
      },
    ],
  },
];

export default function HelpPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [openTopic, setOpenTopic] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = CATEGORIES.map((cat) => ({
    ...cat,
    topics: q
      ? cat.topics.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.answer.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
        )
      : cat.topics,
  })).filter((cat) => cat.topics.length > 0);

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <div className="bg-white border-b border-[#e3e3e0] px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push("/profile")}
          aria-label="Back to My Profile"
          className="w-10 h-10 rounded-full hover:bg-[#e3f3f2] flex items-center justify-center text-[#0a7779] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-[19px] font-bold text-[#22282b] leading-tight">
            My Profile
          </p>
          <p className="text-[11px] text-[#6b7378]">Account &amp; App Settings</p>
        </div>
        <Link
          href="/profile"
          aria-label="Edit profile"
          className="w-10 h-10 rounded-full bg-[#f7f7f5] border border-[#e3e3e0] flex items-center justify-center text-[#22282b]"
        >
          <Pencil className="w-4 h-4" />
        </Link>
      </div>

      <div className="px-4 py-4 pb-8">
        <h1 className="text-[24px] font-bold text-[#22282b] leading-tight">
          How can we help?
        </h1>
        <p className="text-[13px] text-[#6b7378] mt-1">
          We&apos;re here to make your health journey easier.
        </p>

        <div className="mt-4 bg-white border border-[#e3e3e0] rounded-[16px] px-3.5 h-[46px] flex items-center gap-2.5 shadow-[0_4px_12px_rgba(20,41,43,0.05)] focus-within:border-[#0a7779]">
          <Search className="w-4 h-4 text-[#22282b] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for help or any requirement"
            aria-label="Search help topics"
            className="w-full bg-transparent text-[13px] text-[#22282b] placeholder:text-[#6b7378] focus:outline-none"
          />
        </div>

        <h2 className="text-[16px] font-semibold text-[#22282b] mt-5 mb-3">
          Help categories
        </h2>

        <div className="space-y-3">
          {filtered.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_2px_10px_rgba(20,41,43,0.04)]"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#e3f3f2] flex items-center justify-center text-[#086567]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#22282b]">
                    {cat.title}
                  </h3>
                </div>

                <div className="space-y-1.5 pl-1">
                  {cat.topics.map((topic) => {
                    const isOpen = openTopic === topic.title;
                    return (
                      <div key={topic.title}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenTopic(isOpen ? null : topic.title)
                          }
                          className="w-full text-left py-1 text-[13px] text-[#6b7378] hover:text-[#086567] transition cursor-pointer"
                        >
                          {topic.title}
                        </button>
                        {isOpen ? (
                          <p className="mt-1 mb-2 bg-[#f7f7f5] rounded-[10px] p-2.5 text-[12px] text-[#22282b] leading-relaxed">
                            {topic.answer}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PhoneShell>
  );
}
