import type {
  ConversionDomainKey,
  ConversionStairsLabState,
  FractionCompareLabState,
  FractionKitchenLabState,
  GroceryEstimateItem,
  RoundingEstimateLabState,
  ThreeFacesLabState,
  TimeDurationLabState,
} from '../types/virtualLab';
import { gcd } from './virtualLab';

// ============================================================================
// INDONESIAN NUMBER FORMATTING & PARSING
// Display uses comma decimal (2,5) and dot thousands (2.500).
// JSON payloads sent to server ALWAYS carry real JS/JSON numbers (2.5, 2500).
// ============================================================================

export function formatIdNumber(value: number | null | undefined, maxDecimals = 4): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  const rounded = Number(value.toFixed(maxDecimals));
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxDecimals,
  }).format(rounded);
}

/**
 * Parses Indonesian user input such as "2,5", "2.500", "2.500,5", "15000", "0.35"
 * into a genuine finite JavaScript number. Returns null if invalid.
 */
export function parseIdNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/^rp\s*/i, '').replace(/\s+/g, '');
  if (!cleaned) return null;

  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // Assume dot = thousands, comma = decimal (Indonesian standard: 2.500,5)
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // Dot strictly used as thousands separator (e.g. 2.500, 15.000, 2.000)
    normalized = cleaned.replace(/\./g, '');
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

