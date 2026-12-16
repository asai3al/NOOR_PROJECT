import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ErrorState({
  title = "تعذّر تحميل البيانات",
  description = "حدث خطأ أثناء الاتصال بالمصدر. تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.",
  action,
  className,
  compact = false,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900",
        compact ? "p-4" : "p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M12 8v5" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
          <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20.2h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinejoin="round" />
        </svg>
        <div className="flex-1">
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-amber-800/90">{description}</p>
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/60 p-8 text-center">
      <p className="font-display text-lg font-bold text-navy-900">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
