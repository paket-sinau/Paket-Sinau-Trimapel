import type {
  AngleTypeKey,
  BalanceLabState,
  ClockLabState,
  CylinderLabState,
  ProtractorLabState,
  RulerLabState,
} from '../types/virtualLab';
import { formatIdClock, parseIdNumber } from './virtualLabWave1';

export const ALLOWED_FAMILY_C_UNITS = ['cm', 'm', 'ml', 'g', 'kg', 'menit', 'jam', 'derajat'] as const;
export type FamilyCUnit = (typeof ALLOWED_FAMILY_C_UNITS)[number];

export const ALLOWED_BALANCE_WEIGHTS_G = [500, 200, 100, 50] as const;

export const ANGLE_TYPE_OPTIONS: ReadonlyArray<{ key: AngleTypeKey; label: string }> = [
  { key: 'lancip', label: 'Lancip (< 90°)' },
  { key: 'siku_siku', label: 'Siku-siku (= 90°)' },
  { key: 'tumpul', label: 'Tumpul (> 90°)' },
];

export interface ScaleTickMark {
  value: number;
  ratio: number; // 0..1
  major: boolean;
  mid: boolean;
  label: string | null;
}

/**
 * Generates deterministic tick marks for linear rulers, vertical cylinders, and protractors.
 */
export function generateScaleTicks(
  min: number,
  max: number,
  step: number,
  majorEvery: number,
  midEvery?: number,
  labelFormatter?: (v: number) => string
): ScaleTickMark[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step) || step <= 0 || max <= min) {
    return [];
  }
  const span = max - min;
  const ticks: ScaleTickMark[] = [];
  const count = Math.round(span / step);
  for (let i = 0; i <= count; i += 1) {
    const rawVal = min + i * step;
    const value = Math.round(rawVal * 1000) / 1000;
    const ratio = (value - min) / span;
    const major = i % majorEvery === 0;
    const mid = !major && Boolean(midEvery && i % midEvery === 0);
    ticks.push({
      value,
      ratio: Math.max(0, Math.min(1, ratio)),
      major,
      mid,
      label: major ? (labelFormatter ? labelFormatter(value) : String(value)) : null,
    });
  }
  return ticks;
}

/**
 * Client-side tolerance helper matching server Family C grading rules (for preview/tests only — grading is server-authoritative).
 */
export function isWithinTolerance(actual: number, expected: number, tolerance: number): boolean {
  if (!Number.isFinite(actual) || !Number.isFinite(expected) || !Number.isFinite(tolerance)) {
    return false;
  }
  if (tolerance < 0) return false;
  return Math.abs(actual - expected) <= tolerance + 1e-9;
}

/**
 * Circular distance in minutes on a 12-hour analog clock dial (0..719).
 */
export function circularClockMinuteDiff(aMinutes: number, bMinutes: number): number {
  const a = ((Math.round(aMinutes) % 720) + 720) % 720;
  const b = ((Math.round(bMinutes) % 720) + 720) % 720;
  const diff = Math.abs(a - b);
  return Math.min(diff, 720 - diff);
}

// ============================================================================
// 1. MTK BAB 9 — LAB PENGGARIS
// ============================================================================

