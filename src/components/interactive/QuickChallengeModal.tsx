import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { startQuickChallenge, submitQuickChallenge, isLikelyNetworkError } from '../../lib/interactiveApi';
import { playChallengeFanfare } from '../../lib/interactiveAudio';
import { computeQuickChallengeStars } from '../../utils/interactiveVideo';
import { BadgeVisual } from '../ui/BadgeVisual';
import type {
  QuickChallengeStartResponse,
  QuickChallengeSubmitResponse,
} from '../../types/interactiveVideo';

interface QuickChallengeModalProps {
  open: boolean;
  chapterId: string;
  chapterTitle: string;
  soundEnabled: boolean;
  reduceMotion: boolean;
  onToggleSound: () => void;
  onClose: () => void;
}

type ChallengePhase = 'intro' | 'loading' | 'active' | 'submitting' | 'result' | 'error';

export function QuickChallengeModal({
  open,
  chapterId,
  chapterTitle,
  soundEnabled,
  reduceMotion,
  onToggleSound,
  onClose,
}: QuickChallengeModalProps) {
  const [phase, setPhase] = useState<ChallengePhase>('intro');
  const [session, setSession] = useState<QuickChallengeStartResponse | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [result, setResult] = useState<QuickChallengeSubmitResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});
  const startedAtRef = useRef<number>(0);
  const submittedRef = useRef(false);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setPhase('intro');
    setSession(null);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(60);
    setResult(null);
    setErrorMessage(null);
    setExpandedReviewIds({});
    submittedRef.current = false;
    window.setTimeout(() => titleRef.current?.focus(), 60);
  }, [open, chapterId]);

  const finishChallenge = async (
    activeSession: QuickChallengeStartResponse,
    collectedAnswers: Record<string, string>,
    timedOut: boolean
  ) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setPhase('submitting');
    setErrorMessage(null);

    const elapsedSeconds = Math.min(
      activeSession.durationSeconds,
      Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000))
    );

    const payloadAnswers = activeSession.questions.map((q) => ({
      questionId: q.id,
      selectedOptionKey: collectedAnswers[q.id] ?? null,
    }));

    try {
      const res = await submitQuickChallenge(activeSession.sessionId, {
        answers: payloadAnswers,
        elapsedSeconds,
        timedOut,
      });
      setResult(res);
      // Expand review items by default so kids can easily read explanations
      const expanded: Record<string, boolean> = {};
      for (const item of res.review) expanded[item.questionId] = true;
      setExpandedReviewIds(expanded);
      setPhase('result');
      playChallengeFanfare(soundEnabled);
    } catch (err) {
      submittedRef.current = false;
      setErrorMessage(
        isLikelyNetworkError(err)
          ? 'Koneksi terputus. Jawabanmu belum terkirim — tekan Coba Kirim Lagi saat internet kembali.'
          : (err as Error).message || 'Hasil tantangan belum bisa disimpan saat ini.'
      );
      setPhase('error');
    }
  };

  // Countdown timer strictly while active
  useEffect(() => {
    if (!open || phase !== 'active' || !session) return;

    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - startedAtRef.current) / 1000;
      const remaining = Math.max(0, Math.ceil(session.durationSeconds - elapsed));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        void finishChallenge(session, answers, true);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [open, phase, session, answers]);

  const handleStart = async () => {
    setPhase('loading');
    setErrorMessage(null);
    submittedRef.current = false;
    try {
      const started = await startQuickChallenge(chapterId);
      if (!started.questions || started.questions.length === 0) {
        setErrorMessage('Belum cukup soal aktif untuk Tantangan 60 Detik di bab ini.');
        setPhase('error');
        return;
      }
      setSession(started);
      setAnswers({});
      setCurrentIdx(0);
      setSecondsLeft(started.durationSeconds || 60);
      startedAtRef.current = Date.now();
      setPhase('active');
    } catch (err) {
      setErrorMessage(
        isLikelyNetworkError(err)
          ? 'Koneksi terputus saat memulai tantangan. Pastikan internet aktif lalu coba lagi.'
          : (err as Error).message || 'Tantangan 60 Detik belum bisa dimulai.'
      );
      setPhase('error');
    }
  };

  const handleSelectOption = (questionId: string, optionKey: string) => {
    if (!session || phase !== 'active') return;
    const nextAnswers = { ...answers, [questionId]: optionKey };
    setAnswers(nextAnswers);

    if (currentIdx + 1 < session.questions.length) {
      setCurrentIdx((idx) => idx + 1);
    } else {
      void finishChallenge(session, nextAnswers, false);
    }
  };

  const handleClose = () => {
    // Closing mid-challenge discards session cleanly (ungraded)
    onClose();
  };

  const currentQuestion = session?.questions[currentIdx] ?? null;
  const totalDuration = session?.durationSeconds || 60;
  const progressFraction = Math.max(0, Math.min(1, secondsLeft / totalDuration));
  const isLowTime = secondsLeft <= 10;
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressFraction);

  const resultCopy = result
    ? computeQuickChallengeStars(result.correctCount, result.totalQuestions)
    : null;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-5 bg-slate-900/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-challenge-title"
        >
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0.05 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/90 bg-white/95 shadow-2xl p-5 sm:p-6 space-y-5"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-200 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Tantangan 60 Detik</span>
                </p>
                <h3
                  id="quick-challenge-title"
                  ref={titleRef}
                  tabIndex={-1}
                  className="font-display text-xl font-bold text-slate-900 focus:outline-none"
                >
                  {chapterTitle}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? 'Matikan suara efek' : 'Nyalakan suara efek'}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Tutup Tantangan 60 Detik"
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Phase: INTRO */}
            {phase === 'intro' && (
              <div className="space-y-5 text-center py-3">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-sky-100 flex items-center justify-center text-amber-600">
                  <Sparkles className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <p className="font-display text-2xl font-bold text-slate-900">
                    3 soal dari bab ini, 60 detik. Siap?
                  </p>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Pilih jawaban yang paling tepat. Kunci dan pembahasan akan tampil setelah semua soal selesai.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleStart()}
                    className="min-h-[50px] px-7 py-3 rounded-2xl theme-accent-gradient text-white text-base font-bold shadow-sm hover:brightness-105 cursor-pointer"
                  >
                    Mulai
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[50px] px-5 py-3 rounded-2xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Kembali ke Bab
                  </button>
                </div>
              </div>
            )}

            {/* Phase: LOADING / SUBMITTING */}
            {(phase === 'loading' || phase === 'submitting') && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-700" aria-live="polite">
                <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
                <p className="text-sm font-semibold">
                  {phase === 'loading' ? 'Menyiapkan 3 soal acak…' : 'Memeriksa jawabanmu…'}
                </p>
              </div>
            )}

            {/* Phase: ACTIVE */}
            {phase === 'active' && session && currentQuestion && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200 px-3 py-1 rounded-lg">
                    Soal {currentIdx + 1} dari {session.questions.length}
                  </span>

                  <div
                    aria-live="off"
                    className={`flex items-center gap-2 px-3 py-1 rounded-2xl border ${
                      isLowTime
                        ? `border-amber-300 bg-amber-100 text-amber-950 ${!reduceMotion ? 'ps-timer-soft-pulse' : ''}`
                        : 'border-sky-200 bg-sky-50 text-slate-900'
                    }`}
                  >
                    <svg width="52" height="52" viewBox="0 0 52 52" className="w-8 h-8 -rotate-90">
                      <circle cx="26" cy="26" r={ringRadius} fill="none" stroke="#e2e8f0" strokeWidth="5" />
                      <circle
                        cx="26"
                        cy="26"
                        r={ringRadius}
                        fill="none"
                        stroke={isLowTime ? '#d97706' : '#0ea5e9'}
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                    <span className="font-mono text-base font-bold tabular-nums">
                      {secondsLeft} dtk
                    </span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.id}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                    transition={{ duration: reduceMotion ? 0.05 : 0.22 }}
                    className="space-y-4"
                  >
                    <p className="font-display text-[18px] sm:text-lg font-bold text-slate-900 leading-snug">
                      {currentQuestion.prompt}
                    </p>

                    <div className="space-y-2.5">
                      {currentQuestion.options.map((opt) => (
                        <motion.button
                          key={opt.key}
                          type="button"
                          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                          onClick={() => handleSelectOption(currentQuestion.id, opt.key)}
                          className="w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 border-slate-200 bg-white text-left text-[15px] sm:text-base font-medium text-slate-900 hover:border-sky-400 hover:bg-sky-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer"
                        >
                          {opt.label}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <p className="text-xs text-slate-500 text-center">
                  Menutup jendela ini akan mengakhiri sesi tanpa menyimpan skor.
                </p>
              </div>
            )}

            {/* Phase: ERROR */}
            {phase === 'error' && (
              <div className="space-y-4 py-4 text-center" aria-live="polite">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <WifiOff className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-900 max-w-md mx-auto leading-relaxed">
                  {errorMessage}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (session && Object.keys(answers).length > 0) {
                        void finishChallenge(session, answers, secondsLeft <= 0);
                      } else {
                        void handleStart();
                      }
                    }}
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{session && Object.keys(answers).length > 0 ? 'Coba Kirim Lagi' : 'Coba Lagi'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[48px] px-5 py-2.5 rounded-2xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Kembali ke Bab
                  </button>
                </div>
              </div>
            )}

            {/* Phase: RESULT */}
            {phase === 'result' && result && resultCopy && (
              <div className="space-y-5" aria-live="polite">
                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-5 text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 py-1">
                    {[1, 2, 3].map((idx) => {
                      const earned = idx <= resultCopy.stars;
                      return (
                        <motion.span
                          key={idx}
                          initial={reduceMotion ? undefined : { scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={
                            reduceMotion
                              ? { duration: 0.05 }
                              : { delay: idx * 0.14, type: 'spring', stiffness: 320, damping: 16 }
                          }
                        >
                          <Star
                            className={`w-10 h-10 ${
                              earned
                                ? 'fill-amber-400 text-amber-500'
                                : 'fill-slate-100 text-slate-300'
                            }`}
                          />
                        </motion.span>
                      );
                    })}
                  </div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    {resultCopy.headline}
                  </p>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    {resultCopy.subline}
                  </p>
                  {result.unansweredCount > 0 && (
                    <p className="text-xs font-semibold text-amber-800">
                      {result.unansweredCount} soal belum sempat terjawab.
                    </p>
                  )}
                </div>

                {/* Existing backend badges celebration if any triggered */}
                {result.newlyUnlockedBadges && result.newlyUnlockedBadges.length > 0 && (
                  <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 space-y-2.5">
                    <p className="text-xs font-bold text-sky-900">Lencana Baru Didapat</p>
                    <div className="flex flex-wrap gap-3">
                      {result.newlyUnlockedBadges.map((b) => (
                        <div key={b.id} className="flex items-center gap-2.5 bg-white border border-sky-200 rounded-xl px-3 py-2">
                          <BadgeVisual
                            iconName={b.iconName}
                            colorTheme={b.colorTheme}
                            subject={b.subject}
                            unlocked
                            size="sm"
                          />
                          <span className="text-sm font-bold text-slate-900">{b.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Expandable review for all 3 questions */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-slate-700">Pembahasan Soal</p>
                  {result.review.map((item, idx) => {
                    const isOpen = Boolean(expandedReviewIds[item.questionId]);
                    const correctOpt = item.options.find(
                      (o) => o.key.toUpperCase() === item.correctOptionKey.toUpperCase()
                    );
                    const pickedOpt = item.selectedOptionKey
                      ? item.options.find(
                          (o) => o.key.toUpperCase() === item.selectedOptionKey?.toUpperCase()
                        )
                      : null;

                    return (
                      <div
                        key={item.questionId}
                        className={`rounded-2xl border ${
                          item.isCorrect
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-amber-200 bg-amber-50/50'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setExpandedReviewIds((prev) => ({
                              ...prev,
                              [item.questionId]: !prev[item.questionId],
                            }))
                          }
                          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {item.isCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            ) : (
                              <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                            )}
                            <span className="text-sm font-bold text-slate-900 truncate">
                              Soal {idx + 1}: {item.isCorrect ? 'Tepat' : item.isUnanswered ? 'Belum terjawab' : 'Belum tepat'}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 space-y-2 text-sm text-slate-800 border-t border-slate-200/70 pt-3">
                            <p className="font-semibold text-slate-900">{item.prompt}</p>
                            {pickedOpt && !item.isCorrect && (
                              <p className="text-xs text-amber-900">
                                Pilihanmu: <strong>{pickedOpt.label}</strong>
                              </p>
                            )}
                            {correctOpt && (
                              <p className="text-xs text-emerald-900">
                                Jawaban tepat: <strong>{correctOpt.label}</strong>
                              </p>
                            )}
                            <p className="text-sm text-slate-700 leading-relaxed">
                              {item.explanation}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleStart()}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-bold hover:brightness-105 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Coba Lagi</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 min-w-[140px] min-h-[48px] px-5 py-2.5 rounded-2xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Kembali ke Bab
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
