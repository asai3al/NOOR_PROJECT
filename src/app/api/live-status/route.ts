import { NextResponse } from "next/server";
import { LIVE_STREAMS, type LiveStreamId } from "@/lib/live-streams";
import { getLiveStatuses } from "@/lib/providers/youtube-live";

export const dynamic = "force-dynamic";

/**
 * حالة البث المباشر للقنوات الرسمية.
 * الاستدعاء: GET /api/live-status
 * إعادة فحص بث واحد: GET /api/live-status?stream=makkah&refresh=1
 * لا يُعاد أبداً مفتاح YouTube API إلى العميل.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const refresh = searchParams.get("refresh") === "1";
  const streamParam = searchParams.get("stream");

  let ids: LiveStreamId[] | undefined;
  if (streamParam) {
    if (!LIVE_STREAMS.some((stream) => stream.id === streamParam)) {
      return NextResponse.json(
        {
          error: "بث غير معروف",
          available: LIVE_STREAMS.map((stream) => stream.id),
        },
        { status: 400 },
      );
    }
    ids = [streamParam as LiveStreamId];
  }

  const streams = await getLiveStatuses({ fresh: refresh, ids });

  return NextResponse.json(
    { streams, checkedAt: new Date().toISOString() },
    {
      headers: {
        "cache-control": refresh
          ? "no-store"
          : "public, s-maxage=30, stale-while-revalidate=30",
      },
    },
  );
}
