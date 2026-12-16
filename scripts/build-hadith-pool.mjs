/**
 * يبني بركة «حديث اليوم» من الكتب الستة:
 *  - النص العربي والترقيم وأسماء الكتب والأبواب: hadith-json (جمع من sunnah.com)
 *  - درجات الأحاديث: fawazahmed0/hadith-api
 *
 * قواعد البناء:
 *  1. لا يدخل البركة إلا حديث صحيح أو حسن بدرجة موثقة، أو من الصحيحين.
 *  2. الاختيار حتمي (تباعد منتظم) لا عشوائي، لتجنّب أي تحيّز في الانتقاء.
 *  3. أي حديث لا تُطابَق درجته يُستبعد، ولا يُفترض صحته.
 *
 * التشغيل: npm run data:hadith
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const BOOKS = [
  { id: "bukhari", name: "صحيح البخاري", target: 140, sahihByDefault: true },
  { id: "muslim", name: "صحيح مسلم", target: 140, sahihByDefault: true },
  { id: "abudawud", name: "سنن أبي داود", target: 40, sahihByDefault: false },
  { id: "tirmidhi", name: "جامع الترمذي", target: 40, sahihByDefault: false },
  { id: "nasai", name: "سنن النسائي", target: 40, sahihByDefault: false },
  { id: "ibnmajah", name: "سنن ابن ماجه", target: 40, sahihByDefault: false },
];

const BASE_AHMED = "https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/the_9_books";
const BASE_FAWAZ = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";

const SCHOLARS_AR = new Map([
  ["al-albani", "الألباني"],
  ["muhammad nasiruddin al-albani", "الألباني"],
  ["ahmad muhammad shakir", "أحمد محمد شاكر"],
  ["zubair ali zai", "زبير علي زئي"],
  ["salim al-hilali", "سالم الهلالي"],
  ["muhammad muhyi al-din al-hilali", "محمد محيي الدين الهلالي"],
  ["muhammad muhyi al-din abdul hamid", "محمد محيي الدين عبد الحميد"],
  ["shuaib al arnaut", "شعيب الأرنؤوط"],
  ["bashar awad maarouf", "بشار عواد معروف"],
  ["abu ghuddah", "أبو غدة"],
  ["muhammad fouad abd al-baqi", "محمد فؤاد عبد الباقي"],
  ["darussalam", "دار السلام"],
  ["al-hakim", "الحاكم"],
  ["ibn hibban", "ابن حبان"],
  ["ibn khuzaymah", "ابن خزيمة"],
  ["al-tirmidhi", "الترمذي"],
  ["abu isa al-tirmidhi", "الترمذي"],
]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url, attempts = 4) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: "application/json", "user-agent": "NurPlatform/1.0" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      await delay(600 * (attempt + 1));
    }
  }
  throw new Error(`تعذّر جلب ${url}: ${lastError?.message}`);
}

function normalizeArabic(input) {
  return String(input)
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\u0621-\u063A\u0641-\u064A0-9]/g, "")
    .slice(0, 90);
}

/** يحوّل صيغة الدرجة الأصلية إلى تصنيف عربي موحّد ومحدود. */
function canonicalGrade(grade) {
  const value = String(grade).toLowerCase().trim();
  if (!value || value === "-") return "غير محدد";

  if (/mawdu|fabricat/.test(value)) return "موضوع";
  if (/batil/.test(value)) return "باطل";
  if (/matruk/.test(value)) return "متروك";
  if (/munkar/.test(value)) return "منكر";
  if (/shadh/.test(value)) return "شاذ";
  if (/very daif/.test(value)) return "ضعيف جداً";
  if (/da.?if|weak/.test(value)) {
    return /isnaad|sanad/.test(value) ? "ضعيف الإسناد" : "ضعيف";
  }

  const isLighairihi = /lighairihi|li ghairih/.test(value);
  const hasSanad = /isnaad|sanad/.test(value);
  const isSahih = /\bsahih\b/.test(value);
  const isHasan = /\bhasan\b/.test(value);

  if (isSahih && isHasan) return "صحيح حسن";
  if (isSahih) {
    if (isLighairihi) return "صحيح لغيره";
    return hasSanad ? "صحيح الإسناد" : "صحيح";
  }
  if (isHasan) {
    if (isLighairihi) return "حسن لغيره";
    return hasSanad ? "حسن الإسناد" : "حسن";
  }

  if (/mursal/.test(value)) return "مرسل";
  if (/mauquf|muquf/.test(value)) return "موقوف";
  if (/maqtu/.test(value)) return "مقطوع";
  return "غير محدد";
}

function scholarToArabic(name) {
  const key = String(name).toLowerCase().trim();
  return SCHOLARS_AR.get(key) ?? name;
}

