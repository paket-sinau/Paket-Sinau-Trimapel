import { SUBJECT_KEYS, normalizeSubjectKey, type SubjectKey } from '../types/domain';
import { parseTimestampMs } from './date';

export type TrendDirection = 'up' | 'down' | 'stable' | 'initial' | 'no_data';
export type DashboardMetricMode = 'all' | 'practice' | 'exam';

export interface ScoreTrendSummary {
  count: number;
  avgScore: number;
  previousAvg: number | null;
  recentAvg: number | null;
  delta: number;
  trend: TrendDirection;
}

export interface ClassScoreRecord {
  source: 'practice' | 'exam';
  subject?: SubjectKey | string | null;
  class_id?: string | null;
  class_name?: string | null;
  score: number;
  created_at: string;
}

export interface ClassSubjectAnalyticsRow {
  classId: string;
  className: string;
  subjects: Record<SubjectKey, ScoreTrendSummary>;
  overallAvg: number;
  totalRecords: number;
}

export interface ExamResultRow {
  id: string;
  student_id: string;
  package_id: string;
  package_title: string;
  subject?: SubjectKey | string;
  student_name: string;
  class_name: string | null;
  score: number;
  correct_count: number;
  total_questions: number;
  created_at: string;
}

export interface StudentExamTimeline {
  attempts: ExamResultRow[];
  totalAttempts: number;
  distinctPackagesCount: number;
  avgScore: number;
  highestScore: number;
  latestScore: number | null;
  previousScore: number | null;
  delta: number;
  trend: TrendDirection;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

/**
 * Computes average score and directional trend (up / down / stable)
 * from a chronological list of scores (oldest -> newest).
 */
export function computeTrendDelta(chronologicalScores: number[]): ScoreTrendSummary {
  const valid = chronologicalScores.filter((s) => Number.isFinite(s));
  const count = valid.length;

  if (count === 0) {
    return {
      count: 0,
      avgScore: 0,
      previousAvg: null,
      recentAvg: null,
      delta: 0,
      trend: 'no_data',
    };
  }

  const totalSum = valid.reduce((acc, s) => acc + s, 0);
  const avgScore = round1(totalSum / count);

  if (count === 1) {
    return {
      count: 1,
      avgScore,
      previousAvg: null,
      recentAvg: round1(valid[0]),
      delta: 0,
      trend: 'initial',
    };
  }

  const mid = Math.floor(count / 2);
  const prevSlice = valid.slice(0, mid);
  const recentSlice = valid.slice(mid);

  const previousAvg = round1(prevSlice.reduce((a, b) => a + b, 0) / prevSlice.length);
  const recentAvg = round1(recentSlice.reduce((a, b) => a + b, 0) / recentSlice.length);
  const delta = round1(recentAvg - previousAvg);

  let trend: TrendDirection = 'stable';
  if (delta >= 1) {
    trend = 'up';
  } else if (delta <= -1) {
    trend = 'down';
  }

  return {
    count,
    avgScore,
    previousAvg,
    recentAvg,
    delta,
    trend,
  };
}

export function formatTrendLabel(trend: TrendDirection, delta: number): string {
  if (trend === 'up') return `Naik +${delta}`;
  if (trend === 'down') return `Turun ${delta}`;
  if (trend === 'stable') return 'Stabil';
  if (trend === 'initial') return 'Data Awal';
  return 'Belum Ada';
}

export function buildClassSubjectAnalytics(
  classes: Array<{ id: string; name: string }>,
  records: ClassScoreRecord[],
  mode: DashboardMetricMode = 'all'
): ClassSubjectAnalyticsRow[] {
  const filteredRecords = records
    .filter((r) => mode === 'all' || r.source === mode)
    .slice()
    .sort((a, b) => parseTimestampMs(a.created_at) - parseTimestampMs(b.created_at));

  const classMap = new Map<string, { id: string; name: string }>();
  for (const c of classes) {
    classMap.set(c.id, { id: c.id, name: c.name });
  }

  // Include unassigned bucket only if there are unassigned records
  const hasUnassigned = filteredRecords.some((r) => !r.class_id);
  if (hasUnassigned) {
    classMap.set('__none__', { id: '__none__', name: 'Tanpa Kelas' });
  }

  const rows: ClassSubjectAnalyticsRow[] = [];

  for (const cls of classMap.values()) {
    const classRecords = filteredRecords.filter((r) =>
      cls.id === '__none__' ? !r.class_id : r.class_id === cls.id
    );

    const subjects = {} as Record<SubjectKey, ScoreTrendSummary>;
    let sumAll = 0;
    let countAll = 0;

    for (const sk of SUBJECT_KEYS) {
      const subScores = classRecords
        .filter((r) => normalizeSubjectKey(r.subject) === sk)
        .map((r) => Number(r.score) || 0);
      subjects[sk] = computeTrendDelta(subScores);
      for (const sc of subScores) {
        sumAll += sc;
        countAll += 1;
      }
    }

    rows.push({
      classId: cls.id,
      className: cls.name,
      subjects,
      overallAvg: countAll > 0 ? round1(sumAll / countAll) : 0,
      totalRecords: countAll,
    });
  }

  return rows;
}

export function buildStudentExamTimeline(
  examResults: ExamResultRow[],
  studentId: string,
  subjectFilter: 'all' | SubjectKey = 'all'
): StudentExamTimeline {
  const attempts = examResults
    .filter(
      (er) =>
        er.student_id === studentId &&
        (subjectFilter === 'all' || normalizeSubjectKey(er.subject) === subjectFilter)
    )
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

export interface TkaOverviewSummary {
  totalAttempts: number;
  uniqueStudents: number;
  avgScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
}

export interface TkaPackageStatItem {
  packageId: string;
  packageTitle: string;
  shortTitle: string;
  subject: SubjectKey;
  attemptsCount: number;
  uniqueStudentsCount: number;
  avgScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
}

export interface TkaScoreBucketItem {
  key: 'needs_guidance' | 'fair' | 'good' | 'excellent';
  label: string;
  shortLabel: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TkaStudentSummaryItem {
  studentId: string;
  studentName: string;
  shortName: string;
  className: string | null;
  attemptsCount: number;
  avgScore: number;
  highestScore: number;
  latestScore: number;
}

function truncateLabel(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

export function summarizeTkaOverview(examResults: ExamResultRow[], passingScore = 75): TkaOverviewSummary {
  if (examResults.length === 0) {
    return {
      totalAttempts: 0,
      uniqueStudents: 0,
      avgScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0,
    };
  }

  const scores = examResults.map((r) => Math.max(0, Math.min(100, Number(r.score) || 0)));
  const uniqueStudents = new Set(examResults.map((r) => r.student_id)).size;
  const totalSum = scores.reduce((acc, s) => acc + s, 0);
  const passedCount = scores.filter((s) => s >= passingScore).length;

  return {
    totalAttempts: examResults.length,
    uniqueStudents,
    avgScore: round1(totalSum / scores.length),
    highestScore: Math.max(...scores),
    lowestScore: Math.min(...scores),
    passRate: Math.round((passedCount / scores.length) * 100),
  };
}

export function buildTkaPackageStats(examResults: ExamResultRow[], passingScore = 75): TkaPackageStatItem[] {
  const grouped = new Map<string, ExamResultRow[]>();
  for (const row of examResults) {
    const list = grouped.get(row.package_id);
    if (list) list.push(row);
    else grouped.set(row.package_id, [row]);
  }

  const items: TkaPackageStatItem[] = [];
  for (const [packageId, rows] of grouped.entries()) {
    const scores = rows.map((r) => Math.max(0, Math.min(100, Number(r.score) || 0)));
    const avgScore = round1(scores.reduce((a, b) => a + b, 0) / scores.length);
    const passed = scores.filter((s) => s >= passingScore).length;
    const title = rows[0].package_title;
    items.push({
      packageId,
      packageTitle: title,
      shortTitle: truncateLabel(title, 22),
      subject: normalizeSubjectKey(rows[0].subject),
      attemptsCount: rows.length,
      uniqueStudentsCount: new Set(rows.map((r) => r.student_id)).size,
      avgScore,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      passRate: Math.round((passed / rows.length) * 100),
    });
  }

  return items.sort((a, b) => b.attemptsCount - a.attemptsCount || b.avgScore - a.avgScore);
}

export function buildTkaScoreDistribution(examResults: ExamResultRow[]): TkaScoreBucketItem[] {
  const total = examResults.length;
  const counts = {
    needs_guidance: 0,
    fair: 0,
    good: 0,
    excellent: 0,
  };

  for (const row of examResults) {
    const sc = Math.max(0, Math.min(100, Number(row.score) || 0));
    if (sc < 60) counts.needs_guidance += 1;
    else if (sc < 75) counts.fair += 1;
    else if (sc < 90) counts.good += 1;
    else counts.excellent += 1;
  }

  const defs: Array<{
    key: TkaScoreBucketItem['key'];
    label: string;
    shortLabel: string;
    color: string;
  }> = [
    { key: 'needs_guidance', label: 'Perlu Bimbingan (< 60)', shortLabel: '< 60', color: '#e11d48' },
    { key: 'fair', label: 'Cukup (60–74)', shortLabel: '60–74', color: '#d97706' },
    { key: 'good', label: 'Baik (75–89)', shortLabel: '75–89', color: '#2563eb' },
    { key: 'excellent', label: 'Sangat Baik (90–100)', shortLabel: '90–100', color: '#059669' },
  ];

  return defs.map((d) => ({
    key: d.key,
    label: d.label,
    shortLabel: d.shortLabel,
    count: counts[d.key],
    percentage: total > 0 ? Math.round((counts[d.key] / total) * 100) : 0,
    color: d.color,
  }));
}

export function buildTkaStudentSummaryStats(examResults: ExamResultRow[]): TkaStudentSummaryItem[] {
  const grouped = new Map<string, ExamResultRow[]>();
  for (const row of examResults) {
    const list = grouped.get(row.student_id);
    if (list) list.push(row);
    else grouped.set(row.student_id, [row]);
  }

  const items: TkaStudentSummaryItem[] = [];
  for (const [studentId, rows] of grouped.entries()) {
    const sorted = rows.slice().sort((a, b) => parseTimestampMs(a.created_at) - parseTimestampMs(b.created_at));
    const scores = sorted.map((r) => Math.max(0, Math.min(100, Number(r.score) || 0)));
    const studentName = sorted[0].student_name;
    items.push({
      studentId,
      studentName,
      shortName: truncateLabel(studentName, 16),
      className: sorted[0].class_name ?? null,
      attemptsCount: sorted.length,
      avgScore: round1(scores.reduce((a, b) => a + b, 0) / scores.length),
      highestScore: Math.max(...scores),
      latestScore: scores[scores.length - 1],
    });
  }

  return items.sort((a, b) => b.avgScore - a.avgScore || b.highestScore - a.highestScore);
}

