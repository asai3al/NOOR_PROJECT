import { TIMEZONE } from "./config";

export const HIJRI_MONTHS = [
  "محرّم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوّال",
  "ذو القعدة",
  "ذو الحجة",
] as const;

export const WEEKDAYS_AR = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
] as const;

const hijriFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const gregorianFormatter = new Intl.DateTimeFormat("ar-LY-u-nu-latn", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortGregorianFormatter = new Intl.DateTimeFormat("ar-LY-u-nu-latn", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const tripoliClock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIMEZONE,
});

const tripoliISODate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIMEZONE,
});

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isoToDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function dateToIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function cityTodayIso(now: Date = new Date()): string {
  return tripoliISODate.format(now);
}

export function cityClock(now: Date = new Date()): string {
  return tripoliClock.format(now);
}

export function cityNowMinutes(now: Date = new Date()): number {
  const [h, m] = tripoliClock.format(now).split(":").map(Number);
  return h * 60 + m;
}

export function timeToMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function toHijri(iso: string, adjustment = 0) {
  const date = isoToDate(iso);
  if (adjustment) date.setUTCDate(date.getUTCDate() + adjustment);
  const parts = hijriFormatter.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const year = get("year");
  const month = get("month");
  const day = get("day");
  return {
    year,
    month,
    day,
    monthName: HIJRI_MONTHS[Math.max(0, Math.min(11, month - 1))],
    weekday: date.getUTCDay(),
    iso,
  };
}

export function formatGregorian(iso: string): string {
  return gregorianFormatter.format(isoToDate(iso));
}

export function formatGregorianShort(iso: string): string {
  return shortGregorianFormatter.format(isoToDate(iso));
}

export function formatHijri(
  value: { year: number; monthName: string; day: number },
  options: { withSuffix?: boolean } = {},
): string {
  const base = `${value.day} ${value.monthName} ${value.year}`;
  return options.withSuffix === false ? base : `${base} هـ`;
}

export function weekdayName(iso: string): string {
  return WEEKDAYS_AR[isoToDate(iso).getUTCDay()];
}

const ANCHOR_ISO = "2000-01-01";
const ANCHOR_HIJRI = (() => {
  const parts = hijriFormatter.formatToParts(isoToDate(ANCHOR_ISO));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day") };
})();

function hijriSerial(h: { year: number; month: number; day: number }): number {
  return (h.year * 12 + h.month) * 30 + h.day;
}

export function hijriToIso(
  year: number,
  month: number,
  day: number,
  adjustment = 0,
): string {
  const target = { year, month, day };
  const monthDelta = (year * 12 + month) - (ANCHOR_HIJRI.year * 12 + ANCHOR_HIJRI.month);
  const estimateDays = Math.round(monthDelta * 29.530588) + (day - ANCHOR_HIJRI.day);

  let guess = addDays(ANCHOR_ISO, estimateDays + adjustment);

  for (let step = 0; step <= 60; step += 1) {
    for (const direction of step === 0 ? [0] : [1, -1]) {
      const candidate = addDays(guess, step * direction);
      const h = toHijri(candidate, 0);
      if (h.year === target.year && h.month === target.month && h.day === target.day) {
        return addDays(candidate, -adjustment);
      }
    }
  }

  const serial = hijriSerial(target);
  let fallback = addDays(ANCHOR_ISO, estimateDays + adjustment);
  for (let i = 0; i < 400; i += 1) {
    const h = toHijri(fallback, 0);
    if (hijriSerial(h) >= serial) return addDays(fallback, -adjustment);
    fallback = addDays(fallback, 1);
  }
  return addDays(fallback, -adjustment);
}

export function hijriMonthLength(year: number, month: number, adjustment = 0): number {
  const start = hijriToIso(year, month, 1, adjustment);
  let length = 0;
  for (let i = 0; i < 32; i += 1) {
    const h = toHijri(addDays(start, i), adjustment);
    if (h.month !== month || h.year !== year) break;
    length += 1;
  }
  return length;
}

export function hijriMonthMatrix(year: number, month: number, adjustment = 0) {
  const start = hijriToIso(year, month, 1, adjustment);
  const length = hijriMonthLength(year, month, adjustment);
  const startWeekday = isoToDate(start).getUTCDay();
  const leading = (startWeekday + 1) % 7;

  const cells: Array<{
    iso: string;
    hijriDay: number;
    inMonth: boolean;
  }> = [];

  for (let i = 0; i < leading; i += 1) {
    const iso = addDays(start, i - leading);
    cells.push({ iso, hijriDay: toHijri(iso, adjustment).day, inMonth: false });
  }

  for (let i = 0; i < length; i += 1) {
    const iso = addDays(start, i);
    cells.push({ iso, hijriDay: i + 1, inMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const iso = addDays(start, cells.length - leading);
    cells.push({ iso, hijriDay: toHijri(iso, adjustment).day, inMonth: false });
  }

  return { start, length, leading, cells };
}
