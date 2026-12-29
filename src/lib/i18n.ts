import type { AppLanguage } from "./types";

export interface LocalizedStrings {
  greeting: (name: string) => string;
  subtitle: string;
  navHome: string;
  navRecords: string;
  navTrack: string;
  navSutra: string;
  navProfile: string;
  vitalityTriad: string;
  essentialMarkers: string;
  recentHealthRecords: string;
  quickActions: string;
  addHealthReport: string;
  viewTracking: string;
  languageName: string;
}

const DICTIONARY: Record<AppLanguage, LocalizedStrings> = {
  en: {
    greeting: (name: string) => `Good morning, ${name.split(" ")[0] || "Kalpana"}`,
    subtitle: "Your health records, in one place.",
    navHome: "Home",
    navRecords: "Records",
    navTrack: "Track",
    navSutra: "Sutra",
    navProfile: "Profile",
    vitalityTriad: "VITALITY TRIAD",
    essentialMarkers: "Your essential health markers",
    recentHealthRecords: "Recent health records",
    quickActions: "Quick actions",
    addHealthReport: "Add health report",
    viewTracking: "View tracking",
    languageName: "English",
  },
  bn: {
    greeting: (name: string) => `সুপ্রভাত, ${name.split(" ")[0] || "কল্পনা"}`,
    subtitle: "আপনার সব স্বাস্থ্য রিপোর্ট, এক জায়গায়।",
    navHome: "হোম",
    navRecords: "রিপোর্ট",
    navTrack: "ট্র্যাক",
    navSutra: "সূত্র",
    navProfile: "প্রোফাইল",
    vitalityTriad: "ভাইটালিটি ট্রায়াড",
    essentialMarkers: "আপনার প্রয়োজনীয় স্বাস্থ্য সূচক",
    recentHealthRecords: "সাম্প্রতিক স্বাস্থ্য রিপোর্ট",
    quickActions: "দ্রুত কাজ",
    addHealthReport: "রিপোর্ট যোগ করুন",
    viewTracking: "ট্র্যাকিং দেখুন",
    languageName: "বাংলা (Bengali)",
  },
  hi: {
    greeting: (name: string) => `सुप्रभात, ${name.split(" ")[0] || "कल्पना"}`,
    subtitle: "आपकी सभी स्वास्थ्य रिपोर्ट, एक ही स्थान पर।",
    navHome: "होम",
    navRecords: "रिकॉर्ड",
    navTrack: "ट्रैक",
    navSutra: "सूत्र",
    navProfile: "प्रोफ़ाइल",
    vitalityTriad: "वाइटैलिटी ट्रायड",
    essentialMarkers: "आपके प्रमुख स्वास्थ्य मानक",
    recentHealthRecords: "हाल की स्वास्थ्य रिपोर्ट",
    quickActions: "त्वरित कार्य",
    addHealthReport: "रिपोर्ट जोड़ें",
    viewTracking: "ट्रैकिंग देखें",
    languageName: "हिन्दी (Hindi)",
  },
};

export function getStrings(lang: AppLanguage | undefined): LocalizedStrings {
  return DICTIONARY[lang ?? "en"] ?? DICTIONARY.en;
}
