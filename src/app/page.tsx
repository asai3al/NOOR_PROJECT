import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { Divider } from "@/components/ui/ornament";
import { PlayTrackButton } from "@/components/player/play-track-button";
import { PrayerCountdown } from "@/components/prayer/prayer-countdown";
import { LiveStreams } from "@/components/live/live-streams";
import { ErrorState } from "@/components/ui/error-state";
import {
  ChevronIcon,
  ClockIcon,
  MenuBookIcon,
  MosqueIcon,
  MoonIcon,
  PlayIcon,
  PinIcon,
  QueueIcon,
  BellIcon,
} from "@/components/ui/icons";
import { buildAudioUrl, getReciters } from "@/lib/providers/quran";
import { getPrayerTimes, PRAYER_METHODS, getCity } from "@/lib/providers/prayer";
import { getHadithBooks, getHadithPoolInfo, pickDailyHadith } from "@/lib/providers/hadith";
import {
  cityTodayIso,
  formatGregorian,
  formatHijri,
  isoToDate,
  toHijri,
} from "@/lib/dates";
import { DEFAULT_CITY_ID, DEFAULT_METHOD, SITE } from "@/lib/config";
import { PRAYER_LABELS, PRAYER_ORDER, formatPrayerTime } from "@/lib/format";
import { cn, toArabicDigits } from "@/lib/utils";
import verseFileRaw from "@/data/daily-verses.json";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: "/" },
};

interface VerseFile {
  surahs: Record<string, string>;
  verses: Array<{ key: string; surahId: number; ayahNumber: number; text: string }>;
}

const verseFile = verseFileRaw as unknown as VerseFile;

const FEATURED_IDS = [123, 112, 118, 102, 30, 92];

const QUICK_LINKS = [
  {
    href: "/quran",
    title: "القرآن الكريم",
    description: "١١٤ سورة بالرسم العثماني، واستماع بروايات متعددة.",
    icon: MenuBookIcon,
  },
  {
    href: "/prayer-times",
    title: "مواقيت الصلاة",
    description: "٣٥ مدينة ليبية، وطرق حساب قابلة للاختيار.",
    icon: ClockIcon,
  },
  {
    href: "/calendar",
    title: "التقويم الهجري",
    description: "تصفّح الشهور والمناسبات الهجرية بيوميّها الميلادي.",
    icon: MoonIcon,
  },
  {
    href: "/live",
    title: "بث الحرمين",
    description: "البث المباشر من المسجد الحرام والمسجد النبوي.",
    icon: MosqueIcon,
  },
] as const;

function dayIndexFor(iso: string): number {
  return Math.floor((isoToDate(iso).getTime() - Date.UTC(2024, 0, 1)) / 86_400_000);
}

