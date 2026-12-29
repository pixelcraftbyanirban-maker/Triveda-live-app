"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Mic,
  Plus,
  RefreshCw,
  ChevronRight,
  CheckCircle2,
  MoreVertical,
  AlertCircle,
  FilePlus2,
  Trash2,
  Info,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import type { HealthReport } from "@/lib/types";

const FILTER_PILLS = [
  "All",
  "Blood Tests",
  "Vitamin Tests",
  "Diagnostic",
  "Shared",
];

export default function HealthRecordsPage() {
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (category !== "All") qs.set("category", category);
    if (search.trim()) qs.set("q", search.trim());
    qs.set("sort", sort);
    fetch(`/api/reports?${qs.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (active && Array.isArray(json?.data)) {
          setReports(json.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, search, sort]);

  async function handleDelete(id: string) {
    setOpenMenuId(null);
    const res = await fetch(`/api/reports/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    }
  }

  const thisMonthReports = reports.filter((r) => r.reportDate >= "2026-10-01");
  const olderReports = reports.filter((r) => r.reportDate < "2026-10-01");
  const latestReport = reports[0];

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/" showGreeting />

      <div className="px-4 pb-8">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[24px] font-bold text-[#22282b] leading-tight">
              Your health records
            </h2>
            <p className="text-[12px] text-[#6b7378] mt-0.5">
              All your reports, organised in one place.
            </p>
          </div>
          <Link
            href="/records/add"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0a7779] hover:underline pt-1 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add
          </Link>
        </div>

        {/* Search bar */}
        <div className="mt-3.5 bg-white border border-[#e3e3e0] rounded-[18px] px-3.5 h-[46px] flex items-center gap-2.5 shadow-[0_2px_10px_rgba(20,41,43,0.05)] focus-within:border-[#0a7779]">
          <Search className="w-4 h-4 text-[#6b7378] shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any report"
            aria-label="Search any report"
            className="w-full bg-transparent text-[13px] text-[#22282b] placeholder:text-[#6b7378] focus:outline-none"
          />
          <button
            type="button"
            aria-label="Filter by voice or sample"
            onClick={() => setSearch(search ? "" : "Vitamin D")}
            className="text-[#6b7378] hover:text-[#0a7779] cursor-pointer"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        {/* Filter pills */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTER_PILLS.map((pill) => {
            const active = category === pill;
            return (
              <button
                key={pill}
                type="button"
                onClick={() => setCategory(pill)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? "bg-[#0a7779] text-white border-[#0a7779]"
                    : "bg-white text-[#22282b] border-[#e3e3e0] hover:border-[#0a7779]/50"
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        {/* Count + Sort row */}
        <div className="mt-3 flex items-center justify-between text-[12px]">
          <span className="text-[#6b7378]">
            Showing {reports.length} {reports.length === 1 ? "report" : "reports"}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[#6b7378]">Sort:</span>
            <select
              aria-label="Sort health reports"
              value={sort}
              onChange={(e) =>
                setSort(e.target.value === "oldest" ? "oldest" : "newest")
              }
              className="bg-white border border-[#e3e3e0] rounded-[10px] px-2.5 py-1 text-[12px] font-medium text-[#22282b] cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3" role="status" aria-label="Loading reports">
            <div className="h-[110px] rounded-[18px] bg-white border border-[#e3e3e0] animate-pulse" />
            <div className="h-[140px] rounded-[18px] bg-white border border-[#e3e3e0] animate-pulse" />
          </div>
        ) : reports.length === 0 ? (
          <div className="mt-5 bg-white border border-[#e3e3e0] rounded-[18px] p-6 text-center">
            <p className="text-[15px] font-semibold text-[#22282b]">
              No matching reports
            </p>
            <p className="text-[12px] text-[#6b7378] mt-1">
              Add a lab report or clear your search filter to see your records.
            </p>
            <div className="mt-4">
              <Link href="/records/add">
                <BrandButton size="sm">Add health report</BrandButton>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Recently viewed banner */}
            {latestReport ? (
              <div className="mt-4">
                <p className="text-[14px] font-semibold text-[#22282b] mb-2">
                  Recently viewed
                </p>
                <Link
                  href={
                    latestReport.status === "needs_review"
                      ? `/records/verify/${latestReport.id}`
                      : `/sutra/explain?reportId=${latestReport.id}`
                  }
                  className="flex items-center justify-between bg-[#e3f3f2] border border-[#cfe8e7] rounded-[16px] px-4 py-3 hover:bg-[#d6eeec] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <RefreshCw className="w-4 h-4 text-[#086567] shrink-0" />
                    <span className="text-[13px] font-semibold text-[#22282b] truncate">
                      {latestReport.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#22282b] shrink-0" />
                </Link>
              </div>
            ) : null}

            {/* This month */}
            {thisMonthReports.length > 0 ? (
              <section className="mt-5">
                <h3 className="text-[15px] font-bold text-[#22282b] mb-2.5">
                  This month
                </h3>
                <div className="space-y-3">
                  {thisMonthReports.map((rep) => (
                    <ReportCard
                      key={rep.id}
                      report={rep}
                      menuOpen={openMenuId === rep.id}
                      onToggleMenu={() =>
                        setOpenMenuId((cur) => (cur === rep.id ? null : rep.id))
                      }
                      onDelete={() => handleDelete(rep.id)}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Previous months */}
            {olderReports.length > 0 ? (
              <section className="mt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-[15px] font-bold text-[#22282b]">
                    Previous months
                  </h3>
                  <span className="text-[12px] text-[#6b7378]">
                    Older reports ({olderReports.length})
                  </span>
                </div>
                <div className="space-y-3">
                  {olderReports.map((rep) => (
                    <ReportCard
                      key={rep.id}
                      report={rep}
                      menuOpen={openMenuId === rep.id}
                      onToggleMenu={() =>
                        setOpenMenuId((cur) => (cur === rep.id ? null : rep.id))
                      }
                      onDelete={() => handleDelete(rep.id)}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <div className="mt-5 bg-[#efefec] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-[#6b7378]">
              <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
              <span>
                Only you and people you authorise can access these records.
              </span>
            </div>
          </>
        )}
      </div>
    </PhoneShell>
  );
}

function ReportCard({
  report,
  menuOpen,
  onToggleMenu,
  onDelete,
}: {
  report: HealthReport;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onDelete: () => void;
}) {
  const paramCount = report.parameters?.length ?? 0;
  const needsReview = report.status === "needs_review";

  return (
    <div className="bg-white border border-[#e3e3e0] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,41,43,0.05)] relative">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-[16px] font-bold text-[#22282b] leading-snug">
            {report.title}
          </h4>
          <p className="text-[12px] text-[#6b7378] mt-0.5">{report.reportDate}</p>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
            needsReview
              ? "bg-[#fdf0ea] text-[#a54318]"
              : "bg-[#e3f3f2] text-[#086567]"
          }`}
        >
          {needsReview ? (
            <>
              <AlertCircle className="w-3.5 h-3.5" /> Review
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </>
          )}
        </span>
      </div>

      <div className="mt-3 bg-[#f7f7f5] rounded-[12px] p-3 grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <p className="text-[11px] text-[#6b7378]">Source</p>
          <p className="font-medium text-[#22282b] mt-0.5 leading-snug">
            {report.labName}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#6b7378]">Contents</p>
          <p className="font-medium text-[#22282b] mt-0.5">
            {paramCount} {paramCount === 1 ? "parameter" : "parameters"} recorded
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Link
          href={
            needsReview
              ? `/records/verify/${report.id}`
              : `/sutra/explain?reportId=${report.id}`
          }
          className="flex-1"
        >
          <BrandButton fullWidth size="sm" className="h-[40px] text-[13px]">
            <FilePlus2 className="w-4 h-4" />
            {needsReview ? "Check unclear value" : "Understand with SUTRA"}
          </BrandButton>
        </Link>

        <button
          type="button"
          aria-label={`More actions for ${report.title}`}
          onClick={onToggleMenu}
          className="w-[40px] h-[40px] rounded-[12px] border border-[#e3e3e0] bg-[#f7f7f5] flex items-center justify-center text-[#22282b] hover:bg-[#e3f3f2] transition cursor-pointer shrink-0"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {menuOpen ? (
        <div className="absolute right-4 bottom-16 z-20 w-44 bg-white border border-[#e3e3e0] rounded-[14px] shadow-[0_8px_24px_rgba(20,41,43,0.14)] py-1.5 text-[12px]">
          <Link
            href={`/records/verify/${report.id}`}
            className="block px-3.5 py-2 hover:bg-[#f7f7f5] text-[#22282b] font-medium"
          >
            Edit extracted value
          </Link>
          <Link
            href={`/track?marker=${report.parameters?.[0]?.markerKey || "vitamin_d"}`}
            className="block px-3.5 py-2 hover:bg-[#f7f7f5] text-[#22282b] font-medium"
          >
            View marker trend
          </Link>
          <button
            type="button"
            onClick={onDelete}
            className="w-full text-left px-3.5 py-2 hover:bg-[#fdf0ea] text-[#b44b1e] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete report
          </button>
        </div>
      ) : null}
    </div>
  );
}
