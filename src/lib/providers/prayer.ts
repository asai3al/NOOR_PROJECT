import { fetchJson } from "./http";
import { TIMEZONE } from "@/lib/config";
import type {
  AsrSchool,
  City,
  PrayerDay,
  PrayerMethodId,
  PrayerTimings,
} from "@/lib/types";
import cityFile from "@/data/libya-cities.json";

export const PRAYER_METHODS: Array<{
  id: PrayerMethodId;
  apiId: number;
  name: string;
  note: string;
}> = [
  {
    id: "MWL",
    apiId: 3,
    name: "رابطة العالم الإسلامي",
    note: "الفجر ١٨° والعشاء ١٧° — الطريقة الافتراضية لمنصة نور",
  },
  {
    id: "EGYPT",
    apiId: 5,
    name: "الهيئة المصرية العامة للمساحة",
    note: "الفجر ١٩.٥° والعشاء ١٧.٥° — شائعة في شمال أفريقيا",
  },
  {
    id: "KARACHI",
    apiId: 1,
    name: "جامعة العلوم الإسلامية بكراتشي",
    note: "الفجر ١٨° والعشاء ١٨°",
  },
  {
    id: "MAKKAH",
    apiId: 4,
    name: "جامعة أم القرى — مكة المكرمة",
    note: "الفجر ١٨.٥° والعشاء بعد المغرب بـ٩٠ دقيقة",
  },
  {
    id: "GULF",
    apiId: 8,
    name: "منطقة الخليج",
    note: "الفجر ١٩.٥° والعشاء بعد المغرب بـ٩٠ دقيقة",
  },
  {
    id: "ISNA",
    apiId: 2,
    name: "الجمعية الإسلامية لأمريكا الشمالية",
    note: "الفجر ١٥° والعشاء ١٥°",
  },
  {
    id: "TUNISIA",
    apiId: 18,
    name: "تونس",
    note: "الفجر ١٨° والعشاء ١٨°",
  },
  {
    id: "ALGERIA",
    apiId: 19,
    name: "الجزائر",
    note: "الفجر ١٨° والعشاء ١٧°",
  },
  {
    id: "MOROCCO",
    apiId: 21,
    name: "المغرب",
    note: "الفجر ١٩° والعشاء ١٧°",
  },
];

const citiesData = cityFile as {
  source: string;
  attribution: string;
  cities: City[];
};

export const CITIES: City[] = citiesData.cities;

export const CITY_SOURCE = {
  source: citiesData.source,
  attribution: citiesData.attribution,
};

export function getCity(cityId: string): City {
  return CITIES.find((city) => city.id === cityId) ?? CITIES[0];
}

export function getMethod(methodId: string): (typeof PRAYER_METHODS)[number] {
  return PRAYER_METHODS.find((method) => method.id === methodId) ?? PRAYER_METHODS[0];
}

function stripTimezoneSuffix(value: string): string {
  return value.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function getPrayerTimes(params: {
  cityId: string;
  isoDate: string;
  methodId?: string;
  school?: AsrSchool;
}): Promise<PrayerDay> {
  const city = getCity(params.cityId);
  const method = getMethod(params.methodId ?? "MWL");
  const school = params.school === "hanafi" ? "hanafi" : "standard";
  const [year, month, day] = params.isoDate.split("-");
  const apiDate = `${day}-${month}-${year}`;

  const query = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    method: String(method.apiId),
    school: school === "hanafi" ? "1" : "0",
    latitudeAdjustmentMethod: "3",
    timezonestring: TIMEZONE,
  });

  const data = await fetchJson<{
    code: number;
    data: {
      timings: Record<string, string>;
      meta: { timezone: string; method: { name: string } };
    };
  }>(`https://api.aladhan.com/v1/timings/${apiDate}?${query.toString()}`, {
    source: "aladhan",
    revalidate: 21600,
  });

  const raw = data.data.timings;
  const timings: PrayerTimings = {
    fajr: stripTimezoneSuffix(raw.Fajr ?? ""),
    sunrise: stripTimezoneSuffix(raw.Sunrise ?? ""),
    dhuhr: stripTimezoneSuffix(raw.Dhuhr ?? ""),
    asr: stripTimezoneSuffix(raw.Asr ?? ""),
    maghrib: stripTimezoneSuffix(raw.Maghrib ?? ""),
    isha: stripTimezoneSuffix(raw.Isha ?? ""),
  };

  for (const [key, value] of Object.entries(timings)) {
    if (!isValidTime(value)) {
      throw new Error(`وقت غير صالح من المصدر (${key}): "${value}"`);
    }
  }

  return {
    date: params.isoDate,
    cityId: city.id,
    cityName: city.name,
    timings,
    meta: {
      methodId: method.id,
      methodName: method.name,
      school,
      timezone: data.data.meta.timezone || TIMEZONE,
      latitude: city.latitude,
      longitude: city.longitude,
      source: "Aladhan API — حساب فلكي وفق الطريقة المختارة",
    },
  };
}
