import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildVideoEmbedUrl,
  getLiveStream,
  type LiveStreamConfig,
} from "@/lib/live-streams";
import {
  extractAssignedJson,
  getLiveStatuses,
  resetLiveStatusCache,
  resolveStreamStatus,
} from "@/lib/providers/youtube-live";

const VIDEO_ID = "IsJTAdC3-Jw";
const MAKKAH_CHANNEL = "UCos52azQNBgW63_9uDJoPDA";
const OTHER_CHANNEL = "UCROKYPep-UuODNwyipe6JMw";
const FIXED_NOW = () => Date.parse("2026-12-15T12:00:00.000Z");
const CHECKED_AT = "2026-12-15T12:00:00.000Z";

const makkah = getLiveStream("makkah");
const madinah = getLiveStream("madinah");

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function htmlResponse(html: string, status = 200): Response {
  return new Response(html, { status, headers: { "content-type": "text/html" } });
}

function playerPage(player: Record<string, unknown>): string {
  return `<!doctype html><html><head><title>YouTube</title></head><body><script>var ytInitialPlayerResponse = ${JSON.stringify(
    player,
  )};var ytInitialData = {"ok":true};</script></body></html>`;
}

const LIVE_PLAYER = {
  playabilityStatus: { status: "OK", playableInEmbed: true },
  videoDetails: {
    videoId: VIDEO_ID,
    title: "بث مباشر || قناة القرآن الكريم Makkah Live",
    channelId: MAKKAH_CHANNEL,
    isLive: true,
    isLiveContent: true,
  },
};

const SEARCH_LIVE = {
  items: [{ id: { videoId: VIDEO_ID }, snippet: { channelId: MAKKAH_CHANNEL, title: "live" } }],
};

const VIDEO_LIVE = {
  items: [
    {
      id: VIDEO_ID,
      snippet: {
        title: "بث مباشر || قناة القرآن الكريم Makkah Live",
        channelId: MAKKAH_CHANNEL,
        liveBroadcastContent: "live",
        thumbnails: {
          maxres: { url: `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg` },
          high: { url: `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg` },
        },
      },
      status: { embeddable: true, privacyStatus: "public" },
      liveStreamingDetails: { actualStartTime: "2026-12-15T00:00:00Z" },
    },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetLiveStatusCache();
});

describe("استخراج JSON من صفحات يوتيوب", () => {
  it("يستخرج الكائن المتداخل ويتجاهل النصوص المشابهة", () => {
    const html = `<script>var note = "ytInitialPlayerResponse = {fake}"; var ytInitialPlayerResponse = {"a":{"b":"}"},"c":[1,2,{"d":"\\"x\\""}]}; var next = 1;</script>`;
    expect(extractAssignedJson(html, "ytInitialPlayerResponse")).toEqual({
      a: { b: "}" },
      c: [1, 2, { d: '"x"' }],
    });
  });

  it("يعيد null عند غياب المتغير", () => {
    expect(extractAssignedJson("<html></html>", "ytInitialPlayerResponse")).toBeNull();
  });
});

