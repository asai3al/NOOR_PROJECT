"use client";

import { useMemo, useState } from "react";
import type { Track } from "@/lib/types";
import { PlayTrackButton } from "@/components/player/play-track-button";
import { usePlayer } from "@/components/player/audio-provider";
import { PlayIcon } from "@/components/ui/icons";
import { cn, toArabicDigits } from "@/lib/utils";

export interface MoshafGroup {
  id: number;
  name: string;
  surahTotal: number;
  tracks: Track[];
}

export function ReciterPlayer({
  reciterName,
  moshafs,
}: {
  reciterName: string;
  moshafs: MoshafGroup[];
}) {
  const player = usePlayer();
  const initialId =
    [...moshafs].sort((a, b) => b.tracks.length - a.tracks.length)[0]?.id ?? 0;
  const [activeId, setActiveId] = useState(initialId);
  const [query, setQuery] = useState("");

  const active = moshafs.find((item) => item.id === activeId) ?? moshafs[0];

  const tracks = useMemo(() => {
    if (!active) return [];
    const needle = query
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .trim();
    if (!needle) return active.tracks;
    return active.tracks.filter(
      (track) =>
        track.surahName.includes(needle) ||
        String(track.surahId) === needle ||
        toArabicDigits(track.surahId) === needle,
    );
  }, [active, query]);

  if (!active) return null;

  const first = active.tracks[0];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-cream/60 p-3">
        {moshafs.map((moshaf) => (
          <button
            key={moshaf.id}
            type="button"
            onClick={() => {
              setActiveId(moshaf.id);
              setQuery("");
            }}
            aria-pressed={moshaf.id === active.id}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition-colors",
              moshaf.id === active.id
                ? "bg-navy-900 text-white shadow-soft"
                : "bg-white text-navy-900 hover:bg-gold-100/50",
            )}
          >
            <span>{moshaf.name}</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                moshaf.id === active.id ? "bg-white/15 text-white/80" : "bg-navy-900/5 text-muted",
              )}
            >
              {toArabicDigits(moshaf.tracks.length)}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        {first ? (
          <button
            type="button"
            onClick={() => player.playTrack(first, active.tracks)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gold-500 px-5 text-[13px] font-bold text-navy-950 shadow-soft transition-all hover:-translate-y-0.5 hover:bg-gold-400 hover:shadow-card"
          >
            <PlayIcon className="h-4 w-4" />
            تشغيل المصحف كاملاً
            <span className="text-[11px] font-medium text-navy-950/60">
              ({toArabicDigits(active.tracks.length)} سورة)
            </span>
          </button>
        ) : (
          <p className="text-[12.5px] text-muted">لا تتوفر سور لهذه الرواية.</p>
        )}

        <label className="relative sm:w-64">
          <span className="sr-only">ابحث في سور هذه الرواية</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن سورة…"
            className="h-10 w-full rounded-lg border border-line bg-cream/50 px-3.5 text-[12.5px] text-navy-900 placeholder:text-muted/70 focus:border-gold-400 focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      <div className="max-h-[560px] overflow-y-auto border-t border-line">
        {tracks.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">لا توجد سورة مطابقة للبحث.</p>
        ) : (
          <ul className="divide-y divide-line/70">
            {tracks.map((track) => {
              const current = player.current?.url === track.url;
              return (
                <li
                  key={track.url}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 transition-colors",
                    current ? "bg-gold-100/40" : "hover:bg-cream/70",
                  )}
                >
                  <span
                    className={cn(
                      "w-7 shrink-0 text-center text-[11px] tabular-nums",
                      current ? "font-bold text-gold-700" : "text-muted",
                    )}
                  >
                    {toArabicDigits(track.surahId)}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-[13.5px]",
                      current ? "font-semibold text-navy-900" : "text-navy-900/90",
                    )}
                  >
                    سورة {track.surahName}
                  </span>
                  <PlayTrackButton
                    track={track}
                    queue={active.tracks}
                    variant="icon"
                    size="sm"
                    className="shrink-0"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="border-t border-line bg-cream/50 px-4 py-2.5 text-[10.5px] text-muted">
        المصدر الصوتي: mp3quran.net — {reciterName} · {active.name}
      </p>
    </div>
  );
}
