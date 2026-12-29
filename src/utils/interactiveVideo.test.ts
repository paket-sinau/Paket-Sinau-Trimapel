import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeQuickChallengeStars,
  enqueuePendingCheckpointAnswer,
  findSkippedBySeekCheckpoints,
  findTriggeredCheckpoint,
  formatTimeMMSS,
  getCheckpointChipDisplay,
  getEncouragingPraise,
  isCheckpointApproaching,
  isLowSpecHardware,
  parsePendingQueue,
  parseTimeMMSS,
  removePendingCheckpointAnswer,
  serializePendingQueue,
  shuffleOptionsDeterministically,
  summarizeCheckpointProgress,
  validateCheckpointInput,
} from './interactiveVideo';
import type { StudentCheckpointProgress, StudentVideoCheckpoint } from '../types/interactiveVideo';

// Contoh fixture khusus pengujian unit (bukan data produksi)
const SAMPLE_CHECKPOINTS: StudentVideoCheckpoint[] = [
  {
    id: 'cp-contoh-1',
    chapterId: 'ch-contoh-1',
    schoolId: null,
    timestampSeconds: 60,
    prompt: 'Contoh pertanyaan pertama?',
    options: [
      { key: 'A', label: 'Opsi A' },
      { key: 'B', label: 'Opsi B' },
      { key: 'C', label: 'Opsi C' },
    ],
    isActive: true,
  },
  {
    id: 'cp-contoh-2',
    chapterId: 'ch-contoh-1',
    schoolId: null,
    timestampSeconds: 120,
    prompt: 'Contoh pertanyaan kedua?',
    options: [
      { key: 'A', label: 'Opsi A' },
      { key: 'B', label: 'Opsi B' },
    ],
    isActive: true,
  },
  {
    id: 'cp-contoh-3',
    chapterId: 'ch-contoh-1',
    schoolId: null,
    timestampSeconds: 180,
    prompt: 'Contoh pertanyaan ketiga (nonaktif)?',
    options: [
      { key: 'A', label: 'Opsi A' },
      { key: 'B', label: 'Opsi B' },
    ],
    isActive: false,
  },
];

test('formatTimeMMSS formats seconds cleanly and clamps invalid input', () => {
  assert.equal(formatTimeMMSS(0), '00:00');
  assert.equal(formatTimeMMSS(65), '01:05');
  assert.equal(formatTimeMMSS(192.9), '03:12');
  assert.equal(formatTimeMMSS(-12), '00:00');
  assert.equal(formatTimeMMSS(Number.NaN), '00:00');
});

test('parseTimeMMSS accepts MM:SS, H:MM:SS, and integer seconds', () => {
  assert.deepEqual(parseTimeMMSS('01:30'), { valid: true, seconds: 90 });
  assert.deepEqual(parseTimeMMSS('1:02:05'), { valid: true, seconds: 3725 });
  assert.deepEqual(parseTimeMMSS('45'), { valid: true, seconds: 45 });
  assert.equal(parseTimeMMSS('').valid, false);
  assert.equal(parseTimeMMSS('01:65').valid, false);
  assert.equal(parseTimeMMSS('-10').valid, false);
  assert.equal(parseTimeMMSS('abc').valid, false);
});

test('findTriggeredCheckpoint pauses only on normal forward crossing with Focus Mode OFF', () => {
  const triggered = findTriggeredCheckpoint({
    checkpoints: SAMPLE_CHECKPOINTS,
    prevTimeSeconds: 59.5,
    currTimeSeconds: 60.2,
    answeredIds: new Set(),
    skippedInSessionIds: new Set(),
    focusMode: false,
  });
  assert.equal(triggered?.id, 'cp-contoh-1');

  // Focus mode suppresses auto-pause
  assert.equal(
    findTriggeredCheckpoint({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 59.5,
      currTimeSeconds: 60.2,
      answeredIds: new Set(),
      skippedInSessionIds: new Set(),
      focusMode: true,
    }),
    null
  );

  // Already answered or skipped in current session does not re-trigger
  assert.equal(
    findTriggeredCheckpoint({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 59.5,
      currTimeSeconds: 60.2,
      answeredIds: new Set(['cp-contoh-1']),
      skippedInSessionIds: new Set(),
      focusMode: false,
    }),
    null
  );
  assert.equal(
    findTriggeredCheckpoint({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 59.5,
      currTimeSeconds: 60.2,
      answeredIds: new Set(),
      skippedInSessionIds: new Set(['cp-contoh-1']),
      focusMode: false,
    }),
    null
  );

  // Seeking forward far past checkpoints (> 4s) does NOT trigger a modal stack
  assert.equal(
    findTriggeredCheckpoint({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 10,
      currTimeSeconds: 130,
      answeredIds: new Set(),
      skippedInSessionIds: new Set(),
      focusMode: false,
    }),
    null
  );

  // Inactive checkpoint never triggers
  assert.equal(
    findTriggeredCheckpoint({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 179.4,
      currTimeSeconds: 180.3,
      answeredIds: new Set(),
      skippedInSessionIds: new Set(),
      focusMode: false,
    }),
    null
  );
});

