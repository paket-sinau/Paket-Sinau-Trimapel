import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudentOwnExamTimeline,
  buildSubjectExamBreakdown,
  type StudentDashboardExamItem,
} from './studentAnalytics';

const SAMPLE_EXAMS: StudentDashboardExamItem[] = [
  {
    id: 'r1',
    package_id: 'pkg-bi-1',
    package_title: 'Paket TKA Bahasa Indonesia 1',
    subject: 'bahasa_indonesia',
    score: 72,
    correct_count: 18,
    total_questions: 25,
    created_at: '2026-03-01T08:00:00Z',
  },
  {
    id: 'r2',
    package_id: 'pkg-mtk-1',
    package_title: 'Paket TKA Matematika 1',
    subject: 'matematika',
    score: 68,
    correct_count: 17,
    total_questions: 25,
    created_at: '2026-03-03T08:00:00Z',
  },
  {
    id: 'r3',
    package_id: 'pkg-bi-2',
    package_title: 'Paket TKA Bahasa Indonesia 2',
    subject: 'bahasa_indonesia',
    score: 88,
    correct_count: 22,
    total_questions: 25,
    created_at: '2026-03-05T08:00:00Z',
  },
  {
    id: 'r4',
    package_id: 'pkg-ipas-1',
    package_title: 'Paket TKA IPAS 1',
    subject: 'ipas',
    score: 80,
    correct_count: 20,
    total_questions: 25,
    created_at: '2026-03-02T08:00:00Z',
  },
];

test('buildStudentOwnExamTimeline sorts chronologically and calculates upward trend', () => {
  const timeline = buildStudentOwnExamTimeline(SAMPLE_EXAMS, 'all');
  assert.equal(timeline.totalAttempts, 4);
  assert.equal(timeline.distinctPackagesCount, 4);
  assert.deepEqual(
    timeline.attempts.map((a) => a.id),
    ['r1', 'r4', 'r2', 'r3']
  );
  assert.equal(timeline.avgScore, 77);
  assert.equal(timeline.highestScore, 88);
  assert.equal(timeline.latestScore, 88);
  assert.equal(timeline.previousScore, 68);
  assert.equal(timeline.delta, 20);
  assert.equal(timeline.trend, 'up');
});

test('buildStudentOwnExamTimeline filters by subject cleanly', () => {
  const bi = buildStudentOwnExamTimeline(SAMPLE_EXAMS, 'bahasa_indonesia');
  assert.equal(bi.totalAttempts, 2);
  assert.equal(bi.avgScore, 80);
  assert.equal(bi.delta, 16);
  assert.equal(bi.trend, 'up');

  const ipas = buildStudentOwnExamTimeline(SAMPLE_EXAMS, 'ipas');
  assert.equal(ipas.totalAttempts, 1);
  assert.equal(ipas.trend, 'initial');
});

test('buildStudentOwnExamTimeline handles empty exam list', () => {
  const empty = buildStudentOwnExamTimeline([], 'all');
  assert.equal(empty.totalAttempts, 0);
  assert.equal(empty.avgScore, 0);
  assert.equal(empty.highestScore, 0);
  assert.equal(empty.latestScore, null);
  assert.equal(empty.trend, 'no_data');
});

test('buildSubjectExamBreakdown returns all 3 subjects with independent stats', () => {
  const breakdown = buildSubjectExamBreakdown(SAMPLE_EXAMS);
  assert.equal(breakdown.length, 3);
  assert.deepEqual(
    breakdown.map((b) => b.subject),
    ['bahasa_indonesia', 'matematika', 'ipas']
  );
  assert.equal(breakdown[0].avgScore, 80);
  assert.equal(breakdown[1].avgScore, 68);
  assert.equal(breakdown[2].avgScore, 80);
});
