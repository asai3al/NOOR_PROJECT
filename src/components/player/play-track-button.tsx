"use client";

import { usePlayer } from "./audio-provider";
import { PlayIcon, PauseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { Track } from "@/lib/types";

export function PlayTrackButton({
  track,
  queue,
  variant = "gold",
  size = "md",
  className,
  label,
  showLabel = true,
}: {
  track: Track;
  queue?: Track[];
  variant?: "gold" | "navy" | "soft" | "icon";
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
  showLabel?: boolean;
}) {
  const player = usePlayer();
  const isCurrent = player.current?.url === track.url;
  const isPlaying = isCurrent && player.isPlaying;

  const onClick = () => {
    if (isCurrent) {
      player.toggle();
    } else {
      player.playTrack(track, queue);
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label ?? (isPlaying ? "إيقاف مؤقت" : `تشغيل سورة ${track.surahName}`)}
        className={cn(
          "inline-flex items-center justify-center rounded-full transition-all duration-200",
          isCurrent
            ? "bg-gold-500 text-navy-950"
            : "bg-navy-900/[0.06] text-navy-900 hover:bg-gold-500 hover:text-navy-950",
          size === "sm" ? "h-8 w-8" : "h-10 w-10",
          className,
        )}
      >
        {isPlaying ? (
          <PauseIcon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        ) : (
          <PlayIcon className={cn(size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4", "-mr-0.5")} />
        )}
      </button>
    );
  }

  const variants = {
    gold: "bg-gold-500 text-navy-950 hover:bg-gold-400",
    navy: "bg-navy-900 text-white hover:bg-navy-800",
    soft: "bg-navy-900/[0.06] text-navy-900 hover:bg-navy-900/10",
  } as const;

  const sizes = {
    sm: "h-9 px-3.5 text-[12.5px]",
    md: "h-11 px-5 text-[13.5px]",
    lg: "h-12 px-6 text-sm",
  } as const;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label ?? (isPlaying ? "إيقاف مؤقت" : `تشغيل سورة ${track.surahName}`)}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card active:translate-y-0",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {isPlaying ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
      {showLabel ? (isPlaying ? "إيقاف مؤقت" : "تشغيل") : null}
    </button>
  );
}
