import { NextResponse } from "next/server";
import { getHadithPoolInfo } from "@/lib/providers/hadith";
import { CITIES } from "@/lib/providers/prayer";

export function GET() {
  return NextResponse.json({
    status: "ok",
    platform: "نور",
    timezone: "Africa/Tripoli",
    generatedAt: new Date().toISOString(),
    data: {
      cities: CITIES.length,
      hadithPool: getHadithPoolInfo().total,
    },
  });
}
