"use client";

import { useMemo, useState } from "react";
import type { Track } from "@/lib/types";
import { PlayTrackButton } from "@/components/player/play-track-button";
import { SearchIcon } from "@/components/ui/icons";
import { cn, toArabicDigits } from "@/lib/utils";

export interface SurahAudioOption {
  track: Track;
  rewayaName: string;
}

export function SurahAudio({
  surahId,
  surahName,
  initialOptions,
  total,
}: {
  surahId: number;
  surahName: string;
  initialOptions: SurahAudioOption[];
  total: number;
}) {
  const [options, setOptions] = useState<SurahAudioOption[]>(initialOptions);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim();
    if (!needle) return options;
    return options.filter(
      (option) =>
        option.track.reciterName.includes(needle) ||
        option.rewayaName.includes(needle) ||
        option.track.moshafName.includes(needle),
    );
  }, [options, query]);

  const queue = options.map((option) => option.track);
  const complete = options.length >= total;

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/surah-audio?surah=${surahId}`);
      if (!response.ok) throw new Error("HTTP " + response.status);
      const payload = (await response.json()) as {
        options: SurahAudioOption[];
      };
      if (Array.isArray(payload.options)) setOptions(payload.options);
    } catch {
      setError("تعذّر جلب بقية التلاوات. تحقّق من الاتصال ثم أعد المحاولة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
      <div className="flex flex-col gap-3 border-b border-line bg-cream/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">استمع إلى سورة {surahName}</h2>
          <p className="mt-1 text-[11.5px] text-muted">
            {toArabicDigits(options.length)} من {toArabicDigits(total)} تلاوة معروضة
            {complete ? " — جميع المتاح" : " — اضغط لعرض البقية"}
          </p>
        </div>

        <label className="relative sm:w-64">
          <span className="sr-only">ابحث عن قارئ</span>
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن قارئ أو رواية…"
            className="h-10 w-full rounded-lg border border-line bg-white ps-9 pe-3 text-[12.5px] text-navy-900 placeholder:text-muted/70 focus:border-gold-400 focus:outline-none"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted">لا توجد تلاوة مطابقة لهذا البحث.</p>
      ) : (
        <ul className="max-h-[420px] divide-y divide-line/70 overflow-y-auto">
          {filtered.map(({ track, rewayaName }) => (
            <li
              key={`${track.reciterId}-${track.moshafId}`}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-cream/70"
            >
              <PlayTrackButton
                track={track}
                queue={queue}
                variant="icon"
                size="sm"
                className="shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-navy-900">
                  {track.reciterName}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-muted">
                  {rewayaName} · {track.moshafName}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!complete ? (
        <div className="border-t border-line p-3">
          {error ? (
            <p role="alert" className="mb-2 text-center text-[11px] text-amber-700">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className={cn(
              "h-10 w-full rounded-lg border border-line bg-white text-[12px] font-semibold text-navy-900 transition-colors hover:border-gold-400 disabled:opacity-60",
            )}
          >
            {loading
              ? "جارٍ تحميل التلاوات…"
              : `عرض بقية التلاوات (${toArabicDigits(total - options.length)})`}
          </button>
        </div>
      ) : null}

      <p className="border-t border-line bg-cream/50 px-4 py-2.5 text-[10.5px] text-muted">
        التلاوات من mp3quran.net — يُعرض فقط ما يوفره المصدر لهذه السورة من كل قارئ ورواية.
      </p>
    </div>
  );
}
