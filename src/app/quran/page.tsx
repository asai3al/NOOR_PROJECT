import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { SurahBrowser } from "@/components/quran/surah-browser";
import { ResumeCard } from "@/components/player/resume-card";
import { ErrorState } from "@/components/ui/error-state";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSurahs } from "@/lib/providers/quran";
import { MenuBookIcon, ChevronIcon, QueueIcon, PinIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "القرآن الكريم",
  description:
    "تصفّح سور القرآن الكريم الـ١١٤ بالرسم العثماني، واستمع إلى التلاوات بروايات متعددة من قرّاء موثوقين.",
  alternates: { canonical: "/quran" },
};

export default async function QuranPage() {
  const surahs = await getSurahs().catch(() => []);

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">القرآن الكريم</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Badge tone="gold">
            <MenuBookIcon className="h-3.5 w-3.5" />
            المصحف الشريف
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[40px]">
            القرآن الكريم
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            تصفّح السور بالرسم العثماني، واقرأ النص كاملاً، واستمع إلى التلاوة من قرّاء مختلفين
            وبروايات متعددة. النص من quran.com والتلاوات من mp3quran.net.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href="/reciters" variant="primary" size="md">
            <QueueIcon className="h-4 w-4" />
            تصفّح القرّاء والروايات
          </ButtonLink>
          <ButtonLink href="/quran/surah/1" variant="outline" size="md">
            ابدأ بالفاتحة
          </ButtonLink>
        </div>
      </div>

      <div className="mt-8">
        <ResumeCard />

        {surahs.length === 0 ? (
          <ErrorState
            title="تعذّر تحميل قائمة السور"
            description="لم نتمكن من الوصول إلى مصدر نصوص القرآن. تحقّق من اتصال الخادم بالإنترنت ثم أعد تحميل الصفحة."
            action={
              <ButtonLink href="/quran" size="sm" variant="primary">
                إعادة المحاولة
              </ButtonLink>
            }
          />
        ) : (
          <SurahBrowser surahs={surahs} />
        )}
      </div>

      <section className="mt-16">
        <SectionHeading
          eyebrow="طريقة الاستماع"
          title="كيف تستمع؟"
          description="ثلاث خطوات بسيطة، مع حفظ موضع الاستماع تلقائياً على جهازك."
        />
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "اختر السورة",
              text: "افتح السورة من الشبكة أعلاه لقراءة نصها والاستماع إليها.",
            },
            {
              title: "اختر القارئ والرواية",
              text: "من صفحة السورة أو صفحة القارئ، اختر التلاوة التي تناسبك.",
            },
            {
              title: "تابع من حيث توقفت",
              text: "تبقى قائمة التشغيل ومفضّلتك محفوظة محلياً في متصفحك.",
            },
          ].map((step, index) => (
            <li key={step.title} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold-500 text-[12px] font-bold text-navy-950">
                {toArabicDigits(index + 1)}
              </span>
              <h3 className="mt-3 font-display text-[15px] font-bold text-navy-900">{step.title}</h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-10 flex items-start gap-2 rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
        <PinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
        نعتمد الرسم العثماني كما يوفره quran.com. قد تختلف بعض علامات الضبط بين المصاحف المطبوعة،
        والعبرة بما يوافق مصحف المدينة النبوية.
      </p>
    </div>
  );
}
