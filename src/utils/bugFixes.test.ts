import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSupportingChartScale } from './chartScale';
import { formatIndonesianShortDate, parseTimestampMs } from './date';

test('computeSupportingChartScale preserves 0-50 default scale when max <= 50', () => {
  assert.deepEqual(computeSupportingChartScale([]), {
    maxVal: 50,
    ticks: [0, 10, 20, 30, 40, 50],
  });
  assert.deepEqual(computeSupportingChartScale([0, 12, 48]), {
    maxVal: 50,
    ticks: [0, 10, 20, 30, 40, 50],
  });
});

test('computeSupportingChartScale scales cleanly above 50 across 5 intervals', () => {
  const res120 = computeSupportingChartScale([25, 80, 120]);
  assert.ok(res120.maxVal >= 120);
  assert.equal(res120.ticks.length, 6);
  assert.equal(res120.ticks[0], 0);
  assert.equal(res120.ticks[5], res120.maxVal);

  const res750 = computeSupportingChartScale([200, 750]);
  assert.ok(res750.maxVal >= 750);
  assert.equal(res750.ticks.length, 6);
  assert.equal(res750.ticks[5], res750.maxVal);
});

test('parseTimestampMs parses SQLite UTC space-separated timestamps and ISO timestamps', () => {
  const sqliteUtc = parseTimestampMs('2026-12-14 07:30:00');
  assert.equal(sqliteUtc, Date.UTC(2026, 11, 14, 7, 30, 0));

  const isoUtc = parseTimestampMs('2026-12-14T07:30:00Z');
  assert.equal(isoUtc, Date.UTC(2026, 11, 14, 7, 30, 0));

  assert.equal(parseTimestampMs(null), 0);
  assert.equal(parseTimestampMs('not-a-date'), 0);
});

test('formatIndonesianShortDate formats valid SQLite timestamps and falls back safely', () => {
  const formatted = formatIndonesianShortDate('2026-12-14 07:30:00', true);
  assert.ok(formatted.includes('2026'));
  assert.notEqual(formatted, 'Invalid Date');
  assert.equal(formatIndonesianShortDate(null), '-');
  assert.equal(formatIndonesianShortDate('invalid'), '-');
});
