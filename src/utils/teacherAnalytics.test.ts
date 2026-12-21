import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClassSubjectAnalytics,
  buildStudentExamTimeline,
  buildTkaPackageStats,
  buildTkaScoreDistribution,
  buildTkaStudentSummaryStats,
  computeTrendDelta,
  formatTrendLabel,
  summarizeTkaOverview,
  type ClassScoreRecord,
  type ExamResultRow,
} from './teacherAnalytics';

test('computeTrendDelta detects upward, downward, stable, initial, and empty trends', () => {
  const up = computeTrendDelta([65, 70, 82, 88]);
  assert.equal(up.trend, 'up');
  assert.equal(up.previousAvg, 67.5);
  assert.equal(up.recentAvg, 85);
  assert.equal(up.delta, 17.5);
  assert.equal(formatTrendLabel(up.trend, up.delta), 'Naik +17.5');

  const down = computeTrendDelta([90, 85, 72, 68]);
  assert.equal(down.trend, 'down');
  assert.equal(down.delta, -17.5);
  assert.equal(formatTrendLabel(down.trend, down.delta), 'Turun -17.5');

  const stable = computeTrendDelta([80, 80.5]);
  assert.equal(stable.trend, 'stable');

  const initial = computeTrendDelta([75]);
  assert.equal(initial.trend, 'initial');
  assert.equal(initial.avgScore, 75);

  const empty = computeTrendDelta([]);
  assert.equal(empty.trend, 'no_data');
  assert.equal(empty.avgScore, 0);
});

test('buildClassSubjectAnalytics aggregates 3 subjects per class and respects metric mode', () => {
  const classes = [
    { id: 'c6a', name: '6A' },
    { id: 'c6b', name: '6B' },
  ];

  const records: ClassScoreRecord[] = [
    { source: 'practice', subject: 'bahasa_indonesia', class_id: 'c6a', class_name: '6A', score: 70, created_at: '2026-01-01T10:00:00Z' },
    { source: 'exam', subject: 'bahasa_indonesia', class_id: 'c6a', class_name: '6A', score: 86, created_at: '2026-01-05T10:00:00Z' },
    { source: 'exam', subject: 'matematika', class_id: 'c6a', class_name: '6A', score: 90, created_at: '2026-01-02T10:00:00Z' },
    { source: 'exam', subject: 'matematika', class_id: 'c6a', class_name: '6A', score: 74, created_at: '2026-01-06T10:00:00Z' },
    { source: 'practice', subject: 'ipas', class_id: 'c6b', class_name: '6B', score: 88, created_at: '2026-01-03T10:00:00Z' },
  ];

  const allMode = buildClassSubjectAnalytics(classes, records, 'all');
  assert.equal(allMode.length, 2);

  const row6a = allMode.find((r) => r.classId === 'c6a')!;
  assert.equal(row6a.subjects.bahasa_indonesia.avgScore, 78);
  assert.equal(row6a.subjects.bahasa_indonesia.trend, 'up');
  assert.equal(row6a.subjects.bahasa_indonesia.delta, 16);

  assert.equal(row6a.subjects.matematika.avgScore, 82);
  assert.equal(row6a.subjects.matematika.trend, 'down');
  assert.equal(row6a.subjects.matematika.delta, -16);

  assert.equal(row6a.subjects.ipas.trend, 'no_data');

  const examOnly = buildClassSubjectAnalytics(classes, records, 'exam');
  const row6bExam = examOnly.find((r) => r.classId === 'c6b')!;
  assert.equal(row6bExam.totalRecords, 0);
});

