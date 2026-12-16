import type { PrayerKey } from "@/lib/types";
import { toArabicDigits } from "@/lib/utils";

export const PRAYER_ORDER: PrayerKey[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

/** يحوّل HH:MM (24 ساعة) إلى صيغة ١٢ ساعة بأرقام عربية. */
export function formatPrayerTime(value: string): string {
  const [rawHour, rawMinute] = value.split(":").map(Number);
  if (!Number.isFinite(rawHour) || !Number.isFinite(rawMinute)) return value;
  const suffix = rawHour < 12 ? "ص" : "م";
  const hour = rawHour % 12 === 0 ? 12 : rawHour % 12;
  return `${toArabicDigits(String(hour).padStart(2, "0"))}:${toArabicDigits(
    String(rawMinute).padStart(2, "0"),
  )} ${suffix}`;
}

export function formatMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours <= 0) return `${toArabicDigits(mins)} دقيقة`;
  return `${toArabicDigits(hours)} س ${toArabicDigits(mins)} د`;
}

export function formatCountdown(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${toArabicDigits(String(hours).padStart(2, "0"))}:${toArabicDigits(
    String(mins).padStart(2, "0"),
  )}`;
}
