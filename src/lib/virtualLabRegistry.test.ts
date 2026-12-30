import assert from 'node:assert/strict';
import test from 'node:test';
import {
  VIRTUAL_LAB_MODULES,
  getVirtualLabModuleBySimKey,
  getVirtualLabModuleForChapter,
} from './virtualLabRegistry';

test('Registry loads exactly 15 modules (2 Wave 0 + 8 Wave 1 + 5 Wave 2)', () => {
  assert.equal(VIRTUAL_LAB_MODULES.length, 15);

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
  ];

  for (const key of expectedKeys) {
    const mod = getVirtualLabModuleBySimKey(key);
    assert.ok(mod, `Missing module for ${key}`);
    assert.equal(typeof mod.Component, 'function', `Component missing for ${key}`);
  }
});

test('Registry separates Wave 1/2 chapters and excludes unregistered / Bahasa Indonesia chapters', () => {
  assert.equal(getVirtualLabModuleForChapter('matematika', 10)?.simKey, 'mtk_bab10_tangga_panjang');
  assert.equal(getVirtualLabModuleForChapter('matematika', 12)?.simKey, 'mtk_bab12_tangga_liter');
  assert.equal(getVirtualLabModuleForChapter('matematika', 14)?.simKey, 'mtk_bab14_tangga_berat');
  assert.equal(getVirtualLabModuleForChapter('matematika', 9)?.simKey, 'mtk_bab9_lab_penggaris');
  assert.equal(getVirtualLabModuleForChapter('matematika', 11)?.simKey, 'mtk_bab11_lab_gelas_ukur');
  assert.equal(getVirtualLabModuleForChapter('matematika', 13)?.simKey, 'mtk_bab13_lab_neraca');
  assert.equal(getVirtualLabModuleForChapter('matematika', 15)?.simKey, 'mtk_bab15_lab_jam_jarum');
  assert.equal(getVirtualLabModuleForChapter('matematika', 20)?.simKey, 'mtk_bab20_lab_busur_derajat');

  for (const unreg of [4, 6, 7, 8, 17, 18, 19, 22, 23]) {
    assert.equal(getVirtualLabModuleForChapter('matematika', unreg), null, `Math Bab ${unreg} should still be unregistered`);
  }
  assert.equal(getVirtualLabModuleForChapter('ipas', 1), null);
  assert.equal(getVirtualLabModuleForChapter('bahasa_indonesia', 1), null);
  assert.equal(getVirtualLabModuleBySimKey('tidak_ada'), null);
});

test('Serializers produce clean JSON numeric payloads for Wave 1 and Wave 2 modules', () => {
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
});
