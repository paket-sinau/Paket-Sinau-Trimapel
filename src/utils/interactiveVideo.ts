import type {
  CheckpointStatus,
  InteractiveOption,
  ManagedCheckpointInput,
  PendingCheckpointAnswer,
  StudentCheckpointProgress,
  StudentVideoCheckpoint,
} from '../types/interactiveVideo';

export interface ParsedTimeResult {
  valid: boolean;
  seconds: number;
  error?: string;
}

/**
 * Formats integer seconds as MM:SS (e.g. 192 -> "03:12").
 * Negative or non-finite values safely clamp to "00:00".
 */
export function formatTimeMMSS(rawSeconds: number): string {
  if (!Number.isFinite(rawSeconds) || rawSeconds < 0) return '00:00';
  const total = Math.floor(rawSeconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Parses a MM:SS (or H:MM:SS) or plain non-negative integer seconds string.
 */
export function parseTimeMMSS(raw: string): ParsedTimeResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, seconds: 0, error: 'Waktu checkpoint wajib diisi (contoh: 01:30).' };
  }

  if (/^\d+$/.test(trimmed)) {
    const secs = Number(trimmed);
    if (!Number.isSafeInteger(secs) || secs < 0) {
      return { valid: false, seconds: 0, error: 'Detik tidak boleh negatif.' };
    }
    return { valid: true, seconds: secs };
  }

  const mmss = /^(\d{1,3}):([0-5]\d)$/.exec(trimmed);
  if (mmss) {
    const mins = Number(mmss[1]);
    const secs = Number(mmss[2]);
    return { valid: true, seconds: mins * 60 + secs };
  }

  const hmmss = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/.exec(trimmed);
  if (hmmss) {
    const hrs = Number(hmmss[1]);
    const mins = Number(hmmss[2]);
    const secs = Number(hmmss[3]);
    return { valid: true, seconds: hrs * 3600 + mins * 60 + secs };
  }

  return {
    valid: false,
    seconds: 0,
    error: 'Gunakan format MM:SS (contoh: 02:15), dengan detik 00–59.',
  };
}

/**
 * Maximum forward time jump considered "normal playback" (in seconds).
 * Seeking further than this skips past intermediate checkpoints cleanly
 * instead of popping up a stack of modals.
 */
export const NORMAL_PLAYBACK_MAX_DELTA_SECONDS = 4;

/**
 * Finds the next active, unanswered checkpoint crossed during normal forward playback.
 * Returns null if Focus Mode is active, playback moved backward, or the jump was a seek.
 */
export function findTriggeredCheckpoint(params: {
  checkpoints: StudentVideoCheckpoint[];
  prevTimeSeconds: number;
  currTimeSeconds: number;
  answeredIds: ReadonlySet<string>;
  skippedInSessionIds: ReadonlySet<string>;
  focusMode: boolean;
  maxDeltaSeconds?: number;
}): StudentVideoCheckpoint | null {
  const {
    checkpoints,
    prevTimeSeconds,
    currTimeSeconds,
    answeredIds,
    skippedInSessionIds,
    focusMode,
    maxDeltaSeconds = NORMAL_PLAYBACK_MAX_DELTA_SECONDS,
  } = params;

  if (focusMode) return null;
  if (!Number.isFinite(prevTimeSeconds) || !Number.isFinite(currTimeSeconds)) return null;

  const delta = currTimeSeconds - prevTimeSeconds;
  if (delta <= 0 || delta > maxDeltaSeconds) return null;

  const sorted = [...checkpoints]
    .filter((cp) => cp.isActive)
    .sort((a, b) => a.timestampSeconds - b.timestampSeconds);

  for (const cp of sorted) {
    if (answeredIds.has(cp.id) || skippedInSessionIds.has(cp.id)) continue;
    if (cp.timestampSeconds > prevTimeSeconds && cp.timestampSeconds <= currTimeSeconds) {
      return cp;
    }
  }
  return null;
}

/**
 * Detects unanswered active checkpoints jumped over when a student seeks forward
 * beyond `maxDeltaSeconds`.
 */
export function findSkippedBySeekCheckpoints(params: {
  checkpoints: StudentVideoCheckpoint[];
  prevTimeSeconds: number;
  currTimeSeconds: number;
  answeredIds: ReadonlySet<string>;
  maxDeltaSeconds?: number;
}): StudentVideoCheckpoint[] {
  const {
    checkpoints,
    prevTimeSeconds,
    currTimeSeconds,
    answeredIds,
    maxDeltaSeconds = NORMAL_PLAYBACK_MAX_DELTA_SECONDS,
  } = params;

  if (!Number.isFinite(prevTimeSeconds) || !Number.isFinite(currTimeSeconds)) return [];
  const delta = currTimeSeconds - prevTimeSeconds;
  if (delta <= maxDeltaSeconds) return [];

  return [...checkpoints]
    .filter(
      (cp) =>
        cp.isActive &&
        !answeredIds.has(cp.id) &&
        cp.timestampSeconds > prevTimeSeconds &&
        cp.timestampSeconds <= currTimeSeconds
    )
    .sort((a, b) => a.timestampSeconds - b.timestampSeconds);
}

