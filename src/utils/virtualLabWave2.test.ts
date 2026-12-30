import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addBalanceWeight,
  circularClockMinuteDiff,
  classifyAngleType,
  computeBalanceTiltDeg,
  computeClockHandAngles,
  computeRulerMeasuredLength,
  formatClockIndonesian12,
  formatClockIndonesian24,
  generateScaleTicks,
  isBalanceLevel,
  isWithinTolerance,
  normalizeBalanceState,
  normalizeClockState,
  normalizeCylinderState,
  normalizeProtractorState,
  normalizeRulerState,
  pourComparisonContainer,
  pourCylinderStep,
  removeBalanceWeightAt,
  setProtractorAngle,
  slideRulerObject,
  stepClockMinutes,
  sumBalanceWeights,
} from './virtualLabWave2';
import { sanitizeStudentLabPayload } from './virtualLab';

test('MTK Bab 9 Lab Penggaris: slide object including offset start (3 -> 10 = 7 cm)', () => {
  const s0 = normalizeRulerState({
    mode: 'measure_offset',
    objectStartCm: 3,
    objectLengthCm: 7,
    maxScale: 20,
    unit: 'cm',
  });
  assert.equal(s0.objectStartCm, 3);
  assert.equal(s0.objectEndCm, 10);
  assert.equal(computeRulerMeasuredLength(s0), 7);

  const moved = slideRulerObject(s0, 5.5);
  assert.equal(moved.objectStartCm, 5.5);
  assert.equal(moved.objectEndCm, 12.5);
  assert.equal(computeRulerMeasuredLength(moved), 7);

  const clamped = slideRulerObject(s0, 25);
  assert.equal(clamped.objectEndCm, 20);
  assert.equal(clamped.objectStartCm, 13);
});

test('MTK Bab 11 Lab Gelas Ukur: pour steps, read-only meniscus, and comparison proof', () => {
  let cyl = normalizeCylinderState({ mode: 'pour', maxVolumeMl: 500, volumeMl: 0 });
  cyl = pourCylinderStep(cyl, 100);
  cyl = pourCylinderStep(cyl, 100);
  cyl = pourCylinderStep(cyl, 50);
  assert.equal(cyl.volumeMl, 250);

  const fixed = normalizeCylinderState({ mode: 'read', volumeMl: 375, readOnlyLiquid: true });
  assert.equal(pourCylinderStep(fixed, 50).volumeMl, 375);

  let cmp = normalizeCylinderState({
    mode: 'compare_containers',
    maxVolumeMl: 800,
    containerAMl: 400,
    containerBMl: 650,
  });
  assert.equal(cmp.pouredA, false);
  assert.equal(cmp.pouredB, false);
  cmp = pourComparisonContainer(cmp, 'A');
  assert.equal(cmp.volumeMl, 400);
  assert.equal(cmp.pouredA, true);
  assert.equal(cmp.pouredB, false);
  cmp = pourComparisonContainer(cmp, 'B');
  assert.equal(cmp.volumeMl, 650);
  assert.equal(cmp.pouredA, true);
  assert.equal(cmp.pouredB, true);
});

test('MTK Bab 13 Lab Neraca: tilt when unbalanced, exact 0 deg when level at 350 g', () => {
  let bal = normalizeBalanceState({ mode: 'balance', objectMassG: 350, rightWeights: [] });
  assert.equal(isBalanceLevel(bal), false);
  assert.ok(computeBalanceTiltDeg(bal) < 0);

  bal = addBalanceWeight(bal, 200);
  bal = addBalanceWeight(bal, 100);
  bal = addBalanceWeight(bal, 50);
  assert.equal(sumBalanceWeights(bal.rightWeights), 350);
  assert.equal(isBalanceLevel(bal), true);
  assert.equal(computeBalanceTiltDeg(bal), 0);

  bal = addBalanceWeight(bal, 50);
  assert.equal(isBalanceLevel(bal), false);
  assert.ok(computeBalanceTiltDeg(bal) > 0);

  bal = removeBalanceWeightAt(bal, 3);
  assert.equal(isBalanceLevel(bal), true);
});

