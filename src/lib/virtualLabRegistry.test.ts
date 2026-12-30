import assert from 'node:assert/strict';
import test from 'node:test';
import {
  VIRTUAL_LAB_MODULES,
  getVirtualLabModuleBySimKey,
  getVirtualLabModuleForChapter,
} from './virtualLabRegistry';

test('Registry loads exactly 10 modules (2 Wave 0 + 8 Wave 1 Math labs)', () => {
  assert.equal(VIRTUAL_LAB_MODULES.length, 10);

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
  ];

  for (const key of expectedKeys) {
    assert.ok(getVirtualLabModuleBySimKey(key), `Missing module for ${key}`);
  }
});

test('Registry separates Bab 10, 12, 14 stairs configs and excludes unregistered / Bahasa Indonesia chapters', () => {
  assert.equal(getVirtualLabModuleForChapter('matematika', 10)?.simKey, 'mtk_bab10_tangga_panjang');
  assert.equal(getVirtualLabModuleForChapter('matematika', 12)?.simKey, 'mtk_bab12_tangga_liter');
  assert.equal(getVirtualLabModuleForChapter('matematika', 14)?.simKey, 'mtk_bab14_tangga_berat');
  assert.equal(getVirtualLabModuleForChapter('matematika', 4), null);
  assert.equal(getVirtualLabModuleForChapter('ipas', 1), null);
  assert.equal(getVirtualLabModuleForChapter('bahasa_indonesia', 1), null);
  assert.equal(getVirtualLabModuleBySimKey('tidak_ada'), null);
});

test('Serializers produce clean JSON numeric payloads for Wave 1 modules', () => {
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
});
