export type UserRole = 'admin_master' | 'guru' | 'peserta_didik';

export type QuestionType = 'pg' | 'mcma' | 'kategorisasi';

export type MasteryStatus =
  | 'belum_dipelajari'
  | 'sedang_dipelajari'
  | 'sudah_dipelajari'
  | 'sudah_menguasai';

export type SubjectKey = 'bahasa_indonesia' | 'matematika' | 'ipas';

export const SUBJECT_KEYS: SubjectKey[] = ['bahasa_indonesia', 'matematika', 'ipas'];

export const SUBJECT_META: Record<
  SubjectKey,
  {
    key: SubjectKey;
    code: string;
    label: string;
    shortLabel: string;
    menuLabel: string;
    badgeClass: string;
    softBgClass: string;
    accentTextClass: string;
  }
> = {
  bahasa_indonesia: {
    key: 'bahasa_indonesia',
    code: 'BINDO-SD',
    label: 'Bahasa Indonesia',
    shortLabel: 'B. Indonesia',
    menuLabel: 'Materi Bahasa Indonesia',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    softBgClass: 'from-sky-50 via-white to-indigo-50',
    accentTextClass: 'text-sky-700',
  },
  matematika: {
    key: 'matematika',
    code: 'MTK-SD',
    label: 'Matematika',
    shortLabel: 'Matematika',
    menuLabel: 'Materi Matematika',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    softBgClass: 'from-violet-50 via-white to-fuchsia-50',
    accentTextClass: 'text-violet-700',
  },
  ipas: {
    key: 'ipas',
    code: 'IPAS-SD',
    label: 'IPAS',
    shortLabel: 'IPAS',
    menuLabel: 'Materi IPA',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    softBgClass: 'from-emerald-50 via-white to-teal-50',
    accentTextClass: 'text-emerald-700',
  },
};

export function normalizeSubjectKey(value: unknown): SubjectKey {
  if (value === 'matematika' || value === 'ipas' || value === 'bahasa_indonesia') {
    return value;
  }
  return 'bahasa_indonesia';
}

export interface AuthUser {
  id: string;
  username: string;
  email: string | null;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  schoolId: string | null;
  schoolName: string | null;
  classId: string | null;
  className: string | null;
  nisn: string | null;
  isActive: boolean;
}

export interface School {
  id: string;
  name: string;
  npsn: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  studentCount?: number;
  teacherCount?: number;
  activityCount?: number;
}

export interface SchoolClass {
  id: string;
  schoolId: string;
  schoolName?: string;
  name: string;
  gradeLevel: number;
  academicYear: string;
  isActive: boolean;
  studentCount?: number;
}

export interface Chapter {
  id: string;
  subjectId: string;
  subject: SubjectKey;
  orderIndex: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  masteryTopicKey: string | null;
  videoUrl?: string | null;
  videoTitle?: string | null;
  isPublished: boolean;
  createdAt: string;
  materialCount?: number;
  practiceQuestionCount?: number;
  progress?: LearningProgress | null;
}

export interface MaterialFile {
  id: string;
  chapterId: string;
  materialId: string | null;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  storagePath: string;
  publicUrl: string;
  createdAt: string;
}

export interface LearningMaterial {
  id: string;
  chapterId: string;
  subchapterTitle: string;
  orderIndex: number;
  explanation: string | null;
  keyPoints: string[];
  examples: string[];
  summary: string | null;
  keywords: string[];
  videoUrl: string | null;
  illustrationUrl: string | null;
  isPublished: boolean;
  files: MaterialFile[];
  createdAt: string;
}

export interface QuestionOption {
  id: string;
  optionKey: string;
  optionText: string;
  imageUrl?: string | null;
  isCorrect?: boolean;
  orderIndex: number;
}

export interface QuestionCategoryItem {
  id: string;
  itemText: string;
  imageUrl?: string | null;
  correctCategory?: string;
  availableCategories: string[];
  orderIndex: number;
}

export interface Question {
  id: string;
  chapterId: string | null;
  chapterTitle?: string | null;
  subject?: SubjectKey;
  subchapter: string | null;
  questionType: QuestionType;
  difficulty: 'mudah' | 'sedang' | 'sulit';
  promptText: string;
  readingPassage: string | null;
  imageUrl: string | null;
  supportingTable: { headers: string[]; rows: string[][] } | null;
  scoringRule: 'exact' | 'partial';
  explanation?: string | null;
  isPracticeQuestion: boolean;
  isActive: boolean;
  options: QuestionOption[];
  categoryItems: QuestionCategoryItem[];
  createdAt?: string;
}

export interface AnswerPayload {
  selectedOptionKey?: string;
  selectedOptionKeys?: string[];
  mappings?: Record<string, string>;
}

export interface ExamPackage {
  id: string;
  subject: SubjectKey;
  title: string;
  description: string | null;
  instructions: string | null;
  category: string;
  durationMinutes: number;
  startAt: string | null;
  endAt: string | null;
  status: 'draft' | 'aktif' | 'selesai' | 'arsip';
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  allowReviewAfterSubmit: boolean;
  accessMode?: 'gratis' | 'token';
  maxAttempts?: number | null;
  attemptsUsed?: number;
  remainingAttempts?: number | null;
  isGlobal?: boolean;
  isUnlocked?: boolean;
  questionCount: number;
  createdAt: string;
  assignmentId?: string;
  dueAt?: string | null;
  latestResult?: ExamResult | null;
  activeSessionId?: string | null;
}

export interface ExamToken {
  id: string;
  tokenCode: string;
  description: string | null;
  packageId: string | null;
  packageTitle?: string | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PublicSchoolOption {
  id: string;
  name: string;
  city: string | null;
  classes: Array<{ id: string; name: string; gradeLevel: number }>;
}

export interface ExamResult {
  id: string;
  sessionId: string;
  packageId: string;
  packageTitle?: string;
  subject?: SubjectKey;
  studentId: string;
  studentName?: string;
  schoolId: string;
  schoolName?: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  createdAt: string;
}

export interface LearningProgress {
  id: string;
  studentId: string;
  schoolId: string;
  chapterId: string;
  status: MasteryStatus;
  materialRead: boolean;
  masteryPercent: number;
  bestScore: number;
  attemptsCount: number;
  updatedAt: string;
}

export interface BadgeItem {
  id: string;
  code: string;
  subject: SubjectKey;
  orderIndex: number;
  name: string;
  description: string;
  criteriaText: string;
  colorTheme: string;
  iconName: string;
  unlocked: boolean;
  awardedAt: string | null;
}

export interface ActivitySchedule {
  id: string;
  schoolId: string | null;
  schoolName?: string | null;
  title: string;
  activityType: 'pembelajaran' | 'latihan' | 'ujian' | 'pengumuman';
  activityDate: string;
  startTime: string | null;
  endTime: string | null;
  description: string | null;
}

export interface Announcement {
  id: string;
  schoolId: string | null;
  title: string;
  content: string;
  priority: 'normal' | 'penting';
  isPublished: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  userName?: string | null;
  schoolId: string | null;
  schoolName?: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
}
