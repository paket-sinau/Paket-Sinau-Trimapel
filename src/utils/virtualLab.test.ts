import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceSublimationDays,
  combineFractionBar,
  cutFractionBar,
  getLabUnavailableCopy,
  isLabSubjectEligible,
  normalizeFractionState,
  normalizePhaseChangeState,
  sanitizeStudentLabPayload,
  selectPhaseChoice,
  switchPhaseEventCard,
  toggleFractionSegment,
  updatePhaseTemperature,
} from './virtualLab';
import type { ChapterVirtualLabPayload } from '../types/virtualLab';

test('Bahasa Indonesia is excluded from virtual labs while Matematika and IPAS are eligible', () => {
  assert.equal(isLabSubjectEligible('bahasa_indonesia'), false);
  assert.equal(isLabSubjectEligible('matematika'), true);
  assert.equal(isLabSubjectEligible('ipas'), true);
  assert.equal(isLabSubjectEligible(null), false);
});

test('Honest unavailable copy is returned for unregistered or unready labs', () => {
  assert.equal(getLabUnavailableCopy('backend_unavailable').title, 'Laboratorium bab ini sedang disiapkan');
  assert.equal(getLabUnavailableCopy('not_registered').title, 'Laboratorium bab ini sedang disiapkan');
  assert.equal(getLabUnavailableCopy('no_tasks').title, 'Laboratorium bab ini sedang disiapkan');
});

test('Wave 0 Lab Pecahan transitions: 1/2 -> cut 4 = 2/4; 2/3 -> 4/6; 6/8 -> combine = 3/4', () => {
  let t1 = normalizeFractionState({ parts: 2, shadedCount: 0, shadedIndices: [] });
  t1 = toggleFractionSegment(t1, 0);
  t1 = cutFractionBar(t1, 4);
  assert.equal(t1.parts, 4);
  assert.equal(t1.shadedCount, 2);
  assert.equal(t1.hasCut, true);

  let t2 = normalizeFractionState({ parts: 2, shadedCount: 0 });
  t2 = cutFractionBar(t2, 6);
  for (let i = 0; i < 4; i += 1) t2 = toggleFractionSegment(t2, i);
  assert.equal(t2.parts, 6);
  assert.equal(t2.shadedCount, 4);

  const t3 = combineFractionBar(normalizeFractionState({ parts: 8, shadedCount: 6, shadedIndices: [0, 1, 2, 3, 4, 5] }));
  assert.equal(t3.parts, 4);
  assert.equal(t3.shadedCount, 3);
  assert.equal(t3.combinedMode, true);
});

test('Wave 0 Lab Suhu transitions: mencair, tutup_dingin mengembun, and kapur_barus menyublim', () => {
  let t1 = normalizePhaseChangeState({ temperatureC: -5, phase: 'padat', eventCard: 'es_air' });
  t1 = selectPhaseChoice(updatePhaseTemperature(t1, 25), 'mencair');
  assert.equal(t1.phase, 'cair');
  assert.equal(t1.selectedChoiceKey, 'mencair');

  let t2 = switchPhaseEventCard(t1, 'tutup_dingin');
  t2 = selectPhaseChoice(updatePhaseTemperature(t2, 65), 'mengembun');
  assert.equal(t2.condensationObserved, true);
  assert.equal(t2.phase, 'cair');

  let t3 = switchPhaseEventCard(t2, 'kapur_barus');
  t3 = advanceSublimationDays(t3, 14);
  assert.equal(t3.phase, 'gas');
});

test('sanitizeStudentLabPayload strips expectedState, hint, and pre-completion explanation', () => {
  const polluted = {
    available: true,
    chapterId: 'ch-1',
    lab: {
      id: 'lab-1',
      chapterId: 'ch-1',
      subject: 'matematika' as const,
      simKey: 'mtk_bab1_pecahan_senilai',
      family: 'A',
      title: 'Lab Pecahan Senilai',
      shortGoal: 'Test',
      isActive: true,
    },
    tasks: [
      {
        id: 't1',
        labId: 'lab-1',
        orderIndex: 1,
        title: 'T1',
        instruction: 'I1',
        family: 'A',
        initialState: { parts: 2 },
        choices: [{ key: 'a', label: 'A', isCorrect: true }],
        isActive: true,
        expectedState: { parts: 4, shadedCount: 2 },
        hint: 'secret hint',
        explanation: 'secret exp',
      },
    ],
    progressByTaskId: {
      t1: {
        taskId: 't1',
        status: 'wrong' as const,
        attemptsCount: 1,
        lastSubmittedState: { parts: 2 },
        completedAt: '2026-12-30T00:00:00Z',
        explanation: 'must be stripped',
        updatedAt: '2026-12-30T00:00:00Z',
      },
    },
    completedTasksCount: 0,
    totalTasksCount: 1,
    labCompleted: false,
    labCompletedAt: null,
  } as unknown as ChapterVirtualLabPayload;

  const clean = sanitizeStudentLabPayload(polluted);
  const t1Obj = clean.tasks[0] as unknown as Record<string, unknown>;
  assert.equal('expectedState' in t1Obj, false);
  assert.equal('hint' in t1Obj, false);
  assert.equal('explanation' in t1Obj, false);
  assert.equal('isCorrect' in (clean.tasks[0].choices[0] as unknown as Record<string, unknown>), false);
  assert.equal(clean.progressByTaskId.t1.explanation, null);
  assert.equal(clean.progressByTaskId.t1.completedAt, null);
});
