import { apiRequest, ApiError } from './api';
import {
  enqueuePendingComicAnswer,
  parsePendingComicQueue,
  removePendingComicAnswer,
  sanitizeStudentComicPayload,
  serializePendingComicQueue,
} from '../utils/comic';
import type {
  ChapterComicPayload,
  ComicChapterSummary,
  ComicInteractionSubmitResponse,
  ComicProgressSaveResponse,
  ManagedComicBundle,
  ManagedComicInput,
  PendingComicAnswer,
} from '../types/comic';

export function isComicUnavailableError(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false;
  if (err.status === 404 || err.status === 501) return true;
  const msg = (err.message || '').toLowerCase();
  return (
    msg.includes('route tidak ditemukan') ||
    msg.includes('endpoint tidak ditemukan') ||
    msg.includes('not found') ||
    msg.includes('does not exist') ||
    msg.includes('belum tersedia') ||
    msg.includes('interactive_comics') ||
    msg.includes('comic_panels') ||
    msg.includes('comic_interactions') ||
    msg.includes('komik')
  );
}

export async function fetchChapterComic(chapterId: string): Promise<ChapterComicPayload> {
  const empty: ChapterComicPayload = {
    available: false,
    reason: 'backend_unavailable',
    chapterId,
    comic: null,
    panels: [],
    interactions: [],
    progress: null,
    interactionProgressById: {},
    masteredInteractionsCount: 0,
    totalInteractionsCount: 0,
    comicCompleted: false,
    comicCompletedAt: null,
  };

  if (!chapterId) return empty;

  try {
    const res = await apiRequest<Partial<ChapterComicPayload>>(
      `/api/student/chapters/${encodeURIComponent(chapterId)}/comic`,
      { method: 'GET' }
    );
    const panels = Array.isArray(res.panels) ? res.panels : [];
    const interactions = Array.isArray(res.interactions) ? res.interactions : [];
    const available = res.available !== false && Boolean(res.comic);

    return sanitizeStudentComicPayload({
      available,
      reason: !available
        ? res.reason ?? 'no_comic'
        : panels.length === 0
          ? 'no_panels'
          : undefined,
      chapterId,
      comic: res.comic ?? null,
      panels,
      interactions,
      progress: res.progress ?? null,
      interactionProgressById:
        res.interactionProgressById && typeof res.interactionProgressById === 'object'
          ? res.interactionProgressById
          : {},
      masteredInteractionsCount: Number(res.masteredInteractionsCount ?? 0),
      totalInteractionsCount: Number(res.totalInteractionsCount ?? interactions.length),
      comicCompleted: Boolean(res.comicCompleted),
      comicCompletedAt: res.comicCompletedAt ?? null,
    });
  } catch (err) {
    if (isComicUnavailableError(err)) {
      return empty;
    }
    return empty;
  }
}

export async function saveStudentComicProgress(
  comicId: string,
  lastPanelOrder: number
): Promise<ComicProgressSaveResponse> {
  return apiRequest<ComicProgressSaveResponse>(
    `/api/student/comics/${encodeURIComponent(comicId)}/progress`,
    {
      method: 'POST',
      body: JSON.stringify({ lastPanelOrder }),
    }
  );
}

