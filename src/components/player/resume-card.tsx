"use client";

import Link from "next/link";
import { usePlayer } from "@/components/player/audio-provider";
import { PlayIcon, PauseIcon, ChevronIcon } from "@/components/ui/icons";
import { cn, formatClock } from "@/lib/utils";

export function ResumeCard() {
  const player = usePlayer();
  const track = player.current;

  if (!track) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-gold-200 bg-gold-100/40 p-4">
      <button
        type="button"
        onClick={player.toggle}
        aria-label={player.isPlaying ? "إيقاف مؤقت" : "متابعة الاستماع"}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-soft transition-transform hover:scale-105 hover:bg-gold-400"
      >
        {player.isPlaying ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-semibold tracking-wide text-gold-700">متابعة الاستماع</p>
        <p className="mt-0.5 truncate font-display text-[14.5px] font-bold text-navy-900">
          سورة {track.surahName} — {track.reciterName}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/70">
            <div
              className="h-full rounded-full bg-gold-500 transition-[width] duration-500"
              style={{
                width: `${
                  player.duration > 0
                    ? Math.min(100, Math.max(0, (player.currentTime / player.duration) * 100))
                    : 0
                }%`,
              }}
            />
          </div>
          <span className="shrink-0 text-[10px] tabular-nums text-muted">
            {formatClock(player.currentTime)}
          </span>
        </div>
      </div>

      <Link
        href={`/quran/${track.reciterId}`}
        className={cn(
          "inline-flex items-center gap-1 text-[11.5px] font-semibold text-navy-900",
          "transition-colors hover:text-gold-700",
        )}
      >
        صفحة القارئ
        <ChevronIcon className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
