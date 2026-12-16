/**
 * فحص مصادر البيانات: يتحقق من كل واجهة برمجية وكل رابط مستخدم في المنصة.
 * التشغيل: npm run verify:sources
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name} — ${detail}`);
}

const YOUTUBE_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "accept-language": "ar,en;q=0.8",
  cookie: "SOCS=CAI; CONSENT=YES+1",
};

function extractAssignedJson(html, varName) {
  const pattern = new RegExp(`${varName}\\s*=\\s*\\{`, "g");
  let match;
  while ((match = pattern.exec(html))) {
    const start = html.indexOf("{", match.index);
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < html.length; i += 1) {
      const char = html[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
      } else if (char === '"') {
        inString = true;
      } else if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          try {
            return JSON.parse(html.slice(start, i + 1));
          } catch {
            break;
          }
        }
      }
    }
  }
  return null;
}

/**
 * يتحقق من أن نقطة تضمين القناة الرسمية تستجيب، وأن صفحة القناة الرسمية متاحة،
 * ويسجّل حالة البث الحالية للمعلومة (عدم وجود بث نشط ليس فشلاً في المصدر).
 */
async function checkYouTubeChannelStream(name, { channelId, handle, embedUrl }) {
  try {
    const embedRes = await fetch(embedUrl, { method: "HEAD" });
    const embedType = embedRes.headers.get("content-type") ?? "-";
    if (!embedRes.ok || !embedType.includes("text/html")) {
      return record(name, false, `تضمين HTTP ${embedRes.status} · ${embedType}`);
    }

    const channelRes = await fetch(
      `https://www.youtube.com/channel/${channelId}/live?hl=en`,
      { headers: YOUTUBE_HEADERS, redirect: "follow" },
    );
    if (!channelRes.ok) {
      return record(
        name,
        false,
        `تضمين HTTP ${embedRes.status} · صفحة القناة HTTP ${channelRes.status}`,
      );
    }

    const html = await channelRes.text();
    if (!html.includes(channelId)) {
      return record(name, false, `تضمين HTTP ${embedRes.status} · تعذّر تأكيد هوية القناة ${handle}`);
    }

    const player = extractAssignedJson(html, "ytInitialPlayerResponse");
    const isLive =
      player?.videoDetails?.isLive === true ||
      player?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails?.isLiveNow === true;

    let streamState = "لا يوجد بث مباشر نشط حالياً";
    if (isLive) {
      const videoId = player?.videoDetails?.videoId;
      streamState =
        player?.playabilityStatus?.playableInEmbed === false
          ? "البث مباشر لكن التضمين ممنوع من القناة"
          : `بث مباشر مؤكد الآن${videoId ? ` (${videoId})` : ""}`;
    }

    return record(
      name,
      true,
      `تضمين HTTP ${embedRes.status} · القناة ${handle} متاحة · ${streamState}`,
    );
  } catch (error) {
    return record(name, false, error.message);
  }
}

async function checkJson(name, url, validate) {
  try {
    const response = await fetch(url, { headers: { accept: "application/json" } });
    if (!response.ok) return record(name, false, `HTTP ${response.status}`);
    const json = await response.json();
    const detail = validate?.(json) ?? "ok";
    if (detail === false) return record(name, false, "استجابة غير متوقعة");
    return record(name, true, String(detail));
  } catch (error) {
    return record(name, false, error.message);
  }
}

async function checkHead(name, url, expectedType) {
  try {
    const response = await fetch(url, { method: "HEAD" });
    const type = response.headers.get("content-type") ?? "-";
    const ok = response.ok && (!expectedType || type.includes(expectedType));
    return record(name, ok, `HTTP ${response.status} · ${type}`);
  } catch (error) {
    return record(name, false, error.message);
  }
}

async function main() {
  console.log("فحص مصادر البيانات…\n");

  await checkJson("mp3quran · القراء", "https://mp3quran.net/api/v3/reciters?language=ar", (json) => {
    if (!Array.isArray(json.reciters) || json.reciters.length < 100) return false;
    const moshaf = json.reciters[0]?.moshaf?.[0];
    if (!moshaf?.server) return false;
    return `${json.reciters.length} قارئ · ${moshaf.name}`;
  });

  await checkJson("quran.com · السور", "https://api.quran.com/api/v4/chapters?language=ar", (json) =>
    json.chapters?.length === 114 ? "114 سورة" : false,
  );

  await checkJson(
    "quran.com · الرسم العثماني",
    "https://api.quran.com/api/v4/verses/by_key/2:255?language=ar&fields=text_uthmani",
    (json) => (json.verse?.text_uthmani?.length > 50 ? "نص سليم" : false),
  );

  await checkJson(
    "aladhan · مواقيت طرابلس",
    "https://api.aladhan.com/v1/timings/12-12-2026?latitude=32.8872&longitude=13.1913&method=3&timezonestring=Africa/Tripoli",
    (json) => (json.data?.timings?.Fajr ? `${json.data.timings.Fajr} — ${json.data.meta?.timezone}` : false),
  );

  const cities = JSON.parse(
    await readFile(path.join(process.cwd(), "src", "data", "libya-cities.json"), "utf8"),
  );
  record("ملف المدن الليبية", cities.cities.length >= 25, `${cities.cities.length} مدينة · ${cities.source}`);

  const verses = JSON.parse(
    await readFile(path.join(process.cwd(), "src", "data", "daily-verses.json"), "utf8"),
  );
  record("آيات اليوم المحفوظة", verses.verses.length >= 40, `${verses.verses.length} آية`);

  const pool = JSON.parse(
    await readFile(path.join(process.cwd(), "src", "data", "hadith", "daily-pool.json"), "utf8"),
  );
  record("بركة حديث اليوم", pool.entries.length >= 300, `${pool.entries.length} حديثاً`);

  const audioSample = pool.entries.length > 0 ? "https://server8.mp3quran.net/afs/001.mp3" : null;
  if (audioSample) await checkHead("ملف صوتي (الفاتحة)", audioSample, "audio");

  await checkYouTubeChannelStream("تضمين بث مكة — قناة القرآن الكريم", {
    channelId: "UCos52azQNBgW63_9uDJoPDA",
    handle: "@SaudiQuranTv",
    embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCos52azQNBgW63_9uDJoPDA",
  });
  await checkYouTubeChannelStream("تضمين بث المدينة — قناة السنة النبوية", {
    channelId: "UCROKYPep-UuODNwyipe6JMw",
    handle: "@SaudiSunnahTv",
    embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCROKYPep-UuODNwyipe6JMw",
  });

  const failed = results.filter((item) => !item.ok);
  console.log(`\nالنتيجة: ${results.length - failed.length}/${results.length} ناجح`);
  if (failed.length > 0) {
    console.error("فشل:", failed.map((item) => item.name).join(" · "));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
