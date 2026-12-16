import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  action,
  className,
  tone = "light",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center";
  action?: ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <span
            className={cn(
              "mb-3 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em]",
              tone === "dark" ? "text-gold-300" : "text-gold-800",
            )}
          >
            <span
              className={cn(
                "inline-block h-px w-6",
                tone === "dark" ? "bg-gold-300/60" : "bg-gold-500/60",
              )}
            />
            {eyebrow}
          </span>
        ) : null}
        <h2
          className={cn(
            "font-display text-2xl font-bold leading-snug sm:text-[32px]",
            tone === "dark" ? "text-white" : "text-navy-900",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-3 text-[15px] leading-relaxed",
              tone === "dark" ? "text-white/70" : "text-muted",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
