import { describe, expect, it } from "vitest";
import {
  getHadithBooks,
  getHadithPool,
  pickDailyHadith,
  pickUpcomingHadiths,
} from "@/lib/providers/hadith";
import { CITIES } from "@/lib/providers/prayer";
import { buildQueue } from "@/lib/providers/quran";
import verses from "@/data/daily-verses.json";
import type { Reciter, Surah } from "@/lib/types";

const WEAK = /ضعيف|موضوع|منكر|شاذ|باطل|متروك/;

describe("بركة حديث اليوم", () => {
  const pool = getHadithPool();

  it("تحتوي على العدد المتوقع من الكتب الستة", () => {
    expect(pool.length).toBeGreaterThanOrEqual(400);
    expect(getHadithBooks()).toHaveLength(6);
  });

  it("لا تحتوي على أي حديث ضعيف أو موضوع", () => {
    const weak = pool.filter((entry) => WEAK.test(entry.authenticity));
    expect(weak).toHaveLength(0);
  });

  it("كل حديث مكتمل البيانات وله مرجع صحيح", () => {
    for (const entry of pool) {
      expect(entry.text.length).toBeGreaterThan(100);
      expect(entry.chapterName.length).toBeGreaterThan(0);
      expect(entry.number).toBeGreaterThan(0);
      expect(entry.referenceUrl).toMatch(/^https:\/\/sunnah\.com\/[a-z]+:\d+$/);
      expect(entry.bookName.length).toBeGreaterThan(0);
    }
  });

  it("الاختيار اليومي حتمي ومتسلسل", () => {
    const first = pickDailyHadith("2026-12-12");
    expect(pickDailyHadith("2026-12-12").id).toBe(first.id);
    expect(pickDailyHadith("2026-12-13").id).not.toBe(first.id);
    expect(pickUpcomingHadiths("2026-12-12", 3)[0].id).toBe(first.id);
    expect(new Set(pickUpcomingHadiths("2026-12-12", 5).map((entry) => entry.id)).size).toBe(5);
  });
});

describe("بيانات الآيات والمدن", () => {
  it("تحتوي الآيات على نصوص غير فارغة", () => {
    const surahNames = verses.surahs as Record<string, string>;
    expect(verses.verses.length).toBeGreaterThanOrEqual(50);
    for (const verse of verses.verses) {
      expect(verse.text.trim().length).toBeGreaterThan(10);
      expect(verse.key).toMatch(/^\d+:\d+$/);
      expect(surahNames[String(verse.surahId)]).toBeTruthy();
    }
  });

  it("تحتوي المدن على إحداثيات داخل ليبيا ومعرّفات فريدة", () => {
    expect(CITIES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(CITIES.map((city) => city.id)).size).toBe(CITIES.length);
    for (const city of CITIES) {
      expect(city.latitude).toBeGreaterThan(19);
      expect(city.latitude).toBeLessThan(34);
      expect(city.longitude).toBeGreaterThan(8);
      expect(city.longitude).toBeLessThan(26);
    }
  });
});

describe("بناء قائمة التلاوات", () => {
  it("يقصر القائمة على السور المتاحة فعلاً في المصحف", () => {
    const surahs: Surah[] = [
      { id: 1, name: "الفاتحة", versesCount: 7, revelationPlace: "makkah", pageStart: 1, pageEnd: 1 },
      { id: 2, name: "البقرة", versesCount: 286, revelationPlace: "madina", pageStart: 2, pageEnd: 49 },
      { id: 3, name: "آل عمران", versesCount: 200, revelationPlace: "madina", pageStart: 50, pageEnd: 76 },
    ];
    const reciter: Reciter = {
      id: 999,
      name: "قارئ اختبار",
      letter: "ق",
      moshafs: [
        {
          id: 1,
          name: "حفص عن عاصم",
          rewayaId: 1,
          server: "https://example.com/audio/",
          surahTotal: 2,
          surahIds: [1, 3],
        },
      ],
    };
    const queue = buildQueue({ reciter, moshaf: reciter.moshafs[0], surahs });
    expect(queue).toHaveLength(2);
    expect(queue.map((track) => track.surahId)).toEqual([1, 3]);
    expect(queue[0].url).toBe("https://example.com/audio/001.mp3");
    expect(queue[1].url).toBe("https://example.com/audio/003.mp3");
  });
});
