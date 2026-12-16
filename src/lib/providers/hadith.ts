import poolFile from "@/data/hadith/daily-pool.json";
import booksFile from "@/data/hadith/books.json";
import { isoToDate } from "@/lib/dates";
import type { DailyHadith } from "@/lib/types";

interface PoolFile {
  generatedAt: string;
  algorithm: string;
  total: number;
  entries: DailyHadith[];
}

interface BookFile {
  id: string;
  name: string;
  author: string;
  chapterCount: number;
}

const pool = poolFile as unknown as PoolFile;
const books = booksFile as unknown as BookFile[];

const EPOCH_UTC = Date.UTC(2024, 0, 1);

export function getHadithPool(): DailyHadith[] {
  return pool.entries;
}

export function getHadithBooks(): BookFile[] {
  return books;
}

export function getHadithPoolInfo() {
  return {
    generatedAt: pool.generatedAt,
    algorithm: pool.algorithm,
    total: pool.entries.length,
  };
}

export function pickDailyHadith(isoDate: string): DailyHadith {
  const dayIndex = Math.floor((isoToDate(isoDate).getTime() - EPOCH_UTC) / 86_400_000);
  const size = pool.entries.length;
  const index = ((dayIndex % size) + size) % size;
  return pool.entries[index];
}

export function pickUpcomingHadiths(isoDate: string, count: number): DailyHadith[] {
  const dayIndex = Math.floor((isoToDate(isoDate).getTime() - EPOCH_UTC) / 86_400_000);
  const size = pool.entries.length;
  return Array.from({ length: count }, (_, offset) => {
    const index = (((dayIndex + offset) % size) + size) % size;
    return pool.entries[index];
  });
}
