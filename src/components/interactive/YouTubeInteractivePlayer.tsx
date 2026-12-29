import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { BookOpen, PlayCircle, RotateCcw } from 'lucide-react';
import { toYoutubeWatchUrl } from '../../utils/youtube';

interface YTPlayerInstance {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    config: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (ev: { target: YTPlayerInstance }) => void;
        onStateChange?: (ev: { data: number; target: YTPlayerInstance }) => void;
        onError?: (ev: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTGlobal> | null = null;

function loadYouTubeIframeApi(timeoutMs = 10000): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window tidak tersedia.'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTGlobal>((resolve, reject) => {
    let settled = false;
    const finish = (err?: Error, yt?: YTGlobal) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (err) {
        ytApiPromise = null; // allow retry
        reject(err);
      } else if (yt) {
        resolve(yt);
      }
    };

    const timerId = window.setTimeout(() => {
      finish(new Error('YouTube Player API melebihi batas waktu muat.'));
    }, timeoutMs);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      if (window.YT && typeof window.YT.Player === 'function') {
        finish(undefined, window.YT);
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => finish(new Error('Skrip YouTube gagal dimuat.'));
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

export interface YouTubeInteractivePlayerHandle {
  play: () => void;
  pause: () => void;
  seekTo: (seconds: number, autoPlay?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  focusPlayer: () => void;
}

interface YouTubeInteractivePlayerProps {
  videoId: string;
  videoUrl: string;
  videoTitle: string;
  onTimeTick?: (prevSeconds: number, currSeconds: number) => void;
  onPause?: (currentSeconds: number) => void;
  onPlay?: (currentSeconds: number) => void;
  onEnded?: (durationSeconds: number) => void;
  onDurationReady?: (durationSeconds: number) => void;
  onMaterialLinkClick?: () => void;
}

export const YouTubeInteractivePlayer = React.forwardRef<
  YouTubeInteractivePlayerHandle,
  YouTubeInteractivePlayerProps
>(function YouTubeInteractivePlayer(
  {
    videoId,
    videoUrl,
    videoTitle,
    onTimeTick,
    onPause,
    onPlay,
    onEnded,
    onDurationReady,
    onMaterialLinkClick,
  },
  ref
) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const lastTimeRef = useRef(0);
  const pollTimerRef = useRef<number | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // Keep latest callbacks in refs so player never tears down on parent re-render
  const callbacksRef = useRef({ onTimeTick, onPause, onPlay, onEnded, onDurationReady });
  callbacksRef.current = { onTimeTick, onPause, onPlay, onEnded, onDurationReady };

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const startPolling = () => {
    stopPolling();
    pollTimerRef.current = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const curr = player.getCurrentTime();
        if (!Number.isFinite(curr)) return;
        const prev = lastTimeRef.current;
        if (Math.abs(curr - prev) >= 0.05) {
          lastTimeRef.current = curr;
          callbacksRef.current.onTimeTick?.(prev, curr);
        }
      } catch {
        // Ignore transient YouTube API read errors while buffering
      }
    }, 250);
  };

  useImperativeHandle(ref, () => ({
    play: () => {
      try {
        playerRef.current?.playVideo();
      } catch {
        // Ignore
      }
    },
    pause: () => {
      try {
        playerRef.current?.pauseVideo();
      } catch {
        // Ignore
      }
    },
    seekTo: (seconds: number, autoPlay = false) => {
      try {
        const clamped = Math.max(0, seconds);
        lastTimeRef.current = clamped;
        playerRef.current?.seekTo(clamped, true);
        if (autoPlay) {
          playerRef.current?.playVideo();
        }
      } catch {
        // Ignore
      }
    },
    getCurrentTime: () => {
      try {
        const val = playerRef.current?.getCurrentTime();
        return Number.isFinite(val) ? Number(val) : lastTimeRef.current;
      } catch {
        return lastTimeRef.current;
      }
    },
    getDuration: () => {
      try {
        const val = playerRef.current?.getDuration();
        return Number.isFinite(val) ? Number(val) : 0;
      } catch {
        return 0;
      }
    },
    focusPlayer: () => {
      wrapperRef.current?.focus();
    },
  }));

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    lastTimeRef.current = 0;

