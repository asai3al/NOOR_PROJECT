import { describe, expect, it } from "vitest";
import {
  LIVE_STREAMS,
  buildChannelLiveEmbedUrl,
  buildVideoEmbedUrl,
  formatUpdatedAtAr,
  getLiveStream,
  getStreamTarget,
  isTrustedYouTubeThumbnailUrl,
  isValidChannelId,
  isValidVideoId,
  parseYouTubeUrl,
  toYouTubeEmbedUrl,
  type LiveStreamConfig,
} from "@/lib/live-streams";

const VIDEO_ID = "IsJTAdC3-Jw";
const VIDEO_ID_2 = "27cln-IxOGo";
const MAKKAH_CHANNEL = "UCos52azQNBgW63_9uDJoPDA";
const MADINAH_CHANNEL = "UCROKYPep-UuODNwyipe6JMw";

describe("تحليل روابط يوتيوب", () => {
  it("يستخرج معرّف الفيديو من الصيغ المختلفة", () => {
    const inputs = [
      `https://www.youtube.com/watch?v=${VIDEO_ID}`,
      `https://youtube.com/watch?v=${VIDEO_ID}&t=12s`,
      `https://m.youtube.com/watch?v=${VIDEO_ID}`,
      `https://music.youtube.com/watch?v=${VIDEO_ID}`,
      `https://youtu.be/${VIDEO_ID}?si=abc`,
      `https://www.youtube.com/live/${VIDEO_ID}?si=xyz`,
      `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=0&rel=0`,
      `https://www.youtube.com/shorts/${VIDEO_ID}`,
      `https://www.youtube.com/v/${VIDEO_ID}`,
      `https://www.youtube-nocookie.com/embed/${VIDEO_ID}`,
      VIDEO_ID,
    ];

    for (const input of inputs) {
      expect(parseYouTubeUrl(input), input).toEqual({ kind: "video", videoId: VIDEO_ID });
    }
  });

  it("يستخرج معرّف القناة أو المعرّف النصي من صفحات القنوات", () => {
    expect(
      parseYouTubeUrl(`https://www.youtube.com/channel/${MAKKAH_CHANNEL}/live`),
    ).toEqual({ kind: "channel", channelId: MAKKAH_CHANNEL });
    expect(parseYouTubeUrl(`https://www.youtube.com/embed/live_stream?channel=${MAKKAH_CHANNEL}`)).toEqual({
      kind: "channel",
      channelId: MAKKAH_CHANNEL,
    });
    expect(parseYouTubeUrl("https://www.youtube.com/@SaudiQuranTv/live")).toEqual({
      kind: "channel",
      handle: "SaudiQuranTv",
    });
    expect(parseYouTubeUrl("https://www.youtube.com/@SaudiSunnahTv")).toEqual({
      kind: "channel",
      handle: "SaudiSunnahTv",
    });
    expect(parseYouTubeUrl("https://www.youtube.com/user/SaudiQuranTv/live")).toEqual({
      kind: "channel",
      handle: "SaudiQuranTv",
    });
    expect(parseYouTubeUrl(MAKKAH_CHANNEL)).toEqual({
      kind: "channel",
      channelId: MAKKAH_CHANNEL,
    });
  });

  it("يرفض الروابط غير الصالحة أو النطاقات غير الرسمية", () => {
    const invalid = [
      "",
      "   ",
      "not a url",
      "javascript:alert(1)",
      "ftp://www.youtube.com/watch?v=IsJTAdC3-Jw",
      "https://example.com/watch?v=IsJTAdC3-Jw",
      "https://www.youtube.com.evil.example/watch?v=IsJTAdC3-Jw",
      "https://user:pass@www.youtube.com/watch?v=IsJTAdC3-Jw",
      "https://www.youtube.com/watch?v=short",
      "https://www.youtube.com/watch",
      `https://www.youtube.com/watch?v=${VIDEO_ID}<script>`,
      "https://youtu.be/",
      "https://www.youtube.com/live/",
      "https://www.youtube.com/channel/UC123/live",
      "https://www.youtube.com/channel/UCos52azQNBgW63_9uDJoPDA/unknown",
      "https://www.youtube.com/@/live",
      "https://www.youtube.com/embed/live_stream?channel=invalid",
      "https://www.youtube.com/feed/subscriptions",
    ];

    for (const input of invalid) {
      expect(parseYouTubeUrl(input).kind, input).toBe("invalid");
    }
  });

  it("يتحقق من صحة المعرّفات", () => {
    expect(isValidVideoId(VIDEO_ID)).toBe(true);
    expect(isValidVideoId("short")).toBe(false);
    expect(isValidVideoId(`${VIDEO_ID}!`)).toBe(false);
    expect(isValidChannelId(MAKKAH_CHANNEL)).toBe(true);
    expect(isValidChannelId("UC123")).toBe(false);
  });
});

