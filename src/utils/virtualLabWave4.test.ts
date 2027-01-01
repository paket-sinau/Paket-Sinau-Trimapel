import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChartStats,
  computeFlowchartValue,
  computeFrogLanding,
  computeMeetingPositions,
  formatBusDepartureTime,
  getCommonLights,
  getDisplayValues,
  getFactorsOf,
  getMultiplesUpTo,
  normalizeBlinkingLightsState,
  normalizeJkwRaceState,
  normalizeLivingChartState,
  normalizeNumberLineState,
  normalizeReadChartState,
  stepChartValue,
  toggleLightCell,
} from './virtualLabWave4';

describe('Wave 4 pure helpers — Matematika Bab 4, 6, 17, 22, 23', () => {
  it('Bab 4 NumberLine: computes frog landings, flowchart values, and clamps input safely', () => {
    const s = normalizeNumberLineState({ mode: 'multiply_jump', jumpSize: 6, jumpCount: 8, answerValue: '48' });
    assert.equal(s.family, 'B');
    assert.equal(s.labKind, 'number_line');
    assert.equal(computeFrogLanding(s.jumpSize, s.jumpCount), 48);
    assert.equal(s.answerValue, 48);

    const clamped = normalizeNumberLineState({ jumpSize: 99, jumpCount: -5, flowchartStep: 10 });
    assert.equal(clamped.jumpSize, 24);
    assert.equal(clamped.jumpCount, 0);
    assert.equal(clamped.flowchartStep, 3);
    assert.equal(clamped.flowchartDone, true);

    assert.equal(computeFlowchartValue(0), 5);
    assert.equal(computeFlowchartValue(1), 20);
    assert.equal(computeFlowchartValue(2), 30);
    assert.equal(computeFlowchartValue(3), 15);
  });

  it('Bab 6 BlinkingLights: toggles cells, computes multiples/factors, common lights, and bus time', () => {
    assert.deepEqual(getMultiplesUpTo(4, 24), [4, 8, 12, 16, 20, 24]);
    assert.deepEqual(getMultiplesUpTo(6, 24), [6, 12, 18, 24]);
    assert.deepEqual(getFactorsOf(18), [1, 2, 3, 6, 9, 18]);
    assert.deepEqual(getFactorsOf(24), [1, 2, 3, 4, 6, 8, 12, 24]);

    let s = normalizeBlinkingLightsState({ mode: 'lcm_multiples', numA: 4, numB: 6, selectedA: [4, 12, 12, 99], selectedB: [12, 6, 24] });
    assert.deepEqual(s.selectedA, [4, 12]);
    assert.deepEqual(s.selectedB, [6, 12, 24]);
    assert.deepEqual(getCommonLights(s), [12]);

    s = toggleLightCell(s, 'A', 24);
    assert.deepEqual(getCommonLights(s), [12, 24]);
    s = toggleLightCell(s, 'A', 24);
    assert.deepEqual(getCommonLights(s), [12]);

    assert.equal(formatBusDepartureTime(0), '06.00');
    assert.equal(formatBusDepartureTime(60), '07.00');
    assert.equal(formatBusDepartureTime(75), '07.15');
  });

  it('Bab 17 JkwRace: sanitizes speed/elapsedHours and detects opposite meeting point', () => {
    const s = normalizeJkwRaceState({ mode: 'meet_opposite', distanceKm: 200, speedAKmh: 40, speedBKmh: 60, elapsedHours: 1, simulationRun: true });
    assert.equal(s.family, 'B/E');
    assert.equal(s.labKind, 'jkw_race');
    assert.equal(s.unit, 'jam');
    assert.deepEqual(computeMeetingPositions(s), { posA: 40, posB: 140, gap: 100, met: false });

    const met = normalizeJkwRaceState({ mode: 'meet_opposite', distanceKm: 200, speedAKmh: 40, speedBKmh: 60, elapsedHours: 2 });
    const posAt2 = computeMeetingPositions(met);
    assert.equal(posAt2.posA, 80);
    assert.equal(posAt2.posB, 80);
    assert.equal(posAt2.gap, 0);
    assert.equal(posAt2.met, true);

    const clamped = normalizeJkwRaceState({ speedKmh: 999, elapsedHours: 9.7 });
    assert.equal(clamped.speedKmh, 140);
    assert.equal(clamped.elapsedHours, 4);
  });

  it('Bab 22 LivingChart & Bab 23 ReadChart: steps values, computes stats, and flattens bars', () => {
    let lc = normalizeLivingChartState({ mode: 'build_bar', values: [8, 12, 6, 10] });
    assert.equal(lc.family, 'G');
    assert.deepEqual(lc.values, [8, 12, 6, 10]);
    lc = stepChartValue(lc, 0, 2);
    assert.deepEqual(lc.values, [10, 12, 6, 10]);
    lc = stepChartValue(lc, 2, -99);
    assert.equal(lc.values[2], 0);

    const rc = normalizeReadChartState({ mode: 'average_flatten', values: [12, 8, 16, 12], highlightedIndices: [2, 1, 1, 99], flattened: true });
    assert.deepEqual(rc.highlightedIndices, [1, 2]);
    assert.deepEqual(computeChartStats(rc.values), { total: 48, mean: 12, min: 8, max: 16, diff: 8 });
    assert.deepEqual(getDisplayValues(rc.values, false), [12, 8, 16, 12]);
    assert.deepEqual(getDisplayValues(rc.values, true), [12, 12, 12, 12]);
  });

  it('Sanitizer strips expectedState, hint, and pre-completion explanation for Wave 4 payloads', async () => {
    const { sanitizeStudentLabPayload } = await import('./virtualLab');
    const raw = {
      available: true,
      chapterId: 'ch-mtk-22',
      lab: { id: 'lab-22', chapterId: 'ch-mtk-22', subject: 'matematika' as const, simKey: 'mtk_bab22_lab_diagram_hidup', family: 'G', title: 'Lab Diagram Hidup', shortGoal: '', isActive: true },
      tasks: [
        {
          id: 't-22-1',
          labId: 'lab-22',
          orderIndex: 1,
          title: 'Susun diagram batang olahraga',
          instruction: 'Atur nilai.',
          family: 'G',
          initialState: { family: 'G', labKind: 'living_chart', mode: 'build_bar', values: [0, 0, 0, 0] },
          choices: [],
          expectedState: { expectedValues: [8, 12, 6, 10] },
          hint: 'Rahasia hint',
          explanation: 'Rahasia pembahasan',
          isActive: true,
        },
      ],
      progressByTaskId: {
        't-22-1': { taskId: 't-22-1', status: 'wrong' as const, attemptsCount: 1, lastSubmittedState: null, completedAt: null, explanation: 'Jangan bocor!', updatedAt: null },
      },
      completedTasksCount: 0,
      totalTasksCount: 1,
      labCompleted: false,
      labCompletedAt: null,
    };
    const safe = sanitizeStudentLabPayload(raw);
    const task = safe.tasks[0] as unknown as Record<string, unknown>;
    assert.equal('expectedState' in task, false);
    assert.equal('hint' in task, false);
    assert.equal('explanation' in task, false);
    assert.equal(safe.progressByTaskId['t-22-1'].explanation, null);
  });
});
