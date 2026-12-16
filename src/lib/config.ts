export const SITE = {
  name: "نور",
  tagline: "رفيقك في العبادة",
  description:
    "منصة نور: الاستماع إلى القرآن الكريم بمختلف الروايات، وحديث اليوم من الكتب الستة، والتقويم الهجري، ومواقيت الصلاة في ليبيا، والبث المباشر للحرمين الشريفين.",
  locale: "ar_LY",
  lang: "ar",
} as const;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const TIMEZONE = "Africa/Tripoli";

export const DEFAULT_CITY_ID = "tripoli";
export const DEFAULT_METHOD: import("./types").PrayerMethodId = "MWL";
export const DEFAULT_SCHOOL: import("./types").AsrSchool = "standard";

export const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/quran", label: "القرآن الكريم" },
  { href: "/reciters", label: "القراء والروايات" },
  { href: "/calendar", label: "التقويم الهجري" },
  { href: "/prayer-times", label: "مواقيت الصلاة" },
  { href: "/live", label: "البث المباشر" },
  { href: "/about", label: "حول المنصة" },
] as const;

export const QURAN_SOURCE = {
  audio: "mp3quran.net",
  audioUrl: "https://mp3quran.net",
  text: "quran.com",
  textUrl: "https://quran.com",
} as const;

export const PRAYER_SOURCE = {
  name: "Aladhan (طريقة الحساب الفلكي)",
  url: "https://aladhan.com",
} as const;

export const HADITH_SOURCE = {
  primary: "sunnah.com — بيانات مجمّعة عبر مشروع hadith-json",
  url: "https://sunnah.com",
  grades: "أحكام المحدّثين كما وردت في fawazahmed0/hadith-api",
} as const;
