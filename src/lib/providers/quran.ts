import { fetchJson } from "./http";
import type { Ayah, Moshaf, Reciter, Surah, SurahText } from "@/lib/types";

const MP3QURAN = "https://mp3quran.net/api/v3";
const QURAN_COM = "https://api.quran.com/api/v4";

interface RawMoshaf {
  id: number | string;
  name: string;
  rewaya_id?: number | string;
  server: string;
  surah_total?: number | string;
  surah_list?: string | number[] | null;
}

interface RawReciter {
  id: number | string;
  name: string;
  letter?: string;
  moshaf?: RawMoshaf[];
}

interface RawSurah {
  id: number | string;
  name: string;
  start_page?: number;
  end_page?: number;
  makkia?: number;
  type?: number;
}

interface ChapterResponse {
  chapters: Array<{
    id: number;
    name_arabic: string;
    name_simple: string;
    verses_count: number;
    revelation_place: "makkah" | "madina";
    pages: [number, number];
  }>;
}

interface VerseResponse {
  verses: Array<{ verse_number: number; verse_key: string; text_uthmani: string }>;
}

function parseSurahIds(value: RawMoshaf["surah_list"]): number[] {
  if (Array.isArray(value)) return value.map(Number).filter(Boolean);
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((id) => Number.isInteger(id) && id >= 1 && id <= 114);
}

function normalizeServer(server: string): string {
  return server.endsWith("/") ? server : `${server}/`;
}

export function buildAudioUrl(moshaf: Moshaf, surahId: number): string {
  const padded = String(surahId).padStart(3, "0");
  return `${normalizeServer(moshaf.server)}${padded}.mp3`;
}

export async function getReciters(): Promise<Reciter[]> {
  const data = await fetchJson<{ reciters: RawReciter[] }>(
    `${MP3QURAN}/reciters?language=ar`,
    { source: "mp3quran", revalidate: 86400 },
  );

  return data.reciters
    .map((reciter) => {
      const moshafs: Moshaf[] = (reciter.moshaf ?? [])
        .map((moshaf) => {
          const surahIds = parseSurahIds(moshaf.surah_list);
          return {
            id: Number(moshaf.id),
            name: moshaf.name.trim(),
            rewayaId: Number(moshaf.rewaya_id ?? 0),
            server: normalizeServer(moshaf.server),
            surahTotal: Number(moshaf.surah_total ?? surahIds.length),
            surahIds: surahIds.length > 0 ? surahIds : Array.from({ length: 114 }, (_, i) => i + 1),
          };
        })
        .filter((moshaf) => Boolean(moshaf.name) && Boolean(moshaf.server));

      return {
        id: Number(reciter.id),
        name: reciter.name.trim(),
        letter: (reciter.letter ?? reciter.name.trim().charAt(0)).trim(),
        moshafs,
      };
    })
    .filter((reciter) => reciter.moshafs.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, "ar"));
}

export async function getReciter(id: number): Promise<Reciter | null> {
  const reciters = await getReciters();
  return reciters.find((reciter) => reciter.id === id) ?? null;
}

export interface Rewaya {
  id: number;
  name: string;
}

export async function getRewayat(): Promise<Rewaya[]> {
  const data = await fetchJson<{ riwayat: Array<{ id: number | string; name: string }> }>(
    `${MP3QURAN}/riwayat?language=ar`,
    { source: "mp3quran", revalidate: 604800 },
  );

  return (data.riwayat ?? [])
    .map((item) => ({ id: Number(item.id), name: item.name.trim() }))
    .filter((item) => Number.isInteger(item.id) && item.name.length > 0);
}

export async function getSurahs(): Promise<Surah[]> {
  try {
    const data = await fetchJson<ChapterResponse>(
      `${QURAN_COM}/chapters?language=ar`,
      { source: "quran.com", revalidate: 604800 },
    );

    return data.chapters.map((chapter) => ({
      id: chapter.id,
      name: chapter.name_arabic,
      versesCount: chapter.verses_count,
      revelationPlace: chapter.revelation_place,
      pageStart: chapter.pages[0],
      pageEnd: chapter.pages[1],
    }));
  } catch {
    const fallback = await fetchJson<{ suwar: RawSurah[] }>(
      `${MP3QURAN}/suwar?language=ar`,
      { source: "mp3quran", revalidate: 604800 },
    );

    return fallback.suwar.map((surah) => ({
      id: Number(surah.id),
      name: surah.name,
      versesCount: 0,
      revelationPlace: Number(surah.makkia) === 1 ? "makkah" : "madina",
      pageStart: Number(surah.start_page ?? 0),
      pageEnd: Number(surah.end_page ?? 0),
    }));
  }
}

export async function getSurahText(surahId: number): Promise<SurahText> {
  const [surahs, verses] = await Promise.all([
    getSurahs(),
    fetchJson<VerseResponse>(
      `${QURAN_COM}/verses/by_chapter/${surahId}?language=ar&words=false&fields=text_uthmani&per_page=300&page=1`,
      { source: "quran.com", revalidate: 604800 },
    ),
  ]);

  const surah = surahs.find((item) => item.id === surahId);
  if (!surah) throw new Error(`السورة ${surahId} غير موجودة`);

  const ayahs: Ayah[] = verses.verses
    .map((verse) => ({ number: verse.verse_number, text: verse.text_uthmani }))
    .sort((a, b) => a.number - b.number);

  return { surah, ayahs };
}

export function findMoshaf(reciter: Reciter, moshafId: number): Moshaf | undefined {
  return reciter.moshafs.find((moshaf) => moshaf.id === moshafId);
}

export function buildQueue(params: {
  reciter: Reciter;
  moshaf: Moshaf;
  surahs: Surah[];
}): import("@/lib/types").Track[] {
  const { reciter, moshaf, surahs } = params;
  return moshaf.surahIds
    .map((surahId) => surahs.find((surah) => surah.id === surahId))
    .filter((surah): surah is Surah => Boolean(surah))
    .map((surah) => ({
      reciterId: reciter.id,
      reciterName: reciter.name,
      moshafId: moshaf.id,
      moshafName: moshaf.name,
      surahId: surah.id,
      surahName: surah.name,
      url: buildAudioUrl(moshaf, surah.id),
    }));
}
