import type { ComponentType } from 'react';
import type { LabFamilyCode, LabSubjectKey } from '../types/virtualLab';
import {
  getMatterPhaseLabel,
  normalizeFractionState,
  normalizePhaseChangeState,
} from '../utils/virtualLab';
import { FractionLabSim, type VirtualLabSimProps } from '../components/labs/FractionLabSim';
import { PhaseChangeLabSim } from '../components/labs/PhaseChangeLabSim';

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
 * Registry of all implemented Virtual Lab simulation modules.
 * Wave 0 registers only two example labs:
 *   - Matematika Bab 1 (Family A): Lab Pecahan Senilai
 *   - IPAS Bab 4 (Family B/E): Lab Perubahan Wujud Zat
 * Future waves simply append entries here without changing the shell,
 * manager panel, or RPC contract.
 */
export const VIRTUAL_LAB_MODULES: ReadonlyArray<VirtualLabModuleDefinition> = [
  {
    simKey: 'mtk_bab1_pecahan_senilai',
    subject: 'matematika',
    chapterOrderIndex: 1,
    title: 'Lab Pecahan Senilai',
    shortGoal: 'Potong, arsir, dan gabungkan batang untuk memahami pecahan yang nilainya sama.',
    families: ['A'],
    defaultInitialState: {
      family: 'A',
      parts: 2,
      shadedCount: 0,
      shadedIndices: [],
      combinedMode: false,
      hasCut: false,
    },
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
      if (clean.eventCard === 'kapur_barus') {
        return `Kartu Kapur Barus · hari ke-${clean.sublimationDays}`;
      }
      return `${clean.temperatureC} °C · ${getMatterPhaseLabel(clean.phase)}`;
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
