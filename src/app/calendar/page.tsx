import type { Metadata } from "next";
import Link from "next/link";
import { HijriCalendar } from "@/components/calendar/hijri-calendar";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import {
  HIJRI_MONTHS,
  formatGregorian,
  formatHijri,
  toHijri,
  cityTodayIso,
} from "@/lib/dates";
import { ISLAMIC_OCCASIONS } from "@/lib/occasions";
import { ChevronIcon, MoonIcon, PinIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "التقويم الهجري",
  description:
    "تقويم هجري تفاعلي محسوب وفق تقويم أم القرى، مع المقابل الميلادي لكل يوم والمناسبات الهجرية المعروفة، وإمكانية ضبط فارق يوم واحد.",
  alternates: { canonical: "/calendar" },
};

export default function CalendarPage() {
  const todayIso = cityTodayIso();
  const hijri = toHijri(todayIso);

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">التقويم الهجري</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Badge tone="gold">
            <MoonIcon className="h-3.5 w-3.5" />
            {formatHijri(hijri)}
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[40px]">
            التقويم الهجري
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            تصفّح الشهور الهجرية والمقابل الميلادي لكل يوم، وتعرّف على المناسبات المعروفة. الحساب
            يعتمد تقويم أم القرى، ويمكنك ضبط فارق يوم واحد إذا اختلف تقويم بلدك.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white px-4 py-3 shadow-soft">
          <p className="text-[10px] text-muted">اليوم</p>
          <p className="mt-0.5 font-display text-[15px] font-bold text-navy-900">
            {toArabicDigits(formatGregorian(todayIso))}
          </p>
          <p className="mt-1 text-[11px] text-gold-700">{formatHijri(hijri, { withSuffix: false })}</p>
        </div>
      </div>

      <div className="mt-8">
        <HijriCalendar todayIso={todayIso} />
      </div>

      <section className="mt-12 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
          <h2 className="font-display text-base font-bold text-navy-900">مناسبات السنة الهجرية</h2>
          <p className="mt-1.5 text-[11.5px] text-muted">
            {toArabicDigits(ISLAMIC_OCCASIONS.length)} مناسبة مسجّلة، والتواريخ تقديرية قابلة للاختلاف
            يوماً واحداً.
          </p>
          <ul className="mt-4 divide-y divide-line/70">
            {ISLAMIC_OCCASIONS.map((occasion) => (
              <li key={occasion.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-navy-900">{occasion.title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{occasion.summary}</p>
                </div>
                <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[10px] text-muted">
                  {toArabicDigits(occasion.day)} {HIJRI_MONTHS[occasion.month - 1]}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-gold-200 bg-gold-100/40 p-5">
            <h2 className="font-display text-sm font-bold text-navy-900">تنبيه مهم</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-navy-900/85">
              التقويم الهجري في الإسلام يثبت برؤية الهلال، والحساب الفلكي تقديري. قد يبدأ الشهر
              وينتهي في بلد قبل آخر بيوم، والعبرة بالإعلان الرسمي في بلدك. استخدم أزرار الضبط
              (‎−١ / ٠ / +١) لمطابقة التقويم المحلي.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-navy-900">
              <PinIcon className="h-4 w-4 text-gold-600" />
              فروق قد تلاحظها
            </h2>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• بين تقويم أم القرى والرؤية المحلية في ليبيا قد يظهر فرق يوم.</li>
              <li>• تواريخ المناسبات تُحسب هجرياً، لذا يتغيّر مقابلها الميلادي كل سنة.</li>
              <li>• ليست كل المناسبات أعياداً، وبعضها ذكريات تاريخية لا يترتب عليها عمل خاص.</li>
            </ul>
            <ErrorState
              compact
              className="mt-3"
              title="ملاحظة"
              description="تعتمد المنصة على الحساب الفلكي فقط، ولا تُصدر إعلانات رسمية لبدايات الشهور."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
