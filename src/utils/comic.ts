import type {
  ChapterComicPayload,
  ComicInteractionStatus,
  ComicPanel,
  ComicStoryStep,
  ComicUnavailableReason,
  ManagedComicInput,
  PendingComicAnswer,
  StudentComicInteraction,
  StudentComicInteractionProgress,
} from '../types/comic';

export function isComicSubjectEligible(subject: string | null | undefined): boolean {
  return String(subject ?? '').trim().toLowerCase() === 'bahasa_indonesia';
}

export function getComicUnavailableCopy(reason: ComicUnavailableReason): {
  title: string;
  description: string;
} {
  switch (reason) {
    case 'backend_unavailable':
      return {
        title: 'Komik bab ini sedang disiapkan',
        description:
          'Pembaca komik interaktif akan langsung tampil setelah data komik bab ini aktif di server. Kamu tetap bisa membaca materi dan berlatih di bawah.',
      };
    case 'not_registered':
      return {
        title: 'Komik bab ini sedang disiapkan',
        description:
          'Adegan komik untuk bab Bahasa Indonesia ini sedang dibuat. Sambil menunggu, yuk baca ringkasan materi dan coba latihan soalnya.',
      };
    case 'no_panels':
      return {
        title: 'Komik bab ini sedang disiapkan',
        description:
          'Panel cerita komik ini belum lengkap diterbitkan. Silakan lanjutkan membaca materi di bawah.',
      };
    default:
      return {
        title: 'Komik bab ini sedang disiapkan',
        description:
          'Komik interaktif untuk bab ini belum tersedia. Kamu tetap bisa belajar lewat video, materi, dan latihan soal di bawah.',
      };
  }
}

/**
 * Strips any server-only secret fields (`correctOptionKey`, `hint`, `explanation`)
 * from student-facing comic payloads before the student answers correctly.
 */
export function sanitizeStudentComicPayload(
  raw: ChapterComicPayload
): ChapterComicPayload {
  const safeInteractions: StudentComicInteraction[] = (raw.interactions ?? []).map((item) => ({
    id: item.id,
    comicId: item.comicId,
    afterPanelOrder: Number(item.afterPanelOrder),
    orderIndex: Number(item.orderIndex),
    interactionType: 'single_choice',
    promptCharacter: item.promptCharacter,
    promptExpression: item.promptExpression,
    question: item.question,
    options: Array.isArray(item.options)
      ? item.options.map((opt) => ({
          key: String(opt.key ?? ''),
          label: String(opt.label ?? ''),
        }))
      : [],
    isActive: item.isActive !== false,
  }));

  const safeProgressById: Record<string, StudentComicInteractionProgress> = {};
  const rawProgress = raw.interactionProgressById ?? {};
  for (const [id, entry] of Object.entries(rawProgress)) {
    const status: ComicInteractionStatus =
      entry.status === 'correct' || entry.status === 'wrong' || entry.status === 'skipped'
        ? entry.status
        : 'unanswered';
    safeProgressById[id] = {
      interactionId: entry.interactionId || id,
      status,
      attemptsCount: Number(entry.attemptsCount ?? 0),
      lastOptionKey: entry.lastOptionKey ?? null,
      // Never expose explanation before status === 'correct'
      explanation: status === 'correct' ? (entry.explanation ?? null) : null,
      answeredAt: entry.answeredAt ?? null,
      updatedAt: entry.updatedAt ?? null,
    };
  }

  return {
    ...raw,
    panels: [...(raw.panels ?? [])].sort((a, b) => a.orderIndex - b.orderIndex),
    interactions: safeInteractions.sort((a, b) =>
      a.afterPanelOrder !== b.afterPanelOrder
        ? a.afterPanelOrder - b.afterPanelOrder
        : a.orderIndex - b.orderIndex
    ),
    interactionProgressById: safeProgressById,
  };
}

/**
 * Interleaves active comic panels and active interactive question panels into one linear flow.
 */
