"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Track } from "@/lib/types";

const STORAGE_KEY = "nur.player.v1";

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

interface PlayerState {
  queue: Track[];
  index: number;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
  favorites: { reciters: number[]; surahs: number[] };
  playlists: Playlist[];
}

interface PlayerApi extends PlayerState {
  current: Track | null;
  playTrack: (track: Track, queue?: Track[]) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleFavoriteReciter: (id: number) => void;
  toggleFavoriteSurah: (id: number) => void;
  isFavoriteReciter: (id: number) => boolean;
  isFavoriteSurah: (id: number) => boolean;
  createPlaylist: (name: string) => void;
  deletePlaylist: (id: string) => void;
  addCurrentToPlaylist: (playlistId: string) => void;
  removeFromPlaylist: (playlistId: string, index: number) => void;
  playPlaylist: (id: string) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
}

const initialState: PlayerState = {
  queue: [],
  index: 0,
  isPlaying: false,
  volume: 0.85,
  muted: false,
  currentTime: 0,
  duration: 0,
  error: null,
  favorites: { reciters: [], surahs: [] },
  playlists: [],
};

const PlayerContext = createContext<PlayerApi | null>(null);

interface PersistedShape {
  queue?: Track[];
  index?: number;
  volume?: number;
  muted?: boolean;
  favorites?: { reciters?: number[]; surahs?: number[] };
  playlists?: Playlist[];
  position?: number;
}

