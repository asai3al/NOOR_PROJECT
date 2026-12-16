"use client";

import { usePlayer } from "./audio-provider";
import { PlayIcon, PauseIcon, SkipBackIcon, SkipForwardIcon } from "@/components/ui/icons";
import { cn, formatClock } from "@/lib/utils";

export function PlayerControls({ compact = false }: { compact?: boolean }) {
  const player = usePlayer();
  if (!player.current) return null;

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={player.prev}
        aria-label="السورة السابقة"
        disabled={player.index === 0}
        className={cn(
          "inline-flex items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30",
          compact ? "h-8 w-8" : "h-9 w-9",
        )}
      >
        <SkipBackIcon className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={player.toggle}
        aria-label={player.isPlaying ? "إيقاف مؤقت" : "تشغيل"}
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-soft transition-transform hover:scale-105 hover:bg-gold-400 active:scale-95",
          compact ? "h-9 w-9" : "h-11 w-11",
        )}
      >
        {player.isPlaying ? (
          <PauseIcon className={compact ? "h-4 w-4" : "h-5 w-5"} />
        ) : (
          <PlayIcon className={cn(compact ? "h-4 w-4" : "h-5 w-5", "-mr-0.5")} />
        )}
      </button>

      <button
        type="button"
        onClick={player.next}
        aria-label="السورة التالية"
        disabled={player.index >= player.queue.length - 1}
        className={cn(
          "inline-flex items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30",
          compact ? "h-8 w-8" : "h-9 w-9",
        )}
      >
        <SkipForwardIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export function PlayerProgress({ className }: { className?: string }) {
  const player = usePlayer();
  if (!player.current) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="w-9 shrink-0 text-[10.5px] tabular-nums text-white/50">
        {formatClock(player.currentTime)}
      </span>
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.floor(player.duration))}
        value={Math.min(player.currentTime, Math.floor(player.duration) || 0)}
        step={1}
        onChange={(event) => player.seek(Number(event.target.value))}
        aria-label="موضع التشغيل"
        aria-valuetext={`${formatClock(player.currentTime)} من ${formatClock(player.duration)}`}
        className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-gold-400"
      />
      <span className="hidden w-9 shrink-0 text-[10.5px] tabular-nums text-white/50 sm:inline">
        {formatClock(player.duration)}
      </span>
    </div>
  );
}