describe("تحويل الروابط إلى صيغة تضمين آمنة", () => {
  it("يحوّل رابط المشاهدة العادي إلى embed ولا يعيد رابط watch", () => {
    const embed = toYouTubeEmbedUrl(`https://www.youtube.com/watch?v=${VIDEO_ID}`);
    expect(embed).toBe(
      `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=0&rel=0&playsinline=1&enablejsapi=1`,
    );
    expect(embed).not.toContain("/watch");
    expect(embed).not.toContain("autoplay=1");
  });

  it("يحوّل روابط live وyoutu.be إلى embed", () => {
    expect(toYouTubeEmbedUrl(`https://www.youtube.com/live/${VIDEO_ID}?si=abc`)).toContain(
      `https://www.youtube.com/embed/${VIDEO_ID}?`,
    );
    expect(toYouTubeEmbedUrl(`https://youtu.be/${VIDEO_ID}`)).toContain(
      `https://www.youtube.com/embed/${VIDEO_ID}?`,
    );
  });

  it("يحوّل صفحات القناة إلى embed/live_stream عند توفر معرّف القناة", () => {
    expect(
      toYouTubeEmbedUrl(`https://www.youtube.com/channel/${MAKKAH_CHANNEL}/live`),
    ).toBe(`https://www.youtube.com/embed/live_stream?channel=${MAKKAH_CHANNEL}`);
    expect(
      toYouTubeEmbedUrl("https://www.youtube.com/@SaudiQuranTv/live", {
        channelId: MAKKAH_CHANNEL,
      }),
    ).toBe(`https://www.youtube.com/embed/live_stream?channel=${MAKKAH_CHANNEL}`);
    expect(toYouTubeEmbedUrl("https://www.youtube.com/@SaudiQuranTv/live")).toBeNull();
  });

  it("يعيد null للروابط غير الصالحة", () => {
    expect(toYouTubeEmbedUrl("https://example.com/watch?v=IsJTAdC3-Jw")).toBeNull();
    expect(toYouTubeEmbedUrl("")).toBeNull();
  });

  it("يبني رابط embed بمعاملات آمنة ويحقن origin عند الطلب", () => {
    const url = new URL(
      buildVideoEmbedUrl(VIDEO_ID, { autoplay: true, origin: "https://nur.example" }),
    );
    expect(url.origin).toBe("https://www.youtube.com");
    expect(url.pathname).toBe(`/embed/${VIDEO_ID}`);
    expect(url.searchParams.get("autoplay")).toBe("1");
    expect(url.searchParams.get("rel")).toBe("0");
    expect(url.searchParams.get("playsinline")).toBe("1");
    expect(url.searchParams.get("enablejsapi")).toBe("1");
    expect(url.searchParams.get("origin")).toBe("https://nur.example");
    expect(() => buildVideoEmbedUrl("bad")).toThrow();
    expect(buildChannelLiveEmbedUrl(MAKKAH_CHANNEL, { autoplay: true })).toBe(
      `https://www.youtube.com/embed/live_stream?channel=${MAKKAH_CHANNEL}&autoplay=1`,
    );
    expect(() => buildChannelLiveEmbedUrl("bad")).toThrow();
  });

  it("يقبل صور المصغّرات من نطاقات يوتيوب فقط", () => {
    expect(isTrustedYouTubeThumbnailUrl(`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`)).toBe(
      true,
    );
    expect(isTrustedYouTubeThumbnailUrl(`https://img.youtube.com/vi/${VIDEO_ID}/hqdefault.jpg`)).toBe(
      true,
    );
    expect(isTrustedYouTubeThumbnailUrl(`http://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`)).toBe(
      false,
    );
    expect(isTrustedYouTubeThumbnailUrl(`https://i.ytimg.com.evil.example/${VIDEO_ID}.jpg`)).toBe(
      false,
    );
    expect(isTrustedYouTubeThumbnailUrl("javascript:alert(1)")).toBe(false);
    expect(isTrustedYouTubeThumbnailUrl("")).toBe(false);
  });
});

describe("سجل البث المركزي", () => {
  it("يضم بثّي الحرمين بمصدرين رسميين ومعرّفات صحيحة", () => {
    expect(LIVE_STREAMS.map((stream) => stream.id)).toEqual(["makkah", "madinah"]);
    for (const stream of LIVE_STREAMS) {
      expect(stream.channelId).toMatch(/^UC[A-Za-z0-9_-]{22}$/);
      expect(stream.source.url).toMatch(/^https:\/\/www\.youtube\.com\//);
      expect(stream.embedUrl).toMatch(/^https:\/\/www\.youtube\.com\/embed\//);
      expect(stream.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(stream.enabled).toBe(true);
      expect(getStreamTarget(stream)).toEqual({ kind: "channel", channelId: stream.channelId });
    }
    expect(getLiveStream("makkah").channelId).toBe(MAKKAH_CHANNEL);
    expect(getLiveStream("madinah").channelId).toBe(MADINAH_CHANNEL);
  });

  it("يعطي videoId الثابت الأولوية على رابط القناة", () => {
    const videoStream: LiveStreamConfig = {
      ...getLiveStream("madinah"),
      videoId: VIDEO_ID_2,
    };
    expect(getStreamTarget(videoStream)).toEqual({ kind: "video", videoId: VIDEO_ID_2 });

    const viaUrl: LiveStreamConfig = {
      ...getLiveStream("madinah"),
      videoId: null,
      youtubeUrl: `https://www.youtube.com/watch?v=${VIDEO_ID_2}`,
    };
    expect(getStreamTarget(viaUrl)).toEqual({ kind: "video", videoId: VIDEO_ID_2 });
  });

  it("يرفض سجلاً غير متسق أو معرّفاً غير صالح", () => {
    const mismatch: LiveStreamConfig = {
      ...getLiveStream("makkah"),
      youtubeUrl: `https://www.youtube.com/channel/${MADINAH_CHANNEL}/live`,
    };
    expect(getStreamTarget(mismatch)).toEqual({ kind: "invalid" });

    const badVideoId: LiveStreamConfig = {
      ...getLiveStream("makkah"),
      videoId: "bad",
    };
    expect(getStreamTarget(badVideoId)).toEqual({ kind: "invalid" });
  });

  it("ينسّق تاريخ التحديث بالعربية", () => {
    expect(formatUpdatedAtAr("2026-12-15")).toBe("١٥ ديسمبر ٢٠٢٦");
    expect(formatUpdatedAtAr("bad")).toBe("bad");
  });
});
