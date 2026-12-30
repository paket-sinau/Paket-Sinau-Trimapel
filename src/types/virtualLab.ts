import type { UnlockedBadgeRef } from './interactiveVideo';

export type LabSubjectKey = 'matematika' | 'ipas';

export type LabFamilyCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type LabTaskStatus = 'not_started' | 'wrong' | 'correct';

export interface LabChoiceOption {
  key: string;
  label: string;
}

/** Family A — Lab Pecahan Senilai (Matematika Bab 1). */
export interface FractionLabState {
  family: 'A';
  parts: number; // 2 | 4 | 6 | 8
  shadedCount: number; // 0..parts
  shadedIndices: number[];
  combinedMode: boolean;
  hasCut: boolean;
}

export type MatterPhase = 'padat' | 'cair' | 'gas';
export type PhaseEventCard = 'es_air' | 'tutup_dingin' | 'kapur_barus';

/** Family B/E — Lab Perubahan Wujud Zat (IPAS Bab 4). */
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

/** Family A — Lab Timbangan Pecahan (Matematika Bab 2). */
export interface FractionCompareLabState {
  family: 'A';
  labKind: 'compare';
  mode: 'compare' | 'order' | 'simplify';
  partsA: number;
  shadedA: number;
  partsB: number;
  shadedB: number;
  comparisonSign: '<' | '>' | '=' | null;
  orderItems: string[];
  placedOrder: string[];
  simplifyNum: number;
  simplifyDen: number;
  answerNum: number | null;
  answerDen: number | null;
}

/** Family A/B — Lab Tiga Wajah (Matematika Bab 3). */
export interface ThreeFacesLabState {
  family: 'A/B';
  labKind: 'three_faces';
  mode: 'basic' | 'fraction_to_percent' | 'discount';
  shadedCells: number; // 0..100
  shadedIndices: number[];
  originalPrice?: number;
  discountPercent?: number;
  decimalAnswer: number | null;
  percentAnswer: number | null;
  priceAnswer: number | null;
}

/** Family A — Lab Dapur Pecahan (Matematika Bab 5, supports improper fractions > 1 whole). */
export interface FractionKitchenLabState {
  family: 'A';
  labKind: 'kitchen';
  mode: 'add' | 'divide' | 'multiply';
  denominator: number; // e.g. 3 or 4
  wholeCount: number; // 1 or 2 (or up to 3 for improper fractions)
  shadedCount: number; // can exceed denominator! e.g. 4 of 3 thirds
  pouredCombined: boolean;
  plateCounts: number[]; // e.g. [1,1,1] for divide mode
  answerNum: number | null;
  answerDen: number | null;
}

/** Family B — Reusable Conversion Stairs (Matematika Bab 10, 12, 14). */
export type ConversionDomainKey = 'length' | 'volume' | 'mass';

export interface ConversionStairsLabState {
  family: 'B';
  labKind: 'stairs';
  domain: ConversionDomainKey;
  mode: 'single' | 'bridge' | 'combine' | 'divide_count';
  baseValue: number;
  currentUnit: string;
  currentValue: number;
  bridgeActive: boolean;
  bridgeTargetUnit: string | null;
  specialCardActive: string | null; // e.g. 'ton', 'kuintal', 'ons', 'pon'
  secondaryLabel?: string | null;
  secondaryValue?: number | null;
  secondaryUnit?: string | null;
  answerValue: number | null;
  answerUnit: string;
}

/** Family B — Lab Tangga Waktu & Durasi (Matematika Bab 16). */
export interface TimeDurationLabState {
  family: 'B';
  labKind: 'time';
  mode: 'convert_hm' | 'duration' | 'convert_week';
  startMinutes: number; // e.g. 8*60+20 = 500
  endMinutes: number; // e.g. 9*60+5 = 545
  currentUnit: 'tahun' | 'bulan' | 'pekan' | 'hari' | 'jam' | 'menit' | 'detik';
  currentValue: number;
  answerValue: number | null;
  answerUnit: string;
}

/** Family B/C — Lab Kira-Kira (Matematika Bab 21). */
export interface GroceryEstimateItem {
  name: string;
  price: number;
}

export interface RoundingEstimateLabState {
  family: 'B/C';
  labKind: 'rounding';
  mode: 'round_number' | 'scale_estimate' | 'grocery_estimate';
  rawValue: number;
  place: 1 | 10 | 100;
  selectedPosition: number;
  scaleWeightKg?: number;
  items?: GroceryEstimateItem[];
  roundedItems?: number[];
  answerValue: number | null;
}

/** Family C — Lab Penggaris (Matematika Bab 9). */
export interface RulerLabState {
  family: 'C';
  labKind: 'ruler';
  mode: 'measure' | 'measure_offset' | 'choose_tool_and_measure';
  objectLabel: string;
  objectStartCm: number;
  objectLengthCm: number;
  objectEndCm: number;
  maxScale: number;
  unit: 'cm' | 'm';
  selectedToolKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Gelas Ukur (Matematika Bab 11). */
export interface CylinderLabState {
  family: 'C';
  labKind: 'cylinder';
  mode: 'pour' | 'read' | 'compare_containers';
  maxVolumeMl: number;
  volumeMl: number;
  unit: 'ml';
  readOnlyLiquid: boolean;
  containerAMl: number;
  containerBMl: number;
  pouredA: boolean;
  pouredB: boolean;
  activeContainer: 'A' | 'B' | null;
  selectedChoiceKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Neraca (Matematika Bab 13). */
export interface BalanceLabState {
  family: 'C';
  labKind: 'balance';
  mode: 'balance' | 'balance_equation' | 'choose_tool';
  objectLabel: string;
  objectMassG: number;
  leftExtraG: number;
  rightWeights: number[];
  unit: 'g' | 'kg';
  selectedChoiceKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Jam Jarum (Matematika Bab 15). */
export interface ClockLabState {
  family: 'C';
  labKind: 'clock';
  mode: 'set_time' | 'read_24h' | 'full_rotation';
  startTotalMinutes: number;
  totalMinutes: number;
  isAfternoon: boolean;
  fixedTime: boolean;
  minuteDelta: number;
  unit: 'menit' | 'jam';
  timeAnswer24: string;
  selectedChoiceKey: string | null;
}

export type AngleTypeKey = 'lancip' | 'siku_siku' | 'tumpul';

/** Family C — Lab Busur Derajat (Matematika Bab 20). */
export interface ProtractorLabState {
  family: 'C';
  labKind: 'protractor';
  mode: 'build_angle' | 'measure_angle' | 'supplementary_pair';
  angleDeg: number;
  givenAngleDeg: number;
  fixedTargetAngle: boolean;
  protractorPlaced: boolean;
  protractorRotationDeg: number;
  unit: 'derajat';
  selectedAngleType: AngleTypeKey | null;
  answerValue: number | null;
}

export type VirtualLabStatePayload =
  | FractionLabState
  | PhaseChangeLabState
  | FractionCompareLabState
  | ThreeFacesLabState
  | FractionKitchenLabState
  | ConversionStairsLabState
  | TimeDurationLabState
  | RoundingEstimateLabState
  | RulerLabState
  | CylinderLabState
  | BalanceLabState
  | ClockLabState
  | ProtractorLabState
  | Record<string, unknown>;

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
  hint: string | null; // general hint only on wrong attempt
  explanation: string | null; // ONLY when isCorrect === true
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
