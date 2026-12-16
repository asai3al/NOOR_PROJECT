import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSurahText, getSurahs } from "@/lib/providers/quran";
import {
  getSurahAudioOptions,
  pickInitialOptions,
  type SurahAudioOption,
} from "@/lib/providers/surah-audio";
import { SurahReader } from "@/components/quran/surah-reader";
import { SurahAudio } from "@/components/quran/surah-audio";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ChevronIcon, MenuBookIcon, PlayIcon, QueueIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const surahId = Number(id);
  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
    return { title: "سورة غير موجودة" };
  }
  const surahs = await getSurahs().catch(() => []);
  const surah = surahs.find((item) => item.id === surahId);
  if (!surah) return { title: "سورة غير موجودة" };

  return {
    title: `سورة ${surah.name} — قراءة واستماع`,
    description: `اقرأ سورة ${surah.name} بالرسم العثماني (${surah.versesCount} آية، ${
      surah.revelationPlace === "makkah" ? "مكية" : "مدنية"
    }) واستمع إليها بتلاوات متعددة.`,
    alternates: { canonical: `/quran/surah/${surah.id}` },
  };
}

export default async function SurahPage({ params }: PageProps) {
  const { id } = await params;
  const surahId = Number(id);
  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) notFound();

  let data;
  try {
    data = await getSurahText(surahId);
  } catch {
    return (
      <div className="page-container py-16">
        <ErrorState
          title="تعذّر تحميل نص السورة"
          description="لم نتمكن من الوصول إلى مصدر النص القرآني الآن. تحقّق من الاتصال ثم أعد المحاولة."
          action={
            <ButtonLink href={`/quran/surah/${surahId}`} size="sm" variant="primary">
              إعادة المحاولة
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const [surahs, audio] = await Promise.all([
    getSurahs().catch(() => []),
    getSurahAudioOptions(surahId).catch(() => ({
      surahId,
      surahName: data.surah.name,
      options: [] as SurahAudioOption[],
    })),
  ]);

  const previousName = surahs.find((item) => item.id === surahId - 1)?.name;
  const nextName = surahs.find((item) => item.id === surahId + 1)?.name;

  const FEATURED_IDS = [123, 51, 112, 118, 102, 30, 92, 31, 54, 62, 5, 226];
  const initialOptions = pickInitialOptions(audio.options, FEATURED_IDS, 24);
  const totalOptions = audio.options.length;

  const previous = surahId > 1 ? surahId - 1 : null;
  const next = surahId < 114 ? surahId + 1 : null;

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <Link href="/quran" className="transition-colors hover:text-navy-900">
          القرآن الكريم
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">سورة {data.surah.name}</span>
      </nav>

      <header className="relative mb-8 overflow-hidden rounded-xl bg-navy-900 px-6 py-8 text-white shadow-lift sm:px-9 sm:py-10">
        <div className="pattern-nur absolute inset-0 opacity-[0.09]" aria-hidden />
        <div
          className="absolute -start-16 -bottom-24 h-64 w-64 rounded-full border border-gold-400/20"
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="onDark">
                <MenuBookIcon className="h-3.5 w-3.5" />
                السورة {toArabicDigits(data.surah.id)} من ١١٤
              </Badge>
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] text-white/65">
                {data.surah.revelationPlace === "makkah" ? "مكية" : "مدنية"}
              </span>
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] text-white/65">
                {toArabicDigits(data.surah.versesCount)} آية
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-[42px]">
              سورة {data.surah.name}
            </h1>
            <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-white/60">
              اقرأ النص بالرسم العثماني، ثم اختر قارئاً من {toArabicDigits(totalOptions)} تلاوة
              متاحة لهذه السورة.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {previous ? (
              <Link
                href={`/quran/surah/${previous}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-[12px] text-white/80 transition-colors hover:border-gold-300 hover:text-gold-200"
              >
                <ChevronIcon className="h-4 w-4 rotate-180" />
                السابقة
              </Link>
            ) : null}
            {next ? (
              <Link
                href={`/quran/surah/${next}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-[12px] text-white/80 transition-colors hover:border-gold-300 hover:text-gold-200"
              >
                التالية
                <ChevronIcon className="h-4 w-4" />
              </Link>
            ) : null}
            <a
              href="#listen"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 text-[12px] font-bold text-navy-950 transition-colors hover:bg-gold-400"
            >
              <PlayIcon className="h-3.5 w-3.5" />
              استمع
            </a>
          </div>
        </div>
      </header>

      <SurahReader surah={data.surah} ayahs={data.ayahs} />

      <div id="listen" className="mt-8 scroll-mt-24 grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        {totalOptions > 0 ? (
          <SurahAudio
            surahId={surahId}
            surahName={data.surah.name}
            initialOptions={initialOptions}
            total={totalOptions}
          />
        ) : (
          <ErrorState
            title="لا تتوفر تلاوات لهذه السورة الآن"
            description="لم نتمكن من جلب قائمة القرّاء من المصدر. يمكنك إعادة المحاولة أو فتح صفحة القرّاء."
            action={
              <ButtonLink href="/reciters" size="sm" variant="primary">
                صفحة القرّاء
              </ButtonLink>
            }
          />
        )}

        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-sm font-bold text-navy-900">بطاقة السورة</h2>
            <dl className="mt-3 space-y-2.5 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الترتيب في المصحف</dt>
                <dd className="font-semibold text-navy-900">{toArabicDigits(data.surah.id)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">عدد الآيات</dt>
                <dd className="font-semibold text-navy-900">
                  {toArabicDigits(data.surah.versesCount)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">النزول</dt>
                <dd className="font-semibold text-navy-900">
                  {data.surah.revelationPlace === "makkah" ? "مكية" : "مدنية"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">صفحات المصحف</dt>
                <dd className="font-semibold text-navy-900">
                  {toArabicDigits(data.surah.pageStart)}–{toArabicDigits(data.surah.pageEnd)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">التلاوات المتاحة</dt>
                <dd className="font-semibold text-navy-900">{toArabicDigits(totalOptions)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
            <h2 className="font-display text-sm font-bold text-navy-900">تنقّل سريع</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {previous ? (
                <Link
                  href={`/quran/surah/${previous}`}
                  className="rounded-lg border border-line p-2.5 text-center text-[11.5px] text-navy-900 transition-colors hover:border-gold-400"
                >
                  <span className="block text-[9.5px] text-muted">السابقة</span>
                  سورة {previousName ?? toArabicDigits(previous)}
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={`/quran/surah/${next}`}
                  className="rounded-lg border border-line p-2.5 text-center text-[11.5px] text-navy-900 transition-colors hover:border-gold-400"
                >
                  <span className="block text-[9.5px] text-muted">التالية</span>
                  سورة {nextName ?? toArabicDigits(next)}
                </Link>
              ) : (
                <span />
              )}
            </div>
            <Link
              href="/quran"
              className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-cream px-3 py-2.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:bg-gold-100/60"
            >
              <QueueIcon className="h-3.5 w-3.5" />
              جميع السور
            </Link>
          </div>

          <p className="rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
            يُعرض النص كما ورد من quran.com بالرسم العثماني، دون تعديل. أرقام الآيات داخل زخارف
            للتوضيح فقط وليست جزءاً من النص.
          </p>
        </aside>
      </div>
    </div>
  );
}
