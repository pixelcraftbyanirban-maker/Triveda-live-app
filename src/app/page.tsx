"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  ArrowUpRight,
  ArrowRight,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import { getStrings } from "@/lib/i18n";
import type {
  HealthReport,
  MarkerSummary,
  UserProfile,
} from "@/lib/types";

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [markers, setMarkers] = useState<MarkerSummary[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    const [profRes, repRes, markRes, notifRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/reports"),
      fetch("/api/markers"),
      fetch("/api/notifications"),
    ]);
    const [profJson, repJson, markJson, notifJson] = await Promise.all([
      profRes.json(),
      repRes.json(),
      markRes.json(),
      notifRes.json(),
    ]);
    if (profJson?.data) setProfile(profJson.data);
    if (Array.isArray(repJson?.data)) setReports(repJson.data);
    if (Array.isArray(markJson?.data?.markers)) setMarkers(markJson.data.markers);
    if (typeof notifJson?.meta?.unreadCount === "number") {
      setUnreadCount(notifJson.meta.unreadCount);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/reports").then((r) => r.json()),
      fetch("/api/markers").then((r) => r.json()),
      fetch("/api/notifications").then((r) => r.json()),
    ])
      .then(([profJson, repJson, markJson, notifJson]) => {
        if (!active) return;
        if (profJson?.data) setProfile(profJson.data);
        if (Array.isArray(repJson?.data)) setReports(repJson.data);
        if (Array.isArray(markJson?.data?.markers)) setMarkers(markJson.data.markers);
        if (typeof notifJson?.meta?.unreadCount === "number") {
          setUnreadCount(notifJson.meta.unreadCount);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const strings = getStrings(profile?.language);
  const triadKeys = ["iron", "calcium", "vitamin_d"] as const;
  const triadMarkers = triadKeys.map(
    (k) =>
      markers.find((m) => m.markerKey === k) ?? {
        markerKey: k,
        markerName:
          k === "iron" ? "Iron" : k === "calcium" ? "Calcium" : "Vitamin D",
        latestValue: null,
        previousValue: null,
        unit: "",
        refDisplay: "",
        refLow: null,
        refHigh: null,
        latestDate: null,
        previousDate: null,
        changeDelta: null,
        status: "empty" as const,
        readings: [],
      }
  );

  const isEmpty = !loading && reports.length === 0;

  return (
    <PhoneShell
      highContrast={profile?.highContrast}
      largeText={profile?.largeText}
      demoMode={profile?.demoMode ?? "seeded"}
      onModeChanged={refreshAll}
      bottomNav={<BottomNav language={profile?.language} />}
    >
      <AppHeader
        userName={profile?.name ?? "Kalpana Sarkar"}
        language={profile?.language ?? "en"}
        unreadCount={unreadCount}
        showGreeting
      />

      <div className="px-4 pb-6 space-y-4">
        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading dashboard">
            <div className="h-[196px] rounded-[20px] bg-[#0a7779]/20 animate-pulse" />
            <div className="h-[130px] rounded-[18px] bg-white border border-[#e3e3e0] animate-pulse" />
            <div className="h-[140px] rounded-[18px] bg-white border border-[#e3e3e0] animate-pulse" />
          </div>
        ) : (
          <>
            {/* Populated Quick Add CTA Banner (Figma 89:5420) */}
            {!isEmpty ? (
              <Link
                href="/records/add"
                className="flex items-center justify-between bg-[#0a7779] text-white rounded-[16px] px-4 py-3.5 shadow-[0_6px_18px_rgba(10,119,121,0.2)] hover:bg-[#086567] transition"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5" />
                  <span className="text-[15px] font-semibold">
                    {strings.addHealthReport}
                  </span>
                </div>
                <Plus className="w-5 h-5" />
              </Link>
            ) : null}

            {/* VITALITY TRIAD Card (Figma 51:2 + live data) */}
            <section
              aria-label="Vitality Triad"
              className="rounded-[20px] bg-gradient-to-br from-[#066d6f] to-[#0b8789] text-white p-4 shadow-[0_10px_24px_rgba(10,119,121,0.22)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.08em] uppercase text-white/85">
                    {strings.vitalityTriad}
                  </p>
                  <h2 className="text-[18px] font-bold leading-snug mt-0.5">
                    {strings.essentialMarkers}
                  </h2>
                </div>
                <Link
                  href="/track"
                  className="bg-white text-[#086567] text-[10px] font-bold tracking-[0.04em] uppercase px-2.5 py-1 rounded-full shrink-0 hover:bg-[#e3f3f2] transition"
                >
                  3 CORE AREAS
                </Link>
              </div>
              <p className="text-[11px] text-white/85 mt-1">
                Overview updates when compatible report results are saved.
              </p>

              <div className="grid grid-cols-3 gap-2 mt-4">
                {triadMarkers.map((m) => {
                  const hasVal = m.latestValue !== null;
                  return (
                    <div
                      key={m.markerKey}
                      className="flex flex-col justify-between bg-white/10 border border-white/15 rounded-[14px] p-2.5"
                    >
                      <div>
                        <p className="text-[10px] font-semibold tracking-wider uppercase text-white/85">
                          {m.markerName}
                        </p>
                        {hasVal ? (
                          <div className="mt-1">
                            <p className="text-[17px] font-bold leading-none">
                              {m.latestValue}
                            </p>
                            <p className="text-[10px] text-white/80 mt-0.5">
                              {m.unit}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[13px] font-semibold mt-1 text-white">
                            Not added
                          </p>
                        )}
                      </div>

                      <Link
                        href={
                          hasVal
                            ? `/track?marker=${m.markerKey}`
                            : `/records/add?marker=${m.markerKey}`
                        }
                        className="mt-3 bg-white text-[#086567] rounded-[10px] py-1.5 px-2 text-[11px] font-semibold text-center hover:bg-[#e3f3f2] transition block"
                      >
                        {hasVal ? "View trend" : "Report import"}
                      </Link>
                    </div>
                  );
                })}
              </div>

              <p className="text-[9px] tracking-[0.06em] uppercase text-white/75 mt-3">
                {isEmpty
                  ? "ILLUSTRATIVE EMPTY STATE • NO REAL HEALTH DATA"
                  : "UPDATED FROM YOUR SAVED LAB REPORTS"}
              </p>
            </section>

            {/* Recent health records Card */}
            <section className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-[#22282b]">
                  {strings.recentHealthRecords}
                </h2>
                {!isEmpty ? (
                  <Link
                    href="/records"
                    className="text-[12px] font-semibold text-[#0a7779] hover:underline"
                  >
                    See all
                  </Link>
                ) : null}
              </div>

              {isEmpty ? (
                <div className="bg-[#f7f7f5] border border-[#e3e3e0] rounded-[14px] p-3.5">
                  <p className="text-[14px] font-semibold text-[#22282b]">
                    No reports saved yet
                  </p>
                  <p className="text-[12px] text-[#6b7378] mt-1">
                    Add your first report to start building a health history.
                  </p>
                  <Link
                    href="/records/add"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0a7779] mt-2.5 hover:underline"
                  >
                    Add report <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {reports.slice(0, 2).map((rep) => (
                    <Link
                      key={rep.id}
                      href={
                        rep.status === "needs_review"
                          ? `/records/verify/${rep.id}`
                          : `/sutra/explain?reportId=${rep.id}`
                      }
                      className="flex items-center justify-between gap-3 bg-[#f7f7f5] hover:bg-[#e3f3f2]/50 border border-[#e3e3e0] rounded-[14px] p-3 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#22282b] truncate">
                          {rep.title}
                        </p>
                        <p className="text-[11px] text-[#6b7378] mt-0.5 truncate">
                          {rep.reportDate} · {rep.labName}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                          rep.status === "needs_review"
                            ? "bg-[#fdf0ea] text-[#a54318]"
                            : "bg-[#e3f3f2] text-[#086567]"
                        }`}
                      >
                        {rep.status === "needs_review" ? (
                          <>
                            <AlertCircle className="w-3 h-3" /> Review
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Saved
                          </>
                        )}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Quick actions Card */}
            <section className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
              <h2 className="text-[17px] font-bold text-[#22282b] mb-3">
                {strings.quickActions}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/records/add"
                  className="bg-[#e3f3f2] hover:bg-[#d3ecea] rounded-[14px] p-3.5 transition flex flex-col justify-between min-h-[96px]"
                >
                  <Plus className="w-6 h-6 text-[#086567]" />
                  <div className="mt-2">
                    <p className="text-[14px] font-semibold text-[#22282b]">
                      {strings.addHealthReport}
                    </p>
                    <p className="text-[11px] text-[#6b7378] mt-0.5">
                      Upload a lab report
                    </p>
                  </div>
                </Link>

                <Link
                  href="/track"
                  className="bg-white hover:bg-[#f7f7f5] border border-[#22282b]/70 rounded-[14px] p-3.5 transition flex flex-col justify-between min-h-[96px]"
                >
                  <ArrowUpRight className="w-6 h-6 text-[#086567]" />
                  <div className="mt-2">
                    <p className="text-[14px] font-semibold text-[#22282b]">
                      {strings.viewTracking}
                    </p>
                    <p className="text-[11px] text-[#6b7378] mt-0.5">
                      See saved history
                    </p>
                  </div>
                </Link>
              </div>
            </section>

            {/* SUTRA guidance Card */}
            <section className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-[17px] font-bold text-[#0a7779]">
                    SUTRA
                  </h2>
                  <p className="text-[11px] text-[#6b7378]">
                    Your health-report guide
                  </p>
                </div>
                <span className="bg-[#e3f3f2] text-[#0a7779] text-[10px] font-semibold px-2.5 py-1 rounded-full">
                  {profile?.sutraPlan === "annual_premium"
                    ? "PREMIUM ACTIVE"
                    : "PREMIUM"}
                </span>
              </div>

              <p className="text-[13px] text-[#22282b] mt-2.5 leading-relaxed">
                Understand report terms, units and laboratory reference ranges in
                plain language.
              </p>
              <p className="text-[11px] text-[#6b7378] mt-1.5">
                SUTRA supports understanding. It does not diagnose or replace a
                clinician.
              </p>

              <div className="mt-3">
                <Link href="/sutra">
                  <BrandButton size="sm" className="gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Explore SUTRA
                    <ArrowRight className="w-3.5 h-3.5" />
                  </BrandButton>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </PhoneShell>
  );
}