export async function submitComicInteractionAnswer(
  interactionId: string,
  payload: { optionKey?: string; skipped?: boolean }
): Promise<ComicInteractionSubmitResponse> {
  return apiRequest<ComicInteractionSubmitResponse>(
    `/api/student/comic-interactions/${encodeURIComponent(interactionId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export type ComicManagerRole = 'admin' | 'teacher';

export async function listManagedComics(
  role: ComicManagerRole,
  chapterId: string
): Promise<{
  available: boolean;
  comics: ManagedComicBundle[];
  message?: string;
}> {
  try {
    const res = await apiRequest<{ comics?: ManagedComicBundle[] }>(
      `/api/${role}/chapters/${encodeURIComponent(chapterId)}/comics`,
      { method: 'GET' }
    );
    return {
      available: true,
      comics: Array.isArray(res.comics) ? res.comics : [],
    };
  } catch (err) {
    if (isComicUnavailableError(err)) {
      return {
        available: false,
        comics: [],
        message:
          'Tabel Komik Interaktif belum terpasang di Supabase. Jalankan file supabase/sql/komik_interaktif_stage1.sql terlebih dahulu.',
      };
    }
    throw err;
  }
}

export async function createManagedComic(
  role: ComicManagerRole,
  chapterId: string,
  input: ManagedComicInput
): Promise<ManagedComicBundle> {
  const res = await apiRequest<{ bundle: ManagedComicBundle }>(
    `/api/${role}/chapters/${encodeURIComponent(chapterId)}/comics`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.bundle;
}

export async function updateManagedComic(
  role: ComicManagerRole,
  comicId: string,
  input: ManagedComicInput
): Promise<ManagedComicBundle> {
  const res = await apiRequest<{ bundle: ManagedComicBundle }>(
    `/api/${role}/comics/${encodeURIComponent(comicId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.bundle;
}

export async function deactivateManagedComic(
  role: ComicManagerRole,
  comicId: string
): Promise<void> {
  await apiRequest(`/api/${role}/comics/${encodeURIComponent(comicId)}`, {
    method: 'DELETE',
  });
}

export async function fetchComicChapterSummary(
  role: ComicManagerRole,
  chapterId: string,
  classId?: string | null
): Promise<ComicChapterSummary> {
  const query = classId && classId !== 'all' ? `?classId=${encodeURIComponent(classId)}` : '';
  try {
    const res = await apiRequest<ComicChapterSummary>(
      `/api/${role}/chapters/${encodeURIComponent(chapterId)}/comic-summary${query}`,
      { method: 'GET' }
    );
    return {
      ...res,
      available: res.available !== false,
      students: Array.isArray(res.students) ? res.students : [],
      mostMissedInteractions: Array.isArray(res.mostMissedInteractions)
        ? res.mostMissedInteractions
        : [],
    };
  } catch (err) {
    if (isComicUnavailableError(err)) {
      return {
        available: false,
        chapterId,
        comicId: null,
        comicKey: null,
        comicTitle: null,
        totalPanels: 0,
        totalInteractions: 0,
        totalStudents: 0,
        studentsCompletedComic: 0,
        students: [],
        mostMissedInteractions: [],
      };
    }
    throw err;
  }
}

// ============================================================================
// LOCAL OFFLINE PENDING ANSWER STORAGE
// ============================================================================

function comicPendingKey(userId: string): string {
  return `ps_comic_pending_v1:${userId}`;
}

export function loadPendingComicQueue(
  userId: string | null | undefined,
  chapterId?: string
): PendingComicAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const all = parsePendingComicQueue(window.localStorage.getItem(comicPendingKey(userId)));
    return chapterId ? all.filter((item) => item.chapterId === chapterId) : all;
  } catch {
    return [];
  }
}

export function savePendingComicAnswerLocal(
  userId: string | null | undefined,
  item: PendingComicAnswer
): PendingComicAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const current = parsePendingComicQueue(window.localStorage.getItem(comicPendingKey(userId)));
    const next = enqueuePendingComicAnswer(current, item);
    window.localStorage.setItem(comicPendingKey(userId), serializePendingComicQueue(next));
    return next;
  } catch {
    return [];
  }
}

export function removePendingComicAnswerLocal(
  userId: string | null | undefined,
  interactionId: string
): PendingComicAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const current = parsePendingComicQueue(window.localStorage.getItem(comicPendingKey(userId)));
    const next = removePendingComicAnswer(current, interactionId);
    window.localStorage.setItem(comicPendingKey(userId), serializePendingComicQueue(next));
    return next;
  } catch {
    return [];
  }
}
