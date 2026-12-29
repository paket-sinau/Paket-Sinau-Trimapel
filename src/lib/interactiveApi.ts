import { apiRequest, ApiError } from './api';
import type {
  ChapterInteractivePayload,
  CheckpointSubmitResponse,
  InteractiveChapterSummary,
  ManagedCheckpointInput,
  ManagedVideoCheckpoint,
  QuickChallengeStartResponse,
  QuickChallengeSubmitResponse,
} from '../types/interactiveVideo';

/**
 * Checks whether an error indicates the interactive video backend RPC/tables
 * have not been installed yet in Supabase, so the UI can silently fall back
 * to the standard chapter video without showing scary error banners.
 */
export function isInteractiveFeatureUnavailableError(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false;
  if (err.status === 404 || err.status === 501) return true;
  const msg = (err.message || '').toLowerCase();
  return (
    msg.includes('route tidak ditemukan') ||
    msg.includes('endpoint tidak ditemukan') ||
    msg.includes('not found') ||
    msg.includes('does not exist') ||
    msg.includes('belum tersedia') ||
    msg.includes('belum didukung') ||
    msg.includes('video_checkpoints') ||
    msg.includes('video_watch_progress') ||
    msg.includes('quick_challenge')
  );
}

export function isLikelyNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  if (err instanceof TypeError) return true;
  const msg = ((err as Error | null)?.message || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('koneksi') ||
    msg.includes('timeout') ||
    msg.includes('offline')
  );
}

export async function fetchChapterInteractiveData(
  chapterId: string
): Promise<ChapterInteractivePayload> {
  const empty: ChapterInteractivePayload = {
    available: false,
    chapterId,
    checkpoints: [],
    progressByCheckpointId: {},
    videoProgress: null,
    activeBankQuestionCount: 0,
    canStartQuickChallenge: false,
  };

  if (!chapterId) return empty;

  try {
    const res = await apiRequest<Partial<ChapterInteractivePayload>>(
      `/api/student/chapters/${encodeURIComponent(chapterId)}/interactive`,
      { method: 'GET' }
    );
    const checkpoints = Array.isArray(res.checkpoints) ? res.checkpoints : [];
    const activeBankQuestionCount = Number(res.activeBankQuestionCount ?? 0);
    return {
      available: res.available !== false,
      chapterId,
      checkpoints,
      progressByCheckpointId:
        res.progressByCheckpointId && typeof res.progressByCheckpointId === 'object'
          ? res.progressByCheckpointId
          : {},
      videoProgress: res.videoProgress ?? null,
      activeBankQuestionCount,
      canStartQuickChallenge: Boolean(res.canStartQuickChallenge ?? activeBankQuestionCount >= 3),
    };
  } catch (err) {
    if (isInteractiveFeatureUnavailableError(err)) {
      return empty;
    }
    // Fail gracefully for missing/uninstalled Stage 1 SQL so chapter view keeps working
    return empty;
  }
}

