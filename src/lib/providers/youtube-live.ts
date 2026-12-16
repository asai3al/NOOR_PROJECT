import {
  LIVE_STREAMS,
  buildVideoEmbedUrl,
  getStreamTarget,
  isTrustedYouTubeThumbnailUrl,
  isValidVideoId,
  type LiveStreamConfig,
  type LiveStreamId,
  type LiveStreamStatus,
  type LiveStreamTarget,
  type LiveVerificationMethod,
} from "@/lib/live-streams";

/**
 * التحقق من حالة البث المباشر عبر يوتيوب (من الخادم فقط):
 * 1) YouTube Data API v3 عند توفر YOUTUBE_API_KEY (المسار الرسمي الموصى به).
 * 2) فحص صفحة البث الرسمية للقناة (/live) عند غياب المفتاح أو فشل الطلب.
 * لا يُعتبر البث مباشراً إلا إذا أكّد يوتيوب أنه live وقابل للتضمين.
 */

const CACHE_TTL_MS = 45_000;
const REQUEST_TIMEOUT_MS = 12_000;

const YOUTUBE_PAGE_HEADERS: Record<string, string> = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "accept-language": "ar,en;q=0.8",
  cookie: "SOCS=CAI; CONSENT=YES+1",
};

interface YouTubeThumbnail {
  url?: string;
  width?: number;
  height?: number;
}

interface YouTubeSearchResponse {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: { channelId?: string; title?: string };
  }>;
}

interface YouTubeVideoItem {
  id?: string;
  snippet?: {
    title?: string;
    channelId?: string;
    liveBroadcastContent?: string;
    thumbnails?: Record<string, YouTubeThumbnail | undefined>;
  };
  status?: { embeddable?: boolean; privacyStatus?: string };
  liveStreamingDetails?: { actualStartTime?: string };
}

interface YouTubeVideoListResponse {
  items?: YouTubeVideoItem[];
}

interface PlayerResponse {
  playabilityStatus?: {
    status?: string;
    reason?: string;
    playableInEmbed?: boolean;
    liveStreamability?: { liveStreamabilityRenderer?: { videoId?: string } };
  };
  videoDetails?: {
    videoId?: string;
    title?: string;
    channelId?: string;
    isLive?: boolean;
    isLiveContent?: boolean;
  };
  microformat?: {
    playerMicroformatRenderer?: {
      liveBroadcastDetails?: { isLiveNow?: boolean };
    };
  };
}

export interface ResolveLiveOptions {
  /** لتعطيل المسار الرسمي في الاختبارات مرّر null */
  apiKey?: string | null;
  fetchImpl?: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
}

export function isYouTubeApiKeyConfigured(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY?.trim());
}

function isoAt(now: () => number): string {
  return new Date(now()).toISOString();
}

function thumbnailFor(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
}

function offlineStatus(
  stream: LiveStreamConfig,
  checkedAt: string,
  verifiedBy: LiveVerificationMethod,
): LiveStreamStatus {
  return {
    id: stream.id,
    state: "offline",
    isLive: false,
    videoId: null,
    embedUrl: null,
    watchUrl: stream.youtubeUrl,
    title: null,
    thumbnailUrl: null,
    checkedAt,
    verifiedBy,
  };
}

function unknownStatus(
  stream: LiveStreamConfig,
  checkedAt: string,
  verifiedBy: LiveVerificationMethod = "none",
): LiveStreamStatus {
  return {
    id: stream.id,
    state: "unknown",
    isLive: false,
    videoId: null,
    embedUrl: null,
    watchUrl: stream.youtubeUrl,
    title: null,
    thumbnailUrl: null,
    checkedAt,
    verifiedBy,
  };
}

function restrictedStatus(
  stream: LiveStreamConfig,
  checkedAt: string,
  videoId: string,
  title: string | null,
  verifiedBy: LiveVerificationMethod,
): LiveStreamStatus {
  return {
    id: stream.id,
    state: "restricted",
    isLive: false,
    videoId,
    embedUrl: null,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    title,
    thumbnailUrl: thumbnailFor(videoId),
    checkedAt,
    verifiedBy,
  };
}

function liveStatus(
  stream: LiveStreamConfig,
  checkedAt: string,
  videoId: string,
  title: string | null,
  thumbnailUrl: string | null,
  verifiedBy: LiveVerificationMethod,
): LiveStreamStatus {
  return {
    id: stream.id,
    state: "live",
    isLive: true,
    videoId,
    embedUrl: buildVideoEmbedUrl(videoId),
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    title: title?.trim() || null,
    thumbnailUrl: thumbnailUrl || thumbnailFor(videoId),
    checkedAt,
    verifiedBy,
  };
}