function sanitizePlaylist(value: unknown): Playlist | null {
  if (!value || typeof value !== "object") return null;
  const playlist = value as Playlist;
  if (typeof playlist.id !== "string" || typeof playlist.name !== "string") return null;
  if (!Array.isArray(playlist.tracks)) return null;
  return {
    id: playlist.id,
    name: playlist.name.slice(0, 60),
    tracks: playlist.tracks.filter((track) => Boolean(track?.url)),
  };
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PlayerState>(initialState);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resumePositionRef = useRef(0);
  const restoredRef = useRef(false);
  const lastPersistRef = useRef(0);

  const current = state.queue[state.index] ?? null;

  const persist = useCallback(
    (position?: number) => {
      if (!restoredRef.current) return;
      try {
        const payload: PersistedShape = {
          queue: state.queue.slice(0, 120),
          index: state.index,
          volume: state.volume,
          muted: state.muted,
          favorites: state.favorites,
          playlists: state.playlists,
          position: position ?? state.currentTime,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        /* التخزين المحلي غير متاح — نتجاهل بهدوء */
      }
    },
    [state.queue, state.index, state.volume, state.muted, state.favorites, state.playlists, state.currentTime],
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as PersistedShape;
        resumePositionRef.current = Number(saved.position) || 0;
        setState((prev) => ({
          ...prev,
          queue: Array.isArray(saved.queue) ? saved.queue.filter((track) => Boolean(track?.url)) : [],
          index: Number.isInteger(saved.index) ? Math.max(0, Number(saved.index)) : 0,
          volume: typeof saved.volume === "number" ? Math.min(1, Math.max(0, saved.volume)) : 0.85,
          muted: Boolean(saved.muted),
          favorites: {
            reciters: Array.isArray(saved.favorites?.reciters) ? saved.favorites.reciters : [],
            surahs: Array.isArray(saved.favorites?.surahs) ? saved.favorites.surahs : [],
          },
          playlists: Array.isArray(saved.playlists)
            ? saved.playlists.map(sanitizePlaylist).filter((item): item is Playlist => Boolean(item))
            : [],
        }));
      }
    } catch {
      /* بيانات محفوظة تالفة — نتجاهل */
    }
    restoredRef.current = true;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.dataset.trackUrl === current.url) return;
    audio.dataset.trackUrl = current.url;
    audio.src = current.url;
    audio.load();
    setState((prev) => ({ ...prev, currentTime: 0, duration: 0, error: null }));
  }, [current]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = state.muted ? 0 : state.volume;
  }, [state.volume, state.muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;

    if (state.isPlaying) {
      const promise = audio.play();
      if (promise) {
        promise.catch(() => {
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            error: "تعذّر تشغيل الصوت. قد يمنع المتصفح التشغيل التلقائي حتى تضغط الزر.",
          }));
        });
      }
    } else {
      audio.pause();
    }
  }, [state.isPlaying, current]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !current) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: `سورة ${current.surahName}`,
      artist: current.reciterName,
      album: current.moshafName,
    });

    navigator.mediaSession.setActionHandler("play", () => {
      setState((prev) => ({ ...prev, isPlaying: true }));
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      setState((prev) => ({ ...prev, isPlaying: false }));
    });
    navigator.mediaSession.setActionHandler("previoustrack", () => {
      setState((prev) =>
        prev.index > 0 ? { ...prev, index: prev.index - 1, isPlaying: true } : prev,
      );
    });
    navigator.mediaSession.setActionHandler("nexttrack", () => {
      setState((prev) =>
        prev.index < prev.queue.length - 1
          ? { ...prev, index: prev.index + 1, isPlaying: true }
          : { ...prev, isPlaying: false },
      );
    });
  }, [current]);

  useEffect(() => {
    if (!restoredRef.current || !state.isPlaying) return;
    const now = Date.now();
    if (now - lastPersistRef.current > 5000) {
      lastPersistRef.current = now;
      persist();
    }
  }, [state.currentTime, state.isPlaying, persist]);

  useEffect(() => {
    if (!restoredRef.current) return;
    persist();
  }, [
    state.index,
    state.playlists,
    state.favorites,
    state.muted,
    state.volume,
    state.isPlaying,
    persist,
  ]);

  const playTrack = useCallback((track: Track, queue?: Track[]) => {
    setState((prev) => {
      const containsCurrent = prev.queue.some((item) => item.url === track.url);
      const list =
        queue && queue.length > 0 ? queue : containsCurrent ? prev.queue : [track];
      const index = list.findIndex((item) => item.url === track.url);
      return {
        ...prev,
        queue: list,
        index: index >= 0 ? index : 0,
        isPlaying: true,
        error: null,
      };
    });
    resumePositionRef.current = 0;
  }, []);

  const toggle = useCallback(() => {
    setState((prev) => {
      if (!prev.queue.length) return prev;
      return { ...prev, isPlaying: !prev.isPlaying, error: null };
    });
  }, []);

  const next = useCallback(() => {
    setState((prev) => {
      if (prev.index >= prev.queue.length - 1) return { ...prev, isPlaying: false };
      return { ...prev, index: prev.index + 1, isPlaying: true, error: null };
    });
  }, []);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 5) {
      audio.currentTime = 0;
      setState((p) => ({ ...p, currentTime: 0 }));
      return;
    }
    setState((p) => (p.index > 0 ? { ...p, index: p.index - 1, isPlaying: true } : p));
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = time;
    setState((p) => ({ ...p, currentTime: time }));
  }, []);

  const setVolume = useCallback((value: number) => {
    setState((p) => ({ ...p, volume: Math.min(1, Math.max(0, value)), muted: value === 0 ? p.muted : false }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((p) => ({ ...p, muted: !p.muted }));
  }, []);

  const toggleFavoriteReciter = useCallback((id: number) => {
    setState((p) => {
      const exists = p.favorites.reciters.includes(id);
      return {
        ...p,
        favorites: {
          ...p.favorites,
          reciters: exists
            ? p.favorites.reciters.filter((item) => item !== id)
            : [...p.favorites.reciters, id],
        },
      };
    });
  }, []);

  const toggleFavoriteSurah = useCallback((id: number) => {
    setState((p) => {
      const exists = p.favorites.surahs.includes(id);
      return {
        ...p,
        favorites: {
          ...p.favorites,
          surahs: exists
            ? p.favorites.surahs.filter((item) => item !== id)
            : [...p.favorites.surahs, id],
        },
      };
    });
  }, []);

  const createPlaylist = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 60);
    if (!trimmed) return;
    setState((p) => ({
      ...p,
      playlists: [
        ...p.playlists,
        { id: `pl_${Date.now().toString(36)}`, name: trimmed, tracks: [] },
      ],
    }));
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setState((p) => ({ ...p, playlists: p.playlists.filter((item) => item.id !== id) }));
  }, []);

  const addCurrentToPlaylist = useCallback((playlistId: string) => {
    setState((p) => {
      const track = p.queue[p.index];
      if (!track) return p;
      return {
        ...p,
        playlists: p.playlists.map((playlist) =>
          playlist.id === playlistId &&
          !playlist.tracks.some((item) => item.url === track.url)
            ? { ...playlist, tracks: [...playlist.tracks, track] }
            : playlist,
        ),
      };
    });
  }, []);

  const removeFromPlaylist = useCallback((playlistId: string, index: number) => {
    setState((p) => ({
      ...p,
      playlists: p.playlists.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, tracks: playlist.tracks.filter((_, i) => i !== index) }
          : playlist,
      ),
    }));
  }, []);

  const playPlaylist = useCallback((id: string) => {
    setState((p) => {
      const playlist = p.playlists.find((item) => item.id === id);
      if (!playlist || playlist.tracks.length === 0) return p;
      return { ...p, queue: playlist.tracks, index: 0, isPlaying: true, error: null };
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState((p) => {
      if (index < 0 || index >= p.queue.length) return p;
      const queue = p.queue.filter((_, i) => i !== index);
      if (queue.length === 0) return { ...p, queue, index: 0, isPlaying: false };
      const nextIndex = index < p.index ? p.index - 1 : p.index >= queue.length ? queue.length - 1 : p.index;
      return { ...p, queue, index: nextIndex };
    });
  }, []);

  const clearQueue = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.dataset.trackUrl = "";
    }
    setState((p) => ({ ...p, queue: [], index: 0, isPlaying: false, currentTime: 0, duration: 0 }));
  }, []);

  const api = useMemo<PlayerApi>(
    () => ({
      ...state,
      current,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleFavoriteReciter,
      toggleFavoriteSurah,
      isFavoriteReciter: (id: number) => state.favorites.reciters.includes(id),
      isFavoriteSurah: (id: number) => state.favorites.surahs.includes(id),
      createPlaylist,
      deletePlaylist,
      addCurrentToPlaylist,
      removeFromPlaylist,
      playPlaylist,
      removeFromQueue,
      clearQueue,
    }),
    [
      state,
      current,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleFavoriteReciter,
      toggleFavoriteSurah,
      createPlaylist,
      deletePlaylist,
      addCurrentToPlaylist,
      removeFromPlaylist,
      playPlaylist,
      removeFromQueue,
      clearQueue,
    ],
  );

  return (
    <PlayerContext.Provider value={api}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          const audio = audioRef.current;
          if (!audio) return;
          setState((p) => ({ ...p, currentTime: audio.currentTime }));
        }}
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          if (!audio) return;
          setState((p) => ({ ...p, duration: audio.duration || 0 }));
          if (resumePositionRef.current > 0 && Number.isFinite(audio.duration)) {
            audio.currentTime = Math.min(resumePositionRef.current, Math.max(0, audio.duration - 1));
            resumePositionRef.current = 0;
          }
        }}
        onEnded={() => {
          setState((p) =>
            p.index < p.queue.length - 1
              ? { ...p, index: p.index + 1, isPlaying: true }
              : { ...p, isPlaying: false },
          );
        }}
        onError={() => {
          setState((p) => ({
            ...p,
            isPlaying: false,
            error: "تعذّر تحميل الملف الصوتي لهذه السورة من المصدر. جرّب سورة أخرى أو تحقّق من الاتصال.",
          }));
        }}
        onPlay={() => setState((p) => (p.isPlaying ? p : { ...p, isPlaying: true }))}
        onPause={() => setState((p) => (p.isPlaying ? { ...p, isPlaying: false } : p))}
        className="hidden"
        aria-hidden
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerApi {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer يجب أن يُستخدم داخل AudioProvider");
  return context;
}
