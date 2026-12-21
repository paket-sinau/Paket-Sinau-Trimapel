import type { Chapter, MasteryStatus } from '../types/domain';

export type ChapterCompletionFilter = 'all' | 'completed' | 'incomplete';

export interface ChapterCompletionSummary {
  total: number;
  completed: number;
  incomplete: number;
}

export interface ChapterCompletionDisplay {
  isCompleted: boolean;
  isInProgress: boolean;
  statusLabel: string;
  badgeClass: string;
  cardClass: string;
  progressBarClass: string;
  buttonLabel: string;
  buttonClass: string;
}

export function isChapterCompleted(
  chapter: Pick<Chapter, 'practiceQuestionCount' | 'progress'>
): boolean {
  const status: MasteryStatus = chapter.progress?.status ?? 'belum_dipelajari';
  const attemptsCount = chapter.progress?.attemptsCount ?? 0;
  const materialRead = Boolean(chapter.progress?.materialRead);
  const practiceQuestionCount = chapter.practiceQuestionCount ?? 0;

  if (attemptsCount > 0 || status === 'sudah_dipelajari' || status === 'sudah_menguasai') {
    return true;
  }

  // Chapters with no practice questions are completed once marked as studied
  if (practiceQuestionCount === 0 && materialRead) {
    return true;
  }

  return false;
}

export function summarizeChapterCompletion(
  chapters: ReadonlyArray<Pick<Chapter, 'practiceQuestionCount' | 'progress'>>
): ChapterCompletionSummary {
  let completed = 0;
  for (const ch of chapters) {
    if (isChapterCompleted(ch)) {
      completed += 1;
    }
  }
  const total = chapters.length;
  return {
    total,
    completed,
    incomplete: total - completed,
  };
}

export function filterChaptersByCompletion<T extends Pick<Chapter, 'practiceQuestionCount' | 'progress'>>(
  chapters: ReadonlyArray<T>,
  filter: ChapterCompletionFilter
): T[] {
  if (filter === 'completed') {
    return chapters.filter((ch) => isChapterCompleted(ch));
  }
  if (filter === 'incomplete') {
    return chapters.filter((ch) => !isChapterCompleted(ch));
  }
  return [...chapters];
}

export function getChapterCompletionDisplay(
  chapter: Pick<Chapter, 'videoUrl' | 'practiceQuestionCount' | 'progress'>
): ChapterCompletionDisplay {
  const completed = isChapterCompleted(chapter);
  const status: MasteryStatus = chapter.progress?.status ?? 'belum_dipelajari';
  const materialRead = Boolean(chapter.progress?.materialRead);
  const hasVideo = Boolean(chapter.videoUrl && chapter.videoUrl.trim().length > 0);

  if (completed) {
    const isMastered = status === 'sudah_menguasai';
    return {
      isCompleted: true,
      isInProgress: false,
      statusLabel: isMastered ? 'Sudah Menguasai' : 'Sudah Dikerjakan',
      badgeClass: isMastered
        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
        : 'bg-sky-100 text-sky-800 border-sky-300',
      cardClass:
        'rounded-3xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all border border-emerald-300/80 bg-gradient-to-br from-emerald-50/75 via-white/95 to-sky-50/60 shadow-[0_12px_28px_-14px_rgba(16,185,129,0.35)]',
      progressBarClass: 'bg-gradient-to-r from-emerald-500 to-teal-500',
      buttonLabel: hasVideo ? 'Lihat Materi, Video & Ulangi' : 'Lihat Materi & Ulangi',
      buttonClass:
        'w-full py-2.5 px-4 rounded-2xl border border-emerald-300 bg-white/90 text-emerald-800 text-sm font-semibold shadow-sm hover:bg-emerald-50 transition-all cursor-pointer',
    };
  }

  if (materialRead || status === 'sedang_dipelajari') {
    return {
      isCompleted: false,
      isInProgress: true,
      statusLabel: 'Materi Dibaca · Belum Latihan',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      cardClass:
        'glass-surface rounded-3xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all border-amber-200/80',
      progressBarClass: 'bg-gradient-to-r from-amber-400 to-orange-400',
      buttonLabel: 'Lanjutkan Kerjakan Latihan',
      buttonClass:
        'w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 transition-all cursor-pointer',
    };
  }

  return {
    isCompleted: false,
    isInProgress: false,
    statusLabel: 'Belum Dikerjakan',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    cardClass:
      'glass-surface rounded-3xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all',
    progressBarClass: 'bg-gradient-to-r from-sky-500 to-violet-500',
    buttonLabel: hasVideo ? 'Buka Materi, Video & Latihan' : 'Buka Materi & Latihan',
    buttonClass:
      'w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 transition-all cursor-pointer',
  };
}
