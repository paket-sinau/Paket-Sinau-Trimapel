import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  RotateCcw,
  SkipForward,
  WifiOff,
} from 'lucide-react';
import type {
  ChapterComicPayload,
  ComicInteractionSubmitResponse,
  PendingComicAnswer,
  StudentComicInteractionProgress,
} from '../../types/comic';
import {
  buildComicSteps,
  clampStepIndex,
  detectOfflineError,
  findInteractionStepIndexById,
  findPanelStepIndexByOrder,
  getResumeStepIndex,
  getStepPanelOrder,
} from '../../utils/comic';
import { getComicSceneByKey, listAllRegisteredScenes } from '../../lib/comicRegistry';
import {
  loadPendingComicQueue,
  removePendingComicAnswerLocal,
  savePendingComicAnswerLocal,
} from '../../lib/comicApi';
import { loadInteractivePrefs, prefersSystemReducedMotion } from '../../lib/interactivePrefs';
import { ComicSceneRenderer } from './ComicSceneRenderer';
import { ComicCharacterAvatar, getCharacterDisplayName } from './ComicCharacters';
import { NarrationBox, SoundEffectBadge, SpeechBalloon } from './ComicBalloon';

interface ComicShellProps {
  userId?: string | null;
  payload: ChapterComicPayload;
  onSaveProgress?: (comicId: string, lastPanelOrder: number) => Promise<{
    lastPanelOrder: number;
    maxPanelOrder: number;
    comicCompleted: boolean;
    comicCompletedAt: string | null;
  }>;
  onSubmitInteraction?: (
    interactionId: string,
    body: { optionKey?: string; skipped?: boolean }
  ) => Promise<ComicInteractionSubmitResponse>;
  /** Used in Admin/Guru preview mode (evaluates locally using previewAnswers only, never sent to student!) */
  previewMode?: boolean;
  onJumpToMaterial?: () => void;
}