/**
 * Returns true if playback is within the gentle 2-second glow window before `checkpoint`.
 */
export function isCheckpointApproaching(
  checkpointTimestampSeconds: number,
  currentTimeSeconds: number,
  leadSeconds = 2
): boolean {
  const diff = checkpointTimestampSeconds - currentTimeSeconds;
  return diff > 0 && diff <= leadSeconds;
}

export interface CheckpointChipDisplay {
  status: CheckpointStatus;
  label: string;
  chipClass: string;
  dotClass: string;
}

export function getCheckpointChipDisplay(
  progress?: StudentCheckpointProgress | null
): CheckpointChipDisplay {
  const status: CheckpointStatus = progress?.status ?? 'unanswered';
  switch (status) {
    case 'correct':
      return {
        status: 'correct',
        label: 'Tuntas',
        chipClass: 'border-emerald-300 bg-emerald-50 text-emerald-900',
        dotClass: 'bg-emerald-500 text-white',
      };
    case 'wrong':
      return {
        status: 'wrong',
        label: 'Belum tepat',
        chipClass: 'border-amber-300 bg-amber-50 text-amber-900',
        dotClass: 'bg-amber-400 text-amber-950',
      };
    case 'skipped':
      return {
        status: 'skipped',
        label: 'Dilewati',
        chipClass: 'border-dashed border-slate-400 bg-white/80 text-slate-700',
        dotClass: 'bg-slate-200 text-slate-700',
      };
    default:
      return {
        status: 'unanswered',
        label: 'Belum dijawab',
        chipClass: 'border-slate-300 bg-white/90 text-slate-700',
        dotClass: 'bg-slate-300 text-slate-700',
      };
  }
}

export interface CheckpointSummaryStats {
  total: number;
  masteredCount: number;
  wrongCount: number;
  skippedCount: number;
  unansweredCount: number;
  allMastered: boolean;
}

export function summarizeCheckpointProgress(
  checkpoints: StudentVideoCheckpoint[],
  progressByCheckpointId: Record<string, StudentCheckpointProgress | undefined>
): CheckpointSummaryStats {
  const active = checkpoints.filter((cp) => cp.isActive);
  let masteredCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let unansweredCount = 0;

  for (const cp of active) {
    const status = progressByCheckpointId[cp.id]?.status ?? 'unanswered';
    if (status === 'correct') masteredCount += 1;
    else if (status === 'wrong') wrongCount += 1;
    else if (status === 'skipped') skippedCount += 1;
    else unansweredCount += 1;
  }

  return {
    total: active.length,
    masteredCount,
    wrongCount,
    skippedCount,
    unansweredCount,
    allMastered: active.length > 0 && masteredCount === active.length,
  };
}

/**
 * Deterministic Fisher-Yates shuffle based on a string seed.
 * Used when a student taps "Coba Lagi" so option order rotates fairly
 * without needing or inspecting any answer key.
 */
export function shuffleOptionsDeterministically(
  options: InteractiveOption[],
  seed: string
): InteractiveOption[] {
  const copy = [...options];
  if (copy.length <= 1) return copy;

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextRand = () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    hash ^= hash >>> 16;
    return (hash >>> 0) / 4294967296;
  };

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ENCOURAGING_PRAISES = [
  'Tepat sekali!',
  'Kamu menangkap idenya!',
  'Hebat, ingatanmu kuat!',
  'Mantap, lanjut terus!',
  'Keren, fokusmu bagus!',
] as const;

export function getEncouragingPraise(seed: string | number): string {
  const raw = String(seed);
  let sum = 0;
  for (let i = 0; i < raw.length; i++) sum += raw.charCodeAt(i);
  return ENCOURAGING_PRAISES[sum % ENCOURAGING_PRAISES.length];
}

export interface QuickChallengeResultCopy {
  stars: 1 | 2 | 3;
  headline: string;
  subline: string;
}

/**
 * Mastery-focused, non-punitive feedback for Tantangan 60 Detik.
 * Never uses the word "Gagal", red failure language, or point deductions.
 */
