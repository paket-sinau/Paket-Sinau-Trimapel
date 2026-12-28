import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countAssignedExams,
  countPendingAssignedExams,
  filterAndSortStudentExams,
  formatIndonesianDueDate,
  isAssignedExamCompleted,
  isExamAssigned,
} from './studentExams';
import type { ExamPackage } from '../types/domain';

function makeExam(partial: Partial<ExamPackage> & { id: string }): ExamPackage {
  return {
    id: partial.id,
    subject: partial.subject ?? 'matematika',
    title: partial.title ?? partial.id,
    description: null,
    instructions: null,
    category: 'Try Out',
    durationMinutes: 60,
    startAt: null,
    endAt: null,
    status: 'aktif',
    randomizeQuestions: false,
    randomizeOptions: false,
    allowReviewAfterSubmit: true,
    questionCount: 20,
    createdAt: '2026-12-01T00:00:00Z',
    assignmentId: partial.assignmentId,
    dueAt: partial.dueAt ?? null,
    latestResult: partial.latestResult ?? null,
  };
}

test('studentExams detects assignments strictly from assignmentId and sorts them first', () => {
  const exams = [
    makeExam({ id: 'reg-1', subject: 'bahasa_indonesia' }),
    makeExam({ id: 'task-1', subject: 'matematika', assignmentId: 'asg-1', dueAt: '2026-12-30T10:00:00Z' }),
    makeExam({ id: 'reg-2', subject: 'ipas' }),
    makeExam({
      id: 'task-2',
      subject: 'ipas',
      assignmentId: 'asg-2',
      latestResult: {
        id: 'res-1',
        sessionId: 'sess-1',
        packageId: 'task-2',
        studentId: 'stu-1',
        schoolId: 'sch-1',
        score: 90,
        correctCount: 18,
        wrongCount: 2,
        unansweredCount: 0,
        totalQuestions: 20,
        percentage: 90,
        durationSeconds: 1200,
        createdAt: '2026-12-20T10:00:00Z',
      },
    }),
  ];

  assert.equal(isExamAssigned(exams[0]), false);
  assert.equal(isExamAssigned(exams[1]), true);
  assert.equal(isAssignedExamCompleted(exams[1]), false);
  assert.equal(isAssignedExamCompleted(exams[3]), true);
  assert.equal(countAssignedExams(exams), 2);
  assert.equal(countPendingAssignedExams(exams), 1);

  const sortedAll = filterAndSortStudentExams(exams, {
    assignmentTab: 'all',
    subjectFilter: 'all',
  });
  assert.deepEqual(
    sortedAll.map((e) => e.id),
    ['task-1', 'task-2', 'reg-1', 'reg-2']
  );

  const assignedOnly = filterAndSortStudentExams(exams, {
    assignmentTab: 'assigned',
    subjectFilter: 'all',
  });
  assert.deepEqual(
    assignedOnly.map((e) => e.id),
    ['task-1', 'task-2']
  );

  const assignedIpas = filterAndSortStudentExams(exams, {
    assignmentTab: 'assigned',
    subjectFilter: 'ipas',
  });
  assert.deepEqual(assignedIpas.map((e) => e.id), ['task-2']);
});

test('formatIndonesianDueDate formats valid dates and returns null when empty', () => {
  assert.equal(formatIndonesianDueDate(null), null);
  assert.equal(formatIndonesianDueDate(''), null);
  assert.equal(formatIndonesianDueDate('not-a-date'), null);
  const formatted = formatIndonesianDueDate('2026-12-30T10:00:00Z');
  assert.ok(formatted && formatted.includes('30') && formatted.includes('Desember') && formatted.includes('2026'));
});
