import { NextResponse } from "next/server";
import { getSurahAudioOptions } from "@/lib/providers/surah-audio";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const surahId = Number(searchParams.get("surah"));

  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
    return NextResponse.json({ error: "رقم سورة غير صالح" }, { status: 400 });
  }

  try {
    const data = await getSurahAudioOptions(surahId);
    return NextResponse.json(data, {
      headers: {
        "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "تعذّر جلب التلاوات من المصدر", source: "mp3quran.net" },
      { status: 502 },
    );
  }
}
