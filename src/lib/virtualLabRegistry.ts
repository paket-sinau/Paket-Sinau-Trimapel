import { createElement, type ComponentType } from 'react';
import type { LabFamilyCode, LabSubjectKey } from '../types/virtualLab';
import {
  getMatterPhaseLabel,
  normalizeFractionState,
  normalizePhaseChangeState,
} from '../utils/virtualLab';
import {
  formatIdClock,
  formatIdNumber,
  formatMixedNumber,
  normalizeConversionStairsState,
  normalizeFractionCompareState,
  normalizeFractionKitchenState,
  normalizeRoundingEstimateState,
  normalizeThreeFacesState,
  normalizeTimeDurationState,
} from '../utils/virtualLabWave1';
import {
  formatClockIndonesian12,
  formatClockIndonesian24,
  getAngleTypeLabel,
  normalizeBalanceState,
  normalizeClockState,
  normalizeCylinderState,
  normalizeProtractorState,
  normalizeRulerState,
  sumBalanceWeights,
} from '../utils/virtualLabWave2';
import {
  DEFAULT_POLYGON_SORT_CARDS,
  DEFAULT_TARGET_CUBE_HEIGHTS,
  analyzePolygon,
  computeBoxFilledCubes,
  computeRectMetrics,
  normalizeBoxVolumeState,
  normalizeGridAreaState,
  normalizePolygonDragState,
  normalizeUnitCubeState,
  sumCubeHeights,
} from '../utils/virtualLabWave3';
import {
  DEFAULT_FRUIT_LABELS,
  DEFAULT_FRUIT_VALUES,
  DEFAULT_SPORTS_LABELS,
  computeChartStats,
  computeFrogLanding,
  formatBusDepartureTime,
  normalizeBlinkingLightsState,
  normalizeJkwRaceState,
  normalizeLivingChartState,
  normalizeNumberLineState,
  normalizeReadChartState,
} from '../utils/virtualLabWave4';
import { FractionLabSim, type VirtualLabSimProps } from '../components/labs/FractionLabSim';
import { PhaseChangeLabSim } from '../components/labs/PhaseChangeLabSim';
import { FractionCompareLabSim } from '../components/labs/FractionCompareLabSim';
import { ThreeFacesGridLabSim } from '../components/labs/ThreeFacesGridLabSim';
import { FractionKitchenLabSim } from '../components/labs/FractionKitchenLabSim';
import { ConversionStairsSim } from '../components/labs/ConversionStairsSim';
import { TimeDurationLabSim } from '../components/labs/TimeDurationLabSim';
import { RoundingEstimateLabSim } from '../components/labs/RoundingEstimateLabSim';
import { RulerLabSim } from '../components/labs/RulerLabSim';
import { GraduatedCylinderLabSim } from '../components/labs/GraduatedCylinderLabSim';
import { BalanceScaleLabSim } from '../components/labs/BalanceScaleLabSim';
import { AnalogClockLabSim } from '../components/labs/AnalogClockLabSim';
import { ProtractorAngleLabSim } from '../components/labs/ProtractorAngleLabSim';
import { PolygonDragLabSim } from '../components/labs/PolygonDragLabSim';
import { UnitCubeLabSim } from '../components/labs/UnitCubeLabSim';
import { GridAreaLabSim } from '../components/labs/GridAreaLabSim';
import { BoxVolumeLabSim } from '../components/labs/BoxVolumeLabSim';
import { NumberLineJumpLabSim } from '../components/labs/NumberLineJumpLabSim';
import { BlinkingLightsLabSim } from '../components/labs/BlinkingLightsLabSim';
import { JkwRaceLabSim } from '../components/labs/JkwRaceLabSim';
import { LivingChartLabSim } from '../components/labs/LivingChartLabSim';
import { ReadChartLabSim } from '../components/labs/ReadChartLabSim';
import {
  normalizeCleanEnergyState,
  normalizeEcoCareState,
  normalizeEnergyChainState,
  normalizeFiveSensesState,
  normalizeFoodChainState,
  normalizeLightSoundState,
  normalizePushPullState,
} from '../utils/virtualLabWave5';
import { PushPullLabSim } from '../components/labs/PushPullLabSim';
import { EnergyChainLabSim } from '../components/labs/EnergyChainLabSim';
import { LightSoundLabSim } from '../components/labs/LightSoundLabSim';
import { FoodChainLabSim } from '../components/labs/FoodChainLabSim';
import { FiveSensesLabSim } from '../components/labs/FiveSensesLabSim';
import { EcoCareLabSim } from '../components/labs/EcoCareLabSim';
import { CleanEnergyLabSim } from '../components/labs/CleanEnergyLabSim';
import {
  getEclipseStatus,
  normalizeHumanBodyState,
  normalizeLifeCycleState,
  normalizeOrbitState,
} from '../utils/virtualLabWave6';
import { LifeCycleLabSim } from '../components/labs/LifeCycleLabSim';
import { HumanBodyLabSim } from '../components/labs/HumanBodyLabSim';
import { OrbitLabSim } from '../components/labs/OrbitLabSim';

// Thin domain-configured wrappers sharing ONE ConversionStairsSim component across Bab 10, 12, 14
function LengthStairsSim(props: VirtualLabSimProps) {
  return createElement(ConversionStairsSim, { ...props, domain: 'length' });
}
function VolumeStairsSim(props: VirtualLabSimProps) {
  return createElement(ConversionStairsSim, { ...props, domain: 'volume' });
}
function MassStairsSim(props: VirtualLabSimProps) {
  return createElement(ConversionStairsSim, { ...props, domain: 'mass' });
}

export interface VirtualLabModuleDefinition {
  simKey: string;
  subject: LabSubjectKey;
  chapterOrderIndex: number;
  title: string;
  shortGoal: string;
  families: LabFamilyCode[];
  defaultInitialState: Record<string, unknown>;
  Component: ComponentType<VirtualLabSimProps>;
  serializeStateForSubmit: (state: Record<string, unknown>) => Record<string, unknown>;
  describeState: (state: Record<string, unknown>) => string;
}

/**
 * Complete registry of Virtual Lab modules
 * (Wave 0: 2 + Wave 1: 8 + Wave 2: 5 + Wave 3: 4 + Wave 4: 5 + Wave 5: 7 + Wave 6: 3 = 34 total).
 * Covers all 23 Matematika + all 11 published IPAS chapters.
 */
