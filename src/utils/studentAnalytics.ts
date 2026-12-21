import { SUBJECT_KEYS, normalizeSubjectKey, type SubjectKey } from '../types/domain';
import { parseTimestampMs } from './date';
import type { TrendDirection } from './teacherAnalytics';

export interface StudentDashboardExamItem {
  id: string;
  package_id: string;
  package_title: string;
  subject?: SubjectKey | string;
  score: number;
  correct_count: number;
  total_questions: number;
  percentage?: number;
  created_at: string;
}

export interface StudentOwnTimelineSummary {
  attempts: StudentDashboardExamItem[];
  totalAttempts: number;
  distinctPackagesCount: number;
  avgScore: number;
  highestScore: number;
  latestScore: number | null;
  previousScore: number | null;
  delta: number;
  trend: TrendDirection;
}

export interface SubjectExamSummary {
  subject: SubjectKey;
  attemptsCount: number;
  avgScore: number;
  highestScore: number;
  latestScore: number | null;
  delta: number;
  trend: TrendDirection;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function buildStudentOwnExamTimeline(
  examResults: StudentDashboardExamItem[],
  subjectFilter: 'all' | SubjectKey = 'all'
): StudentOwnTimelineSummary {
  const attempts = examResults
    .filter((er) => subjectFilter === 'all' || normalizeSubjectKey(er.subject) === subjectFilter)
    .slice()
    .sort((a, b) => parseTimestampMs(a.created_at) - parseTimestampMs(b.created_at));

  if (attempts.length === 0) {
    return {
      attempts: [],
      totalAttempts: 0,
      distinctPackagesCount: 0,
      avgScore: 0,
      highestScore: 0,
      latestScore: null,
      previousScore: null,
      delta: 0,
      trend: 'no_data',
    };
  }

  const scores = attempts.map((a) => Number(a.score) || 0);
  const avgScore = round1(scores.reduce((acc, s) => acc + s, 0) / scores.length);
  const highestScore = Math.max(...scores);
  const latestScore = scores[scores.length - 1];
  const previousScore = scores.length >= 2 ? scores[scores.length - 2] : null;
  const distinctPackagesCount = new Set(attempts.map((a) => a.package_id)).size;

  const delta = previousScore !== null ? round1(latestScore - previousScore) : 0;
  let trend: TrendDirection = 'initial';
  if (previousScore !== null) {
    if (delta >= 1) trend = 'up';
    else if (delta <= -1) trend = 'down';
    else trend = 'stable';
  }

  return {
    attempts,
    totalAttempts: attempts.length,
    distinctPackagesCount,
    avgScore,
    highestScore,
    latestScore,
    previousScore,
    delta,
    trend,
  };
}

export function buildSubjectExamBreakdown(
  examResults: StudentDashboardExamItem[]
): SubjectExamSummary[] {
  return SUBJECT_KEYS.map((subject) => {
    const subTimeline = buildStudentOwnExamTimeline(examResults, subject);
    return {
      subject,
      attemptsCount: subTimeline.totalAttempts,
      avgScore: subTimeline.avgScore,
      highestScore: subTimeline.highestScore,
      latestScore: subTimeline.latestScore,
      delta: subTimeline.delta,
      trend: subTimeline.trend,
    };
  });
}
