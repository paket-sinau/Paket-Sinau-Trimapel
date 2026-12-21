import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterChaptersByCompletion,
  getChapterCompletionDisplay,
  isChapterCompleted,
  summarizeChapterCompletion,
} from './chapterFilter';
import type { Chapter } from '../types/domain';

function makeChapter(overrides: Partial<Chapter> = {}): Chapter {
  return {
    id: overrides.id ?? 'ch-1',
    subjectId: 'sub-1',
    subject: overrides.subject ?? 'bahasa_indonesia',
    orderIndex: overrides.orderIndex ?? 1,
    title: overrides.title ?? 'Bab Contoh',
    subtitle: null,
    description: null,
    masteryTopicKey: null,
    videoUrl: overrides.videoUrl ?? 'https://www.youtube.com/watch?v=IP0A6IuvaTM',
    videoTitle: null,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00Z',
    materialCount: 1,
    practiceQuestionCount: overrides.practiceQuestionCount ?? 2,
    progress: overrides.progress ?? {
      id: 'lp-1',
      studentId: 'stu-1',
      schoolId: 'sch-1',
      chapterId: overrides.id ?? 'ch-1',
      status: 'belum_dipelajari',
      materialRead: false,
      masteryPercent: 0,
      bestScore: 0,
      attemptsCount: 0,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  };
}

test('isChapterCompleted distinguishes done vs undone chapters accurately', () => {
  const untouched = makeChapter({ id: 'c1' });
  assert.equal(isChapterCompleted(untouched), false);

  const readOnlyWithQuiz = makeChapter({
    id: 'c2',
    practiceQuestionCount: 2,
    progress: {
      id: 'lp-2',
      studentId: 'stu-1',
      schoolId: 'sch-1',
      chapterId: 'c2',
      status: 'sedang_dipelajari',
      materialRead: true,
      masteryPercent: 25,
      bestScore: 0,
      attemptsCount: 0,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  });
  assert.equal(isChapterCompleted(readOnlyWithQuiz), false);

  const readOnlyNoQuiz = makeChapter({
    id: 'c3',
    practiceQuestionCount: 0,
    progress: {
      id: 'lp-3',
      studentId: 'stu-1',
      schoolId: 'sch-1',
      chapterId: 'c3',
      status: 'sedang_dipelajari',
      materialRead: true,
      masteryPercent: 25,
      bestScore: 0,
      attemptsCount: 0,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  });
  assert.equal(isChapterCompleted(readOnlyNoQuiz), true);

  const practiced = makeChapter({
    id: 'c4',
    progress: {
      id: 'lp-4',
      studentId: 'stu-1',
      schoolId: 'sch-1',
      chapterId: 'c4',
      status: 'sudah_dipelajari',
      materialRead: true,
      masteryPercent: 75,
      bestScore: 70,
      attemptsCount: 1,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  });
  assert.equal(isChapterCompleted(practiced), true);

  const mastered = makeChapter({
    id: 'c5',
    progress: {
      id: 'lp-5',
      studentId: 'stu-1',
      schoolId: 'sch-1',
      chapterId: 'c5',
      status: 'sudah_menguasai',
      materialRead: true,
      masteryPercent: 100,
      bestScore: 100,
      attemptsCount: 1,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  });
  assert.equal(isChapterCompleted(mastered), true);
});

test('filterChaptersByCompletion and summarizeChapterCompletion work across subjects', () => {
  const list = [
    makeChapter({ id: 'm1', subject: 'matematika' }),
    makeChapter({
      id: 'm2',
      subject: 'matematika',
      progress: {
        id: 'lp-m2',
        studentId: 'stu-1',
        schoolId: 'sch-1',
        chapterId: 'm2',
        status: 'sudah_menguasai',
        materialRead: true,
        masteryPercent: 95,
        bestScore: 95,
        attemptsCount: 1,
        updatedAt: '2026-01-01T00:00:00Z',
      },
    }),
    makeChapter({
      id: 'i1',
      subject: 'ipas',
      progress: {
        id: 'lp-i1',
        studentId: 'stu-1',
        schoolId: 'sch-1',
        chapterId: 'i1',
        status: 'sudah_dipelajari',
        materialRead: true,
        masteryPercent: 60,
        bestScore: 50,
        attemptsCount: 1,
        updatedAt: '2026-01-01T00:00:00Z',
      },
    }),
  ];

  assert.deepEqual(summarizeChapterCompletion(list), {
    total: 3,
    completed: 2,
    incomplete: 1,
  });

  assert.deepEqual(
    filterChaptersByCompletion(list, 'all').map((c) => c.id),
    ['m1', 'm2', 'i1']
  );
  assert.deepEqual(
    filterChaptersByCompletion(list, 'completed').map((c) => c.id),
    ['m2', 'i1']
  );
  assert.deepEqual(
    filterChaptersByCompletion(list, 'incomplete').map((c) => c.id),
    ['m1']
  );
});

test('getChapterCompletionDisplay provides clear visual contrast between states', () => {
  const done = getChapterCompletionDisplay(
    makeChapter({
      progress: {
        id: 'lp-1',
        studentId: 'stu-1',
        schoolId: 'sch-1',
        chapterId: 'ch-1',
        status: 'sudah_menguasai',
        materialRead: true,
        masteryPercent: 100,
        bestScore: 100,
        attemptsCount: 1,
        updatedAt: '2026-01-01T00:00:00Z',
      },
    })
  );
  assert.equal(done.isCompleted, true);
  assert.equal(done.statusLabel, 'Sudah Menguasai');
  assert.ok(done.cardClass.includes('emerald'));

  const undone = getChapterCompletionDisplay(makeChapter());
  assert.equal(undone.isCompleted, false);
  assert.equal(undone.statusLabel, 'Belum Dikerjakan');
  assert.ok(!undone.cardClass.includes('emerald'));
});
