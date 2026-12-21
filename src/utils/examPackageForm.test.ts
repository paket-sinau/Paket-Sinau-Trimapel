import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeExamPackageStatus, validateAndNormalizeExamPackageInput } from './examPackageForm';

test('validateAndNormalizeExamPackageInput accepts valid published package edits', () => {
  const { error, payload } = validateAndNormalizeExamPackageInput({
    subject: 'matematika',
    title: '  Paket TKA Matematika Revisi  ',
    description: '  Deskripsi terbaru untuk siswa kelas 6.  ',
    instructions: '  Kerjakan dengan teliti selama 90 menit.  ',
    category: 'Try Out TKA',
    durationMinutes: '90',
    status: 'aktif',
    accessMode: 'gratis',
    maxAttempts: '3',
    isGlobal: true,
    randomizeQuestions: false,
    randomizeOptions: true,
    allowReviewAfterSubmit: true,
    questionIds: ['q1', 'q2', 'q1'],
  });

  assert.equal(error, null);
  assert.ok(payload);
  assert.equal(payload.subject, 'matematika');
  assert.equal(payload.title, 'Paket TKA Matematika Revisi');
  assert.equal(payload.description, 'Deskripsi terbaru untuk siswa kelas 6.');
  assert.equal(payload.instructions, 'Kerjakan dengan teliti selama 90 menit.');
  assert.equal(payload.category, 'Try Out TKA');
  assert.equal(payload.durationMinutes, 90);
  assert.equal(payload.status, 'aktif');
  assert.equal(payload.accessMode, 'gratis');
  assert.equal(payload.maxAttempts, 3);
  assert.equal(payload.isGlobal, true);
  assert.equal(payload.randomizeQuestions, false);
  assert.equal(payload.randomizeOptions, true);
  assert.equal(payload.allowReviewAfterSubmit, true);
  assert.deepEqual(payload.questionIds, ['q1', 'q2']);
});

test('validateAndNormalizeExamPackageInput rejects blank title or invalid duration', () => {
  const noTitle = validateAndNormalizeExamPackageInput({ title: '   ', durationMinutes: 60 });
  assert.ok(noTitle.error);
  assert.equal(noTitle.payload, null);

  const zeroDuration = validateAndNormalizeExamPackageInput({ title: 'Paket Uji', durationMinutes: 0 });
  assert.ok(zeroDuration.error);
  assert.equal(zeroDuration.payload, null);

  const overDuration = validateAndNormalizeExamPackageInput({ title: 'Paket Uji', durationMinutes: 601 });
  assert.ok(overDuration.error);
  assert.equal(overDuration.payload, null);
});

test('validateAndNormalizeExamPackageInput normalizes cleared description and default instructions', () => {
  const { error, payload } = validateAndNormalizeExamPackageInput({
    title: 'Paket Uji',
    description: '   ',
    instructions: '',
    durationMinutes: 45,
    maxAttempts: '',
  });
  assert.equal(error, null);
  assert.equal(payload?.description, null);
  assert.equal(payload?.instructions, 'Bacalah setiap soal dengan teliti sebelum memilih jawaban.');
  assert.equal(payload?.maxAttempts, null);
});

test('normalizeExamPackageStatus falls back cleanly for invalid values', () => {
  assert.equal(normalizeExamPackageStatus('draft'), 'draft');
  assert.equal(normalizeExamPackageStatus('aktif'), 'aktif');
  assert.equal(normalizeExamPackageStatus('selesai'), 'selesai');
  assert.equal(normalizeExamPackageStatus('arsip'), 'arsip');
  assert.equal(normalizeExamPackageStatus('invalid', 'aktif'), 'aktif');
});
