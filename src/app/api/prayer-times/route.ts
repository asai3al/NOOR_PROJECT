import { NextResponse } from "next/server";
import {
  CITIES,
  PRAYER_METHODS,
  getPrayerTimes,
} from "@/lib/providers/prayer";
import { cityTodayIso } from "@/lib/dates";
import { isDataSourceError } from "@/lib/providers/http";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const cityId = searchParams.get("city") ?? "tripoli";
  const methodId = searchParams.get("method") ?? "MWL";
  const school = searchParams.get("school") === "hanafi" ? "hanafi" : "standard";
  const isoDate = searchParams.get("date") ?? cityTodayIso();

  if (!CITIES.some((city) => city.id === cityId)) {
    return NextResponse.json(
      { error: "مدينة غير معروفة", available: CITIES.map((city) => city.id) },
      { status: 400 },
    );
  }

  if (!PRAYER_METHODS.some((method) => method.id === methodId)) {
    return NextResponse.json(
      { error: "طريقة حساب غير معروفة", available: PRAYER_METHODS.map((m) => m.id) },
      { status: 400 },
    );
  }

  if (!ISO_DATE.test(isoDate)) {
    return NextResponse.json({ error: "صيغة التاريخ يجب أن تكون YYYY-MM-DD" }, { status: 400 });
  }

  try {
    const day = await getPrayerTimes({ cityId, isoDate, methodId, school });
    return NextResponse.json(day, {
      headers: {
        "cache-control": "public, s-maxage=21600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    const detail = isDataSourceError(error) ? error.detail : "خطأ غير متوقع";
    return NextResponse.json(
      {
        error: "تعذّر جلب مواقيت الصلاة من المصدر",
        detail,
        source: "Aladhan API",
      },
      { status: 502 },
    );
  }
}
