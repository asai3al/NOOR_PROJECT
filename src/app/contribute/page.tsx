import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Divider } from "@/components/ui/ornament";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { ContributionForm } from "@/components/contribute/contribution-form";
import {
  BellIcon,
  CheckIcon,
  ChevronIcon,
  ClockIcon,
  CodeIcon,
  HeartIcon,
  InfoIcon,
  LayersIcon,
  MenuBookIcon,
  MoonIcon,
  SparkIcon,
} from "@/components/ui/icons";
import { CONTRIBUTION_ROLES } from "@/lib/contribute";
import { toArabicDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "ساهم معنا",
  description:
    "انضم إلى فريق منصة نور: مراجعة المحتوى الشرعي، تطوير المنصة، التصميم، تدقيق المصادر، أو المحتوى والنشر. طلب انضمام منظم وجاهز للربط بالخادم.",
  alternates: { canonical: "/contribute" },
};

const ROLE_ICONS = {
  "content-review": MenuBookIcon,
  engineering: CodeIcon,
  design: SparkIcon,
  sources: BellIcon,
  outreach: HeartIcon,
} as const;

const VALUES = [
  {
    icon: CheckIcon,
    title: "الدقة قبل السرعة",
    text: "لا ننشر نصاً أو وقتاً بلا مصدر. إن لم نتحقق، نعرض حالة واضحة بدلاً من تقديم تخمين.",
  },
  {
    icon: LayersIcon,
    title: "الشفافية في الأصل",
    text: "كل مصدر معلن في صفحة المراجع، وكل مساهمة تُنسَب لصاحبها ولا تُخفى هوية العمل.",
  },
  {
    icon: HeartIcon,
    title: "خدمة بلا مقابل",
    text: "نور مجاني ولا يتطلب حساباً. نعمل تطوعاً لأن الفائدة تسبق أي مقابل مادي.",
  },
] as const;

const PROCESS = [
  {
    step: "١",
    title: "اختر مسارك",
    text: "حدّد المجال الذي تجيده — مراجعة، تطوير، تصميم، تدقيق، أو نشر. لا يلزم أن تكون متفرغاً.",
  },
  {
    step: "٢",
    title: "أرسل نبذة",
    text: "املأ النموذج بخبرتك والوقت الذي يمكنك تخصيصه، وأضف رابطاً لأعمالك إن وُجد.",
  },
  {
    step: "٣",
    title: "نراجع ونعود إليك",
    text: "نقرأ كل طلب ونطابقه مع احتياج المنصة. هذه المرحلة واجهية، وسيُفعَّل الإرسال المباشر عند ربط الخادم.",
  },
] as const;

const BEFORE = [
  "حدّد مساراً واحداً واضحاً بدل عدة مسارات.",
  "اذكر وقتاً واقعياً أسبوعياً يمكنك الالتزام به.",
  "أضف رابطاً واحداً على الأقل لأعمالك أو حسابك.",
  "لا ترسل بيانات حساسة أو وثائق شخصية في هذه المرحلة.",
] as const;

const FAQ = [
  {
    q: "هل المساهمة تطوعية بالكامل؟",
    a: "نعم. نور مشروع مجاني بلا إعلانات أو اشتراكات، وكل المسارات تطوعية. لا نَعِد بأي مقابل مادي.",
  },
  {
    q: "هل أحتاج خبرة سابقة؟",
    a: "ليس لكل مسار. نقدّر الالتزام والدقة أكثر من سنوات الخبرة، ونساعد من يبدأ في فهم أصول المصادر والمنهجية.",
  },
  {
    q: "ماذا يحدث بعد إرسال النموذج؟",
    a: "في هذه المرحلة يُحفظ الطلب على جهازك فقط ولا يُرسَل إلى أي خادم. عند تفعيل الخادم سيصل الطلب إلى فريق المراجعة، ونعود إليك عبر البريد الذي أدخلته.",
  },
  {
    q: "هل يمكنني المساهمة في التصحيح فقط؟",
    a: "بالتأكيد. اختر مسار «تدقيق المصادر والبيانات» واذكر الخطأ أو المصدر الذي تراه غير دقيق. كل تصحيح موثّق يُراجَع قبل النشر.",
  },
] as const;

