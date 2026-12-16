"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { usePlayer } from "./audio-provider";
import { PlayerControls, PlayerProgress } from "./player-controls";
import {
  ChevronIcon,
  MuteIcon,
  QueueIcon,
  VolumeIcon,
  HeartIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function MiniPlayer() {
  const player = usePlayer();
  const [expanded, setExpanded] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const panelId = useId();

  if (!player.current) return null;

  const track = player.current;

  return (
    <>
      <div aria-hidden className="h-24 sm:h-28" />
      <div className="fixed inset-x-0 bottom-0 z-50 px-2 pb-2 sm:px-4 sm:pb-4">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-xl border border-white/10 bg-navy-900/95 text-white shadow-lift backdrop-blur-xl">
          <div
            id={panelId}
            className={cn(
              "grid transition-[grid-template-rows] duration-300 ease-out",
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
            aria-hidden={!expanded}
            inert={!expanded}
          >
            <div className="overflow-hidden">
              <div className="max-h-[52vh] overflow-y-auto border-b border-white/10">
                <div className="flex items-center justify-between gap-3 px-4 pt-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm font-bold">قائمة التشغيل</h3>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] tabular-nums text-white/60">
                      {player.queue.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={player.clearQueue}
                      className="rounded-md px-2 py-1 text-[11.5px] text-white/55 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      إفراغ
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpanded(false)}
                      aria-label="إغلاق قائمة التشغيل"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <ChevronIcon className="h-4 w-4 rotate-[-90deg]" />
                    </button>
                  </div>
                </div>

                <ol className="mt-2 px-2 pb-2">
                  {player.queue.map((item, index) => {
                    const active = index === player.index;
                    return (
                      <li key={`${item.url}-${index}`}>
                        <div
                          className={cn(
                            "group flex items-center gap-2 rounded-lg px-2 py-2 transition-colors",
                            active ? "bg-white/10" : "hover:bg-white/[0.06]",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              active ? player.toggle() : player.playTrack(item, player.queue)
                            }
                            className="flex min-w-0 flex-1 items-center gap-3 text-start"
                            aria-current={active ? "true" : undefined}
                          >
                            <span
                              className={cn(
                                "w-5 shrink-0 text-center text-[11px] tabular-nums",
                                active ? "text-gold-300" : "text-white/35",
                              )}
                            >
                              {index + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "block truncate text-[13px]",
                                  active ? "font-semibold text-gold-200" : "text-white/85",
                                )}
                              >
                                سورة {item.surahName}
                              </span>
                              <span className="block truncate text-[10.5px] text-white/65">
                                {item.reciterName} — {item.moshafName}
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => player.removeFromQueue(index)}
                            aria-label={`إزالة سورة ${item.surahName} من القائمة`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white/35 opacity-0 transition-all hover:bg-white/10 hover:text-white focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <div className="border-t border-white/10 px-4 py-4">
                  <h4 className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-white/60">
                    قوائم التشغيل المحفوظة
                  </h4>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      player.createPlaylist(playlistName);
                      setPlaylistName("");
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={playlistName}
                      onChange={(event) => setPlaylistName(event.target.value)}
                      placeholder="اسم قائمة جديدة…"
                      maxLength={60}
                      className="h-9 min-w-0 flex-1 rounded-md border border-white/15 bg-white/5 px-3 text-[12.5px] text-white placeholder:text-white/50 focus:border-gold-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!playlistName.trim()}
                      className="h-9 shrink-0 rounded-md bg-gold-500 px-3 text-[12px] font-bold text-navy-950 transition-colors hover:bg-gold-400 disabled:opacity-40"
                    >
                      إنشاء
                    </button>
                  </form>

                  {player.playlists.length === 0 ? (
                    <p className="mt-3 text-[11.5px] text-white/60">
                      لا توجد قوائم بعد. أنشئ قائمة ثم أضف المقاطع إليها.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {player.playlists.map((playlist) => (
                        <li
                          key={playlist.id}
                          className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-2 py-2"
                        >
                          <button
                            type="button"
                            onClick={() => player.playPlaylist(playlist.id)}
                            disabled={playlist.tracks.length === 0}
                            className="min-w-0 flex-1 text-start text-[12.5px] text-white/85 disabled:opacity-40"
                          >
                            <span className="block truncate font-medium">{playlist.name}</span>
                            <span className="block text-[10.5px] text-white/60">
                              {playlist.tracks.length} مقطع
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => player.addCurrentToPlaylist(playlist.id)}
                            aria-label={`إضافة المقطع الحالي إلى ${playlist.name}`}
                            className="inline-flex h-7 items-center rounded-md border border-white/15 px-2 text-[10.5px] text-white/70 transition-colors hover:border-gold-400 hover:text-gold-300"
                          >
                            + الحالي
                          </button>
                          <button
                            type="button"
                            onClick={() => player.deletePlaylist(playlist.id)}
                            aria-label={`حذف قائمة ${playlist.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 sm:gap-3 sm:p-3">
            <div className="shrink-0">
              <PlayerControls />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Link
                  href={`/quran/${track.reciterId}`}
                  className="truncate text-[13px] font-semibold text-white transition-colors hover:text-gold-300 sm:text-[13.5px]"
                >
                  سورة {track.surahName}
                </Link>
                <span aria-hidden className="hidden text-white/25 sm:inline">•</span>
                <span className="hidden truncate text-[11.5px] text-white/55 sm:inline">
                  {track.reciterName} — {track.moshafName}
                </span>
              </div>

              {player.error ? (
                <p className="mt-1 truncate text-[11px] text-amber-300" role="status">
                  {player.error}
                </p>
              ) : (
                <PlayerProgress className="mt-1.5" />
              )}
            </div>

            <div className="hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={player.toggleMute}
                aria-label={player.muted ? "إلغاء كتم الصوت" : "كتم الصوت"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                {player.muted ? <MuteIcon className="h-4 w-4" /> : <VolumeIcon className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((player.muted ? 0 : player.volume) * 100)}
                onChange={(event) => player.setVolume(Number(event.target.value) / 100)}
                aria-label="مستوى الصوت"
                className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/20 accent-gold-400"
              />
            </div>

            <button
              type="button"
              onClick={() => player.toggleFavoriteSurah(track.surahId)}
              aria-label={player.isFavoriteSurah(track.surahId) ? "إزالة السورة من المفضلة" : "إضافة السورة إلى المفضلة"}
              aria-pressed={player.isFavoriteSurah(track.surahId)}
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-white/10",
                player.isFavoriteSurah(track.surahId) ? "text-gold-300" : "text-white/55",
              )}
            >
              <HeartIcon filled={player.isFavoriteSurah(track.surahId)} className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls={panelId}
              aria-label={expanded ? "إخفاء قائمة التشغيل" : "عرض قائمة التشغيل"}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] transition-colors",
                expanded ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10 hover:text-white",
              )}
            >
              <QueueIcon className="h-4 w-4" />
              <span className="hidden sm:inline">القائمة</span>
              <ChevronIcon
                className={cn("h-3.5 w-3.5 transition-transform", expanded ? "rotate-90" : "-rotate-90")}
              />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
