export type CheckpointStatus = 'unanswered' | 'correct' | 'wrong' | 'skipped';

export interface InteractiveOption {
  key: string;
  label: string;
}

/**
 * Student-facing checkpoint DTO.
 * IMPORTANT: Never includes `correctOptionKey` or `explanation` before submit.
 */
export interface StudentVideoCheckpoint {
  id: string;
  chapterId: string;
  schoolId: string | null;
  timestampSeconds: number;
  prompt: string;
  options: InteractiveOption[];
  isActive: boolean;
  sortOrder?: number;
}

export interface StudentCheckpointProgress {
  checkpointId: string;
  status: CheckpointStatus;
  attemptsCount: number;
  lastSelectedOptionKey: string | null;
  correctOptionKey: string | null;
  explanation: string | null;
  updatedAt: string | null;
}

export interface StudentVideoProgress {
  chapterId: string;
  lastPositionSeconds: number;
  durationSeconds: number | null;
  completed: boolean;
  focusMode: boolean | null;
  soundEnabled: boolean | null;
  reduceMotion: boolean | null;
  updatedAt: string | null;
}

export interface ChapterInteractivePayload {
  available: boolean;
  chapterId: string;
  checkpoints: StudentVideoCheckpoint[];
  progressByCheckpointId: Record<string, StudentCheckpointProgress>;
  videoProgress: StudentVideoProgress | null;
  activeBankQuestionCount: number;
  canStartQuickChallenge: boolean;
}

export interface UnlockedBadgeRef {
  id: string;
  name: string;
  description?: string;
  iconName: string;
  colorTheme: string;
  subject?: 'bahasa_indonesia' | 'matematika' | 'ipas';
}

export interface CheckpointSubmitResponse {
  checkpointId: string;
  isCorrect: boolean;
  correctOptionKey: string;
  explanation: string;
  status: CheckpointStatus;
  attemptsCount: number;
  newlyUnlockedBadges?: UnlockedBadgeRef[];
}

export interface QuickChallengeQuestion {
  id: string;
  prompt: string;
  options: InteractiveOption[];
  imageUrl?: string | null;
}

export interface QuickChallengeStartResponse {
  sessionId: string;
  chapterId: string;
  durationSeconds: number;
  questions: QuickChallengeQuestion[];
}

export interface QuickChallengeReviewItem {
  questionId: string;
  prompt: string;
  options: InteractiveOption[];
  selectedOptionKey: string | null;
  correctOptionKey: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  explanation: string;
}

export interface QuickChallengeSubmitResponse {
  sessionId: string;
  correctCount: number;
  totalQuestions: number;
  unansweredCount: number;
  stars: 1 | 2 | 3;
  review: QuickChallengeReviewItem[];
  newlyUnlockedBadges?: UnlockedBadgeRef[];
}

export interface ManagedVideoCheckpoint {
  id: string;
  chapterId: string;
  schoolId: string | null;
  timestampSeconds: number;
  prompt: string;
  options: InteractiveOption[];
  correctOptionKey: string;
  explanation: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ManagedCheckpointInput {
  timestampSeconds: number;
  prompt: string;
  options: InteractiveOption[];
  correctOptionKey: string;
  explanation: string;
  isActive: boolean;
}

export interface InteractiveStudentSummaryRow {
  studentId: string;
  studentName: string;
  className: string | null;
  videoCompleted: boolean;
  lastPositionSeconds: number;
  checkpointsMastered: number;
  checkpointsTotal: number;
  latestChallengeCorrect: number | null;
  latestChallengeTotal: number | null;
  latestChallengeAt: string | null;
}

export interface InteractiveChapterSummary {
  available: boolean;
  chapterId: string;
  totalStudents: number;
  studentsCompletedVideo: number;
  totalActiveCheckpoints: number;
  mostMissedCheckpoint: {
    checkpointId: string;
    timestampSeconds: number;
    prompt: string;
    wrongAttemptsCount: number;
  } | null;
  students: InteractiveStudentSummaryRow[];
}

export interface InteractivePreferences {
  focusMode: boolean;
  soundEnabled: boolean;
  reduceMotion: boolean;
}

export interface PendingCheckpointAnswer {
  checkpointId: string;
  chapterId: string;
  selectedOptionKey: string;
  savedAt: string;
}