test('findSkippedBySeekCheckpoints detects jumped active unanswered checkpoints', () => {
  const skipped = findSkippedBySeekCheckpoints({
    checkpoints: SAMPLE_CHECKPOINTS,
    prevTimeSeconds: 10,
    currTimeSeconds: 190,
    answeredIds: new Set(['cp-contoh-1']),
  });
  assert.deepEqual(skipped.map((c) => c.id), ['cp-contoh-2']);

  // Normal small playback tick returns empty
  assert.deepEqual(
    findSkippedBySeekCheckpoints({
      checkpoints: SAMPLE_CHECKPOINTS,
      prevTimeSeconds: 59,
      currTimeSeconds: 61,
      answeredIds: new Set(),
    }),
    []
  );
});

test('isCheckpointApproaching activates within 2s before checkpoint', () => {
  assert.equal(isCheckpointApproaching(60, 57.5), false);
  assert.equal(isCheckpointApproaching(60, 58.2), true);
  assert.equal(isCheckpointApproaching(60, 60), false);
});

test('getCheckpointChipDisplay exposes distinct status metadata', () => {
  assert.equal(getCheckpointChipDisplay(null).status, 'unanswered');
  assert.equal(getCheckpointChipDisplay({ checkpointId: '1', status: 'correct', attemptsCount: 1, lastSelectedOptionKey: 'A', correctOptionKey: 'A', explanation: 'x', updatedAt: null }).label, 'Tuntas');
  assert.equal(getCheckpointChipDisplay({ checkpointId: '1', status: 'wrong', attemptsCount: 1, lastSelectedOptionKey: 'B', correctOptionKey: 'A', explanation: 'x', updatedAt: null }).label, 'Belum tepat');
  assert.equal(getCheckpointChipDisplay({ checkpointId: '1', status: 'skipped', attemptsCount: 0, lastSelectedOptionKey: null, correctOptionKey: null, explanation: null, updatedAt: null }).label, 'Dilewati');
});

test('summarizeCheckpointProgress counts only active checkpoints', () => {
  const progressMap: Record<string, StudentCheckpointProgress> = {
    'cp-contoh-1': {
      checkpointId: 'cp-contoh-1',
      status: 'correct',
      attemptsCount: 1,
      lastSelectedOptionKey: 'A',
      correctOptionKey: 'A',
      explanation: 'Pembahasan contoh',
      updatedAt: null,
    },
    'cp-contoh-2': {
      checkpointId: 'cp-contoh-2',
      status: 'skipped',
      attemptsCount: 0,
      lastSelectedOptionKey: null,
      correctOptionKey: null,
      explanation: null,
      updatedAt: null,
    },
  };
  const summary = summarizeCheckpointProgress(SAMPLE_CHECKPOINTS, progressMap);
  assert.deepEqual(summary, {
    total: 2,
    masteredCount: 1,
    wrongCount: 0,
    skippedCount: 1,
    unansweredCount: 0,
    allMastered: false,
  });
});

test('shuffleOptionsDeterministically preserves options and responds to seed', () => {
  const options = [
    { key: 'A', label: 'Satu' },
    { key: 'B', label: 'Dua' },
    { key: 'C', label: 'Tiga' },
    { key: 'D', label: 'Empat' },
  ];
  const s1 = shuffleOptionsDeterministically(options, 'cp-1:attempt-1');
  const s1Again = shuffleOptionsDeterministically(options, 'cp-1:attempt-1');
  assert.deepEqual(s1, s1Again);
  assert.deepEqual(
    [...s1].map((o) => o.key).sort(),
    ['A', 'B', 'C', 'D']
  );
  // Different seeds produce valid permutations
  const s2 = shuffleOptionsDeterministically(options, 'cp-1:attempt-2');
  assert.deepEqual(
    [...s2].map((o) => o.key).sort(),
    ['A', 'B', 'C', 'D']
  );
});

