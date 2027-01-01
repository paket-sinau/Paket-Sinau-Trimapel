import assert from 'node:assert/strict';
import test from 'node:test';
import {
  VIRTUAL_LAB_MODULES,
  getVirtualLabModuleBySimKey,
  getVirtualLabModuleForChapter,
} from './virtualLabRegistry';

test('Registry loads exactly 24 modules (2 Wave 0 + 8 Wave 1 + 5 Wave 2 + 4 Wave 3 + 5 Wave 4)', () => {
  assert.equal(VIRTUAL_LAB_MODULES.length, 24);

  const expectedKeys = [
    'mtk_bab1_pecahan_senilai',
    'ipas_bab4_perubahan_wujud',
    'mtk_bab2_timbangan_pecahan',
    'mtk_bab3_tiga_wajah',
    'mtk_bab5_dapur_pecahan',
    'mtk_bab10_tangga_panjang',
    'mtk_bab12_tangga_liter',
    'mtk_bab14_tangga_berat',
    'mtk_bab16_tangga_waktu',
    'mtk_bab21_kira_kira',
    'mtk_bab9_lab_penggaris',
    'mtk_bab11_lab_gelas_ukur',
    'mtk_bab13_lab_neraca',
    'mtk_bab15_lab_jam_jarum',
    'mtk_bab20_lab_busur_derajat',
    'mtk_bab7_lab_seret_titik',
    'mtk_bab8_lab_kubus_satuan',
    'mtk_bab18_lab_petak_satuan',
    'mtk_bab19_lab_isi_kubus',
    'mtk_bab4_lab_garis_bilangan',
    'mtk_bab6_lab_lampu_berkedip',
    'mtk_bab17_lab_balapan_jkw',
    'mtk_bab22_lab_diagram_hidup',
    'mtk_bab23_lab_baca_diagram',
  ];

  for (const key of expectedKeys) {
    const mod = getVirtualLabModuleBySimKey(key);
    assert.ok(mod, `Missing module for ${key}`);
    assert.equal(typeof mod.Component, 'function', `Component missing for ${key}`);
  }
});

test('Registry covers ALL 23 Matematika chapters and excludes unregistered IPAS / Bahasa Indonesia chapters', () => {
  for (let bab = 1; bab <= 23; bab += 1) {
    const mod = getVirtualLabModuleForChapter('matematika', bab);
    assert.ok(mod, `Matematika Bab ${bab} should be registered`);
    assert.equal(mod.subject, 'matematika');
  }

  assert.equal(getVirtualLabModuleForChapter('matematika', 4)?.simKey, 'mtk_bab4_lab_garis_bilangan');
  assert.equal(getVirtualLabModuleForChapter('matematika', 6)?.simKey, 'mtk_bab6_lab_lampu_berkedip');
  assert.equal(getVirtualLabModuleForChapter('matematika', 17)?.simKey, 'mtk_bab17_lab_balapan_jkw');
  assert.equal(getVirtualLabModuleForChapter('matematika', 22)?.simKey, 'mtk_bab22_lab_diagram_hidup');
  assert.equal(getVirtualLabModuleForChapter('matematika', 23)?.simKey, 'mtk_bab23_lab_baca_diagram');

  assert.equal(getVirtualLabModuleForChapter('ipas', 4)?.simKey, 'ipas_bab4_perubahan_wujud');
  for (const ipasBab of [1, 2, 3, 5, 6, 7, 8, 9, 10, 11]) {
    assert.equal(getVirtualLabModuleForChapter('ipas', ipasBab), null, `IPAS Bab ${ipasBab} should remain unregistered`);
  }
  assert.equal(getVirtualLabModuleForChapter('bahasa_indonesia', 1), null);
  assert.equal(getVirtualLabModuleBySimKey('tidak_ada'), null);
});

