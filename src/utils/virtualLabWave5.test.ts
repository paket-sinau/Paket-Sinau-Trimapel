import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFoodChainPopulations,
  getBlockSlideDistance,
  normalizeCleanEnergyState,
  normalizeEcoCareState,
  normalizeEnergyChainState,
  normalizeFiveSensesState,
  normalizeFoodChainState,
  normalizeLightSoundState,
  normalizePushPullState,
  toggleMultiSelectCard,
  toggleOrderCard,
} from './virtualLabWave5';

describe('Wave 5 pure helpers — 7 IPAS cause-and-effect labs (Family E & H)', () => {
  it('IPAS Bab 6 PushPull: smooth surface slides further than rough and tracks tested surfaces', () => {
    assert.ok(getBlockSlideDistance('licin') > getBlockSlideDistance('kasar'));
    const s = normalizePushPullState({
      mode: 'friction_compare',
      testedSurfaces: ['licin', 'kasar', 'licin', 'unknown'],
      simulationRun: true,
      selectedChoiceKey: 'licin_gesek_kecil',
    });
    assert.equal(s.family, 'E');
    assert.deepEqual(s.testedSurfaces, ['licin', 'kasar']);
    assert.equal(s.simulationRun, true);
  });

  it('IPAS Bab 5 EnergyChain: validates known devices and ignores unknown ones', () => {
    const lamp = normalizeEnergyChainState({ mode: 'lamp_circuit', selectedDevice: 'lampu', simulationRun: true });
    assert.equal(lamp.selectedDevice, 'lampu');
    assert.equal(lamp.simulationRun, true);
    const bad = normalizeEnergyChainState({ selectedDevice: 'komputer_asing' });
    assert.equal(bad.selectedDevice, null);
  });

  it('IPAS Bab 9 LightSound: tracks tested materials, bottles, and ordered pitch keys', () => {
    let order = toggleOrderCard([], 'penuh', 3);
    order = toggleOrderCard(order, 'sedang', 3);
    order = toggleOrderCard(order, 'sedikit', 3);
    assert.deepEqual(order, ['penuh', 'sedang', 'sedikit']);
    assert.deepEqual(toggleOrderCard(order, 'sedang', 3), ['penuh', 'sedikit']);

    const ls = normalizeLightSoundState({
      mode: 'flashlight_materials',
      testedMaterials: ['kaca_bening', 'karton', 'kaca_buram', 'palsu'],
      orderedKeys: order,
    });
    assert.deepEqual(ls.testedMaterials, ['kaca_bening', 'karton', 'kaca_buram']);
    assert.deepEqual(ls.orderedKeys, ['penuh', 'sedang', 'sedikit']);
  });

  it('IPAS Bab 8 FoodChain: removing snake raises frog population and symbiosis strips unknown keys', () => {
    const balanced = computeFoodChainPopulations(null, false);
    const noSnake = computeFoodChainPopulations('ular', true);
    assert.equal(noSnake.ular, 0);
    assert.ok(noSnake.katak > balanced.katak);

    const fc = normalizeFoodChainState({
      mode: 'symbiosis_match',
      assignments: {
        lebah_bunga: 'mutualisme',
        remora_hiu: 'komensalisme',
        benalu_inang: 'parasitisme',
        asing: 'mutualisme',
      },
    });
    assert.deepEqual(fc.assignments, {
      lebah_bunga: 'mutualisme',
      remora_hiu: 'komensalisme',
      benalu_inang: 'parasitisme',
    });
  });

  it('IPAS Bab 1 FiveSenses: matches 5 stimuli to senses and orders seeing path', () => {
    const fs = normalizeFiveSensesState({
      mode: 'senses_match',
      assignments: {
        cahaya: 'mata',
        bunyi: 'telinga',
        bau: 'hidung',
        rasa_manis: 'lidah',
        permukaan_kasar: 'kulit',
      },
      orderedKeys: ['pantul_benda', 'masuk_mata', 'pesan_otak', 'melihat_benda'],
    });
    assert.equal(fs.family, 'H');
    assert.equal(Object.keys(fs.assignments).length, 5);
    assert.deepEqual(fs.orderedKeys, ['pantul_benda', 'masuk_mata', 'pesan_otak', 'melihat_benda']);
  });

  it('IPAS Bab 3 EcoCare: sorts all 6 3R items cleanly and tracks mangrove restoration', () => {
    const ec = normalizeEcoCareState({
      mode: 'sort_3r',
      assignments: {
        botol_pot: 'reuse',
        kaleng_daur: 'recycle',
        tas_belanja: 'reduce',
        kertas_daur: 'recycle',
        toples_bumbu: 'reuse',
        matikan_keran: 'reduce',
      },
      mangrovePlanted: true,
      simulationRun: true,
    });
    assert.equal(Object.keys(ec.assignments).length, 6);
    assert.equal(ec.mangrovePlanted, true);
  });

  it('IPAS Bab 10 CleanEnergy: caps energy saving picks at 3 and validates PLTA plant', () => {
    let picks = toggleMultiSelectCard([], 'matikan_lampu', 3);
    picks = toggleMultiSelectCard(picks, 'cabut_charger', 3);
    picks = toggleMultiSelectCard(picks, 'lampu_led', 3);
    picks = toggleMultiSelectCard(picks, 'ac_seharian', 3); // capped at 3
    assert.deepEqual(picks, ['matikan_lampu', 'cabut_charger', 'lampu_led']);

    const ce = normalizeCleanEnergyState({
      mode: 'choose_plant',
      selectedPlant: 'plta',
      simulationRun: true,
      selectedCards: picks,
    });
    assert.equal(ce.selectedPlant, 'plta');
    assert.deepEqual(ce.selectedCards, ['matikan_lampu', 'cabut_charger', 'lampu_led']);
  });

  it('Sanitizer strips expectedState, hint, and pre-completion explanation for Wave 5 IPAS tasks', async () => {
    const { sanitizeStudentLabPayload } = await import('./virtualLab');
    const safe = sanitizeStudentLabPayload({
      available: true,
      chapterId: 'ch-ipas-6',
      lab: {
        id: 'lab-ipas-6',
        chapterId: 'ch-ipas-6',
        subject: 'ipas' as const,
        simKey: 'ipas_bab6_lab_dorong_tarik',
        family: 'E',
        title: 'Lab Dorong-Tarik',
        shortGoal: '',
        isActive: true,
      },
      tasks: [
        {
          id: 't-ipas-6-1',
          labId: 'lab-ipas-6',
          orderIndex: 1,
          title: 'Dorong balok di permukaan licin dan kasar',
          instruction: 'Uji kedua permukaan.',
          family: 'E',
          initialState: { family: 'E', labKind: 'push_pull', mode: 'friction_compare', testedSurfaces: [], simulationRun: false },
          choices: [],
          expectedState: { expectedChoiceKey: 'licin_gesek_kecil' },
          hint: 'Rahasia hint',
          explanation: 'Rahasia pembahasan',
          isActive: true,
        } as unknown as import('../types/virtualLab').StudentLabTask,
      ],
      progressByTaskId: {
        't-ipas-6-1': {
          taskId: 't-ipas-6-1',
          status: 'wrong' as const,
          attemptsCount: 1,
          lastSubmittedState: null,
          completedAt: null,
          explanation: 'Jangan bocor!',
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
    assert.equal(safe.progressByTaskId['t-ipas-6-1'].explanation, null);
  });
});
