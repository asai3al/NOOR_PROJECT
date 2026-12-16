/**
 * السجل المركزي لبثوث الحرمين.
 * تعديل الروابط يتم هنا فقط، دون الحاجة إلى لمس مكونات الواجهة.
 */

export type LiveStreamId = "makkah" | "madinah";

export interface LiveStreamSource {
  /** اسم القناة الرسمية بصيغة كاملة */
  name: string;
  /** الجهة المشغّلة */
  organization: string;
  /** صفحة القناة الرسمية */
  url: string;
}

export interface LiveStreamConfig {
  id: LiveStreamId;
  /** اسم المسجد */
  mosqueName: string;
  city: string;
  channelName: string;
  /** رابط YouTube الأصلي (صفحة البث أو رابط فيديو/قناة) */
  youtubeUrl: string;
  /** معرّف القناة الرسمية على يوتيوب */
  channelId: string;
  /** معرّف بث ثابت عند استخدام رابط فيديو محدد؛ null يعني استخراجه من البث الحي للقناة */
  videoId: string | null;
  /** رابط التضمين الأساسي (يُستخرج منه التضمين المؤكد عند التحقق) */
  embedUrl: string;
  /** حالة التفعيل */
  enabled: boolean;
  /** آخر تحديث لبيانات السجل (ISO) */
  updatedAt: string;
  /** مصدر البث */
  source: LiveStreamSource;
  description: string;
  schedule: string;
}

export type LiveStreamState = "live" | "offline" | "restricted" | "disabled" | "unknown";
export type LiveVerificationMethod = "data-api" | "channel-page" | "none";

export interface LiveStreamStatus {
  id: LiveStreamId;
  state: LiveStreamState;
  /** true فقط عند تأكيد أن البث مباشر الآن وقابل للتضمين */
  isLive: boolean;
  videoId: string | null;
  /** رابط فيديو YouTube بصيغة embed عند تأكيد البث */
  embedUrl: string | null;
  /** رابط المشاهدة على يوتيوب (البث المؤكد أو صفحة القناة) */
  watchUrl: string;
  title: string | null;
  thumbnailUrl: string | null;
  checkedAt: string;
  verifiedBy: LiveVerificationMethod;
}

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const CHANNEL_ID_RE = /^UC[A-Za-z0-9_-]{22}$/;
const HANDLE_RE = /^[A-Za-z0-9._-]{1,100}$/;

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const CHANNEL_SUBPATHS = new Set(["live", "streams", "videos", "featured", "about"]);

export type ParsedYouTube =
  | { kind: "video"; videoId: string }
  | { kind: "channel"; channelId?: string; handle?: string }
  | { kind: "invalid"; reason: string };

export function isValidVideoId(value: string): boolean {
  return VIDEO_ID_RE.test(value);
}

export function isValidChannelId(value: string): boolean {
  return CHANNEL_ID_RE.test(value);
}

function invalid(reason: string): ParsedYouTube {
  return { kind: "invalid", reason };
}

/**
 * يحلل روابط YouTube بصيغها المختلفة ويستخرج معرّف الفيديو أو القناة.
 * يرفض أي نطاق خارج نطاقات يوتيوب الرسمية.
 */
