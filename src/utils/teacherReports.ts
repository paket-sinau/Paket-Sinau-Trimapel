import { SUBJECT_META, normalizeSubjectKey, type SubjectKey } from '../types/domain';

export interface TeacherStudentReportRow {
  id: string;
  full_name: string;
  username: string;
  nisn: string | null;
  class_id?: string | null;
  class_name: string | null;
  chapters_done: number;
  avg_practice: number;
  avg_exam: number;
  badges_count: number;
}

export interface TeacherChapterStatRow {
  id: string;
  title: string;
  subject?: SubjectKey | string;
  order_index?: number;
  avg_score: number;
  attempts_count: number;
}

export interface TeacherStudentChapterProgressRow {
  student_id: string;
  chapter_id: string;
  status: 'belum_dipelajari' | 'sudah_dipelajari' | 'sudah_menguasai' | string;
  material_read: number;
  mastery_percent: number;
  best_score: number;
  attempts_count: number;
}

export interface RaporFilterCriteria {
  nameKeyword: string;
  classId: string;
}

export interface StudentChapterReportStatus {
  status: 'belum_dipelajari' | 'sudah_dipelajari' | 'sudah_menguasai';
  statusLabel: string;
  toneClass: string;
  masteryPercent: number;
  bestScore: number;
  attemptsCount: number;
  isDone: boolean;
}

export function filterChaptersByKeyword<T extends { title: string; subject?: SubjectKey | string }>(
  chapters: T[],
  keyword: string
): T[] {
  const tokens = keyword
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return chapters;

  return chapters.filter((chapter) => {
    const subjectMeta = SUBJECT_META[normalizeSubjectKey(chapter.subject)];
    const haystack = `${chapter.title} ${subjectMeta.label} ${subjectMeta.shortLabel}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

export function filterStudentReports(
  reports: TeacherStudentReportRow[],
  criteria: RaporFilterCriteria
): TeacherStudentReportRow[] {
  const tokens = criteria.nameKeyword
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return reports.filter((row) => {
    if (criteria.classId === 'none') {
      if (row.class_id) return false;
    } else if (criteria.classId && criteria.classId !== 'all') {
      if (row.class_id !== criteria.classId) return false;
    }

    if (tokens.length === 0) return true;
    const haystack = `${row.full_name} ${row.username} ${row.nisn ?? ''} ${row.class_name ?? ''}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

export function getStudentChapterStatusForReport(
  progressRows: TeacherStudentChapterProgressRow[],
  studentId: string,
  chapterId: string
): StudentChapterReportStatus {
  const match = progressRows.find(
    (p) => p.student_id === studentId && p.chapter_id === chapterId
  );

  if (!match) {
    return {
      status: 'belum_dipelajari',
      statusLabel: 'Belum Dikerjakan',
      toneClass: 'bg-slate-100 text-slate-600 border-slate-200',
      masteryPercent: 0,
      bestScore: 0,
      attemptsCount: 0,
      isDone: false,
    };
  }

  if (match.status === 'sudah_menguasai') {
    return {
      status: 'sudah_menguasai',
      statusLabel: 'Sudah Menguasai',
      toneClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      masteryPercent: match.mastery_percent ?? 0,
      bestScore: match.best_score ?? 0,
      attemptsCount: match.attempts_count ?? 0,
      isDone: true,
    };
  }

  if (match.status === 'sudah_dipelajari') {
    return {
      status: 'sudah_dipelajari',
      statusLabel: 'Sudah Dipelajari',
      toneClass: 'bg-blue-50 text-blue-700 border-blue-200',
      masteryPercent: match.mastery_percent ?? 0,
      bestScore: match.best_score ?? 0,
      attemptsCount: match.attempts_count ?? 0,
      isDone: true,
    };
  }

  return {
    status: 'belum_dipelajari',
    statusLabel: 'Belum Dikerjakan',
    toneClass: 'bg-slate-100 text-slate-600 border-slate-200',
    masteryPercent: match.mastery_percent ?? 0,
    bestScore: match.best_score ?? 0,
    attemptsCount: match.attempts_count ?? 0,
    isDone: false,
  };
}

export function summarizeSelectedChapterForStudents(
  students: TeacherStudentReportRow[],
  progressRows: TeacherStudentChapterProgressRow[],
  chapterId: string
): {
  totalStudents: number;
  doneCount: number;
  masteredCount: number;
  attemptedCount: number;
  avgBestScore: number;
} {
  if (students.length === 0 || !chapterId || chapterId === 'all') {
    return {
      totalStudents: students.length,
      doneCount: 0,
      masteredCount: 0,
      attemptedCount: 0,
      avgBestScore: 0,
    };
  }

  let doneCount = 0;
  let masteredCount = 0;
  let attemptedCount = 0;
  let scoreSum = 0;

  for (const student of students) {
    const status = getStudentChapterStatusForReport(progressRows, student.id, chapterId);
    if (status.isDone) doneCount += 1;
    if (status.status === 'sudah_menguasai') masteredCount += 1;
    if (status.attemptsCount > 0) {
      attemptedCount += 1;
      scoreSum += status.bestScore;
    }
  }

  return {
    totalStudents: students.length,
    doneCount,
    masteredCount,
    attemptedCount,
    avgBestScore: attemptedCount > 0 ? Math.round((scoreSum / attemptedCount) * 10) / 10 : 0,
  };
}