test('MTK Bab 15 Lab Jam Jarum: proportional hour hand and Indonesian 12/24h formatting', () => {
  const halfSeven = 7 * 60 + 30;
  const angles = computeClockHandAngles(halfSeven);
  assert.equal(angles.minuteDeg, 180);
  assert.equal(angles.hourDeg, 225); // halfway between 7 (210°) and 8 (240°)
  assert.equal(formatClockIndonesian24(halfSeven), '07.30');
  assert.equal(formatClockIndonesian12(13 * 60 + 45), '01.45 siang');
  assert.equal(formatClockIndonesian24(13 * 60 + 45), '13.45');

  let clk = normalizeClockState({ mode: 'full_rotation', startTotalMinutes: 180, totalMinutes: 180 });
  clk = stepClockMinutes(clk, 60);
  assert.equal(clk.totalMinutes, 240);
  assert.equal(clk.minuteDelta, 60);
  assert.equal(circularClockMinuteDiff(450, 452), 2);
  assert.equal(circularClockMinuteDiff(719, 1), 2);
});

test('MTK Bab 20 Lab Busur Derajat: angle clamping, classification, and scale ticks', () => {
  let pro = normalizeProtractorState({ mode: 'build_angle', angleDeg: 40 });
  pro = setProtractorAngle(pro, 60);
  assert.equal(pro.angleDeg, 60);
  assert.equal(classifyAngleType(60), 'lancip');
  assert.equal(classifyAngleType(90), 'siku_siku');
  assert.equal(classifyAngleType(120), 'tumpul');
  assert.equal(setProtractorAngle(pro, 200).angleDeg, 175);
  assert.equal(setProtractorAngle(pro, 0).angleDeg, 5);

  const ticks = generateScaleTicks(0, 20, 1, 5);
  assert.equal(ticks.length, 21);
  assert.equal(ticks[0].major, true);
  assert.equal(ticks[5].major, true);
  assert.equal(ticks[1].label, null);
});

test('Tolerance helper matches explicit server bounds and rejects negative/out-of-range values', () => {
  assert.equal(isWithinTolerance(12.5, 12, 0.5), true);
  assert.equal(isWithinTolerance(11.5, 12, 0.5), true);
  assert.equal(isWithinTolerance(12.6, 12, 0.5), false);
  assert.equal(isWithinTolerance(10, 7, 0.5), false); // offset eraser trap
  assert.equal(isWithinTolerance(240, 250, 10), true);
  assert.equal(isWithinTolerance(239, 250, 10), false);
  assert.equal(isWithinTolerance(350, 375, 25), true);
  assert.equal(isWithinTolerance(349, 375, 25), false);
  assert.equal(isWithinTolerance(63, 60, 3), true);
  assert.equal(isWithinTolerance(64, 60, 3), false);
  assert.equal(isWithinTolerance(12, 12, -1), false);
});

test('Client payload sanitizer never leaks expectedState, hint, or pre-completion explanation for Wave 2 tasks', () => {
  const dirtyPayload = {
    available: true,
    chapterId: 'ch-mtk-9',
    lab: {
      id: 'lab-9',
      chapterId: 'ch-mtk-9',
      subject: 'matematika' as const,
      simKey: 'mtk_bab9_lab_penggaris',
      family: 'C',
      title: 'Lab Penggaris',
      shortGoal: 'Ukur panjang benda.',
      isActive: true,
    },
    tasks: [
      {
        id: 't-1',
        labId: 'lab-9',
        orderIndex: 1,
        title: 'Ukur pensil',
        instruction: 'Ukur pensil mulai dari 0 cm.',
        family: 'C',
        initialState: { family: 'C', labKind: 'ruler', objectStartCm: 0, objectLengthCm: 12 },
        choices: [],
        isActive: true,
        expectedState: { value: 12, tolerance: 0.5, unit: 'cm' },
        hint: 'Rahasia petunjuk',
        explanation: 'Rahasia pembahasan',
      } as never,
    ],
    progressByTaskId: {
      't-1': {
        taskId: 't-1',
        status: 'wrong' as const,
        attemptsCount: 1,
        lastSubmittedState: { answerValue: 10 },
        completedAt: null,
        explanation: 'Jangan bocor sebelum benar',
        updatedAt: null,
      },
    },
    completedTasksCount: 0,
    totalTasksCount: 1,
    labCompleted: false,
    labCompletedAt: null,
  };

  const clean = sanitizeStudentLabPayload(dirtyPayload);
  const rawTask = clean.tasks[0] as unknown as Record<string, unknown>;
  assert.equal('expectedState' in rawTask, false);
  assert.equal('hint' in rawTask, false);
  assert.equal('explanation' in rawTask, false);
  assert.equal(clean.progressByTaskId['t-1'].explanation, null);
});