export function parseYouTubeUrl(raw: string): ParsedYouTube {
  const value = raw.trim();
  if (!value) return invalid("empty");
  if (VIDEO_ID_RE.test(value)) return { kind: "video", videoId: value };
  if (CHANNEL_ID_RE.test(value)) return { kind: "channel", channelId: value };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return invalid("url");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return invalid("protocol");
  if (url.username || url.password) return invalid("credentials");

  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return invalid("host");

  let segments: string[];
  try {
    segments = url.pathname
      .split("/")
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));
  } catch {
    return invalid("encoding");
  }

  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = segments[0];
    return id && VIDEO_ID_RE.test(id) ? { kind: "video", videoId: id } : invalid("video-id");
  }

  const [first, second, third] = segments;

  if (first === "watch") {
    const id = url.searchParams.get("v") ?? "";
    return VIDEO_ID_RE.test(id) ? { kind: "video", videoId: id } : invalid("video-id");
  }

  if (first === "embed" && second === "live_stream") {
    const channelId = url.searchParams.get("channel") ?? "";
    return CHANNEL_ID_RE.test(channelId)
      ? { kind: "channel", channelId }
      : invalid("channel-id");
  }

  if (first === "live" || first === "shorts" || first === "v" || first === "embed") {
    const id = second;
    return id && VIDEO_ID_RE.test(id) ? { kind: "video", videoId: id } : invalid("video-id");
  }

  if (first === "channel") {
    if (!second || !CHANNEL_ID_RE.test(second)) return invalid("channel-id");
    if (third && !CHANNEL_SUBPATHS.has(third)) return invalid("path");
    return { kind: "channel", channelId: second };
  }

  if (first?.startsWith("@")) {
    const handle = first.slice(1);
    if (!HANDLE_RE.test(handle)) return invalid("handle");
    if (second && !CHANNEL_SUBPATHS.has(second)) return invalid("path");
    return { kind: "channel", handle };
  }

  if (first === "user" || first === "c") {
    if (!second || !HANDLE_RE.test(second)) return invalid("handle");
    if (third && !CHANNEL_SUBPATHS.has(third)) return invalid("path");
    return { kind: "channel", handle: second };
  }

  return invalid("path");
}

/** يحوّل رابطاً/معرّفاً إلى صيغة تضمين رسمية، أو null إن تعذّر ذلك. */
export function toYouTubeEmbedUrl(
  input: string,
  options: { channelId?: string; autoplay?: boolean } = {},
): string | null {
  const parsed = parseYouTubeUrl(input);
  if (parsed.kind === "video") {
    return buildVideoEmbedUrl(parsed.videoId, { autoplay: options.autoplay });
  }
  if (parsed.kind === "channel") {
    const channelId = parsed.channelId ?? options.channelId;
    if (channelId && CHANNEL_ID_RE.test(channelId)) {
      return buildChannelLiveEmbedUrl(channelId, { autoplay: options.autoplay });
    }
  }
  return null;
}

export function buildVideoEmbedUrl(
  videoId: string,
  options: { autoplay?: boolean; enableJsApi?: boolean; origin?: string } = {},
): string {
  if (!VIDEO_ID_RE.test(videoId)) throw new Error("Invalid YouTube video id");
  const params = new URLSearchParams();
  params.set("autoplay", options.autoplay ? "1" : "0");
  params.set("rel", "0");
  params.set("playsinline", "1");
  if (options.enableJsApi !== false) params.set("enablejsapi", "1");
  if (options.origin) params.set("origin", options.origin);
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function buildChannelLiveEmbedUrl(
  channelId: string,
  options: { autoplay?: boolean } = {},
): string {
  if (!CHANNEL_ID_RE.test(channelId)) throw new Error("Invalid YouTube channel id");
  const params = new URLSearchParams();
  params.set("channel", channelId);
  if (options.autoplay) params.set("autoplay", "1");
  return `https://www.youtube.com/embed/live_stream?${params.toString()}`;
}

/** يسمح فقط بصور المصغّرات القادمة من نطاقات يوتيوب الرسمية. */
export function isTrustedYouTubeThumbnailUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return (
      url.protocol === "https:" &&
      (url.hostname === "i.ytimg.com" || url.hostname === "img.youtube.com")
    );
  } catch {
    return false;
  }
}

export type LiveStreamTarget =
  | { kind: "video"; videoId: string }
  | { kind: "channel"; channelId: string }
  | { kind: "invalid" };

