import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Play,
  PlayCircle,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import {
  fetchChapterInteractiveData,
  isLikelyNetworkError,
  markVideoCheckpointSkipped,
  saveVideoWatchProgress,
  submitVideoCheckpointAnswer,
} from '../../lib/interactiveApi';
import { playCorrectChime, playGentleWrongTone } from '../../lib/interactiveAudio';
import {
  applyReduceMotionClass,
  loadInteractivePrefs,
  loadPendingCheckpointQueue,
  prefersSystemReducedMotion,
  removePendingCheckpointAnswerLocal,
  saveInteractivePrefs,
  savePendingCheckpointAnswerLocal,
} from '../../lib/interactivePrefs';
import {
  findSkippedBySeekCheckpoints,
  findTriggeredCheckpoint,
  formatTimeMMSS,
  getCheckpointChipDisplay,
  isCheckpointApproaching,
  summarizeCheckpointProgress,
} from '../../utils/interactiveVideo';
import { extractYoutubeVideoId, toYoutubeEmbedUrl, toYoutubeWatchUrl } from '../../utils/youtube';
import { BadgeVisual } from '../ui/BadgeVisual';
import { InteractiveCheckpointCard } from './InteractiveCheckpointCard';
import { QuickChallengeModal } from './QuickChallengeModal';
import {
  YouTubeInteractivePlayer,
  type YouTubeInteractivePlayerHandle,
} from './YouTubeInteractivePlayer';
import type {
  ChapterInteractivePayload,
  CheckpointSubmitResponse,
  InteractivePreferences,
  ManagedVideoCheckpoint,
  PendingCheckpointAnswer,
  StudentCheckpointProgress,
  StudentVideoCheckpoint,
  UnlockedBadgeRef,
} from '../../types/interactiveVideo';

interface ChapterInteractiveVideoProps {
  userId?: string | null;
  chapterId: string;
  chapterOrderIndex: number;
  chapterTitle: string;
  videoUrl?: string | null;
  videoTitle?: string | null;
  onJumpToMaterial?: () => void;
  /** Preview mode for Admin Master / Teacher — saves zero progress to server */
  previewMode?: boolean;
  previewCheckpoints?: ManagedVideoCheckpoint[];
}

