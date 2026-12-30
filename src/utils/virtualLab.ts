import type {
  ChapterVirtualLabPayload,
  FractionLabState,
  LabFamilyCode,
  LabSubjectKey,
  MatterPhase,
  PhaseChangeLabState,
  PhaseEventCard,
} from '../types/virtualLab';

export const ALLOWED_FRACTION_PARTS = [2, 4, 6, 8] as const;
export type AllowedFractionParts = (typeof ALLOWED_FRACTION_PARTS)[number];

export const PHASE_TEMP_MIN = -10;
export const PHASE_TEMP_MAX = 120;
export const PHASE_SUBLIMATION_MAX_DAYS = 14;

/**
 * Determine whether a chapter subject supports Virtual Labs.
 * Only Matematika and IPAS show labs; Bahasa Indonesia never shows a lab.
 */
export function isLabSubjectEligible(subject: string | null | undefined): subject is LabSubjectKey {
  return subject === 'matematika' || subject === 'ipas';
}

/**
 * Compute GCD for positive integers (used when simplifying fractions cleanly).
 */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

/**
 * Clamp and normalize a FractionLabState so indices are sorted, unique, and in bounds.
 */
export function normalizeFractionState(raw: Record<string, unknown> | null | undefined): FractionLabState {
  const rawParts = Number(raw?.parts ?? 2);
  const parts: AllowedFractionParts = ALLOWED_FRACTION_PARTS.includes(rawParts as AllowedFractionParts)
    ? (rawParts as AllowedFractionParts)
    : 2;

  let shadedIndices: number[] = [];
  if (Array.isArray(raw?.shadedIndices)) {
    const unique = new Set<number>();
    for (const item of raw.shadedIndices) {
      const idx = Math.trunc(Number(item));
      if (Number.isFinite(idx) && idx >= 0 && idx < parts) {
        unique.add(idx);
      }
    }
    shadedIndices = Array.from(unique).sort((a, b) => a - b);
  } else {
    const count = Math.max(0, Math.min(parts, Math.trunc(Number(raw?.shadedCount ?? 0))));
    shadedIndices = Array.from({ length: count }, (_, idx) => idx);
  }

  return {
    family: 'A',
    parts,
    shadedCount: shadedIndices.length,
    shadedIndices,
    combinedMode: Boolean(raw?.combinedMode),
    hasCut: Boolean(raw?.hasCut),
  };
}

/**
 * Toggle a single fraction bar segment by index.
 */
export function toggleFractionSegment(state: FractionLabState, index: number): FractionLabState {
  if (!Number.isInteger(index) || index < 0 || index >= state.parts) return state;
  const set = new Set(state.shadedIndices);
  if (set.has(index)) {
    set.delete(index);
  } else {
    set.add(index);
  }
  const shadedIndices = Array.from(set).sort((a, b) => a - b);
  return {
    ...state,
    shadedCount: shadedIndices.length,
    shadedIndices,
    combinedMode: false,
  };
}

/**
 * Cut (or re-partition) the fraction bar to a new denominator (2, 4, 6, 8).
 * If the current shaded proportion maps cleanly onto the new denominator
 * (for example 1/2 -> 2/4, or 2/4 -> 4/8), preserve the shaded amount!
 */
export function cutFractionBar(state: FractionLabState, nextParts: number): FractionLabState {
  if (!ALLOWED_FRACTION_PARTS.includes(nextParts as AllowedFractionParts)) return state;
  if (nextParts === state.parts) return state;

  const exactScaled = (state.shadedCount * nextParts) / state.parts;
  let nextShadedCount = 0;
  if (Number.isInteger(exactScaled) && exactScaled >= 0 && exactScaled <= nextParts) {
    nextShadedCount = exactScaled;
  } else {
    nextShadedCount = Math.min(nextParts, Math.round(exactScaled));
  }

  const shadedIndices = Array.from({ length: nextShadedCount }, (_, idx) => idx);
  return {
    family: 'A',
    parts: nextParts,
    shadedCount: shadedIndices.length,
    shadedIndices,
    combinedMode: false,
    hasCut: true,
  };
}

/**
 * Compute target simplified denominator when pressing "Gabungkan".
 * Returns null if the bar cannot be combined into a smaller allowed denominator (2, 4, 6).
 */
