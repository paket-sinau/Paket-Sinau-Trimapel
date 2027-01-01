export type ComicCharacterKey = 'sasa' | 'dika' | 'kiko' | 'pedagang' | 'dokter';

export type ComicExpression = 'senang' | 'bingung' | 'kaget' | 'berpikir' | 'bangga';

export type ComicPose = 'berdiri' | 'menunjuk' | 'memegang';

export type ComicBackgroundKey =
  | 'pasar_pagi'
  | 'kios_hewan'
  | 'kebun_binatang_mini'
  | 'pos_kesehatan'
  | 'jalan_pulang'
  | 'tepi_sungai'
  | 'rumah_sore';

export type ComicInteractionType = 'single_choice';

export type ComicInteractionStatus = 'unanswered' | 'correct' | 'wrong' | 'skipped';

export type ComicUnavailableReason =
  | 'backend_unavailable'
  | 'not_registered'
  | 'no_comic'
  | 'no_panels';

export interface ComicDialogueLine {
  speaker: ComicCharacterKey;
  speakerLabel?: string;
  text: string;
  expression?: ComicExpression;
  pose?: ComicPose;
  side?: 'left' | 'right' | 'center';
}

export interface ComicOption {
  key: string;
  label: string;
}

export interface InteractiveComicMeta {
  id: string;
  chapterId: string;
  schoolId: string | null;
  comicKey: string;
  title: string;
  summary: string;
  isActive: boolean;
}

export interface ComicPanel {
  id: string;
  comicId: string;
  orderIndex: number;
  sceneKey: string;
  title: string;
  narration: string | null;
  closingNarration: string | null;
  soundText: string | null;
  dialogue: ComicDialogueLine[];
  isActive: boolean;
}

/**
 * Student-safe interaction DTO: NEVER contains correctOptionKey, hint, or explanation
 * before the student answers correctly.
 */
export interface StudentComicInteraction {
  id: string;
  comicId: string;
  afterPanelOrder: number;
  orderIndex: number;
  interactionType: ComicInteractionType;
  promptCharacter: ComicCharacterKey;
  promptExpression: ComicExpression;
  question: string;
  options: ComicOption[];
  isActive: boolean;
}

/**
 * Full interaction DTO for Admin Master / Guru management only.
 */
export interface ManagedComicInteraction extends StudentComicInteraction {
  correctOptionKey: string;
  hint: string;
  explanation: string;
}

export interface StudentComicProgress {
  comicId: string;
  lastPanelOrder: number;
  maxPanelOrder: number;
  completed: boolean;
  completedAt: string | null;
  updatedAt: string | null;
}

export interface StudentComicInteractionProgress {
  interactionId: string;
  status: ComicInteractionStatus;
  attemptsCount: number;
  lastOptionKey: string | null;
  explanation: string | null;
  answeredAt: string | null;
  updatedAt: string | null;
}

export interface ChapterComicPayload {
  available: boolean;
  reason?: ComicUnavailableReason;
  chapterId: string;
  comic: InteractiveComicMeta | null;
  panels: ComicPanel[];
  interactions: StudentComicInteraction[];
  progress: StudentComicProgress | null;
  interactionProgressById: Record<string, StudentComicInteractionProgress>;
  masteredInteractionsCount: number;
  totalInteractionsCount: number;
  comicCompleted: boolean;
  comicCompletedAt: string | null;
}

export interface ComicInteractionSubmitResponse {
  interactionId: string;
  status: ComicInteractionStatus;
  isCorrect: boolean;
  attemptsCount: number;
  feedback: string;
  hint: string | null;
  explanation: string | null;
  masteredInteractionsCount: number;
  totalInteractionsCount: number;
  comicCompleted: boolean;
  comicCompletedAt: string | null;
  newlyUnlockedBadges: string[];
}

export interface ComicProgressSaveResponse {
  lastPanelOrder: number;
  maxPanelOrder: number;
  comicCompleted: boolean;
  comicCompletedAt: string | null;
}

export interface PendingComicAnswer {
  interactionId: string;
  comicId: string;
  chapterId: string;
  optionKey: string;
  savedAt: string;
}

export interface ManagedComicBundle {
  comic: InteractiveComicMeta;
  panels: ComicPanel[];
  interactions: ManagedComicInteraction[];
}

export interface ManagedComicInput {
  comicKey: string;
  title: string;
  summary: string;
  isActive: boolean;
  panels: Array<{
    id?: string;
    orderIndex: number;
    sceneKey: string;
    title: string;
    narration: string | null;
    closingNarration: string | null;
    soundText: string | null;
    dialogue: ComicDialogueLine[];
    isActive: boolean;
  }>;
  interactions: Array<{
    id?: string;
    afterPanelOrder: number;
    orderIndex: number;
    interactionType: ComicInteractionType;
    promptCharacter: ComicCharacterKey;
    promptExpression: ComicExpression;
    question: string;
    options: ComicOption[];
    correctOptionKey: string;
    hint: string;
    explanation: string;
    isActive: boolean;
  }>;
}

export interface ComicStudentSummaryRow {
  studentId: string;
  studentName: string;
  className: string | null;
  lastPanelOrder: number;
  maxPanelOrder: number;
  masteredInteractionsCount: number;
  completed: boolean;
  completedAt: string | null;
  updatedAt: string | null;
}

export interface ComicMostMissedInteraction {
  interactionId: string;
  orderIndex: number;
  afterPanelOrder: number;
  question: string;
  wrongCount: number;
  totalAttempts: number;
}

export interface ComicChapterSummary {
  available: boolean;
  chapterId: string;
  comicId: string | null;
  comicKey: string | null;
  comicTitle: string | null;
  totalPanels: number;
  totalInteractions: number;
  totalStudents: number;
  studentsCompletedComic: number;
  students: ComicStudentSummaryRow[];
  mostMissedInteractions: ComicMostMissedInteraction[];
}

export type ComicStoryStep =
  | {
      kind: 'panel';
      key: string;
      panel: ComicPanel;
      panelNumber: number;
      totalPanels: number;
      hasInteractionAfter: boolean;
    }
  | {
      kind: 'interaction';
      key: string;
      interaction: StudentComicInteraction;
      parentPanelOrder: number;
      panelNumber: number;
      totalPanels: number;
    };