describe("التحقق عبر YouTube Data API", () => {
  it("يعيد حالة مباشر مع رابط embed آمن عند تأكيد البث وقابلية التضمين", async () => {
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      return url.includes("/youtube/v3/search") ? jsonResponse(SEARCH_LIVE) : jsonResponse(VIDEO_LIVE);
    }) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, {
      apiKey: "TEST_KEY",
      fetchImpl,
      now: FIXED_NOW,
    });

    expect(status).toMatchObject({
      id: "makkah",
      state: "live",
      isLive: true,
      videoId: VIDEO_ID,
      embedUrl: buildVideoEmbedUrl(VIDEO_ID),
      watchUrl: `https://www.youtube.com/watch?v=${VIDEO_ID}`,
      title: "بث مباشر || قناة القرآن الكريم Makkah Live",
      thumbnailUrl: `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`,
      checkedAt: CHECKED_AT,
      verifiedBy: "data-api",
    });

    expect(calls).toHaveLength(2);
    const searchUrl = new URL(calls[0]);
    expect(searchUrl.hostname).toBe("www.googleapis.com");
    expect(searchUrl.searchParams.get("channelId")).toBe(MAKKAH_CHANNEL);
    expect(searchUrl.searchParams.get("eventType")).toBe("live");
    expect(searchUrl.searchParams.get("key")).toBe("TEST_KEY");
    expect(new URL(calls[1]).searchParams.get("id")).toBe(VIDEO_ID);
    expect(status.embedUrl).not.toContain("autoplay=1");
  });

  it("يعيد حالة restricted عندما يمنع المصدر التضمين", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/youtube/v3/search")) return jsonResponse(SEARCH_LIVE);
      return jsonResponse({
        items: [{ ...VIDEO_LIVE.items[0], status: { embeddable: false, privacyStatus: "public" } }],
      });
    }) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: "TEST_KEY", fetchImpl, now: FIXED_NOW });

    expect(status.state).toBe("restricted");
    expect(status.isLive).toBe(false);
    expect(status.embedUrl).toBeNull();
    expect(status.watchUrl).toBe(`https://www.youtube.com/watch?v=${VIDEO_ID}`);
  });

  it("يعيد حالة offline عند عدم وجود بث نشط", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ items: [] })) as unknown as typeof fetch;

    const status = await resolveStreamStatus(madinah, {
      apiKey: "TEST_KEY",
      fetchImpl,
      now: FIXED_NOW,
    });

    expect(status).toMatchObject({
      id: "madinah",
      state: "offline",
      isLive: false,
      videoId: null,
      embedUrl: null,
      thumbnailUrl: null,
      watchUrl: madinah.youtubeUrl,
      verifiedBy: "data-api",
    });
  });

  it("يعيد حالة offline إذا كان الفيديو لقناة أخرى أو غير مباشر", async () => {
    const wrongChannel = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/youtube/v3/search")) return jsonResponse(SEARCH_LIVE);
      return jsonResponse({
        items: [{ ...VIDEO_LIVE.items[0], snippet: { ...VIDEO_LIVE.items[0].snippet, channelId: OTHER_CHANNEL } }],
      });
    }) as unknown as typeof fetch;

    const first = await resolveStreamStatus(makkah, {
      apiKey: "TEST_KEY",
      fetchImpl: wrongChannel,
      now: FIXED_NOW,
    });
    expect(first.state).toBe("offline");

    const notLive = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/youtube/v3/search")) return jsonResponse(SEARCH_LIVE);
      return jsonResponse({
        items: [
          {
            ...VIDEO_LIVE.items[0],
            snippet: { ...VIDEO_LIVE.items[0].snippet, liveBroadcastContent: "none" },
          },
        ],
      });
    }) as unknown as typeof fetch;

    const second = await resolveStreamStatus(makkah, {
      apiKey: "TEST_KEY",
      fetchImpl: notLive,
      now: FIXED_NOW,
    });
    expect(second.state).toBe("offline");
  });

  it("يتجاهل صور المصغّرات من نطاق غير موثوق ويعيد رابط i.ytimg", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/youtube/v3/search")) return jsonResponse(SEARCH_LIVE);
      return jsonResponse({
        items: [
          {
            ...VIDEO_LIVE.items[0],
            snippet: {
              ...VIDEO_LIVE.items[0].snippet,
              thumbnails: { high: { url: "https://evil.example/thumb.jpg" } },
            },
          },
        ],
      });
    }) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: "TEST_KEY", fetchImpl, now: FIXED_NOW });
    expect(status.thumbnailUrl).toBe(`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`);
  });

  it("يعود إلى فحص صفحة القناة الرسمية عند فشل Data API", async () => {
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("googleapis.com")) return jsonResponse({ error: "quota" }, 403);
      return htmlResponse(playerPage(LIVE_PLAYER));
    }) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: "TEST_KEY", fetchImpl, now: FIXED_NOW });

    expect(status.state).toBe("live");
    expect(status.verifiedBy).toBe("channel-page");
    expect(status.embedUrl).toBe(buildVideoEmbedUrl(VIDEO_ID));
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain(`https://www.youtube.com/channel/${MAKKAH_CHANNEL}/live`);
  });
});

