"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePlayer } from "@/components/player/audio-provider";
import { SearchIcon, HeartIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";
import { cn, toArabicDigits } from "@/lib/utils";

export interface ReciterSummary {
  id: number;
  name: string;
  letter: string;
  rewayas: Array<{ id: number; name: string }>;
  moshafCount: number;
  totalSurahs: number;
}

function normalize(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim()
    .toLowerCase();
}

const PAGE_SIZE = 48;

export function ReciterBrowser({ reciters }: { reciters: ReciterSummary[] }) {
  const player = usePlayer();
  const [query, setQuery] = useState("");
  const [rewaya, setRewaya] = useState<number | "all" | "favorites">("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const rewayas = useMemo(() => {
    const map = new Map<number, string>();
    for (const reciter of reciters) {
      for (const item of reciter.rewayas) map.set(item.id, item.name);
    }
    return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name, "ar"),
    );
  }, [reciters]);

  const filtered = useMemo(() => {
    const needle = normalize(query);
    return reciters.filter((reciter) => {
      if (rewaya === "favorites" && !player.favorites.reciters.includes(reciter.id)) {
        return false;
      }
      if (rewaya !== "all" && rewaya !== "favorites") {
        if (!reciter.rewayas.some((item) => item.id === rewaya)) return false;
      }
      if (!needle) return true;
      return normalize(reciter.name).includes(needle);
    });
  }, [reciters, query, rewaya, player.favorites.reciters]);

  const shown = filtered.slice(0, visible);

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-soft lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">ابحث عن قارئ</span>
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="ابحث باسم القارئ…"
            className="h-11 w-full rounded-lg border border-line bg-cream/60 ps-10 pe-4 text-sm text-navy-900 placeholder:text-muted/70 focus:border-gold-400 focus:bg-white focus:outline-none"
          />
        </label>

        <div className="lg:w-64">
          <Select
            ariaLabel="اختر الرواية"
            value={String(rewaya)}
            onChange={(value) => {
              setRewaya(value === "all" || value === "favorites" ? value : Number(value));
              setVisible(PAGE_SIZE);
            }}
            searchable
            searchPlaceholder="ابحث في الروايات…"
            groups={[
              {
                label: "عرض",
                options: [
                  { value: "all", label: "كل الروايات" },
                  { value: "favorites", label: "المفضّلون" },
                ],
              },
              {
                label: "الروايات",
                options: rewayas.map((item) => ({
                  value: String(item.id),
                  label: `رواية ${item.name}`,
                })),
              },
            ]}
          />
        </div>
      </div>

      <p className="mt-5 text-[12px] text-muted">
        {toArabicDigits(filtered.length)} قارئ
        {rewaya === "favorites" ? " في المفضلة" : ""}
        {query ? ` تطابق «${query}»` : ""}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-white/70 p-10 text-center">
          <p className="font-display text-lg font-bold text-navy-900">لا يوجد قرّاء مطابقون</p>
          <p className="mt-2 text-sm text-muted">
            جرّب اسماً آخر أو اختر «كل الروايات»، وأضف القرّاء إلى المفضلة من صفحتهم.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((reciter) => {
              const favorite = player.isFavoriteReciter(reciter.id);
              return (
                <li
                  key={reciter.id}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-white p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card"
                >
                  <span
                    aria-hidden
                    className="arch-sm flex h-12 w-12 shrink-0 items-center justify-center border border-gold-300/70 bg-gold-100/50 font-display text-lg font-bold text-navy-900"
                  >
                    {reciter.letter}
                  </span>

                  <Link href={`/quran/${reciter.id}`} className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[15.5px] font-bold text-navy-900 transition-colors group-hover:text-gold-700">
                      {reciter.name}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
                      {reciter.rewayas.slice(0, 2).map((item) => (
                        <span
                          key={item.id}
                          className="rounded-full bg-navy-900/[0.05] px-2 py-0.5 text-[10.5px] text-navy-800"
                        >
                          {item.name}
                        </span>
                      ))}
                      {reciter.rewayas.length > 2 ? (
                        <span className="text-[10.5px] text-muted">
                          +{toArabicDigits(reciter.rewayas.length - 2)}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block text-[10.5px] text-muted">
                      {toArabicDigits(reciter.moshafCount)} مصحف ·{" "}
                      {toArabicDigits(reciter.totalSurahs)} سورة
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => player.toggleFavoriteReciter(reciter.id)}
                    aria-label={favorite ? `إزالة ${reciter.name} من المفضلة` : `إضافة ${reciter.name} إلى المفضلة`}
                    aria-pressed={favorite}
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
                      favorite
                        ? "bg-gold-100 text-gold-700"
                        : "text-muted hover:bg-cream hover:text-gold-600",
                    )}
                  >
                    <HeartIcon filled={favorite} className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>

          {visible < filtered.length ? (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((value) => value + PAGE_SIZE)}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-6 text-[13px] font-semibold text-navy-900 shadow-soft transition-colors hover:border-gold-400 hover:bg-gold-100/30"
              >
                عرض المزيد
                <span className="text-[11px] text-muted">
                  ({toArabicDigits(filtered.length - visible)})
                </span>
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