test('Serializers produce clean JSON numeric payloads for Wave 1, 2, and 3 modules', () => {
  const stairsMod = getVirtualLabModuleBySimKey('mtk_bab10_tangga_panjang')!;
  const sPayload = stairsMod.serializeStateForSubmit({
    domain: 'length',
    currentUnit: 'm',
    currentValue: 2500,
    answerValue: 2500,
    answerUnit: 'm',
  });
  assert.equal(typeof sPayload.answerValue, 'number');
  assert.equal(sPayload.answerValue, 2500);

  const kitchenMod = getVirtualLabModuleBySimKey('mtk_bab5_dapur_pecahan')!;
  const kPayload = kitchenMod.serializeStateForSubmit({
    mode: 'multiply',
    denominator: 3,
    wholeCount: 2,
    shadedCount: 4,
    answerNum: 4,
    answerDen: 3,
  });
  assert.equal(kPayload.shadedCount, 4);
  assert.equal(kPayload.wholeCount, 2);

  const rulerMod = getVirtualLabModuleBySimKey('mtk_bab9_lab_penggaris')!;
  const rPayload = rulerMod.serializeStateForSubmit({
    mode: 'measure_offset',
    objectStartCm: 3,
    objectLengthCm: 7,
    maxScale: 20,
    unit: 'cm',
    answerValue: '7,5',
  });
  assert.equal(typeof rPayload.answerValue, 'number');
  assert.equal(rPayload.answerValue, 7.5);
  assert.equal(rPayload.unit, 'cm');
  assert.equal(rPayload.family, 'C');

  const cylMod = getVirtualLabModuleBySimKey('mtk_bab11_lab_gelas_ukur')!;
  const cPayload = cylMod.serializeStateForSubmit({
    mode: 'compare_containers',
    volumeMl: 650,
    pouredA: true,
    pouredB: true,
    selectedChoiceKey: 'B',
  });
  assert.equal(cPayload.pouredA, true);
  assert.equal(cPayload.pouredB, true);
  assert.equal(cPayload.unit, 'ml');

  const balMod = getVirtualLabModuleBySimKey('mtk_bab13_lab_neraca')!;
  const bPayload = balMod.serializeStateForSubmit({
    mode: 'balance',
    objectMassG: 350,
    rightWeights: [200, 100, 50],
    answerValue: 350,
  });
  assert.deepEqual(bPayload.rightWeights, [200, 100, 50]);
  assert.equal(bPayload.unit, 'g');

  const clkMod = getVirtualLabModuleBySimKey('mtk_bab15_lab_jam_jarum')!;
  const clkPayload = clkMod.serializeStateForSubmit({
    mode: 'set_time',
    totalMinutes: 450,
    unit: 'menit',
  });
  assert.equal(clkPayload.totalMinutes, 450);
  assert.equal(clkPayload.unit, 'menit');

  const proMod = getVirtualLabModuleBySimKey('mtk_bab20_lab_busur_derajat')!;
  const proPayload = proMod.serializeStateForSubmit({
    mode: 'build_angle',
    angleDeg: 60,
    selectedAngleType: 'lancip',
    protractorPlaced: true,
  });
  assert.equal(proPayload.angleDeg, 60);
  assert.equal(proPayload.unit, 'derajat');

  const polyMod = getVirtualLabModuleBySimKey('mtk_bab7_lab_seret_titik')!;
  const pPayload = polyMod.serializeStateForSubmit({
    mode: 'make_trapezoid',
    vertices: [{ x: 2, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 4 }, { x: 1, y: 4 }],
    selectedChoiceKey: 'tepat_sepasang_sejajar',
  });
  assert.equal(pPayload.family, 'D');
  assert.equal((pPayload.vertices as unknown[]).length, 4);

  const cubeMod = getVirtualLabModuleBySimKey('mtk_bab8_lab_kubus_satuan')!;
  const cuPayload = cubeMod.serializeStateForSubmit({
    mode: 'match_target',
    gridHeights: [[2, 1, 1], [1, 1, 0]],
  });
  assert.deepEqual(cuPayload.gridHeights, [[2, 1, 1], [1, 1, 0]]);
  assert.equal(cuPayload.unit, 'kubus satuan');

  const areaMod = getVirtualLabModuleBySimKey('mtk_bab18_lab_petak_satuan')!;
  const aPayload = areaMod.serializeStateForSubmit({
    mode: 'circle_rope',
    ropeLengthCm: 44,
    answerValue: 44,
  });
  assert.equal(aPayload.ropeLengthCm, 44);
  assert.equal(aPayload.answerValue, 44);
  assert.equal(aPayload.unit, 'cm');

  const volMod = getVirtualLabModuleBySimKey('mtk_bab19_lab_isi_kubus')!;
  const vPayload = volMod.serializeStateForSubmit({
    mode: 'fill_box',
    filledLayers: 2,
    answerValue: 24,
  });
  assert.equal(vPayload.filledLayers, 2);
  assert.equal(vPayload.answerValue, 24);
  assert.equal(vPayload.unit, 'kubus satuan');

  // Wave 4 serializers
  const nlMod = getVirtualLabModuleBySimKey('mtk_bab4_lab_garis_bilangan')!;
  const nlPayload = nlMod.serializeStateForSubmit({
    mode: 'multiply_jump',
    jumpSize: 6,
    jumpCount: 8,
    answerValue: '48',
  });
  assert.equal(nlPayload.family, 'B');
  assert.equal(nlPayload.labKind, 'number_line');
  assert.equal(nlPayload.jumpSize, 6);
  assert.equal(nlPayload.jumpCount, 8);
  assert.equal(nlPayload.answerValue, 48);

  const blMod = getVirtualLabModuleBySimKey('mtk_bab6_lab_lampu_berkedip')!;
  const blPayload = blMod.serializeStateForSubmit({
    mode: 'lcm_multiples',
    selectedA: [4, 8, 12, 16, 20, 24],
    selectedB: [6, 12, 18, 24],
    answerValue: 12,
  });
  assert.equal(blPayload.family, 'H');
  assert.equal(blPayload.unit, 'bilangan');
  assert.deepEqual(blPayload.selectedA, [4, 8, 12, 16, 20, 24]);
  assert.equal(blPayload.answerValue, 12);

  const jkwMod = getVirtualLabModuleBySimKey('mtk_bab17_lab_balapan_jkw')!;
  const jkwPayload = jkwMod.serializeStateForSubmit({
    mode: 'find_speed',
    speedKmh: 60,
    simulationRun: true,
    answerValue: 60,
  });
  assert.equal(jkwPayload.family, 'B/E');
  assert.equal(jkwPayload.labKind, 'jkw_race');
  assert.equal(jkwPayload.unit, 'km/jam');
  assert.equal(jkwPayload.speedKmh, 60);
  assert.equal(jkwPayload.answerValue, 60);

  const lcMod = getVirtualLabModuleBySimKey('mtk_bab22_lab_diagram_hidup')!;
  const lcPayload = lcMod.serializeStateForSubmit({
    mode: 'build_bar',
    values: [8, 12, 6, 10],
  });
  assert.equal(lcPayload.family, 'G');
  assert.equal(lcPayload.unit, 'siswa');
  assert.deepEqual(lcPayload.values, [8, 12, 6, 10]);

  const rcMod = getVirtualLabModuleBySimKey('mtk_bab23_lab_baca_diagram')!;
  const rcPayload = rcMod.serializeStateForSubmit({
    mode: 'diff_max_min',
    highlightedIndices: [2, 1],
    answerValue: '8',
  });
  assert.equal(rcPayload.family, 'G');
  assert.equal(rcPayload.unit, 'siswa');
  assert.deepEqual(rcPayload.highlightedIndices, [1, 2]);
  assert.equal(rcPayload.answerValue, 8);
});
