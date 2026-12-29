import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  Loader2,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type {
  CheckpointSubmitResponse,
  StudentCheckpointProgress,
  StudentVideoCheckpoint,
} from '../../types/interactiveVideo';
import {
  formatTimeMMSS,
  getEncouragingPraise,
  shuffleOptionsDeterministically,
} from '../../utils/interactiveVideo';
import { InteractiveConfetti } from './InteractiveConfetti';

interface InteractiveCheckpointCardProps {
  checkpoint: StudentVideoCheckpoint | null;
  checkpointIndex: number; // 1-based display index
  totalCheckpoints: number;
  initialProgress?: StudentCheckpointProgress | null;
  previewMode?: boolean;
  previewCorrectKey?: string | null;
  previewExplanation?: string | null;
  isLastCheckpoint: boolean;
  canOfferQuickChallenge: boolean;
  soundEnabled: boolean;
  reduceMotion: boolean;
  offlinePendingKey?: string | null;
  submitting: boolean;
  offlineErrorMessage: string | null;
  onToggleSound: () => void;
  onSubmit: (checkpoint: StudentVideoCheckpoint, selectedOptionKey: string) => Promise<CheckpointSubmitResponse | null>;
  onSkip: (checkpoint: StudentVideoCheckpoint) => void;
  onResumeVideo: () => void;
  onGoToQuickChallenge: () => void;
}

