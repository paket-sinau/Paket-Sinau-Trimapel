import assert from 'node:assert/strict';
import test from 'node:test';
import {
  convertLadderValue,
  divideSimplifiedFraction,
  formatIdClock,
  formatIdNumber,
  formatMixedNumber,
  isFractionSimplest,
  normalizeConversionStairsState,
  normalizeFractionCompareState,
  normalizeFractionKitchenState,
  normalizeRoundingEstimateState,
  normalizeThreeFacesState,
  normalizeTimeDurationState,
  parseIdNumber,
  roundToNearestPlace,
  scaleCompareBar,
  setThreeFacesShadedCount,
  stepConversionLadder,
  toggleThreeFacesCell,
} from './virtualLabWave1';

test('Indonesian number parser converts comma decimals and dot thousands to JSON numbers', () => {
  assert.equal(parseIdNumber('2,5'), 2.5);
  assert.equal(parseIdNumber('3,5'), 3.5);
  assert.equal(parseIdNumber('0,35'), 0.35);
  assert.equal(parseIdNumber('2.500'), 2500);
  assert.equal(parseIdNumber('Rp15.000'), 15000);
  assert.equal(parseIdNumber('2.500,5'), 2500.5);
  assert.equal(parseIdNumber('bukan angka'), null);
  assert.equal(formatIdNumber(2500), '2.500');
  assert.equal(formatIdNumber(3.5, 2), '3,5');
});

test('MTK Bab 2 Lab Timbangan Pecahan: scaling, ordering, and simplifying 12/18 -> 2/3', () => {
  const scaled = scaleCompareBar(4, 3, 8);
  assert.deepEqual(scaled, { parts: 8, shaded: 6 });

  const simp = divideSimplifiedFraction(12, 18, 6);
  assert.deepEqual(simp, { num: 2, den: 3 });
  assert.equal(isFractionSimplest(2, 3), true);
  assert.equal(isFractionSimplest(6, 9), false);

  const ord = normalizeFractionCompareState({ mode: 'order', placedOrder: ['1/2', '3/5', '2/3'] });
  assert.deepEqual(ord.placedOrder, ['1/2', '3/5', '2/3']);
});

test('MTK Bab 3 Lab Tiga Wajah: 10x10 grid shading syncs cell count cleanly', () => {
  let state = normalizeThreeFacesState({ mode: 'basic', shadedCells: 0 });
  state = setThreeFacesShadedCount(state, 35);
  assert.equal(state.shadedCells, 35);
  state = toggleThreeFacesCell(state, 35);
  assert.equal(state.shadedCells, 36);
  state = setThreeFacesShadedCount(state, 250);
  assert.equal(state.shadedCells, 100);
});

test('MTK Bab 5 Lab Dapur Pecahan supports improper fractions (> 1 whole) without clamping to 1 bar', () => {
  const mult = normalizeFractionKitchenState({
    mode: 'multiply',
    denominator: 3,
    wholeCount: 2,
    shadedCount: 4,
    answerNum: 4,
    answerDen: 3,
  });
  assert.equal(mult.wholeCount, 2);
  assert.equal(mult.shadedCount, 4);
  assert.equal(formatMixedNumber(4, 3), '1 1/3');
});

test('MTK Bab 10, 12, 14 reusable ConversionStairs logic converts decimals accurately', () => {
  assert.equal(convertLadderValue('length', 2.5, 'km', 'm'), 2500);
  assert.equal(convertLadderValue('length', 350, 'cm', 'm'), 3.5);
  assert.equal(convertLadderValue('volume', 3, 'l', 'ml'), 3000);
  assert.equal(convertLadderValue('mass', 1.5, 'kg', 'g'), 1500);

  let s = normalizeConversionStairsState({ domain: 'length', baseValue: 2.5, currentUnit: 'km', currentValue: 2.5 }, 'length');
  s = stepConversionLadder(s, 'down'); // hm = 25
  s = stepConversionLadder(s, 'down'); // dam = 250
  s = stepConversionLadder(s, 'down'); // m = 2500
  assert.equal(s.currentUnit, 'm');
  assert.equal(s.currentValue, 2500);
});

test('MTK Bab 16 Lab Tangga Waktu formats Indonesian clock HH.MM and computes duration', () => {
  assert.equal(formatIdClock(500), '08.20');
  assert.equal(formatIdClock(545), '09.05');
  const sim = normalizeTimeDurationState({ mode: 'duration', startMinutes: 500, endMinutes: 545, answerValue: 45 });
  assert.equal(sim.endMinutes - sim.startMinutes, 45);
});

test('MTK Bab 21 Lab Kira-Kira rounding rules and deterministic grocery receipt estimate', () => {
  assert.equal(roundToNearestPlace(47, 10), 50);
  assert.equal(roundToNearestPlace(2.8, 1), 3);
  const g = normalizeRoundingEstimateState({
    mode: 'grocery_estimate',
    rawValue: 7470,
    place: 100,
    items: [
      { name: 'Buku Tulis', price: 3240 },
      { name: 'Pensil Warna', price: 1780 },
      { name: 'Penggaris', price: 2450 },
    ],
  });
  const totalEstimated = (g.roundedItems ?? []).reduce((a, b) => a + b, 0);
  assert.deepEqual(g.roundedItems, [3200, 1800, 2500]);
  assert.equal(totalEstimated, 7500);
});