/** ينفّذ الطلب ويقرأ جسم الاستجابة ضمن المهلة نفسها، لا العناوين فقط. */
async function withTimeout<T>(
  timeoutMs: number,
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

/** يستخرج كائن JSON المنسوب لمتغير في صفحة يوتيوب (مثل ytInitialPlayerResponse). */
export function extractAssignedJson(html: string, varName: string): unknown | null {
  const pattern = new RegExp(`${varName}\\s*=\\s*\\{`, "g");
  let match: RegExpExecArray | null;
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

function pickThumbnail(thumbnails: Record<string, YouTubeThumbnail | undefined> | undefined): string | null {
  if (!thumbnails) return null;
  const order = ["maxres", "standard", "high", "medium", "default"];
  for (const key of order) {
    const url = thumbnails[key]?.url;
    if (url && isTrustedYouTubeThumbnailUrl(url)) return url;
  }
  return null;
}

async function resolveWithDataApi(
  stream: LiveStreamConfig,
  target: Exclude<LiveStreamTarget, { kind: "invalid" }>,
  apiKey: string,
  checkedAt: string,
  options: ResolveLiveOptions,
): Promise<LiveStreamStatus> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const verifiedBy: LiveVerificationMethod = "data-api";

  let videoId: string;
  if (target.kind === "video") {
    videoId = target.videoId;
  } else {
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("channelId", target.channelId);
    searchUrl.searchParams.set("eventType", "live");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("maxResults", "1");
    searchUrl.searchParams.set("key", apiKey);

    const searchJson = await withTimeout(timeoutMs, async (signal) => {
      const searchRes = await fetchImpl(searchUrl.toString(), {
        headers: { accept: "application/json" },
        signal,
      });
      if (!searchRes.ok) throw new Error(`YouTube Data API search failed: ${searchRes.status}`);
      return (await searchRes.json()) as YouTubeSearchResponse;
    });
    const candidate = searchJson.items?.[0]?.id?.videoId;
    if (!candidate || !isValidVideoId(candidate)) {
      return offlineStatus(stream, checkedAt, verifiedBy);
    }
    videoId = candidate;
  }

  const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  videosUrl.searchParams.set("part", "snippet,liveStreamingDetails,status");
  videosUrl.searchParams.set("id", videoId);
  videosUrl.searchParams.set("key", apiKey);

  const videosJson = await withTimeout(timeoutMs, async (signal) => {
    const videosRes = await fetchImpl(videosUrl.toString(), {
      headers: { accept: "application/json" },
      signal,
    });
    if (!videosRes.ok) throw new Error(`YouTube Data API videos failed: ${videosRes.status}`);
    return (await videosRes.json()) as YouTubeVideoListResponse;
  });
  const item = videosJson.items?.[0];
  if (!item) return offlineStatus(stream, checkedAt, verifiedBy);

  const broadcast = item.snippet?.liveBroadcastContent;
  const privacy = item.status?.privacyStatus;
  const itemChannelId = item.snippet?.channelId;
  if (broadcast !== "live" || privacy === "private") {
    return offlineStatus(stream, checkedAt, verifiedBy);
  }
  if (stream.channelId && itemChannelId && itemChannelId !== stream.channelId) {
    return offlineStatus(stream, checkedAt, verifiedBy);
  }
  if (!item.id || !isValidVideoId(item.id)) {
    return offlineStatus(stream, checkedAt, verifiedBy);
  }

  const title = item.snippet?.title ?? null;
  if (item.status?.embeddable === false) {
    return restrictedStatus(stream, checkedAt, item.id, title, verifiedBy);
  }
  return liveStatus(
    stream,
    checkedAt,
    item.id,
    title,
    pickThumbnail(item.snippet?.thumbnails),
    verifiedBy,
  );
}

async function resolveWithChannelPage(
  stream: LiveStreamConfig,
  target: Exclude<LiveStreamTarget, { kind: "invalid" }>,
  checkedAt: string,
  options: ResolveLiveOptions,
): Promise<LiveStreamStatus> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const verifiedBy: LiveVerificationMethod = "channel-page";
  const pageUrl =
    target.kind === "video"
      ? `https://www.youtube.com/watch?v=${target.videoId}&hl=en`
      : `https://www.youtube.com/channel/${target.channelId}/live?hl=en`;

  const html = await withTimeout(timeoutMs, async (signal) => {
    const res = await fetchImpl(pageUrl, {
      headers: YOUTUBE_PAGE_HEADERS,
      redirect: "follow",
      signal,
    });
    if (!res.ok) throw new Error(`YouTube page failed: ${res.status}`);
    return res.text();
  });
  const player = extractAssignedJson(html, "ytInitialPlayerResponse") as PlayerResponse | null;

  if (!player) {
    // صفحة القناة عادت بدون مشغّل: لا يوجد بث مباشر نشط حالياً.
    if (target.kind === "channel" && html.includes("channelMetadataRenderer")) {
      return offlineStatus(stream, checkedAt, verifiedBy);
    }
    throw new Error("No player response in YouTube page");
  }

  const playability = player.playabilityStatus;
  const details = player.videoDetails;
  const videoId = details?.videoId;
  const liveNow =
    details?.isLive === true ||
    player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails?.isLiveNow === true;

  if (
    playability?.status === "OK" &&
    liveNow &&
    typeof videoId === "string" &&
    isValidVideoId(videoId)
  ) {
    if (target.kind === "video" && videoId !== target.videoId) {
      return offlineStatus(stream, checkedAt, verifiedBy);
    }
    if (
      target.kind === "channel" &&
      details?.channelId &&
      details.channelId !== target.channelId
    ) {
      return offlineStatus(stream, checkedAt, verifiedBy);
    }
    const title = details?.title ?? null;
    if (playability.playableInEmbed === false) {
      return restrictedStatus(stream, checkedAt, videoId, title, verifiedBy);
    }
    return liveStatus(stream, checkedAt, videoId, title, null, verifiedBy);
  }

  if (
    playability?.status === "UNPLAYABLE" ||
    playability?.status === "ERROR" ||
    playability?.status === "LIVE_STREAM_OFFLINE" ||
    (details?.isLive !== true && details?.isLiveContent === true)
  ) {
    return offlineStatus(stream, checkedAt, verifiedBy);
  }

  throw new Error(`Unconfirmed YouTube player status: ${playability?.status ?? "unknown"}`);
}

