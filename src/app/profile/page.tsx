"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Pencil,
  CheckCircle2,
  IdCard,
  Cake,
  Heart,
  Globe,
  Bell,
  Accessibility,
  Shield,
  ChevronRight,
  HelpCircle,
  LogOut,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { BottomNav } from "@/components/BottomNav";
import { BrandButton } from "@/components/BrandButton";
import { getStrings } from "@/lib/i18n";
import type { AppLanguage, FamilyMember, UserProfile } from "@/lib/types";

type DrawerKey =
  | null
  | "personal"
  | "language"
  | "notifications"
  | "accessibility"
  | "family";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [revealContact, setRevealContact] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<DrawerKey>(null);
  const [saving, setSaving] = useState(false);

  // Edit form states
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editBlood, setEditBlood] = useState("");

  const loadData = useCallback(async () => {
    const [pRes, fRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/family"),
    ]);
    const [pJson, fJson] = await Promise.all([pRes.json(), fRes.json()]);
    if (pJson?.data) {
      const p: UserProfile = pJson.data;
      setProfile(p);
      setEditName(p.name);
      setEditEmail(p.email);
      setEditPhone(p.phone);
      setEditDob(p.dob);
      setEditGender(p.gender);
      setEditBlood(p.bloodGroup);
    }
    if (Array.isArray(fJson?.data)) {
      setFamily(fJson.data);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/family").then((r) => r.json()),
    ]).then(([pJson, fJson]) => {
      if (!active) return;
      if (pJson?.data) {
        const p: UserProfile = pJson.data;
        setProfile(p);
        setEditName(p.name);
        setEditEmail(p.email);
        setEditPhone(p.phone);
        setEditDob(p.dob);
        setEditGender(p.gender);
        setEditBlood(p.bloodGroup);
      }
      if (Array.isArray(fJson?.data)) {
        setFamily(fJson.data);
      }
      if (typeof window !== "undefined") {
        const sec = new URLSearchParams(window.location.search).get("section");
        if (sec === "family") setActiveDrawer("family");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function patchProfile(patch: Partial<UserProfile>) {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (json?.data) {
        setProfile(json.data);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePersonal(e: React.FormEvent) {
    e.preventDefault();
    await patchProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      dob: editDob,
      gender: editGender,
      bloodGroup: editBlood,
    });
    setActiveDrawer(null);
  }

  async function toggleFamilyPermission(
    member: FamilyMember,
    field: "canViewReports" | "canOrganiseRecords"
  ) {
    const res = await fetch(`/api/family/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !member[field] }),
    });
    const json = await res.json();
    if (json?.data) {
      setFamily((prev) =>
        prev.map((m) => (m.id === member.id ? json.data : m))
      );
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const maskedEmail = profile?.email
    ? profile.email.replace(/(.{4})(.*)(@.*)/, "$1******$3")
    : "kalp******@gmail.com";
  const maskedPhone = "+91 XXXXX XXXXX";
  const strings = getStrings(profile?.language);

  return (
    <PhoneShell
      highContrast={profile?.highContrast}
      largeText={profile?.largeText}
      demoMode={profile?.demoMode ?? "seeded"}
      onModeChanged={loadData}
      bottomNav={<BottomNav language={profile?.language} />}
    >
      {/* Top Bar matching Figma 155:4438 */}
      <div className="bg-white border-b border-[#e3e3e0] px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveDrawer("family")}
          aria-label="Family access"
          className="w-10 h-10 rounded-full hover:bg-[#e3f3f2] flex items-center justify-center text-[#0a7779] cursor-pointer"
        >
          <Users className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-[19px] font-bold text-[#22282b] leading-tight">
            My Profile
          </h1>
          <p className="text-[11px] text-[#6b7378]">Account &amp; App Settings</p>
        </div>
        <button
          type="button"
          onClick={() => setActiveDrawer("personal")}
          aria-label="Edit profile"
          className="w-10 h-10 rounded-full bg-[#f7f7f5] border border-[#e3e3e0] flex items-center justify-center text-[#22282b] hover:bg-[#e3f3f2] cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-4 pb-8 space-y-5">
        {/* Profile Summary Card */}
        <section className="bg-white border border-[#e3e3e0] rounded-[20px] p-4 shadow-[0_4px_16px_rgba(20,41,43,0.05)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#6b7378]">
              {profile?.demoMode === "seeded"
                ? "Sample profile data"
                : "Personal profile"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e3f3f2] text-[#086567] text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          </div>

          <div className="flex items-center justify-between mt-1">
            <h2 className="text-[20px] font-bold text-[#22282b]">
              {profile?.name || "Kalpana Sarkar"}
            </h2>
            <button
              type="button"
              onClick={() => setRevealContact((r) => !r)}
              aria-label={revealContact ? "Mask contact info" : "Reveal contact info"}
              className="text-[#6b7378] hover:text-[#0a7779] p-1 cursor-pointer"
            >
              {revealContact ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="mt-3 bg-[#f7f7f5] border border-[#efefec] rounded-[14px] p-3 space-y-2 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6b7378]">Email</span>
              <span className="font-medium text-[#22282b]">
                {revealContact ? profile?.email : maskedEmail}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6b7378]">Phone</span>
              <span className="font-medium text-[#22282b]">
                {revealContact ? profile?.phone : maskedPhone}
              </span>
            </div>
          </div>

          <div className="mt-3">
            <BrandButton
              variant="outline"
              fullWidth
              size="sm"
              className="h-[40px]"
              onClick={() => setActiveDrawer("personal")}
            >
              Edit profile
            </BrandButton>
          </div>
        </section>

        {/* Personal Information */}
        <section>
          <h3 className="text-[16px] font-semibold text-[#22282b] mb-2">
            Personal Information
          </h3>
          <div className="bg-white border border-[#e3e3e0] rounded-[18px] divide-y divide-[#efefec] shadow-[0_2px_10px_rgba(20,41,43,0.04)] overflow-hidden">
            <SettingRow
              icon={IdCard}
              label="Personal details"
              value={profile?.name}
              onClick={() => setActiveDrawer("personal")}
            />
            <SettingRow
              icon={Cake}
              label="Date of birth"
              value={profile?.dob}
              onClick={() => setActiveDrawer("personal")}
            />
            <SettingRow
              icon={Users}
              label="Gender"
              value={profile?.gender}
              onClick={() => setActiveDrawer("personal")}
            />
            <SettingRow
              icon={Heart}
              label="Health profile"
              value={`Blood ${profile?.bloodGroup || "B+"}`}
              onClick={() => setActiveDrawer("personal")}
            />
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h3 className="text-[16px] font-semibold text-[#22282b] mb-2">
            Preferences
          </h3>
          <div className="bg-white border border-[#e3e3e0] rounded-[18px] divide-y divide-[#efefec] shadow-[0_2px_10px_rgba(20,41,43,0.04)] overflow-hidden">
            <SettingRow
              icon={Globe}
              label="App language"
              value={strings.languageName}
              onClick={() => setActiveDrawer("language")}
            />
            <SettingRow
              icon={Bell}
              label="Notification preferences"
              value={profile?.notificationsEnabled ? "On" : "Muted"}
              onClick={() => setActiveDrawer("notifications")}
            />
            <SettingRow
              icon={Accessibility}
              label="Accessibility settings"
              value={
                profile?.highContrast || profile?.largeText
                  ? "Custom"
                  : "Standard"
              }
              onClick={() => setActiveDrawer("accessibility")}
            />
          </div>
        </section>

        {/* Health & Family */}
        <section>
          <h3 className="text-[16px] font-semibold text-[#22282b] mb-2">
            Health &amp; Family
          </h3>
          <div className="bg-white border border-[#e3e3e0] rounded-[18px] divide-y divide-[#efefec] shadow-[0_2px_10px_rgba(20,41,43,0.04)] overflow-hidden">
            <SettingRow
              icon={Shield}
              label="Family access and permissions"
              value={`${family.filter((m) => m.status === "granted").length} active`}
              onClick={() => setActiveDrawer("family")}
            />
            <Link
              href="/help"
              className="flex items-center justify-between px-4 py-3.5 hover:bg-[#f7f7f5] transition"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-[#0a7779]" />
                <span className="text-[14px] font-medium text-[#22282b]">
                  Help &amp; Support
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6b7378]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[#fdf0ea]/60 transition text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-[#b44b1e]" />
                <span className="text-[14px] font-medium text-[#b44b1e]">
                  Log out
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6b7378]" />
            </button>
          </div>
        </section>
      </div>

      {/* Interactive Modal Drawer for Settings */}
      {activeDrawer ? (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-30 bg-[#14292b]/45 backdrop-blur-[1px] flex items-end justify-center"
        >
          <div className="w-full bg-white rounded-t-[24px] p-5 max-h-[82%] overflow-y-auto shadow-[0_-10px_30px_rgba(20,41,43,0.18)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-[#22282b]">
                {activeDrawer === "personal" && "Edit Personal Details"}
                {activeDrawer === "language" && "App Language"}
                {activeDrawer === "notifications" && "Notification Preferences"}
                {activeDrawer === "accessibility" && "Accessibility Settings"}
                {activeDrawer === "family" && "Family Access & Permissions"}
              </h3>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setActiveDrawer(null)}
                className="w-8 h-8 rounded-full bg-[#f7f7f5] flex items-center justify-center text-[#22282b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeDrawer === "personal" ? (
              <form onSubmit={handleSavePersonal} className="space-y-3 text-[13px]">
                <Field label="Full name" value={editName} onChange={setEditName} />
                <Field label="Email" value={editEmail} onChange={setEditEmail} />
                <Field label="Phone" value={editPhone} onChange={setEditPhone} />
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Date of birth" value={editDob} onChange={setEditDob} />
                  <Field label="Gender" value={editGender} onChange={setEditGender} />
                </div>
                <Field label="Blood group" value={editBlood} onChange={setEditBlood} />
                <BrandButton type="submit" fullWidth loading={saving}>
                  Save changes
                </BrandButton>
              </form>
            ) : null}

            {activeDrawer === "language" ? (
              <div className="space-y-2.5">
                {(
                  [
                    { id: "en", label: "English" },
                    { id: "bn", label: "বাংলা (Bengali)" },
                    { id: "hi", label: "हिन्दी (Hindi)" },
                  ] as Array<{ id: AppLanguage; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={async () => {
                      await patchProfile({ language: opt.id });
                      setActiveDrawer(null);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-[14px] border flex items-center justify-between cursor-pointer ${
                      profile?.language === opt.id
                        ? "bg-[#e3f3f2] border-[#0a7779] font-semibold text-[#086567]"
                        : "bg-white border-[#e3e3e0] text-[#22282b]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {profile?.language === opt.id ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0a7779]" />
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}

            {activeDrawer === "notifications" ? (
              <div className="space-y-3">
                <ToggleRow
                  title="Report ready & SUTRA alerts"
                  checked={Boolean(profile?.notificationsEnabled)}
                  onToggle={() =>
                    patchProfile({
                      notificationsEnabled: !profile?.notificationsEnabled,
                    })
                  }
                />
                <ToggleRow
                  title="Health check-up reminders"
                  checked={Boolean(profile?.reportRemindersEnabled)}
                  onToggle={() =>
                    patchProfile({
                      reportRemindersEnabled: !profile?.reportRemindersEnabled,
                    })
                  }
                />
              </div>
            ) : null}

            {activeDrawer === "accessibility" ? (
              <div className="space-y-3">
                <ToggleRow
                  title="High contrast borders & text"
                  checked={Boolean(profile?.highContrast)}
                  onToggle={() =>
                    patchProfile({ highContrast: !profile?.highContrast })
                  }
                />
                <ToggleRow
                  title="Larger reading text"
                  checked={Boolean(profile?.largeText)}
                  onToggle={() =>
                    patchProfile({ largeText: !profile?.largeText })
                  }
                />
              </div>
            ) : null}

            {activeDrawer === "family" ? (
              <div className="space-y-3">
                <p className="text-[12px] text-[#6b7378]">
                  Family access is never automatic. Toggle explicit permissions
                  below.
                </p>
                {family.map((m) => (
                  <div
                    key={m.id}
                    className="border border-[#e3e3e0] rounded-[14px] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[14px] font-bold text-[#22282b]">
                          {m.name}
                        </p>
                        <p className="text-[11px] text-[#6b7378]">
                          {m.relation} · {m.contact}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          m.status === "granted"
                            ? "bg-[#e3f3f2] text-[#086567]"
                            : "bg-[#efefec] text-[#6b7378]"
                        }`}
                      >
                        {m.status === "granted" ? "Granted" : "Not granted"}
                      </span>
                    </div>
                    <ToggleRow
                      title="View selected health reports"
                      checked={m.canViewReports}
                      onToggle={() =>
                        toggleFamilyPermission(m, "canViewReports")
                      }
                    />
                    <ToggleRow
                      title="Help organise records"
                      checked={m.canOrganiseRecords}
                      onToggle={() =>
                        toggleFamilyPermission(m, "canOrganiseRecords")
                      }
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </PhoneShell>
  );
}

function SettingRow({
  icon: Icon,
  label,
  value,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[#f7f7f5] transition text-left cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="w-5 h-5 text-[#0a7779] shrink-0" />
        <span className="text-[14px] font-medium text-[#22282b] truncate">
          {label}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {value ? (
          <span className="text-[12px] text-[#6b7378]">{value}</span>
        ) : null}
        <ChevronRight className="w-4 h-4 text-[#6b7378]" />
      </div>
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold text-[#6b7378]">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full px-3 py-2 rounded-[10px] border border-[#e3e3e0] text-[#22282b] focus:outline-none focus:border-[#0a7779]"
      />
    </label>
  );
}

function ToggleRow({
  title,
  checked,
  onToggle,
}: {
  title: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="w-full flex items-center justify-between py-2 text-left cursor-pointer"
    >
      <span className="text-[13px] font-medium text-[#22282b]">{title}</span>
      <span
        className={`w-11 h-6 rounded-full p-0.5 transition flex items-center ${
          checked ? "bg-[#0a7779] justify-end" : "bg-[#d5d8d5] justify-start"
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}
