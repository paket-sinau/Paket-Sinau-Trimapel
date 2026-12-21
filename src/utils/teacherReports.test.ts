import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterChaptersByKeyword,
  filterStudentReports,
  getStudentChapterStatusForReport,
  summarizeSelectedChapterForStudents,
  type TeacherChapterStatRow,
  type TeacherStudentChapterProgressRow,
  type TeacherStudentReportRow,
} from './teacherReports';

const SAMPLE_STUDENTS: TeacherStudentReportRow[] = [
  {
    id: 's1',
    full_name: 'Nadia Putri',
    username: 'nadia.putri',
    nisn: '0011223344',
    class_id: 'c6a',
    class_name: '6A',
    chapters_done: 5,
    avg_practice: 86,
    avg_exam: 90,
    badges_count: 4,
  },
  {
    id: 's2',
    full_name: 'Bima Pratama',
    username: 'bima.p',
    nisn: '0099887766',
    class_id: 'c6b',
    class_name: '6B',
    chapters_done: 2,
    avg_practice: 72,
    avg_exam: 75,
    badges_count: 1,
  },
  {
    id: 's3',
    full_name: 'Siti Aisyah',
    username: 'siti.aisyah',
    nisn: null,
    class_id: null,
    class_name: null,
    chapters_done: 0,
    avg_practice: 0,
    avg_exam: 0,
    badges_count: 0,
  },
];

const SAMPLE_CHAPTERS: TeacherChapterStatRow[] = [
  { id: 'ch1', title: 'Bab 1: Gagasan Pokok Paragraf', subject: 'bahasa_indonesia', avg_score: 85, attempts_count: 10 },
  { id: 'ch2', title: 'Bab 2: Operasi Pecahan Senilai', subject: 'matematika', avg_score: 78, attempts_count: 8 },
  { id: 'ch3', title: 'Bab 3: Ekosistem dan Rantai Makanan', subject: 'ipas', avg_score: 90, attempts_count: 12 },
];

const SAMPLE_PROGRESS: TeacherStudentChapterProgressRow[] = [
  {
    student_id: 's1',
    chapter_id: 'ch2',
    status: 'sudah_menguasai',
    material_read: 1,
    mastery_percent: 95,
    best_score: 92,
    attempts_count: 2,
  },
  {
    student_id: 's2',
    chapter_id: 'ch2',
    status: 'sudah_dipelajari',
    material_read: 1,
    mastery_percent: 60,
    best_score: 68,
    attempts_count: 1,
  },
];

test('filterStudentReports filters by multi-token keyword across name, username, NISN, and class', () => {
  assert.deepEqual(
    filterStudentReports(SAMPLE_STUDENTS, { nameKeyword: 'nadia', classId: 'all' }).map((s) => s.id),
    ['s1']
  );
  assert.deepEqual(
    filterStudentReports(SAMPLE_STUDENTS, { nameKeyword: '009988', classId: 'all' }).map((s) => s.id),
    ['s2']
  );
  assert.deepEqual(
    filterStudentReports(SAMPLE_STUDENTS, { nameKeyword: 'bima 6b', classId: 'all' }).map((s) => s.id),
    ['s2']
  );
  assert.deepEqual(
    filterStudentReports(SAMPLE_STUDENTS, { nameKeyword: '', classId: 'c6a' }).map((s) => s.id),
    ['s1']
  );
  assert.deepEqual(
    filterStudentReports(SAMPLE_STUDENTS, { nameKeyword: '', classId: 'none' }).map((s) => s.id),
    ['s3']
  );
});

test('filterChaptersByKeyword matches chapter title and subject label keywords', () => {
  assert.deepEqual(
    filterChaptersByKeyword(SAMPLE_CHAPTERS, 'pecahan').map((c) => c.id),
    ['ch2']
  );
  assert.deepEqual(
    filterChaptersByKeyword(SAMPLE_CHAPTERS, 'ipas ekosistem').map((c) => c.id),
    ['ch3']
  );
  assert.equal(filterChaptersByKeyword(SAMPLE_CHAPTERS, '  ').length, 3);
});

test('getStudentChapterStatusForReport and summarizeSelectedChapterForStudents compute accurate per-chapter metrics', () => {
  const s1Status = getStudentChapterStatusForReport(SAMPLE_PROGRESS, 's1', 'ch2');
  assert.equal(s1Status.status, 'sudah_menguasai');
  assert.equal(s1Status.bestScore, 92);
  assert.equal(s1Status.isDone, true);

  const s3Status = getStudentChapterStatusForReport(SAMPLE_PROGRESS, 's3', 'ch2');
  assert.equal(s3Status.status, 'belum_dipelajari');
  assert.equal(s3Status.attemptsCount, 0);
  assert.equal(s3Status.isDone, false);

  const summary = summarizeSelectedChapterForStudents(SAMPLE_STUDENTS, SAMPLE_PROGRESS, 'ch2');
  assert.equal(summary.totalStudents, 3);
  assert.equal(summary.doneCount, 2);
  assert.equal(summary.masteredCount, 1);
  assert.equal(summary.attemptedCount, 2);
  assert.equal(summary.avgBestScore, 80);
});
