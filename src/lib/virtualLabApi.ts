import { apiRequest, ApiError } from './api';
import { sanitizeStudentLabPayload } from '../utils/virtualLab';
import type {
  ChapterVirtualLabPayload,
  LabTaskSubmitResponse,
  ManagedLabTask,
  ManagedLabTaskInput,
  VirtualLabChapterSummary,
} from '../types/virtualLab';

/**
 * Detects whether the virtual lab backend RPC/tables have not been installed yet
 * in Supabase so the UI honestly displays "Laboratorium bab ini sedang disiapkan".
 */
export function isVirtualLabUnavailableError(err: unknown): boolean {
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
    msg.includes('virtual_lab') ||
    msg.includes('lab_tasks') ||
    msg.includes('laboratorium')
  );
}

export async function fetchChapterVirtualLab(
  chapterId: string
): Promise<ChapterVirtualLabPayload> {
  const empty: ChapterVirtualLabPayload = {
    available: false,
    reason: 'backend_unavailable',
    chapterId,
    lab: null,
    tasks: [],
    progressByTaskId: {},
    completedTasksCount: 0,
    totalTasksCount: 0,
    labCompleted: false,
    labCompletedAt: null,
  };

  if (!chapterId) return empty;

  try {
    const res = await apiRequest<Partial<ChapterVirtualLabPayload>>(
      `/api/student/chapters/${encodeURIComponent(chapterId)}/lab`,
      { method: 'GET' }
    );
    const tasks = Array.isArray(res.tasks) ? res.tasks : [];
    const available = res.available !== false && Boolean(res.lab);
    const rawPayload: ChapterVirtualLabPayload = {
      available,
      reason: !available
        ? res.reason ?? 'not_registered'
        : tasks.length === 0
          ? 'no_tasks'
          : undefined,
      chapterId,
      lab: res.lab ?? null,
      tasks,
      progressByTaskId:
        res.progressByTaskId && typeof res.progressByTaskId === 'object'
          ? res.progressByTaskId
          : {},
      completedTasksCount: Number(res.completedTasksCount ?? 0),
      totalTasksCount: Number(res.totalTasksCount ?? tasks.length),
      labCompleted: Boolean(res.labCompleted),
      labCompletedAt: res.labCompletedAt ?? null,
    };

    // Defensive client-side sanitization: guarantees no expectedState or pre-completion explanation leaks
    return sanitizeStudentLabPayload(rawPayload);
  } catch (err) {
    if (isVirtualLabUnavailableError(err)) {
      return empty;
    }
    return empty;
  }
}

export async function submitVirtualLabTask(
  taskId: string,
  statePayload: Record<string, unknown>
): Promise<LabTaskSubmitResponse> {
  return apiRequest<LabTaskSubmitResponse>(
    `/api/student/lab-tasks/${encodeURIComponent(taskId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ state: statePayload }),
    }
  );
}

// === ADMIN MASTER & TEACHER VIRTUAL LAB MANAGEMENT ===

export type LabManagerRole = 'admin' | 'teacher';

function managerTasksPath(role: LabManagerRole, chapterId: string): string {
  return `/api/${role}/chapters/${encodeURIComponent(chapterId)}/lab-tasks`;
}

export async function listManagedLabTasks(
  role: LabManagerRole,
  chapterId: string
): Promise<{
  available: boolean;
  lab: {
    id: string;
    chapterId: string;
    simKey: string;
    family: string;
    title: string;
    shortGoal: string;
    isActive: boolean;
  } | null;
  tasks: ManagedLabTask[];
  message?: string;
}> {
  try {
    const res = await apiRequest<{
      lab?: {
        id: string;
        chapterId: string;
        simKey: string;
        family: string;
        title: string;
        shortGoal: string;
        isActive: boolean;
      } | null;
      tasks?: ManagedLabTask[];
    }>(managerTasksPath(role, chapterId), { method: 'GET' });
    return {
      available: true,
      lab: res.lab ?? null,
      tasks: Array.isArray(res.tasks) ? res.tasks : [],
    };
  } catch (err) {
    if (isVirtualLabUnavailableError(err)) {
      return {
        available: false,
        lab: null,
        tasks: [],
        message:
          'Tabel Laboratorium Maya belum terpasang di Supabase. Jalankan SQL Tahap 5 Gelombang 0 terlebih dahulu.',
      };
    }
    throw err;
  }
}

export async function createManagedLabTask(
  role: LabManagerRole,
  chapterId: string,
  input: ManagedLabTaskInput
): Promise<ManagedLabTask> {
  const res = await apiRequest<{ task: ManagedLabTask }>(
    managerTasksPath(role, chapterId),
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.task;
}

export async function updateManagedLabTask(
  role: LabManagerRole,
  taskId: string,
  input: Partial<ManagedLabTaskInput>
): Promise<ManagedLabTask> {
  const res = await apiRequest<{ task: ManagedLabTask }>(
    `/api/${role}/lab-tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.task;
}

export async function deactivateManagedLabTask(
  role: LabManagerRole,
  taskId: string
): Promise<void> {
  await apiRequest(
    `/api/${role}/lab-tasks/${encodeURIComponent(taskId)}`,
    { method: 'DELETE' }
  );
}

export async function fetchVirtualLabChapterSummary(
  role: LabManagerRole,
  chapterId: string,
  classId?: string | null
): Promise<VirtualLabChapterSummary> {
  const query = classId && classId !== 'all' ? `?classId=${encodeURIComponent(classId)}` : '';
  try {
    const res = await apiRequest<VirtualLabChapterSummary>(
      `/api/${role}/chapters/${encodeURIComponent(chapterId)}/lab-summary${query}`,
      { method: 'GET' }
    );
    return {
      ...res,
      available: res.available !== false,
      students: Array.isArray(res.students) ? res.students : [],
    };
  } catch (err) {
    if (isVirtualLabUnavailableError(err)) {
      return {
        available: false,
        chapterId,
        simKey: null,
        labTitle: null,
        totalStudents: 0,
        studentsCompletedLab: 0,
        totalActiveTasks: 0,
        students: [],
      };
    }
    throw err;
  }
}
