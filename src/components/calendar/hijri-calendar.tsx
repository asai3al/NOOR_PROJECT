"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  HIJRI_MONTHS,
  formatGregorian,
  formatHijri,
  hijriMonthMatrix,
  isoToDate,
  toHijri,
  weekdayName,
} from "@/lib/dates";
import { ISLAMIC_OCCASIONS, WEEKLY_REMINDERS } from "@/lib/occasions";
import { cn, toArabicDigits } from "@/lib/utils";
import { ChevronIcon, MoonIcon, PinIcon } from "@/components/ui/icons";

const STORAGE_KEY = "nur.calendar.v1";
const CALENDAR_WEEKDAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

const TYPE_LABEL: Record<string, string> = {
  major: "مناسبة كبرى",
  observance: "ذكرى",
  recommended: "عمل مستحب",
};

function shiftMonth(year: number, month: number, delta: number) {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

export function HijriCalendar({ todayIso }: { todayIso: string }) {
  const [adjustment, setAdjustment] = useState(0);
  const [selectedIso, setSelectedIso] = useState(todayIso);
  const [view, setView] = useState(() => {
    const h = toHijri(todayIso, 0);
    return { year: h.year, month: h.month };
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { adjustment?: number };
        if (saved.adjustment === -1 || saved.adjustment === 1) setAdjustment(saved.adjustment);
      }
    } catch {
      /* تجاهل */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ adjustment }));
    } catch {
      /* تجاهل */
    }
  }, [adjustment]);

  const matrix = useMemo(
    () => hijriMonthMatrix(view.year, view.month, adjustment),
    [view.year, view.month, adjustment],
  );

  const selectedHijri = toHijri(selectedIso, adjustment);
  const todayHijri = toHijri(todayIso, adjustment);
  const monthOccasions = ISLAMIC_OCCASIONS.filter((item) => item.month === view.month);
  const selectedOccasions = ISLAMIC_OCCASIONS.filter(
    (item) => item.month === selectedHijri.month && item.day === selectedHijri.day,
  );

  const goToday = () => {
    setSelectedIso(todayIso);
    setView({ year: todayHijri.year, month: todayHijri.month });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/60 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView((current) => shiftMonth(current.year, current.month, -1))}
              aria-label="الشهر السابق"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white text-navy-900 transition-colors hover:border-gold-400"
            >
              <ChevronIcon className="h-4 w-4 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => setView((current) => shiftMonth(current.year, current.month, 1))}
              aria-label="الشهر التالي"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white text-navy-900 transition-colors hover:border-gold-400"
            >
              <ChevronIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="text-center">
            <p className="font-display text-lg font-bold text-navy-900">
              {HIJRI_MONTHS[view.month - 1]} {toArabicDigits(view.year)} هـ
            </p>
            <p className="mt-0.5 text-[10.5px] text-muted">
              {formatGregorian(matrix.start)} — {toArabicDigits(matrix.length)} يوماً
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToday}
              className="inline-flex h-9 items-center rounded-md bg-navy-900 px-3 text-[11.5px] font-semibold text-white transition-colors hover:bg-navy-800"
            >
              اليوم
            </button>
            <div className="flex items-center rounded-md border border-line bg-white p-0.5">
              {[-1, 0, 1].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAdjustment(value)}
                  aria-pressed={adjustment === value}
                  title="ضبط فرق التاريخ الهجري يوماً واحداً"
                  className={cn(
                    "h-7 min-w-7 rounded px-1.5 text-[11px] tabular-nums transition-colors",
                    adjustment === value
                      ? "bg-gold-500 font-bold text-navy-950"
                      : "text-muted hover:text-navy-900",
                  )}
                >
                  {value === 0 ? "٠" : value > 0 ? "+١" : "−١"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 px-3 pt-3">
          {CALENDAR_WEEKDAYS.map((day) => (
            <div
              key={day}
              className="pb-2 text-center text-[10px] font-semibold tracking-wide text-muted"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 p-3 pt-0">
          {matrix.cells.map((cell) => {
            const hijri = toHijri(cell.iso, adjustment);
            const isSelected = cell.iso === selectedIso;
            const isToday = cell.iso === todayIso;
            const hasOccasion = ISLAMIC_OCCASIONS.some(
              (item) => item.month === hijri.month && item.day === hijri.day,
            );
            const friday = isoToDate(cell.iso).getUTCDay() === 5;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedIso(cell.iso)}
                aria-pressed={isSelected}
                aria-label={`${toArabicDigits(cell.hijriDay)} ${hijri.monthName} ${toArabicDigits(
                  hijri.year,
                )} هـ — ${toArabicDigits(formatGregorian(cell.iso))}`}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border text-center transition-all duration-150",
                  cell.inMonth
                    ? "border-transparent hover:border-gold-300 hover:bg-gold-100/40"
                    : "border-transparent text-muted/35 hover:bg-cream",
                  isSelected
                    ? "border-gold-500 bg-gold-100/70 shadow-soft"
                    : cell.inMonth
                      ? "bg-transparent"
                      : "bg-transparent",
                  isToday && !isSelected ? "bg-navy-900/[0.045]" : "",
                )}
              >
                <span
                  className={cn(
                    "font-display text-[15px] font-bold leading-none tabular-nums",
                    cell.inMonth
                      ? isSelected
                        ? "text-gold-800"
                        : friday
                          ? "text-gold-800"
                          : "text-navy-900"
                      : "text-muted",
                  )}
                >
                  {toArabicDigits(cell.hijriDay)}
                </span>
                <span className="text-[8.5px] leading-none text-muted">
                  {toArabicDigits(isoToDate(cell.iso).getUTCDate())}
                </span>
                {hasOccasion ? (
                  <span
                    aria-hidden
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-gold-500"
                  />
                ) : null}
                {isToday ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-2 top-1 h-[2px] rounded-full bg-navy-900/70"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-cream/50 px-4 py-2.5 text-[10.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
            يوم فيه مناسبة أو تذكير
          </span>
          <span>تقويم أم القرى — قد يختلف يوماً واحداً بحسب رؤية الهلال.</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
          <div className="relative overflow-hidden bg-navy-900 p-5 text-white">
            <span className="pattern-nur absolute inset-0 opacity-10" aria-hidden />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] text-gold-300">{weekdayName(selectedIso)}</p>
                <p className="mt-1 font-display text-2xl font-extrabold leading-tight">
                  {toArabicDigits(selectedHijri.day)} {selectedHijri.monthName}{" "}
                  {toArabicDigits(selectedHijri.year)} هـ
                </p>
                <p className="mt-1.5 text-[12px] text-white/65">
                  {toArabicDigits(formatGregorian(selectedIso))}
                </p>
              </div>
              <span aria-hidden className="arch-sm flex h-12 w-12 items-center justify-center border border-gold-400/40 bg-white/5 text-gold-300">
                <MoonIcon className="h-5 w-5" />
              </span>
            </div>

            {selectedIso === todayIso ? (
              <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-2.5 py-1 text-[10.5px] text-gold-200">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                هذا هو اليوم
              </p>
            ) : null}
          </div>

          <div className="p-4">
            {selectedOccasions.length > 0 ? (
              <ul className="space-y-3">
                {selectedOccasions.map((occasion) => (
                  <li key={occasion.id} className="rounded-lg border border-gold-200 bg-gold-100/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-[14px] font-bold text-navy-900">
                        {occasion.title}
                      </p>
                      <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-gold-700">
                        {TYPE_LABEL[occasion.type]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-navy-800/85">
                      {occasion.summary}
                    </p>
                    {occasion.note ? (
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">{occasion.note}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-cream/70 p-3 text-[12px] leading-relaxed text-muted">
                لا توجد مناسبة مسجّلة في هذا اليوم. اليوم فرصة للعمل الصالح والذكر، وكل يوم من أيام
                المسلم موسم خير.
              </p>
            )}

            <Link
              href={`/prayer-times?date=${selectedIso}`}
              className="mt-4 inline-flex items-center gap-2 text-[12px] font-semibold text-navy-900 transition-colors hover:text-gold-700"
            >
              <PinIcon className="h-3.5 w-3.5" />
              مواقيت الصلاة في هذا اليوم
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
          <h2 className="font-display text-sm font-bold text-navy-900">
            مناسبات شهر {HIJRI_MONTHS[view.month - 1]}
          </h2>
          {monthOccasions.length === 0 ? (
            <p className="mt-2 text-[11.5px] text-muted">لا توجد مناسبات مسجّلة في هذا الشهر.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {monthOccasions.map((occasion) => (
                <li
                  key={occasion.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-cream/70 px-3 py-2"
                >
                  <span className="text-[12px] text-navy-900">{occasion.title}</span>
                  <span className="shrink-0 text-[10.5px] tabular-nums text-muted">
                    {toArabicDigits(occasion.day)} {HIJRI_MONTHS[occasion.month - 1]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
          <h2 className="font-display text-sm font-bold text-navy-900">تذكير أسبوعي</h2>
          <ul className="mt-3 space-y-2.5">
            {WEEKLY_REMINDERS.map((item) => (
              <li key={item.title} className="text-[11.5px] leading-relaxed">
                <span className="font-semibold text-navy-900">{item.title}: </span>
                <span className="text-muted">{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
