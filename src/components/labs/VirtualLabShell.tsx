import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  ArrowRight,
  AlertCircle,
  Loader2,
  Award,
} from 'lucide-react';
import type {
  ChapterVirtualLabPayload,
  LabSubjectKey,
  LabTaskSubmitResponse,
  StudentLabTask,
} from '../../types/virtualLab';
import type { VirtualLabModuleDefinition } from '../../lib/virtualLabRegistry';
import { loadInteractivePrefs, prefersSystemReducedMotion } from '../../lib/interactivePrefs';
import { playCorrectChime, playGentleWrongTone, playChallengeFanfare } from '../../lib/interactiveAudio';

interface VirtualLabShellProps {
  userId?: string | null;
  subject: LabSubjectKey;
  module: VirtualLabModuleDefinition;
  payload: ChapterVirtualLabPayload;
  onSubmitTask: (
    taskId: string,
    serializedState: Record<string, unknown>
  ) => Promise<LabTaskSubmitResponse>;
  onJumpToMaterial?: () => void;
}

const SUBJECT_STYLES: Record<
  LabSubjectKey,
  {
    surfaceBorder: string;
    headerBg: string;
    iconBg: string;
    accentText: string;
    primaryBtn: string;
    activeStep: string;
    doneStep: string;
    progressBar: string;
  }
> = {
  matematika: {
    surfaceBorder: 'border-violet-200',
    headerBg: 'from-violet-50 via-white to-fuchsia-50/60',
    iconBg: 'bg-violet-600 text-white',
    accentText: 'text-violet-700',
    primaryBtn: 'bg-violet-600 hover:bg-violet-700 text-white focus-visible:ring-violet-500',
    activeStep: 'border-violet-600 bg-violet-50 text-violet-900',
    doneStep: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    progressBar: 'bg-violet-600',
  },
  ipas: {
    surfaceBorder: 'border-teal-200',
    headerBg: 'from-teal-50 via-white to-emerald-50/60',
    iconBg: 'bg-teal-600 text-white',
    accentText: 'text-teal-700',
    primaryBtn: 'bg-teal-600 hover:bg-teal-700 text-white focus-visible:ring-teal-500',
    activeStep: 'border-teal-600 bg-teal-50 text-teal-900',
    doneStep: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    progressBar: 'bg-teal-600',
  },
};

function cloneState(raw: Record<string, unknown> | null | undefined, fallback: Record<string, unknown>) {
  const source = raw && typeof raw === 'object' && Object.keys(raw).length > 0 ? raw : fallback;
  return JSON.parse(JSON.stringify(source)) as Record<string, unknown>;
}

