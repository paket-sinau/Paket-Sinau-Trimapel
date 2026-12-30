import { useEffect, useState } from 'react';
import { FlaskConical, Loader2 } from 'lucide-react';
import type { ChapterVirtualLabPayload } from '../../types/virtualLab';
import { fetchChapterVirtualLab, submitVirtualLabTask } from '../../lib/virtualLabApi';
import { getVirtualLabModuleBySimKey } from '../../lib/virtualLabRegistry';
import { getLabUnavailableCopy, isLabSubjectEligible } from '../../utils/virtualLab';
import { VirtualLabShell } from './VirtualLabShell';

interface ChapterVirtualLabProps {
  userId?: string | null;
  subject: string;
  chapterId: string;
  onJumpToMaterial?: () => void;
}

/**
 * Chapter-level Virtual Lab entry point for StudentPortal.
 * - Bahasa Indonesia chapters render NOTHING (null).
 * - Matematika & IPAS chapters fetch lab config & tasks from server RPC.
 * - When SQL/backend is not installed or the chapter's lab module is not yet registered,
 *   shows an honest "Laboratorium bab ini sedang disiapkan" card without blocking video,
 *   material, or practice questions.
 */
export function ChapterVirtualLab({
  userId,
  subject,
  chapterId,
  onJumpToMaterial,
}: ChapterVirtualLabProps) {
  const eligible = isLabSubjectEligible(subject);
  const [loading, setLoading] = useState(eligible);
  const [payload, setPayload] = useState<ChapterVirtualLabPayload | null>(null);

  useEffect(() => {
    if (!eligible || !chapterId) {
      setLoading(false);
      setPayload(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchChapterVirtualLab(chapterId)
      .then((res) => {
        if (!cancelled) {
          setPayload(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPayload({
            available: false,
            reason: 'backend_unavailable',
            chapterId,
            lab: null,
            tasks: [],
            progressByTaskId: {},
            completedTasksCount: 0,
            totalTasksCount: 0,
            labCompleted: false,
            labCompletedAt: null,
          });
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eligible, chapterId]);

  // Rule: Bahasa Indonesia chapters NEVER display a virtual lab card
  if (!eligible) {
    return null;
  }

  const isMath = subject === 'matematika';
  const accentClasses = isMath
    ? 'border-violet-200 bg-violet-50/40 text-violet-800'
    : 'border-teal-200 bg-teal-50/40 text-teal-800';
  const iconBgClasses = isMath
    ? 'bg-violet-100 text-violet-700'
    : 'bg-teal-100 text-teal-700';

  if (loading) {
    return (
      <div className={`rounded-2xl border p-5 flex items-center gap-3 ${accentClasses}`}>
        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
        <p className="text-sm font-medium">Memuat Laboratorium Maya...</p>
      </div>
    );
  }

  const module = payload?.lab ? getVirtualLabModuleBySimKey(payload.lab.simKey) : null;

  if (!payload || !payload.available || !module || payload.tasks.length === 0) {
    const reason = !payload?.available
      ? payload?.reason ?? 'backend_unavailable'
      : !module
        ? 'not_registered'
        : 'no_tasks';
    const copy = getLabUnavailableCopy(reason);

    return (
      <section
        aria-label="Status Laboratorium Maya"
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 ${accentClasses}`}
      >
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconBgClasses}`}>
          <FlaskConical className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold opacity-80">
            Laboratorium Maya · {isMath ? 'Matematika' : 'IPAS'}
          </p>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mt-0.5">
            {copy.title}
          </h3>
          <p className="text-sm text-slate-600 mt-1">{copy.description}</p>
        </div>
      </section>
    );
  }

  return (
    <VirtualLabShell
      userId={userId}
      subject={subject}
      module={module}
      payload={payload}
      onSubmitTask={submitVirtualLabTask}
      onJumpToMaterial={onJumpToMaterial}
    />
  );
}