export function ChapterInteractiveVideo({
  userId,
  chapterId,
  chapterOrderIndex,
  chapterTitle,
  videoUrl,
  videoTitle,
  onJumpToMaterial,
  previewMode = false,
  previewCheckpoints,
}: ChapterInteractiveVideoProps) {
  const videoId = extractYoutubeVideoId(videoUrl);
  const embedUrl = toYoutubeEmbedUrl(videoUrl);
  const watchUrl = toYoutubeWatchUrl(videoUrl);
  const resolvedTitle = videoTitle || `Pembahasan Bab ${chapterOrderIndex}: ${chapterTitle}`;

  const playerRef = useRef<YouTubeInteractivePlayerHandle | null>(null);
  const lastSavedAtRef = useRef<number>(0);
  const latestPosRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  const videoCompletedRef = useRef<boolean>(false);
  const skippedInSessionRef = useRef<Set<string>>(new Set());

  const [loading, setLoading] = useState(!previewMode);
  const [data, setData] = useState<ChapterInteractivePayload | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [currentTimeSeconds, setCurrentTimeSeconds] = useState<number>(0);
  const [activeCheckpointId, setActiveCheckpointId] = useState<string | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [resumePromptDismissed, setResumePromptDismissed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [pendingAnswers, setPendingAnswers] = useState<PendingCheckpointAnswer[]>([]);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<UnlockedBadgeRef[]>([]);
  const [challengeOpen, setChallengeOpen] = useState(false);

  const [prefs, setPrefs] = useState<InteractivePreferences>(() => loadInteractivePrefs(userId));
  const systemReduced = prefersSystemReducedMotion();
  const effectiveReduceMotion = prefs.reduceMotion || systemReduced;

  // Apply reduce-motion CSS class when preferences load or change
  useEffect(() => {
    if (!previewMode) {
      applyReduceMotionClass(prefs.reduceMotion);
    }
  }, [prefs.reduceMotion, previewMode]);

  useEffect(() => {
    setPrefs(loadInteractivePrefs(userId));
    if (!previewMode) {
      setPendingAnswers(loadPendingCheckpointQueue(userId, chapterId));
    }
  }, [userId, chapterId, previewMode]);

  // Reset transient state on chapter change
  useEffect(() => {
    setActiveCheckpointId(null);
    setVideoEnded(false);
    setResumePromptDismissed(false);
    setOfflineError(null);
    setNewlyUnlockedBadges([]);
    setCurrentTimeSeconds(0);
    setDurationSeconds(0);
    latestPosRef.current = 0;
    durationRef.current = 0;
    videoCompletedRef.current = false;
    skippedInSessionRef.current = new Set();
  }, [chapterId]);

  // Load interactive data with silent graceful fallback if backend SQL isn't installed yet
  useEffect(() => {
    if (previewMode) {
      setLoading(false);
      return;
    }
    if (!chapterId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchChapterInteractiveData(chapterId)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        if (res.videoProgress) {
          latestPosRef.current = res.videoProgress.lastPositionSeconds || 0;
          if (res.videoProgress.durationSeconds) {
            durationRef.current = res.videoProgress.durationSeconds;
            setDurationSeconds(res.videoProgress.durationSeconds);
          }
          if (res.videoProgress.completed) {
            videoCompletedRef.current = true;
          }
          // Hydrate synced preferences from server if student hasn't overridden locally
          setPrefs((prev) => {
            const merged: InteractivePreferences = {
              focusMode: res.videoProgress?.focusMode ?? prev.focusMode,
              soundEnabled: res.videoProgress?.soundEnabled ?? prev.soundEnabled,
              reduceMotion: res.videoProgress?.reduceMotion ?? prev.reduceMotion,
            };
            saveInteractivePrefs(userId, merged);
            return merged;
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [chapterId, previewMode, userId]);

  const activeCheckpoints = useMemo<StudentVideoCheckpoint[]>(() => {
    if (previewMode) {
      return (previewCheckpoints ?? [])
        .filter((cp) => cp.isActive)
        .sort((a, b) => a.timestampSeconds - b.timestampSeconds)
        .map((cp) => ({
          id: cp.id,
          chapterId: cp.chapterId,
          schoolId: cp.schoolId,
          timestampSeconds: cp.timestampSeconds,
          prompt: cp.prompt,
          options: cp.options,
          isActive: cp.isActive,
        }));
    }
    return (data?.checkpoints ?? [])
      .filter((cp) => cp.isActive)
      .sort((a, b) => a.timestampSeconds - b.timestampSeconds);
  }, [previewMode, previewCheckpoints, data?.checkpoints]);

  const previewMetaById = useMemo(() => {
    const map: Record<string, ManagedVideoCheckpoint> = {};
    if (previewMode && previewCheckpoints) {
      for (const cp of previewCheckpoints) map[cp.id] = cp;
    }
    return map;
  }, [previewMode, previewCheckpoints]);

  const progressByCheckpointId = data?.progressByCheckpointId ?? {};

  const answeredIds = useMemo(() => {
    const s = new Set<string>();
    for (const cp of activeCheckpoints) {
      const st = progressByCheckpointId[cp.id]?.status;
      if (st === 'correct' || st === 'wrong') s.add(cp.id);
    }
    return s;
  }, [activeCheckpoints, progressByCheckpointId]);

  const summary = useMemo(
    () => summarizeCheckpointProgress(activeCheckpoints, progressByCheckpointId),
    [activeCheckpoints, progressByCheckpointId]
  );

  const canStartQuickChallenge = !previewMode && Boolean(data?.canStartQuickChallenge);
  const interactiveAvailable = previewMode || Boolean(data?.available);

  const persistProgress = useCallback(
    (overrides?: {
      lastPositionSeconds?: number;
      completed?: boolean;
      nextPrefs?: InteractivePreferences;
    }) => {
      if (previewMode || !data?.available) return;
      const p = overrides?.nextPrefs ?? prefs;
      void saveVideoWatchProgress(chapterId, {
        lastPositionSeconds: Math.max(
          0,
          Math.floor(overrides?.lastPositionSeconds ?? latestPosRef.current)
        ),
        durationSeconds:
          durationRef.current > 0 ? Math.floor(durationRef.current) : null,
        completed: overrides?.completed ?? videoCompletedRef.current,
        focusMode: p.focusMode,
        soundEnabled: p.soundEnabled,
        reduceMotion: p.reduceMotion,
      });
    },
    [previewMode, data?.available, chapterId, prefs]
  );

  // Save last watch position on unmount
  useEffect(() => {
    return () => {
      if (!previewMode && data?.available && latestPosRef.current > 0) {
        void saveVideoWatchProgress(chapterId, {
          lastPositionSeconds: Math.floor(latestPosRef.current),
          durationSeconds: durationRef.current > 0 ? Math.floor(durationRef.current) : null,
          completed: videoCompletedRef.current,
        });
      }
    };
  }, [previewMode, data?.available, chapterId]);

  const updatePref = (patch: Partial<InteractivePreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveInteractivePrefs(userId, next);
      persistProgress({ nextPrefs: next });
      return next;
    });
  };

  const handleTimeTick = useCallback(
    (prevSec: number, currSec: number) => {
      latestPosRef.current = currSec;
      setCurrentTimeSeconds(currSec);

      // Periodically save position every ~10 seconds
      const now = Date.now();
      if (now - lastSavedAtRef.current >= 10000) {
        lastSavedAtRef.current = now;
        persistProgress({ lastPositionSeconds: currSec });
      }

      if (activeCheckpoints.length === 0) return;

      // Mark checkpoints jumped over by seeking as skipped cleanly (no modal stacking)
      const jumped = findSkippedBySeekCheckpoints({
        checkpoints: activeCheckpoints,
        prevTimeSeconds: prevSec,
        currTimeSeconds: currSec,
        answeredIds,
      });
      if (jumped.length > 0) {
        for (const cp of jumped) {
          skippedInSessionRef.current.add(cp.id);
          if (!previewMode) {
            void markVideoCheckpointSkipped(cp.id);
            setData((prev) => {
              if (!prev) return prev;
              const existing = prev.progressByCheckpointId[cp.id];
              if (existing && (existing.status === 'correct' || existing.status === 'wrong')) {
                return prev;
              }
              return {
                ...prev,
                progressByCheckpointId: {
                  ...prev.progressByCheckpointId,
                  [cp.id]: {
                    checkpointId: cp.id,
                    status: 'skipped',
                    attemptsCount: existing?.attemptsCount ?? 0,
                    lastSelectedOptionKey: null,
                    correctOptionKey: null,
                    explanation: null,
                    updatedAt: new Date().toISOString(),
                  },
                },
              };
            });
          }
        }
      }

      if (activeCheckpointId) return;

      const triggered = findTriggeredCheckpoint({
        checkpoints: activeCheckpoints,
        prevTimeSeconds: prevSec,
        currTimeSeconds: currSec,
        answeredIds,
        skippedInSessionIds: skippedInSessionRef.current,
        focusMode: prefs.focusMode,
      });
      if (triggered) {
        playerRef.current?.pause();
        setOfflineError(null);
        setActiveCheckpointId(triggered.id);
      }
    },
    [activeCheckpoints, answeredIds, activeCheckpointId, prefs.focusMode, persistProgress, previewMode]
  );

  const handlePause = useCallback(
    (currSec: number) => {
      latestPosRef.current = currSec;
      lastSavedAtRef.current = Date.now();
      persistProgress({ lastPositionSeconds: currSec });
    },
    [persistProgress]
  );

  const handleEnded = useCallback(
    (durSec: number) => {
      videoCompletedRef.current = true;
      latestPosRef.current = durSec;
      setVideoEnded(true);
      persistProgress({ lastPositionSeconds: durSec, completed: true });
    },
    [persistProgress]
  );

  const handleSubmitCheckpoint = async (
    checkpoint: StudentVideoCheckpoint,
    selectedOptionKey: string
  ): Promise<CheckpointSubmitResponse | null> => {
    setSubmitting(true);
    setOfflineError(null);
    try {
      const res = await submitVideoCheckpointAnswer(checkpoint.id, selectedOptionKey);
      // Remove from local pending queue if it was queued offline
      const nextQueue = removePendingCheckpointAnswerLocal(userId, checkpoint.id);
      setPendingAnswers(nextQueue.filter((item) => item.chapterId === chapterId));

      // Update local state progress
      setData((prev) => {
        if (!prev) return prev;
        const updatedProgress: StudentCheckpointProgress = {
          checkpointId: checkpoint.id,
          status: res.status,
          attemptsCount: res.attemptsCount,
          lastSelectedOptionKey: selectedOptionKey,
          correctOptionKey: res.correctOptionKey,
          explanation: res.explanation,
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          progressByCheckpointId: {
            ...prev.progressByCheckpointId,
            [checkpoint.id]: updatedProgress,
          },
        };
      });

      if (res.newlyUnlockedBadges && res.newlyUnlockedBadges.length > 0) {
        setNewlyUnlockedBadges((prev) => {
          const seen = new Set(prev.map((b) => b.id));
          return [...prev, ...res.newlyUnlockedBadges!.filter((b) => !seen.has(b.id))];
        });
      }

      if (res.isCorrect) playCorrectChime(prefs.soundEnabled);
      else playGentleWrongTone(prefs.soundEnabled);

      return res;
    } catch (err) {
      if (isLikelyNetworkError(err)) {
        const saved = savePendingCheckpointAnswerLocal(userId, {
          checkpointId: checkpoint.id,
          chapterId,
          selectedOptionKey,
          savedAt: new Date().toISOString(),
        });
        setPendingAnswers(saved.filter((item) => item.chapterId === chapterId));
        setOfflineError(
          'Koneksi terputus. Jawabanmu tersimpan di perangkat ini, tekan Coba Kirim Lagi saat internet kembali.'
        );
      } else {
        setOfflineError(
          (err as Error).message || 'Jawaban belum bisa diperiksa saat ini. Silakan coba lagi.'
        );
      }
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipCheckpoint = (checkpoint: StudentVideoCheckpoint) => {
    skippedInSessionRef.current.add(checkpoint.id);
    setActiveCheckpointId(null);
    setOfflineError(null);

    if (!previewMode) {
      void markVideoCheckpointSkipped(checkpoint.id);
      setData((prev) => {
        if (!prev) return prev;
        const existing = prev.progressByCheckpointId[checkpoint.id];
        if (existing && (existing.status === 'correct' || existing.status === 'wrong')) {
          return prev;
        }
        return {
          ...prev,
          progressByCheckpointId: {
            ...prev.progressByCheckpointId,
            [checkpoint.id]: {
              checkpointId: checkpoint.id,
              status: 'skipped',
              attemptsCount: existing?.attemptsCount ?? 0,
              lastSelectedOptionKey: null,
              correctOptionKey: null,
              explanation: null,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    }

    playerRef.current?.focusPlayer();
    playerRef.current?.play();
  };

  const handleResumeVideo = () => {
    setActiveCheckpointId(null);
    setOfflineError(null);
    playerRef.current?.focusPlayer();
    playerRef.current?.play();
  };

  const handleOpenCheckpointByChip = (cp: StudentVideoCheckpoint) => {
    skippedInSessionRef.current.delete(cp.id);
    setOfflineError(null);
    playerRef.current?.seekTo(cp.timestampSeconds, false);
    playerRef.current?.pause();
    setActiveCheckpointId(cp.id);
  };

  const handleResumeSavedPosition = () => {
    const pos = data?.videoProgress?.lastPositionSeconds ?? 0;
    setResumePromptDismissed(true);
    if (pos > 0) {
      playerRef.current?.seekTo(pos, true);
    }
  };

  if (!videoId || !embedUrl || !watchUrl) return null;

  // Silent fallback: if SQL Stage 1 is not installed yet OR chapter has neither checkpoints nor quick challenge
  if (
    !previewMode &&
    !loading &&
    (!interactiveAvailable || (activeCheckpoints.length === 0 && !canStartQuickChallenge))
  ) {
    return (
      <section
        data-testid="chapter-youtube-section"
        className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-violet-50/70 p-4 sm:p-5 space-y-3.5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sky-700">
                Video Pembahasan Bab {chapterOrderIndex}
              </p>
              <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                {resolvedTitle}
              </h3>
            </div>
          </div>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 text-rose-600" />
            <span>Tonton di YouTube</span>
          </a>
        </div>

        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-sky-200/80 shadow-sm">
          <iframe
            src={embedUrl}
            title={resolvedTitle}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </section>
    );
  }

  const activeCheckpointIdx = activeCheckpoints.findIndex((cp) => cp.id === activeCheckpointId);
  const activeCheckpoint = activeCheckpointIdx >= 0 ? activeCheckpoints[activeCheckpointIdx] : null;
  const activePendingKey = activeCheckpoint
    ? pendingAnswers.find((p) => p.checkpointId === activeCheckpoint.id)?.selectedOptionKey ?? null
    : null;
  const isLastCheckpoint =
    activeCheckpointIdx >= 0 && activeCheckpointIdx === activeCheckpoints.length - 1;

  const savedResumePos = data?.videoProgress?.lastPositionSeconds ?? 0;
  const showResumePrompt =
    !previewMode && !resumePromptDismissed && savedResumePos >= 10 && currentTimeSeconds < 2 && !videoEnded;

  const unfinishedCheckpoints = activeCheckpoints.filter((cp) => {
    const st = progressByCheckpointId[cp.id]?.status;
    return st !== 'correct';
  });

  return (
    <section
      data-testid="chapter-youtube-section"
      className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/85 via-white to-violet-50/75 p-4 sm:p-5 space-y-4 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-sky-700">
                Video Pembahasan Bab {chapterOrderIndex}
              </p>
              {durationSeconds > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTimeMMSS(durationSeconds)}</span>
                </span>
              )}
              {activeCheckpoints.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-100 border border-amber-200 text-amber-950 text-xs font-bold">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>{activeCheckpoints.length} Tantangan di Dalam Video</span>
                </span>
              )}
              {previewMode && (
                <span className="px-2 py-0.5 rounded-lg bg-violet-100 border border-violet-200 text-violet-900 text-xs font-bold">
                  Mode Pratinjau Siswa
                </span>
              )}
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {resolvedTitle}
            </h3>
          </div>
        </div>

        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 text-rose-600" />
          <span>Tonton di YouTube</span>
        </a>
      </div>

      {/* Saved Resume Prompt (no autoplay with sound; student taps to resume) */}
      {showResumePrompt && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-xs sm:text-sm font-medium text-sky-950">
            Kamu terakhir berhenti di menit{' '}
            <strong className="font-mono tabular-nums">{formatTimeMMSS(savedResumePos)}</strong>.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResumeSavedPosition}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Lanjut dari {formatTimeMMSS(savedResumePos)}</span>
            </button>
            <button
              type="button"
              onClick={() => setResumePromptDismissed(true)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Mulai Awal
            </button>
          </div>
        </div>
      )}

      {/* Offline Pending Queue Banner */}
      {!previewMode && pendingAnswers.length > 0 && !activeCheckpoint && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-950">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Ada {pendingAnswers.length} jawaban tersimpan di perangkat ini yang belum terkirim.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const first = activeCheckpoints.find(
                (cp) => cp.id === pendingAnswers[0].checkpointId
              );
              if (first) handleOpenCheckpointByChip(first);
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-bold hover:bg-amber-300 cursor-pointer"
          >
            Buka & Coba Kirim
          </button>
        </div>
      )}

      {/* Official YouTube IFrame Player */}
      <YouTubeInteractivePlayer
        ref={playerRef}
        videoId={videoId}
        videoUrl={videoUrl || watchUrl}
        videoTitle={resolvedTitle}
        onTimeTick={handleTimeTick}
        onPause={handlePause}
        onEnded={handleEnded}
        onDurationReady={(dur) => {
          durationRef.current = dur;
          setDurationSeconds(dur);
        }}
        onMaterialLinkClick={onJumpToMaterial}
      />

      {/* Slide-up Checkpoint Card — keeps video visible above */}
      <InteractiveCheckpointCard
        checkpoint={activeCheckpoint}
        checkpointIndex={activeCheckpointIdx >= 0 ? activeCheckpointIdx + 1 : 1}
        totalCheckpoints={activeCheckpoints.length}
        initialProgress={activeCheckpoint ? progressByCheckpointId[activeCheckpoint.id] : null}
        previewMode={previewMode}
        previewCorrectKey={activeCheckpoint ? previewMetaById[activeCheckpoint.id]?.correctOptionKey ?? null : null}
        previewExplanation={activeCheckpoint ? previewMetaById[activeCheckpoint.id]?.explanation ?? null : null}
        isLastCheckpoint={isLastCheckpoint}
        canOfferQuickChallenge={canStartQuickChallenge}
        soundEnabled={prefs.soundEnabled}
        reduceMotion={effectiveReduceMotion}
        offlinePendingKey={activePendingKey}
        submitting={submitting}
        offlineErrorMessage={offlineError}
        onToggleSound={() => updatePref({ soundEnabled: !prefs.soundEnabled })}
        onSubmit={handleSubmitCheckpoint}
        onSkip={handleSkipCheckpoint}
        onResumeVideo={handleResumeVideo}
        onGoToQuickChallenge={() => {
          setActiveCheckpointId(null);
          setChallengeOpen(true);
        }}
      />

      {/* Controls & Progress Strip */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {activeCheckpoints.length > 0 ? (
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              Checkpoint:{' '}
              <span className="text-emerald-700 tabular-nums">
                {summary.masteredCount} dari {summary.total}
              </span>{' '}
              tuntas
            </p>
          ) : (
            <p className="text-xs text-slate-600">
              Tonton video sampai selesai, lalu uji ingatanmu dengan Tantangan 60 Detik.
            </p>
          )}

          {/* Student autonomy toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {activeCheckpoints.length > 0 && (
              <button
                type="button"
                aria-pressed={prefs.focusMode}
                onClick={() => updatePref({ focusMode: !prefs.focusMode })}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  prefs.focusMode
                    ? 'border-sky-400 bg-sky-100 text-sky-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                title="Saat aktif, video tidak berhenti otomatis di titik checkpoint"
              >
                {prefs.focusMode ? (
                  <EyeOff className="w-3.5 h-3.5 text-sky-700" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span>Mode Fokus: {prefs.focusMode ? 'Aktif' : 'Mati'}</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={prefs.soundEnabled}
              onClick={() => updatePref({ soundEnabled: !prefs.soundEnabled })}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {prefs.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>Suara: {prefs.soundEnabled ? 'Aktif' : 'Mati'}</span>
            </button>
          </div>
        </div>

        {/* Timeline Chips (MM:SS + color + icon + label) */}
        {activeCheckpoints.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="list"
            aria-label="Daftar checkpoint video"
          >
            {activeCheckpoints.map((cp, idx) => {
              const prog = progressByCheckpointId[cp.id];
              const disp = getCheckpointChipDisplay(prog);
              const approaching =
                !answeredIds.has(cp.id) &&
                isCheckpointApproaching(cp.timestampSeconds, currentTimeSeconds, 2);
              const isOpen = activeCheckpointId === cp.id;

              return (
                <button
                  key={cp.id}
                  type="button"
                  role="listitem"
                  onClick={() => handleOpenCheckpointByChip(cp)}
                  aria-label={`Checkpoint ${idx + 1} pada menit ${formatTimeMMSS(cp.timestampSeconds)}, status: ${disp.label}`}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer ${disp.chipClass} ${
                    isOpen ? 'ring-2 ring-sky-400' : ''
                  } ${approaching && !effectiveReduceMotion ? 'ps-checkpoint-glow ring-2 ring-amber-300' : ''}`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${disp.dotClass}`}>
                    {disp.status === 'correct' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : disp.status === 'wrong' ? (
                      <Sparkles className="w-3 h-3" />
                    ) : disp.status === 'skipped' ? (
                      <SkipForward className="w-3 h-3" />
                    ) : (
                      <Circle className="w-3 h-3" />
                    )}
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatTimeMMSS(cp.timestampSeconds)}
                  </span>
                  <span className="text-[11px]">{disp.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Quick Challenge CTA (visible ONLY when bank has >= 3 active questions) */}
        {canStartQuickChallenge && !videoEnded && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setChallengeOpen(true)}
              className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-bold shadow-sm hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Mulai Tantangan 60 Detik</span>
            </button>
          </div>
        )}
      </div>

      {/* Screen F: Video Finished Closing Summary Card */}
      {videoEnded && (
        <motion.div
          initial={effectiveReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: effectiveReduceMotion ? 0.05 : 0.25 }}
          className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Video selesai ditonton</span>
              </p>
              <h4 className="font-display text-lg font-bold text-slate-900">
                Hebat, kamu sudah menyimak sampai akhir!
              </h4>
              {activeCheckpoints.length > 0 && (
                <p className="text-sm text-slate-700">
                  Checkpoint tuntas:{' '}
                  <strong>
                    {summary.masteredCount} dari {summary.total}
                  </strong>
                  .
                </p>
              )}
            </div>

            {canStartQuickChallenge && (
              <button
                type="button"
                onClick={() => setChallengeOpen(true)}
                className="inline-flex items-center gap-2 min-h-[50px] px-5 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-bold shadow-sm hover:brightness-105 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Mulai Tantangan 60 Detik</span>
              </button>
            )}
          </div>

          {newlyUnlockedBadges.length > 0 && (
            <div className="rounded-xl border border-sky-200 bg-white/90 p-3.5 space-y-2">
              <p className="text-xs font-bold text-sky-900">Lencana Baru Didapat</p>
              <div className="flex flex-wrap gap-2.5">
                {newlyUnlockedBadges.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-2 rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-1.5"
                  >
                    <BadgeVisual
                      iconName={b.iconName}
                      colorTheme={b.colorTheme}
                      subject={b.subject}
                      unlocked
                      size="sm"
                    />
                    <span className="text-xs font-bold text-slate-900">{b.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {unfinishedCheckpoints.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">
                Checkpoint yang masih bisa kamu jawab:
              </p>
              <div className="space-y-2">
                {unfinishedCheckpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-xs font-bold text-amber-800 mr-2 tabular-nums">
                        {formatTimeMMSS(cp.timestampSeconds)}
                      </span>
                      <span className="text-sm text-slate-800">{cp.prompt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenCheckpointByChip(cp)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-bold hover:bg-amber-300 shrink-0 cursor-pointer"
                    >
                      Jawab Sekarang
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Tantangan 60 Detik Modal */}
      {!previewMode && (
        <QuickChallengeModal
          open={challengeOpen}
          chapterId={chapterId}
          chapterTitle={chapterTitle}
          soundEnabled={prefs.soundEnabled}
          reduceMotion={effectiveReduceMotion}
          onToggleSound={() => updatePref({ soundEnabled: !prefs.soundEnabled })}
          onClose={() => setChallengeOpen(false)}
        />
      )}
    </section>
  );
}