/** يتحقق من حالة بث واحد دون أن يرفع استثناءً للواجهة. */
export async function resolveStreamStatus(
  stream: LiveStreamConfig,
  options: ResolveLiveOptions = {},
): Promise<LiveStreamStatus> {
  const now = options.now ?? (() => Date.now());
  const checkedAt = isoAt(now);

  if (!stream.enabled) {
    return {
      id: stream.id,
      state: "disabled",
      isLive: false,
      videoId: null,
      embedUrl: null,
      watchUrl: stream.youtubeUrl,
      title: null,
      thumbnailUrl: null,
      checkedAt,
      verifiedBy: "none",
    };
  }

  const target = getStreamTarget(stream);
  if (target.kind === "invalid") return unknownStatus(stream, checkedAt);

  const apiKey =
    options.apiKey === undefined ? process.env.YOUTUBE_API_KEY?.trim() : options.apiKey?.trim();

  if (apiKey) {
    try {
      return await resolveWithDataApi(stream, target, apiKey, checkedAt, options);
    } catch {
      // مفتاح غير صالح أو تجاوز حصة أو انقطاع: نعود إلى فحص صفحة القناة الرسمية.
    }
  }

  try {
    return await resolveWithChannelPage(stream, target, checkedAt, options);
  } catch {
    return unknownStatus(stream, checkedAt);
  }
}

interface CacheEntry {
  status: LiveStreamStatus;
  expiresAt: number;
}

const statusCache = new Map<LiveStreamId, CacheEntry>();
const pending = new Map<LiveStreamId, Promise<LiveStreamStatus>>();

export function resetLiveStatusCache(): void {
  statusCache.clear();
  pending.clear();
}

async function getOneLiveStatus(
  stream: LiveStreamConfig,
  refresh: boolean,
): Promise<LiveStreamStatus> {
  if (!refresh) {
    const cached = statusCache.get(stream.id);
    if (cached && cached.expiresAt > Date.now()) return cached.status;
    const inflight = pending.get(stream.id);
    if (inflight) return inflight;
  }

  const run = resolveStreamStatus(stream)
    .catch(() => unknownStatus(stream, new Date().toISOString()))
    .then((status) => {
      statusCache.set(stream.id, { status, expiresAt: Date.now() + CACHE_TTL_MS });
      return status;
    })
    .finally(() => {
      if (!refresh) pending.delete(stream.id);
    });

  if (!refresh) pending.set(stream.id, run);
  return run;
}

export async function getLiveStatuses(
  options: { fresh?: boolean; ids?: readonly LiveStreamId[] } = {},
): Promise<LiveStreamStatus[]> {
  const streams = options.ids?.length
    ? LIVE_STREAMS.filter((stream) => options.ids!.includes(stream.id))
    : LIVE_STREAMS;
  return Promise.all(
    streams.map((stream) => getOneLiveStatus(stream, options.fresh === true)),
  );
}
