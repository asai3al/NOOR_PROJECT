import type { Metadata } from "next";
import Link from "next/link";
import { PrayerTimesPanel } from "@/components/prayer/prayer-times-panel";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { CITIES, PRAYER_METHODS } from "@/lib/providers/prayer";
import { cityTodayIso } from "@/lib/dates";
import { ChevronIcon, ClockIcon, PinIcon, GearIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";
import { DEFAULT_CITY_ID, DEFAULT_METHOD } from "@/lib/config";

export const metadata: Metadata = {
  title: "مواقيت الصلاة في ليبيا",
  description:
    "مواقيت الصلاة اليومية في ٣٥ مدينة ليبية مع اختيار طريقة الحساب ومذهب العصر، محسوبة فلكياً من Aladhan بتوقيت Africa/Tripoli.",
  alternates: { canonical: "/prayer-times" },
};

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

function normalizeDate(value: string | undefined): string {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(parsed.getTime())) return value;
  }
  return cityTodayIso();
}

export default async function PrayerTimesPage({ searchParams }: PageProps) {
  const { date } = await searchParams;
  const todayIso = cityTodayIso();
  const initialDate = normalizeDate(date);

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">مواقيت الصلاة</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Badge tone="gold">
            <ClockIcon className="h-3.5 w-3.5" />
            {toArabicDigits(CITIES.length)} مدينة ليبية
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[40px]">
            مواقيت الصلاة
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            اختر مدينتك وطريقة الحساب المناسبة، واحصل على مواقيت الفجر والظهر والعصر والمغرب والعشاء
            ليوم محدد، مع عدّاد للوقت القادم. كل المواقيت بتوقيت ليبيا الرسمي.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-[11px] text-muted shadow-soft">
            <PinIcon className="h-3.5 w-3.5 text-gold-600" />
            التوقيت: Africa/Tripoli
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-[11px] text-muted shadow-soft">
            <GearIcon className="h-3.5 w-3.5 text-gold-600" />
            {toArabicDigits(PRAYER_METHODS.length)} طريقة حساب
          </span>
        </div>
      </div>

      <div className="mt-8">
        <PrayerTimesPanel
          cities={CITIES}
          methods={PRAYER_METHODS.map((method) => ({
            id: method.id,
            name: method.name,
            note: method.note,
          }))}
          defaultCityId={DEFAULT_CITY_ID}
          defaultMethodId={DEFAULT_METHOD}
          initialDate={initialDate}
          todayIso={todayIso}
        />
      </div>

      <section className="mt-16">
        <SectionHeading
          eyebrow="لفهم أدق"
          title="أسئلة شائعة عن المواقيت"
          description="إجابات موجزة تساعدك على اختيار الإعداد الأنسب، دون الدخول في تفاصيل فقهية موسّعة."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            {
              q: "لماذا تختلف المواقيت عن تقويم المسجد؟",
              a: "المواقيت محسوبة فلكياً بدرجات زوايا محددة لكل طريقة (مثل ١٨° للفجر في رابطة العالم الإسلامي). قد يعتمد مسجدك طريقة أخرى أو ضبطاً محلياً، وقد يقدّم الأذان أو يؤخره دقائق.",
            },
            {
              q: "أي طريقة أختار في ليبيا؟",
              a: "رابطة العالم الإسلامي (الافتراضية) شائعة، والهيئة المصرية للمساحة قريبة من التقويم المستخدم في شمال أفريقيا. جرّب الطريقتين وقارن مع أذان مسجدك، ويمكنك ضبط الاختيار ليُحفظ على جهازك.",
            },
            {
              q: "ما الفرق بين مذهب الجمهور والحنفي؟",
              a: "يختلف وقت العصر: الجمهور يحسبه عندما يصير ظل الشيء مثله، والحنفي عندما يصير مثليه. الظهر والمغرب والعشاء قد تتأثر قليلاً بالحساب أيضاً.",
            },
            {
              q: "هل المواقيت دقيقة دائماً؟",
              a: "هي تقدير فلكي دقيق لحدود دقائق، لكنها ليست إعلاناً رسمياً. عند التعارض مع أذان المسجد المحلي فالعبرة بالأذان، والمواقيت هنا للاستعانة والتخطيط.",
            },
          ].map((item) => (
            <div key={item.q} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <h3 className="font-display text-[14px] font-bold text-navy-900">{item.q}</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-8 flex items-start gap-2 rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
        <PinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
        إحداثيات المدن من OpenStreetMap (رخصة ODbL)، والمواقيت من Aladhan API. تُحفظ مدينتك
        وطريقتك المفضلة في متصفحك فقط.
      </p>
    </div>
  );
}