export function InteractiveCheckpointCard({
  checkpoint,
  checkpointIndex,
  totalCheckpoints,
  initialProgress,
  previewMode = false,
  previewCorrectKey = null,
  previewExplanation = null,
  isLastCheckpoint,
  canOfferQuickChallenge,
  soundEnabled,
  reduceMotion,
  offlinePendingKey = null,
  submitting,
  offlineErrorMessage,
  onToggleSound,
  onSubmit,
  onSkip,
  onResumeVideo,
  onGoToQuickChallenge,
}: InteractiveCheckpointCardProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [feedback, setFeedback] = useState<CheckpointSubmitResponse | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Reset local card state whenever a different checkpoint opens
  useEffect(() => {
    if (!checkpoint) {
      setSelectedKey(null);
      setFeedback(null);
      setShowConfetti(false);
      return;
    }

    if (offlinePendingKey) {
      setSelectedKey(offlinePendingKey);
      setFeedback(null);
    } else if (
      initialProgress &&
      (initialProgress.status === 'correct' || initialProgress.status === 'wrong') &&
      initialProgress.correctOptionKey &&
      initialProgress.explanation
    ) {
      setSelectedKey(initialProgress.lastSelectedOptionKey);
      setFeedback({
        checkpointId: checkpoint.id,
        isCorrect: initialProgress.status === 'correct',
        correctOptionKey: initialProgress.correctOptionKey,
        explanation: initialProgress.explanation,
        status: initialProgress.status,
        attemptsCount: initialProgress.attemptsCount,
      });
    } else {
      setSelectedKey(null);
      setFeedback(null);
    }
    setAttemptSeed(0);
    setShowConfetti(false);

    // Move keyboard focus smoothly to the question when the card opens
    const focusTimer = window.setTimeout(() => {
      headingRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [checkpoint?.id]);

  // Clear confetti shortly after triggering so DOM stays spotless
  useEffect(() => {
    if (!showConfetti) return;
    const t = window.setTimeout(() => setShowConfetti(false), 950);
    return () => window.clearTimeout(t);
  }, [showConfetti]);

  const displayedOptions = useMemo(() => {
    if (!checkpoint) return [];
    if (attemptSeed === 0) return checkpoint.options;
    return shuffleOptionsDeterministically(
      checkpoint.options,
      `${checkpoint.id}:retry:${attemptSeed}`
    );
  }, [checkpoint, attemptSeed]);

  const handleCheck = async () => {
    if (!checkpoint || !selectedKey || submitting) return;

    if (previewMode) {
      const isCorrect =
        previewCorrectKey !== null &&
        selectedKey.toUpperCase() === previewCorrectKey.toUpperCase();
      setFeedback({
        checkpointId: checkpoint.id,
        isCorrect,
        correctOptionKey: previewCorrectKey || selectedKey,
        explanation:
          previewExplanation ||
          'Mode pratinjau: jawaban tidak disimpan ke progres siswa.',
        status: isCorrect ? 'correct' : 'wrong',
        attemptsCount: attemptSeed + 1,
      });
      if (isCorrect) setShowConfetti(true);
      return;
    }

    const res = await onSubmit(checkpoint, selectedKey);
    if (res) {
      setFeedback(res);
      if (res.isCorrect) {
        setShowConfetti(true);
      }
    }
  };

  const handleRetry = () => {
    setFeedback(null);
    setSelectedKey(null);
    setAttemptSeed((n) => n + 1);
    setShowConfetti(false);
    window.setTimeout(() => headingRef.current?.focus(), 40);
  };

  const praiseText = checkpoint
    ? getEncouragingPraise(`${checkpoint.id}:${feedback?.attemptsCount ?? 1}`)
    : 'Tepat sekali!';

  const cardSurfaceClass = feedback
    ? feedback.isCorrect
      ? 'border-emerald-300 bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/85'
      : 'border-amber-300 bg-gradient-to-br from-amber-50/95 via-white to-yellow-50/85'
    : 'border-sky-200/90 bg-white/95';

  return (
    <AnimatePresence>
      {checkpoint && (
        <motion.section
          key={checkpoint.id}
          role="region"
          aria-label={`Tantangan Checkpoint ${checkpointIndex} dari ${totalCheckpoints}`}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: reduceMotion ? 0.05 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`relative rounded-2xl border-2 p-4 sm:p-5 shadow-md overflow-hidden ${cardSurfaceClass}`}
        >
          {/* Subtle ambient pastel drift behind card */}
          {!reduceMotion && (
            <div
              aria-hidden="true"
              className="ps-ambient-drift pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-sky-200/35 blur-2xl"
            />
          )}

          <InteractiveConfetti active={showConfetti} disabled={reduceMotion} />

          {/* Header row */}
          <div className="relative flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-200 text-amber-950 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  Tantangan Checkpoint {checkpointIndex} dari {totalCheckpoints}
                </span>
              </span>
              <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                {formatTimeMMSS(checkpoint.timestampSeconds)}
              </span>
              {previewMode && (
                <span className="px-2 py-0.5 rounded-md bg-violet-100 text-violet-900 text-xs font-semibold">
                  Pratinjau — tidak disimpan
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Matikan suara efek' : 'Nyalakan suara efek'}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white/90 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
            </button>
          </div>

          {/* Question */}
          <h4
            ref={headingRef}
            tabIndex={-1}
            className="relative font-display text-[18px] sm:text-lg font-bold text-slate-900 leading-snug mb-4 focus:outline-none"
          >
            {checkpoint.prompt}
          </h4>

          {/* Options — single column large touch targets (>= 48px) */}
          <div className="relative space-y-2.5 mb-4" role="radiogroup" aria-label="Pilihan jawaban">
            {displayedOptions.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isCorrectOption =
                feedback !== null && opt.key.toUpperCase() === feedback.correctOptionKey.toUpperCase();
              const isStudentWrongPick =
                feedback !== null && !feedback.isCorrect && isSelected && !isCorrectOption;

              let btnStyle =
                'border-slate-200 bg-white text-slate-900 hover:border-sky-300 hover:bg-sky-50/50';
              if (feedback) {
                if (isCorrectOption) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                } else if (isStudentWrongPick) {
                  btnStyle = 'border-amber-400 bg-amber-100 text-amber-950 font-semibold';
                } else {
                  btnStyle = 'border-slate-200 bg-white/60 text-slate-500 opacity-70';
                }
              } else if (isSelected) {
                btnStyle = 'border-sky-500 bg-sky-50 text-sky-950 font-semibold ring-2 ring-sky-200';
              } else if (selectedKey && !isSelected) {
                btnStyle = 'border-slate-200 bg-white/85 text-slate-700 opacity-75 hover:opacity-100';
              }

              return (
                <motion.button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={Boolean(feedback) || submitting}
                  whileTap={reduceMotion || feedback ? undefined : { scale: 0.985 }}
                  onClick={() => setSelectedKey(opt.key)}
                  className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border-2 text-left flex items-center gap-3 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${btnStyle} ${
                    feedback || submitting ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="shrink-0 flex items-center justify-center w-6 h-6">
                    {feedback && isCorrectOption ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : feedback && isStudentWrongPick ? (
                      <XCircle className="w-6 h-6 text-amber-600" />
                    ) : isSelected ? (
                      <CheckCircle2 className="w-6 h-6 text-sky-600" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300" />
                    )}
                  </span>
                  <span className="text-[15px] sm:text-base leading-snug flex-1">
                    {opt.label}
                  </span>
                  {feedback && isStudentWrongPick && (
                    <span className="shrink-0 text-xs font-bold text-amber-900">
                      Belum tepat
                    </span>
                  )}
                  {feedback && isCorrectOption && (
                    <span className="shrink-0 text-xs font-bold text-emerald-800">
                      Jawaban tepat
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Offline error banner */}
          {offlineErrorMessage && !feedback && (
            <div
              role="status"
              aria-live="polite"
              className="relative mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex items-start gap-2.5 text-sm text-amber-950"
            >
              <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{offlineErrorMessage}</p>
            </div>
          )}

          {/* Feedback panel (correct or wrong) */}
          <div aria-live="polite" className="relative">
            {feedback && (
              <motion.div
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0.05 : 0.2 }}
                className={`mb-4 rounded-2xl border p-4 space-y-1.5 ${
                  feedback.isCorrect
                    ? 'border-emerald-200 bg-white/90 text-emerald-950'
                    : 'border-amber-200 bg-white/90 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-2">
                  {feedback.isCorrect ? (
                    <motion.span
                      initial={reduceMotion ? undefined : { scale: 0.5, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </motion.span>
                  ) : (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 text-amber-700">
                      <Sparkles className="w-4 h-4" />
                    </span>
                  )}
                  <p className="font-display text-base font-bold">
                    {feedback.isCorrect
                      ? praiseText
                      : 'Belum tepat, tidak apa-apa — yuk kita lihat penjelasannya.'}
                  </p>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed pl-9">
                  {feedback.explanation}
                </p>
              </motion.div>
            )}
          </div>

          {/* Actions */}
          <div className="relative flex flex-wrap items-center gap-2.5">
            {!feedback ? (
              <>
                <button
                  type="button"
                  disabled={!selectedKey || submitting}
                  onClick={() => void handleCheck()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-bold shadow-sm hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memeriksa…</span>
                    </>
                  ) : offlineErrorMessage ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      <span>Coba Kirim Lagi</span>
                    </>
                  ) : (
                    <span>Periksa Jawabanku</span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onSkip(checkpoint)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Lewati Dulu</span>
                </button>
              </>
            ) : feedback.isCorrect ? (
              isLastCheckpoint && canOfferQuickChallenge && !previewMode ? (
                <button
                  type="button"
                  onClick={onGoToQuickChallenge}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Selesai — Lanjut ke Tantangan</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onResumeVideo}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Lanjut Menonton</span>
                </button>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-2xl bg-amber-400 text-amber-950 text-sm font-bold hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Coba Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={onResumeVideo}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Lanjut Menonton</span>
                </button>
              </>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