describe("التحقق عبر صفحة القناة الرسمية (بدون مفتاح)", () => {
  it("يعيد حالة مباشر عند وجود مشغّل مؤكد للقناة نفسها", async () => {
    const fetchImpl = vi.fn(async () => htmlResponse(playerPage(LIVE_PLAYER))) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl, now: FIXED_NOW });

    expect(status).toMatchObject({
      state: "live",
      isLive: true,
      videoId: VIDEO_ID,
      embedUrl: buildVideoEmbedUrl(VIDEO_ID),
      watchUrl: `https://www.youtube.com/watch?v=${VIDEO_ID}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`,
      checkedAt: CHECKED_AT,
      verifiedBy: "channel-page",
    });
  });

  it("يعيد حالة restricted إذا كان playableInEmbed يساوي false", async () => {
    const restrictedPlayer = {
      ...LIVE_PLAYER,
      playabilityStatus: { status: "OK", playableInEmbed: false },
    };
    const fetchImpl = vi.fn(async () =>
      htmlResponse(playerPage(restrictedPlayer)),
    ) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl, now: FIXED_NOW });

    expect(status.state).toBe("restricted");
    expect(status.isLive).toBe(false);
    expect(status.embedUrl).toBeNull();
  });

  it("يعيد حالة offline عند عدم وجود بث نشط في صفحة القناة", async () => {
    const html =
      '<html><head><title>قناة السنة النبوية</title></head><body><script>var ytInitialData = {"metadata":{"channelMetadataRenderer":{"title":"قناة السنة النبوية"}}};</script></body></html>';
    const fetchImpl = vi.fn(async () => htmlResponse(html)) as unknown as typeof fetch;

    const status = await resolveStreamStatus(madinah, { apiKey: null, fetchImpl, now: FIXED_NOW });

    expect(status).toMatchObject({
      id: "madinah",
      state: "offline",
      isLive: false,
      videoId: null,
      embedUrl: null,
      watchUrl: madinah.youtubeUrl,
      verifiedBy: "channel-page",
    });
  });

  it("يعيد حالة offline إذا كان المشغّل لفيديو غير مباشر أو UNPLAYABLE", async () => {
    const offlinePlayer = {
      playabilityStatus: { status: "UNPLAYABLE", reason: "This live stream recording is not available." },
      videoDetails: {
        videoId: VIDEO_ID,
        channelId: MAKKAH_CHANNEL,
        isLive: false,
        isLiveContent: true,
      },
    };
    const fetchImpl = vi.fn(async () =>
      htmlResponse(playerPage(offlinePlayer)),
    ) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl, now: FIXED_NOW });
    expect(status.state).toBe("offline");
    expect(status.isLive).toBe(false);
  });

  it("لا يعتبر البث مباشراً إذا كان الفيديو لقناة أخرى", async () => {
    const otherChannelPlayer = {
      ...LIVE_PLAYER,
      videoDetails: { ...LIVE_PLAYER.videoDetails, channelId: OTHER_CHANNEL },
    };
    const fetchImpl = vi.fn(async () =>
      htmlResponse(playerPage(otherChannelPlayer)),
    ) as unknown as typeof fetch;

    const status = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl, now: FIXED_NOW });
    expect(status.state).toBe("offline");
    expect(status.isLive).toBe(false);
  });

  it("يعيد unknown عند تعذّر الوصول أو استجابة غير مؤكدة", async () => {
    const failing = vi.fn(async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;
    const first = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl: failing, now: FIXED_NOW });
    expect(first).toMatchObject({ state: "unknown", isLive: false, verifiedBy: "none" });

    const ambiguous = vi.fn(async () =>
      htmlResponse(playerPage({ playabilityStatus: { status: "LOGIN_REQUIRED" } })),
    ) as unknown as typeof fetch;
    const second = await resolveStreamStatus(makkah, { apiKey: null, fetchImpl: ambiguous, now: FIXED_NOW });
    expect(second).toMatchObject({ state: "unknown", isLive: false, embedUrl: null });
  });

  it("يعيد حالة disabled دون أي طلب شبكة", async () => {
    const disabled: LiveStreamConfig = { ...makkah, enabled: false };
    const fetchImpl = vi.fn() as unknown as typeof fetch;

    const status = await resolveStreamStatus(disabled, { apiKey: "TEST_KEY", fetchImpl, now: FIXED_NOW });

    expect(status).toMatchObject({
      state: "disabled",
      isLive: false,
      embedUrl: null,
      verifiedBy: "none",
      checkedAt: CHECKED_AT,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe("التخزين المؤقت لحالة البث", () => {
  it("يخزّن الحالة لكل بث على حدة ويدعم التحديث القسري وبثاً واحداً", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "");
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      calls.push(String(input));
      return htmlResponse(playerPage(LIVE_PLAYER));
    });
    vi.stubGlobal("fetch", fetchImpl);

    const first = await getLiveStatuses({ ids: ["makkah"] });
    expect(first).toHaveLength(1);
    expect(first[0].id).toBe("makkah");
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain(`/channel/${MAKKAH_CHANNEL}/live`);

    const second = await getLiveStatuses({ ids: ["makkah"] });
    expect(second[0].checkedAt).toBe(first[0].checkedAt);
    expect(calls).toHaveLength(1);

    await getLiveStatuses({ ids: ["makkah"], fresh: true });
    expect(calls).toHaveLength(2);

    const madinahOnly = await getLiveStatuses({ ids: ["madinah"] });
    expect(madinahOnly).toHaveLength(1);
    expect(madinahOnly[0].id).toBe("madinah");
    expect(calls).toHaveLength(3);
  });
});