export const VIRTUAL_LAB_MODULES: ReadonlyArray<VirtualLabModuleDefinition> = [
  // === GELOMBANG 0 (2 lab) ===
  {
    simKey: 'mtk_bab1_pecahan_senilai',
    subject: 'matematika',
    chapterOrderIndex: 1,
    title: 'Lab Pecahan Senilai',
    shortGoal: 'Potong, arsir, dan gabungkan batang untuk memahami pecahan yang nilainya sama.',
    families: ['A'],
    defaultInitialState: { family: 'A', parts: 2, shadedCount: 0, shadedIndices: [], combinedMode: false, hasCut: false },
    Component: FractionLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeFractionState(state);
      return {
        family: 'A',
        parts: clean.parts,
        shadedCount: clean.shadedCount,
        shadedIndices: clean.shadedIndices,
        combinedMode: clean.combinedMode,
        hasCut: clean.hasCut,
      };
    },
    describeState: (state) => {
      const clean = normalizeFractionState(state);
      return `${clean.shadedCount} dari ${clean.parts} bagian terarsir${clean.combinedMode ? ' (digabungkan)' : ''}`;
    },
  },
  {
    simKey: 'ipas_bab4_perubahan_wujud',
    subject: 'ipas',
    chapterOrderIndex: 4,
    title: 'Lab Perubahan Wujud Zat',
    shortGoal: 'Ubah suhu dan amati es, air, uap, serta kapur barus berubah wujud.',
    families: ['B', 'E'],
    defaultInitialState: {
      family: 'B/E',
      temperatureC: -5,
      phase: 'padat',
      eventCard: 'es_air',
      heatedOrCooled: false,
      condensationObserved: false,
      sublimationDays: 0,
      selectedChoiceKey: null,
    },
    Component: PhaseChangeLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizePhaseChangeState(state);
      return {
        family: 'B/E',
        temperatureC: clean.temperatureC,
        phase: clean.phase,
        eventCard: clean.eventCard,
        heatedOrCooled: clean.heatedOrCooled,
        condensationObserved: clean.condensationObserved,
        sublimationDays: clean.sublimationDays,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizePhaseChangeState(state);
      if (clean.eventCard === 'kapur_barus') return `Kartu Kapur Barus · hari ke-${clean.sublimationDays}`;
      return `${clean.temperatureC} °C · ${getMatterPhaseLabel(clean.phase)}`;
    },
  },

  // === GELOMBANG 1 (8 lab Matematika) ===
  {
    simKey: 'mtk_bab2_timbangan_pecahan',
    subject: 'matematika',
    chapterOrderIndex: 2,
    title: 'Lab Timbangan Pecahan',
    shortGoal: 'Bandingkan dua batang pecahan, urutkan di garis bilangan, dan sederhanakan pecahan.',
    families: ['A'],
    defaultInitialState: {
      family: 'A',
      labKind: 'compare',
      mode: 'compare',
      partsA: 4,
      shadedA: 3,
      partsB: 8,
      shadedB: 5,
      comparisonSign: null,
      orderItems: ['2/3', '1/2', '3/5'],
      placedOrder: [],
      simplifyNum: 12,
      simplifyDen: 18,
      answerNum: null,
      answerDen: null,
    },
    Component: FractionCompareLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeFractionCompareState(state);
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeFractionCompareState(state);
      if (clean.mode === 'order') return `Urutan: ${clean.placedOrder.length ? clean.placedOrder.join(' < ') : 'belum ditaruh'}`;
      if (clean.mode === 'simplify') return `Pecahan: ${clean.simplifyNum}/${clean.simplifyDen}`;
      return `${clean.shadedA}/${clean.partsA} ${clean.comparisonSign ?? '?'} ${clean.shadedB}/${clean.partsB}`;
    },
  },
  {
    simKey: 'mtk_bab3_tiga_wajah',
    subject: 'matematika',
    chapterOrderIndex: 3,
    title: 'Lab Tiga Wajah',
    shortGoal: 'Arsir petak 10×10 untuk melihat pecahan, desimal, dan persen berubah bersamaan.',
    families: ['A', 'B'],
    defaultInitialState: {
      family: 'A/B',
      labKind: 'three_faces',
      mode: 'basic',
      shadedCells: 0,
      shadedIndices: [],
      originalPrice: 20000,
      discountPercent: 25,
      decimalAnswer: null,
      percentAnswer: null,
      priceAnswer: null,
    },
    Component: ThreeFacesGridLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeThreeFacesState(state);
      return {
        family: 'A/B',
        labKind: 'three_faces',
        mode: clean.mode,
        shadedCells: clean.shadedCells,
        decimalAnswer: clean.decimalAnswer,
        percentAnswer: clean.percentAnswer,
        priceAnswer: clean.priceAnswer,
      };
    },
    describeState: (state) => {
      const clean = normalizeThreeFacesState(state);
      return `${clean.shadedCells}/100 · ${formatIdNumber(clean.shadedCells / 100, 2)} · ${clean.shadedCells}%`;
    },
  },
  {
    simKey: 'mtk_bab5_dapur_pecahan',
    subject: 'matematika',
    chapterOrderIndex: 5,
    title: 'Lab Dapur Pecahan',
    shortGoal: 'Gabungkan gelas takar, bagi pizza rata ke piring, dan tunjukkan pecahan lebih dari 1 utuh.',
    families: ['A'],
    defaultInitialState: {
      family: 'A',
      labKind: 'kitchen',
      mode: 'add',
      denominator: 4,
      wholeCount: 1,
      shadedCount: 0,
      pouredCombined: false,
      plateCounts: [],
      answerNum: null,
      answerDen: null,
    },
    Component: FractionKitchenLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeFractionKitchenState(state);
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeFractionKitchenState(state);
      if (clean.mode === 'divide') return `Piring: ${clean.plateCounts.join(' - ')}`;
      if (clean.mode === 'multiply') {
        return clean.shadedCount > clean.denominator
          ? `${clean.shadedCount}/${clean.denominator} (${formatMixedNumber(clean.shadedCount, clean.denominator)})`
          : `${clean.shadedCount}/${clean.denominator}`;
      }
      return clean.pouredCombined ? 'Gelas digabung: 3/4' : 'Belum dituang gabung';
    },
  },
  {
    simKey: 'mtk_bab10_tangga_panjang',
    subject: 'matematika',
    chapterOrderIndex: 10,
    title: 'Lab Tangga Panjang',
    shortGoal: 'Naik-turun tangga km sampai mm untuk melihat koma bergeser ×10 atau ÷10.',
    families: ['B'],
    defaultInitialState: {
      family: 'B',
      labKind: 'stairs',
      domain: 'length',
      mode: 'single',
      baseValue: 2.5,
      currentUnit: 'km',
      currentValue: 2.5,
      bridgeActive: false,
      bridgeTargetUnit: null,
      specialCardActive: null,
      answerValue: null,
      answerUnit: 'm',
    },
    Component: LengthStairsSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeConversionStairsState(state, 'length');
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeConversionStairsState(state, 'length');
      return `${formatIdNumber(clean.currentValue, 4)} ${clean.currentUnit}`;
    },
  },
  {
    simKey: 'mtk_bab12_tangga_liter',
    subject: 'matematika',
    chapterOrderIndex: 12,
    title: 'Lab Tangga Liter',
    shortGoal: 'Ubah satuan isi kl sampai ml serta gunakan jembatan 1 liter = 1 dm³ dan 1 ml = 1 cm³.',
    families: ['B'],
    defaultInitialState: {
      family: 'B',
      labKind: 'stairs',
      domain: 'volume',
      mode: 'single',
      baseValue: 3,
      currentUnit: 'l',
      currentValue: 3,
      bridgeActive: false,
      bridgeTargetUnit: null,
      specialCardActive: null,
      answerValue: null,
      answerUnit: 'ml',
    },
    Component: VolumeStairsSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeConversionStairsState(state, 'volume');
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeConversionStairsState(state, 'volume');
      const unit = clean.bridgeActive && clean.bridgeTargetUnit ? clean.bridgeTargetUnit : clean.currentUnit;
      return `${formatIdNumber(clean.currentValue, 4)} ${unit}`;
    },
  },
  {
    simKey: 'mtk_bab14_tangga_berat',
    subject: 'matematika',
    chapterOrderIndex: 14,
    title: 'Lab Tangga Berat',
    shortGoal: 'Naik-turun tangga kg sampai mg serta tukar kartu ton, kuintal, ons, dan pon.',
    families: ['B'],
    defaultInitialState: {
      family: 'B',
      labKind: 'stairs',
      domain: 'mass',
      mode: 'single',
      baseValue: 2,
      currentUnit: 'kg',
      currentValue: 2,
      bridgeActive: false,
      bridgeTargetUnit: null,
      specialCardActive: null,
      answerValue: null,
      answerUnit: 'ons',
    },
    Component: MassStairsSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeConversionStairsState(state, 'mass');
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeConversionStairsState(state, 'mass');
      return `${formatIdNumber(clean.currentValue, 4)} ${clean.currentUnit}${clean.specialCardActive ? ` (${clean.specialCardActive})` : ''}`;
    },
  },
  {
    simKey: 'mtk_bab16_tangga_waktu',
    subject: 'matematika',
    chapterOrderIndex: 16,
    title: 'Lab Tangga Waktu & Durasi',
    shortGoal: 'Ubah satuan waktu (×60, ×24, ×7) dan hitung lama kegiatan dengan format jam Indonesia.',
    families: ['B'],
    defaultInitialState: {
      family: 'B',
      labKind: 'time',
      mode: 'convert_hm',
      startMinutes: 500,
      endMinutes: 545,
      currentUnit: 'menit',
      currentValue: 0,
      answerValue: null,
      answerUnit: 'menit',
    },
    Component: TimeDurationLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeTimeDurationState(state);
      return { ...clean };
    },
    describeState: (state) => {
      const clean = normalizeTimeDurationState(state);
      if (clean.mode === 'duration') {
        return `${formatIdClock(clean.startMinutes)}–${formatIdClock(clean.endMinutes)} (${Math.max(0, clean.endMinutes - clean.startMinutes)} menit)`;
      }
      return `${clean.currentValue} ${clean.currentUnit}`;
    },
  },
  {
    simKey: 'mtk_bab21_kira_kira',
    subject: 'matematika',
    chapterOrderIndex: 21,
    title: 'Lab Kira-Kira',
    shortGoal: 'Bulatkan angka di garis bilangan, baca jarum timbangan, dan taksir total belanja.',
    families: ['B', 'C'],
    defaultInitialState: {
      family: 'B/C',
      labKind: 'rounding',
      mode: 'round_number',
      rawValue: 47,
      place: 10,
      selectedPosition: 47,
      answerValue: null,
    },
    Component: RoundingEstimateLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeRoundingEstimateState(state);
      return {
        family: 'B/C',
        labKind: 'rounding',
        mode: clean.mode,
        rawValue: clean.rawValue,
        place: clean.place,
        selectedPosition: clean.selectedPosition,
        scaleWeightKg: clean.scaleWeightKg,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeRoundingEstimateState(state);
      if (clean.mode === 'grocery_estimate') {
        return clean.answerValue !== null ? `Taksiran Rp${formatIdNumber(clean.answerValue)}` : 'Belum menaksir';
      }
      if (clean.mode === 'scale_estimate') {
        return clean.answerValue !== null ? `Taksiran ${formatIdNumber(clean.answerValue, 1)} kg` : 'Amati jarum timbangan';
      }
      return `Posisi ${formatIdNumber(clean.selectedPosition, 1)}`;
    },
  },

  // === GELOMBANG 2 (5 lab Matematika keluarga C — Alat Ukur Interaktif) ===
  {
    simKey: 'mtk_bab9_lab_penggaris',
    subject: 'matematika',
    chapterOrderIndex: 9,
    title: 'Lab Penggaris',
    shortGoal: 'Geser benda di penggaris, baca kedua ujung skala, dan pilih alat ukur panjang yang tepat.',
    families: ['C'],
    defaultInitialState: {
      family: 'C',
      labKind: 'ruler',
      mode: 'measure',
      objectLabel: 'Pensil',
      objectStartCm: 0,
      objectLengthCm: 12,
      objectEndCm: 12,
      maxScale: 20,
      unit: 'cm',
      selectedToolKey: null,
      answerValue: null,
    },
    Component: RulerLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeRulerState(state);
      return {
        family: 'C',
        labKind: 'ruler',
        mode: clean.mode,
        objectStartCm: clean.objectStartCm,
        objectEndCm: clean.objectEndCm,
        maxScale: clean.maxScale,
        unit: clean.unit,
        selectedToolKey: clean.selectedToolKey,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeRulerState(state);
      return `${formatIdNumber(clean.objectStartCm, 1)}–${formatIdNumber(clean.objectEndCm, 1)} ${clean.unit}`;
    },
  },
  {
    simKey: 'mtk_bab11_lab_gelas_ukur',
    subject: 'matematika',
    chapterOrderIndex: 11,
    title: 'Lab Gelas Ukur',
    shortGoal: 'Tuang cairan, baca permukaan meniskus sejajar mata, dan buktikan isi dua wadah.',
    families: ['C'],
    defaultInitialState: {
      family: 'C',
      labKind: 'cylinder',
      mode: 'pour',
      maxVolumeMl: 500,
      volumeMl: 0,
      unit: 'ml',
      readOnlyLiquid: false,
      containerAMl: 400,
      containerBMl: 650,
      pouredA: false,
      pouredB: false,
      activeContainer: null,
      selectedChoiceKey: null,
      answerValue: null,
    },
    Component: GraduatedCylinderLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeCylinderState(state);
      return {
        family: 'C',
        labKind: 'cylinder',
        mode: clean.mode,
        maxVolumeMl: clean.maxVolumeMl,
        volumeMl: clean.volumeMl,
        unit: clean.unit,
        pouredA: clean.pouredA,
        pouredB: clean.pouredB,
        selectedChoiceKey: clean.selectedChoiceKey,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeCylinderState(state);
      if (clean.mode === 'compare_containers') {
        return `Bukti: A ${clean.pouredA ? '✓' : '—'} · B ${clean.pouredB ? '✓' : '—'}`;
      }
      return `${formatIdNumber(clean.volumeMl, 0)} ml`;
    },
  },
  {
    simKey: 'mtk_bab13_lab_neraca',
    subject: 'matematika',
    chapterOrderIndex: 13,
    title: 'Lab Neraca',
    shortGoal: 'Seimbangkan neraca dua lengan dengan anak timbangan dan pilih alat ukur berat yang tepat.',
    families: ['C'],
    defaultInitialState: {
      family: 'C',
      labKind: 'balance',
      mode: 'balance',
      objectLabel: 'Benda Misteri',
      objectMassG: 350,
      leftExtraG: 0,
      rightWeights: [],
      unit: 'g',
      selectedChoiceKey: null,
      answerValue: null,
    },
    Component: BalanceScaleLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeBalanceState(state);
      return {
        family: 'C',
        labKind: 'balance',
        mode: clean.mode,
        objectMassG: clean.objectMassG,
        leftExtraG: clean.leftExtraG,
        rightWeights: clean.rightWeights,
        unit: clean.unit,
        selectedChoiceKey: clean.selectedChoiceKey,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeBalanceState(state);
      if (clean.mode === 'choose_tool') return clean.selectedChoiceKey ?? 'Belum pilih alat';
      return `${formatIdNumber(sumBalanceWeights(clean.rightWeights), 0)} g di kanan`;
    },
  },
  {
    simKey: 'mtk_bab15_lab_jam_jarum',
    subject: 'matematika',
    chapterOrderIndex: 15,
    title: 'Lab Jam Jarum',
    shortGoal: 'Seret jarum jam dan menit yang bergerak proporsional serta baca format 24 jam Indonesia.',
    families: ['C'],
    defaultInitialState: {
      family: 'C',
      labKind: 'clock',
      mode: 'set_time',
      startTotalMinutes: 360,
      totalMinutes: 360,
      isAfternoon: false,
      fixedTime: false,
      minuteDelta: 0,
      unit: 'menit',
      timeAnswer24: '',
      selectedChoiceKey: null,
    },
    Component: AnalogClockLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeClockState(state);
      return {
        family: 'C',
        labKind: 'clock',
        mode: clean.mode,
        startTotalMinutes: clean.startTotalMinutes,
        totalMinutes: clean.totalMinutes,
        minuteDelta: clean.minuteDelta,
        unit: clean.unit,
        timeAnswer24: clean.timeAnswer24.trim(),
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeClockState(state);
      if (clean.mode === 'read_24h') return formatClockIndonesian12(clean.totalMinutes);
      return formatClockIndonesian24(clean.totalMinutes);
    },
  },
  {
    simKey: 'mtk_bab20_lab_busur_derajat',
    subject: 'matematika',
    chapterOrderIndex: 20,
    title: 'Lab Busur Derajat',
    shortGoal: 'Buka lengan sudut, pasang busur derajat maya, dan kenali jenis sudut lancip/siku-siku/tumpul.',
    families: ['C'],
    defaultInitialState: {
      family: 'C',
      labKind: 'protractor',
      mode: 'build_angle',
      angleDeg: 40,
      givenAngleDeg: 40,
      fixedTargetAngle: false,
      protractorPlaced: true,
      protractorRotationDeg: 0,
      unit: 'derajat',
      selectedAngleType: null,
      answerValue: null,
    },
    Component: ProtractorAngleLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeProtractorState(state);
      return {
        family: 'C',
        labKind: 'protractor',
        mode: clean.mode,
        angleDeg: clean.angleDeg,
        protractorPlaced: clean.protractorPlaced,
        unit: clean.unit,
        selectedAngleType: clean.selectedAngleType,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeProtractorState(state);
      if (clean.fixedTargetAngle) {
        return clean.protractorPlaced ? 'Busur terpasang' : 'Pasang busur';
      }
      return `${clean.angleDeg}° · ${getAngleTypeLabel(clean.selectedAngleType)}`;
    },
  },

  // === GELOMBANG 3 (4 lab Matematika keluarga D — Bangun Manipulatif) ===
  {
    simKey: 'mtk_bab7_lab_seret_titik',
    subject: 'matematika',
    chapterOrderIndex: 7,
    title: 'Lab Seret Titik Bangun',
    shortGoal: 'Seret titik sudut bangun di papan petak, kenali sifat sisi sejajar, dan sortir segi banyak.',
    families: ['D'],
    defaultInitialState: {
      family: 'D',
      labKind: 'polygon_drag',
      mode: 'make_trapezoid',
      gridCols: 8,
      gridRows: 6,
      vertices: [
        { x: 1, y: 1 },
        { x: 5, y: 1 },
        { x: 5, y: 4 },
        { x: 1, y: 4 },
      ],
      markedEqualEdges: [],
      sortCards: [...DEFAULT_POLYGON_SORT_CARDS],
      sortAssignments: {},
      selectedChoiceKey: null,
    },
    Component: PolygonDragLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizePolygonDragState(state);
      return {
        family: 'D',
        labKind: 'polygon_drag',
        mode: clean.mode,
        vertices: clean.vertices,
        markedEqualEdges: clean.markedEqualEdges,
        sortAssignments: clean.sortAssignments,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizePolygonDragState(state);
      if (clean.mode === 'sort_polygons') {
        const done = Object.values(clean.sortAssignments).filter(Boolean).length;
        return `${done}/${clean.sortCards.length} kartu tersortir`;
      }
      return analyzePolygon(clean.vertices).shapeName;
    },
  },
  {
    simKey: 'mtk_bab8_lab_kubus_satuan',
    subject: 'matematika',
    chapterOrderIndex: 8,
    title: 'Lab Kubus Satuan',
    shortGoal: 'Susun kubus isometrik, putar sudut pandang depan/samping/atas, dan lipat jaring-jaring kubus.',
    families: ['D'],
    defaultInitialState: {
      family: 'D',
      labKind: 'unit_cube',
      mode: 'match_target',
      rows: 2,
      cols: 3,
      maxHeight: 3,
      gridHeights: [
        [0, 0, 0],
        [0, 0, 0],
      ],
      targetHeights: DEFAULT_TARGET_CUBE_HEIGHTS.map((r) => [...r]),
      viewMode: 'iso',
      netFolded: false,
      netFoldedOnce: false,
      netTargetFace: 'B',
      unit: 'kubus satuan',
      selectedChoiceKey: null,
    },
    Component: UnitCubeLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeUnitCubeState(state);
      return {
        family: 'D',
        labKind: 'unit_cube',
        mode: clean.mode,
        gridHeights: clean.gridHeights,
        netFoldedOnce: clean.netFoldedOnce,
        unit: clean.unit,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeUnitCubeState(state);
      if (clean.mode === 'cube_net') {
        return clean.netFolded ? 'Jaring terlipat' : 'Jaring terbuka';
      }
      return `${sumCubeHeights(clean.gridHeights)} kubus satuan`;
    },
  },
  {
    simKey: 'mtk_bab18_lab_petak_satuan',
    subject: 'matematika',
    chapterOrderIndex: 18,
    title: 'Lab Petak Satuan',
    shortGoal: 'Hitung keliling dan luas bangun di papan petak serta ukur keliling lingkaran dengan tali maya.',
    families: ['D'],
    defaultInitialState: {
      family: 'D',
      labKind: 'grid_area',
      mode: 'rect_area_perimeter',
      gridCols: 10,
      gridRows: 8,
      width: 4,
      height: 3,
      showGuideRect: false,
      diameterCm: 14,
      ropeLengthCm: 0,
      unit: 'satuan',
      answerValue: null,
    },
    Component: GridAreaLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeGridAreaState(state);
      return {
        family: 'D',
        labKind: 'grid_area',
        mode: clean.mode,
        width: clean.width,
        height: clean.height,
        ropeLengthCm: clean.ropeLengthCm,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeGridAreaState(state);
      if (clean.mode === 'circle_rope') {
        return `Tali ${clean.ropeLengthCm} cm`;
      }
      const m = computeRectMetrics(clean.width, clean.height);
      return `${clean.width}×${clean.height} (luas ${m.area})`;
    },
  },
  {
    simKey: 'mtk_bab19_lab_isi_kubus',
    subject: 'matematika',
    chapterOrderIndex: 19,
    title: 'Lab Isi Kubus',
    shortGoal: 'Isi balok lapis demi lapis, ubah cm³ ke liter pada akuarium, dan hitung bangun gabungan.',
    families: ['D'],
    defaultInitialState: {
      family: 'D',
      labKind: 'box_volume',
      mode: 'fill_box',
      boxL: 4,
      boxW: 3,
      boxH: 2,
      filledLayers: 0,
      boxBL: 2,
      boxBW: 3,
      boxBH: 2,
      filledLayersB: 0,
      separated: false,
      unit: 'kubus satuan',
      answerValue: null,
    },
    Component: BoxVolumeLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeBoxVolumeState(state);
      return {
        family: 'D',
        labKind: 'box_volume',
        mode: clean.mode,
        filledLayers: clean.filledLayers,
        filledLayersB: clean.filledLayersB,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeBoxVolumeState(state);
      if (clean.mode === 'aquarium_liter') {
        return `${clean.filledLayers * 15} / 60 liter`;
      }
      return `${computeBoxFilledCubes(clean).totalFilled} kubus terisi`;
    },
  },
  // ============================================================================
  // WAVE 4 — BILANGAN, KECEPATAN, DAN DATA (KELUARGA B, H, B/E, G)
  // ============================================================================
  {
    simKey: 'mtk_bab4_lab_garis_bilangan',
    subject: 'matematika',
    chapterOrderIndex: 4,
    title: 'Lab Garis Bilangan Lompat',
    shortGoal: 'Atur lompatan katak perkalian, pilih urutan operasi campuran, dan telusuri alur hitung beruntun.',
    families: ['B'],
    defaultInitialState: {
      family: 'B',
      labKind: 'number_line',
      mode: 'multiply_jump',
      targetValue: 48,
      jumpSize: 0,
      jumpCount: 0,
      selectedOrderKey: null,
      flowchartStep: 0,
      flowchartDone: false,
      unit: 'satuan',
      answerValue: null,
    },
    Component: NumberLineJumpLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeNumberLineState(state);
      return {
        family: 'B',
        labKind: 'number_line',
        mode: clean.mode,
        jumpSize: clean.jumpSize,
        jumpCount: clean.jumpCount,
        selectedOrderKey: clean.selectedOrderKey,
        flowchartDone: clean.flowchartDone,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeNumberLineState(state);
      if (clean.mode === 'order_of_ops') {
        return clean.selectedOrderKey === 'mul_then_add' ? 'Perkalian dulu' : 'Urutan belum dipilih';
      }
      if (clean.mode === 'flowchart') {
        return `Langkah ${clean.flowchartStep}/3`;
      }
      return `${clean.jumpCount} × ${clean.jumpSize} = ${computeFrogLanding(clean.jumpSize, clean.jumpCount)}`;
    },
  },
  {
    simKey: 'mtk_bab6_lab_lampu_berkedip',
    subject: 'matematika',
    chapterOrderIndex: 6,
    title: 'Lab Lampu Berkedip',
    shortGoal: 'Nyalakan petak kelipatan dan faktor untuk menemukan KPK, FPB, serta jadwal keberangkatan bus bersama.',
    families: ['H'],
    defaultInitialState: {
      family: 'H',
      labKind: 'blinking_lights',
      mode: 'lcm_multiples',
      gridMax: 24,
      numA: 4,
      numB: 6,
      selectedA: [],
      selectedB: [],
      activeLamp: 'A',
      elapsedMinutes: 0,
      timeAnswer: '',
      unit: 'bilangan',
      answerValue: null,
    },
    Component: BlinkingLightsLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeBlinkingLightsState(state);
      return {
        family: 'H',
        labKind: 'blinking_lights',
        mode: clean.mode,
        selectedA: clean.selectedA,
        selectedB: clean.selectedB,
        elapsedMinutes: clean.elapsedMinutes,
        timeAnswer: clean.timeAnswer.trim(),
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeBlinkingLightsState(state);
      if (clean.mode === 'bus_schedule') {
        return `Pukul ${formatBusDepartureTime(clean.elapsedMinutes)}`;
      }
      return `Lampu A: ${clean.selectedA.length}, Lampu B: ${clean.selectedB.length}`;
    },
  },
  {
    simKey: 'mtk_bab17_lab_balapan_jkw',
    subject: 'matematika',
    chapterOrderIndex: 17,
    title: 'Lab Balapan JKW',
    shortGoal: 'Atur kecepatan agar tiba tepat waktu, ubah km/jam ke m/detik, dan simulasikan dua mobil berpapasan.',
    families: ['B', 'E'],
    defaultInitialState: {
      family: 'B/E',
      labKind: 'jkw_race',
      mode: 'find_speed',
      distanceKm: 120,
      targetHours: 2,
      speedKmh: 40,
      speedAKmh: 40,
      speedBKmh: 60,
      elapsedHours: 0,
      simulationRun: false,
      unit: 'km/jam',
      answerValue: null,
    },
    Component: JkwRaceLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeJkwRaceState(state);
      return {
        family: 'B/E',
        labKind: 'jkw_race',
        mode: clean.mode,
        speedKmh: clean.speedKmh,
        elapsedHours: clean.elapsedHours,
        simulationRun: clean.simulationRun,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeJkwRaceState(state);
      if (clean.mode === 'meet_opposite') {
        return `${formatIdNumber(clean.elapsedHours, 1)} jam`;
      }
      return `${clean.speedKmh} km/jam`;
    },
  },
  {
    simKey: 'mtk_bab22_lab_diagram_hidup',
    subject: 'matematika',
    chapterOrderIndex: 22,
    title: 'Lab Diagram Hidup',
    shortGoal: 'Susun diagram batang, piktogram, tabel, dan diagram garis dari satu sumber data yang saling terhubung.',
    families: ['G'],
    defaultInitialState: {
      family: 'G',
      labKind: 'living_chart',
      mode: 'build_bar',
      title: 'Olahraga Kesukaan Kelas',
      activeView: 'bar',
      categories: [...DEFAULT_SPORTS_LABELS],
      values: [0, 0, 0, 0],
      pictogramScale: 5,
      targetStudents: 20,
      iconCount: 0,
      unit: 'siswa',
      selectedChoiceKey: null,
      answerValue: null,
    },
    Component: LivingChartLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeLivingChartState(state);
      return {
        family: 'G',
        labKind: 'living_chart',
        mode: clean.mode,
        values: clean.values,
        iconCount: clean.iconCount,
        selectedChoiceKey: clean.selectedChoiceKey,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeLivingChartState(state);
      if (clean.mode === 'build_pictogram') {
        return `${clean.iconCount} gambar (${clean.iconCount * clean.pictogramScale} siswa)`;
      }
      return `Data: [${clean.values.join(', ')}]`;
    },
  },
  {
    simKey: 'mtk_bab23_lab_baca_diagram',
    subject: 'matematika',
    chapterOrderIndex: 23,
    title: 'Lab Baca Diagram',
    shortGoal: 'Sorot batang tertinggi dan terendah, hitung jumlah data, serta ratakan batang untuk menemukan rata-rata.',
    families: ['G'],
    defaultInitialState: {
      family: 'G',
      labKind: 'read_chart',
      mode: 'diff_max_min',
      title: 'Buah Kesukaan Kelas',
      categories: [...DEFAULT_FRUIT_LABELS],
      values: [...DEFAULT_FRUIT_VALUES],
      highlightedIndices: [],
      flattened: false,
      unit: 'siswa',
      answerValue: null,
    },
    Component: ReadChartLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeReadChartState(state);
      return {
        family: 'G',
        labKind: 'read_chart',
        mode: clean.mode,
        highlightedIndices: clean.highlightedIndices,
        flattened: clean.flattened,
        unit: clean.unit,
        answerValue: clean.answerValue,
      };
    },
    describeState: (state) => {
      const clean = normalizeReadChartState(state);
      if (clean.mode === 'average_flatten') {
        return clean.flattened ? `Diratakan: ${formatIdNumber(computeChartStats(clean.values).mean, 1)}` : 'Belum diratakan';
      }
      return `${clean.highlightedIndices.length} batang disorot`;
    },
  },
  // ============================================================================
  // WAVE 5 — IPAS SEBAB-AKIBAT (KELUARGA E DAN H)
  // ============================================================================
  {
    simKey: 'ipas_bab6_lab_dorong_tarik',
    subject: 'ipas',
    chapterOrderIndex: 6,
    title: 'Lab Dorong-Tarik',
    shortGoal: 'Bandingkan jarak luncur balok di permukaan licin dan kasar, tarik ketapel, serta tekan plastisin.',
    families: ['E'],
    defaultInitialState: {
      family: 'E',
      labKind: 'push_pull',
      mode: 'friction_compare',
      activeSurface: 'licin',
      testedSurfaces: [],
      simulationRun: false,
      slingshotPulled: false,
      clayPressed: false,
      selectedChoiceKey: null,
    },
    Component: PushPullLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizePushPullState(state);
      return {
        family: 'E',
        labKind: 'push_pull',
        mode: clean.mode,
        testedSurfaces: clean.testedSurfaces,
        simulationRun: clean.simulationRun,
        slingshotPulled: clean.slingshotPulled,
        clayPressed: clean.clayPressed,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizePushPullState(state);
      if (clean.mode === 'friction_compare') {
        return `${clean.testedSurfaces.length}/2 permukaan diuji`;
      }
      return clean.simulationRun ? 'Simulasi dijalankan' : 'Belum dijalankan';
    },
  },
  {
    simKey: 'ipas_bab5_lab_rantai_energi',
    subject: 'ipas',
    chapterOrderIndex: 5,
    title: 'Lab Rantai Energi',
    shortGoal: 'Rangkai alat listrik ke sumber energi dan amati perubahan bentuk energi yang terjadi.',
    families: ['E'],
    defaultInitialState: {
      family: 'E',
      labKind: 'energy_chain',
      mode: 'lamp_circuit',
      selectedDevice: null,
      simulationRun: false,
      selectedChoiceKey: null,
    },
    Component: EnergyChainLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeEnergyChainState(state);
      return {
        family: 'E',
        labKind: 'energy_chain',
        mode: clean.mode,
        selectedDevice: clean.selectedDevice,
        simulationRun: clean.simulationRun,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeEnergyChainState(state);
      return clean.selectedDevice ? `Alat: ${clean.selectedDevice}` : 'Belum dirangkai';
    },
  },
  {
    simKey: 'ipas_bab9_lab_senter_botol',
    subject: 'ipas',
    chapterOrderIndex: 9,
    title: 'Lab Senter & Botol Nada',
    shortGoal: 'Arahkan senter ke benda bening/keruh, urutkan tinggi nada botol air, dan amati pembiasan pensil.',
    families: ['E'],
    defaultInitialState: {
      family: 'E',
      labKind: 'light_sound',
      mode: 'flashlight_materials',
      activeMaterial: 'kaca_bening',
      testedMaterials: [],
      testedBottles: [],
      orderedKeys: [],
      simulationRun: false,
      selectedChoiceKey: null,
    },
    Component: LightSoundLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeLightSoundState(state);
      return {
        family: 'E',
        labKind: 'light_sound',
        mode: clean.mode,
        testedMaterials: clean.testedMaterials,
        testedBottles: clean.testedBottles,
        orderedKeys: clean.orderedKeys,
        simulationRun: clean.simulationRun,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeLightSoundState(state);
      if (clean.mode === 'bottle_pitch_order') {
        return `Urutan: ${clean.orderedKeys.length}/3 botol`;
      }
      return `${clean.testedMaterials.length}/3 benda diuji`;
    },
  },
  {
    simKey: 'ipas_bab8_lab_rantai_makanan',
    subject: 'ipas',
    chapterOrderIndex: 8,
    title: 'Lab Rantai Makanan',
    shortGoal: 'Susun rantai makanan sawah, hilangkan satu komponen untuk melihat perubahan populasi, dan pasangkan simbiosis.',
    families: ['E', 'H'],
    defaultInitialState: {
      family: 'E',
      labKind: 'food_chain',
      mode: 'chain_order',
      orderedKeys: [],
      removedComponent: null,
      simulationRun: false,
      assignments: {},
      selectedChoiceKey: null,
    },
    Component: FoodChainLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeFoodChainState(state);
      return {
        family: 'E',
        labKind: 'food_chain',
        mode: clean.mode,
        orderedKeys: clean.orderedKeys,
        removedComponent: clean.removedComponent,
        simulationRun: clean.simulationRun,
        assignments: clean.assignments,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeFoodChainState(state);
      if (clean.mode === 'symbiosis_match') {
        return `${Object.keys(clean.assignments).length}/3 simbiosis terpasang`;
      }
      if (clean.mode === 'remove_predator') {
        return clean.removedComponent ? `Dihilangkan: ${clean.removedComponent}` : 'Belum ada yang dihilangkan';
      }
      return `Rantai: ${clean.orderedKeys.length}/4 kartu`;
    },
  },
  {
    simKey: 'ipas_bab1_lab_lima_indra',
    subject: 'ipas',
    chapterOrderIndex: 1,
    title: 'Lab Lima Indra',
    shortGoal: 'Pasangkan rangsangan ke indra yang tepat dan susun jalur melihat dari pantulan cahaya sampai otak.',
    families: ['H', 'E'],
    defaultInitialState: {
      family: 'H',
      labKind: 'five_senses',
      mode: 'senses_match',
      assignments: {},
      orderedKeys: [],
      activeSense: null,
      selectedChoiceKey: null,
    },
    Component: FiveSensesLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeFiveSensesState(state);
      return {
        family: 'H',
        labKind: 'five_senses',
        mode: clean.mode,
        assignments: clean.assignments,
        orderedKeys: clean.orderedKeys,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeFiveSensesState(state);
      if (clean.mode === 'seeing_path') {
        return `Jalur: ${clean.orderedKeys.length}/4 langkah`;
      }
      return `${Object.keys(clean.assignments).length}/5 pasangan indra`;
    },
  },
  {
    simKey: 'ipas_bab3_lab_jaga_alam',
    subject: 'ipas',
    chapterOrderIndex: 3,
    title: 'Lab Jaga Alam',
    shortGoal: 'Pilah sampah 3R, pulihkan pantai dengan menanam kembali bakau, dan bedakan pelestarian in situ serta ex situ.',
    families: ['H', 'E'],
    defaultInitialState: {
      family: 'H',
      labKind: 'eco_care',
      mode: 'sort_3r',
      assignments: {},
      mangrovePlanted: false,
      simulationRun: false,
      selectedChoiceKey: null,
    },
    Component: EcoCareLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeEcoCareState(state);
      return {
        family: 'H',
        labKind: 'eco_care',
        mode: clean.mode,
        assignments: clean.assignments,
        mangrovePlanted: clean.mangrovePlanted,
        simulationRun: clean.simulationRun,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeEcoCareState(state);
      if (clean.mode === 'mangrove_restore') {
        return clean.mangrovePlanted ? 'Bakau ditanam' : 'Belum ditanam';
      }
      return `${Object.keys(clean.assignments).length} kartu terpilah`;
    },
  },
  {
    simKey: 'ipas_bab10_lab_energi_bersih',
    subject: 'ipas',
    chapterOrderIndex: 10,
    title: 'Lab Pilih Energi Bersih',
    shortGoal: 'Pasang pembangkit yang tepat untuk desa sungai, pasangkan sumber energi alternatif, dan pilih aksi hemat energi.',
    families: ['H', 'E'],
    defaultInitialState: {
      family: 'H',
      labKind: 'clean_energy',
      mode: 'choose_plant',
      selectedPlant: null,
      simulationRun: false,
      assignments: {},
      selectedCards: [],
      selectedChoiceKey: null,
    },
    Component: CleanEnergyLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeCleanEnergyState(state);
      return {
        family: 'H',
        labKind: 'clean_energy',
        mode: clean.mode,
        selectedPlant: clean.selectedPlant,
        simulationRun: clean.simulationRun,
        assignments: clean.assignments,
        selectedCards: clean.selectedCards,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeCleanEnergyState(state);
      if (clean.mode === 'energy_saving_pick') {
        return `${clean.selectedCards.length}/3 kartu hemat dipilih`;
      }
      if (clean.mode === 'energy_source_match') {
        return `${Object.keys(clean.assignments).length}/4 sumber terpasang`;
      }
      return clean.selectedPlant ? `Pembangkit: ${clean.selectedPlant.toUpperCase()}` : 'Belum dipasang';
    },
  },

  // === GELOMBANG 6 (3 lab IPAS terakhir: Bab 2, 7, 11 — IPAS tuntas!) ===
  {
    simKey: 'ipas_bab2_lab_daur_hidup',
    subject: 'ipas',
    chapterOrderIndex: 2,
    title: 'Lab Daur Hidup',
    shortGoal: 'Jalankan daur hidup kupu-kupu dan belalang, bandingkan tahapannya, lalu pilih cara menjaga kelestariannya.',
    families: ['F'],
    defaultInitialState: {
      family: 'F',
      labKind: 'life_cycle',
      mode: 'butterfly_cycle',
      butterflyStep: 0,
      grasshopperStep: 0,
      cycleCompleted: false,
      orderedKeys: [],
      selectedChoiceKey: null,
    },
    Component: LifeCycleLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeLifeCycleState(state);
      return {
        family: 'F',
        labKind: 'life_cycle',
        mode: clean.mode,
        butterflyStep: clean.butterflyStep,
        grasshopperStep: clean.grasshopperStep,
        cycleCompleted: clean.cycleCompleted,
        orderedKeys: clean.orderedKeys,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeLifeCycleState(state);
      if (clean.mode === 'butterfly_cycle') {
        return `${clean.orderedKeys.length}/4 tahap diurutkan`;
      }
      if (clean.mode === 'grasshopper_cycle') {
        return clean.cycleCompleted ? 'Siklus belalang selesai' : `Langkah ${clean.grasshopperStep + 1}/3`;
      }
      return clean.selectedChoiceKey ? 'Pilihan pelestarian dipilih' : 'Belum dipilih';
    },
  },
  {
    simKey: 'ipas_bab7_lab_tubuh_manusia',
    subject: 'ipas',
    chapterOrderIndex: 7,
    title: 'Lab Tubuh Manusia',
    shortGoal: 'Telusuri sistem organ tubuh manusia, pasangkan penyakit ke sistem yang terganggu, dan pilih kebiasaan sehat.',
    families: ['E', 'H'],
    defaultInitialState: {
      family: 'E',
      labKind: 'human_body',
      mode: 'digestive_order',
      selectedSystem: null,
      flowStep: 0,
      flowCompleted: false,
      orderedKeys: [],
      assignments: {},
      selectedChoiceKey: null,
    },
    Component: HumanBodyLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeHumanBodyState(state);
      return {
        family: 'E',
        labKind: 'human_body',
        mode: clean.mode,
        selectedSystem: clean.selectedSystem,
        flowStep: clean.flowStep,
        flowCompleted: clean.flowCompleted,
        orderedKeys: clean.orderedKeys,
        assignments: clean.assignments,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeHumanBodyState(state);
      if (clean.mode === 'digestive_order') {
        return `${clean.orderedKeys.length}/5 organ diurutkan`;
      }
      if (clean.mode === 'disease_match') {
        return `${Object.keys(clean.assignments).length}/4 penyakit terpasang`;
      }
      return clean.flowCompleted ? 'Aliran pernapasan selesai' : 'Pilih sistem pernapasan';
    },
  },
  {
    simKey: 'ipas_bab11_lab_orbit',
    subject: 'ipas',
    chapterOrderIndex: 11,
    title: 'Lab Orbit',
    shortGoal: 'Amati rotasi Bumi dan siang-malam, urutkan 8 planet dari Matahari, lalu tempatkan Bulan pada posisi gerhana Matahari.',
    families: ['F'],
    defaultInitialState: {
      family: 'F',
      labKind: 'orbit_lab',
      mode: 'earth_rotation',
      earthAngleDeg: 0,
      rotationCompleted: false,
      orderedKeys: [],
      moonPositionDeg: 90,
      simulationRun: false,
      selectedChoiceKey: null,
    },
    Component: OrbitLabSim,
    serializeStateForSubmit: (state) => {
      const clean = normalizeOrbitState(state);
      return {
        family: 'F',
        labKind: 'orbit_lab',
        mode: clean.mode,
        earthAngleDeg: clean.earthAngleDeg,
        rotationCompleted: clean.rotationCompleted,
        orderedKeys: clean.orderedKeys,
        moonPositionDeg: clean.moonPositionDeg,
        simulationRun: clean.simulationRun,
        selectedChoiceKey: clean.selectedChoiceKey,
      };
    },
    describeState: (state) => {
      const clean = normalizeOrbitState(state);
      if (clean.mode === 'earth_rotation') {
        return `Rotasi Bumi ${clean.earthAngleDeg}°`;
      }
      if (clean.mode === 'planet_order') {
        return `${clean.orderedKeys.length}/8 planet diurutkan`;
      }
      const status = getEclipseStatus(clean.moonPositionDeg, clean.simulationRun);
      return `Bulan ${clean.moonPositionDeg}° · ${status.label}`;
    },
  },
];

const MODULE_BY_SIM_KEY = new Map<string, VirtualLabModuleDefinition>(
  VIRTUAL_LAB_MODULES.map((mod) => [mod.simKey, mod])
);

export function getVirtualLabModuleBySimKey(
  simKey: string | null | undefined
): VirtualLabModuleDefinition | null {
  if (!simKey) return null;
  return MODULE_BY_SIM_KEY.get(simKey.trim()) ?? null;
}

export function getVirtualLabModuleForChapter(
  subject: string | null | undefined,
  chapterOrderIndex: number | null | undefined
): VirtualLabModuleDefinition | null {
  if (!subject || !Number.isFinite(chapterOrderIndex)) return null;
  return (
    VIRTUAL_LAB_MODULES.find(
      (mod) => mod.subject === subject && mod.chapterOrderIndex === chapterOrderIndex
    ) ?? null
  );
}
