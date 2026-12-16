"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_LINKS } from "@/lib/config";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-300",
        scrolled
          ? "border-line/80 bg-white/85 shadow-soft backdrop-blur-xl"
          : "border-transparent bg-white/70 backdrop-blur-md",
      )}
    >
      <div className="page-container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="نور — الصفحة الرئيسية" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="التنقل الرئيسي" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors duration-200",
                      active
                        ? "text-navy-900"
                        : "text-muted hover:bg-navy-900/[0.04] hover:text-navy-900",
                    )}
                  >
                    {link.label}
                    <span
                      className={cn(
                        "absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gold-500 transition-all duration-300",
                        active ? "opacity-100" : "scale-x-0 opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/prayer-times"
            className="hidden h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-[13px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-card sm:inline-flex"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" strokeLinecap="round" />
            </svg>
            مواقيت الصلاة
          </Link>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-white text-navy-900 transition-colors hover:border-gold-400 lg:hidden"
          >
            <span className="relative block h-3.5 w-5">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-[1.8px] rounded bg-current transition-transform duration-300",
                  open && "translate-y-[6px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 top-1/2 h-[1.8px] -translate-y-1/2 rounded bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-[1.8px] rounded bg-current transition-transform duration-300",
                  open && "-translate-y-[6px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        inert={!open}
        className={cn(
          "overflow-hidden border-t border-line/70 bg-white/95 backdrop-blur-xl transition-all duration-300 ease-out lg:hidden",
          open ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <nav aria-label="قائمة الهاتف" className="page-container py-4">
          <ul className="grid gap-1">
            {NAV_LINKS.map((link, index) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-3 text-[15px] font-medium transition-colors",
                      active
                        ? "bg-navy-900 text-white"
                        : "text-navy-900 hover:bg-navy-900/5",
                    )}
                    style={{ transitionDelay: `${index * 15}ms` }}
                  >
                    {link.label}
                    <svg
                      viewBox="0 0 24 24"
                      className={cn("h-4 w-4", active ? "text-gold-300" : "text-muted")}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M14 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/prayer-times"
            onClick={() => setOpen(false)}
            className="mt-3 flex h-11 items-center justify-center rounded-lg bg-gold-500 text-[14px] font-bold text-navy-950"
          >
            مواقيت الصلاة اليوم
          </Link>
        </nav>
      </div>
    </header>
  );
}
