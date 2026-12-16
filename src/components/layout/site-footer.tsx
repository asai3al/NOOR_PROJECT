import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { NAV_LINKS, SITE } from "@/lib/config";
import { ChevronIcon } from "@/components/ui/icons";

const RESOURCE_LINKS = [
  { label: "المراجع والمصادر", href: "/references", note: "المحتوى والتقنية والتراخيص" },
  { label: "ساهم معنا", href: "/contribute", note: "انضم إلى فريق نور" },
  { label: "منهجية المحتوى", href: "/about", note: "كيف نختار ونوثّق" },
  { label: "الخصوصية", href: "/about#privacy", note: "بياناتك على جهازك" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-navy-900 text-white">
      <div className="pattern-nur pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
      <div className="relative page-container py-14">
        <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              {SITE.description}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              التوقيت المحلي المعتمد: ليبيا — Africa/Tripoli
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <nav aria-label="روابط الموقع">
              <h2 className="mb-4 font-display text-sm font-bold text-white">أقسام المنصة</h2>
              <ul className="space-y-2 text-[13px]">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex text-white/65 transition-colors hover:text-gold-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="mb-4 font-display text-sm font-bold text-white">المراجع والمساهمة</h2>
              <ul className="space-y-1">
                {RESOURCE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group block rounded-lg px-2.5 py-2 transition-colors hover:bg-white/[0.06]"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-white/80 transition-colors group-hover:text-gold-200">
                          {item.label}
                        </span>
                        <ChevronIcon className="h-3 w-3 shrink-0 text-gold-300/0 transition-all group-hover:-translate-x-0.5 group-hover:text-gold-300" />
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-white/60">{item.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/references"
                className="mt-3 inline-flex items-center gap-1.5 px-2.5 text-[11px] font-semibold text-gold-300 transition-colors hover:text-gold-200"
              >
                كل المصادر في مكان واحد
                <ChevronIcon className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} منصة نور — جميع الحقوق محفوظة.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>لا تُعرض أي أحاديث أو مواقيت غير موثقة.</span>
            <Link href="/references" className="transition-colors hover:text-gold-300">
              المراجع والتراخيص
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
