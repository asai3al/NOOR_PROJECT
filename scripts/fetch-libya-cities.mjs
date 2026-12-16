/**
 * يجلب إحداثيات المدن الليبية من OpenStreetMap (Nominatim) مرة واحدة
 * ويحفظها في src/data/libya-cities.json.
 *
 * المصدر: OpenStreetMap contributors — رخصة ODbL 1.0
 * التشغيل: npm run data:cities
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const CITIES = [
  { id: "tripoli", name: "طرابلس", query: "Tripoli, Libya" },
  { id: "benghazi", name: "بنغازي", query: "Benghazi, Libya" },
  { id: "misrata", name: "مصراتة", query: "Misrata, Libya" },
  { id: "zawiya", name: "الزاوية", query: "Zawiya, Libya" },
  { id: "zliten", name: "زليتن", query: "Zliten, Libya" },
  { id: "khoms", name: "الخمس", query: "Khoms, Libya" },
  { id: "sabratha", name: "صبراتة", query: "Sabratha, Libya" },
  { id: "ajaylat", name: "العجيلات", query: "Ajaylat, Libya" },
  { id: "zuwara", name: "زوارة", query: "Zuwara, Libya" },
  { id: "gharyan", name: "غريان", query: "Gharyan, Libya" },
  { id: "tarhuna", name: "ترهونة", query: "Tarhuna, Libya" },
  { id: "bani-walid", name: "بني وليد", query: "Bani Walid, Libya" },
  { id: "msallata", name: "مسلاتة", query: "Msallata, Libya" },
  { id: "yafran", name: "يفرن", query: "Yafran, Libya" },
  { id: "mizda", name: "مزدة", query: "Mizda, Libya" },
  { id: "bayda", name: "البيضاء", query: "Bayda, Libya" },
  { id: "marj", name: "المرج", query: "Marj, Libya" },
  { id: "shahat", name: "شحات", query: "Shahhat, Libya" },
  { id: "derna", name: "درنة", query: "Derna, Libya" },
  { id: "tobruk", name: "طبرق", query: "Tobruk, Libya" },
  { id: "qubba", name: "القبة", query: "Al Qubbah, Libya" },
  { id: "ajdabiya", name: "أجدابيا", query: "Ajdabiya, Libya" },
  { id: "brega", name: "البريقة", query: "Brega, Libya" },
  { id: "jalu", name: "جالو", query: "Jalu, Libya" },
  { id: "kufra", name: "الكفرة", query: "Al Jawf, Libya" },
  { id: "sirte", name: "سرت", query: "Sirte, Libya" },
  { id: "hun", name: "هون", query: "Hun, Libya" },
  { id: "waddan", name: "ودان", query: "Waddan, Libya" },
  { id: "sabha", name: "سبها", query: "Sabha, Libya" },
  { id: "brak", name: "براك الشاطئ", query: "Brak, Libya" },
  { id: "murzuq", name: "مرزق", query: "Murzuq, Libya" },
  { id: "ubari", name: "أوباري", query: "Ubari, Libya" },
  { id: "ghat", name: "غات", query: "Ghat, Libya" },
  { id: "ghadames", name: "غدامس", query: "Ghadames, Libya" },
  { id: "nalut", name: "نالوت", query: "Nalut, Libya" },
];

const UA = "NurPlatform/1.0 (offline data generation; contact: local project)";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function lookup(city) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", city.query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "ly");
  url.searchParams.set("accept-language", "ar");

  const response = await fetch(url, { headers: { "user-agent": UA } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) return null;

  const lat = Number(results[0].lat);
  const lon = Number(results[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < 19 || lat > 34 || lon < 8 || lon > 26) return null;

  return { latitude: Number(lat.toFixed(4)), longitude: Number(lon.toFixed(4)) };
}

async function main() {
  const cities = [];
  const failures = [];

  for (const city of CITIES) {
    try {
      const coords = await lookup(city);
      if (!coords) {
        failures.push(`${city.name} (${city.query})`);
      } else {
        cities.push({ id: city.id, name: city.name, ...coords });
        console.log(`✓ ${city.name} → ${coords.latitude}, ${coords.longitude}`);
      }
    } catch (error) {
      failures.push(`${city.name}: ${error.message}`);
    }
    await delay(1100);
  }

  if (cities.length < 25) {
    console.error(`\nفشل عدد كبير من المدن (${cities.length} فقط). راجع:`, failures);
    process.exit(1);
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    source: "OpenStreetMap / Nominatim",
    attribution:
      "بيانات المواقع © مساهمو OpenStreetMap، متاحة تحت رخصة ODbL 1.0 — www.openstreetmap.org/copyright",
    cities,
  };

  const target = path.join(process.cwd(), "src", "data", "libya-cities.json");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`\nتم حفظ ${cities.length} مدينة في ${target}`);
  if (failures.length) console.warn("مدن لم تُضف:", failures);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