export function computeQuickChallengeStars(
  correctCount: number,
  totalQuestions: number
): QuickChallengeResultCopy {
  const total = Math.max(1, Math.floor(totalQuestions));
  const correct = Math.max(0, Math.min(total, Math.floor(correctCount)));
  const ratio = correct / total;

  if (correct === total) {
    return {
      stars: 3,
      headline: `${correct} dari ${total} — Hebat!`,
      subline: 'Kamu menguasai ide utama bab ini. Mau coba paket acak baru?',
    };
  }
  if (ratio >= 0.6) {
    return {
      stars: 2,
      headline: `${correct} dari ${total} — Sedikit lagi!`,
      subline: 'Sudah sangat dekat! Baca pembahasannya sebentar, lalu coba lagi yuk.',
    };
  }
  return {
    stars: 1,
    headline: `${correct} dari ${total} — Terus berlatih!`,
    subline: 'Tidak apa-apa, ini waktu yang pas untuk mengulang poin penting di bab ini.',
  };
}

export interface CheckpointValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Shared validation for Admin Master & Teacher checkpoint creation/editing.
 */
export function validateCheckpointInput(
  input: ManagedCheckpointInput,
  options?: {
    existingActiveTimestamps?: number[];
    editingOriginalTimestamp?: number | null;
    maxDurationSeconds?: number | null;
  }
): CheckpointValidationResult {
  const errors: string[] = [];
  const existingActiveTimestamps = options?.existingActiveTimestamps ?? [];
  const editingOriginalTimestamp = options?.editingOriginalTimestamp ?? null;
  const maxDurationSeconds = options?.maxDurationSeconds ?? null;

  if (!Number.isInteger(input.timestampSeconds) || input.timestampSeconds < 0) {
    errors.push('Waktu checkpoint harus berupa bilangan detik bulat minimal 0.');
  } else if (
    maxDurationSeconds !== null &&
    Number.isFinite(maxDurationSeconds) &&
    maxDurationSeconds > 0 &&
    input.timestampSeconds > Math.floor(maxDurationSeconds)
  ) {
    errors.push(
      `Waktu checkpoint melebihi durasi video (${formatTimeMMSS(maxDurationSeconds)}).`
    );
  }

  if (input.isActive && Number.isInteger(input.timestampSeconds)) {
    const collides = existingActiveTimestamps.some(
      (ts) =>
        ts === input.timestampSeconds &&
        (editingOriginalTimestamp === null || ts !== editingOriginalTimestamp)
    );
    if (collides) {
      errors.push(
        `Sudah ada checkpoint aktif di detik ${formatTimeMMSS(input.timestampSeconds)} pada bab ini.`
      );
    }
  }

  if (!input.prompt.trim()) {
    errors.push('Pertanyaan checkpoint wajib diisi.');
  }
  if (!input.explanation.trim()) {
    errors.push('Pembahasan singkat (1–2 kalimat) wajib diisi.');
  }

  const trimmedOptions = input.options.map((opt) => ({
    key: opt.key.trim().toUpperCase(),
    label: opt.label.trim(),
  }));
  if (trimmedOptions.length < 2 || trimmedOptions.length > 5) {
    errors.push('Jumlah pilihan jawaban harus antara 2 sampai 5 opsi.');
  }
  if (trimmedOptions.some((opt) => !opt.key || !opt.label)) {
    errors.push('Semua pilihan jawaban wajib memiliki teks yang tidak kosong.');
  }
  const uniqueKeys = new Set(trimmedOptions.map((opt) => opt.key));
  if (uniqueKeys.size !== trimmedOptions.length) {
    errors.push('Kode pilihan jawaban tidak boleh ganda.');
  }

  const normalizedCorrect = input.correctOptionKey.trim().toUpperCase();
  if (!normalizedCorrect || !uniqueKeys.has(normalizedCorrect)) {
    errors.push('Pilih tepat satu kunci jawaban yang sesuai dengan opsi yang tersedia.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Pure helpers for managing offline pending checkpoint submissions.
 */
export function enqueuePendingCheckpointAnswer(
  queue: PendingCheckpointAnswer[],
  item: PendingCheckpointAnswer
): PendingCheckpointAnswer[] {
  const filtered = queue.filter((q) => q.checkpointId !== item.checkpointId);
  return [...filtered, item];
}

export function removePendingCheckpointAnswer(
  queue: PendingCheckpointAnswer[],
  checkpointId: string
): PendingCheckpointAnswer[] {
  return queue.filter((q) => q.checkpointId !== checkpointId);
}

export function parsePendingQueue(raw: string | null): PendingCheckpointAnswer[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PendingCheckpointAnswer =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.checkpointId === 'string' &&
        typeof item.chapterId === 'string' &&
        typeof item.selectedOptionKey === 'string' &&
        typeof item.savedAt === 'string'
    );
  } catch {
    return [];
  }
}

export function serializePendingQueue(queue: PendingCheckpointAnswer[]): string {
  return JSON.stringify(queue);
}

/**
 * Detects whether a device likely prefers lighter animations / low CPU overhead.
 */
export function isLowSpecHardware(concurrency?: number | null): boolean {
  if (typeof concurrency !== 'number' || !Number.isFinite(concurrency)) return false;
  return concurrency > 0 && concurrency <= 2;
}
