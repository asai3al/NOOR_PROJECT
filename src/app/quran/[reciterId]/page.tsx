import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReciter, getReciters, getRewayat, getSurahs, buildQueue } from "@/lib/providers/quran";
import { ReciterPlayer, type MoshafGroup } from "@/components/quran/reciter-player";
import { FavoriteReciterButton } from "@/components/quran/favorite-reciter-button";
import { Badge } from "@/components/ui/badge";
import { ChevronIcon, MenuBookIcon, PinIcon, QueueIcon } from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ reciterId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { reciterId } = await params;
  const reciter = await getReciter(Number(reciterId)).catch(() => null);
  if (!reciter) return { title: "قارئ غير موجود" };

  return {
    title: `${reciter.name} — الاستماع للقرآن`,
    description: `استمع إلى تلاوات ${reciter.name} بروايات متعددة: ${reciter.moshafs
      .map((moshaf) => moshaf.name)
      .slice(0, 4)
      .join("، ")}.`,
    alternates: { canonical: `/quran/${reciter.id}` },
  };
}

export default async function ReciterPage({ params }: PageProps) {
  const { reciterId } = await params;
  const numericId = Number(reciterId);
  if (!Number.isInteger(numericId)) notFound();

  const [reciter, surahs, rewayat, allReciters] = await Promise.all([
    getReciter(numericId).catch(() => null),
    getSurahs().catch(() => []),
    getRewayat().catch(() => []),
    getReciters().catch(() => []),
  ]);

  if (!reciter) notFound();

  const rewayaNames = new Map(rewayat.map((item) => [item.id, item.name]));

  const moshafs: MoshafGroup[] = reciter.moshafs
    .map((moshaf) => ({
      id: moshaf.id,
      name: moshaf.name,
      surahTotal: moshaf.surahTotal,
      tracks: buildQueue({ reciter, moshaf, surahs }),
    }))
    .filter((group) => group.tracks.length > 0);

  const rewayaList = Array.from(
    new Map(
      reciter.moshafs.map((moshaf) => [
        moshaf.rewayaId,
        rewayaNames.get(moshaf.rewayaId) ?? moshaf.name,
      ]),
    ).values(),
  );

  const totalSurahs = new Set(
    reciter.moshafs.flatMap((moshaf) => moshaf.surahIds),
  ).size;

  const order = allReciters.findIndex((item) => item.id === reciter.id);
  const nextReciter =
    allReciters.length > 0
      ? allReciters[(order + 1) % allReciters.length]
      : null;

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
        <Link href="/reciters" className="transition-colors hover:text-navy-900">
          القراء والروايات
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">{reciter.name}</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          <span
            aria-hidden
            className="arch-sm flex h-20 w-20 shrink-0 items-center justify-center border border-gold-300/70 bg-gold-100/60 font-display text-3xl font-extrabold text-navy-900"
          >
            {reciter.name.charAt(0)}
          </span>
          <div>
            <Badge tone="gold">
              <QueueIcon className="h-3.5 w-3.5" />
              {toArabicDigits(reciter.moshafs.length)} مصحف
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900 sm:text-[34px]">
              {reciter.name}
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted">
              {rewayaList.slice(0, 4).join(" · ")}
              {rewayaList.length > 4 ? ` · +${toArabicDigits(rewayaList.length - 4)}` : ""}
            </p>
          </div>
        </div>

        <FavoriteReciterButton reciterId={reciter.id} reciterName={reciter.name} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div>
          {moshafs.length > 0 ? (
            <ReciterPlayer reciterName={reciter.name} moshafs={moshafs} />
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-white p-8 text-center">
              <p className="font-display text-lg font-bold text-navy-900">
                لا تتوفر قائمة سور لهذا القارئ الآن
              </p>
              <p className="mt-2 text-sm text-muted">
                قد تكون واجهة المصدر غير متاحة مؤقتاً. أعد المحاولة بعد قليل أو اختر قارئاً آخر.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-sm font-bold text-navy-900">بطاقة القارئ</h2>
            <dl className="mt-3 space-y-2.5 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">عدد المصاحف</dt>
                <dd className="font-semibold text-navy-900">
                  {toArabicDigits(reciter.moshafs.length)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">السور المتاحة</dt>
                <dd className="font-semibold text-navy-900">{toArabicDigits(totalSurahs)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الروايات</dt>
                <dd className="max-w-[60%] text-end font-semibold text-navy-900">
                  {toArabicDigits(rewayaList.length)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {rewayaList.map((name) => (
                <span
                  key={name}
                  className="rounded-full bg-cream px-2.5 py-1 text-[10.5px] text-navy-800"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gold-200 bg-gold-100/40 p-4">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-navy-900">
              <MenuBookIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
              التلاوات مرتبطة بالمصحف والرواية التي يوفّرها المصدر. قد لا تتوفر بعض السور لكل رواية،
              ولذلك نعرض المتاح فقط.
            </p>
          </div>

          {nextReciter ? (
            <Link
              href={`/quran/${nextReciter.id}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 shadow-soft transition-colors hover:border-gold-300"
            >
              <div className="min-w-0">
                <p className="text-[10px] text-muted">القارئ التالي</p>
                <p className="mt-0.5 truncate font-display text-[13.5px] font-bold text-navy-900 group-hover:text-gold-700">
                  {nextReciter.name}
                </p>
              </div>
              <ChevronIcon className="h-4 w-4 shrink-0 text-muted" />
            </Link>
          ) : null}

          <p className="rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
            <PinIcon className="mb-1 inline h-3 w-3 text-gold-600" /> المصدر الصوتي: mp3quran.net —
            جميع الملفات بصيغة MP3 وتُبثّ مباشرة من خوادم المصدر.
          </p>
        </aside>
      </div>
    </div>
  );
}
