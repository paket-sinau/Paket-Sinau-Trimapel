import { normalizeSubjectKey, type SubjectKey } from '../types/domain';

export type ExamPackageStatus = 'draft' | 'aktif' | 'selesai' | 'arsip';

export interface ExamPackageFormInput {
  subject?: SubjectKey | string;
  title?: string;
  description?: string | null;
  instructions?: string | null;
  category?: string | null;
  durationMinutes?: number | string | null;
  status?: ExamPackageStatus | string;
  accessMode?: 'gratis' | 'token' | string;
  maxAttempts?: number | string | null;
  isGlobal?: boolean;
  randomizeQuestions?: boolean;
  randomizeOptions?: boolean;
  allowReviewAfterSubmit?: boolean;
  questionIds?: string[];
}

export interface NormalizedExamPackagePayload {
  subject: SubjectKey;
  title: string;
  description: string | null;
  instructions: string;
  category: string;
  durationMinutes: number;
  status: ExamPackageStatus;
  accessMode: 'gratis' | 'token';
  maxAttempts: number | null;
  isGlobal: boolean;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  allowReviewAfterSubmit: boolean;
  questionIds?: string[];
}

const VALID_STATUSES: ReadonlySet<string> = new Set(['draft', 'aktif', 'selesai', 'arsip']);

export function normalizeExamPackageStatus(raw: unknown, fallback: ExamPackageStatus = 'aktif'): ExamPackageStatus {
  const s = typeof raw === 'string' ? raw.trim() : '';
  return VALID_STATUSES.has(s) ? (s as ExamPackageStatus) : fallback;
}

export function validateAndNormalizeExamPackageInput(
  input: ExamPackageFormInput
): { error: string | null; payload: NormalizedExamPackagePayload | null } {
  const cleanTitle = (input.title ?? '').trim();
  if (!cleanTitle) {
    return { error: 'Nama paket ujian wajib diisi.', payload: null };
  }

  const rawDuration = input.durationMinutes === '' || input.durationMinutes === null || input.durationMinutes === undefined
    ? NaN
    : Number(input.durationMinutes);
  if (!Number.isFinite(rawDuration) || rawDuration < 1 || rawDuration > 600) {
    return {
      error: 'Durasi pengerjaan ujian harus antara 1 hingga 600 menit.',
      payload: null,
    };
  }
  const cleanDuration = Math.round(rawDuration);

  let cleanMaxAttempts: number | null = null;
  if (input.maxAttempts !== undefined && input.maxAttempts !== null && String(input.maxAttempts).trim() !== '') {
    const parsedAttempts = Number(input.maxAttempts);
    if (!Number.isFinite(parsedAttempts) || parsedAttempts < 1) {
      return {
        error: 'Batas pengerjaan harus berupa angka minimal 1 atau dikosongkan.',
        payload: null,
      };
    }
    cleanMaxAttempts = Math.floor(parsedAttempts);
  }

  const cleanDescription = input.description && input.description.trim() ? input.description.trim() : null;
  const cleanInstructions =
    input.instructions && input.instructions.trim()
      ? input.instructions.trim()
      : 'Bacalah setiap soal dengan teliti sebelum memilih jawaban.';

  const payload: NormalizedExamPackagePayload = {
    subject: normalizeSubjectKey(input.subject),
    title: cleanTitle,
    description: cleanDescription,
    instructions: cleanInstructions,
    category: input.category && input.category.trim() ? input.category.trim() : 'Simulasi TKA',
    durationMinutes: cleanDuration,
    status: normalizeExamPackageStatus(input.status, 'aktif'),
    accessMode: input.accessMode === 'token' ? 'token' : 'gratis',
    maxAttempts: cleanMaxAttempts,
    isGlobal: Boolean(input.isGlobal),
    randomizeQuestions: Boolean(input.randomizeQuestions),
    randomizeOptions: Boolean(input.randomizeOptions),
    allowReviewAfterSubmit: input.allowReviewAfterSubmit !== false,
  };

  if (Array.isArray(input.questionIds)) {
    payload.questionIds = Array.from(new Set(input.questionIds.map((id) => String(id).trim()).filter(Boolean)));
  }

  return { error: null, payload };
}