export function getNextCombinedFraction(
  state: FractionLabState
): { parts: AllowedFractionParts; shadedCount: number } | null {
  if (state.parts <= 2) return null;

  // Prefer simplifying by GCD when it lands on an allowed denominator (e.g. 6/8 -> 3/4, 4/8 -> 1/2)
  if (state.shadedCount > 0 && state.shadedCount < state.parts) {
    const divisor = gcd(state.shadedCount, state.parts);
    if (divisor > 1) {
      const reducedParts = state.parts / divisor;
      if (ALLOWED_FRACTION_PARTS.includes(reducedParts as AllowedFractionParts)) {
        return {
          parts: reducedParts as AllowedFractionParts,
          shadedCount: state.shadedCount / divisor,
        };
      }
      // Step by 2 when divisor is even (e.g., 2/6 -> 1/3 is not in [2,4,6,8], so keep safe)
      if (divisor % 2 === 0 && state.parts % 2 === 0) {
        const halfParts = state.parts / 2;
        if (ALLOWED_FRACTION_PARTS.includes(halfParts as AllowedFractionParts)) {
          return {
            parts: halfParts as AllowedFractionParts,
            shadedCount: state.shadedCount / 2,
          };
        }
      }
    }
  }

  // If all shaded or empty, allow halving to next allowed denominator
  if ((state.shadedCount === 0 || state.shadedCount === state.parts) && state.parts % 2 === 0) {
    const halfParts = state.parts / 2;
    if (ALLOWED_FRACTION_PARTS.includes(halfParts as AllowedFractionParts)) {
      return {
        parts: halfParts as AllowedFractionParts,
        shadedCount: state.shadedCount === 0 ? 0 : halfParts,
      };
    }
  }

  return null;
}

/**
 * Combine equal fraction parts to simplify the fraction (e.g., 6/8 -> 3/4).
 */
export function combineFractionBar(state: FractionLabState): FractionLabState {
  const next = getNextCombinedFraction(state);
  if (!next) return state;
  const shadedIndices = Array.from({ length: next.shadedCount }, (_, idx) => idx);
  return {
    family: 'A',
    parts: next.parts,
    shadedCount: shadedIndices.length,
    shadedIndices,
    combinedMode: true,
    hasCut: state.hasCut,
  };
}

/**
 * Derive physical phase from temperature in Celsius for water/ice/steam model.
 */
export function resolveMatterPhase(temperatureC: number): MatterPhase {
  if (temperatureC <= 0) return 'padat';
  if (temperatureC >= 100) return 'gas';
  return 'cair';
}

export function getMatterPhaseLabel(phase: MatterPhase): string {
  if (phase === 'padat') return 'Padat (Es)';
  if (phase === 'gas') return 'Gas (Uap Air)';
  return 'Cair (Air)';
}

export function normalizePhaseChangeState(
  raw: Record<string, unknown> | null | undefined
): PhaseChangeLabState {
  const rawTemp = Number(raw?.temperatureC ?? -5);
  const temperatureC = Number.isFinite(rawTemp)
    ? Math.max(PHASE_TEMP_MIN, Math.min(PHASE_TEMP_MAX, Math.round(rawTemp)))
    : -5;

  const rawCard = String(raw?.eventCard ?? 'es_air');
  const eventCard: PhaseEventCard =
    rawCard === 'tutup_dingin' || rawCard === 'kapur_barus' ? rawCard : 'es_air';

  const phase: MatterPhase =
    eventCard === 'kapur_barus' ? 'padat' : resolveMatterPhase(temperatureC);

  const rawDays = Number(raw?.sublimationDays ?? 0);
  const sublimationDays = Number.isFinite(rawDays)
    ? Math.max(0, Math.min(PHASE_SUBLIMATION_MAX_DAYS, Math.round(rawDays)))
    : 0;

  const selectedChoiceKey =
    typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim().length > 0
      ? raw.selectedChoiceKey.trim()
      : null;

  return {
    family: 'B/E',
    temperatureC,
    phase,
    eventCard,
    heatedOrCooled: Boolean(raw?.heatedOrCooled),
    condensationObserved: Boolean(raw?.condensationObserved),
    sublimationDays,
    selectedChoiceKey,
  };
}

/**
 * Update temperature on Lab Suhu and derive new matter phase & condensation observation.
 */
export function updatePhaseTemperature(
  state: PhaseChangeLabState,
  nextTempC: number
): PhaseChangeLabState {
  const clamped = Math.max(PHASE_TEMP_MIN, Math.min(PHASE_TEMP_MAX, Math.round(nextTempC)));
  const changed = clamped !== state.temperatureC;
  const nextPhase: MatterPhase =
    state.eventCard === 'kapur_barus' ? 'padat' : resolveMatterPhase(clamped);

  const observedCondensation =
    state.condensationObserved ||
    (state.eventCard === 'tutup_dingin' &&
      (state.temperatureC >= 100 || state.phase === 'gas') &&
      clamped < 100);

  return {
    ...state,
    temperatureC: clamped,
    phase: nextPhase,
    heatedOrCooled: state.heatedOrCooled || changed,
    condensationObserved: observedCondensation,
  };
}

