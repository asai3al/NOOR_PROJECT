import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "soft" | "onDark";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-navy-900 text-white shadow-soft hover:bg-navy-800 hover:-translate-y-0.5 hover:shadow-card active:translate-y-0",
  gold: "bg-gold-500 text-navy-950 shadow-soft hover:bg-gold-400 hover:-translate-y-0.5 hover:shadow-card active:translate-y-0",
  outline:
    "border border-line bg-white text-navy-900 hover:border-gold-400 hover:bg-gold-100/40 hover:-translate-y-0.5",
  ghost: "text-navy-900 hover:bg-navy-900/5",
  soft: "bg-navy-900/5 text-navy-900 hover:bg-navy-900/10",
  onDark:
    "border border-white/20 bg-white/5 text-white hover:border-gold-300 hover:bg-white/10 hover:-translate-y-0.5",
};

const sizes: Record<Size, string> = {
  sm: "h-9 rounded-md px-3.5 text-[13px]",
  md: "h-11 rounded-lg px-5 text-sm",
  lg: "h-12 rounded-lg px-6 text-[15px]",
  icon: "h-10 w-10 rounded-md",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