/** Format minutes from midnight as Indonesian clock HH.MM (e.g. 08.20). */
export function formatIdClock(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(totalMinutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}.${String(mm).padStart(2, '0')}`;
}

export function roundFloatClean(value: number, precision = 6): number {
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

// ============================================================================
// 1. MTK BAB 2 — LAB TIMBANGAN PECAHAN (KELUARGA A)
// ============================================================================

export function parseFractionLabelValue(label: string): number {
  const [n, d] = label.split('/').map(Number);
  if (!Number.isFinite(n) || !Number.isFinite(d) || d <= 0) return 0;
  return n / d;
}

export function normalizeFractionCompareState(
  raw: Record<string, unknown> | null | undefined
): FractionCompareLabState {
  const rawMode = String(raw?.mode ?? 'compare');
  const mode: FractionCompareLabState['mode'] =
    rawMode === 'order' || rawMode === 'simplify' ? rawMode : 'compare';

  const partsA = Math.max(2, Math.min(18, Math.trunc(Number(raw?.partsA ?? 4))));
  const shadedA = Math.max(0, Math.min(partsA, Math.trunc(Number(raw?.shadedA ?? 3))));
  const partsB = Math.max(2, Math.min(18, Math.trunc(Number(raw?.partsB ?? 8))));
  const shadedB = Math.max(0, Math.min(partsB, Math.trunc(Number(raw?.shadedB ?? 5))));

  const rawSign = raw?.comparisonSign;
  const comparisonSign: FractionCompareLabState['comparisonSign'] =
    rawSign === '<' || rawSign === '>' || rawSign === '=' ? rawSign : null;

  const orderItems = Array.isArray(raw?.orderItems)
    ? raw.orderItems.map(String)
    : ['2/3', '1/2', '3/5'];
  const placedOrder = Array.isArray(raw?.placedOrder)
    ? raw.placedOrder.map(String)
    : [];

  const simplifyDen = Math.max(1, Math.min(36, Math.trunc(Number(raw?.simplifyDen ?? 18))));
  const simplifyNum = Math.max(0, Math.min(simplifyDen, Math.trunc(Number(raw?.simplifyNum ?? 12))));

  return {
    family: 'A',
    labKind: 'compare',
    mode,
    partsA,
    shadedA,
    partsB,
    shadedB,
    comparisonSign,
    orderItems,
    placedOrder,
    simplifyNum,
    simplifyDen,
    answerNum:
      raw?.answerNum === null || raw?.answerNum === undefined ? null : Math.trunc(Number(raw.answerNum)),
    answerDen:
      raw?.answerDen === null || raw?.answerDen === undefined ? null : Math.trunc(Number(raw.answerDen)),
  };
}

export function scaleCompareBar(
  parts: number,
  shaded: number,
  nextParts: number
): { parts: number; shaded: number } {
  const safeNext = Math.max(2, Math.min(18, Math.trunc(nextParts)));
  const scaled = (shaded * safeNext) / parts;
  const nextShaded = Math.max(0, Math.min(safeNext, Math.round(scaled)));
  return { parts: safeNext, shaded: nextShaded };
}

export function divideSimplifiedFraction(
  num: number,
  den: number,
  divisor: number
): { num: number; den: number } {
  if (divisor > 1 && num % divisor === 0 && den % divisor === 0) {
    return { num: num / divisor, den: den / divisor };
  }
  return { num, den };
}

export function isFractionSimplest(num: number, den: number): boolean {
  if (den <= 0 || num < 0) return false;
  return gcd(num, den) === 1;
}

// ============================================================================
// 2. MTK BAB 3 — LAB TIGA WAJAH (KELUARGA A/B)
// ============================================================================

export function normalizeThreeFacesState(
  raw: Record<string, unknown> | null | undefined
): ThreeFacesLabState {
  const rawMode = String(raw?.mode ?? 'basic');
  const mode: ThreeFacesLabState['mode'] =
    rawMode === 'fraction_to_percent' || rawMode === 'discount' ? rawMode : 'basic';

  let shadedIndices: number[] = [];
  if (Array.isArray(raw?.shadedIndices)) {
    const uniq = new Set<number>();
    for (const v of raw.shadedIndices) {
      const idx = Math.trunc(Number(v));
      if (Number.isFinite(idx) && idx >= 0 && idx < 100) uniq.add(idx);
    }
    shadedIndices = Array.from(uniq).sort((a, b) => a - b);
  } else {
    const count = Math.max(0, Math.min(100, Math.trunc(Number(raw?.shadedCells ?? 0))));
    shadedIndices = Array.from({ length: count }, (_, i) => i);
  }

  return {
    family: 'A/B',
    labKind: 'three_faces',
    mode,
    shadedCells: shadedIndices.length,
    shadedIndices,
    originalPrice:
      raw?.originalPrice !== undefined ? Number(raw.originalPrice) : 20000,
    discountPercent:
      raw?.discountPercent !== undefined ? Number(raw.discountPercent) : 25,
    decimalAnswer:
      typeof raw?.decimalAnswer === 'number' && Number.isFinite(raw.decimalAnswer)
        ? roundFloatClean(raw.decimalAnswer, 4)
        : null,
    percentAnswer:
      typeof raw?.percentAnswer === 'number' && Number.isFinite(raw.percentAnswer)
        ? roundFloatClean(raw.percentAnswer, 2)
        : null,
    priceAnswer:
      typeof raw?.priceAnswer === 'number' && Number.isFinite(raw.priceAnswer)
        ? Math.round(raw.priceAnswer)
        : null,
  };
}

export function setThreeFacesShadedCount(
  state: ThreeFacesLabState,
  count: number
): ThreeFacesLabState {
  const clamped = Math.max(0, Math.min(100, Math.trunc(count)));
  return {
    ...state,
    shadedCells: clamped,
    shadedIndices: Array.from({ length: clamped }, (_, i) => i),
  };
}

export function toggleThreeFacesCell(
  state: ThreeFacesLabState,
  cellIndex: number
): ThreeFacesLabState {
  if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex >= 100) return state;
  const set = new Set(state.shadedIndices);
  if (set.has(cellIndex)) set.delete(cellIndex);
  else set.add(cellIndex);
  const next = Array.from(set).sort((a, b) => a - b);
  return {
    ...state,
    shadedCells: next.length,
    shadedIndices: next,
  };
}

// ============================================================================
// 3. MTK BAB 5 — LAB DAPUR PECAHAN (KELUARGA A, SUPPORTS IMPROPER FRACTIONS!)
// ============================================================================

export function normalizeFractionKitchenState(
  raw: Record<string, unknown> | null | undefined
): FractionKitchenLabState {
  const rawMode = String(raw?.mode ?? 'add');
  const mode: FractionKitchenLabState['mode'] =
    rawMode === 'divide' || rawMode === 'multiply' ? rawMode : 'add';

  const denominator = Math.max(2, Math.min(12, Math.trunc(Number(raw?.denominator ?? 4))));
  const wholeCount = Math.max(1, Math.min(3, Math.trunc(Number(raw?.wholeCount ?? (mode === 'multiply' ? 2 : 1)))));
  const maxSlices = denominator * wholeCount;
  const shadedCount = Math.max(0, Math.min(maxSlices, Math.trunc(Number(raw?.shadedCount ?? 0))));

  const plateCounts = Array.isArray(raw?.plateCounts)
    ? raw.plateCounts.map((v) => Math.max(0, Math.trunc(Number(v) || 0)))
    : mode === 'divide'
      ? [0, 0, 0]
      : [];

  return {
    family: 'A',
    labKind: 'kitchen',
    mode,
    denominator,
    wholeCount,
    shadedCount,
    pouredCombined: Boolean(raw?.pouredCombined),
    plateCounts,
    answerNum:
      typeof raw?.answerNum === 'number' && Number.isFinite(raw.answerNum)
        ? Math.trunc(raw.answerNum)
        : null,
    answerDen:
      typeof raw?.answerDen === 'number' && Number.isFinite(raw.answerDen)
        ? Math.trunc(raw.answerDen)
        : null,
  };
}

export function formatMixedNumber(num: number, den: number): string {
  if (den <= 0) return '0';
  const whole = Math.floor(num / den);
  const rem = num % den;
  if (whole === 0) return `${rem}/${den}`;
  if (rem === 0) return String(whole);
  return `${whole} ${rem}/${den}`;
}

// ============================================================================
// 4-6. MTK BAB 10, 12, 14 — REUSABLE CONVERSION STAIRS (KELUARGA B)
// ============================================================================

export interface ConversionLadderConfig {
  domain: ConversionDomainKey;
  title: string;
  units: string[]; // ordered largest -> smallest (each step x10)
  stepFactor: number;
  unitLabels?: Record<string, string>;
}

export const CONVERSION_LADDER_CONFIGS: Record<ConversionDomainKey, ConversionLadderConfig> = {
  length: {
    domain: 'length',
    title: 'Tangga Satuan Panjang',
    units: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
    stepFactor: 10,
  },
  volume: {
    domain: 'volume',
    title: 'Tangga Satuan Volume (Liter)',
    units: ['kl', 'hl', 'dal', 'l', 'dl', 'cl', 'ml'],
    stepFactor: 10,
    unitLabels: { l: 'liter' },
  },
  mass: {
    domain: 'mass',
    title: 'Tangga Satuan Berat',
    units: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
    stepFactor: 10,
    unitLabels: { hg: 'hg (ons)' },
  },
};

export const MASS_SPECIAL_CARDS = [
  { key: 'ton', label: '1 ton', equivalentKg: 1000, note: '1 ton = 1.000 kg' },
  { key: 'kuintal', label: '1 kuintal', equivalentKg: 100, note: '1 kuintal = 100 kg' },
  { key: 'ons', label: '1 ons', equivalentKg: 0.1, note: '1 ons = 1 hg = 100 g' },
  { key: 'pon', label: '1 pon', equivalentKg: 0.5, note: '1 pon = 0,5 kg = 500 g' },
] as const;

export function convertLadderValue(
  domain: ConversionDomainKey,
  value: number,
  fromUnit: string,
  toUnit: string
): number {
  const cfg = CONVERSION_LADDER_CONFIGS[domain];
  const fromIdx = cfg.units.indexOf(fromUnit);
  const toIdx = cfg.units.indexOf(toUnit);
  if (fromIdx < 0 || toIdx < 0) return value;
  const diff = toIdx - fromIdx;
  return roundFloatClean(value * cfg.stepFactor ** diff, 6);
}

export function stepConversionLadder(
  state: ConversionStairsLabState,
  direction: 'down' | 'up'
): ConversionStairsLabState {
  const cfg = CONVERSION_LADDER_CONFIGS[state.domain];
  const idx = cfg.units.indexOf(state.currentUnit);
  if (idx < 0) return state;
  const nextIdx = direction === 'down' ? idx + 1 : idx - 1;
  if (nextIdx < 0 || nextIdx >= cfg.units.length) return state;
  const nextUnit = cfg.units[nextIdx];
  const nextValue =
    direction === 'down'
      ? roundFloatClean(state.currentValue * cfg.stepFactor, 6)
      : roundFloatClean(state.currentValue / cfg.stepFactor, 6);

  return {
    ...state,
    currentUnit: nextUnit,
    currentValue: nextValue,
  };
}

export function normalizeConversionStairsState(
  raw: Record<string, unknown> | null | undefined,
  fallbackDomain: ConversionDomainKey = 'length'
): ConversionStairsLabState {
  const rawDomain = String(raw?.domain ?? fallbackDomain);
  const domain: ConversionDomainKey =
    rawDomain === 'volume' || rawDomain === 'mass' ? rawDomain : 'length';
  const cfg = CONVERSION_LADDER_CONFIGS[domain];

  const rawMode = String(raw?.mode ?? 'single');
  const mode: ConversionStairsLabState['mode'] =
    rawMode === 'bridge' || rawMode === 'combine' || rawMode === 'divide_count'
      ? rawMode
      : 'single';

  const baseValue = Number.isFinite(Number(raw?.baseValue)) ? Number(raw?.baseValue) : 1;
  const currentValue = Number.isFinite(Number(raw?.currentValue)) ? Number(raw?.currentValue) : baseValue;
  const currentUnit =
    typeof raw?.currentUnit === 'string' && cfg.units.includes(raw.currentUnit)
      ? raw.currentUnit
      : cfg.units[0];

  return {
    family: 'B',
    labKind: 'stairs',
    domain,
    mode,
    baseValue,
    currentUnit,
    currentValue,
    bridgeActive: Boolean(raw?.bridgeActive),
    bridgeTargetUnit:
      typeof raw?.bridgeTargetUnit === 'string' ? raw.bridgeTargetUnit : null,
    specialCardActive:
      typeof raw?.specialCardActive === 'string' ? raw.specialCardActive : null,
    secondaryLabel:
      typeof raw?.secondaryLabel === 'string' ? raw.secondaryLabel : null,
    secondaryValue:
      typeof raw?.secondaryValue === 'number' && Number.isFinite(raw.secondaryValue)
        ? raw.secondaryValue
        : null,
    secondaryUnit:
      typeof raw?.secondaryUnit === 'string' ? raw.secondaryUnit : null,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? roundFloatClean(raw.answerValue, 6)
        : null,
    answerUnit:
      typeof raw?.answerUnit === 'string' ? raw.answerUnit : currentUnit,
  };
}

// ============================================================================
// 7. MTK BAB 16 — LAB TANGGA WAKTU & DURASI (KELUARGA B)
// ============================================================================

export const TIME_STAIRS_STEPS: ReadonlyArray<{
  from: TimeDurationLabState['currentUnit'];
  to: TimeDurationLabState['currentUnit'];
  factor: number;
  label: string;
}> = [
  { from: 'tahun', to: 'bulan', factor: 12, label: '1 tahun = 12 bulan' },
  { from: 'pekan', to: 'hari', factor: 7, label: '1 pekan = 7 hari' },
  { from: 'hari', to: 'jam', factor: 24, label: '1 hari = 24 jam' },
  { from: 'jam', to: 'menit', factor: 60, label: '1 jam = 60 menit' },
  { from: 'menit', to: 'detik', factor: 60, label: '1 menit = 60 detik' },
];

export function normalizeTimeDurationState(
  raw: Record<string, unknown> | null | undefined
): TimeDurationLabState {
  const rawMode = String(raw?.mode ?? 'convert_hm');
  const mode: TimeDurationLabState['mode'] =
    rawMode === 'duration' || rawMode === 'convert_week' ? rawMode : 'convert_hm';

  const validUnits: TimeDurationLabState['currentUnit'][] = [
    'tahun',
    'bulan',
    'pekan',
    'hari',
    'jam',
    'menit',
    'detik',
  ];
  const rawUnit = String(raw?.currentUnit ?? 'jam');
  const currentUnit = validUnits.includes(rawUnit as TimeDurationLabState['currentUnit'])
    ? (rawUnit as TimeDurationLabState['currentUnit'])
    : 'jam';

  return {
    family: 'B',
    labKind: 'time',
    mode,
    startMinutes: Math.max(0, Math.min(1439, Math.round(Number(raw?.startMinutes ?? 500)))),
    endMinutes: Math.max(0, Math.min(1439, Math.round(Number(raw?.endMinutes ?? 545)))),
    currentUnit,
    currentValue: Number.isFinite(Number(raw?.currentValue)) ? Number(raw?.currentValue) : 0,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? roundFloatClean(raw.answerValue, 4)
        : null,
    answerUnit: typeof raw?.answerUnit === 'string' ? raw.answerUnit : 'menit',
  };
}

// ============================================================================
// 8. MTK BAB 21 — LAB KIRA-KIRA (KELUARGA B/C)
// ============================================================================

export function roundToNearestPlace(value: number, place: 1 | 10 | 100): number {
  return Math.round(value / place) * place;
}

export function normalizeRoundingEstimateState(
  raw: Record<string, unknown> | null | undefined
): RoundingEstimateLabState {
  const rawMode = String(raw?.mode ?? 'round_number');
  const mode: RoundingEstimateLabState['mode'] =
    rawMode === 'scale_estimate' || rawMode === 'grocery_estimate'
      ? rawMode
      : 'round_number';

  const rawPlace = Number(raw?.place ?? 10);
  const place: 1 | 10 | 100 = rawPlace === 1 ? 1 : rawPlace === 100 ? 100 : 10;
  const rawValue = Number.isFinite(Number(raw?.rawValue)) ? Number(raw?.rawValue) : 47;
  const selectedPosition = Number.isFinite(Number(raw?.selectedPosition))
    ? Number(raw?.selectedPosition)
    : rawValue;

  const items: GroceryEstimateItem[] = Array.isArray(raw?.items)
    ? raw.items.map((item) => {
        const rec = item as { name?: unknown; price?: unknown };
        return { name: String(rec?.name ?? ''), price: Number(rec?.price ?? 0) };
      })
    : [];

  const roundedItems = Array.isArray(raw?.roundedItems)
    ? raw.roundedItems.map((v) => Math.round(Number(v) || 0))
    : items.map((item) => roundToNearestPlace(item.price, 100));

  return {
    family: 'B/C',
    labKind: 'rounding',
    mode,
    rawValue,
    place,
    selectedPosition,
    scaleWeightKg:
      typeof raw?.scaleWeightKg === 'number' && Number.isFinite(raw.scaleWeightKg)
        ? raw.scaleWeightKg
        : undefined,
    items,
    roundedItems,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? roundFloatClean(raw.answerValue, 4)
        : null,
  };
}
