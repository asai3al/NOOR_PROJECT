import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { ButtonLink } from "@/components/ui/button";
import { ReciterBrowser, type ReciterSummary } from "@/components/quran/reciter-browser";
import { getReciters, getRewayat } from "@/lib/providers/quran";
import { ChevronIcon, QueueIcon, PinIcon, MenuBookIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "القراء والروايات",
  description:
    "تصفّح قرّاء القرآن الكريم والروايات المتاحة لكل قارئ (حفص، ورش، قالون، الدوري وغيرها)، مع الاستماع المباشر.",
  alternates: { canonical: "/reciters" },
};

export default async function RecitersPage() {
  const [reciters, rewayat] = await Promise.all([
    getReciters().catch(() => []),
    getRewayat().catch(() => []),
  ]);

  const rewayaNames = new Map(rewayat.map((item) => [item.id, item.name]));

  const summaries: ReciterSummary[] = reciters.map((reciter) => {
    const ids = Array.from(new Set(reciter.moshafs.map((moshaf) => moshaf.rewayaId)));
    return {
      id: reciter.id,
      name: reciter.name,
      letter: reciter.name.charAt(0),
      rewayas: ids
        .map((id) => ({ id, name: rewayaNames.get(id) ?? reciter.moshafs[0]?.name ?? "رواية" }))
        .slice(0, 12),
      moshafCount: reciter.moshafs.length,
      totalSurahs: Math.max(0, ...reciter.moshafs.map((moshaf) => moshaf.surahTotal)),
    };
  });

  const rewayaStats = rewayat
    .map((rewaya) => ({
      ...rewaya,
      count: reciters.filter((reciter) =>
        reciter.moshafs.some((moshaf) => moshaf.rewayaId === rewaya.id),
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <Link href="/quran" className="transition-colors hover:text-navy-900">
          القرآن الكريم
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">القراء والروايات</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Badge tone="gold">
            <QueueIcon className="h-3.5 w-3.5" />
            {toArabicDigits(reciters.length)} قارئاً · {toArabicDigits(rewayaStats.length)} رواية
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[40px]">
            القراء والروايات
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            لكل قارئ مصحف واحد أو أكثر، وكل مصحف مرتبط برواية محددة كما يوفّرها mp3quran.net. تُعرض
            السور المتاحة فعلياً لكل رواية فقط، دون افتراض أو إضافة.
          </p>
        </div>

        <ButtonLink href="/quran" variant="outline" size="md">
          <MenuBookIcon className="h-4 w-4" />
          تصفّح السور
        </ButtonLink>
      </div>

      <div className="mt-8">
        {summaries.length === 0 ? (
          <ErrorState
            title="تعذّر تحميل قائمة القرّاء"
            description="لم نتمكن من الوصول إلى واجهة mp3quran. تحقّق من اتصال الخادم ثم أعد تحميل الصفحة."
            action={
              <ButtonLink href="/reciters" size="sm" variant="primary">
                إعادة المحاولة
              </ButtonLink>
            }
          />
        ) : (
          <ReciterBrowser reciters={summaries} />
        )}
      </div>

      {rewayaStats.length > 0 ? (
        <section className="mt-16">
          <SectionHeading
            eyebrow="الروايات المتاحة"
            title="الروايات وعدد قرّائها"
            description="الروايات المعروضة هي التي لها مصاحف فعلية في المصدر. اختر رواية من قائمة البحث للتصفية."
          />
          <ul className="mt-6 flex flex-wrap gap-2">
            {rewayaStats.map((rewaya) => (
              <li
                key={rewaya.id}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-[12px] text-navy-900 shadow-soft"
              >
                {rewaya.name}
                <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] tabular-nums text-muted">
                  {toArabicDigits(rewaya.count)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-10 flex items-start gap-2 rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
        <PinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
        بيانات القرّاء والروايات من mp3quran.net وتُحدَّث دورياً عبر مسار التخزين المؤقت. إذا تعذّر
        تشغيل تلاوة فقد يكون الملف غير متاح من المصدر.
      </p>
    </div>
  );
}
