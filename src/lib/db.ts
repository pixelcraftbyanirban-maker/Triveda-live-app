import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  AppLanguage,
  BiomarkerReading,
  FamilyMember,
  HealthReport,
  MarkerKey,
  MarkerSummary,
  NotificationItem,
  OnboardingGoal,
  ReportCategory,
  ReportSourceType,
  ReportStatus,
  SutraChatMessage,
  SutraPlan,
  UserProfile,
} from "./types";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "triveda-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "triveda.db");
const DEFAULT_USER_ID = "user_kalpana";

let dbInstance: DatabaseSync | null = null;

function ensureSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      dob TEXT NOT NULL,
      gender TEXT NOT NULL,
      blood_group TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      goals_json TEXT NOT NULL DEFAULT '["keep_organised","understand_values"]',
      is_record_owner INTEGER NOT NULL DEFAULT 1,
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      report_reminders_enabled INTEGER NOT NULL DEFAULT 1,
      high_contrast INTEGER NOT NULL DEFAULT 0,
      large_text INTEGER NOT NULL DEFAULT 0,
      sutra_plan TEXT NOT NULL DEFAULT 'free',
      sutra_activated_at TEXT,
      sutra_renewal_at TEXT,
      verified INTEGER NOT NULL DEFAULT 1,
      onboarding_completed INTEGER NOT NULL DEFAULT 1,
      demo_mode TEXT NOT NULL DEFAULT 'seeded',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS family_members (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      contact TEXT NOT NULL,
      can_view_reports INTEGER NOT NULL DEFAULT 0,
      can_organise_records INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'not_granted',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      lab_name TEXT NOT NULL,
      report_date TEXT NOT NULL,
      source_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      image_data_url TEXT,
      status TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sutra_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'sutra-grounded',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS biomarker_readings (
      id TEXT PRIMARY KEY,
      report_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      marker_key TEXT NOT NULL,
      marker_name TEXT NOT NULL,
      value REAL,
      unit TEXT NOT NULL,
      ref_low REAL,
      ref_high REAL,
      ref_display TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      is_unclear INTEGER NOT NULL DEFAULT 0,
      verified INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      icon_type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      bucket TEXT NOT NULL DEFAULT 'recent',
      action_href TEXT NOT NULL DEFAULT '/',
      created_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS auth_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      method TEXT NOT NULL,
      identifier TEXT NOT NULL,
      otp_code TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  try {
    db.exec("ALTER TABLE reports ADD COLUMN image_data_url TEXT");
  } catch {
    // Column already exists
  }
}

function seedInitialData(db: DatabaseSync, mode: "seeded" | "empty"): void {
  const now = new Date().toISOString();

  db.exec(`
    DELETE FROM sutra_messages;
    DELETE FROM notifications;
    DELETE FROM biomarker_readings;
    DELETE FROM reports;
    DELETE FROM family_members;
    DELETE FROM users;
  `);

  db.prepare(
    `INSERT INTO users (
      id, name, email, phone, dob, gender, blood_group, language,
      goals_json, is_record_owner, notifications_enabled, report_reminders_enabled,
      high_contrast, large_text, sutra_plan, sutra_activated_at, sutra_renewal_at,
      verified, onboarding_completed, demo_mode, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    DEFAULT_USER_ID,
    "Kalpana Sarkar",
    "kalpana.sarkar@gmail.com",
    "+91 98301 44210",
    "1988-04-18",
    "Female",
    "B+",
    "en",
    JSON.stringify(["keep_organised", "understand_values"]),
    1,
    1,
    1,
    0,
    0,
    "free",
    null,
    null,
    1,
    mode === "seeded" ? 1 : 0,
    mode,
    now
  );

  db.prepare(
    `INSERT INTO family_members (
      id, user_id, name, relation, contact, can_view_reports, can_organise_records, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "fam_arjun",
    DEFAULT_USER_ID,
    "Arjun Sarkar",
    "Spouse",
    "+91 98301 77812",
    0,
    0,
    "not_granted",
    now
  );

  if (mode === "empty") {
    db.prepare(
      `INSERT INTO notifications (id, user_id, icon_type, title, body, is_read, bucket, action_href, created_label, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "notif_welcome",
      DEFAULT_USER_ID,
      "sutra",
      "Welcome to Triveda",
      "Upload your first lab report to populate your Vitality Triad and unlock SUTRA plain-language insights.",
      0,
      "recent",
      "/records/add",
      "Just now",
      now
    );
    return;
  }

  // Seeded mode matching all Figma high-fidelity screens
  const reports: Array<{
    id: string;
    title: string;
    category: ReportCategory;
    labName: string;
    reportDate: string;
    sourceType: ReportSourceType;
    fileName: string;
    status: ReportStatus;
    notes: string;
  }> = [
    {
      id: "rep_cbc_nov26",
      title: "Complete Blood Count",
      category: "Blood",
      labName: "City Diagnostic Laboratory",
      reportDate: "2026-11-12",
      sourceType: "pdf",
      fileName: "Complete_Blood_Count_Nov2026.pdf",
      status: "saved",
      notes: "8 parameters recorded including Haemoglobin and Iron.",
    },
    {
      id: "rep_vitd_nov26",
      title: "Vitamin D Test",
      category: "Vitamin",
      labName: "City Diagnostic Laboratory",
      reportDate: "2026-11-12",
      sourceType: "pdf",
      fileName: "VitaminD_25OH_Nov2026.pdf",
      status: "saved",
      notes: "25-OH Vitamin D follow-up showing steady upward trend.",
    },
    {
      id: "rep_blood_oct26",
      title: "Blood test report",
      category: "Blood",
      labName: "Apollo Diagnostics Kolkata",
      reportDate: "2026-10-04",
      sourceType: "camera",
      fileName: "Iron_Calcium_Panel_Oct2026.jpg",
      status: "verified",
      notes: "Core Vitality Triad check: Iron and Serum Calcium.",
    },
    {
      id: "rep_vitd_aug26",
      title: "Vitamin D Follow-up",
      category: "Vitamin",
      labName: "City Diagnostic Laboratory",
      reportDate: "2026-08-14",
      sourceType: "pdf",
      fileName: "VitaminD_Aug2026.pdf",
      status: "saved",
      notes: "Mid-year Vitamin D check.",
    },
    {
      id: "rep_vitd_jun26",
      title: "Vitamin D Baseline",
      category: "Vitamin",
      labName: "MedPlus Lab Centre",
      reportDate: "2026-06-14",
      sourceType: "gallery",
      fileName: "VitaminD_Jun2026.png",
      status: "saved",
      notes: "Initial Vitamin D baseline test.",
    },
    {
      id: "rep_diag_may26",
      title: "Annual Wellness Diagnostic Panel",
      category: "Diagnostic",
      labName: "Suraksha Diagnostics",
      reportDate: "2026-05-20",
      sourceType: "pdf",
      fileName: "Annual_Wellness_May2026.pdf",
      status: "verified",
      notes: "Comprehensive annual preventive checkup.",
    },
    {
      id: "rep_shared_apr26",
      title: "Calcium & Bone Health Screen",
      category: "Shared",
      labName: "City Diagnostic Laboratory",
      reportDate: "2026-04-09",
      sourceType: "pdf",
      fileName: "Calcium_Screen_Apr2026.pdf",
      status: "saved",
      notes: "Shared review copy for family check-in.",
    },
  ];

  const insertReport = db.prepare(
    `INSERT INTO reports (id, user_id, title, category, lab_name, report_date, source_type, file_name, status, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const r of reports) {
    insertReport.run(
      r.id,
      DEFAULT_USER_ID,
      r.title,
      r.category,
      r.labName,
      r.reportDate,
      r.sourceType,
      r.fileName,
      r.status,
      r.notes,
      r.reportDate + "T09:00:00.000Z"
    );
  }

  const readings: Array<{
    id: string;
    reportId: string;
    markerKey: MarkerKey;
    markerName: string;
    value: number;
    unit: string;
    refLow: number;
    refHigh: number;
    refDisplay: string;
    recordedAt: string;
  }> = [
    // Vitamin D progression matching Figma screens (16 -> 18 -> 24 ng/mL)
    {
      id: "read_vitd_jun26",
      reportId: "rep_vitd_jun26",
      markerKey: "vitamin_d",
      markerName: "Vitamin D",
      value: 16,
      unit: "ng/mL",
      refLow: 30,
      refHigh: 100,
      refDisplay: "≥ 30 ng/mL",
      recordedAt: "2026-06-14",
    },
    {
      id: "read_vitd_aug26",
      reportId: "rep_vitd_aug26",
      markerKey: "vitamin_d",
      markerName: "Vitamin D",
      value: 18,
      unit: "ng/mL",
      refLow: 30,
      refHigh: 100,
      refDisplay: "≥ 30 ng/mL",
      recordedAt: "2026-08-14",
    },
    {
      id: "read_vitd_nov26",
      reportId: "rep_vitd_nov26",
      markerKey: "vitamin_d",
      markerName: "Vitamin D",
      value: 24,
      unit: "ng/mL",
      refLow: 30,
      refHigh: 100,
      refDisplay: "≥ 30 ng/mL",
      recordedAt: "2026-11-12",
    },
    // Haemoglobin
    {
      id: "read_hb_may26",
      reportId: "rep_diag_may26",
      markerKey: "haemoglobin",
      markerName: "Haemoglobin",
      value: 11.4,
      unit: "g/dL",
      refLow: 12.0,
      refHigh: 15.5,
      refDisplay: "12.0 – 15.5 g/dL",
      recordedAt: "2026-05-20",
    },
    {
      id: "read_hb_oct26",
      reportId: "rep_blood_oct26",
      markerKey: "haemoglobin",
      markerName: "Haemoglobin",
      value: 11.9,
      unit: "g/dL",
      refLow: 12.0,
      refHigh: 15.5,
      refDisplay: "12.0 – 15.5 g/dL",
      recordedAt: "2026-10-04",
    },
    {
      id: "read_hb_nov26",
      reportId: "rep_cbc_nov26",
      markerKey: "haemoglobin",
      markerName: "Haemoglobin",
      value: 12.6,
      unit: "g/dL",
      refLow: 12.0,
      refHigh: 15.5,
      refDisplay: "12.0 – 15.5 g/dL",
      recordedAt: "2026-11-12",
    },
    // Iron
    {
      id: "read_iron_may26",
      reportId: "rep_diag_may26",
      markerKey: "iron",
      markerName: "Iron",
      value: 58,
      unit: "µg/dL",
      refLow: 60,
      refHigh: 170,
      refDisplay: "60 – 170 µg/dL",
      recordedAt: "2026-05-20",
    },
    {
      id: "read_iron_oct26",
      reportId: "rep_blood_oct26",
      markerKey: "iron",
      markerName: "Iron",
      value: 74,
      unit: "µg/dL",
      refLow: 60,
      refHigh: 170,
      refDisplay: "60 – 170 µg/dL",
      recordedAt: "2026-10-04",
    },
    {
      id: "read_iron_nov26",
      reportId: "rep_cbc_nov26",
      markerKey: "iron",
      markerName: "Iron",
      value: 82,
      unit: "µg/dL",
      refLow: 60,
      refHigh: 170,
      refDisplay: "60 – 170 µg/dL",
      recordedAt: "2026-11-12",
    },
    // Calcium
    {
      id: "read_ca_apr26",
      reportId: "rep_shared_apr26",
      markerKey: "calcium",
      markerName: "Calcium",
      value: 8.9,
      unit: "mg/dL",
      refLow: 8.6,
      refHigh: 10.2,
      refDisplay: "8.6 – 10.2 mg/dL",
      recordedAt: "2026-04-09",
    },
    {
      id: "read_ca_oct26",
      reportId: "rep_blood_oct26",
      markerKey: "calcium",
      markerName: "Calcium",
      value: 9.2,
      unit: "mg/dL",
      refLow: 8.6,
      refHigh: 10.2,
      refDisplay: "8.6 – 10.2 mg/dL",
      recordedAt: "2026-10-04",
    },
  ];

  const insertReading = db.prepare(
    `INSERT INTO biomarker_readings (id, report_id, user_id, marker_key, marker_name, value, unit, ref_low, ref_high, ref_display, recorded_at, is_unclear, verified)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`
  );
  for (const m of readings) {
    insertReading.run(
      m.id,
      m.reportId,
      DEFAULT_USER_ID,
      m.markerKey,
      m.markerName,
      m.value,
      m.unit,
      m.refLow,
      m.refHigh,
      m.refDisplay,
      m.recordedAt
    );
  }

  // Notifications matching Figma screen 155:3498
  const notifications: Array<{
    id: string;
    iconType: "report" | "sutra" | "family" | "trend";
    title: string;
    body: string;
    isRead: number;
    bucket: "recent" | "earlier";
    actionHref: string;
    createdLabel: string;
  }> = [
    {
      id: "notif_1",
      iconType: "report",
      title: "Your Report is ready",
      body: "Your latest Vitamin D report is ready for review.",
      isRead: 0,
      bucket: "recent",
      actionHref: "/records",
      createdLabel: "10 minutes ago",
    },
    {
      id: "notif_2",
      iconType: "sutra",
      title: "New health insight available",
      body: "SUTRA has an explanation available for your latest report.",
      isRead: 0,
      bucket: "recent",
      actionHref: "/sutra/clarity",
      createdLabel: "10 minutes ago",
    },
    {
      id: "notif_3",
      iconType: "family",
      title: "Family access request",
      body: "A family member has requested access to your health records.",
      isRead: 1,
      bucket: "recent",
      actionHref: "/profile?section=family",
      createdLabel: "2 days ago",
    },
    {
      id: "notif_4",
      iconType: "trend",
      title: "Review your health trends",
      body: "Take a moment to review your available health-tracking history.",
      isRead: 1,
      bucket: "recent",
      actionHref: "/sutra/trends",
      createdLabel: "5 days ago",
    },
    {
      id: "notif_5",
      iconType: "trend",
      title: "Review your health trends",
      body: "Take a moment to review your available health-tracking history.",
      isRead: 1,
      bucket: "earlier",
      actionHref: "/track",
      createdLabel: "5 days ago",
    },
  ];

  const insertNotif = db.prepare(
    `INSERT INTO notifications (id, user_id, icon_type, title, body, is_read, bucket, action_href, created_label, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const n of notifications) {
    insertNotif.run(
      n.id,
      DEFAULT_USER_ID,
      n.iconType,
      n.title,
      n.body,
      n.isRead,
      n.bucket,
      n.actionHref,
      n.createdLabel,
      now
    );
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  ensureSchema(db);

  const countRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users")
    .get() as { cnt: number };
  if (countRow.cnt === 0) {
    seedInitialData(db, "seeded");
  }

  dbInstance = db;
  return db;
}

export function resetDemoDatabase(mode: "seeded" | "empty"): UserProfile {
  const db = getDb();
  seedInitialData(db, mode);
  return getUserProfile();
}

export function getUserProfile(): UserProfile {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(DEFAULT_USER_ID) as Record<string, unknown> | undefined;

  if (!row) {
    seedInitialData(db, "seeded");
    return getUserProfile();
  }

  let goals: OnboardingGoal[] = ["keep_organised", "understand_values"];
  try {
    goals = JSON.parse(String(row.goals_json || "[]")) as OnboardingGoal[];
  } catch {
    goals = ["keep_organised", "understand_values"];
  }

  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    dob: String(row.dob),
    gender: String(row.gender),
    bloodGroup: String(row.blood_group),
    language: (String(row.language) as AppLanguage) || "en",
    goals,
    isRecordOwner: Boolean(row.is_record_owner),
    notificationsEnabled: Boolean(row.notifications_enabled),
    reportRemindersEnabled: Boolean(row.report_reminders_enabled),
    highContrast: Boolean(row.high_contrast),
    largeText: Boolean(row.large_text),
    sutraPlan: (String(row.sutra_plan) as SutraPlan) || "free",
    sutraActivatedAt: row.sutra_activated_at ? String(row.sutra_activated_at) : null,
    sutraRenewalAt: row.sutra_renewal_at ? String(row.sutra_renewal_at) : null,
    verified: Boolean(row.verified),
    onboardingCompleted: Boolean(row.onboarding_completed),
    demoMode: (String(row.demo_mode) as "empty" | "seeded") || "seeded",
  };
}

export function updateUserProfile(
  patch: Partial<
    Pick<
      UserProfile,
      | "name"
      | "email"
      | "phone"
      | "dob"
      | "gender"
      | "bloodGroup"
      | "language"
      | "goals"
      | "isRecordOwner"
      | "notificationsEnabled"
      | "reportRemindersEnabled"
      | "highContrast"
      | "largeText"
      | "sutraPlan"
      | "sutraActivatedAt"
      | "sutraRenewalAt"
      | "onboardingCompleted"
    >
  >
): UserProfile {
  const db = getDb();
  const current = getUserProfile();
  const next = {
    ...current,
    ...patch,
  };

  db.prepare(
    `UPDATE users SET
      name = ?, email = ?, phone = ?, dob = ?, gender = ?, blood_group = ?,
      language = ?, goals_json = ?, is_record_owner = ?, notifications_enabled = ?,
      report_reminders_enabled = ?, high_contrast = ?, large_text = ?,
      sutra_plan = ?, sutra_activated_at = ?, sutra_renewal_at = ?,
      onboarding_completed = ?
     WHERE id = ?`
  ).run(
    next.name,
    next.email,
    next.phone,
    next.dob,
    next.gender,
    next.bloodGroup,
    next.language,
    JSON.stringify(next.goals),
    next.isRecordOwner ? 1 : 0,
    next.notificationsEnabled ? 1 : 0,
    next.reportRemindersEnabled ? 1 : 0,
    next.highContrast ? 1 : 0,
    next.largeText ? 1 : 0,
    next.sutraPlan,
    next.sutraActivatedAt,
    next.sutraRenewalAt,
    next.onboardingCompleted ? 1 : 0,
    DEFAULT_USER_ID
  );

  return getUserProfile();
}

export function listFamilyMembers(): FamilyMember[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM family_members WHERE user_id = ? ORDER BY created_at DESC")
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    name: String(r.name),
    relation: String(r.relation),
    contact: String(r.contact),
    canViewReports: Boolean(r.can_view_reports),
    canOrganiseRecords: Boolean(r.can_organise_records),
    status: (String(r.status) as FamilyMember["status"]) || "not_granted",
    createdAt: String(r.created_at),
  }));
}

export function createFamilyMember(input: {
  name: string;
  relation: string;
  contact: string;
  canViewReports: boolean;
  canOrganiseRecords: boolean;
}): FamilyMember {
  const db = getDb();
  const id = `fam_${Date.now()}`;
  const now = new Date().toISOString();
  const status =
    input.canViewReports || input.canOrganiseRecords ? "granted" : "not_granted";

  db.prepare(
    `INSERT INTO family_members (id, user_id, name, relation, contact, can_view_reports, can_organise_records, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    DEFAULT_USER_ID,
    input.name,
    input.relation,
    input.contact,
    input.canViewReports ? 1 : 0,
    input.canOrganiseRecords ? 1 : 0,
    status,
    now
  );

  return {
    id,
    userId: DEFAULT_USER_ID,
    name: input.name,
    relation: input.relation,
    contact: input.contact,
    canViewReports: input.canViewReports,
    canOrganiseRecords: input.canOrganiseRecords,
    status,
    createdAt: now,
  };
}

export function updateFamilyMember(
  id: string,
  patch: { canViewReports?: boolean; canOrganiseRecords?: boolean }
): FamilyMember | null {
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM family_members WHERE id = ? AND user_id = ?")
    .get(id, DEFAULT_USER_ID) as Record<string, unknown> | undefined;
  if (!existing) return null;

  const canView =
    patch.canViewReports !== undefined
      ? patch.canViewReports
      : Boolean(existing.can_view_reports);
  const canOrg =
    patch.canOrganiseRecords !== undefined
      ? patch.canOrganiseRecords
      : Boolean(existing.can_organise_records);
  const status: FamilyMember["status"] =
    canView || canOrg ? "granted" : "not_granted";

  db.prepare(
    `UPDATE family_members SET can_view_reports = ?, can_organise_records = ?, status = ? WHERE id = ?`
  ).run(canView ? 1 : 0, canOrg ? 1 : 0, status, id);

  return {
    id: String(existing.id),
    userId: String(existing.user_id),
    name: String(existing.name),
    relation: String(existing.relation),
    contact: String(existing.contact),
    canViewReports: canView,
    canOrganiseRecords: canOrg,
    status,
    createdAt: String(existing.created_at),
  };
}

export function listReports(filters?: {
  category?: string;
  q?: string;
  sort?: "newest" | "oldest";
}): HealthReport[] {
  const db = getDb();
  const order = filters?.sort === "oldest" ? "ASC" : "DESC";
  const rows = db
    .prepare(
      `SELECT * FROM reports WHERE user_id = ? ORDER BY report_date ${order}, created_at ${order}`
    )
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  const readingRows = db
    .prepare("SELECT * FROM biomarker_readings WHERE user_id = ?")
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  const readingsByReport = new Map<string, BiomarkerReading[]>();
  for (const r of readingRows) {
    const item: BiomarkerReading = {
      id: String(r.id),
      reportId: String(r.report_id),
      userId: String(r.user_id),
      markerKey: String(r.marker_key) as MarkerKey,
      markerName: String(r.marker_name),
      value: r.value !== null && r.value !== undefined ? Number(r.value) : null,
      unit: String(r.unit),
      refLow: r.ref_low !== null && r.ref_low !== undefined ? Number(r.ref_low) : null,
      refHigh: r.ref_high !== null && r.ref_high !== undefined ? Number(r.ref_high) : null,
      refDisplay: String(r.ref_display),
      recordedAt: String(r.recorded_at),
      isUnclear: Boolean(r.is_unclear),
      verified: Boolean(r.verified),
    };
    const arr = readingsByReport.get(item.reportId) ?? [];
    arr.push(item);
    readingsByReport.set(item.reportId, arr);
  }

  let mapped: HealthReport[] = rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    title: String(r.title),
    category: String(r.category) as ReportCategory,
    labName: String(r.lab_name),
    reportDate: String(r.report_date),
    sourceType: String(r.source_type) as ReportSourceType,
    fileName: String(r.file_name),
    imageDataUrl: r.image_data_url ? String(r.image_data_url) : null,
    status: String(r.status) as ReportStatus,
    notes: String(r.notes),
    createdAt: String(r.created_at),
    parameters: readingsByReport.get(String(r.id)) ?? [],
  }));

  if (filters?.category && filters.category !== "All") {
    const cat = filters.category.toLowerCase();
    mapped = mapped.filter((rep) => {
      if (cat === "blood" || cat === "blood tests") return rep.category === "Blood";
      if (cat === "vitamin" || cat === "vitamin tests") return rep.category === "Vitamin";
      if (cat === "diagnostic" || cat === "diagnostic kits") return rep.category === "Diagnostic";
      if (cat === "shared") return rep.category === "Shared";
      return rep.category.toLowerCase() === cat;
    });
  }

  if (filters?.q && filters.q.trim() !== "") {
    const needle = filters.q.trim().toLowerCase();
    mapped = mapped.filter(
      (rep) =>
        rep.title.toLowerCase().includes(needle) ||
        rep.labName.toLowerCase().includes(needle) ||
        rep.notes.toLowerCase().includes(needle) ||
        (rep.parameters ?? []).some((p) =>
          p.markerName.toLowerCase().includes(needle)
        )
    );
  }

  return mapped;
}

export function getReportById(id: string): HealthReport | null {
  const all = listReports();
  return all.find((r) => r.id === id) ?? null;
}

export function createReportWithExtraction(input: {
  title?: string;
  category?: ReportCategory;
  labName?: string;
  reportDate?: string;
  sourceType: ReportSourceType;
  fileName: string;
  imageDataUrl?: string | null;
  markerKey?: MarkerKey;
  extractedValue?: number | null;
  unit?: string;
  notes?: string;
  needsReview?: boolean;
}): HealthReport {
  const db = getDb();
  const id = `rep_${Date.now()}`;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const lowerName = (input.fileName + " " + (input.title ?? "")).toLowerCase();
  let inferredMarker: MarkerKey = input.markerKey ?? "vitamin_d";
  let inferredTitle = input.title?.trim() || "Vitamin D & Vitality Panel";
  let inferredCategory: ReportCategory = input.category ?? "Vitamin";

  if (!input.markerKey) {
    if (lowerName.includes("iron") || lowerName.includes("cbc") || lowerName.includes("blood") || lowerName.includes("haemoglobin")) {
      inferredMarker = lowerName.includes("iron") ? "iron" : "haemoglobin";
      inferredTitle = input.title?.trim() || (lowerName.includes("iron") ? "Iron Profile Report" : "Complete Blood Count");
      inferredCategory = input.category ?? "Blood";
    } else if (lowerName.includes("calc")) {
      inferredMarker = "calcium";
      inferredTitle = input.title?.trim() || "Serum Calcium Report";
      inferredCategory = input.category ?? "Blood";
    }
  }

  const markerMeta: Record<
    MarkerKey,
    { name: string; unit: string; low: number; high: number; refDisplay: string; defaultVal: number }
  > = {
    vitamin_d: { name: "Vitamin D", unit: "ng/mL", low: 30, high: 100, refDisplay: "≥ 30 ng/mL", defaultVal: 26 },
    iron: { name: "Iron", unit: "µg/dL", low: 60, high: 170, refDisplay: "60 – 170 µg/dL", defaultVal: 86 },
    calcium: { name: "Calcium", unit: "mg/dL", low: 8.6, high: 10.2, refDisplay: "8.6 – 10.2 mg/dL", defaultVal: 9.4 },
    haemoglobin: { name: "Haemoglobin", unit: "g/dL", low: 12.0, high: 15.5, refDisplay: "12.0 – 15.5 g/dL", defaultVal: 12.8 },
  };

  const meta = markerMeta[inferredMarker];
  const needsReview = input.needsReview ?? true;
  const status: ReportStatus = needsReview ? "needs_review" : "saved";
  const reportDate = input.reportDate || today;
  const labName = input.labName?.trim() || "City Diagnostic Laboratory";

  db.prepare(
    `INSERT INTO reports (id, user_id, title, category, lab_name, report_date, source_type, file_name, image_data_url, status, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    DEFAULT_USER_ID,
    inferredTitle,
    inferredCategory,
    labName,
    reportDate,
    input.sourceType,
    input.fileName,
    input.imageDataUrl ?? null,
    status,
    input.notes?.trim() || `Uploaded via ${input.sourceType} (${input.fileName})`,
    now
  );

  const initialVal =
    input.extractedValue !== undefined && input.extractedValue !== null
      ? input.extractedValue
      : needsReview
        ? null
        : meta.defaultVal;

  db.prepare(
    `INSERT INTO biomarker_readings (id, report_id, user_id, marker_key, marker_name, value, unit, ref_low, ref_high, ref_display, recorded_at, is_unclear, verified)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `read_${Date.now()}`,
    id,
    DEFAULT_USER_ID,
    inferredMarker,
    meta.name,
    initialVal,
    input.unit || meta.unit,
    meta.low,
    meta.high,
    meta.refDisplay,
    reportDate,
    needsReview ? 1 : 0,
    needsReview ? 0 : 1
  );

  db.prepare(
    `INSERT INTO notifications (id, user_id, icon_type, title, body, is_read, bucket, action_href, created_label, created_at)
     VALUES (?, ?, ?, ?, ?, 0, 'recent', ?, 'Just now', ?)`
  ).run(
    `notif_${Date.now()}`,
    DEFAULT_USER_ID,
    "report",
    needsReview ? "Verify extracted report detail" : "Your Report is ready",
    needsReview
      ? `${inferredTitle} has 1 unclear ${meta.name} parameter awaiting your confirmation.`
      : `${inferredTitle} from ${labName} has been saved to your health records.`,
    needsReview ? `/records/verify/${id}` : "/records",
    now
  );

  return getReportById(id)!;
}

export function verifyReportDetail(
  reportId: string,
  input: {
    readingId?: string;
    markerKey?: MarkerKey;
    title?: string;
    value: number | null;
    unit?: string;
    skipForNow?: boolean;
  }
): HealthReport | null {
  const db = getDb();
  const report = getReportById(reportId);
  if (!report) return null;

  const targetReading =
    report.parameters?.find((p) => p.id === input.readingId) ??
    report.parameters?.[0];

  const markerMeta: Record<
    MarkerKey,
    { name: string; unit: string; low: number; high: number; refDisplay: string }
  > = {
    vitamin_d: { name: "Vitamin D", unit: "ng/mL", low: 30, high: 100, refDisplay: "≥ 30 ng/mL" },
    iron: { name: "Iron", unit: "µg/dL", low: 60, high: 170, refDisplay: "60 – 170 µg/dL" },
    calcium: { name: "Calcium", unit: "mg/dL", low: 8.6, high: 10.2, refDisplay: "8.6 – 10.2 mg/dL" },
    haemoglobin: { name: "Haemoglobin", unit: "g/dL", low: 12.0, high: 15.5, refDisplay: "12.0 – 15.5 g/dL" },
  };

  if (targetReading) {
    const nextKey = input.markerKey ?? targetReading.markerKey;
    const meta = markerMeta[nextKey];
    if (input.skipForNow) {
      db.prepare(
        `UPDATE biomarker_readings SET marker_key = ?, marker_name = ?, ref_low = ?, ref_high = ?, ref_display = ?, is_unclear = 1, verified = 0 WHERE id = ?`
      ).run(nextKey, meta.name, meta.low, meta.high, meta.refDisplay, targetReading.id);
    } else {
      db.prepare(
        `UPDATE biomarker_readings SET marker_key = ?, marker_name = ?, value = ?, unit = ?, ref_low = ?, ref_high = ?, ref_display = ?, is_unclear = 0, verified = 1 WHERE id = ?`
      ).run(
        nextKey,
        meta.name,
        input.value,
        input.unit ?? meta.unit,
        meta.low,
        meta.high,
        meta.refDisplay,
        targetReading.id
      );
    }
  }

  db.prepare(`UPDATE reports SET status = ?, title = ? WHERE id = ?`).run(
    input.skipForNow ? "saved" : "verified",
    input.title?.trim() || report.title,
    reportId
  );

  return getReportById(reportId);
}

export function deleteReport(reportId: string): boolean {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM reports WHERE id = ? AND user_id = ?")
    .run(reportId, DEFAULT_USER_ID);
  return Number(res.changes) > 0;
}

export function getMarkerSummaries(range?: "3m" | "6m" | "1y" | "all"): MarkerSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*, r.title as report_title
       FROM biomarker_readings b
       JOIN reports r ON r.id = b.report_id
       WHERE b.user_id = ? AND b.value IS NOT NULL
       ORDER BY b.recorded_at ASC`
    )
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  const cutoffDate = (() => {
    if (!range || range === "all") return null;
    const base = new Date("2026-12-29T00:00:00.000Z");
    if (range === "3m") base.setMonth(base.getMonth() - 3);
    if (range === "6m") base.setMonth(base.getMonth() - 6);
    if (range === "1y") base.setFullYear(base.getFullYear() - 1);
    return base.toISOString().slice(0, 10);
  })();

  const defs: Array<{
    key: MarkerKey;
    name: string;
    unit: string;
    low: number;
    high: number;
    refDisplay: string;
  }> = [
    { key: "iron", name: "Iron", unit: "µg/dL", low: 60, high: 170, refDisplay: "60 – 170 µg/dL" },
    { key: "calcium", name: "Calcium", unit: "mg/dL", low: 8.6, high: 10.2, refDisplay: "8.6 – 10.2 mg/dL" },
    { key: "vitamin_d", name: "Vitamin D", unit: "ng/mL", low: 30, high: 100, refDisplay: "≥ 30 ng/mL" },
    { key: "haemoglobin", name: "Haemoglobin", unit: "g/dL", low: 12.0, high: 15.5, refDisplay: "12.0 – 15.5 g/dL" },
  ];

  return defs.map((def) => {
    const matching = rows
      .filter((r) => String(r.marker_key) === def.key)
      .filter((r) => !cutoffDate || String(r.recorded_at) >= cutoffDate);

    const readings = matching.map((r) => ({
      id: String(r.id),
      value: Number(r.value),
      unit: String(r.unit),
      recordedAt: String(r.recorded_at),
      reportId: String(r.report_id),
      reportTitle: String(r.report_title),
    }));

    const latest = readings.length > 0 ? readings[readings.length - 1] : null;
    const prev = readings.length > 1 ? readings[readings.length - 2] : null;

    let status: MarkerSummary["status"] = "empty";
    if (latest) {
      if (latest.value < def.low) status = "below";
      else if (latest.value > def.high) status = "above";
      else status = "within";
    }

    const changeDelta =
      latest && prev ? Number((latest.value - prev.value).toFixed(1)) : null;

    return {
      markerKey: def.key,
      markerName: def.name,
      latestValue: latest ? latest.value : null,
      previousValue: prev ? prev.value : null,
      unit: latest ? latest.unit : def.unit,
      refDisplay: def.refDisplay,
      refLow: def.low,
      refHigh: def.high,
      latestDate: latest ? latest.recordedAt : null,
      previousDate: prev ? prev.recordedAt : null,
      changeDelta,
      status,
      readings,
    };
  });
}

export function listNotifications(): NotificationItem[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC")
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    iconType: String(r.icon_type) as NotificationItem["iconType"],
    title: String(r.title),
    body: String(r.body),
    isRead: Boolean(r.is_read),
    bucket: (String(r.bucket) as "recent" | "earlier") || "recent",
    actionHref: String(r.action_href),
    createdLabel: String(r.created_label),
    createdAt: String(r.created_at),
  }));
}

export function markNotificationsRead(id?: string): NotificationItem[] {
  const db = getDb();
  if (id) {
    db.prepare(
      "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?"
    ).run(id, DEFAULT_USER_ID);
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(
      DEFAULT_USER_ID
    );
  }
  return listNotifications();
}

export function createAuthSession(method: "phone" | "email", identifier: string): {
  token: string;
  otpCode: string;
} {
  const db = getDb();
  const token = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const otpCode = "123456";
  db.prepare(
    `INSERT INTO auth_sessions (token, user_id, method, identifier, otp_code, verified, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(token, DEFAULT_USER_ID, method, identifier, otpCode, new Date().toISOString());
  return { token, otpCode };
}

export function verifyAuthOtp(token: string, otpCode: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM auth_sessions WHERE token = ?")
    .get(token) as Record<string, unknown> | undefined;
  if (!row) return false;
  if (String(row.otp_code) !== otpCode.trim()) return false;

  db.prepare("UPDATE auth_sessions SET verified = 1 WHERE token = ?").run(token);
  const method = String(row.method);
  const identifier = String(row.identifier);
  if (method === "email") {
    db.prepare("UPDATE users SET email = ?, verified = 1 WHERE id = ?").run(
      identifier,
      DEFAULT_USER_ID
    );
  } else {
    db.prepare("UPDATE users SET phone = ?, verified = 1 WHERE id = ?").run(
      identifier,
      DEFAULT_USER_ID
    );
  }
  return true;
}

export function listSutraMessages(): SutraChatMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM sutra_messages WHERE user_id = ? ORDER BY created_at ASC"
    )
    .all(DEFAULT_USER_ID) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    role: (String(r.role) as "user" | "assistant") || "assistant",
    content: String(r.content),
    provider: r.provider ? String(r.provider) : undefined,
    createdAt: String(r.created_at),
  }));
}

export function addSutraMessage(
  role: "user" | "assistant",
  content: string,
  provider = "sutra-grounded"
): SutraChatMessage {
  const db = getDb();
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO sutra_messages (id, user_id, role, content, provider, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, DEFAULT_USER_ID, role, content, provider, createdAt);
  return { id, role, content, provider, createdAt };
}

export function clearSutraMessages(): void {
  const db = getDb();
  db.prepare("DELETE FROM sutra_messages WHERE user_id = ?").run(
    DEFAULT_USER_ID
  );
}
