import { useEffect, useState } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import type { ChapterComicPayload } from '../../types/comic';
import {
  fetchChapterComic,
  saveStudentComicProgress,
  submitComicInteractionAnswer,
} from '../../lib/comicApi';
import { getComicModuleByKey } from '../../lib/comicRegistry';
import { getComicUnavailableCopy, isComicSubjectEligible } from '../../utils/comic';
import { ComicShell } from './ComicShell';

interface ChapterComicProps {
  userId?: string | null;
  subject: string;
  chapterId: string;
  onJumpToMaterial?: () => void;
}

export function ChapterComic({
  userId,
  subject,
  chapterId,
  onJumpToMaterial,
}: ChapterComicProps) {
  const eligible = isComicSubjectEligible(subject);
  const [loading, setLoading] = useState(eligible);
  const [payload, setPayload] = useState<ChapterComicPayload | null>(null);

  useEffect(() => {
    if (!eligible || !chapterId) {
      setLoading(false);
      setPayload(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchChapterComic(chapterId)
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
            comic: null,
            panels: [],
            interactions: [],
            progress: null,
            interactionProgressById: {},
            masteredInteractionsCount: 0,
            totalInteractionsCount: 0,
            comicCompleted: false,
            comicCompletedAt: null,
          });
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eligible, chapterId]);

  if (!eligible) {
    return null;
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-blue-200 bg-sky-50/60 p-5 flex items-center gap-3 text-blue-800">
        <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium">Memuat Komik Interaktif...</p>
      </div>
    );
  }

  const registeredModule = payload?.comic ? getComicModuleByKey(payload.comic.comicKey) : null;

  if (!payload || !payload.available || !payload.comic || payload.panels.length === 0) {
    const reason = !payload?.available
      ? payload?.reason ?? 'backend_unavailable'
      : !registeredModule && payload.panels.length === 0
        ? 'not_registered'
        : 'no_panels';
    const copy = getComicUnavailableCopy(reason);

    return (
      <section
        aria-label="Status Komik Interaktif"
        className="rounded-2xl border border-blue-200 bg-sky-50/50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 text-blue-900"
      >
        <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-blue-700">Komik Interaktif · Bahasa Indonesia</p>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mt-0.5">
            {copy.title}
          </h3>
          <p className="text-sm text-slate-600 mt-1">{copy.description}</p>
        </div>
      </section>
    );
  }

  return (
    <ComicShell
      userId={userId}
      payload={payload}
      onSaveProgress={saveStudentComicProgress}
      onSubmitInteraction={submitComicInteractionAnswer}
      onJumpToMaterial={onJumpToMaterial}
    />
  );
}