export function buildComicSteps(
  panels: ReadonlyArray<ComicPanel>,
  interactions: ReadonlyArray<StudentComicInteraction>
): ComicStoryStep[] {
  const activePanels = [...panels]
    .filter((p) => p.isActive !== false)
    .sort((a, b) => a.orderIndex - b.orderIndex);
  const activeInteractions = [...interactions]
    .filter((i) => i.isActive !== false)
    .sort((a, b) =>
      a.afterPanelOrder !== b.afterPanelOrder
        ? a.afterPanelOrder - b.afterPanelOrder
        : a.orderIndex - b.orderIndex
    );

  const byAfterPanel = new Map<number, StudentComicInteraction[]>();
  for (const item of activeInteractions) {
    const list = byAfterPanel.get(item.afterPanelOrder) ?? [];
    list.push(item);
    byAfterPanel.set(item.afterPanelOrder, list);
  }

  const steps: ComicStoryStep[] = [];
  const totalPanels = activePanels.length;

  activePanels.forEach((panel, idx) => {
    const following = byAfterPanel.get(panel.orderIndex) ?? [];
    const panelNumber = idx + 1;
    steps.push({
      kind: 'panel',
      key: `panel-${panel.id || panel.orderIndex}`,
      panel,
      panelNumber,
      totalPanels,
      hasInteractionAfter: following.length > 0,
    });
    for (const inter of following) {
      steps.push({
        kind: 'interaction',
        key: `interaction-${inter.id || inter.orderIndex}`,
        interaction: inter,
        parentPanelOrder: panel.orderIndex,
        panelNumber,
        totalPanels,
      });
    }
  });

  return steps;
}

export function clampStepIndex(index: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(totalSteps - 1, Math.round(index)));
}

/**
 * Finds the step index matching the student's last read panel order so reopening resumes there.
 */
export function getResumeStepIndex(
  steps: ReadonlyArray<ComicStoryStep>,
  lastPanelOrder: number | null | undefined
): number {
  if (steps.length === 0 || !lastPanelOrder || lastPanelOrder <= 1) return 0;
  const idx = steps.findIndex(
    (step) => step.kind === 'panel' && step.panel.orderIndex === lastPanelOrder
  );
  if (idx >= 0) return idx;
  // Fall back to nearest previous panel order
  let fallback = 0;
  steps.forEach((step, i) => {
    if (step.kind === 'panel' && step.panel.orderIndex <= lastPanelOrder) {
      fallback = i;
    }
  });
  return fallback;
}

export function getStepPanelOrder(step: ComicStoryStep | null | undefined): number {
  if (!step) return 1;
  return step.kind === 'panel' ? step.panel.orderIndex : step.parentPanelOrder;
}

export function findPanelStepIndexByOrder(
  steps: ReadonlyArray<ComicStoryStep>,
  panelOrder: number
): number {
  const idx = steps.findIndex(
    (step) => step.kind === 'panel' && step.panel.orderIndex === panelOrder
  );
  return idx >= 0 ? idx : 0;
}

export function findInteractionStepIndexById(
  steps: ReadonlyArray<ComicStoryStep>,
  interactionId: string
): number {
  const idx = steps.findIndex(
    (step) => step.kind === 'interaction' && step.interaction.id === interactionId
  );
  return idx >= 0 ? idx : -1;
}

export function computeComicCompletion(params: {
  totalPanels: number;
  maxPanelOrderRead: number;
  interactions: ReadonlyArray<StudentComicInteraction>;
  progressById: Record<string, StudentComicInteractionProgress>;
}): {
  masteredCount: number;
  totalInteractions: number;
  allPanelsRead: boolean;
  completed: boolean;
} {
  const active = params.interactions.filter((i) => i.isActive !== false);
  const masteredCount = active.filter(
    (i) => params.progressById[i.id]?.status === 'correct'
  ).length;
  const allPanelsRead =
    params.totalPanels > 0 && params.maxPanelOrderRead >= params.totalPanels;
  return {
    masteredCount,
    totalInteractions: active.length,
    allPanelsRead,
    completed: allPanelsRead && masteredCount >= active.length,
  };
}

// ============================================================================
// ADMIN / GURU VALIDATION
// ============================================================================

