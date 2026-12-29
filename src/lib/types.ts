export type AppLanguage = "en" | "bn" | "hi";

export type OnboardingGoal =
  | "keep_organised"
  | "understand_values"
  | "manage_family"
  | "report_reminders";

export type SutraPlan = "free" | "annual_premium";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  language: AppLanguage;
  goals: OnboardingGoal[];
  isRecordOwner: boolean;
  notificationsEnabled: boolean;
  reportRemindersEnabled: boolean;
  highContrast: boolean;
  largeText: boolean;
  sutraPlan: SutraPlan;
  sutraActivatedAt: string | null;
  sutraRenewalAt: string | null;
  verified: boolean;
  onboardingCompleted: boolean;
  demoMode: "empty" | "seeded";
}

export interface FamilyMember {
  id: string;
  userId: string;
  name: string;
  relation: string;
  contact: string;
  canViewReports: boolean;
  canOrganiseRecords: boolean;
  status: "not_granted" | "pending" | "granted";
  createdAt: string;
}

export type ReportCategory = "Blood" | "Vitamin" | "Diagnostic" | "Shared";
export type ReportStatus = "processing" | "needs_review" | "verified" | "saved";
export type ReportSourceType = "camera" | "gallery" | "pdf";

export type MarkerKey = "iron" | "calcium" | "vitamin_d" | "haemoglobin";

export interface BiomarkerReading {
  id: string;
  reportId: string;
  userId: string;
  markerKey: MarkerKey;
  markerName: string;
  value: number | null;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  refDisplay: string;
  recordedAt: string;
  isUnclear: boolean;
  verified: boolean;
}

export interface HealthReport {
  id: string;
  userId: string;
  title: string;
  category: ReportCategory;
  labName: string;
  reportDate: string;
  sourceType: ReportSourceType;
  fileName: string;
  imageDataUrl?: string | null;
  status: ReportStatus;
  notes: string;
  createdAt: string;
  parameters?: BiomarkerReading[];
}

export interface SutraChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  iconType: "report" | "sutra" | "family" | "trend";
  title: string;
  body: string;
  isRead: boolean;
  bucket: "recent" | "earlier";
  actionHref: string;
  createdLabel: string;
  createdAt: string;
}

export interface MarkerSummary {
  markerKey: MarkerKey;
  markerName: string;
  latestValue: number | null;
  previousValue: number | null;
  unit: string;
  refDisplay: string;
  refLow: number | null;
  refHigh: number | null;
  latestDate: string | null;
  previousDate: string | null;
  changeDelta: number | null;
  status: "within" | "below" | "above" | "empty";
  readings: Array<{
    id: string;
    value: number;
    unit: string;
    recordedAt: string;
    reportId: string;
    reportTitle: string;
  }>;
}

export interface SutraExplanation {
  reportId?: string;
  markerKey: MarkerKey;
  markerName: string;
  testTitle: string;
  reportDate: string;
  recordedValue: string;
  refRange: string;
  positionRatio: number; // 0..1 along reference bar
  statusLabel: string;
  inSimpleTerms: string;
  whatThisMeans: string;
  howThisCompares: string;
  whatSutraCantConfirm: string;
  whenToSpeakWithClinician: string;
  questionsForClinician: string[];
  whatNext: string;
}