export function normalizeRulerState(raw: Record<string, unknown> | null | undefined): RulerLabState {
  const rawMode = String(raw?.mode ?? 'measure');
  const mode: RulerLabState['mode'] =
    rawMode === 'measure_offset' || rawMode === 'choose_tool_and_measure' ? rawMode : 'measure';
  const unit: 'cm' | 'm' = raw?.unit === 'm' || mode === 'choose_tool_and_measure' ? 'm' : 'cm';
  const maxScale = unit === 'm' ? Math.max(5, Math.min(20, Number(raw?.maxScale ?? 10))) : Math.max(10, Math.min(30, Number(raw?.maxScale ?? 20)));
  const rawLen = Number(raw?.objectLengthCm ?? (mode === 'choose_tool_and_measure' ? 8 : mode === 'measure_offset' ? 7 : 12));
  const objectLengthCm = Math.max(1, Math.min(maxScale, Math.round(rawLen * 10) / 10));
  const rawStart = Number(raw?.objectStartCm ?? (mode === 'measure_offset' ? 3 : 0));
  const objectStartCm = Math.max(0, Math.min(maxScale - objectLengthCm, Math.round(rawStart * 2) / 2));
  const objectEndCm = Math.round((objectStartCm + objectLengthCm) * 10) / 10;

  return {
    family: 'C',
    labKind: 'ruler',
    mode,
    objectLabel: String(raw?.objectLabel ?? (mode === 'choose_tool_and_measure' ? 'Ruang Kelas' : mode === 'measure_offset' ? 'Penghapus' : 'Pensil')),
    objectStartCm,
    objectLengthCm,
    objectEndCm,
    maxScale,
    unit,
    selectedToolKey: typeof raw?.selectedToolKey === 'string' && raw.selectedToolKey.trim() ? raw.selectedToolKey.trim() : null,
    answerValue: typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue) ? raw.answerValue : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function slideRulerObject(state: RulerLabState, nextStartCm: number): RulerLabState {
  const snapped = Math.round(nextStartCm * 2) / 2;
  const clampedStart = Math.max(0, Math.min(state.maxScale - state.objectLengthCm, snapped));
  return {
    ...state,
    objectStartCm: clampedStart,
    objectEndCm: Math.round((clampedStart + state.objectLengthCm) * 10) / 10,
  };
}

export function computeRulerMeasuredLength(state: RulerLabState): number {
  return Math.round((state.objectEndCm - state.objectStartCm) * 10) / 10;
}

// ============================================================================
// 2. MTK BAB 11 — LAB GELAS UKUR
// ============================================================================

export function normalizeCylinderState(raw: Record<string, unknown> | null | undefined): CylinderLabState {
  const rawMode = String(raw?.mode ?? 'pour');
  const mode: CylinderLabState['mode'] =
    rawMode === 'read' || rawMode === 'compare_containers' ? rawMode : 'pour';
  const maxVolumeMl = Math.max(250, Math.min(1000, Math.round(Number(raw?.maxVolumeMl ?? (mode === 'compare_containers' ? 800 : 500)))));
  const rawVol = Number(raw?.volumeMl ?? (mode === 'read' ? 375 : 0));
  const volumeMl = Math.max(0, Math.min(maxVolumeMl, Math.round(rawVol)));
  const containerAMl = Math.max(0, Math.min(maxVolumeMl, Math.round(Number(raw?.containerAMl ?? 400))));
  const containerBMl = Math.max(0, Math.min(maxVolumeMl, Math.round(Number(raw?.containerBMl ?? 650))));
  const activeContainer = raw?.activeContainer === 'A' || raw?.activeContainer === 'B' ? raw.activeContainer : null;

  return {
    family: 'C',
    labKind: 'cylinder',
    mode,
    maxVolumeMl,
    volumeMl,
    unit: 'ml',
    readOnlyLiquid: raw?.readOnlyLiquid !== undefined ? Boolean(raw.readOnlyLiquid) : mode === 'read',
    containerAMl,
    containerBMl,
    pouredA: Boolean(raw?.pouredA),
    pouredB: Boolean(raw?.pouredB),
    activeContainer,
    selectedChoiceKey: typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim() ? raw.selectedChoiceKey.trim() : null,
    answerValue: typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue) ? raw.answerValue : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function setCylinderVolume(state: CylinderLabState, nextMl: number): CylinderLabState {
  if (state.readOnlyLiquid || state.mode === 'compare_containers') return state;
  const clamped = Math.max(0, Math.min(state.maxVolumeMl, Math.round(nextMl)));
  return {
    ...state,
    volumeMl: clamped,
  };
}

export function pourCylinderStep(state: CylinderLabState, deltaMl: number): CylinderLabState {
  return setCylinderVolume(state, state.volumeMl + deltaMl);
}

export function pourComparisonContainer(state: CylinderLabState, container: 'A' | 'B'): CylinderLabState {
  if (state.mode !== 'compare_containers') return state;
  const nextVolume = container === 'A' ? state.containerAMl : state.containerBMl;
  return {
    ...state,
    volumeMl: Math.max(0, Math.min(state.maxVolumeMl, nextVolume)),
    activeContainer: container,
    pouredA: state.pouredA || container === 'A',
    pouredB: state.pouredB || container === 'B',
  };
}

// ============================================================================
// 3. MTK BAB 13 — LAB NERACA
// ============================================================================

export function normalizeBalanceState(raw: Record<string, unknown> | null | undefined): BalanceLabState {
  const rawMode = String(raw?.mode ?? 'balance');
  const mode: BalanceLabState['mode'] =
    rawMode === 'balance_equation' || rawMode === 'choose_tool' ? rawMode : 'balance';
  const unit: 'g' | 'kg' = raw?.unit === 'kg' || mode === 'choose_tool' ? 'kg' : 'g';
  const objectMassG = Math.max(0, Math.min(10000, Math.round(Number(raw?.objectMassG ?? (mode === 'balance_equation' ? 300 : mode === 'choose_tool' ? 10000 : 350)))));
  const leftExtraG = Math.max(0, Math.min(5000, Math.round(Number(raw?.leftExtraG ?? (mode === 'balance_equation' ? 200 : 0)))));
  const rightWeights: number[] = Array.isArray(raw?.rightWeights)
    ? raw.rightWeights
        .map((w) => Math.round(Number(w)))
        .filter((w) => (ALLOWED_BALANCE_WEIGHTS_G as readonly number[]).includes(w))
        .slice(0, 20)
    : [];

  return {
    family: 'C',
    labKind: 'balance',
    mode,
    objectLabel: String(raw?.objectLabel ?? (mode === 'choose_tool' ? 'Beras 10 kg' : 'Benda Misteri')),
    objectMassG,
    leftExtraG,
    rightWeights,
    unit,
    selectedChoiceKey: typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim() ? raw.selectedChoiceKey.trim() : null,
    answerValue: typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue) ? raw.answerValue : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function sumBalanceWeights(weights: readonly number[]): number {
  return weights.reduce((acc, w) => acc + (Number.isFinite(w) ? w : 0), 0);
}

export function addBalanceWeight(state: BalanceLabState, weightG: number): BalanceLabState {
  if (!(ALLOWED_BALANCE_WEIGHTS_G as readonly number[]).includes(weightG)) return state;
  if (state.rightWeights.length >= 20) return state;
  return {
    ...state,
    rightWeights: [...state.rightWeights, weightG],
  };
}

export function removeBalanceWeightAt(state: BalanceLabState, index: number): BalanceLabState {
  if (index < 0 || index >= state.rightWeights.length) return state;
  return {
    ...state,
    rightWeights: state.rightWeights.filter((_, i) => i !== index),
  };
}

export function computeBalanceTiltDeg(state: BalanceLabState): number {
  // For Task 2 equation mode, left pan holds object + extra vs right weights
  const leftTotal = state.objectMassG + state.leftExtraG;
  const rightTotal = sumBalanceWeights(state.rightWeights);
  const diff = rightTotal - leftTotal; // positive = right heavier (tilt clockwise)
  if (diff === 0) return 0;
  return Math.max(-14, Math.min(14, Math.round((diff / 40) * 10) / 10));
}

export function isBalanceLevel(state: BalanceLabState): boolean {
  return state.objectMassG + state.leftExtraG === sumBalanceWeights(state.rightWeights);
}

// ============================================================================
// 4. MTK BAB 15 — LAB JAM JARUM
// ============================================================================

export function normalizeClockState(raw: Record<string, unknown> | null | undefined): ClockLabState {
  const rawMode = String(raw?.mode ?? 'set_time');
  const mode: ClockLabState['mode'] =
    rawMode === 'read_24h' || rawMode === 'full_rotation' ? rawMode : 'set_time';
  const defaultStart = mode === 'read_24h' ? 13 * 60 + 45 : mode === 'full_rotation' ? 3 * 60 : 6 * 60;
  const startRaw = Number(raw?.startTotalMinutes ?? defaultStart);
  const startTotalMinutes = ((Math.round(Number.isFinite(startRaw) ? startRaw : defaultStart) % 1440) + 1440) % 1440;
  const totalRaw = Number(raw?.totalMinutes ?? startTotalMinutes);
  const totalMinutes = ((Math.round(Number.isFinite(totalRaw) ? totalRaw : startTotalMinutes) % 1440) + 1440) % 1440;
  const isAfternoon = raw?.isAfternoon !== undefined ? Boolean(raw.isAfternoon) : totalMinutes >= 720;
  const fixedTime = raw?.fixedTime !== undefined ? Boolean(raw.fixedTime) : mode === 'read_24h';
  const minuteDelta = Number.isFinite(Number(raw?.minuteDelta)) ? Math.round(Number(raw?.minuteDelta)) : 0;

  return {
    family: 'C',
    labKind: 'clock',
    mode,
    startTotalMinutes,
    totalMinutes,
    isAfternoon,
    fixedTime,
    minuteDelta,
    unit: mode === 'read_24h' ? 'jam' : 'menit',
    timeAnswer24: typeof raw?.timeAnswer24 === 'string' ? raw.timeAnswer24 : '',
    selectedChoiceKey: typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim() ? raw.selectedChoiceKey.trim() : null,
  };
}

export function stepClockMinutes(state: ClockLabState, deltaMinutes: number): ClockLabState {
  if (state.fixedTime) return state;
  const step = Math.round(deltaMinutes);
  const nextTotal = (((state.totalMinutes + step) % 1440) + 1440) % 1440;
  return {
    ...state,
    totalMinutes: nextTotal,
    isAfternoon: nextTotal >= 720,
    minuteDelta: state.minuteDelta + step,
  };
}

export function computeClockHandAngles(totalMinutes: number): { hourDeg: number; minuteDeg: number } {
  const normalized = ((totalMinutes % 720) + 720) % 720;
  const minute = normalized % 60;
  const hourFloat = normalized / 60; // proportional! NEVER jumps per hour
  return {
    hourDeg: (hourFloat % 12) * 30,
    minuteDeg: minute * 6,
  };
}

export function formatClockIndonesian12(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(norm / 60);
  const minute = norm % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period =
    hour24 < 11 ? 'pagi' : hour24 < 15 ? 'siang' : hour24 < 18 ? 'sore' : 'malam';
  return `${String(hour12).padStart(2, '0')}.${String(minute).padStart(2, '0')} ${period}`;
}

export function formatClockIndonesian24(totalMinutes: number): string {
  return formatIdClock(totalMinutes);
}

// ============================================================================
// 5. MTK BAB 20 — LAB BUSUR DERAJAT
// ============================================================================

export function classifyAngleType(angleDeg: number): AngleTypeKey {
  const rounded = Math.round(angleDeg);
  if (rounded === 90) return 'siku_siku';
  if (rounded < 90) return 'lancip';
  return 'tumpul';
}

export function getAngleTypeLabel(type: AngleTypeKey | null): string {
  if (type === 'lancip') return 'Lancip';
  if (type === 'siku_siku') return 'Siku-siku';
  if (type === 'tumpul') return 'Tumpul';
  return 'Belum dipilih';
}

export function normalizeProtractorState(raw: Record<string, unknown> | null | undefined): ProtractorLabState {
  const rawMode = String(raw?.mode ?? 'build_angle');
  const mode: ProtractorLabState['mode'] =
    rawMode === 'measure_angle' || rawMode === 'supplementary_pair' ? rawMode : 'build_angle';
  const defaultAngle = mode === 'measure_angle' ? 120 : mode === 'supplementary_pair' ? 70 : 40;
  const angleRaw = Number(raw?.angleDeg ?? defaultAngle);
  const angleDeg = Math.max(5, Math.min(175, Math.round(Number.isFinite(angleRaw) ? angleRaw : defaultAngle)));
  const givenAngleDeg = Math.max(5, Math.min(175, Math.round(Number(raw?.givenAngleDeg ?? (mode === 'supplementary_pair' ? 110 : angleDeg)))));
  const fixedTargetAngle =
    raw?.fixedTargetAngle !== undefined ? Boolean(raw.fixedTargetAngle) : mode === 'measure_angle' || mode === 'supplementary_pair';
  const rawType = String(raw?.selectedAngleType ?? '');
  const selectedAngleType: AngleTypeKey | null =
    rawType === 'lancip' || rawType === 'siku_siku' || rawType === 'tumpul' ? rawType : null;
  const protractorRotationDeg = Math.max(
    -180,
    Math.min(180, Math.round(Number(raw?.protractorRotationDeg ?? 0)))
  );

  return {
    family: 'C',
    labKind: 'protractor',
    mode,
    angleDeg,
    givenAngleDeg,
    fixedTargetAngle,
    protractorPlaced: raw?.protractorPlaced !== undefined ? Boolean(raw.protractorPlaced) : mode === 'build_angle',
    protractorRotationDeg,
    unit: 'derajat',
    selectedAngleType,
    answerValue: typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue) ? raw.answerValue : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function setProtractorAngle(state: ProtractorLabState, nextDeg: number): ProtractorLabState {
  if (state.fixedTargetAngle) return state;
  const clamped = Math.max(5, Math.min(175, Math.round(nextDeg)));
  return {
    ...state,
    angleDeg: clamped,
  };
}