export default function ContributePage() {
  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">ساهم معنا</span>
      </nav>

      <header className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <Badge tone="gold">
            <HeartIcon className="h-3.5 w-3.5" filled />
            فريق نور
          </Badge>
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.25] text-navy-900 sm:text-[44px]">
            نور يكبر بأيدٍ تعرف
            <span className="relative mx-2 inline-block text-gold-700">
              قيمة ما تصنع
              <span className="absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-gold-400/60" aria-hidden />
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[15px]">
            نبحث عن من يشاركنا الدقة في النص، والإتقان في الواجهة، والصدق في المصدر.
            اختر مساراً يناسب خبرتك، وعرّفنا بنفسك في دقيقتين. لا حساب، ولا التزام
            بأكثر مما تستطيع.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="#join" variant="primary" size="md">
              ابدأ طلب الانضمام
              <ChevronIcon className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/references" variant="outline" size="md">
              اطّلع على المصادر أولاً
            </ButtonLink>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-line bg-white p-6 shadow-soft">
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-gold-100/60 blur-2xl" aria-hidden />
          <div className="relative">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-navy-900">
              <SparkIcon className="h-4 w-4 text-gold-500" />
              ما الذي نبنيه معاً
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              {[
                { value: toArabicDigits(CONTRIBUTION_ROLES.length), label: "مسارات" },
                { value: "١٠/١٠", label: "فحوص مصادر" },
                { value: "٠", label: "إعلانات" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-cream px-2 py-3">
                  <dt className="sr-only">{item.label}</dt>
                  <dd className="font-display text-lg font-extrabold text-navy-900">{item.value}</dd>
                  <dd className="mt-1 text-[10px] text-muted">{item.label}</dd>
                </div>
              ))}
            </dl>
            <div className="my-4 h-px bg-line/80" aria-hidden />
            <ul className="space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" />
                بلا مقابل مادي، وبلا حد أدنى من الساعات.
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" />
                تُنسب مساهمتك وتُذكر في سجل العمل.
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" />
                بيانات الطلب تبقى على جهازك في هذه المرحلة.
              </li>
            </ul>
          </div>
        </div>
      </header>

      <section className="mt-16 scroll-mt-24" aria-labelledby="roles-heading">
        <SectionHeading
          eyebrow="المسارات"
          title={<span id="roles-heading">اختر ما تجيده فعلاً</span>}
          description="خمسة مسارات مستقلة. لا تحتاج إلى إتقان أكثر من واحد، والأهم أن تعرف ما الذي ستضيفه بالتحديد."
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTRIBUTION_ROLES.map((role, index) => {
            const Icon = ROLE_ICONS[role.id];
            return (
              <Reveal key={role.id} delay={index * 60}>
                <article className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900/[0.045] text-navy-900 transition-colors group-hover:bg-gold-500 group-hover:text-navy-950">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="font-display text-[11px] font-bold tabular-nums text-muted">
                      {toArabicDigits(String(index + 1).padStart(2, "0"))}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-display text-[14px] font-bold leading-snug text-navy-900">
                    {role.label}
                  </h3>
                  <p className="mt-1.5 flex-1 text-[11.5px] leading-relaxed text-muted">
                    {role.summary}
                  </p>
                  <a
                    href="#join"
                    className="mt-4 inline-flex items-center gap-1 border-t border-line/70 pt-3 text-[11px] font-semibold text-gold-800 transition-colors hover:text-gold-700"
                  >
                    اختر هذا المسار
                    <ChevronIcon className="h-3 w-3" />
                  </a>
                </article>
              </Reveal>
            );
          })}
          <Reveal delay={CONTRIBUTION_ROLES.length * 60}>
            <article className="flex h-full flex-col justify-between rounded-xl border border-dashed border-gold-300/80 bg-gold-100/25 p-5">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-800">
                  <SparkIcon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-3.5 font-display text-[14px] font-bold leading-snug text-navy-900">
                  لديك مسار مختلف؟
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                  اذكر في نبذتك ما تجيده بالتحديد — نقرأ كل طلب ونبحث عن المكان الأنسب.
                </p>
              </div>
              <a
                href="#join"
                className="mt-4 inline-flex items-center gap-1 border-t border-gold-300/50 pt-3 text-[11px] font-semibold text-gold-800 transition-colors hover:text-gold-700"
              >
                عرّفنا بنفسك
                <ChevronIcon className="h-3 w-3" />
              </a>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="values-heading">
        <div className="grid gap-4 md:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold-100/70 text-gold-800">
                <value.icon className="h-4 w-4" />
              </span>
              <h2 id={value.title === VALUES[0].title ? "values-heading" : undefined} className="mt-3 font-display text-[14px] font-bold text-navy-900">
                {value.title}
              </h2>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="process-heading">
        <SectionHeading
          eyebrow="كيف تبدأ"
          title={<span id="process-heading">ثلاث خطوات، لا أكثر</span>}
          description="العملية بسيطة بقدر ما هي جدية. لن نطلب منك سيرة ذاتية طويلة، بل وضوحاً في ما تريد تقديمه."
        />
        <ol className="mt-7 grid gap-4 md:grid-cols-3">
          {PROCESS.map((item, index) => (
            <li key={item.step} className="relative rounded-xl border border-line bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="arch-sm flex h-10 w-10 items-center justify-center border border-gold-300/70 bg-gold-100/50 font-display text-sm font-bold text-navy-900">
                  {item.step}
                </span>
                <h3 className="font-display text-[14px] font-bold text-navy-900">{item.title}</h3>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">{item.text}</p>
              {index < PROCESS.length - 1 ? (
                <ChevronIcon className="absolute -left-3 top-8 hidden h-4 w-4 text-gold-400 md:block" />
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section id="join" className="mt-16 scroll-mt-24">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge tone="navy">
                  <ClockIcon className="h-3.5 w-3.5" />
                  دقيقتان تقريباً
                </Badge>
                <h2 className="mt-3 font-display text-2xl font-bold text-navy-900">طلب الانضمام</h2>
                <p className="mt-1.5 max-w-lg text-[12px] leading-relaxed text-muted">
                  الحقول المعلّمة بـ <span className="text-gold-700">*</span> مطلوبة. لا يُرسَل
                  أي شيء إلى خادم في هذه المرحلة — يُحفظ الطلب على جهازك فقط.
                </p>
              </div>
              <span className="hidden rounded-lg border border-line bg-cream/60 px-3 py-2 text-[10px] text-muted sm:block">
                نموذج واجهي · جاهز للربط
              </span>
            </div>
            <div className="mt-6">
              <ContributionForm />
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy-900">
                <InfoIcon className="h-4 w-4 text-gold-700" />
                قبل أن ترسل
              </h2>
              <ul className="mt-3 space-y-2.5 text-[11.5px] leading-relaxed text-muted">
                {BEFORE.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-gold-200 bg-gold-100/40 p-5">
              <h2 className="flex items-center gap-2 font-display text-[13.5px] font-bold text-navy-900">
                <MoonIcon className="h-4 w-4 text-gold-800" />
                الخصوصية أولاً
              </h2>
              <p className="mt-2 text-[11px] leading-relaxed text-navy-900/70">
                لا نستخدم تحليلات تتبّع، ولا نشارك بياناتك. في المرحلة الحالية يبقى طلبك
                في تخزين المتصفح المحلي، ويمكنك حذفه بمسح بيانات الموقع.
              </p>
              <Link
                href="/about#privacy"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-800 transition-colors hover:text-gold-700"
              >
                تفاصيل الخصوصية
                <ChevronIcon className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-xl bg-navy-900 p-5 text-white shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-[13.5px] font-bold">
                <MenuBookIcon className="h-4 w-4 text-gold-300" />
                تفضّل التصحيح أولاً؟
              </h2>
              <p className="mt-2 text-[11px] leading-relaxed text-white/65">
                إن لاحظت خطأً في نص أو وقت أو رابط مصدر، اختر مسار «تدقيق المصادر»
                واذكر الموضع والمصدر البديل إن أمكن.
              </p>
              <ButtonLink href="/references" variant="onDark" size="sm" className="mt-4">
                افتح صفحة المراجع
              </ButtonLink>
            </div>
          </aside>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="faq-heading">
        <SectionHeading
          eyebrow="أسئلة متكررة"
          title={<span id="faq-heading">ما قد يهمّك قبل الانضمام</span>}
        />
        <div className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-soft">
          {FAQ.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:bg-cream/60 sm:p-5">
                {item.q}
                <ChevronIcon className="h-4 w-4 shrink-0 rotate-[-90deg] text-muted transition-transform duration-200 group-open:rotate-90" />
              </summary>
              <p className="px-4.5 pb-4.5 text-[11.5px] leading-relaxed text-muted sm:px-5 sm:pb-5">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="relative overflow-hidden rounded-xl bg-navy-900 px-6 py-9 text-center text-white shadow-lift sm:px-10">
          <div className="pattern-nur absolute inset-0 opacity-[0.08]" aria-hidden />
          <div className="relative mx-auto max-w-2xl">
            <Divider className="mx-auto max-w-[8rem] text-gold-400" />
            <h2 className="mt-5 font-display text-2xl font-extrabold sm:text-[28px]">
              «ما يُبنى بعناية، يبقى طويلاً»
            </h2>
            <p className="mt-3 text-[12.5px] leading-relaxed text-white/65">
              إن كان لديك ما تضيفه، فالمكان محجوز لك. ابدأ بخطوة واحدة، وسنكمل الطريق معاً.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="#join" variant="gold" size="md">
                ارجع إلى النموذج
              </ButtonLink>
              <ButtonLink href="/" variant="onDark" size="md">
                العودة إلى الرئيسية
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
