"use client";

import { useEffect, useState } from "react";
import type { PrayerTimings } from "@/lib/types";
import { cityNowMinutes } from "@/lib/dates";
import { PRAYER_LABELS, formatCountdown, formatMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ClockIcon } from "@/components/ui/icons";

const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

interface NextPrayer {
  key: (typeof PRAYERS)[number];
  tomorrow: boolean;
  minutesAway: number;
  at: string;
}

function resolveNext(timings: PrayerTimings, nowMinutes: number): NextPrayer {
  for (const key of PRAYERS) {
    const [hour, minute] = timings[key].split(":").map(Number);
    const at = hour * 60 + minute;
    if (at > nowMinutes) {
      return { key, tomorrow: false, minutesAway: at - nowMinutes, at: timings[key] };
    }
  }
  const [hour, minute] = timings.fajr.split(":").map(Number);
  return {
    key: "fajr",
    tomorrow: true,
    minutesAway: 1440 - nowMinutes + hour * 60 + minute,
    at: timings.fajr,
  };
}

export function PrayerCountdown({
  timings,
  cityName,
  methodName,
  className,
  tone = "dark",
}: {
  timings: PrayerTimings;
  cityName: string;
  methodName: string;
  className?: string;
  tone?: "dark" | "light" | "navy";
}) {
  const [next, setNext] = useState<NextPrayer | null>(null);

  useEffect(() => {
    const tick = () => setNext(resolveNext(timings, cityNowMinutes()));
    tick();
    const timer = window.setInterval(tick, 20_000);
    return () => window.clearInterval(timer);
  }, [timings]);

  const label = next ? PRAYER_LABELS[next.key] : "…";
  const isDark = tone === "dark" || tone === "navy";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border px-4 py-3",
        tone === "navy"
          ? "border-navy-800 bg-navy-900 text-white"
          : tone === "dark"
            ? "border-white/15 bg-white/[0.06] text-white"
            : "border-line bg-white text-navy-900 shadow-soft",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
          isDark ? "bg-gold-500/15 text-gold-300" : "bg-gold-100 text-gold-700",
        )}
        aria-hidden
      >
        <ClockIcon className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={cn("text-[11px]", isDark ? "text-white/55" : "text-muted")}>
          الصلاة القادمة{next?.tomorrow ? " (غداً)" : ""} — {cityName}
        </p>
        <p className="mt-0.5 flex baseline gap-2">
          <span className="font-display text-lg font-bold leading-none">{label}</span>
          {next ? (
            <span
              className={cn(
                "text-[11.5px] tabular-nums",
                isDark ? "text-gold-200" : "text-gold-700",
              )}
            >
              بعد {formatCountdown(next.minutesAway)}
            </span>
          ) : null}
        </p>
        <p className={cn("mt-1 truncate text-[10.5px]", isDark ? "text-white/65" : "text-muted")}>
          {methodName}
          {next ? ` · متبقٍ ${formatMinutes(next.minutesAway)}` : ""}
        </p>
      </div>
    </div>
  );
}
