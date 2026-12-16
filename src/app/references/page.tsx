import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Divider } from "@/components/ui/ornament";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  CheckIcon,
  ChevronIcon,
  ClockIcon,
  CodeIcon,
  ExternalIcon,
  LayersIcon,
  MenuBookIcon,
  MoonIcon,
  MosqueIcon,
  PinIcon,
  PlayIcon,
  SparkIcon,
} from "@/components/ui/icons";
import {
  CONTENT_SOURCES,
  SOURCES_LAST_VERIFIED,
  TECH_REFERENCES,
} from "@/lib/sources";
import { toArabicDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "المراجع والمصادر",
  description:
    "المراجع الكاملة لمنصة نور: مصادر النص القرآني والتلاوات والأحاديث والمواقيت والتقويم والبث، والمراجع التقنية والتراخيص ومنهجية التحقق.",
  alternates: { canonical: "/references" },
};

const SOURCE_ICONS = {
  "quran-text": MenuBookIcon,
  "quran-audio": PlayIcon,
  "hadith-source": LayersIcon,
  "hadith-grades": CheckIcon,
  prayer: ClockIcon,
  cities: PinIcon,
  hijri: MoonIcon,
  streams: MosqueIcon,
} as const;

const CHECKS = [
  "التحقق من استجابة واجهات المصادر وروابط الصوت والتضمين آلياً.",
  "مقارنة نصوص الأحاديث بدرجاتها قبل إدخالها إلى بركة حديث اليوم.",
  "عرض النص القرآني كما يرده المصدر، دون تعديل أو إعادة صياغة.",
  "بناء المواقيت بإحداثيات صريحة وتوقيت ليبيا ومذهب العصر المختار.",
  "التحقق من حالة البث الرسمي من الخادم، فلا يظهر مؤشر «مباشر» إلا بعد تأكيد يوتيوب أن البث نشط وقابل للتضمين.",
] as const;

