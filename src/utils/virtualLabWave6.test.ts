import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BODY_SYSTEM_INFO,
  BUTTERFLY_STAGES,
  EXPECTED_PLANET_ORDER,
  GRASSHOPPER_STAGES,
  getEclipseStatus,
  normalizeHumanBodyState,
  normalizeLifeCycleState,
  normalizeOrbitState,
  snapMoonAngle,
} from './virtualLabWave6';
import { toggleOrderCard } from './virtualLabWave5';

describe('Wave 6 pure helpers — 3 final IPAS labs (Family F, E, H)', () => {
  it('IPAS Bab 2 LifeCycle: distinguishes 4-stage butterfly from 3-stage grasshopper and tracks order', () => {
    assert.equal(BUTTERFLY_STAGES.length, 4);
    assert.equal(GRASSHOPPER_STAGES.length, 3);
    assert.ok(BUTTERFLY_STAGES.some((s) => s.key === 'kepompong'));
    assert.ok(!GRASSHOPPER_STAGES.some((s) => s.key === 'kepompong'));

    let order: string[] = [];
    for (const k of ['telur', 'ulat', 'kepompong', 'kupu_dewasa']) {
      order = toggleOrderCard(order, k, 4);
    }
    const b = normalizeLifeCycleState({
      mode: 'butterfly_cycle',
      butterflyStep: 3,
      orderedKeys: [...order, 'asing', 'telur'],
    });
    assert.equal(b.family, 'F');
    assert.equal(b.cycleCompleted, true);
    assert.deepEqual(b.orderedKeys, ['telur', 'ulat', 'kepompong', 'kupu_dewasa']);

    const g = normalizeLifeCycleState({
      mode: 'grasshopper_cycle',
      grasshopperStep: 2,
      selectedChoiceKey: 'belalang',
    });
    assert.equal(g.cycleCompleted, true);
    assert.equal(g.selectedChoiceKey, 'belalang');

    const gIncomplete = normalizeLifeCycleState({
      mode: 'grasshopper_cycle',
      grasshopperStep: 1,
      cycleCompleted: false,
    });
    assert.equal(gIncomplete.cycleCompleted, false);
  });

  it('IPAS Bab 7 HumanBody: tracks 5-organ digestive order, disease match without unknown keys, and respiratory flow', () => {
    assert.equal(BODY_SYSTEM_INFO.pencernaan.organs.length, 5);
    assert.equal(BODY_SYSTEM_INFO.pernapasan.organs.length, 4);

    const d = normalizeHumanBodyState({
      mode: 'digestive_order',
      selectedSystem: 'pencernaan',
      flowStep: 4,
      orderedKeys: ['mulut', 'kerongkongan', 'lambung', 'usus_halus', 'usus_besar'],
    });
    assert.equal(d.family, 'E');
    assert.equal(d.flowCompleted, true);
    assert.deepEqual(d.orderedKeys, ['mulut', 'kerongkongan', 'lambung', 'usus_halus', 'usus_besar']);

    const m = normalizeHumanBodyState({
      mode: 'disease_match',
      assignments: {
        asma: 'pernapasan',
        diare: 'pencernaan',
        anemia: 'peredaran_darah',
        patah_tulang: 'gerak',
        penyakit_asing: 'gerak',
        diare_salah: 'tidak_ada',
      },
    });
    assert.deepEqual(m.assignments, {
      asma: 'pernapasan',
      diare: 'pencernaan',
      anemia: 'peredaran_darah',
      patah_tulang: 'gerak',
    });

    const r = normalizeHumanBodyState({
      mode: 'respiratory_care',
      selectedSystem: 'pernapasan',
      flowStep: 3,
      selectedChoiceKey: 'olahraga_jauh_asap',
    });
    assert.equal(r.flowCompleted, true);
    assert.equal(r.selectedChoiceKey, 'olahraga_jauh_asap');

    const invalidSys = normalizeHumanBodyState({
      mode: 'respiratory_care',
      selectedSystem: 'sistem_palsu',
      flowStep: 99,
    });
    assert.equal(invalidSys.selectedSystem, null);
    assert.equal(invalidSys.flowStep, 0);
    assert.equal(invalidSys.flowCompleted, false);
  });

  it('IPAS Bab 11 OrbitLab: earth rotation >= 180°, exact 8-planet order, Moon snaps 0/90/180/270', () => {
    const rotLow = normalizeOrbitState({ mode: 'earth_rotation', earthAngleDeg: 90, rotationCompleted: false });
    assert.equal(rotLow.rotationCompleted, false);
    const rotOk = normalizeOrbitState({
      mode: 'earth_rotation',
      earthAngleDeg: 180,
      selectedChoiceKey: 'bagian_menghadap_berganti',
    });
    assert.equal(rotOk.rotationCompleted, true);
    assert.equal(rotOk.selectedChoiceKey, 'bagian_menghadap_berganti');

    assert.equal(EXPECTED_PLANET_ORDER.length, 8);
    const planets = normalizeOrbitState({
      mode: 'planet_order',
      orderedKeys: [...EXPECTED_PLANET_ORDER, 'pluto'],
    });
    assert.deepEqual(planets.orderedKeys, [...EXPECTED_PLANET_ORDER]);

    // Moon discrete snap (zero tolerance)
    assert.equal(snapMoonAngle(0), 0);
    assert.equal(snapMoonAngle(44), 0);
    assert.equal(snapMoonAngle(90), 90);
    assert.equal(snapMoonAngle(180), 180);
    assert.equal(snapMoonAngle(270), 270);
    assert.equal(snapMoonAngle(360), 0);

    // Eclipse status strictly distinguishes solar (0°), lunar (180°), and none (90°/270° or not run)
    assert.equal(getEclipseStatus(0, false).kind, 'none');
    assert.equal(getEclipseStatus(0, true).kind, 'solar');
    assert.equal(getEclipseStatus(180, true).kind, 'lunar');
    assert.equal(getEclipseStatus(90, true).kind, 'none');
    assert.equal(getEclipseStatus(270, true).kind, 'none');
  });

  it('Sanitizer strips expectedState, hint, and pre-completion explanation for Wave 6 IPAS tasks', async () => {
    const { sanitizeStudentLabPayload } = await import('./virtualLab');
    const safe = sanitizeStudentLabPayload({
      available: true,
      chapterId: 'ch-ipas-11',
      lab: {
        id: 'lab-ipas-11',
        chapterId: 'ch-ipas-11',
        subject: 'ipas' as const,
        simKey: 'ipas_bab11_lab_orbit',
        family: 'F',
        title: 'Lab Orbit',
        shortGoal: '',
        isActive: true,
      },
      tasks: [
        {
          id: 't-ipas-11-3',
          labId: 'lab-ipas-11',
          orderIndex: 3,
          title: 'Tempatkan Bulan untuk Gerhana Matahari',
          instruction: 'Pilih titik orbit Bulan yang tepat.',
          family: 'F',
          initialState: { family: 'F', labKind: 'orbit_lab', mode: 'solar_eclipse', moonPositionDeg: 90, simulationRun: false },
          choices: [],
          expectedState: { expectedMoonDeg: 0, expectedChoiceKey: 'gerhana_matahari' },
          hint: 'Rahasia hint orbit',
          explanation: 'Rahasia pembahasan orbit',
          isActive: true,
        } as unknown as import('../types/virtualLab').StudentLabTask,
      ],
      progressByTaskId: {
        't-ipas-11-3': {
          taskId: 't-ipas-11-3',
          status: 'wrong' as const,
          attemptsCount: 1,
          lastSubmittedState: null,
          completedAt: null,
          explanation: 'Jangan bocor sebelum benar!',
          updatedAt: null,
        },
      },
      completedTasksCount: 0,
      totalTasksCount: 1,
      labCompleted: false,
      labCompletedAt: null,
    });
    const task = safe.tasks[0] as unknown as Record<string, unknown>;
    assert.equal('expectedState' in task, false);
    assert.equal('hint' in task, false);
    assert.equal('explanation' in task, false);
    assert.equal(safe.progressByTaskId['t-ipas-11-3'].explanation, null);
  });
});
