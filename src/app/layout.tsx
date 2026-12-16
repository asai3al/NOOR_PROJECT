import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic, Tajawal } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AudioProvider } from "@/components/player/audio-provider";
import { MiniPlayer } from "@/components/player/mini-player";
import { SITE, SITE_URL } from "@/lib/config";
import "./globals.css";

const ibm = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-naskh",
  display: "swap",
});

const decotype = localFont({
  src: "./fonts/decotype-naskh-extensions.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-decotype",
  display: "swap",
  adjustFontFallback: false,
  preload: true,
});

const panorama = localFont({
  src: "./fonts/nt-panorama-naskh.otf",
  weight: "400",
  style: "normal",
  variable: "--font-panorama",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

const ruqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-ruqaa",
  display: "swap",
});

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "القرآن الكريم",
    "الاستماع للقرآن",
    "القراء والروايات",
    "حديث اليوم",
    "التقويم الهجري",
    "مواقيت الصلاة",
    "ليبيا",
    "بث الحرمين",
    "مكة المكرمة",
    "المدينة المنورة",
  ],
  authors: [{ name: "منصة نور" }],
  creator: "منصة نور",
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#102A43",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibm.variable} ${tajawal.variable} ${naskh.variable} ${decotype.variable} ${panorama.variable} ${ruqaa.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:inset-x-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-center focus:text-sm focus:text-white"
        >
          تخطَّ إلى المحتوى الرئيسي
        </a>

        <AudioProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <MiniPlayer />
        </AudioProvider>
      </body>
    </html>
  );
}
