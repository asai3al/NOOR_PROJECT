import { buildAudioUrl, getReciters, getRewayat, getSurahs } from "./quran";
import type { Track } from "@/lib/types";

export interface SurahAudioOption {
  track: Track;
  rewayaName: string;
}

export interface SurahAudioData {
  surahId: number;
  surahName: string;
  options: SurahAudioOption[];
}

/** يبني كل التلاوات المتاحة لسورة من بيانات المصدر فقط. */
export async function getSurahAudioOptions(surahId: number): Promise<SurahAudioData> {
  const [reciters, rewayat, surahs] = await Promise.all([
    getReciters().catch(() => []),
    getRewayat().catch(() => []),
    getSurahs().catch(() => []),
  ]);

  const surah = surahs.find((item) => item.id === surahId);
  const surahName = surah?.name ?? `السورة ${surahId}`;
  const rewayaNames = new Map(rewayat.map((item) => [item.id, item.name]));

  const options: SurahAudioOption[] = reciters.flatMap((reciter) =>
    reciter.moshafs
      .filter((moshaf) => moshaf.surahIds.includes(surahId))
      .map((moshaf) => ({
        rewayaName: rewayaNames.get(moshaf.rewayaId) ?? moshaf.name,
        track: {
          reciterId: reciter.id,
          reciterName: reciter.name,
          moshafId: moshaf.id,
          moshafName: moshaf.name,
          surahId,
          surahName,
          url: buildAudioUrl(moshaf, surahId),
        },
      })),
  );

  return { surahId, surahName, options };
}

/** اختيار أولي متنوّع: القرّاء المعروفون أولاً ثم قارئ واحد لكل قارئ. */
export function pickInitialOptions(
  options: SurahAudioOption[],
  preferredReciterIds: number[],
  limit = 24,
): SurahAudioOption[] {
  const picked: SurahAudioOption[] = [];
  const seenReciters = new Set<number>();

  for (const id of preferredReciterIds) {
    const option = options.find((item) => item.track.reciterId === id);
    if (option && !seenReciters.has(id)) {
      picked.push(option);
      seenReciters.add(id);
    }
    if (picked.length >= limit) return picked;
  }

  for (const option of options) {
    if (seenReciters.has(option.track.reciterId)) continue;
    picked.push(option);
    seenReciters.add(option.track.reciterId);
    if (picked.length >= limit) break;
  }

  return picked;
}
