/**
 * يجلب نصوص الآيات المختارة لبطاقة «آية اليوم» من quran.com
 * ويحفظها محلياً حتى لا تعتمد البطاقة على الشبكة وقت التشغيل.
 *
 * التشغيل: npm run data:verses
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const VERSE_KEYS = [
  "2:255", "2:286", "3:139", "3:159", "3:200", "4:103", "6:17", "7:56",
  "8:46", "9:40", "10:62", "11:88", "12:87", "13:28", "14:7", "16:97",
  "17:80", "18:10", "20:114", "21:87", "23:118", "24:35", "25:74", "27:62",
  "29:69", "30:21", "33:41", "35:29", "39:53", "40:60", "41:30", "42:19",
  "48:4", "49:13", "55:13", "57:4", "59:22", "65:2", "65:3", "66:8",
  "67:2", "68:4", "73:8", "87:14", "91:9", "93:5", "94:5", "94:6",
  "96:1", "103:3", "112:1", "113:1", "114:1",
];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchVerse(key) {
  const url = `https://api.quran.com/api/v4/verses/by_key/${key}?language=ar&fields=text_uthmani`;
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${key}`);
  const json = await response.json();
  const verse = json.verse;
  if (!verse?.text_uthmani) throw new Error(`نص فارغ للآية ${key}`);
  return {
    key,
    surahId: Number(verse.verse_key.split(":")[0]),
    ayahNumber: Number(verse.verse_number),
    text: verse.text_uthmani.trim(),
  };
}

async function fetchChapters() {
  const response = await fetch("https://api.quran.com/api/v4/chapters?language=ar", {
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for chapters`);
  const json = await response.json();
  const map = new Map();
  for (const chapter of json.chapters) {
    map.set(chapter.id, chapter.name_arabic);
  }
  return map;
}

async function main() {
  const chapters = await fetchChapters();
  const verses = [];

  for (const key of VERSE_KEYS) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        verses.push(await fetchVerse(key));
        lastError = undefined;
        break;
      } catch (error) {
        lastError = error;
        await delay(400 * (attempt + 1));
      }
    }
    if (lastError) throw new Error(`تعذّر جلب ${key}: ${lastError.message}`);
    await delay(120);
  }

  if (verses.length !== VERSE_KEYS.length) {
    throw new Error(`عدد الآيات ${verses.length} لا يطابق ${VERSE_KEYS.length}`);
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    source: "quran.com API v4 — الرسم العثماني (text_uthmani)",
    surahs: Object.fromEntries(chapters),
    verses,
  };

  const target = path.join(process.cwd(), "src", "data", "daily-verses.json");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`تم حفظ ${verses.length} آية في ${target}`);
  console.log("مثال:", verses[0].key, chapters.get(verses[0].surahId), verses[0].text.slice(0, 60));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
