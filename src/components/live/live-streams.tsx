"use client";

import { useCallback, useEffect, useState } from "react";
import { StreamCard } from "@/components/live/stream-card";
import { MosqueIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  LIVE_STREAMS,
  type LiveStreamConfig,
  type LiveStreamId,
  type LiveStreamStatus,
} from "@/lib/live-streams";

type StatusMap = Partial<Record<LiveStreamId, LiveStreamStatus>>;
type FlagMap = Partial<Record<LiveStreamId, boolean>>;

interface LiveStatusResponse {
  streams?: LiveStreamStatus[];
}

const POLL_INTERVAL_MS = 90_000;

function toStatusMap(list: LiveStreamStatus[]): StatusMap {
  const map: StatusMap = {};
  for (const item of list) map[item.id] = item;
  return map;
}

async function requestStatuses(options: {
  ids?: LiveStreamId[];
  fresh?: boolean;
  signal?: AbortSignal;
}): Promise<LiveStreamStatus[]> {
  const params = new URLSearchParams();
  if (options.fresh) params.set("refresh", "1");
  if (options.ids?.length === 1) params.set("stream", options.ids[0]);
  const query = params.toString();

  const response = await fetch(`/api/live-status${query ? `?${query}` : ""}`, {
    cache: "no-store",
    signal: options.signal,
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Live status request failed: ${response.status}`);

  const data = (await response.json()) as LiveStatusResponse;
  if (!Array.isArray(data.streams)) throw new Error("Invalid live status response");
  return data.streams;
}

export function LiveStreams({
  streams = LIVE_STREAMS,
  className,
}: {
  streams?: readonly LiveStreamConfig[];
  className?: string;
}) {
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [initialPending, setInitialPending] = useState(true);
  const [refreshing, setRefreshing] = useState<FlagMap>({});
  const [refreshErrors, setRefreshErrors] = useState<FlagMap>({});
  const [selectedId, setSelectedId] = useState<LiveStreamId>(streams[0]?.id ?? "makkah");
  const [playingId, setPlayingId] = useState<LiveStreamId | null>(null);

  // التحقق الأولي من حالة كل بث عند فتح الصفحة.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    requestStatuses({ signal: controller.signal })
      .then((list) => {
        if (active) setStatuses(toStatusMap(list));
      })
      .catch(() => {
        // تبقى الحالة غير معروفة وتعرض البطاقات رسالة واضحة مع زر إعادة الفحص.
      })
      .finally(() => {
        if (active) setInitialPending(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  // تحديث دوري هادئ أثناء بقاء الصفحة ظاهرة.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      requestStatuses({})
        .then((list) => setStatuses((prev) => ({ ...prev, ...toStatusMap(list) })))
        .catch(() => {
          // نتجاهل فشل التحديث الخلفي ونبقي آخر حالة مؤكدة.
        });
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  // إذا تبيّن أن البث لم يعد مباشراً أثناء التشغيل، يُفكّ المشغّل فوراً.
  useEffect(() => {
    if (!playingId) return;
    const current = statuses[playingId];
    if (current && (current.state !== "live" || !current.isLive)) {
      setPlayingId(null);
    }
  }, [playingId, statuses]);

  const handleSelect = useCallback((id: LiveStreamId) => {
    setSelectedId(id);
    // تبديل الاختيار يوقف أي بث آخر قيد التشغيل فوراً.
    setPlayingId((prev) => (prev === id ? prev : null));
  }, []);

  const handlePlay = useCallback((id: LiveStreamId) => {
    setSelectedId(id);
    setPlayingId(id);
  }, []);

  const handleStop = useCallback(() => {
    setPlayingId(null);
  }, []);

  const handleRefresh = useCallback(async (id: LiveStreamId) => {
    setRefreshing((prev) => ({ ...prev, [id]: true }));
    setRefreshErrors((prev) => ({ ...prev, [id]: false }));
    try {
      const list = await requestStatuses({ ids: [id], fresh: true });
      setStatuses((prev) => ({ ...prev, ...toStatusMap(list) }));
    } catch {
      // نُبقي الحالة السابقة إن وجدت مع إظهار تنبيه أن التحديث فشل.
      setRefreshErrors((prev) => ({ ...prev, [id]: true }));
    } finally {
      setRefreshing((prev) => ({ ...prev, [id]: false }));
    }
  }, []);

  return (
    <div className={cn("space-y-5", className)}>
      <div
        role="group"
        aria-label="اختيار البث"
        className="inline-flex w-full max-w-md rounded-lg border border-line bg-white p-1 shadow-soft sm:w-auto"
      >
        {streams.map((stream) => {
          const active = selectedId === stream.id;
          const live = statuses[stream.id]?.isLive === true;
          return (
            <button
              key={stream.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(stream.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-md px-3.5 py-2 text-[12px] font-semibold transition-colors duration-200 sm:flex-none",
                active
                  ? "bg-navy-900 text-white shadow-soft"
                  : "text-navy-800 hover:bg-navy-900/5",
              )}
            >
              <MosqueIcon
                className={cn("h-4 w-4 shrink-0", active ? "text-gold-300" : "text-gold-600")}
              />
              {stream.mosqueName}
              {live ? (
                <span className="relative flex h-1.5 w-1.5" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {streams.map((stream) => (
          <StreamCard
            key={stream.id}
            stream={stream}
            status={statuses[stream.id] ?? null}
            pending={initialPending || Boolean(refreshing[stream.id])}
            refreshFailed={Boolean(refreshErrors[stream.id])}
            selected={selectedId === stream.id}
            playing={playingId === stream.id}
            onPlay={handlePlay}
            onStop={handleStop}
            onRefresh={handleRefresh}
          />
        ))}
      </div>
    </div>
  );
}