export default function ReferencesPage() {
  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">المراجع والمصادر</span>
      </nav>

      <header className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <div>
          <Badge tone="gold">
            <LayersIcon className="h-3.5 w-3.5" />
            الشفافية أولاً
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[42px]">
            المراجع والمصادر
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted sm:text-[15px]">
            كل معلومة دينية أو تقنية في نور لها أصل معلن. جمعنا هنا مصادر المحتوى
            والمراجع التقنية والتراخيص، حتى تراجع ما تحتاجه دون ازدحام الواجهة.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
          <p className="flex items-center gap-2 text-[11px] font-semibold text-navy-900">
            <SparkIcon className="h-4 w-4 text-gold-500" />
            حالة التحقق الحالية
          </p>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              { value: "١٠/١٠", label: "فحوص المصادر" },
              { value: toArabicDigits(CONTENT_SOURCES.length), label: "مصادر محتوى" },
              { value: toArabicDigits(TECH_REFERENCES.length), label: "مراجع تقنية" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-cream px-2 py-3">
                <p className="font-display text-lg font-extrabold text-navy-900">{item.value}</p>
                <p className="mt-1 text-[10px] text-muted">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
            آخر تحقق: {SOURCES_LAST_VERIFIED} · يمكنك تشغيل الفحص الآلي بنفسك:
          </p>
          <code
            dir="ltr"
            className="mt-2 flex items-center justify-center rounded-lg bg-navy-900/[0.05] px-2 py-1.5 font-mono text-[10px] text-navy-800"
          >
            npm run verify:sources
          </code>
        </div>
      </header>

      <nav aria-label="محتويات الصفحة" className="mt-7 flex flex-wrap gap-2">
        {[
          { href: "#content-sources", label: "مصادر المحتوى" },
          { href: "#tech-references", label: "المراجع التقنية" },
          { href: "#verification", label: "منهجية التحقق" },
          { href: "#licenses", label: "التراخيص والحدود" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex h-8 items-center rounded-full border border-line bg-white px-3.5 text-[11.5px] font-medium text-navy-800 transition-colors hover:border-gold-300 hover:bg-gold-100/40"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <section id="content-sources" className="mt-14 scroll-mt-24">
        <SectionHeading
          eyebrow="مصادر المحتوى"
          title="كل نص له مصدر معلن"
          description="ثمانية مصادر تغطي القرآن والتلاوات والأحاديث والمواقيت والتقويم والبث. الروابط تفتح في تبويب جديد."
        />

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {CONTENT_SOURCES.map((source, index) => {
            const Icon = SOURCE_ICONS[source.id as keyof typeof SOURCE_ICONS] ?? MenuBookIcon;
            return (
              <article
                key={source.id}
                className="group flex flex-col rounded-xl border border-line bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card"
              >
                <div className="flex items-start gap-3">
                  <span className="arch-sm flex h-11 w-11 shrink-0 items-center justify-center border border-gold-300/70 bg-gold-100/50 text-navy-900">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-[15px] font-bold text-navy-900">
                        {source.title}
                      </h2>
                      <span className="shrink-0 font-display text-[11px] font-bold tabular-nums text-muted">
                        {toArabicDigits(String(index + 1).padStart(2, "0"))}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-gold-800">{source.provider}</p>
                  </div>
                </div>

                <p className="mt-3 flex-1 text-[12px] leading-relaxed text-muted">{source.detail}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
                  <span className="rounded-full bg-cream px-2.5 py-1 text-[10px] text-muted">
                    {source.license}
                  </span>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-800 transition-colors hover:text-gold-800"
                  >
                    زيارة المصدر
                    <ExternalIcon className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="tech-references" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="المراجع التقنية"
          title="ما بُنيت عليه المنصة"
          description="الوثائق الرسمية التي استند إليها القرار التقني والتصميمي، من التوجيه إلى الإتاحة."
        />

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {TECH_REFERENCES.map((reference) => (
            <a
              key={reference.id}
              href={reference.href}
              target="_blank"
              rel="noreferrer noopener"
              className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card"
            >
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900/[0.045] text-navy-900 transition-colors group-hover:bg-gold-500 group-hover:text-navy-950">
                {reference.id === "next" || reference.id === "react" ? (
                  <CodeIcon className="h-4 w-4" />
                ) : reference.id === "aria" || reference.id === "webdev" ? (
                  <SparkIcon className="h-4 w-4" />
                ) : (
                  <LayersIcon className="h-4 w-4" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="block font-display text-[13.5px] font-bold text-navy-900">
                    {reference.title}
                  </span>
                  <ExternalIcon className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-colors group-hover:text-gold-700" />
                </span>
                <span className="mt-1 block text-[11.5px] leading-relaxed text-muted">
                  {reference.detail}
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section id="verification" className="mt-16 scroll-mt-24">
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
            <div className="pattern-nur absolute inset-0 opacity-[0.08]" aria-hidden />
            <div className="relative">
              <Badge tone="onDark">
                <CheckIcon className="h-3.5 w-3.5" />
                فحص آلي ودوري
              </Badge>
              <h2 className="mt-4 font-display text-2xl font-bold">كيف نتحقق قبل النشر؟</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/65">
                لا نعتمد على «يبدو صحيحاً». كل مصدر يمر بفحص قابل للتكرار، وأي فشل يظهر
                كحالة خطأ واضحة بدلاً من محتوى بديل غير موثّق.
              </p>
              <ul className="mt-5 grid gap-2.5">
                {CHECKS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-white/80">
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                      <CheckIcon className="h-2.5 w-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold-300 transition-colors hover:text-gold-200"
              >
                اقرأ منهجية المحتوى كاملة
                <ChevronIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-white p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-navy-900">حدود مهمة</h2>
            <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-muted">
              <li>• التواريخ الهجرية تقديرية وقد تختلف يوماً بحسب رؤية الهلال.</li>
              <li>• المواقيت حساب فلكي، والعبرة عند التعارض بأذان المسجد المحلي.</li>
              <li>• درجات الأحاديث منقولة من مصادرها ولا تصدر المنصة حكماً شرعياً.</li>
              <li>• البث مضمّن من القنوات الرسمية وقد ينقطع من المصدر.</li>
            </ul>
            <Divider className="my-5" />
            <p className="text-[11px] leading-relaxed text-muted">
              للتواصل بخصوص تصحيح مصدر أو الإبلاغ عن خطأ، استخدم صفحة المساهمة.
            </p>
            <ButtonLink href="/contribute" variant="outline" size="sm" className="mt-4">
              ساهم في التصحيح
              <ChevronIcon className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="licenses" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="التراخيص"
          title="الاستخدام والحدود"
          description="المنصة تعرض محتوى من مصادرها ولا تدّعي ملكيته. راجع شروط كل مصدر قبل إعادة الاستخدام."
        />
        <div className="mt-6 rounded-xl border border-gold-200 bg-gold-100/40 p-6">
          <ul className="grid gap-2.5 text-[12px] leading-relaxed text-navy-900/85 sm:grid-cols-2">
            <li>• نصوص القرآن والتلاوات تعود لمصادرها المعلنة أعلاه.</li>
            <li>• بيانات المدن تحت رخصة ODbL 1.0 وتتطلب الإسناد.</li>
            <li>• درجات الأحاديث من مشروع مفتوح، ويُذكر مرجعها مع كل حديث.</li>
            <li>
              • خطا النص القرآني (
              <span dir="ltr" className="whitespace-nowrap">
                DecoType Naskh Extensions
              </span>
              ) والحديث (
              <span dir="ltr" className="whitespace-nowrap">
                NT Panorama Naskh
              </span>
              ) مصدرهما arfonts.net وترخيصهما غير موثّق في ملفي المصدر؛ يُستخدمان على مسؤولية
              مشغّل المنصة، مع{" "}
              <span dir="ltr" className="whitespace-nowrap">
                Noto Naskh Arabic
              </span>{" "}
              (رخصة OFL) احتياطياً لعلامات الرسم غير المشمولة فيهما. بقية الخطوط بمقتضى SIL
              OFL.
            </li>
            <li>• المنصة ليست جهة فتوى ولا إعلاناً رسمياً للتقويم أو المواقيت.</li>
          </ul>
          <p className="mt-4 text-[11px] text-muted">
            آخر مراجعة لهذه الصفحة: {SOURCES_LAST_VERIFIED}. عند تغيير أي مصدر يُحدَّث
            هذا السجل مع الفحص الآلي.
          </p>
        </div>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/contribute" variant="primary" size="md">
          انضم إلى فريق نور
          <ChevronIcon className="h-4 w-4" />
        </ButtonLink>
        <ButtonLink href="/about" variant="outline" size="md">
          حول المنصة
        </ButtonLink>
      </div>
    </div>
  );
}
