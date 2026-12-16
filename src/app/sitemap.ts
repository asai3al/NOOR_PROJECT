import type { MetadataRoute } from "next";
import { getReciters, getSurahs } from "@/lib/providers/quran";
import { SITE_URL } from "@/lib/config";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: Array<{
    path: string;
    changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
    priority: number;
  }> = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/quran", changeFrequency: "weekly", priority: 0.9 },
    { path: "/reciters", changeFrequency: "weekly", priority: 0.8 },
    { path: "/prayer-times", changeFrequency: "daily", priority: 0.9 },
    { path: "/calendar", changeFrequency: "daily", priority: 0.8 },
    { path: "/live", changeFrequency: "weekly", priority: 0.7 },
    { path: "/about", changeFrequency: "monthly", priority: 0.5 },
    { path: "/references", changeFrequency: "monthly", priority: 0.5 },
    { path: "/contribute", changeFrequency: "monthly", priority: 0.5 },
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticEntries.map((entry) => ({
    url: `${SITE_URL}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const [surahs, reciters] = await Promise.all([
    getSurahs().catch(() => []),
    getReciters().catch(() => []),
  ]);

  const surahRoutes: MetadataRoute.Sitemap = surahs.map((surah) => ({
    url: `${SITE_URL}/quran/surah/${surah.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const reciterRoutes: MetadataRoute.Sitemap = reciters.map((reciter) => ({
    url: `${SITE_URL}/quran/${reciter.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...surahRoutes, ...reciterRoutes];
}