export async function submitVideoCheckpointAnswer(
  checkpointId: string,
  selectedOptionKey: string
): Promise<CheckpointSubmitResponse> {
  return apiRequest<CheckpointSubmitResponse>(
    `/api/student/video-checkpoints/${encodeURIComponent(checkpointId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ selectedOptionKey }),
    }
  );
}

export async function markVideoCheckpointSkipped(checkpointId: string): Promise<void> {
  try {
    await apiRequest(
      `/api/student/video-checkpoints/${encodeURIComponent(checkpointId)}/skip`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  } catch {
    // Non-blocking best-effort skip persistence
  }
}

export async function saveVideoWatchProgress(
  chapterId: string,
  payload: {
    lastPositionSeconds: number;
    durationSeconds?: number | null;
    completed?: boolean;
    focusMode?: boolean;
    soundEnabled?: boolean;
    reduceMotion?: boolean;
  }
): Promise<void> {
  try {
    await apiRequest(
      `/api/student/chapters/${encodeURIComponent(chapterId)}/video-progress`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  } catch {
    // Non-blocking best-effort watch position & prefs sync
  }
}

export async function startQuickChallenge(
  chapterId: string
): Promise<QuickChallengeStartResponse> {
  return apiRequest<QuickChallengeStartResponse>(
    `/api/student/chapters/${encodeURIComponent(chapterId)}/quick-challenge/start`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export async function submitQuickChallenge(
  sessionId: string,
  payload: {
    answers: Array<{ questionId: string; selectedOptionKey: string | null }>;
    elapsedSeconds: number;
    timedOut: boolean;
  }
): Promise<QuickChallengeSubmitResponse> {
  return apiRequest<QuickChallengeSubmitResponse>(
    `/api/student/quick-challenges/${encodeURIComponent(sessionId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

// === ADMIN MASTER & TEACHER CHECKPOINT MANAGEMENT ===

export type CheckpointManagerRole = 'admin' | 'teacher';

function managerBasePath(role: CheckpointManagerRole, chapterId: string): string {
  return `/api/${role}/chapters/${encodeURIComponent(chapterId)}/video-checkpoints`;
}

export async function listManagedCheckpoints(
  role: CheckpointManagerRole,
  chapterId: string
): Promise<{
  available: boolean;
  checkpoints: ManagedVideoCheckpoint[];
  videoUrl?: string | null;
  videoTitle?: string | null;
  message?: string;
}> {
  try {
    const res = await apiRequest<{
      checkpoints?: ManagedVideoCheckpoint[];
      videoUrl?: string | null;
      videoTitle?: string | null;
    }>(managerBasePath(role, chapterId), { method: 'GET' });
    return {
      available: true,
      checkpoints: Array.isArray(res.checkpoints) ? res.checkpoints : [],
      videoUrl: res.videoUrl ?? null,
      videoTitle: res.videoTitle ?? null,
    };
  } catch (err) {
    if (isInteractiveFeatureUnavailableError(err)) {
      return {
        available: false,
        checkpoints: [],
        message: 'Tabel checkpoint video belum terpasang di Supabase. Jalankan SQL Tahap 1 terlebih dahulu.',
      };
    }
    throw err;
  }
}

export async function createManagedCheckpoint(
  role: CheckpointManagerRole,
  chapterId: string,
  input: ManagedCheckpointInput
): Promise<ManagedVideoCheckpoint> {
  const res = await apiRequest<{ checkpoint: ManagedVideoCheckpoint }>(
    managerBasePath(role, chapterId),
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.checkpoint;
}

export async function updateManagedCheckpoint(
  role: CheckpointManagerRole,
  checkpointId: string,
  input: Partial<ManagedCheckpointInput>
): Promise<ManagedVideoCheckpoint> {
  const res = await apiRequest<{ checkpoint: ManagedVideoCheckpoint }>(
    `/api/${role}/video-checkpoints/${encodeURIComponent(checkpointId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.checkpoint;
}

export async function deactivateManagedCheckpoint(
  role: CheckpointManagerRole,
  checkpointId: string
): Promise<void> {
  await apiRequest(
    `/api/${role}/video-checkpoints/${encodeURIComponent(checkpointId)}`,
    { method: 'DELETE' }
  );
}

export async function fetchInteractiveChapterSummary(
  role: CheckpointManagerRole,
  chapterId: string,
  classId?: string | null
): Promise<InteractiveChapterSummary> {
  const query = classId && classId !== 'all' ? `?classId=${encodeURIComponent(classId)}` : '';
  try {
    const res = await apiRequest<InteractiveChapterSummary>(
      `/api/${role}/chapters/${encodeURIComponent(chapterId)}/interactive-summary${query}`,
      { method: 'GET' }
    );
    return {
      ...res,
      available: res.available !== false,
      students: Array.isArray(res.students) ? res.students : [],
    };
  } catch (err) {
    if (isInteractiveFeatureUnavailableError(err)) {
      return {
        available: false,
        chapterId,
        totalStudents: 0,
        studentsCompletedVideo: 0,
        totalActiveCheckpoints: 0,
        mostMissedCheckpoint: null,
        students: [],
      };
    }
    throw err;
  }
}
