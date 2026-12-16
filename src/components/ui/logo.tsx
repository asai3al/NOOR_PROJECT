import { cn } from "@/lib/utils";
import { SparkIcon } from "./icons";

/**
 * شعار «نور»: محراب مختزل بقوس مدبّب وقاعدة مستقيمة،
 * داخله قنديل معلّق — إشارة مباشرة إلى النور والهداية.
 */
export function LogoMark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("h-11 w-11", className)}
      aria-hidden
      focusable="false"
    >
      <rect
        width="64"
        height="64"
        rx="17"
        className={tone === "dark" ? "text-white/[0.07]" : "text-navy-900"}
        fill="currentColor"
      />
      <rect
        x="2.6"
        y="2.6"
        width="58.8"
        height="58.8"
        rx="14.6"
        fill="none"
        stroke="#C6A15B"
        strokeOpacity="0.42"
        strokeWidth="1.1"
      />
      <path
        d="M19.5 50.5V31.8C19.5 22.6 24.8 15.2 32 11.6c7.2 3.6 12.5 11 12.5 20.2v18.7"
        fill="none"
        stroke="#C6A15B"
        strokeWidth="2.15"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M25.6 50.5V33.6c0-5.6 2.7-9.9 6.4-12.1 3.7 2.2 6.4 6.5 6.4 12.1v16.9"
        fill="#C6A15B"
        fillOpacity="0.15"
        stroke="#E4CC91"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path d="M32 22.5v7.2" stroke="#E4CC91" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M32 30.7l3.6 5-3.6 5-3.6-5z" fill="#E4CC91" />
      <circle cx="32" cy="35.7" r="1.35" fill="#102A43" />
      <path
        d="M14.5 50.5h35"
        stroke="#C6A15B"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * توقيع «نور» البصري: خط رقعة للاسم مع نجمة ذهبية صغيرة،
 * وشعار محرابي مختزل. النص المرافق يبقى بخط الواجهة.
 */
export function Logo({
  className,
  tone = "light",
  compact = false,
}: {
  className?: string;
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  const dark = tone === "dark";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark
        tone={tone}
        className={cn("shrink-0", compact ? "h-9 w-9" : "h-10 w-10")}
      />
      <span className="flex flex-col justify-center">
        <span className="flex items-start gap-1">
          <span
            className={cn(
              "font-brand font-bold leading-none",
              compact ? "text-[27px]" : "text-[31px]",
              dark ? "text-white" : "text-navy-900",
            )}
          >
            نور
          </span>
          <SparkIcon
            className={cn(
              "mt-1 h-2 w-2 text-gold-500",
              dark && "text-gold-300",
            )}
          />
        </span>
        <span
          className={cn(
            "mt-1 text-[9px] font-medium leading-none tracking-[0.12em]",
            dark ? "text-white/55" : "text-muted",
          )}
        >
          رفيقك في العبادة
        </span>
      </span>
    </span>
  );
}