test('buildStudentExamTimeline sorts chronologically and calculates score progression', () => {
  const results: ExamResultRow[] = [
    {
      id: 'r2',
      student_id: 'stu1',
      package_id: 'pkg2',
      package_title: 'Paket TKA Matematika 1',
      subject: 'matematika',
      student_name: 'Nadia',
      class_name: '6A',
      score: 88,
      correct_count: 16,
      total_questions: 18,
      created_at: '2026-02-02T09:00:00Z',
    },
    {
      id: 'r1',
      student_id: 'stu1',
      package_id: 'pkg1',
      package_title: 'Paket TKA Bahasa 1',
      subject: 'bahasa_indonesia',
      student_name: 'Nadia',
      class_name: '6A',
      score: 72,
      correct_count: 14,
      total_questions: 20,
      created_at: '2026-02-01T09:00:00Z',
    },
    {
      id: 'r3',
      student_id: 'stu2',
      package_id: 'pkg1',
      package_title: 'Paket TKA Bahasa 1',
      subject: 'bahasa_indonesia',
      student_name: 'Bima',
      class_name: '6A',
      score: 60,
      correct_count: 12,
      total_questions: 20,
      created_at: '2026-02-01T10:00:00Z',
    },
  ];

  const timeline = buildStudentExamTimeline(results, 'stu1', 'all');
  assert.equal(timeline.totalAttempts, 2);
  assert.equal(timeline.distinctPackagesCount, 2);
  assert.equal(timeline.attempts[0].id, 'r1');
  assert.equal(timeline.attempts[1].id, 'r2');
  assert.equal(timeline.avgScore, 80);
  assert.equal(timeline.highestScore, 88);
  assert.equal(timeline.latestScore, 88);
  assert.equal(timeline.previousScore, 72);
  assert.equal(timeline.delta, 16);
  assert.equal(timeline.trend, 'up');

  const mathOnly = buildStudentExamTimeline(results, 'stu1', 'matematika');
  assert.equal(mathOnly.totalAttempts, 1);
  assert.equal(mathOnly.trend, 'initial');
});

test('summarizeTkaOverview, buildTkaPackageStats, buildTkaScoreDistribution, and buildTkaStudentSummaryStats compute accurate TKA metrics', () => {
  const results: ExamResultRow[] = [
    {
      id: 'e1',
      student_id: 's1',
      package_id: 'p1',
      package_title: 'Paket Asesmen TKA 1',
      subject: 'bahasa_indonesia',
      student_name: 'Nadia Putri',
      class_name: '6A',
      score: 92,
      correct_count: 23,
      total_questions: 25,
      created_at: '2026-03-01T08:00:00Z',
    },
    {
      id: 'e2',
      student_id: 's2',
      package_id: 'p1',
      package_title: 'Paket Asesmen TKA 1',
      subject: 'bahasa_indonesia',
      student_name: 'Bima Sakti',
      class_name: '6A',
      score: 68,
      correct_count: 17,
      total_questions: 25,
      created_at: '2026-03-01T09:00:00Z',
    },
    {
      id: 'e3',
      student_id: 's1',
      package_id: 'p2',
      package_title: 'Paket TKA Matematika 2026',
      subject: 'matematika',
      student_name: 'Nadia Putri',
      class_name: '6A',
      score: 80,
      correct_count: 24,
      total_questions: 30,
      created_at: '2026-03-02T08:00:00Z',
    },
    {
      id: 'e4',
      student_id: 's3',
      package_id: 'p1',
      package_title: 'Paket Asesmen TKA 1',
      subject: 'bahasa_indonesia',
      student_name: 'Citra Dewi',
      class_name: '6B',
      score: 52,
      correct_count: 13,
      total_questions: 25,
      created_at: '2026-03-02T10:00:00Z',
    },
  ];

  const overview = summarizeTkaOverview(results);
  assert.equal(overview.totalAttempts, 4);
  assert.equal(overview.uniqueStudents, 3);
  assert.equal(overview.avgScore, 73);
  assert.equal(overview.highestScore, 92);
  assert.equal(overview.lowestScore, 52);
  assert.equal(overview.passRate, 50);

  const pkgStats = buildTkaPackageStats(results);
  assert.equal(pkgStats.length, 2);
  assert.equal(pkgStats[0].packageId, 'p1');
  assert.equal(pkgStats[0].attemptsCount, 3);
  assert.equal(pkgStats[0].avgScore, 70.7);
  assert.equal(pkgStats[0].highestScore, 92);
  assert.equal(pkgStats[0].lowestScore, 52);
  assert.equal(pkgStats[0].passRate, 33);

  const dist = buildTkaScoreDistribution(results);
  assert.deepEqual(
    dist.map((d) => ({ key: d.key, count: d.count, percentage: d.percentage })),
    [
      { key: 'needs_guidance', count: 1, percentage: 25 },
      { key: 'fair', count: 1, percentage: 25 },
      { key: 'good', count: 1, percentage: 25 },
      { key: 'excellent', count: 1, percentage: 25 },
    ]
  );

  const studentStats = buildTkaStudentSummaryStats(results);
  assert.equal(studentStats.length, 3);
  assert.equal(studentStats[0].studentId, 's1');
  assert.equal(studentStats[0].avgScore, 86);
  assert.equal(studentStats[0].highestScore, 92);
  assert.equal(studentStats[0].latestScore, 80);

  const emptyOverview = summarizeTkaOverview([]);
  assert.equal(emptyOverview.totalAttempts, 0);
  assert.equal(emptyOverview.passRate, 0);
});

