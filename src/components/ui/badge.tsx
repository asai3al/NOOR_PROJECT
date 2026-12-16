import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "gold" | "navy" | "success" | "warn" | "neutral" | "outline" | "onDark";

const tones: Record<Tone, string> = {
  gold: "bg-gold-100 text-gold-800 ring-1 ring-gold-300/60",
  navy: "bg-navy-900 text-white",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  warn: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  neutral: "bg-navy-900/5 text-navy-800",
  outline: "border border-line bg-white text-muted",
  onDark: "border border-white/15 bg-white/10 text-gold-200",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
