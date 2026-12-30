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

test('Honest unavailable copy is returned when lab backend or module is not ready', () => {
  assert.equal(
    getLabUnavailableCopy('backend_unavailable').title,
    'Laboratorium bab ini sedang disiapkan'
  );
  assert.equal(
    getLabUnavailableCopy('not_registered').title,
    'Laboratorium bab ini sedang disiapkan'
  );
  assert.equal(
    getLabUnavailableCopy('no_tasks').title,
    'Laboratorium bab ini sedang disiapkan'
  );
});

test('Lab Pecahan Task 1: shading 1/2 then cutting to 4 parts yields 2/4 with hasCut=true', () => {
  let state = normalizeFractionState({ parts: 2, shadedCount: 0, shadedIndices: [] });
  state = toggleFractionSegment(state, 0);
  assert.equal(state.parts, 2);
  assert.equal(state.shadedCount, 1);

  state = cutFractionBar(state, 4);
  assert.equal(state.parts, 4);
  assert.equal(state.shadedCount, 2);
  assert.deepEqual(state.shadedIndices, [0, 1]);
  assert.equal(state.hasCut, true);
  assert.equal(state.combinedMode, false);
});

test('Lab Pecahan Task 2: building equivalent fraction 2/3 with denominator 6 yields 4/6', () => {
  let state = normalizeFractionState({ parts: 2, shadedCount: 0 });
  state = cutFractionBar(state, 6);
  state = toggleFractionSegment(state, 0);
  state = toggleFractionSegment(state, 1);
  state = toggleFractionSegment(state, 2);
  state = toggleFractionSegment(state, 3);
  assert.equal(state.parts, 6);
  assert.equal(state.shadedCount, 4);
  assert.deepEqual(state.shadedIndices, [0, 1, 2, 3]);
});

test('Lab Pecahan Task 3: simplifying 6/8 via Gabungkan yields 3/4 with combinedMode=true', () => {
  const initial = normalizeFractionState({
    parts: 8,
    shadedCount: 6,
    shadedIndices: [0, 1, 2, 3, 4, 5],
  });
  const combined = combineFractionBar(initial);
  assert.equal(combined.parts, 4);
  assert.equal(combined.shadedCount, 3);
  assert.deepEqual(combined.shadedIndices, [0, 1, 2]);
  assert.equal(combined.combinedMode, true);
});

test('Lab Suhu Task 1: heating ice above 0C changes phase to cair and records choice mencair', () => {
  let state = normalizePhaseChangeState({
    temperatureC: -5,
    phase: 'padat',
    eventCard: 'es_air',
  });
  state = updatePhaseTemperature(state, 25);
  state = selectPhaseChoice(state, 'mencair');
  assert.equal(state.temperatureC, 25);
  assert.equal(state.phase, 'cair');
  assert.equal(state.heatedOrCooled, true);
  assert.equal(state.selectedChoiceKey, 'mencair');
});

test('Lab Suhu Task 2: cooling steam on tutup_dingin sets condensationObserved=true', () => {
  let state = normalizePhaseChangeState({
    temperatureC: 105,
    phase: 'gas',
    eventCard: 'es_air',
  });
  state = switchPhaseEventCard(state, 'tutup_dingin');
  assert.equal(state.phase, 'gas');
  assert.equal(state.condensationObserved, false);

  state = updatePhaseTemperature(state, 65);
  state = selectPhaseChoice(state, 'mengembun');
  assert.equal(state.phase, 'cair');
  assert.equal(state.condensationObserved, true);
  assert.equal(state.selectedChoiceKey, 'mengembun');
});

test('Lab Suhu Task 3: camphor sublimation advances days without entering cair phase', () => {
  let state = normalizePhaseChangeState({ eventCard: 'kapur_barus', temperatureC: 25 });
  state = advanceSublimationDays(state, 7);
  assert.equal(state.eventCard, 'kapur_barus');
  assert.equal(state.sublimationDays, 7);
  assert.equal(state.phase, 'padat');

  state = advanceSublimationDays(state, 14);
  state = selectPhaseChoice(state, 'padat_ke_gas');
  assert.equal(state.phase, 'gas');
  assert.equal(state.selectedChoiceKey, 'padat_ke_gas');
});

test('Lab Suhu clamps out-of-range temperature values cleanly', () => {
  const base = normalizePhaseChangeState({ temperatureC: 20, eventCard: 'es_air' });
  assert.equal(updatePhaseTemperature(base, 999).temperatureC, 120);
  assert.equal(updatePhaseTemperature(base, -500).temperatureC, -10);
});

test('sanitizeStudentLabPayload strips secret expectedState, hint, and pre-completion explanation', () => {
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
        id: 'task-1',
        labId: 'lab-1',
        orderIndex: 1,
        title: 'Tugas 1',
        instruction: 'Ubah ke 2/4',
        family: 'A',
        initialState: { parts: 2, shadedCount: 0 },
        choices: [{ key: 'mencair', label: 'Mencair', isCorrect: true }],
        isActive: true,
        expectedState: { parts: 4, shadedCount: 2 },
        hint: 'Bocoran rahasia',
        explanation: 'Pembahasan rahasia',
      },
      {
        id: 'task-2',
        labId: 'lab-1',
        orderIndex: 2,
        title: 'Tugas 2',
        instruction: 'Ubah ke 4/6',
        family: 'A',
        initialState: { parts: 2, shadedCount: 0 },
        choices: [],
        isActive: true,
      },
    ],
    progressByTaskId: {
      'task-1': {
        taskId: 'task-1',
        status: 'wrong' as const,
        attemptsCount: 1,
        lastSubmittedState: { parts: 2, shadedCount: 1 },
        completedAt: '2026-12-30T00:00:00Z',
        explanation: 'Tidak boleh tampil sebelum benar!',
        updatedAt: '2026-12-30T00:00:00Z',
      },
      'task-2': {
        taskId: 'task-2',
        status: 'correct' as const,
        attemptsCount: 1,
        lastSubmittedState: { parts: 6, shadedCount: 4 },
        completedAt: '2026-12-30T00:01:00Z',
        explanation: 'Boleh tampil sesudah benar!',
        updatedAt: '2026-12-30T00:01:00Z',
      },
    },
    completedTasksCount: 1,
    totalTasksCount: 2,
    labCompleted: false,
    labCompletedAt: null,
  } as unknown as ChapterVirtualLabPayload;

  const clean = sanitizeStudentLabPayload(polluted);
  const task1Record = clean.tasks[0] as unknown as Record<string, unknown>;
  assert.equal('expectedState' in task1Record, false);
  assert.equal('hint' in task1Record, false);
  assert.equal('explanation' in task1Record, false);
  assert.equal('isCorrect' in (clean.tasks[0].choices[0] as unknown as Record<string, unknown>), false);

  assert.equal(clean.progressByTaskId['task-1'].explanation, null);
  assert.equal(clean.progressByTaskId['task-1'].completedAt, null);
  assert.equal(clean.progressByTaskId['task-2'].explanation, 'Boleh tampil sesudah benar!');
});