/** لا يُقبل الحديث إلا إذا كانت كل درجاته الموثقة صحيحة أو حسنة. */
const AUTHENTIC_GRADES = new Set([
  "صحيح",
  "حسن",
  "صحيح حسن",
  "حسن صحيح",
  "صحيح لغيره",
  "حسن لغيره",
  "صحيح الإسناد",
  "حسن الإسناد",
]);

function isAuthenticGrade(grade) {
  return AUTHENTIC_GRADES.has(grade);
}

function sampleEvenly(items, count) {
  if (items.length <= count) return items;
  const step = items.length / count;
  return Array.from({ length: count }, (_, index) => items[Math.floor(index * step)]);
}

async function main() {
  const pool = [];
  const booksMeta = [];
  let gradeCoverage = { matched: 0, total: 0 };

  for (const book of BOOKS) {
    console.log(`\n— ${book.name} ...`);
    const [primary, gradesSource] = await Promise.all([
      fetchJson(`${BASE_AHMED}/${book.id}.json`),
      fetchJson(`${BASE_FAWAZ}/ara-${book.id}.min.json`),
    ]);

    const gradeIndex = new Map();
    for (const item of gradesSource.hadiths ?? []) {
      if (!item.text || !item.grades?.length) continue;
      const key = normalizeArabic(item.text);
      if (!gradeIndex.has(key)) gradeIndex.set(key, item.grades);
    }

    const chapterNames = new Map(
      (primary.chapters ?? []).map((chapter) => [chapter.id, chapter.arabic?.trim() || ""]),
    );

    const seen = new Set();
    const eligible = [];

    for (const hadith of primary.hadiths ?? []) {
      const text = String(hadith.arabic ?? "").trim();
      if (text.length < 120 || text.length > 800) continue;
      if (text.includes("…")) continue;

      const key = normalizeArabic(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      const rawGrades = gradeIndex.get(key) ?? [];
      gradeCoverage.total += 1;
      if (rawGrades.length) gradeCoverage.matched += 1;

      const grades = rawGrades.map((grade) => ({
        scholar: scholarToArabic(grade.name),
        grade: canonicalGrade(grade.grade),
      }));

      const authentic =
        book.sahihByDefault ||
        (grades.length > 0 && grades.every((grade) => isAuthenticGrade(grade.grade)));
      if (!authentic) continue;

      const chapterName = chapterNames.get(hadith.chapterId) || primary.metadata?.arabic?.title || "";
      const number = Number(hadith.idInBook ?? hadith.id);

      eligible.push({
        id: `${book.id}-${number}`,
        bookId: book.id,
        bookName: book.name,
        chapterId: Number(hadith.chapterId ?? 0),
        chapterName,
        number,
        text,
        grades,
        authenticity:
          grades.length > 0
            ? `${grades[0].grade} — ${grades[0].scholar}`
            : book.sahihByDefault
              ? `صحيح — أخرجه ${book.name}`
              : "صحيح/حسن بحسب التخريج",
        referenceUrl: `https://sunnah.com/${book.id}:${number}`,
      });
    }

    const selected = sampleEvenly(eligible, book.target);
    console.log(`  متاح ${eligible.length} · اختير ${selected.length}`);
    pool.push(...selected);

    booksMeta.push({
      id: book.id,
      name: book.name,
      author: primary.metadata?.arabic?.author ?? "",
      chapterCount: chapterNames.size,
    });
  }

  pool.sort((a, b) => (a.id < b.id ? -1 : 1));

  if (pool.length < 300) {
    throw new Error(`عدد الأحاديث في البركة منخفض جداً: ${pool.length}`);
  }

  const poolPayload = {
    generatedAt: new Date().toISOString(),
    algorithm:
      "اختيار حتمي بتباعد منتظم من الأحاديث الصحيحة/الحسنة الموثقة في الكتب الستة، ويُعرض الحديث بحسب (عدد الأيام منذ 2024-01-01) بلا عشوائية.",
    total: pool.length,
    entries: pool,
  };

  const dataDir = path.join(process.cwd(), "src", "data", "hadith");
  await mkdir(dataDir, { recursive: true });
  await writeFile(
    path.join(dataDir, "daily-pool.json"),
    `${JSON.stringify(poolPayload, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    path.join(dataDir, "books.json"),
    `${JSON.stringify(booksMeta, null, 2)}\n`,
    "utf8",
  );

  console.log(`\nإجمالي الأحاديث في البركة: ${pool.length}`);
  console.log(
    `تغطية الدرجات من المصدر: ${gradeCoverage.matched}/${gradeCoverage.total} (${(
      (gradeCoverage.matched / Math.max(1, gradeCoverage.total)) * 100
    ).toFixed(1)}%)`,
  );
  console.log(`الناتج: src/data/hadith/daily-pool.json`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