export default async function HomePage() {
  const todayIso = cityTodayIso();
  const hijri = toHijri(todayIso);

  const verseIndex =
    ((dayIndexFor(todayIso) % verseFile.verses.length) + verseFile.verses.length) %
    verseFile.verses.length;
  const verse = verseFile.verses[verseIndex];
  const verseSurahName = verseFile.surahs[String(verse.surahId)] ?? "";

  const hadith = pickDailyHadith(todayIso);
  const books = getHadithBooks();
  const poolInfo = getHadithPoolInfo();

  const [reciters, prayer] = await Promise.all([
    getReciters().catch(() => []),
    getPrayerTimes({ cityId: DEFAULT_CITY_ID, isoDate: todayIso, methodId: DEFAULT_METHOD }).catch(
      () => null,
    ),
  ]);

  const city = getCity(DEFAULT_CITY_ID);
  const method = PRAYER_METHODS.find((item) => item.id === DEFAULT_METHOD) ?? PRAYER_METHODS[0];

  const rewayaCount = new Set(
    reciters.flatMap((reciter) => reciter.moshafs.map((moshaf) => moshaf.rewayaId)),
  ).size;

  const featured = FEATURED_IDS.map((id) => reciters.find((reciter) => reciter.id === id)).filter(
    (reciter): reciter is (typeof reciters)[number] => Boolean(reciter),
  );

  return (
    <>
      {/* ————— البطل ————— */}
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-cream to-cream" />
        <div
          className="pattern-nur absolute inset-x-0 top-0 -z-10 h-[420px] opacity-[0.35] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          aria-hidden
        />
        <div
          className="absolute -top-40 start-[-10%] -z-10 h-[520px] w-[520px] rounded-full bg-gold-100/50 blur-3xl"
          aria-hidden
        />

        <div className="page-container grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
          <div className="animate-rise">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-600" />
                {formatHijri(hijri)}
              </Badge>
              <Badge tone="outline">{formatGregorian(todayIso)}</Badge>
            </div>

            <h1 className="mt-6 font-display text-[34px] font-extrabold leading-[1.25] text-navy-900 sm:text-[44px] lg:text-[52px]">
              نورٌ يهدي القلب،
              <br />
              ورفيقٌ <span className="relative text-gold-600">في كل عبادة</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              استمع إلى القرآن الكريم بروايات متعددة، وتدبّر آية اليوم وحديثه، وتابع التقويم الهجري
              ومواقيت الصلاة في ليبيا، وبثّ الحرمين الشريفين — في منصة واحدة هادئة وبسيطة.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/quran" size="lg" variant="primary">
                <PlayIcon className="h-4 w-4" />
                ابدأ الاستماع
              </ButtonLink>
              <ButtonLink href="/prayer-times" size="lg" variant="outline">
                <ClockIcon className="h-4 w-4" />
                مواقيت الصلاة اليوم
              </ButtonLink>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {[
                { value: reciters.length > 0 ? reciters.length : null, label: "قارئ" },
                { value: rewayaCount > 0 ? rewayaCount : null, label: "رواية" },
                { value: 114, label: "سورة" },
                { value: books.length > 0 ? books.length : null, label: "كتب حديث" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-2xl font-extrabold text-navy-900">
                    {stat.value === null ? "—" : toArabicDigits(stat.value)}
                  </dd>
                  <dd className="mt-0.5 text-[11.5px] text-muted">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade">
            <div
              aria-hidden
              className="absolute -inset-3 rounded-[2rem] border border-gold-300/40 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
            />
            <div className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
              <div className="pattern-nur absolute inset-0 opacity-[0.09]" aria-hidden />
              <div
                className="absolute -end-16 -top-20 h-56 w-56 rounded-full border border-gold-400/20"
                aria-hidden
              />
              <div
                className="absolute -end-8 -top-10 h-36 w-36 rounded-full border border-gold-400/25"
                aria-hidden
              />

              <div className="relative flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-gold-300">
                  <span className="h-px w-6 bg-gold-300/50" />
                  آية اليوم
                </span>
                <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-white/60">
                  {verseSurahName} · {toArabicDigits(verse.ayahNumber)}
                </span>
              </div>

              <div className="relative mt-7 flex justify-center">
                <span aria-hidden className="absolute -top-4 text-5xl leading-none text-gold-500/40">
                  ﴿
                </span>
                <p className="max-w-lg text-center font-quran text-[24px] leading-[2] text-gold-100 sm:text-[29px]">
                  {verse.text}
                </p>
              </div>

              <div className="relative mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <p className="text-[10.5px] text-white/65">
                  الرسم العثماني — quran.com
                </p>
                <Link
                  href={`/quran/surah/${verse.surahId}`}
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-gold-300 transition-colors hover:text-gold-200"
                >
                  اقرأ السورة كاملة
                  <ChevronIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-lg border border-line bg-white p-3 shadow-soft">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gold-100 text-gold-700">
                  <PinIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] text-muted">المدينة الافتراضية</p>
                  <p className="truncate text-[12.5px] font-semibold text-navy-900">{city.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-line bg-white p-3 shadow-soft">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gold-100 text-gold-700">
                  <QueueIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] text-muted">حديث اليوم من</p>
                  <p className="truncate text-[12.5px] font-semibold text-navy-900">
                    {hadith.bookName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ————— الوصول السريع ————— */}
      <section className="page-container py-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((item, index) => (
            <Reveal key={item.href} delay={index * 60}>
              <Link
                href={item.href}
                className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900/[0.045] text-navy-900 transition-colors duration-300 group-hover:bg-gold-500 group-hover:text-navy-950">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="mt-4 font-display text-[17px] font-bold text-navy-900">
                  {item.title}
                </span>
                <span className="mt-2 flex-1 text-[12px] leading-relaxed text-muted">
                  {item.description}
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700">
                  افتح القسم
                  <ChevronIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ————— حديث اليوم ————— */}
      <section className="border-y border-line/70 bg-white py-16">
        <div className="page-container">
          <SectionHeading
            eyebrow="من هدي النبوة"
            title="حديث اليوم"
            description="حديث واحد مختار يومياً من الكتب الستة، بدرجته الموثقة ومرجعه الأصلي — دون اختيار عشوائي ودون أحاديث ضعيفة."
            action={
              <Link
                href="/about#hadith"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy-900 transition-colors hover:text-gold-700"
              >
                منهجية الاختيار
                <ChevronIcon className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.65fr_1fr]">
            <Reveal>
              <article className="relative h-full overflow-hidden rounded-xl border border-line bg-cream/50 p-6 sm:p-8">
                <span
                  aria-hidden
                  className="absolute -top-6 start-5 font-display text-[110px] leading-none text-gold-500/15"
                >
                  ”
                </span>
                <div className="relative">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="success">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {hadith.authenticity}
                    </Badge>
                    <span className="text-[11px] text-muted">{hadith.bookName}</span>
                  </div>

                  <p className="mt-5 font-hadith text-[22px] leading-[2] text-navy-900 sm:text-[25px]">
                    {hadith.text}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <div className="text-[11px] text-muted">
                      <p>
                        {hadith.chapterName ? `${hadith.chapterName} · ` : ""}حديث رقم{" "}
                        {toArabicDigits(hadith.number)}
                      </p>
                      {hadith.grades.length > 0 ? (
                        <p className="mt-1 max-w-lg leading-relaxed">
                          {hadith.grades
                            .slice(0, 2)
                            .map((grade) => `${grade.grade} — ${grade.scholar}`)
                            .join(" · ")}
                        </p>
                      ) : null}
                    </div>
                    <a
                      href={hadith.referenceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:border-gold-400 hover:text-gold-700"
                    >
                      عرض في sunnah.com
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>

            <div className="grid gap-4">
              <Reveal delay={80}>
                <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-navy-900">
                    <BellIcon className="h-4 w-4 text-gold-600" />
                    كيف يُختار الحديث؟
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-[11.5px] leading-relaxed text-muted">
                    <li>• لا يدخل البركة إلا حديث صحيح أو حسن بدرجة موثّقة.</li>
                    <li>• يُعرض حديث واحد لكل يوم بترتيب ثابت من {toArabicDigits(poolInfo.total)} حديثاً.</li>
                    <li>• النص والترقيم من sunnah.com، والدرجات من حكم المحدّثين.</li>
                    <li>• يُذكر مرجع الحديث ليتحقق القارئ بنفسه.</li>
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={140}>
                <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
                  <h3 className="font-display text-sm font-bold text-navy-900">الكتب الستة</h3>
                  <ul className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] text-muted">
                    {books.map((book) => (
                      <li key={book.id} className="rounded-md bg-cream/70 px-2.5 py-1.5">
                        {book.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ————— المواقيت ————— */}
      <section className="page-container py-16">
        <SectionHeading
          eyebrow="حافظ على صلاتك"
          title="مواقيت الصلاة اليوم"
          description={`مواقيت ${city.name} وفق طريقة ${method.name}، مع إمكانية اختيار مدينتك وطريقة الحساب من صفحة المواقيت.`}
          action={
            <ButtonLink href="/prayer-times" variant="outline" size="sm">
              كل المدن والطرق
              <ChevronIcon className="h-3.5 w-3.5" />
            </ButtonLink>
          }
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_1.9fr]">
          <Reveal>
            {prayer ? (
              <PrayerCountdown
                timings={prayer.timings}
                cityName={city.name}
                methodName={prayer.meta.methodName}
                tone="navy"
                className="h-full p-5"
              />
            ) : (
              <ErrorState
                title="المواقيت غير متاحة الآن"
                description="تعذّر الوصول إلى مصدر المواقيت من الخادم. يمكنك فتح صفحة المواقيت لإعادة المحاولة."
                action={
                  <ButtonLink href="/prayer-times" size="sm" variant="primary">
                    فتح صفحة المواقيت
                  </ButtonLink>
                }
              />
            )}
          </Reveal>

          <Reveal delay={80}>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {PRAYER_ORDER.map((key) => (
                <div
                  key={key}
                  className={cn(
                    "rounded-xl border p-4",
                    key === "sunrise"
                      ? "border-line bg-cream/60"
                      : "border-line bg-white shadow-soft",
                  )}
                >
                  <p className="text-[11px] text-muted">{PRAYER_LABELS[key]}</p>
                  <p className="mt-1.5 font-display text-lg font-bold tabular-nums text-navy-900">
                    {prayer ? formatPrayerTime(prayer.timings[key]) : "—"}
                  </p>
                  {key === "sunrise" ? (
                    <p className="mt-1 text-[9.5px] text-muted/80">نهاية وقت الفجر</p>
                  ) : null}
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-muted">
              <ClockIcon className="h-3 w-3" />
              المواقيت حساب فلكي من Aladhan — قد تختلف دقائق عن أذان المسجد المحلي.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ————— القراء ————— */}
      {featured.length > 0 ? (
        <section className="border-y border-line/70 bg-white py-16">
          <div className="page-container">
            <SectionHeading
              eyebrow="أصوات خاشعة"
              title="قرّاء مختارون"
              description="استمع إلى سورة الفاتحة مباشرة، أو افتح صفحة القارئ لاختيار الرواية والسورة من كامل المصحف."
              action={
                <ButtonLink href="/reciters" variant="outline" size="sm">
                  كل القرّاء
                  <ChevronIcon className="h-3.5 w-3.5" />
                </ButtonLink>
              }
            />

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((reciter, index) => {
                const moshaf =
                  reciter.moshafs.find((item) => item.surahIds.includes(1)) ?? reciter.moshafs[0];
                const track = moshaf
                  ? {
                      reciterId: reciter.id,
                      reciterName: reciter.name,
                      moshafId: moshaf.id,
                      moshafName: moshaf.name,
                      surahId: 1,
                      surahName: "الفاتحة",
                      url: buildAudioUrl(moshaf, 1),
                    }
                  : null;

                return (
                  <Reveal key={reciter.id} as="li" delay={index * 50}>
                    <article className="group flex items-center gap-3.5 rounded-xl border border-line bg-white p-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card">
                      <span
                        aria-hidden
                        className="arch-sm flex h-14 w-14 shrink-0 items-center justify-center border border-gold-300/70 bg-gold-100/50 font-display text-xl font-bold text-navy-900"
                      >
                        {reciter.name.charAt(0)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link href={`/quran/${reciter.id}`} className="block min-w-0">
                          <p className="truncate font-display text-[15px] font-bold text-navy-900 transition-colors group-hover:text-gold-700">
                            {reciter.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10.5px] text-muted">{moshaf?.name}</p>
                        </Link>
                        <p className="mt-1 text-[9.5px] text-muted">
                          {toArabicDigits(reciter.moshafs.length)} مصحف ·{" "}
                          {toArabicDigits(moshaf?.surahTotal ?? 0)} سورة
                        </p>
                      </div>
                      {track ? (
                        <PlayTrackButton
                          track={track}
                          variant="icon"
                          size="sm"
                          label={`تشغيل سورة الفاتحة بصوت ${reciter.name}`}
                          className="shrink-0"
                        />
                      ) : null}
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ————— البث ————— */}
      <section className="page-container py-16">
        <SectionHeading
          eyebrow="بث مباشر"
          title="الحرمين الشريفين"
          description="بثّان رسميان من الحرمين الشريفين. لا يبدأ التشغيل تلقائياً، ولا يظهر مؤشر «مباشر» إلا بعد التحقق من حالة البث."
          action={
            <ButtonLink href="/live" variant="outline" size="sm">
              صفحة البث
              <ChevronIcon className="h-3.5 w-3.5" />
            </ButtonLink>
          }
        />

        <LiveStreams className="mt-8" />
      </section>

      {/* ————— دعوة ختامية ————— */}
      <section className="page-container pb-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl bg-navy-900 px-6 py-10 text-center text-white shadow-lift sm:px-10 sm:py-14">
            <div className="pattern-nur absolute inset-0 opacity-[0.08]" aria-hidden />
            <div className="relative mx-auto max-w-2xl">
              <Divider className="mx-auto max-w-xs text-gold-400" />
              <h2 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">
                ﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-white/65">
                منصة نور مجانية بالكامل، لا تتطلب حساباً، وتحفظ مفضّلتك وقوائمك على جهازك فقط.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/quran" variant="gold" size="md">
                  <PlayIcon className="h-4 w-4" />
                  تصفّح المصحف
                </ButtonLink>
                <ButtonLink
                  href="/contribute"
                  variant="onDark"
                  size="md"
                >
                  ساهم معنا
                  <ChevronIcon className="h-4 w-4" />
                </ButtonLink>
              </div>
              <p className="mt-5 text-[11px] text-white/65">
                تريد معرفة مصادرنا قبل البدء؟{" "}
                <Link
                  href="/references"
                  className="font-semibold text-gold-300 underline decoration-gold-300/40 underline-offset-4 transition-colors hover:text-gold-200"
                >
                  صفحة المراجع والمصادر
                </Link>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
