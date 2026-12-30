import assert from 'node:assert/strict';
import test from 'node:test';
import {
  VIRTUAL_LAB_MODULES,
  getVirtualLabModuleBySimKey,
  getVirtualLabModuleForChapter,
} from './virtualLabRegistry';

test('Registry resolves Wave 0 labs by simKey', () => {
  const mathMod = getVirtualLabModuleBySimKey('mtk_bab1_pecahan_senilai');
  assert.ok(mathMod);
  assert.equal(mathMod.subject, 'matematika');
  assert.equal(mathMod.chapterOrderIndex, 1);
  assert.deepEqual(mathMod.families, ['A']);

  const ipasMod = getVirtualLabModuleBySimKey('ipas_bab4_perubahan_wujud');
  assert.ok(ipasMod);
  assert.equal(ipasMod.subject, 'ipas');
  assert.equal(ipasMod.chapterOrderIndex, 4);
  assert.deepEqual(ipasMod.families, ['B', 'E']);
});

test('Registry resolves labs by (subject, chapterOrderIndex) and returns null for unregistered chapters', () => {
  assert.equal(
    getVirtualLabModuleForChapter('matematika', 1)?.simKey,
    'mtk_bab1_pecahan_senilai'
  );
  assert.equal(
    getVirtualLabModuleForChapter('ipas', 4)?.simKey,
    'ipas_bab4_perubahan_wujud'
  );
  assert.equal(getVirtualLabModuleForChapter('matematika', 2), null);
  assert.equal(getVirtualLabModuleForChapter('bahasa_indonesia', 1), null);
  assert.equal(getVirtualLabModuleBySimKey('tidak_ada'), null);
});

test('Wave 0 registry registers exactly 2 example labs with working state serializers', () => {
  assert.equal(VIRTUAL_LAB_MODULES.length, 2);
  const mathMod = getVirtualLabModuleBySimKey('mtk_bab1_pecahan_senilai')!;
  const serializedMath = mathMod.serializeStateForSubmit({
    parts: 4,
    shadedCount: 2,
    shadedIndices: [0, 1],
    hasCut: true,
    combinedMode: false,
  });
  assert.deepEqual(serializedMath, {
    family: 'A',
    parts: 4,
    shadedCount: 2,
    shadedIndices: [0, 1],
    combinedMode: false,
    hasCut: true,
  });

  const ipasMod = getVirtualLabModuleBySimKey('ipas_bab4_perubahan_wujud')!;
  const serializedIpas = ipasMod.serializeStateForSubmit({
    temperatureC: 105,
    phase: 'gas',
    eventCard: 'tutup_dingin',
    heatedOrCooled: true,
    condensationObserved: false,
    sublimationDays: 0,
    selectedChoiceKey: 'mengembun',
  });
  assert.equal(serializedIpas.family, 'B/E');
  assert.equal(serializedIpas.eventCard, 'tutup_dingin');
  assert.equal(serializedIpas.phase, 'gas');
});
