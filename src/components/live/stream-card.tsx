"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import {
  ExternalIcon,
  InfoIcon,
  MosqueIcon,
  PinIcon,
  PlayIcon,
  RefreshIcon,
  StopIcon,
} from "@/components/ui/icons";
import { cn, toArabicDigits } from "@/lib/utils";
import {
  buildVideoEmbedUrl,
  formatUpdatedAtAr,
  isTrustedYouTubeThumbnailUrl,
  type LiveStreamConfig,
  type LiveStreamId,
  type LiveStreamState,
  type LiveStreamStatus,
} from "@/lib/live-streams";

export interface StreamCardProps {
  stream: LiveStreamConfig;
  /** null يعني أن الحالة لم تُجلب بعد */
  status: LiveStreamStatus | null;
  /** جارٍ التحقق الأولي أو إعادة فحص هذا البث */
  pending: boolean;
  /** فشل آخر طلب إعادة فحص لهذا البث */
  refreshFailed?: boolean;
  selected: boolean;
  playing: boolean;
  onPlay: (id: LiveStreamId) => void;
  onStop: () => void;
  onRefresh: (id: LiveStreamId) => void;
  className?: string;
}

type FrameState = "loading" | "ready" | "error";

function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
    />
  );
}

function formatCheckTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const hours24 = date.getHours();
  const period = hours24 < 12 ? "ص" : "م";
  const hours = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${toArabicDigits(String(hours))}:${toArabicDigits(minutes)} ${period}`;
}

function stateInfo(state: LiveStreamState): { title: string; text: string } {
  switch (state) {
    case "offline":
      return {
        title: "البث غير متاح حالياً",
        text: "لا يوجد بث مباشر نشط على القناة الرسمية في هذه اللحظة. قد يعود البث لاحقاً؛ أعد الفحص أو تابع القناة الرسمية على يوتيوب.",
      };
    case "restricted":
      return {
        title: "البث غير قابل للتضمين",
        text: "القناة الرسمية تبث الآن، لكنها لا تسمح بعرض البث خارج يوتيوب. يمكنك مشاهدته مباشرة على القناة الرسمية.",
      };
    case "disabled":
      return {
        title: "هذا البث معطّل",
        text: "أوقف سجل البث المركزي هذا المصدر حالياً. جرّب البث الآخر أو عد لاحقاً.",
      };
    case "unknown":
    default:
      return {
        title: "تعذّر التحقق من حالة البث",
        text: "لم نتمكن من تأكيد حالة البث الآن. تحقق من اتصالك بالإنترنت ثم أعد الفحص، أو افتح القناة الرسمية على يوتيوب.",
      };
  }
}

function StatusPill({
  status,
  pending,
}: {
  status: LiveStreamStatus | null;
  pending: boolean;
}) {
  if (!status) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-navy-900/5 px-2.5 py-1 text-[10.5px] font-semibold leading-none text-navy-800">
        {pending ? <Spinner className="h-3 w-3" /> : <InfoIcon className="h-3 w-3" />}
        {pending ? "جارٍ التحقق" : "تعذّر التحقق"}
      </span>
    );
  }

  if (status.state === "live" && status.isLive) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold leading-none text-emerald-700 ring-1 ring-emerald-200">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
        </span>
        مباشر الآن
      </span>
    );
  }

  const info: Record<Exclude<LiveStreamState, "live">, { label: string; tone: string }> = {
    offline: { label: "غير متاح حالياً", tone: "bg-navy-900/5 text-navy-800" },
    restricted: { label: "التضمين غير متاح", tone: "bg-amber-50 text-amber-800 ring-1 ring-amber-200" },
    disabled: { label: "معطّل", tone: "bg-navy-900/5 text-navy-800" },
    unknown: { label: "تعذّر التحقق", tone: "bg-navy-900/5 text-navy-800" },
  };
  const view = info[status.state === "live" ? "unknown" : status.state];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none",
        view.tone,
      )}
    >
      <InfoIcon className="h-3 w-3" />
      {view.label}
    </span>
  );
}

function FacadeMessage({
  icon,
  eyebrow,
  title,
  tone = "muted",
}: {
  icon: ReactNode;
  eyebrow?: string;
  title: string;
  tone?: "muted" | "warn";
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 px-5 text-center text-white">
      <span
        aria-hidden
        className="pattern-nur absolute inset-0 opacity-20"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(23,59,87,0.65),transparent_70%)]"
      />
      <span
        className={cn(
          "relative flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-sm",
          tone === "warn"
            ? "border-amber-300/40 bg-amber-300/10 text-amber-200"
            : "border-gold-400/40 bg-white/5 text-gold-300",
        )}
      >
        {icon}
      </span>
      {eyebrow ? (
        <span className="relative text-[10px] font-medium text-gold-200/85">{eyebrow}</span>
      ) : null}
      <span className="relative font-display text-[15px] font-bold leading-snug sm:text-base">
        {title}
      </span>
    </div>
  );
}

export function StreamCard({
  stream,
  status,
  pending,
  refreshFailed = false,
  selected,
  playing,
  onPlay,
  onStop,
  onRefresh,
  className,
}: StreamCardProps) {
  const [frameState, setFrameState] = useState<FrameState>("loading");
  const [frameKey, setFrameKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const canPlay = status?.state === "live" && status.isLive === true && Boolean(status.videoId);
  const isPlaying = playing && canPlay;
  const embedSrc =
    isPlaying && status?.videoId
      ? buildVideoEmbedUrl(status.videoId, {
          autoplay: true,
          origin: typeof window === "undefined" ? undefined : window.location.origin,
        })
      : null;

  // إعادة ضبط حالة الإطار عند إيقاف التشغيل أو تبديل البث.
  useEffect(() => {
    if (!playing) setFrameState("loading");
  }, [playing]);

  // مؤقّت لرصد تعذّر تحميل المشغّل (شبكة بطيئة أو محجوبة).
  useEffect(() => {
    if (!playing) return;
    setFrameState("loading");
    const timer = window.setTimeout(() => {
      setFrameState((current) => (current === "loading" ? "error" : current));
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [playing, frameKey]);

  // رسائل مشغّل يوتيوب (enablejsapi=1) لرصد الأخطاء وحالة التشغيل دون تحميل سكربت خارجي.
  useEffect(() => {
    if (!isPlaying) return;

    function handleMessage(event: MessageEvent) {
      if (event.origin !== "https://www.youtube.com") return;
      const frame = iframeRef.current;
      if (!frame || event.source !== frame.contentWindow) return;

      let data: unknown = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== "object") return;

      const payload = data as {
        event?: string;
        info?: number | { playerState?: number };
        infoDelivery?: { playerState?: number };
      };

      if (payload.event === "onError") {
        setFrameState("error");
        return;
      }

      const playerState =
        payload.event === "infoDelivery"
          ? payload.infoDelivery?.playerState
          : payload.event === "onStateChange" && typeof payload.info === "number"
            ? payload.info
            : undefined;

      if (playerState !== undefined) setFrameState("ready");
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isPlaying, frameKey]);

  function handleFrameLoad() {
    setFrameState("ready");
    const frame = iframeRef.current;
    if (frame?.contentWindow) {
      frame.contentWindow.postMessage(
        JSON.stringify({ event: "listening", id: "nur-live-player", channel: "widget" }),
        "https://www.youtube.com",
      );
    }
  }

  function retryFrame() {
    setFrameState("loading");
    setFrameKey((value) => value + 1);
  }

  const thumbnail =
    status?.thumbnailUrl && isTrustedYouTubeThumbnailUrl(status.thumbnailUrl)
      ? status.thumbnailUrl
      : null;
  const checkedTime = status ? formatCheckTime(status.checkedAt) : "";
  const info = stateInfo(status?.state ?? "unknown");
  const showStateMessage = !canPlay && !(pending && !status);
  const watchHref =
    status && (status.state === "live" || status.state === "restricted")
      ? status.watchUrl
      : stream.source.url;
  const headingId = `stream-title-${stream.id}`;

  return (
    <article
      id={`stream-${stream.id}`}
      aria-labelledby={headingId}
      data-stream-id={stream.id}
      data-stream-state={status?.state ?? "loading"}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-soft transition-[border-color,box-shadow] duration-300",
        selected
          ? "border-gold-400 shadow-card ring-1 ring-gold-300/50"
          : "border-line hover:border-gold-300/70 hover:shadow-card",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden
            className={cn(
              "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
              selected ? "bg-navy-900 text-gold-300" : "bg-navy-900/[0.06] text-navy-800",
            )}
          >
            <MosqueIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 id={headingId} className="font-display text-[17px] font-bold text-navy-900">
                {stream.mosqueName}
              </h3>
              {selected ? (
                <Badge tone="gold" className="text-[10px]">
                  البث المختار
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <PinIcon className="h-3 w-3 text-gold-600" />
                {stream.city}
              </span>
              <span aria-hidden className="text-line">
                |
              </span>
              <span>{stream.channelName}</span>
            </p>
          </div>
        </div>
        <StatusPill status={status} pending={pending} />
      </div>

      <div className="px-5">
        <div
          className={cn(
            "relative aspect-video w-full overflow-hidden rounded-lg bg-navy-950 transition-shadow",
            selected && "shadow-[0_0_0_1px_rgba(198,161,91,0.35)]",
          )}
        >
          {isPlaying && embedSrc ? (
            <>
              <iframe
                key={`${stream.id}-${frameKey}`}
                ref={iframeRef}
                src={embedSrc}
                title={`مشغّل البث المباشر — ${stream.mosqueName} (${stream.channelName})`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={handleFrameLoad}
                className="absolute inset-0 h-full w-full border-0"
              />

              {frameState === "loading" ? (
                <div
                  role="status"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-navy-950/85 text-[11.5px] text-white/85"
                >
                  <Spinner className="h-4 w-4" />
                  جارٍ تحميل المشغّل…
                </div>
              ) : null}

              {frameState === "error" ? (
                <div
                  role="alert"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-950/95 px-5 text-center text-white"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10 text-amber-200">
                    <InfoIcon className="h-5 w-5" />
                  </span>
                  <p className="font-display text-sm font-bold">تعذّر تحميل المشغّل</p>
                  <p className="max-w-xs text-[11px] leading-relaxed text-white/70">
                    قد يكون الاتصال بطيئاً أو أن يوتيوب محجوب مؤقتاً. أعد المحاولة أو شاهد من القناة
                    الرسمية.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={retryFrame}
                      className={buttonClass("gold", "sm", "h-9 text-[12px]")}
                    >
                      <RefreshIcon className="h-3.5 w-3.5" />
                      إعادة المحاولة
                    </button>
                    <a
                      href={watchHref}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={buttonClass("onDark", "sm", "h-9 text-[12px]")}
                    >
                      المشاهدة على يوتيوب
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ) : null}
            </>
          ) : canPlay && status ? (
            <button
              type="button"
              onClick={() => onPlay(stream.id)}
              aria-label={`تشغيل البث المباشر من ${stream.mosqueName}`}
              className="group/facade absolute inset-0 flex h-full w-full items-center justify-center text-white"
            >
              {thumbnail ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnail}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 ease-out group-hover/facade:scale-[1.03]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/45 to-navy-950/35"
                  />
                </>
              ) : (
                <>
                  <span aria-hidden className="pattern-nur absolute inset-0 opacity-25" />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(23,59,87,0.55),transparent_65%)]"
                  />
                </>
              )}

              <span
                dir="ltr"
                className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-2.5 py-1 text-[10px] font-bold leading-none tracking-wide text-white shadow-soft"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                LIVE
              </span>

              <span className="relative flex flex-col items-center gap-2 px-4 text-center">
                <span className="arch-sm flex h-14 w-14 items-center justify-center border border-gold-400/50 bg-white/5 backdrop-blur-sm transition-transform duration-300 group-hover/facade:scale-105 motion-reduce:transition-none">
                  <PlayIcon className="h-5 w-5 translate-x-px text-gold-300" />
                </span>
                <span className="font-display text-base font-bold sm:text-[17px]">
                  {playing ? "إعادة تشغيل البث" : "تشغيل البث المباشر"}
                </span>
                <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10.5px] text-white/75">
                  اضغط للتشغيل — لا يبدأ تلقائياً
                </span>
              </span>
            </button>
          ) : pending && !status ? (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-white"
            >
              <span aria-hidden className="pattern-nur absolute inset-0 opacity-20" />
              <Spinner className="relative h-5 w-5 text-gold-300" />
              <span className="relative text-[11.5px] text-white/80">جارٍ التحقق من حالة البث…</span>
            </div>
          ) : status?.state === "offline" || status?.state === "disabled" ? (
            <FacadeMessage
              icon={<InfoIcon className="h-5 w-5" />}
              eyebrow="القناة الرسمية"
              title={status.state === "disabled" ? "هذا البث معطّل" : "لا يوجد بث مباشر الآن"}
            />
          ) : status?.state === "restricted" ? (
            <FacadeMessage
              icon={<InfoIcon className="h-5 w-5" />}
              eyebrow="القناة الرسمية"
              title="البث غير قابل للتضمين"
              tone="warn"
            />
          ) : (
            <FacadeMessage
              icon={<InfoIcon className="h-5 w-5" />}
              eyebrow="تعذّر الاتصال"
              title="تعذّر التحقق من حالة البث"
            />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted">
            {stream.schedule}
          </span>
          {status && checkedTime ? (
            <span className="rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted">
              آخر فحص: {checkedTime}
            </span>
          ) : null}
          {pending && status ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted">
              <Spinner className="h-3 w-3" />
              جارٍ التحديث…
            </span>
          ) : null}
        </div>

        {refreshFailed ? (
          <p
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-900"
          >
            تعذّر تحديث الحالة الآن
            {status ? "؛ تُعرض آخر حالة مؤكدة." : ". تحقق من اتصالك ثم أعد المحاولة."}
          </p>
        ) : null}

        {showStateMessage ? (
          <div
            role="status"
            className={cn(
              "rounded-lg border p-3 text-[11.5px] leading-relaxed",
              status?.state === "restricted"
                ? "border-amber-200 bg-amber-50/70 text-amber-900"
                : "border-line bg-cream/80 text-muted",
            )}
          >
            <p className="font-display text-[12.5px] font-bold text-navy-900">{info.title}</p>
            <p className="mt-1">{info.text}</p>
          </div>
        ) : null}

        <p className="text-[12.5px] leading-relaxed text-muted">{stream.description}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-0.5">
          {isPlaying ? (
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={onStop}
              className="h-9 text-[12px]"
            >
              <StopIcon className="h-3.5 w-3.5" />
              إيقاف البث
            </Button>
          ) : canPlay ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onPlay(stream.id)}
              className="h-9 text-[12px]"
            >
              <PlayIcon className="h-3.5 w-3.5" />
              تشغيل البث
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onRefresh(stream.id)}
            disabled={pending}
            className="h-9 text-[12px]"
            aria-label={`إعادة فحص حالة بث ${stream.mosqueName}`}
          >
            {pending ? (
              <Spinner className="h-3.5 w-3.5" />
            ) : (
              <RefreshIcon className="h-3.5 w-3.5" />
            )}
            إعادة الفحص
          </Button>

          <a
            href={watchHref}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 px-1 py-1.5 text-[12px] font-semibold text-navy-900 transition-colors hover:text-gold-700"
          >
            {status && (status.state === "live" || status.state === "restricted")
              ? "المشاهدة على يوتيوب"
              : "القناة الرسمية على يوتيوب"}
            <ExternalIcon className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 text-[10px] leading-relaxed text-muted">
          <span>المصدر: {stream.source.name}</span>
          <span>آخر تحديث للسجل: {formatUpdatedAtAr(stream.updatedAt)}</span>
        </div>
      </div>
    </article>
  );
}
