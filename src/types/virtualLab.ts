import type { UnlockedBadgeRef } from './interactiveVideo';

export type LabSubjectKey = 'matematika' | 'ipas';

export type LabFamilyCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type LabTaskStatus = 'not_started' | 'wrong' | 'correct';

export interface LabChoiceOption {
  key: string;
  label: string;
}

/**
 * State shape for Family A — Lab Pecahan Senilai (Matematika Bab 1).
 */
export interface FractionLabState {
  family: 'A';
  parts: number; // 2 | 4 | 6 | 8
  shadedCount: number; // 0..parts
  shadedIndices: number[]; // sorted 0-based indices
  combinedMode: boolean; // true after pressing Gabungkan
  hasCut: boolean; // true after student changes parts count
}

export type MatterPhase = 'padat' | 'cair' | 'gas';
export type PhaseEventCard = 'es_air' | 'tutup_dingin' | 'kapur_barus';

/**
 * State shape for Family B/E — Lab Perubahan Wujud Zat (IPAS Bab 4).
 */
export interface PhaseChangeLabState {
  family: 'B/E';
  temperatureC: number; // -10..120
  phase: MatterPhase;
  eventCard: PhaseEventCard;
  heatedOrCooled: boolean;
  condensationObserved: boolean;
  sublimationDays: number; // 0..14
  selectedChoiceKey: string | null;
}

export type VirtualLabStatePayload = FractionLabState | PhaseChangeLabState | Record<string, unknown>;

/**
 * Student-facing lab task DTO.
 * IMPORTANT: Never contains `expectedState`, `hint`, or `explanation` before completion.
 */
export interface StudentLabTask {
  id: string;
  labId: string;
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  isActive: boolean;
}

export interface StudentLabTaskProgress {
  taskId: string;
  status: LabTaskStatus;
  attemptsCount: number;
  lastSubmittedState: Record<string, unknown> | null;
  completedAt: string | null;
  explanation: string | null; // ONLY returned by server when status === 'correct'
  updatedAt: string | null;
}

export interface StudentVirtualLabMeta {
  id: string;
  chapterId: string;
  subject: LabSubjectKey;
  simKey: string;
  family: string;
  title: string;
  shortGoal: string;
  isActive: boolean;
}

export interface ChapterVirtualLabPayload {
  available: boolean;
  reason?: 'backend_unavailable' | 'not_registered' | 'subject_not_applicable' | 'no_tasks';
  chapterId: string;
  lab: StudentVirtualLabMeta | null;
  tasks: StudentLabTask[];
  progressByTaskId: Record<string, StudentLabTaskProgress>;
  completedTasksCount: number;
  totalTasksCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
}

export interface LabTaskSubmitResponse {
  taskId: string;
  isCorrect: boolean;
  status: LabTaskStatus;
  attemptsCount: number;
  feedback: string;
  hint: string | null; // general hint only on wrong attempt, never leaks exact answer
  explanation: string | null; // returned ONLY when isCorrect === true
  completedAt: string | null;
  completedTasksCount: number;
  totalTasksCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
  newlyUnlockedBadges?: UnlockedBadgeRef[];
}

export interface ManagedLabTask {
  id: string;
  labId: string;
  chapterId: string;
  schoolId: string | null;
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  expectedState: Record<string, unknown>;
  hint: string | null;
  explanation: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ManagedLabTaskInput {
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  expectedState: Record<string, unknown>;
  hint?: string | null;
  explanation: string;
  isActive: boolean;
}

export interface LabStudentSummaryRow {
  studentId: string;
  studentName: string;
  className: string | null;
  completedTasksCount: number;
  totalTasksCount: number;
  totalAttemptsCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
}

export interface VirtualLabChapterSummary {
  available: boolean;
  chapterId: string;
  simKey: string | null;
  labTitle: string | null;
  totalStudents: number;
  studentsCompletedLab: number;
  totalActiveTasks: number;
  students: LabStudentSummaryRow[];
}