export function VirtualLabShell({
  userId,
  subject,
  module,
  payload,
  onSubmitTask,
  onJumpToMaterial,
}: VirtualLabShellProps) {
  const styles = SUBJECT_STYLES[subject];
  const tasks = useMemo(
    () => [...payload.tasks].sort((a, b) => a.orderIndex - b.orderIndex),
    [payload.tasks]
  );

  const [progressMap, setProgressMap] = useState(payload.progressByTaskId);
  const [labCompleted, setLabCompleted] = useState(payload.labCompleted);
  const [activeTaskIndex, setActiveTaskIndex] = useState(() => {
    const firstIncomplete = tasks.findIndex(
      (t) => payload.progressByTaskId[t.id]?.status !== 'correct'
    );
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });

  const activeTask: StudentLabTask | undefined = tasks[activeTaskIndex] ?? tasks[0];

  const [simState, setSimState] = useState<Record<string, unknown>>(() => {
    if (!activeTask) return cloneState(null, module.defaultInitialState);
    const saved = payload.progressByTaskId[activeTask.id]?.lastSubmittedState;
    return cloneState(saved ?? activeTask.initialState, module.defaultInitialState);
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'correct' | 'wrong' | 'error';
    message: string;
    hint?: string | null;
    explanation?: string | null;
  } | null>(null);

  const prefs = useMemo(() => loadInteractivePrefs(userId), [userId]);
  const [reduceMotion, setReduceMotion] = useState(
    () => prefs.reduceMotion || prefersSystemReducedMotion()
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = () => setReduceMotion(prefs.reduceMotion || mq.matches);
    handler();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [prefs.reduceMotion]);

  // Reset sim stage cleanly whenever switching task
  useEffect(() => {
    if (!activeTask) return;
    const prog = progressMap[activeTask.id];
    const startState =
      prog?.status === 'correct' && prog.lastSubmittedState
        ? prog.lastSubmittedState
        : activeTask.initialState;
    setSimState(cloneState(startState, module.defaultInitialState));

    if (prog?.status === 'correct' && prog.explanation) {
      setFeedback({
        kind: 'correct',
        message: 'Tugas ini sudah kamu selesaikan dengan tepat.',
        explanation: prog.explanation,
      });
    } else {
      setFeedback(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTask?.id]);

  const completedCount = useMemo(
    () => tasks.filter((t) => progressMap[t.id]?.status === 'correct').length,
    [tasks, progressMap]
  );
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  if (!activeTask) return null;

  const activeProgress = progressMap[activeTask.id];
  const isActiveTaskDone = activeProgress?.status === 'correct';
  const SimComponent = module.Component;

  const handleReset = () => {
    setSimState(cloneState(activeTask.initialState, module.defaultInitialState));
    if (!isActiveTaskDone) {
      setFeedback(null);
    }
  };

  const handleCheck = async () => {
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const serialized = module.serializeStateForSubmit(simState);
      const res = await onSubmitTask(activeTask.id, serialized);

      setProgressMap((prev) => ({
        ...prev,
        [activeTask.id]: {
          taskId: activeTask.id,
          status: res.status,
          attemptsCount: res.attemptsCount,
          lastSubmittedState: serialized,
          completedAt: res.completedAt,
          explanation: res.isCorrect ? res.explanation : null,
          updatedAt: new Date().toISOString(),
        },
      }));
      setLabCompleted(res.labCompleted);

      if (res.isCorrect) {
        if (res.labCompleted && !labCompleted) {
          playChallengeFanfare(prefs.soundEnabled);
        } else {
          playCorrectChime(prefs.soundEnabled);
        }
        setFeedback({
          kind: 'correct',
          message: res.feedback || 'Benar! Kerja bagus.',
          explanation: res.explanation,
        });
      } else {
        playGentleWrongTone(prefs.soundEnabled);
        setFeedback({
          kind: 'wrong',
          message: res.feedback || 'Belum tepat, yuk coba atur lagi.',
          hint: res.hint,
        });
      }
    } catch (err) {
      setFeedback({
        kind: 'error',
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Jawaban belum bisa dikirim. Periksa koneksi internet lalu coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const goToNextTask = () => {
    if (activeTaskIndex < tasks.length - 1) {
      setActiveTaskIndex((idx) => idx + 1);
    }
  };

  const hasNextTask = activeTaskIndex < tasks.length - 1;
  const liveReadout = module.describeState(simState);

  return (
    <section
      aria-labelledby="virtual-lab-heading"
      className={`rounded-3xl border ${styles.surfaceBorder} bg-white shadow-sm overflow-hidden`}
    >
      {/* Header */}
      <div className={`bg-gradient-to-r ${styles.headerBg} px-5 sm:px-7 py-5 border-b border-slate-100`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${styles.iconBg}`}>
              <FlaskConical className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-semibold ${styles.accentText}`}>
                Laboratorium Maya · {subject === 'matematika' ? 'Matematika' : 'IPAS'}
              </p>
              <h3 id="virtual-lab-heading" className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                {payload.lab?.title || module.title}
              </h3>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                {payload.lab?.shortGoal || module.shortGoal}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs font-semibold text-slate-500">Progres tugas</p>
            <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
              {completedCount} dari {tasks.length} selesai
            </p>
          </div>
        </div>

        {/* Clean thin progress bar */}
        <div className="mt-4 h-2 rounded-full bg-slate-200/80 overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full ${styles.progressBar} ${
              reduceMotion ? '' : 'transition-all duration-300 ease-out'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main 2-Zone Sandbox Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left / Top Zone: Large Interactive Stage */}
        <div className="lg:col-span-7 p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col justify-between gap-6">
          <SimComponent
            state={simState}
            onChange={(next) => {
              setSimState(next);
              if (feedback?.kind === 'wrong' || feedback?.kind === 'error') {
                setFeedback(null);
              }
            }}
            choices={activeTask.choices}
            disabled={submitting}
            reduceMotion={reduceMotion}
            subject={subject}
          />

          {/* Bottom stage action bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 font-medium" aria-live="polite">
              Keadaan saat ini: <span className="text-slate-800 font-semibold">{liveReadout}</span>
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                disabled={submitting}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Ulangi</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCheck()}
                disabled={submitting}
                className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-bold shadow-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-70 ${styles.primaryBtn}`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Periksa</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right / Bottom Zone: Sequential Task Deck + Feedback */}
        <div className="lg:col-span-5 p-5 sm:p-6 bg-slate-50/50 space-y-5">
          {/* Task step selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">Daftar tugas berurutan</p>
            <div className="space-y-2" role="tablist" aria-label="Pilih tugas laboratorium">
              {tasks.map((task, idx) => {
                const prog = progressMap[task.id];
                const done = prog?.status === 'correct';
                const active = idx === activeTaskIndex;
                return (
                  <button
                    key={task.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTaskIndex(idx)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                      active
                        ? styles.activeStep
                        : done
                          ? styles.doneStep
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : active
                              ? styles.iconBg
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {done ? '✓' : idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold truncate">{task.title}</span>
                    </div>
                    <span className="text-[11px] font-medium shrink-0 text-slate-500">
                      {done ? 'Selesai' : active ? 'Aktif' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active task instruction */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-500 tabular-nums">
              Tugas {activeTaskIndex + 1} dari {tasks.length}
              {activeProgress?.attemptsCount
                ? ` · ${activeProgress.attemptsCount} percobaan`
                : ''}
            </p>
            <h4 className="font-display text-base font-bold text-slate-900">
              {activeTask.title}
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">{activeTask.instruction}</p>
          </div>

          {/* Feedback & Explanation (shown ONLY after submit) */}
          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-2xl border p-4 space-y-2 ${
                feedback.kind === 'correct'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : feedback.kind === 'wrong'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {feedback.kind === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      feedback.kind === 'wrong' ? 'text-amber-600' : 'text-rose-600'
                    }`}
                  />
                )}
                <div className="space-y-1.5 min-w-0">
                  <p className="text-sm font-bold">{feedback.message}</p>
                  {feedback.kind === 'wrong' && feedback.hint && (
                    <p className="text-xs leading-relaxed text-amber-900">
                      Petunjuk: {feedback.hint}
                    </p>
                  )}
                  {feedback.kind === 'correct' && feedback.explanation && (
                    <p className="text-xs leading-relaxed text-emerald-900">
                      {feedback.explanation}
                    </p>
                  )}
                </div>
              </div>

              {feedback.kind === 'correct' && hasNextTask && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={goToNextTask}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Tugas berikutnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Completion summary banner */}
          {labCompleted && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 p-4 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-emerald-950">
                    Semua tugas lab tuntas
                  </p>
                  <p className="text-xs text-emerald-800">
                    Hebat! Kamu sudah menyelesaikan {tasks.length} percobaan di bab ini.
                  </p>
                </div>
              </div>
              {onJumpToMaterial && (
                <button
                  type="button"
                  onClick={onJumpToMaterial}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold hover:bg-emerald-100/70 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut ke materi subbab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
