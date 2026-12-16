export interface Moshaf {
  id: number;
  name: string;
  rewayaId: number;
  server: string;
  surahTotal: number;
  surahIds: number[];
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  moshafs: Moshaf[];
}

export interface Surah {
  id: number;
  name: string;
  versesCount: number;
  revelationPlace: "makkah" | "madina";
  pageStart: number;
  pageEnd: number;
}

export interface Track {
  reciterId: number;
  reciterName: string;
  moshafId: number;
  moshafName: string;
  surahId: number;
  surahName: string;
  url: string;
}

export interface Ayah {
  number: number;
  text: string;
}

export interface SurahText {
  surah: Surah;
  ayahs: Ayah[];
}

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerTimings = Record<PrayerKey, string>;

export type PrayerMethodId =
  | "MWL"
  | "EGYPT"
  | "KARACHI"
  | "MAKKAH"
  | "ISNA"
  | "GULF"
  | "TUNISIA"
  | "ALGERIA"
  | "MOROCCO";

export type AsrSchool = "standard" | "hanafi";

export interface PrayerDay {
  date: string;
  cityId: string;
  cityName: string;
  timings: PrayerTimings;
  meta: {
    methodId: PrayerMethodId;
    methodName: string;
    school: AsrSchool;
    timezone: string;
    latitude: number;
    longitude: number;
    source: string;
  };
}

export interface HadithGrade {
  scholar: string;
  grade: string;
}

export interface DailyHadith {
  id: string;
  bookId: string;
  bookName: string;
  chapterId: number;
  chapterName: string;
  number: number;
  text: string;
  grades: HadithGrade[];
  authenticity: string;
  referenceUrl: string;
}

export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  weekday: number;
}

export interface IslamicOccasion {
  id: string;
  month: number;
  day: number;
  title: string;
  summary: string;
  type: "major" | "observance" | "recommended";
  recurring?: boolean;
  note?: string;
}
