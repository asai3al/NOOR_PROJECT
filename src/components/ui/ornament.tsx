import { cn } from "@/lib/utils";

export function StarOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={cn("h-24 w-24", className)}>
      <g fill="none" stroke="currentColor" strokeWidth="0.9">
        <path d="M60 6l15.9 36.6L120 60 75.9 77.4 60 114 44.1 77.4 0 60l44.1-17.4z" />
        <rect x="25" y="25" width="70" height="70" transform="rotate(45 60 60)" />
        <circle cx="60" cy="60" r="26" />
        <circle cx="60" cy="60" r="4" />
      </g>
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)} aria-hidden>
      <span className="gold-rule flex-1" />
      <StarOrnament className="h-5 w-5 text-gold-500" />
      <span className="gold-rule flex-1" />
    </div>
  );
}