export function switchPhaseEventCard(
  state: PhaseChangeLabState,
  nextCard: PhaseEventCard
): PhaseChangeLabState {
  if (nextCard === state.eventCard) return state;
  if (nextCard === 'kapur_barus') {
    return {
      ...state,
      eventCard: 'kapur_barus',
      temperatureC: 25,
      phase: 'padat',
      condensationObserved: false,
      sublimationDays: 0,
    };
  }
  if (nextCard === 'tutup_dingin') {
    return {
      ...state,
      eventCard: 'tutup_dingin',
      temperatureC: 105,
      phase: 'gas',
      condensationObserved: false,
      sublimationDays: 0,
    };
  }
  return {
    ...state,
    eventCard: 'es_air',
    temperatureC: -5,
    phase: 'padat',
    condensationObserved: false,
    sublimationDays: 0,
  };
}

export function advanceSublimationDays(
  state: PhaseChangeLabState,
  nextDays: number
): PhaseChangeLabState {
  const clamped = Math.max(0, Math.min(PHASE_SUBLIMATION_MAX_DAYS, Math.round(nextDays)));
  return {
    ...state,
    eventCard: 'kapur_barus',
    phase: clamped >= PHASE_SUBLIMATION_MAX_DAYS ? 'gas' : 'padat',
    sublimationDays: clamped,
    heatedOrCooled: state.heatedOrCooled || clamped > 0,
  };
}

export function selectPhaseChoice(
  state: PhaseChangeLabState,
  choiceKey: string
): PhaseChangeLabState {
  return {
    ...state,
    selectedChoiceKey: choiceKey,
  };
}

/**
 * Strip any forbidden secret/answer fields defensively on the client side
 * so even a malformed payload can never pass expectedState or pre-completion explanation down.
 */
export function sanitizeStudentLabPayload(
  payload: ChapterVirtualLabPayload
): ChapterVirtualLabPayload {
  const sanitizedTasks = payload.tasks.map((task) => {
    const {
      id,
      labId,
      orderIndex,
      title,
      instruction,
      family,
      initialState,
      choices,
      isActive,
    } = task;
    return {
      id,
      labId,
      orderIndex,
      title,
      instruction,
      family,
      initialState: initialState && typeof initialState === 'object' ? { ...initialState } : {},
      choices: Array.isArray(choices)
        ? choices.map((c) => ({ key: String(c.key), label: String(c.label) }))
        : [],
      isActive: Boolean(isActive),
    };
  });

  const sanitizedProgress: ChapterVirtualLabPayload['progressByTaskId'] = {};
  for (const [taskId, prog] of Object.entries(payload.progressByTaskId || {})) {
    const isCompleted = prog.status === 'correct';
    sanitizedProgress[taskId] = {
      taskId: prog.taskId,
      status: prog.status,
      attemptsCount: Number(prog.attemptsCount ?? 0),
      lastSubmittedState: prog.lastSubmittedState ?? null,
      completedAt: isCompleted ? prog.completedAt ?? null : null,
      explanation: isCompleted ? prog.explanation ?? null : null,
      updatedAt: prog.updatedAt ?? null,
    };
  }

  return {
    ...payload,
    tasks: sanitizedTasks,
    progressByTaskId: sanitizedProgress,
  };
}

/**
 * Format families list concisely for Admin/Guru panel labels.
 */
export function formatLabFamilyLabel(family: LabFamilyCode | string): string {
  switch (family) {
    case 'A':
      return 'A · Potong & Arsir';
    case 'B':
      return 'B · Penggeser & Konversi';
    case 'C':
      return 'C · Alat Ukur';
    case 'D':
      return 'D · Bangun Manipulatif';
    case 'E':
      return 'E · Sebab-Akibat';
    case 'F':
      return 'F · Siklus & Tahap';
    case 'G':
      return 'G · Data & Grafik';
    case 'H':
      return 'H · Sortir & Pasangkan';
    case 'B/E':
      return 'B/E · Penggeser & Sebab-Akibat';
    default:
      return family;
  }
}

/**
 * Determine honest display message when a chapter's lab is not ready yet.
 */
export function getLabUnavailableCopy(
  reason?: ChapterVirtualLabPayload['reason']
): { title: string; description: string } {
  switch (reason) {
    case 'backend_unavailable':
    case 'not_registered':
    case 'no_tasks':
    default:
      return {
        title: 'Laboratorium bab ini sedang disiapkan',
        description:
          'Kamu tetap bisa menonton video, membaca materi subbab, dan mengerjakan latihan soal seperti biasa.',
      };
  }
}
