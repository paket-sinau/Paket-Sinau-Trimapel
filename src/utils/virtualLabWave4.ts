import type {
  BlinkingLightsLabState,
  ChartViewTab,
  JkwRaceLabState,
  LivingChartLabState,
  NumberLineLabState,
  ReadChartLabState,
} from '../types/virtualLab';
import { parseIdNumber } from './virtualLabWave1';

export const ALLOWED_FAMILY_G_UNITS = ['siswa', 'pengunjung', 'gambar'] as const;
export const ALLOWED_FAMILY_H_UNITS = ['bilangan', 'menit', 'jam'] as const;
export const ALLOWED_JKW_UNITS = ['km', 'km/jam', 'm/detik', 'jam'] as const;

export const DEFAULT_SPORTS_LABELS = ['Berenang', 'Sepak Bola', 'Bulu Tangkis', 'Basket'];
export const DEFAULT_LIBRARY_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
export const DEFAULT_FRUIT_LABELS = ['Apel', 'Jeruk', 'Mangga', 'Pisang'];
export const DEFAULT_FRUIT_VALUES = [12, 8, 16, 12];

// ============================================================================
// 1. MTK BAB 4 — LAB GARIS BILANGAN LOMPAT (FAMILY B)
// ============================================================================

export function normalizeNumberLineState(
  raw: Record<string, unknown> | null | undefined
): NumberLineLabState {
  const rawMode = String(raw?.mode ?? 'multiply_jump');
  const mode: NumberLineLabState['mode'] =
    rawMode === 'order_of_ops' || rawMode === 'flowchart' ? rawMode : 'multiply_jump';
  const jumpSize = Math.max(0, Math.min(24, Math.round(Number(raw?.jumpSize ?? 0))));
  const jumpCount = Math.max(0, Math.min(24, Math.round(Number(raw?.jumpCount ?? 0))));
  const flowchartStep = Math.max(0, Math.min(3, Math.round(Number(raw?.flowchartStep ?? 0))));
  return {
    family: 'B',
    labKind: 'number_line',
    mode,
    targetValue: Math.round(Number(raw?.targetValue ?? (mode === 'order_of_ops' ? 36 : mode === 'flowchart' ? 15 : 48))),
    jumpSize,
    jumpCount,
    selectedOrderKey:
      typeof raw?.selectedOrderKey === 'string' && raw.selectedOrderKey.trim()
        ? raw.selectedOrderKey.trim()
        : null,
    flowchartStep,
    flowchartDone: Boolean(raw?.flowchartDone) || flowchartStep >= 3,
    unit: 'satuan',
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function computeFrogLanding(jumpSize: number, jumpCount: number): number {
  return Math.max(0, Math.round(jumpSize)) * Math.max(0, Math.round(jumpCount));
}

export function computeFlowchartValue(step: number): number {
  if (step <= 0) return 5;
  if (step === 1) return 20; // 5 * 4
  if (step === 2) return 30; // 20 + 10
  return 15; // 30 / 2
}

// ============================================================================
// 2. MTK BAB 6 — LAB LAMPU BERKEDIP KPK/FPB (FAMILY H)
// ============================================================================

function normalizeIntSet(raw: unknown, maxVal: number): number[] {
  if (!Array.isArray(raw)) return [];
  const s = new Set<number>();
  for (const item of raw) {
    const n = Math.trunc(Number(item));
    if (Number.isInteger(n) && n >= 1 && n <= maxVal) s.add(n);
  }
  return Array.from(s).sort((a, b) => a - b);
}

export function normalizeBlinkingLightsState(
  raw: Record<string, unknown> | null | undefined
): BlinkingLightsLabState {
  const rawMode = String(raw?.mode ?? 'lcm_multiples');
  const mode: BlinkingLightsLabState['mode'] =
    rawMode === 'gcd_factors' || rawMode === 'bus_schedule' ? rawMode : 'lcm_multiples';
  const gridMax = Math.max(12, Math.min(36, Math.round(Number(raw?.gridMax ?? 24))));
  const numA = Math.round(Number(raw?.numA ?? (mode === 'gcd_factors' ? 18 : mode === 'bus_schedule' ? 15 : 4)));
  const numB = Math.round(Number(raw?.numB ?? (mode === 'gcd_factors' ? 24 : mode === 'bus_schedule' ? 20 : 6)));
  const elapsedMinutes = Math.max(0, Math.min(120, Math.round(Number(raw?.elapsedMinutes ?? 0))));
  const unit: BlinkingLightsLabState['unit'] = mode === 'bus_schedule' ? 'jam' : 'bilangan';

  return {
    family: 'H',
    labKind: 'blinking_lights',
    mode,
    gridMax,
    numA,
    numB,
    selectedA: normalizeIntSet(raw?.selectedA, gridMax),
    selectedB: normalizeIntSet(raw?.selectedB, gridMax),
    activeLamp: raw?.activeLamp === 'B' ? 'B' : 'A',
    elapsedMinutes,
    timeAnswer: typeof raw?.timeAnswer === 'string' ? raw.timeAnswer : '',
    unit,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function toggleLightCell(
  state: BlinkingLightsLabState,
  lamp: 'A' | 'B',
  value: number
): BlinkingLightsLabState {
  if (!Number.isInteger(value) || value < 1 || value > state.gridMax) return state;
  const list = lamp === 'A' ? state.selectedA : state.selectedB;
  const next = list.includes(value)
    ? list.filter((x) => x !== value)
    : [...list, value].sort((a, b) => a - b);
  return lamp === 'A' ? { ...state, selectedA: next } : { ...state, selectedB: next };
}

export function getCommonLights(state: BlinkingLightsLabState): number[] {
  const bSet = new Set(state.selectedB);
  return state.selectedA.filter((n) => bSet.has(n));
}

export function getMultiplesUpTo(n: number, maxVal: number): number[] {
  if (n <= 0) return [];
  const res: number[] = [];
  for (let v = n; v <= maxVal; v += n) res.push(v);
  return res;
}

export function getFactorsOf(n: number): number[] {
  if (n <= 0) return [];
  const res: number[] = [];
  for (let i = 1; i <= n; i += 1) {
    if (n % i === 0) res.push(i);
  }
  return res;
}

export function formatBusDepartureTime(elapsedMinutes: number): string {
  const total = 6 * 60 + Math.max(0, Math.round(elapsedMinutes));
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

// ============================================================================
// 3. MTK BAB 17 — LAB BALAPAN JKW (FAMILY B/E)
// ============================================================================

export function normalizeJkwRaceState(
  raw: Record<string, unknown> | null | undefined
): JkwRaceLabState {
  const rawMode = String(raw?.mode ?? 'find_speed');
  const mode: JkwRaceLabState['mode'] =
    rawMode === 'convert_speed' || rawMode === 'meet_opposite' ? rawMode : 'find_speed';
  const distanceKm = Math.max(10, Math.min(500, Number(raw?.distanceKm ?? (mode === 'meet_opposite' ? 200 : 120))));
  const targetHours = Math.max(1, Math.min(10, Number(raw?.targetHours ?? 2)));
  const speedKmh = Math.max(0, Math.min(140, Math.round(Number(raw?.speedKmh ?? (mode === 'convert_speed' ? 36 : 40)))));
  const speedAKmh = Math.max(10, Math.min(120, Math.round(Number(raw?.speedAKmh ?? 40))));
  const speedBKmh = Math.max(10, Math.min(120, Math.round(Number(raw?.speedBKmh ?? 60))));
  const rawElapsed = Number(raw?.elapsedHours ?? 0);
  const elapsedHours = Math.max(0, Math.min(4, Math.round((Number.isFinite(rawElapsed) ? rawElapsed : 0) * 2) / 2));
  const unit: JkwRaceLabState['unit'] =
    mode === 'convert_speed' ? 'm/detik' : mode === 'meet_opposite' ? 'jam' : 'km/jam';

  return {
    family: 'B/E',
    labKind: 'jkw_race',
    mode,
    distanceKm,
    targetHours,
    speedKmh,
    speedAKmh,
    speedBKmh,
    elapsedHours,
    simulationRun: Boolean(raw?.simulationRun),
    unit,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function computeMeetingPositions(state: JkwRaceLabState): {
  posA: number;
  posB: number;
  gap: number;
  met: boolean;
} {
  const posA = Math.min(state.distanceKm, state.speedAKmh * state.elapsedHours);
  const posB = Math.max(0, state.distanceKm - state.speedBKmh * state.elapsedHours);
  const gap = Math.max(0, Math.round((posB - posA) * 10) / 10);
  return { posA, posB, gap, met: posA >= posB };
}

// ============================================================================
// 4. MTK BAB 22 — LAB DIAGRAM HIDUP (FAMILY G)
// ============================================================================

export function normalizeLivingChartState(
  raw: Record<string, unknown> | null | undefined
): LivingChartLabState {
  const rawMode = String(raw?.mode ?? 'build_bar');
  const mode: LivingChartLabState['mode'] =
    rawMode === 'build_pictogram' || rawMode === 'build_line' ? rawMode : 'build_bar';
  const defaultCats = mode === 'build_line' ? DEFAULT_LIBRARY_LABELS : DEFAULT_SPORTS_LABELS;
  const categories =
    Array.isArray(raw?.categories) && raw.categories.length > 0
      ? raw.categories.slice(0, 8).map((c) => String(c))
      : [...defaultCats];
  const values = categories.map((_, idx) => {
    const arr = Array.isArray(raw?.values) ? (raw.values as unknown[]) : [];
    const n = Math.round(Number(arr[idx] ?? 0));
    return Number.isFinite(n) ? Math.max(0, Math.min(30, n)) : 0;
  });
  const rawView = String(raw?.activeView ?? (mode === 'build_pictogram' ? 'pictogram' : mode === 'build_line' ? 'line' : 'bar'));
  const activeView: ChartViewTab =
    rawView === 'pictogram' || rawView === 'table' || rawView === 'line' ? rawView : 'bar';
  const pictogramScale = Math.max(1, Math.min(10, Math.round(Number(raw?.pictogramScale ?? 5))));
  const iconCount = Math.max(0, Math.min(20, Math.round(Number(raw?.iconCount ?? 0))));
  const unit: LivingChartLabState['unit'] =
    mode === 'build_pictogram' ? 'gambar' : mode === 'build_line' ? 'pengunjung' : 'siswa';

  return {
    family: 'G',
    labKind: 'living_chart',
    mode,
    title: String(
      raw?.title ??
        (mode === 'build_line'
          ? 'Pengunjung Perpustakaan'
          : mode === 'build_pictogram'
            ? 'Piktogram Jumlah Siswa'
            : 'Olahraga Kesukaan Kelas')
    ),
    activeView,
    categories,
    values,
    pictogramScale,
    targetStudents: Math.round(Number(raw?.targetStudents ?? 20)),
    iconCount,
    unit,
    selectedChoiceKey:
      typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim()
        ? raw.selectedChoiceKey.trim()
        : null,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function stepChartValue(
  state: LivingChartLabState,
  index: number,
  delta: number
): LivingChartLabState {
  if (index < 0 || index >= state.values.length) return state;
  const nextVals = state.values.map((v, i) =>
    i === index ? Math.max(0, Math.min(30, v + delta)) : v
  );
  return { ...state, values: nextVals };
}

// ============================================================================
// 5. MTK BAB 23 — LAB BACA DIAGRAM & RATA-RATA (FAMILY G)
// ============================================================================

export function normalizeReadChartState(
  raw: Record<string, unknown> | null | undefined
): ReadChartLabState {
  const rawMode = String(raw?.mode ?? 'diff_max_min');
  const mode: ReadChartLabState['mode'] =
    rawMode === 'total_sum' || rawMode === 'average_flatten' ? rawMode : 'diff_max_min';
  const categories =
    Array.isArray(raw?.categories) && raw.categories.length > 0
      ? raw.categories.slice(0, 8).map((c) => String(c))
      : [...DEFAULT_FRUIT_LABELS];
  const values =
    Array.isArray(raw?.values) && raw.values.length === categories.length
      ? raw.values.map((v) => Math.max(0, Math.min(40, Math.round(Number(v ?? 0)))))
      : [...DEFAULT_FRUIT_VALUES];
  const highlightedIndices = Array.isArray(raw?.highlightedIndices)
    ? Array.from(
        new Set(
          raw.highlightedIndices
            .map((i) => Math.trunc(Number(i)))
            .filter((i) => Number.isInteger(i) && i >= 0 && i < values.length)
        )
      ).sort((a, b) => a - b)
    : [];

  return {
    family: 'G',
    labKind: 'read_chart',
    mode,
    title: String(raw?.title ?? 'Buah Kesukaan Kelas'),
    categories,
    values,
    highlightedIndices,
    flattened: Boolean(raw?.flattened),
    unit: 'siswa',
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function computeChartStats(values: readonly number[]): {
  total: number;
  mean: number;
  min: number;
  max: number;
  diff: number;
} {
  if (values.length === 0) return { total: 0, mean: 0, min: 0, max: 0, diff: 0 };
  const total = values.reduce((a, b) => a + b, 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return {
    total,
    mean: Math.round((total / values.length) * 100) / 100,
    min,
    max,
    diff: max - min,
  };
}

export function getDisplayValues(values: readonly number[], flattened: boolean): number[] {
  if (!flattened || values.length === 0) return [...values];
  const mean = computeChartStats(values).mean;
  return values.map(() => mean);
}