    loadYouTubeIframeApi(10000)
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        // Fresh container child for YouTube API replacement
        hostRef.current.innerHTML = '';
        const mountEl = document.createElement('div');
        mountEl.className = 'w-full h-full';
        hostRef.current.appendChild(mountEl);

        const origin =
          typeof window !== 'undefined' && window.location.origin !== 'null'
            ? window.location.origin
            : undefined;

        const playerVars: Record<string, string | number> = {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          iv_load_policy: 3,
        };
        if (origin) {
          playerVars.origin = origin;
        }

        const instance = new YT.Player(mountEl, {
          videoId,
          playerVars,
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              playerRef.current = ev.target;
              setStatus('ready');
              const dur = ev.target.getDuration?.() ?? 0;
              if (Number.isFinite(dur) && dur > 0) {
                callbacksRef.current.onDurationReady?.(dur);
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const state = ev.data;
              const curr = ev.target.getCurrentTime?.() ?? lastTimeRef.current;
              const dur = ev.target.getDuration?.() ?? 0;
              if (Number.isFinite(dur) && dur > 0) {
                callbacksRef.current.onDurationReady?.(dur);
              }
              if (state === 1) {
                // PLAYING
                lastTimeRef.current = Number.isFinite(curr) ? curr : lastTimeRef.current;
                callbacksRef.current.onPlay?.(lastTimeRef.current);
                startPolling();
              } else if (state === 2) {
                // PAUSED
                stopPolling();
                if (Number.isFinite(curr)) lastTimeRef.current = curr;
                callbacksRef.current.onPause?.(lastTimeRef.current);
              } else if (state === 0) {
                // ENDED
                stopPolling();
                const finalSec = Number.isFinite(dur) && dur > 0 ? dur : lastTimeRef.current;
                lastTimeRef.current = finalSec;
                callbacksRef.current.onEnded?.(finalSec);
              } else {
                stopPolling();
              }
            },
            onError: () => {
              if (cancelled) return;
              stopPolling();
              setStatus('error');
            },
          },
        });
        playerRef.current = instance;
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
      stopPolling();
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown errors from unloaded iframe
      }
      playerRef.current = null;
    };
  }, [videoId, reloadNonce]);

  const watchUrl = toYoutubeWatchUrl(videoUrl);

  return (
    <div
      ref={wrapperRef}
      tabIndex={-1}
      aria-label={`Pemutar video: ${videoTitle}`}
      className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-sky-200/80 shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
    >
      {/* YouTube mounts strictly inside hostRef; no click overlays on top of native controls */}
      <div
        ref={hostRef}
        className={`w-full h-full ${status === 'error' ? 'hidden' : 'block'}`}
      />

      {status === 'loading' && (
        <div
          aria-live="polite"
          className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-2 bg-slate-900/90 text-white px-4 text-center"
        >
          <PlayCircle className="w-9 h-9 text-sky-300 animate-pulse" />
          <p className="text-sm font-semibold">Menyiapkan video pembelajaran…</p>
        </div>
      )}

      {status === 'error' && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-sky-50 via-white to-amber-50 p-5 text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <PlayCircle className="w-6 h-6" />
          </div>
          <p className="text-sm sm:text-base font-semibold text-slate-900 max-w-md leading-relaxed">
            Video belum bisa diputar. Coba muat ulang, atau lanjut membaca materi bab ini.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Coba Lagi</span>
            </button>
            {onMaterialLinkClick && (
              <button
                type="button"
                onClick={onMaterialLinkClick}
                className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-700" />
                <span>Baca Materi Bab</span>
              </button>
            )}
            {watchUrl && (
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                <span>Buka di YouTube</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
