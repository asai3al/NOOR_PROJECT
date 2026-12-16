"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Surah } from "@/lib/types";
import { cn, toArabicDigits } from "@/lib/utils";
import { SearchIcon, ChevronIcon } from "@/components/ui/icons";

type Filter = "all" | "makkah" | "madina";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "makkah", label: "مكية" },
  { id: "madina", label: "مدنية" },
];

function normalize(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim()
    .toLowerCase();
}

export function SurahBrowser({ surahs }: { surahs: Surah[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const needle = normalize(query);
    return surahs.filter((surah) => {
      if (filter !== "all" && surah.revelationPlace !== filter) return false;
      if (!needle) return true;
      return (
        normalize(surah.name).includes(needle) ||
        String(surah.id) === needle ||
        toArabicDigits(surah.id) === needle
      );
    });
  }, [surahs, query, filter]);

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">ابحث عن سورة</span>
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث باسم السورة أو رقمها…"
            className="h-11 w-full rounded-lg border border-line bg-cream/60 ps-10 pe-4 text-sm text-navy-900 placeholder:text-muted/70 focus:border-gold-400 focus:bg-white focus:outline-none"
          />
        </label>

        <div className="flex items-center gap-1 rounded-lg bg-cream p-1" role="group" aria-label="تصفية السور">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={cn(
                "h-9 rounded-md px-3.5 text-[12.5px] font-medium transition-colors",
                filter === item.id
                  ? "bg-navy-900 text-white shadow-soft"
                  : "text-muted hover:text-navy-900",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-[12px] text-muted">
        {toArabicDigits(filtered.length)} سورة
        {query ? ` تطابق «${query}»` : ""}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-white/70 p-10 text-center">
          <p className="font-display text-lg font-bold text-navy-900">لا توجد نتائج</p>
          <p className="mt-2 text-sm text-muted">جرّب كتابة اسم آخر أو إزالة التصفية.</p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((surah) => (
            <li key={surah.id}>
              <Link
                href={`/quran/surah/${surah.id}`}
                className="group flex items-center gap-3 rounded-lg border border-line bg-white p-3.5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card"
              >
                <span
                  aria-hidden
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center text-[12px] font-bold text-navy-900"
                >
                  <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full text-gold-200">
                    <path
                      d="M20 2.5 34 10v20L20 37.5 6 30V10L20 2.5Z"
                      fill="currentColor"
                      fillOpacity="0.35"
                      stroke="#C6A15B"
                      strokeWidth="1"
                    />
                  </svg>
                  <span className="relative tabular-nums">{toArabicDigits(surah.id)}</span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[16px] font-bold text-navy-900">
                    سورة {surah.name}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                    <span>{surah.revelationPlace === "makkah" ? "مكية" : "مدنية"}</span>
                    <span aria-hidden className="h-1 w-1 rounded-full bg-line" />
                    <span>{toArabicDigits(surah.versesCount)} آية</span>
                  </span>
                </span>

                <ChevronIcon className="h-4 w-4 shrink-0 text-muted/60 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-gold-600" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
