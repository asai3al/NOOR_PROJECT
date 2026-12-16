"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AsrSchool, City, PrayerDay, PrayerKey } from "@/lib/types";
import {
  cityNowMinutes,
  formatGregorian,
  formatHijri,
  toHijri,
  weekdayName,
} from "@/lib/dates";
import { PRAYER_LABELS, PRAYER_ORDER, formatPrayerTime } from "@/lib/format";
import { cn, toArabicDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { Select } from "@/components/ui/select";
import { PrayerCountdown } from "@/components/prayer/prayer-countdown";
import { PinIcon, ClockIcon, GearIcon, MoonIcon } from "@/components/ui/icons";

const STORAGE_KEY = "nur.prayer.v1";

export interface PrayerMethodOption {
  id: string;
  name: string;
  note: string;
}

const PRAYER_ICONS: Record<PrayerKey, string> = {
  fajr: "M12 3v2M4.9 6.9l1.4 1.4M3 14h2M19 14h2M17.7 6.9l-1.4 1.4M7 18a5 5 0 0 1 10 0",
  sunrise: "M12 4v3M5.6 8.6l2 2M3 17h3M21 17h-3M18.4 8.6l-2 2M7 17a5 5 0 0 1 10 0M3 21h18",
  dhuhr: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-4v2m0 14v2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4m0-12.8 1.4-1.4M4.2 19.8l1.4-1.4",
  asr: "M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm0-3v2m0 14v2M3 12H1m22 0h-2",
  maghrib: "M12 3.5 4 12h16L12 3.5ZM3 16h18M3 20h18",
  isha: "M20 13.2A8 8 0 0 1 10.8 4a8.5 8.5 0 1 0 9.2 9.2Z",
};

const NEXT_PRAYERS: PrayerKey[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

function resolveNextKey(timings: Record<PrayerKey, string>, nowMinutes: number): PrayerKey {
  for (const key of NEXT_PRAYERS) {
    const [hour, minute] = timings[key].split(":").map(Number);
    if (hour * 60 + minute > nowMinutes) return key;
  }
  return "fajr";
}

export function PrayerTimesPanel({
  cities,
  methods,
  defaultCityId,
  defaultMethodId,
  initialDate,
  todayIso,
}: {
  cities: City[];
  methods: PrayerMethodOption[];
  defaultCityId: string;
  defaultMethodId: string;
  initialDate: string;
  todayIso: string;
}) {
  const [cityId, setCityId] = useState(defaultCityId);
  const [methodId, setMethodId] = useState(defaultMethodId);
  const [school, setSchool] = useState<AsrSchool>("standard");
  const [date, setDate] = useState(initialDate);
  const [day, setDay] = useState<PrayerDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);
  const [nowMinutes, setNowMinutes] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          cityId?: string;
          methodId?: string;
          school?: AsrSchool;
        };
        if (saved.cityId && cities.some((city) => city.id === saved.cityId)) {
          setCityId(saved.cityId);
        }
        if (saved.methodId && methods.some((method) => method.id === saved.methodId)) {
          setMethodId(saved.methodId);
        }
        if (saved.school === "hanafi" || saved.school === "standard") setSchool(saved.school);
      }
    } catch {
      /* تجاهل */
    }
  }, [cities, methods]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cityId, methodId, school }));
    } catch {
      /* تجاهل */
    }
  }, [cityId, methodId, school]);

  useEffect(() => {
    const tick = () => setNowMinutes(cityNowMinutes());
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const load = useCallback(
    async (signal: AbortSignal) => {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ city: cityId, method: methodId, school, date });
      try {
        const response = await fetch(`/api/prayer-times?${query.toString()}`, { signal });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error ?? `HTTP ${response.status}`);
        }
        setDay(payload as PrayerDay);
      } catch (caught) {
        if (signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "تعذّر الاتصال بمصدر المواقيت. تحقّق من الإنترنت ثم أعد المحاولة.",
        );
        setDay(null);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [cityId, methodId, school, date],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, requestKey]);

  const city = cities.find((item) => item.id === cityId) ?? cities[0];
  const method = methods.find((item) => item.id === methodId) ?? methods[0];
  const isToday = date === todayIso;
  const nextKey = useMemo(() => {
    if (!day || nowMinutes === null || !isToday) return null;
    return resolveNextKey(day.timings, nowMinutes);
  }, [day, nowMinutes, isToday]);

  const hijri = toHijri(date);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.2fr_1.6fr_1fr_1.2fr]">
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-900">
              <PinIcon className="h-3.5 w-3.5 text-gold-600" />
              المدينة
            </span>
            <Select
              ariaLabel="المدينة"
              size="sm"
              searchable
              searchPlaceholder="ابحث عن مدينة…"
              value={cityId}
              onChange={setCityId}
              options={cities.map((item) => ({
                value: item.id,
                label: item.name,
              }))}
            />
          </div>

          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-900">
              <GearIcon className="h-3.5 w-3.5 text-gold-600" />
              طريقة الحساب
            </span>
            <Select
              ariaLabel="طريقة الحساب"
              size="sm"
              value={methodId}
              onChange={setMethodId}
              options={methods.map((item) => ({
                value: item.id,
                label: item.name,
                hint: item.note,
              }))}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold text-navy-900">مذهب العصر</span>
            <div className="flex rounded-lg border border-line bg-cream/60 p-0.5">
              {(
                [
                  ["standard", "الجمهور"],
                  ["hanafi", "الحنفي"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSchool(value)}
                  aria-pressed={school === value}
                  className={cn(
                    "h-9 flex-1 rounded-md text-[11.5px] font-medium transition-colors",
                    school === value
                      ? "bg-white text-navy-900 shadow-soft"
                      : "text-muted hover:text-navy-900",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-900">
              <ClockIcon className="h-3.5 w-3.5 text-gold-600" />
              التاريخ
            </span>
            <div className="flex gap-2">
              <input
                type="date"
                value={date}
                onChange={(event) => {
                  if (event.target.value) setDate(event.target.value);
                }}
                className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-2.5 text-[12px] text-navy-900 focus:border-gold-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setDate(todayIso)}
                disabled={isToday}
                className="h-10 shrink-0 rounded-lg border border-line bg-white px-2.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:border-gold-400 disabled:opacity-40"
              >
                اليوم
              </button>
            </div>
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-cream/60 px-5 py-3.5">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">
                مواقيت {city.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {weekdayName(date)} · {toArabicDigits(formatGregorian(date))} ·{" "}
                {formatHijri(hijri)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] text-muted">
              <MoonIcon className="h-3 w-3" />
              Africa/Tripoli
            </span>
          </div>

          {error ? (
            <div className="p-5">
              <ErrorState
                title="تعذّر جلب المواقيت"
                description={error}
                action={
                  <button
                    type="button"
                    onClick={() => setRequestKey((value) => value + 1)}
                    className="inline-flex h-10 items-center rounded-lg bg-navy-900 px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    إعادة المحاولة
                  </button>
                }
              />
            </div>
          ) : loading || !day ? (
            <div className="space-y-2 p-5">
              {PRAYER_ORDER.map((key) => (
                <div key={key} className="flex items-center gap-4 rounded-lg border border-line/70 p-4">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="ms-auto h-5 w-24" />
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-line/70">
              {PRAYER_ORDER.map((key) => {
                const active = nextKey === key;
                const isSunrise = key === "sunrise";
                return (
                  <li
                    key={key}
                    className={cn(
                      "flex items-center gap-4 px-5 py-4 transition-colors",
                      active ? "bg-gold-100/50" : "hover:bg-cream/60",
                    )}
                    aria-current={active ? "time" : undefined}
                  >
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border",
                        active
                          ? "border-gold-400 bg-gold-500 text-navy-950"
                          : isSunrise
                            ? "border-line bg-cream text-gold-700"
                            : "border-line bg-cream text-navy-800",
                      )}
                      aria-hidden
                    >
                      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d={PRAYER_ICONS[key]} />
                      </svg>
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-[14px] font-semibold text-navy-900">
                        {PRAYER_LABELS[key]}
                        {isSunrise ? (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-medium text-muted ring-1 ring-line">
                            ليس صلاة
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {isSunrise
                          ? "انتهاء وقت الفجر"
                          : key === "fajr"
                            ? "صلاة الفجر"
                            : key === "dhuhr"
                              ? "صلاة الظهر"
                              : key === "asr"
                                ? "صلاة العصر"
                                : key === "maghrib"
                                  ? "صلاة المغرب"
                                  : "صلاة العشاء"}
                      </p>
                    </div>

                    <div className="text-end">
                      <p
                        className={cn(
                          "font-display text-xl font-bold tabular-nums",
                          active ? "text-gold-700" : "text-navy-900",
                        )}
                      >
                        {formatPrayerTime(day.timings[key])}
                      </p>
                      {active ? (
                        <span className="mt-0.5 inline-block rounded-full bg-gold-500/20 px-2 py-0.5 text-[9.5px] font-bold text-gold-700">
                          الوقت القادم
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="border-t border-line bg-cream/50 px-5 py-3 text-[10.5px] leading-relaxed text-muted">
            المواقيت محسوبة فلكياً من Aladhan، وقد تختلف بدقائق عن تقويم المسجد أو الإعلان الرسمي،
            خصوصاً في الفجر والعشاء. اعتبر الإعلان المحلي مقدّماً عند الاختلاف.
          </p>
        </div>

        <div className="space-y-4">
          {day && isToday ? (
            <PrayerCountdown
              timings={day.timings}
              cityName={day.cityName}
              methodName={day.meta.methodName}
              tone="light"
            />
          ) : day ? (
            <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <h3 className="font-display text-sm font-bold text-navy-900">مواقيت يوم آخر</h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                تعرض الآن مواقيت {weekdayName(date)} {toArabicDigits(formatGregorian(date))}. العدّاد
                التنازلي يعمل ليوم اليوم فقط، فارجع إليه إن أردت معرفة الصلاة القادمة.
              </p>
              <button
                type="button"
                onClick={() => setDate(todayIso)}
                className="mt-3 h-9 rounded-lg border border-line bg-white px-3 text-[11.5px] font-semibold text-navy-900 transition-colors hover:border-gold-400"
              >
                العودة إلى اليوم
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-8 w-24" />
            </div>
          )}

          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="font-display text-sm font-bold text-navy-900">تفاصيل الحساب</h3>
            <dl className="mt-3 space-y-2.5 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المدينة</dt>
                <dd className="font-medium text-navy-900">{city.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الإحداثيات</dt>
                <dd className="tabular-nums text-navy-900">
                  {toArabicDigits(city.latitude.toFixed(4))}° / {toArabicDigits(city.longitude.toFixed(4))}°
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الطريقة</dt>
                <dd className="max-w-[60%] text-end font-medium text-navy-900">{method.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">العصر</dt>
                <dd className="font-medium text-navy-900">
                  {school === "hanafi" ? "مذهب الحنفي" : "مذهب الجمهور"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المنطقة الزمنية</dt>
                <dd className="font-medium text-navy-900">Africa/Tripoli</dd>
              </div>
            </dl>
            <p className="mt-3 rounded-lg bg-cream/70 p-2.5 text-[10.5px] leading-relaxed text-muted">
              {method.note}
            </p>
          </div>

          <div className="rounded-xl border border-gold-200 bg-gold-100/40 p-4">
            <p className="text-[11.5px] leading-relaxed text-navy-900">
              <span className="font-bold">ملاحظة شرعية:</span> يُستحب تعجيل الفجر وتأخير العشاء في
              حدود السنة، والمواقيت المعروضة تقديرية للاستعانة لا للفتوى. عند تعارضها مع أذان
              المسجد المحلي فالعبرة بالأذان.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