export function ComicShell({
  userId,
  payload,
  onSaveProgress,
  onSubmitInteraction,
  previewMode = false,
  onJumpToMaterial,
}: ComicShellProps) {
  const comic = payload.comic;
  const steps = useMemo(
    () => buildComicSteps(payload.panels, payload.interactions),
    [payload.panels, payload.interactions]
  );
  const activePanels = useMemo(
    () => [...payload.panels].filter((p) => p.isActive !== false).sort((a, b) => a.orderIndex - b.orderIndex),
    [payload.panels]
  );

  const initialStepIdx = useMemo(
    () => (previewMode ? 0 : getResumeStepIndex(steps, payload.progress?.lastPanelOrder)),
    [previewMode, steps, payload.progress?.lastPanelOrder]
  );

  const [stepIndex, setStepIndex] = useState(initialStepIdx);
  const [progressById, setProgressById] = useState<Record<string, StudentComicInteractionProgress>>(
    () => ({ ...payload.interactionProgressById })
  );
  const [selectedOptionKey, setSelectedOptionKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{
    interactionId: string;
    isCorrect: boolean;
    feedback: string;
    hint: string | null;
    explanation: string | null;
  } | null>(null);
  const [comicCompleted, setComicCompleted] = useState(payload.comicCompleted);
  const [maxPanelOrder, setMaxPanelOrder] = useState(payload.progress?.maxPanelOrder ?? 1);
  const [pendingQueue, setPendingQueue] = useState<PendingComicAnswer[]>(() =>
    previewMode ? [] : loadPendingComicQueue(userId, payload.chapterId)
  );
  const [retryingOffline, setRetryingOffline] = useState(false);
  const [offlineBanner, setOfflineBanner] = useState<string | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const reduceMotion = useMemo(() => {
    const prefs = loadInteractivePrefs(userId);
    return prefs.reduceMotion || prefersSystemReducedMotion();
  }, [userId]);

  useEffect(() => {
    setProgressById({ ...payload.interactionProgressById });
    setComicCompleted(payload.comicCompleted);
    setMaxPanelOrder(payload.progress?.maxPanelOrder ?? 1);
    if (!previewMode) {
      setStepIndex(getResumeStepIndex(steps, payload.progress?.lastPanelOrder));
    }
  }, [payload.comic?.id, previewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentStep = steps[clampStepIndex(stepIndex, steps.length)];
  const currentPanelOrder = getStepPanelOrder(currentStep);

  const persistPanelOrder = useCallback(
    (panelOrder: number) => {
      if (previewMode || !comic || !onSaveProgress) return;
      setMaxPanelOrder((prev) => Math.max(prev, panelOrder));
      onSaveProgress(comic.id, panelOrder)
        .then((res) => {
          setMaxPanelOrder((prev) => Math.max(prev, res.maxPanelOrder));
          if (res.comicCompleted) setComicCompleted(true);
        })
        .catch(() => {
          // Keep reading smoothly if offline; panel order will retry on next step
        });
    },
    [previewMode, comic, onSaveProgress]
  );

  const goToStep = useCallback(
    (nextIdx: number) => {
      const clamped = clampStepIndex(nextIdx, steps.length);
      setStepIndex(clamped);
      setSelectedOptionKey(null);
      setLastFeedback(null);
      const nextStep = steps[clamped];
      if (nextStep) {
        persistPanelOrder(getStepPanelOrder(nextStep));
      }
    },
    [steps, persistPanelOrder]
  );

  const goNext = useCallback(() => {
    if (stepIndex < steps.length - 1) goToStep(stepIndex + 1);
  }, [stepIndex, steps.length, goToStep]);

  const goPrev = useCallback(() => {
    if (stepIndex > 0) goToStep(stepIndex - 1);
  }, [stepIndex, goToStep]);

  // Keyboard arrow navigation when focus is inside the reader (not in form fields)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!containerRef.current || !containerRef.current.contains(document.activeElement)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const masteredCount = useMemo(
    () =>
      payload.interactions.filter(
        (item) => progressById[item.id]?.status === 'correct'
      ).length,
    [payload.interactions, progressById]
  );

  const handleAnswerSubmit = async (interactionId: string, optionKey: string) => {
    if (!optionKey || submitting) return;
    setSubmitting(true);
    setOfflineBanner(null);

    if (previewMode || !onSubmitInteraction) {
      setLastFeedback({
        interactionId,
        isCorrect: true,
        feedback: 'Mode pratinjau: jawaban ini akan dinilai otomatis oleh server untuk siswa.',
        hint: null,
        explanation: null,
      });
      setSubmitting(false);
      return;
    }

    try {
      const res = await onSubmitInteraction(interactionId, { optionKey });
      setProgressById((prev) => ({
        ...prev,
        [interactionId]: {
          interactionId,
          status: res.status,
          attemptsCount: res.attemptsCount,
          lastOptionKey: optionKey,
          explanation: res.isCorrect ? res.explanation : null,
          answeredAt: res.isCorrect ? new Date().toISOString() : prev[interactionId]?.answeredAt ?? null,
          updatedAt: new Date().toISOString(),
        },
      }));
      setLastFeedback({
        interactionId,
        isCorrect: res.isCorrect,
        feedback: res.feedback,
        hint: res.isCorrect ? null : res.hint,
        explanation: res.isCorrect ? res.explanation : null,
      });
      if (res.comicCompleted) setComicCompleted(true);
      if (userId) {
        setPendingQueue(removePendingComicAnswerLocal(userId, interactionId));
      }
    } catch (err) {
      if (detectOfflineError(err) && comic) {
        const nextQueue = savePendingComicAnswerLocal(userId, {
          interactionId,
          comicId: comic.id,
          chapterId: payload.chapterId,
          optionKey,
          savedAt: new Date().toISOString(),
        });
        setPendingQueue(nextQueue);
        setOfflineBanner(
          'Koneksi sedang terputus. Jawabanmu disimpan di perangkat dan bisa dikirim ulang saat online.'
        );
      } else {
        setOfflineBanner(
          err instanceof Error ? err.message : 'Gagal mengirim jawaban. Silakan coba lagi.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipInteraction = async (interactionId: string) => {
    if (!previewMode && onSubmitInteraction) {
      try {
        const res = await onSubmitInteraction(interactionId, { skipped: true });
        setProgressById((prev) => ({
          ...prev,
          [interactionId]: {
            interactionId,
            status: res.status,
            attemptsCount: res.attemptsCount,
            lastOptionKey: prev[interactionId]?.lastOptionKey ?? null,
            explanation: res.isCorrect ? res.explanation : null,
            answeredAt: prev[interactionId]?.answeredAt ?? null,
            updatedAt: new Date().toISOString(),
          },
        }));
      } catch {
        // Skipping still lets the child keep reading even if offline
      }
    }
    goNext();
  };

  const handleRetryOfflineQueue = async () => {
    if (!onSubmitInteraction || pendingQueue.length === 0 || retryingOffline) return;
    setRetryingOffline(true);
    let sent = 0;
    for (const item of pendingQueue) {
      try {
        const res = await onSubmitInteraction(item.interactionId, { optionKey: item.optionKey });
        setProgressById((prev) => ({
          ...prev,
          [item.interactionId]: {
            interactionId: item.interactionId,
            status: res.status,
            attemptsCount: res.attemptsCount,
            lastOptionKey: item.optionKey,
            explanation: res.isCorrect ? res.explanation : null,
            answeredAt: res.isCorrect ? new Date().toISOString() : null,
            updatedAt: new Date().toISOString(),
          },
        }));
        if (res.comicCompleted) setComicCompleted(true);
        setPendingQueue(removePendingComicAnswerLocal(userId, item.interactionId));
        sent += 1;
      } catch {
        break;
      }
    }
    setRetryingOffline(false);
    if (sent > 0) {
      setOfflineBanner(null);
    }
  };

  if (!comic || !currentStep) return null;

  const fallbackScene = listAllRegisteredScenes()[0];
  const activePanelScene =
    currentStep.kind === 'panel'
      ? getComicSceneByKey(currentStep.panel.sceneKey) ?? fallbackScene
      : null;

  const interactionProgress =
    currentStep.kind === 'interaction'
      ? progressById[currentStep.interaction.id]
      : null;
  const activeFeedback =
    currentStep.kind === 'interaction' && lastFeedback?.interactionId === currentStep.interaction.id
      ? lastFeedback
      : null;
  const isAnsweredCorrect =
    currentStep.kind === 'interaction' &&
    (interactionProgress?.status === 'correct' || activeFeedback?.isCorrect === true);

  return (
    <section
      ref={containerRef}
      tabIndex={-1}
      aria-labelledby="comic-reader-heading"
      className="rounded-3xl border border-blue-200 bg-white shadow-sm overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-50 via-blue-50/80 to-indigo-50 px-5 sm:px-7 py-5 border-b border-blue-100">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-blue-700">
                Komik Interaktif · Bahasa Indonesia {previewMode ? '(Pratinjau Siswa)' : ''}
              </p>
              <h3 id="comic-reader-heading" className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                {comic.title}
              </h3>
              {comic.summary && (
                <p className="text-sm text-slate-600 mt-1 max-w-2xl">{comic.summary}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1 shrink-0">
            <p className="text-xs font-semibold text-blue-800 tabular-nums">
              Panel {currentStep.panelNumber} dari {currentStep.totalPanels}
            </p>
            <p className="text-xs font-medium text-slate-600 tabular-nums">
              {masteredCount} dari {payload.interactions.length} titik interaktif terjawab
            </p>
            {comicCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Komik tuntas
              </span>
            )}
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="mt-4 h-2 rounded-full bg-blue-100 overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full bg-blue-600 ${reduceMotion ? '' : 'transition-all duration-300'}`}
            style={{
              width: `${Math.round((currentStep.panelNumber / Math.max(1, currentStep.totalPanels)) * 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Offline queue banner */}
      {(offlineBanner || pendingQueue.length > 0) && (
        <div className="mx-5 sm:mx-7 mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-amber-950">
            <WifiOff className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              {offlineBanner ||
                `${pendingQueue.length} jawaban tersimpan offline dan menunggu dikirim ke server.`}
            </p>
          </div>
          {pendingQueue.length > 0 && !previewMode && (
            <button
              type="button"
              onClick={handleRetryOfflineQueue}
              disabled={retryingOffline}
              className="min-h-[48px] px-4 rounded-xl bg-amber-600 text-white text-sm font-bold hover:bg-amber-700 disabled:opacity-60"
            >
              {retryingOffline ? 'Mengirim...' : 'Kirim Ulang'}
            </button>
          )}
        </div>
      )}

      {/* Main focused stage */}
      <div
        className="px-4 sm:px-7 py-5 sm:py-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {currentStep.kind === 'panel' && activePanelScene ? (
          <div className="space-y-4">
            {currentStep.panel.narration && (
              <NarrationBox text={currentStep.panel.narration} tone="top" />
            )}

            <div className="relative">
              <ComicSceneRenderer
                scene={activePanelScene}
                speakerHighlight={currentStep.panel.dialogue[0]?.speaker ?? null}
              />
              {currentStep.panel.soundText && (
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                  <SoundEffectBadge text={currentStep.panel.soundText} />
                </div>
              )}
            </div>

            {/* Speech balloons as accessible text (not baked into images) */}
            {currentStep.panel.dialogue.length > 0 && (
              <div className="space-y-3" aria-label="Dialog tokoh">
                {currentStep.panel.dialogue.map((line, idx) => (
                  <SpeechBalloon
                    key={`${currentStep.panel.id}-d-${idx}`}
                    speaker={line.speaker}
                    speakerLabel={line.speakerLabel}
                    text={line.text}
                    side={line.side ?? (idx % 2 === 0 ? 'left' : 'right')}
                  />
                ))}
              </div>
            )}

            {currentStep.panel.closingNarration && (
              <NarrationBox text={currentStep.panel.closingNarration} tone="closing" />
            )}

            {comicCompleted && currentStep.panelNumber === currentStep.totalPanels && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-emerald-900">Hebat! Kamu menuntaskan komik bab ini.</p>
                    <p className="text-sm text-emerald-800">
                      Semua panel sudah dibaca dan seluruh titik interaktif sudah benar.
                    </p>
                  </div>
                </div>
                {onJumpToMaterial && (
                  <button
                    type="button"
                    onClick={onJumpToMaterial}
                    className="min-h-[48px] px-4 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                  >
                    Lanjut ke Materi
                  </button>
                )}
              </div>
            )}
          </div>
        ) : currentStep.kind === 'interaction' ? (
          <div className="rounded-3xl border-2 border-blue-200 bg-gradient-to-b from-sky-50/80 to-white p-4 sm:p-6 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="shrink-0">
                <ComicCharacterAvatar
                  character={currentStep.interaction.promptCharacter}
                  expression={
                    isAnsweredCorrect
                      ? 'bangga'
                      : activeFeedback && !activeFeedback.isCorrect
                        ? 'bingung'
                        : currentStep.interaction.promptExpression
                  }
                  pose={isAnsweredCorrect ? 'menunjuk' : 'berdiri'}
                  className="w-20 h-24 sm:w-24 sm:h-28"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  Pertanyaan dari {getCharacterDisplayName(currentStep.interaction.promptCharacter)}
                </p>
                <h4 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-1">
                  {currentStep.interaction.question}
                </h4>
              </div>
            </div>

            {/* Big choice cards (>= 48px touch target) */}
            <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label={currentStep.interaction.question}>
              {currentStep.interaction.options.map((opt) => {
                const chosen =
                  selectedOptionKey === opt.key ||
                  (isAnsweredCorrect && interactionProgress?.lastOptionKey === opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    disabled={submitting || isAnsweredCorrect}
                    onClick={() => {
                      setSelectedOptionKey(opt.key);
                      setLastFeedback(null);
                    }}
                    className={`min-h-[56px] px-4 py-3 rounded-2xl border-2 text-left text-base font-bold transition-colors ${
                      chosen && isAnsweredCorrect
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : chosen
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
                    } disabled:cursor-default`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Safe warm feedback (NO harsh red/buzzer) */}
            {(activeFeedback || isAnsweredCorrect) && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  isAnsweredCorrect
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                <p className="font-bold text-sm sm:text-base flex items-center gap-2">
                  {isAnsweredCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Lightbulb className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
                  )}
                  {isAnsweredCorrect
                    ? activeFeedback?.feedback || 'Hebat! Jawabanmu sudah tepat.'
                    : activeFeedback?.feedback || 'Belum tepat, yuk coba sekali lagi.'}
                </p>
                {!isAnsweredCorrect && activeFeedback?.hint && (
                  <p className="text-sm text-amber-900">Petunjuk: {activeFeedback.hint}</p>
                )}
                {isAnsweredCorrect && (activeFeedback?.explanation || interactionProgress?.explanation) && (
                  <p className="text-sm text-emerald-900">
                    Pembahasan: {activeFeedback?.explanation || interactionProgress?.explanation}
                  </p>
                )}
              </div>
            )}

            {/* Action buttons (>=48px) */}
            <div className="flex flex-wrap items-center gap-3">
              {!isAnsweredCorrect ? (
                <>
                  <button
                    type="button"
                    disabled={!selectedOptionKey || submitting}
                    onClick={() =>
                      selectedOptionKey &&
                      handleAnswerSubmit(currentStep.interaction.id, selectedOptionKey)
                    }
                    className="min-h-[48px] px-6 rounded-xl bg-blue-600 text-white text-sm sm:text-base font-bold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {activeFeedback && !activeFeedback.isCorrect ? 'Coba Lagi' : 'Kirim Jawaban'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSkipInteraction(currentStep.interaction.id)}
                    className="min-h-[48px] px-5 rounded-xl border-2 border-slate-200 bg-white text-slate-700 text-sm sm:text-base font-semibold hover:bg-slate-50 inline-flex items-center gap-2"
                  >
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                    Lewati Dulu
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[48px] px-6 rounded-xl bg-emerald-600 text-white text-sm sm:text-base font-bold hover:bg-emerald-700 inline-flex items-center gap-2"
                >
                  Lanjut Cerita
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ) : null}

        {/* Big Prev / Next navigation bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={stepIndex === 0}
            aria-label="Panel sebelumnya"
            className="min-h-[48px] px-5 rounded-xl border-2 border-slate-200 bg-white text-slate-800 text-sm sm:text-base font-bold hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            Kembali
          </button>

          <button
            type="button"
            onClick={() => goToStep(0)}
            aria-label="Baca dari awal"
            className="min-h-[48px] px-4 rounded-xl border border-blue-200 bg-blue-50/70 text-blue-800 text-sm font-semibold hover:bg-blue-100 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Baca dari Awal
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={stepIndex >= steps.length - 1}
            aria-label="Panel berikutnya"
            className="min-h-[48px] px-6 rounded-xl bg-blue-600 text-white text-sm sm:text-base font-bold hover:bg-blue-700 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            Lanjut
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Thumbnail strip for jumping across panels */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2.5">
            Daftar Panel (geser atau ketuk untuk melompat)
          </p>
          <div className="flex gap-2.5 overflow-x-auto pb-2" role="tablist" aria-label="Pilih panel komik">
            {activePanels.map((panel, idx) => {
              const targetStepIdx = findPanelStepIndexByOrder(steps, panel.orderIndex);
              const isCurrent = currentPanelOrder === panel.orderIndex && currentStep.kind === 'panel';
              const hasInter = payload.interactions.some(
                (i) => i.isActive !== false && i.afterPanelOrder === panel.orderIndex
              );
              const scene = getComicSceneByKey(panel.sceneKey) ?? fallbackScene;
              return (
                <button
                  key={panel.id || panel.orderIndex}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Panel ${idx + 1}: ${panel.title}${hasInter ? ' (ada pertanyaan)' : ''}`}
                  onClick={() => goToStep(targetStepIdx)}
                  className={`relative shrink-0 w-24 min-h-[48px] rounded-xl p-1 border-2 text-left transition-colors ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-50'
                      : panel.orderIndex <= maxPanelOrder
                        ? 'border-blue-200 bg-white hover:border-blue-400'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <ComicSceneRenderer scene={scene} compact />
                  <span className="block text-[11px] font-bold text-slate-700 text-center mt-1 tabular-nums">
                    {idx + 1}
                  </span>
                  {hasInter && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-white shadow-sm"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive checkpoints jump list (lets skipped items be answered anytime) */}
        {payload.interactions.length > 0 && (
          <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
            <p className="text-xs font-semibold text-slate-600 mb-2">Titik Interaktif</p>
            <div className="flex flex-wrap gap-2">
              {payload.interactions.map((inter, idx) => {
                const st = progressById[inter.id]?.status ?? 'unanswered';
                const targetIdx = findInteractionStepIndexById(steps, inter.id);
                return (
                  <button
                    key={inter.id}
                    type="button"
                    onClick={() => targetIdx >= 0 && goToStep(targetIdx)}
                    className={`min-h-[48px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                      st === 'correct'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : st === 'skipped'
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-blue-200 bg-white text-blue-800 hover:bg-blue-50'
                    }`}
                  >
                    {st === 'correct' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    )}
                    Tanya {idx + 1}
                    {st === 'correct'
                      ? ' (Benar)'
                      : st === 'skipped'
                        ? ' (Dilewati)'
                        : st === 'wrong'
                          ? ' (Coba lagi)'
                          : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