test('computeQuickChallengeStars returns mastery-focused non-punitive copy', () => {
  const perfect = computeQuickChallengeStars(3, 3);
  assert.equal(perfect.stars, 3);
  assert.equal(perfect.headline, '3 dari 3 — Hebat!');

  const near = computeQuickChallengeStars(2, 3);
  assert.equal(near.stars, 2);
  assert.equal(near.headline, '2 dari 3 — Sedikit lagi!');

  const low = computeQuickChallengeStars(0, 3);
  assert.equal(low.stars, 1);
  assert.equal(low.headline.includes('Gagal'), false);
  assert.equal(low.subline.includes('Gagal'), false);
});

test('getEncouragingPraise returns non-empty child-friendly Indonesian praise', () => {
  const p = getEncouragingPraise('cp-contoh-1');
  assert.ok(p.length > 0);
  assert.equal(p.includes('Gagal'), false);
});

test('validateCheckpointInput enforces rules for Admin & Teacher CRUD', () => {
  const valid = validateCheckpointInput(
    {
      timestampSeconds: 90,
      prompt: 'Apa gagasan utama paragraf tersebut?',
      options: [
        { key: 'A', label: 'Pilihan A' },
        { key: 'B', label: 'Pilihan B' },
      ],
      correctOptionKey: 'A',
      explanation: 'Kalimat utama ada di awal paragraf.',
      isActive: true,
    },
    { existingActiveTimestamps: [60, 120], maxDurationSeconds: 300 }
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.errors.length, 0);

  const duplicateTs = validateCheckpointInput(
    {
      timestampSeconds: 60,
      prompt: 'Pertanyaan contoh',
      options: [
        { key: 'A', label: 'Pilihan A' },
        { key: 'B', label: 'Pilihan B' },
      ],
      correctOptionKey: 'A',
      explanation: 'Pembahasan contoh.',
      isActive: true,
    },
    { existingActiveTimestamps: [60], editingOriginalTimestamp: null }
  );
  assert.equal(duplicateTs.valid, false);
  assert.ok(duplicateTs.errors.some((e) => e.includes('01:00')));

  // Editing same checkpoint keeping its own timestamp is allowed
  const editingSame = validateCheckpointInput(
    {
      timestampSeconds: 60,
      prompt: 'Pertanyaan contoh diperbarui',
      options: [
        { key: 'A', label: 'Pilihan A' },
        { key: 'B', label: 'Pilihan B' },
      ],
      correctOptionKey: 'B',
      explanation: 'Pembahasan contoh.',
      isActive: true,
    },
    { existingActiveTimestamps: [60], editingOriginalTimestamp: 60 }
  );
  assert.equal(editingSame.valid, true);

  // Exceeds duration, empty explanation, bad option count & missing key
  const bad = validateCheckpointInput(
    {
      timestampSeconds: 400,
      prompt: '',
      options: [{ key: 'A', label: 'Hanya satu' }],
      correctOptionKey: 'Z',
      explanation: '',
      isActive: true,
    },
    { maxDurationSeconds: 300 }
  );
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 4);
});

test('offline pending queue helpers serialize, deduplicate, and remove items', () => {
  const q1 = enqueuePendingCheckpointAnswer([], {
    checkpointId: 'cp-1',
    chapterId: 'ch-1',
    selectedOptionKey: 'A',
    savedAt: '2026-12-29T00:00:00.000Z',
  });
  const q2 = enqueuePendingCheckpointAnswer(q1, {
    checkpointId: 'cp-1',
    chapterId: 'ch-1',
    selectedOptionKey: 'B',
    savedAt: '2026-12-29T00:00:05.000Z',
  });
  assert.equal(q2.length, 1);
  assert.equal(q2[0].selectedOptionKey, 'B');

  const roundTrip = parsePendingQueue(serializePendingQueue(q2));
  assert.deepEqual(roundTrip, q2);
  assert.deepEqual(parsePendingQueue('not-json'), []);
  assert.deepEqual(removePendingCheckpointAnswer(roundTrip, 'cp-1'), []);
});

test('isLowSpecHardware detects low concurrency devices conservatively', () => {
  assert.equal(isLowSpecHardware(2), true);
  assert.equal(isLowSpecHardware(1), true);
  assert.equal(isLowSpecHardware(4), false);
  assert.equal(isLowSpecHardware(undefined), false);
});
