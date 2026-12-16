"use client";

import { useEffect, useState } from "react";
import type { Ayah, Surah } from "@/lib/types";
import { cn, toArabicDigits } from "@/lib/utils";
import { CheckIcon, CopyIcon, GearIcon } from "@/components/ui/icons";

const STORAGE_KEY = "nur.reader.v1";
const SIZES = [
  { id: "s", label: "صغير", className: "text-[24px] sm:text-[27px] leading-[2.3]" },
  { id: "m", label: "متوسط", className: "text-[27px] sm:text-[31px] leading-[2.25]" },
  { id: "l", label: "كبير", className: "text-[33px] sm:text-[37px] leading-[2.15]" },
] as const;

type SizeId = (typeof SIZES)[number]["id"];

export function SurahReader({ surah, ayahs }: { surah: Surah; ayahs: Ayah[] }) {
  const [size, setSize] = useState<SizeId>("m");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { size?: SizeId };
        if (saved.size && SIZES.some((item) => item.id === saved.size)) setSize(saved.size);
      }
    } catch {
      /* تجاهل */
    }
  }, []);

  const changeSize = (value: SizeId) => {
    setSize(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ size: value }));
    } catch {
      /* تجاهل */
    }
  };

  const copy = async () => {
    const text = ayahs.map((ayah) => `${ayah.text} ﴿${ayah.number}﴾`).join(" ");
    try {
      await navigator.clipboard.writeText(`سورة ${surah.name}\n\n${text}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const activeSize = SIZES.find((item) => item.id === size) ?? SIZES[1];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/60 px-4 py-3">
        <div className="flex items-center gap-1 rounded-lg border border-line bg-white p-0.5">
          <span className="px-2 text-muted" aria-hidden>
            <GearIcon className="h-3.5 w-3.5" />
          </span>
          {SIZES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => changeSize(item.id)}
              aria-pressed={size === item.id}
              className={cn(
                "h-8 rounded-md px-2.5 text-[11px] font-medium transition-colors",
                size === item.id ? "bg-navy-900 text-white" : "text-muted hover:text-navy-900",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[10.5px] text-muted sm:inline">
            {toArabicDigits(ayahs.length)} آية — الرسم العثماني
          </span>
          <button
            type="button"
            onClick={copy}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors",
              copied
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-line bg-white text-navy-900 hover:border-gold-400",
            )}
          >
            {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
            {copied ? "تم النسخ" : "نسخ السورة"}
          </button>
        </div>
      </div>

      <div className="relative">
        <div className="pattern-dots pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden />
        <div className="relative px-5 py-8 sm:px-8 sm:py-10">
          <p
            className={cn(
              "text-center font-quran text-navy-900 [text-align:justify] [text-align-last:center]",
              activeSize.className,
            )}
          >
            {ayahs.map((ayah) => (
              <span key={ayah.number} className="transition-colors hover:text-gold-700">
                {ayah.text}{" "}
                <span
                  className="mx-0.5 inline-flex select-none items-center justify-center text-gold-600"
                  aria-label={`الآية ${ayah.number}`}
                >
                  <span className="relative inline-flex h-[0.98em] min-w-[0.98em] items-center justify-center px-[0.08em]">
                    <svg
                      viewBox="0 0 32 32"
                      className="absolute inset-0 h-full w-full text-gold-300"
                      aria-hidden
                    >
                      <path
                        d="M16 1.5 27 7v18L16 30.5 5 25V7L16 1.5Z"
                        fill="currentColor"
                        fillOpacity="0.25"
                        stroke="#C6A15B"
                        strokeWidth="0.8"
                      />
                    </svg>
                    <span className="relative font-sans text-[0.42em] font-semibold leading-none tabular-nums">
                      {toArabicDigits(ayah.number)}
                    </span>
                  </span>
                </span>{" "}
              </span>
            ))}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-cream/50 px-4 py-2.5 text-[10.5px] text-muted">
        <span>المصدر: quran.com — نص عثماني.</span>
        <span>صفحات المصحف: {toArabicDigits(surah.pageStart)}–{toArabicDigits(surah.pageEnd)}</span>
      </div>
    </div>
  );
}
