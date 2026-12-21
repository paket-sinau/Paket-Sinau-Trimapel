import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flag, Send } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { SUBJECT_META, normalizeSubjectKey, type AnswerPayload, type BadgeItem, type Question, type SubjectKey } from '../../types/domain';
import { isAnswerProvided } from '../../utils/scoring';
import { QuestionRenderer } from '../shared/QuestionRenderer';
import { ConfirmDialog } from '../ui/ToastAndModal';

export interface ActiveExamPayload {
  sessionId: string;
  package: {
    id: string;
    subject?: SubjectKey;
    title: string;
    instructions: string;
    durationMinutes: number;
    allowReviewAfterSubmit: boolean;
  };
  remainingSeconds: number;
  flaggedQuestions: string[];
  savedAnswers: Record<string, AnswerPayload>;
  questions: Question[];
}

export interface ExamSubmitResponse {
  result: {
    id: string;
    packageTitle: string;
    subject?: SubjectKey;
    score: number;
    correctCount: number;
    wrongCount: number;
    unansweredCount: number;
    totalQuestions: number;
    percentage: number;
    durationSeconds: number;
  };
  allowReview: boolean;
  review: Array<{
    questionId: string;
    promptText: string;
    questionType: string;
    studentAnswer: AnswerPayload | null;
    isCorrect: boolean;
    ratio: number;
    explanation: string;
    correctOptions: string[];
    correctOptionDetails?: Array<{ optionKey: string; optionText: string; imageUrl?: string | null }>;
    correctCategories: Array<{ itemText: string; imageUrl?: string | null; correctCategory: string }>;
  }> | null;
  newlyUnlockedBadges: BadgeItem[];
}

