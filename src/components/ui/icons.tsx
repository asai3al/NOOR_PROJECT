import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function PlayIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 5.4c0-.8.9-1.3 1.6-.9l9 6.6c.6.4.6 1.4 0 1.8l-9 6.6c-.7.4-1.6-.1-1.6-.9V5.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="7" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.6" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** قبلي: يشير إلى اليمين */
export function SkipBackIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 12 18 6.4v11.2L9 12Z" fill="currentColor" stroke="none" />
      <path d="M6.2 6v12" />
    </svg>
  );
}

/** تالٍ: يشير إلى اليسار */
export function SkipForwardIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M15 12 6 6.4v11.2L15 12Z" fill="currentColor" stroke="none" />
      <path d="M17.8 6v12" />
    </svg>
  );
}

export function VolumeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 10v4h3l4 3.4V6.6L7 10H4Z" fill="currentColor" stroke="none" />
      <path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4" />
    </svg>
  );
}

export function MuteIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 10v4h3l4 3.4V6.6L7 10H4Z" fill="currentColor" stroke="none" />
      <path d="m16 10 4 4M20 10l-4 4" />
    </svg>
  );
}

export function QueueIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h11M4 12h11M4 17h7" />
      <path d="M17.5 13.5v6M17.5 19.5c2.4 0 3.5-1 3.5-2.6" />
      <circle cx="17.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function HeartIcon({ filled, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base} {...props} fill={filled ? "currentColor" : "none"}>
      <path d="M12 20s-7.2-4.4-7.2-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.2 3c0 5-7.2 9.4-7.2 9.4Z" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="17" cy="6" r="2.6" />
      <circle cx="7" cy="12" r="2.6" />
      <circle cx="17" cy="18" r="2.6" />
      <path d="m9.4 10.8 5.2-3.2M9.4 13.2l5.2 3.2" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s6.5-5.6 6.5-10.4a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.4" r="2.4" />
    </svg>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m14 6-6 6 6 6" />
    </svg>
  );
}

export function ExternalIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 16 16 8M10 8h6v6" />
      <path d="M18 15v3.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H9" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15L18 15.5Z" />
      <path d="M10 18a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2Z" />
    </svg>
  );
}

export function MenuBookIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v18h4.5A2.5 2.5 0 0 0 20 18.5v-13Z" />
    </svg>
  );
}

export function MosqueIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.2c2.6 2.2 4 4.4 4 6.6H8c0-2.2 1.4-4.4 4-6.6Z" />
      <path d="M4 21v-6.2c0-1.3 1-2.3 2.3-2.3h1.2c1.3 0 2.3 1 2.3 2.3V21M14.2 21v-6.2c0-1.3 1-2.3 2.3-2.3h1.2c1.3 0 2.3 1 2.3 2.3V21M2.5 21h19" />
      <path d="M10 21v-3.2a2 2 0 0 1 4 0V21" />
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 14.4a7.6 7.6 0 0 0 0-4.8l1.5-1.2-1.7-3-1.9.7a7.6 7.6 0 0 0-4.2-2.4L12.8 1.7h-3.6l-.3 2a7.6 7.6 0 0 0-4.2 2.4l-1.9-.7-1.7 3 1.5 1.2a7.6 7.6 0 0 0 0 4.8l-1.5 1.2 1.7 3 1.9-.7a7.6 7.6 0 0 0 4.2 2.4l.3 2h3.6l.3-2a7.6 7.6 0 0 0 4.2-2.4l1.9.7 1.7-3-1.5-1.2Z" />
    </svg>
  );
}

/** نجمة رباعية للزخرفة والهوية */
export function SparkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 1.8c.8 5.5 4.7 9.4 10.2 10.2-5.5.8-9.4 4.7-10.2 10.2-.8-5.5-4.7-9.4-10.2-10.2C7.3 11.2 11.2 7.3 12 1.8Z" />
    </svg>
  );
}

export function CodeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 4.5 10.5 19.5" />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.6v.4" />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m12 3 8.5 4.7L12 12.4 3.5 7.7 12 3Z" />
      <path d="m4 12 8 4.4 8-4.4M4 16.2l8 4.4 8-4.4" />
    </svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 11a8 8 0 0 0-14.2-4.4L4 8.5" />
      <path d="M4 4v4.5h4.5" />
      <path d="M4 13a8 8 0 0 0 14.2 4.4L20 15.5" />
      <path d="M20 20v-4.5h-4.5" />
    </svg>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="6" y="6" width="12" height="12" rx="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