/** يحدد ما إذا كان السجل يشير إلى فيديو محدد أم إلى البث الحي للقناة. */
export function getStreamTarget(stream: LiveStreamConfig): LiveStreamTarget {
  if (stream.videoId) {
    return VIDEO_ID_RE.test(stream.videoId)
      ? { kind: "video", videoId: stream.videoId }
      : { kind: "invalid" };
  }

  const parsed = parseYouTubeUrl(stream.youtubeUrl);
  if (parsed.kind === "video") return { kind: "video", videoId: parsed.videoId };
  if (parsed.kind === "channel") {
    if (!CHANNEL_ID_RE.test(stream.channelId)) return { kind: "invalid" };
    if (parsed.channelId && parsed.channelId !== stream.channelId) return { kind: "invalid" };
    return { kind: "channel", channelId: stream.channelId };
  }
  return { kind: "invalid" };
}

export function getLiveStream(id: LiveStreamId): LiveStreamConfig {
  const stream = LIVE_STREAMS.find((item) => item.id === id);
  if (!stream) throw new Error(`Unknown live stream: ${id}`);
  return stream;
}

export function formatUpdatedAtAr(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map((part) => Number(part));
  const months = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];
  if (!year || !month || !day || month < 1 || month > 12) return isoDate;
  return `${toArabicNumber(day)} ${months[month - 1]} ${toArabicNumber(year)}`;
}

function toArabicNumber(value: number): string {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

/**
 * المصدران الرسميان:
 * - قناة القرآن الكريم (المسجد الحرام) — هيئة الإذاعة والتلفزيون السعودية.
 * - قناة السنة النبوية (المسجد النبوي) — هيئة الإذاعة والتلفزيون السعودية.
 * تم التحقق من القناتين الرسميتين ومن أن نقطة تضمين البث الحي تستجيب بتاريخ 2026-12-15؛
 * أما وجود بث نشط فعلياً فيُتحقق منه ديناميكياً من الخادم ولا يُفترض.
 */
export const LIVE_STREAMS: readonly LiveStreamConfig[] = [
  {
    id: "makkah",
    mosqueName: "المسجد الحرام",
    city: "مكة المكرمة",
    channelName: "قناة القرآن الكريم",
    youtubeUrl: "https://www.youtube.com/@SaudiQuranTv/live",
    channelId: "UCos52azQNBgW63_9uDJoPDA",
    videoId: null,
    embedUrl: buildChannelLiveEmbedUrl("UCos52azQNBgW63_9uDJoPDA"),
    enabled: true,
    updatedAt: "2026-12-15",
    source: {
      name: "قناة القرآن الكريم — هيئة الإذاعة والتلفزيون السعودية",
      organization: "هيئة الإذاعة والتلفزيون السعودية",
      url: "https://www.youtube.com/@SaudiQuranTv",
    },
    description:
      "بث مباشر من المسجد الحرام بمكة المكرمة، تنقله قناة القرآن الكريم الرسمية التابعة لهيئة الإذاعة والتلفزيون السعودية.",
    schedule: "وفق جدول القناة الرسمية",
  },
  {
    id: "madinah",
    mosqueName: "المسجد النبوي",
    city: "المدينة المنورة",
    channelName: "قناة السنة النبوية",
    youtubeUrl: "https://www.youtube.com/@SaudiSunnahTv/live",
    channelId: "UCROKYPep-UuODNwyipe6JMw",
    videoId: null,
    embedUrl: buildChannelLiveEmbedUrl("UCROKYPep-UuODNwyipe6JMw"),
    enabled: true,
    updatedAt: "2026-12-15",
    source: {
      name: "قناة السنة النبوية — هيئة الإذاعة والتلفزيون السعودية",
      organization: "هيئة الإذاعة والتلفزيون السعودية",
      url: "https://www.youtube.com/@SaudiSunnahTv",
    },
    description:
      "بث مباشر من المسجد النبوي الشريف بالمدينة المنورة، تنقله قناة السنة النبوية الرسمية التابعة لهيئة الإذاعة والتلفزيون السعودية.",
    schedule: "وفق جدول القناة الرسمية",
  },
];