export function validateManagedComicForm(
  input: ManagedComicInput,
  registeredSceneKeys: ReadonlyArray<string>
): string[] {
  const errors: string[] = [];
  const sceneSet = new Set(registeredSceneKeys);

  if (!input.comicKey.trim()) errors.push('Kunci komik (comicKey) wajib diisi.');
  if (!input.title.trim()) errors.push('Judul komik wajib diisi.');

  const activePanels = input.panels.filter((p) => p.isActive !== false);
  if (activePanels.length < 6 || activePanels.length > 10) {
    errors.push(`Jumlah panel aktif harus 6–10 (saat ini ${activePanels.length}).`);
  }

  const panelOrders = new Set<number>();
  activePanels.forEach((p, idx) => {
    const label = `Panel ${idx + 1}`;
    if (!sceneSet.has(p.sceneKey)) {
      errors.push(`${label}: adegan (sceneKey) "${p.sceneKey}" tidak terdaftar di registry.`);
    }
    if (panelOrders.has(p.orderIndex)) {
      errors.push(`${label}: nomor urut panel ganda (${p.orderIndex}).`);
    }
    panelOrders.add(p.orderIndex);
    const hasDialogue = Array.isArray(p.dialogue) && p.dialogue.length > 0;
    const hasNarration = Boolean(p.narration && p.narration.trim());
    if (!hasDialogue && !hasNarration) {
      errors.push(`${label}: isi minimal satu dialog atau narasi.`);
    }
    p.dialogue.forEach((line, dIdx) => {
      if (!line.text || !line.text.trim()) {
        errors.push(`${label} dialog ${dIdx + 1}: teks dialog tidak boleh kosong.`);
      }
    });
  });

  const activeInteractions = input.interactions.filter((i) => i.isActive !== false);
  if (activeInteractions.length < 2 || activeInteractions.length > 3) {
    errors.push(
      `Jumlah titik interaktif aktif harus 2–3 (saat ini ${activeInteractions.length}).`
    );
  }

  activeInteractions.forEach((inter, idx) => {
    const label = `Titik interaktif ${idx + 1}`;
    if (!panelOrders.has(inter.afterPanelOrder)) {
      errors.push(`${label}: panel penempatan (${inter.afterPanelOrder}) tidak ditemukan di panel aktif.`);
    }
    if (!inter.question.trim()) {
      errors.push(`${label}: pertanyaan tidak boleh kosong.`);
    }
    if (!Array.isArray(inter.options) || inter.options.length < 3) {
      errors.push(`${label}: wajib memiliki minimal 3 pilihan jawaban.`);
    } else {
      const seenKeys = new Set<string>();
      const seenLabels = new Set<string>();
      let keyMatchCount = 0;
      inter.options.forEach((opt, oIdx) => {
        const k = String(opt.key ?? '').trim().toLowerCase();
        const l = String(opt.label ?? '').trim().toLowerCase();
        if (!k || !l) {
          errors.push(`${label} pilihan ${oIdx + 1}: kode dan teks pilihan tidak boleh kosong.`);
        }
        if (k && seenKeys.has(k)) {
          errors.push(`${label}: kode pilihan duplikat "${opt.key}".`);
        }
        if (l && seenLabels.has(l)) {
          errors.push(`${label}: teks pilihan duplikat "${opt.label}".`);
        }
        seenKeys.add(k);
        seenLabels.add(l);
        if (k && k === inter.correctOptionKey.trim().toLowerCase()) {
          keyMatchCount += 1;
        }
      });
      if (keyMatchCount !== 1) {
        errors.push(`${label}: kunci jawaban harus cocok tepat satu pilihan yang tersedia.`);
      }
    }
    if (!inter.explanation.trim()) {
      errors.push(`${label}: pembahasan tidak boleh kosong.`);
    }
  });

  return errors;
}

// ============================================================================
// OFFLINE PENDING ANSWER QUEUE
// ============================================================================

export function enqueuePendingComicAnswer(
  queue: ReadonlyArray<PendingComicAnswer>,
  nextItem: PendingComicAnswer
): PendingComicAnswer[] {
  const filtered = queue.filter((item) => item.interactionId !== nextItem.interactionId);
  return [...filtered, nextItem];
}

export function removePendingComicAnswer(
  queue: ReadonlyArray<PendingComicAnswer>,
  interactionId: string
): PendingComicAnswer[] {
  return queue.filter((item) => item.interactionId !== interactionId);
}

export function parsePendingComicQueue(raw: string | null): PendingComicAnswer[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PendingComicAnswer =>
        Boolean(item) &&
        typeof item.interactionId === 'string' &&
        typeof item.comicId === 'string' &&
        typeof item.chapterId === 'string' &&
        typeof item.optionKey === 'string'
    );
  } catch {
    return [];
  }
}

export function serializePendingComicQueue(queue: ReadonlyArray<PendingComicAnswer>): string {
  return JSON.stringify(queue);
}

export function detectOfflineError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    msg.includes('offline') ||
    msg.includes('load failed')
  );
}