export function TkaExamRunner({
  examData,
  onExit,
  onSubmitted,
  onToast,
}: {
  examData: ActiveExamPayload;
  onExit: () => void;
  onSubmitted: (res: ExamSubmitResponse) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerPayload>>(examData.savedAnswers || {});
  const [flagged, setFlagged] = useState<string[]>(examData.flaggedQuestions || []);
  const [secondsLeft, setSecondsLeft] = useState<number>(examData.remainingSeconds);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;
  const submittingRef = useRef(false);
  const startedAtMsRef = useRef<number>(Date.now());
  const autoSubmittedSessionRef = useRef<string | null>(null);

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers(examData.savedAnswers || {});
    setFlagged(examData.flaggedQuestions || []);
    setSecondsLeft(examData.remainingSeconds);
    secondsLeftRef.current = examData.remainingSeconds;
    setConfirmOpen(false);
    setSubmitting(false);
    submittingRef.current = false;
    startedAtMsRef.current = Date.now();
    autoSubmittedSessionRef.current = null;
  }, [examData.sessionId]);

  const handleFinalSubmit = async (autoExpired = false) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    const totalDuration = examData.package.durationMinutes * 60;
    const elapsedSinceMount = Math.max(0, Math.round((Date.now() - startedAtMsRef.current) / 1000));
    const computedDuration = Math.max(
      1,
      totalDuration - secondsLeftRef.current > 0
        ? totalDuration - secondsLeftRef.current
        : elapsedSinceMount
    );
    try {
      const res = await apiRequest<ExamSubmitResponse>(
        `/api/student/exams/sessions/${examData.sessionId}/submit`,
        {
          method: 'POST',
          body: JSON.stringify({
            answers: answersRef.current,
            durationSeconds: computedDuration,
          }),
        }
      );
      if (autoExpired) {
        onToast('error', 'Waktu ujian habis! Jawabanmu telah dikumpulkan otomatis.');
      } else {
        onToast('success', 'Ujian TKA berhasil dikumpulkan!');
      }
      onSubmitted(res);
    } catch (err) {
      onToast('error', (err as Error).message);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (examData.remainingSeconds <= 0) {
      if (autoSubmittedSessionRef.current !== examData.sessionId) {
        autoSubmittedSessionRef.current = examData.sessionId;
        void handleFinalSubmit(true);
      }
      return;
    }

    const timer = window.setInterval(() => {
      if (secondsLeftRef.current <= 1) {
        window.clearInterval(timer);
        secondsLeftRef.current = 0;
        setSecondsLeft(0);
        if (autoSubmittedSessionRef.current !== examData.sessionId) {
          autoSubmittedSessionRef.current = examData.sessionId;
          void handleFinalSubmit(true);
        }
        return;
      }
      const nextSec = secondsLeftRef.current - 1;
      secondsLeftRef.current = nextSec;
      setSecondsLeft(nextSec);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examData.sessionId]);

  const currentQuestion = examData.questions[currentIndex];

  const handleAnswerChange = async (questionId: string, payload: AnswerPayload) => {
    const next = { ...answers, [questionId]: payload };
    setAnswers(next);
    try {
      await apiRequest(`/api/student/exams/sessions/${examData.sessionId}/answer`, {
        method: 'PUT',
        body: JSON.stringify({ questionId, answerPayload: payload }),
      });
    } catch {
      // silent retry on next answer or final submit
    }
  };

  const toggleFlag = async (questionId: string) => {
    const nextFlagged = flagged.includes(questionId)
      ? flagged.filter((id) => id !== questionId)
      : [...flagged, questionId];
    setFlagged(nextFlagged);
    try {
      await apiRequest(`/api/student/exams/sessions/${examData.sessionId}/answer`, {
        method: 'PUT',
        body: JSON.stringify({ flaggedQuestions: nextFlagged }),
      });
    } catch {
      // ignore
    }
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const answeredCount = examData.questions.filter((q) => isAnswerProvided(q, answers[q.id])).length;

  return (
    <div className="space-y-6">
      {/* Top Exam Header Bar */}
      <div className="glass-surface rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="px-3.5 py-2 rounded-2xl bg-white/80 border border-white text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Kembali
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {examData.package.subject && (() => {
                const sm = SUBJECT_META[normalizeSubjectKey(examData.package.subject)];
                return (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${sm.badgeClass}`}>
                    {sm.label}
                  </span>
                );
              })()}
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
                {examData.package.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
              Terjawab {answeredCount} dari {examData.questions.length} soal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono text-sm font-semibold tabular-nums ${
              secondsLeft <= 180
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-blue-200 bg-blue-50 text-blue-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(secondsLeft)}</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>Kumpulkan</span>
          </button>
        </div>
      </div>

      {/* Main Split: Question Stage + Number Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-surface rounded-3xl p-6">
          {currentQuestion && (
            <>
              <div className="flex items-center justify-between border-b border-white/70 pb-4 mb-5">
                <span className="font-display font-bold text-slate-900 tabular-nums">
                  Nomor {currentIndex + 1} / {examData.questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    flagged.includes(currentQuestion.id)
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{flagged.includes(currentQuestion.id) ? 'Ditandai Ragu-ragu' : 'Tandai Tinjau Ulang'}</span>
                </button>
              </div>

              <QuestionRenderer
                question={currentQuestion}
                indexNumber={currentIndex + 1}
                answer={answers[currentQuestion.id]}
                onChange={(payload) => handleAnswerChange(currentQuestion.id, payload)}
              />

              <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>

                {currentIndex < examData.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(examData.questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105"
                  >
                    <span>Selanjutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-sm hover:brightness-105"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Selesai & Kumpulkan</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Question Number Navigator */}
        <aside className="lg:col-span-4 glass-surface rounded-3xl p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Navigasi Nomor Soal</h3>
          <div className="grid grid-cols-5 gap-2">
            {examData.questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isDone = isAnswerProvided(q, answers[q.id]);
              const isFlag = flagged.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Soal nomor ${idx + 1}`}
                  className={`h-10 rounded-xl text-xs font-bold tabular-nums border transition-colors ${
                    isCurrent
                      ? 'border-sky-500 bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                      : isFlag
                        ? 'border-amber-400 bg-amber-100 text-amber-900'
                        : isDone
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>Sudah dijawab</span>
              <span className="font-semibold text-emerald-700 tabular-nums">{answeredCount} soal</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Ditandai ragu-ragu</span>
              <span className="font-semibold text-amber-700 tabular-nums">{flagged.length} soal</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Belum dijawab</span>
              <span className="font-semibold text-slate-700 tabular-nums">
                {examData.questions.length - answeredCount} soal
              </span>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Akhiri & Kumpulkan Ujian?"
        message={`Kamu telah menjawab ${answeredCount} dari ${examData.questions.length} soal. Setelah dikumpulkan, jawaban tidak dapat diubah lagi.`}
        confirmLabel={submitting ? 'Mengumpulkan...' : 'Ya, Kumpulkan Sekarang'}
        onConfirm={() => void handleFinalSubmit(false)}
        onCancel={() => {
          if (!submitting) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
