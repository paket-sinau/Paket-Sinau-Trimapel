import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Home,
  KeyRound,
  Lock,
  Play,
  PlayCircle,
  Printer,
  ShoppingBag,
  Sparkles,
  Unlock,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { apiRequest } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assetUrl';
import {
  filterChaptersByCompletion,
  getChapterCompletionDisplay,
  summarizeChapterCompletion,
  type ChapterCompletionFilter,
} from '../../utils/chapterFilter';
import type { StudentDashboardExamItem } from '../../utils/studentAnalytics';
import { formatIndonesianShortDate } from '../../utils/date';
import {
  countAssignedExams,
  countPendingAssignedExams,
  filterAndSortStudentExams,
  formatIndonesianDueDate,
  isExamAssigned,
  type ExamAssignmentTab,
} from '../../utils/studentExams';
import { extractYoutubeVideoId, toYoutubeEmbedUrl, toYoutubeWatchUrl } from '../../utils/youtube';
import {
  SUBJECT_KEYS,
  SUBJECT_META,
  normalizeSubjectKey,
  type ActivitySchedule,
  type Announcement,
  type AnswerPayload,
  type AuthUser,
  type BadgeItem,
  type Chapter,
  type ExamPackage,
  type LearningMaterial,
  type MaterialFile,
  type Question,
  type SubjectKey,
} from '../../types/domain';
import { AppShell, type NavItem } from '../layout/AppShell';
import { QuestionRenderer } from '../shared/QuestionRenderer';
import { RichTextBlock } from '../shared/RichTextBlock';
import { ProfileSettingsView } from '../shared/ProfileSettingsView';
import { BadgeVisual } from '../ui/BadgeVisual';
import { StudentTkaProgressChart } from './StudentTkaProgressChart';
import { TkaExamRunner, type ActiveExamPayload, type ExamSubmitResponse } from './TkaExamRunner';
import { SupportAppreciationBanner, type SupportBannerConfig } from '../shared/SupportAppreciationBanner';

const STUDENT_NAV: NavItem[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'materi_bahasa_indonesia', label: 'Materi Bahasa Indonesia', icon: BookOpen },
  { id: 'materi_matematika', label: 'Materi Matematika', icon: Calculator },
  { id: 'materi_ipas', label: 'Materi IPA', icon: FlaskConical },
  { id: 'rapor', label: 'Rapor Perkembangan', icon: BarChart3 },
  { id: 'lencana', label: '60 Lencana Prestasi', icon: Award },
  { id: 'ujian', label: 'Ujian TKA', icon: ClipboardCheck },
  { id: 'profil', label: 'Profil Peserta', icon: User },
];

const MENU_SUBJECT_MAP: Record<string, SubjectKey> = {
  materi_bahasa_indonesia: 'bahasa_indonesia',
  materi_matematika: 'matematika',
  materi_ipas: 'ipas',
};

function safeExternalHref(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : 'https://lynk.id';
  } catch {
    return 'https://lynk.id';
  }
}

export function StudentPortal({
  user,
  onUserUpdated,
  onLogout,
  onToast,
  onNewBadges,
}: {
  user: AuthUser;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
  onNewBadges: (badges: BadgeItem[]) => void;
}) {
  const [activeMenu, setActiveMenu] = useState('beranda');
  const [loading, setLoading] = useState(false);

  // Dashboard State
  const [dashData, setDashData] = useState<{
    dailyMotivation: string;
    stats: {
      totalPublishedChapters: number;
      chaptersCompleted: number;
      totalQuestionsAnswered: number;
      badgesEarnedCount: number;
      totalBadgesCount?: number;
    };
    examResults?: StudentDashboardExamItem[];
    totalActivePackages?: number;
    announcements: Announcement[];
    schedules: ActivitySchedule[];
  } | null>(null);

  // Chapters & Learning State
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterStatusFilter, setChapterStatusFilter] = useState<ChapterCompletionFilter>('all');
  const [selectedChapterDetail, setSelectedChapterDetail] = useState<{
    chapter: Chapter;
    materials: LearningMaterial[];
    chapterFiles: MaterialFile[];
    progress: { status: string; materialRead: boolean; masteryPercent: number; bestScore: number; attemptsCount: number };
  } | null>(null);
  const [practiceQuestions, setPracticeQuestions] = useState<Question[] | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, AnswerPayload>>({});
  const [practiceResult, setPracticeResult] = useState<{
    summary: { score: number; correctCount: number; wrongCount: number; totalQuestions: number };
    review: Array<{
      questionId: string;
      promptText: string;
      isCorrect: boolean;
      explanation: string;
      correctOptions: string[];
      correctOptionDetails?: Array<{ optionKey: string; optionText: string; imageUrl?: string | null }>;
      correctCategories: Array<{ itemText: string; imageUrl?: string | null; correctCategory: string }>;
    }>;
  } | null>(null);

  // Rapor State
  const [reportData, setReportData] = useState<{
    summary: {
      studentName: string;
      schoolName: string | null;
      className: string | null;
      nisn: string | null;
      chaptersLearnedCount: number;
      totalChaptersCount: number;
      totalQuestionsAnswered: number;
      averageScore: number;
      highestScore: number;
      category: { label: string; tone: string };
      recommendation: string;
    };
    chapters: Array<{
      id: string;
      title: string;
      subject?: SubjectKey;
      order_index?: number;
      status: string | null;
      mastery_percent: number | null;
      best_score: number | null;
    }>;
    masteredChapters: string[];
    weakChapters: string[];
    timeline: Array<{ label: string; score: number; date: string; type: string }>;
    attempts: Array<{
      id: string;
      chapter_title: string;
      subject?: SubjectKey;
      score: number;
      correct_count: number;
      total_questions: number;
      created_at: string;
    }>;
    examResults: Array<{
      id: string;
      package_title: string;
      subject?: SubjectKey;
      score: number;
      correct_count: number;
      total_questions: number;
      created_at: string;
    }>;
  } | null>(null);
  const [reportSubjectFilter, setReportSubjectFilter] = useState<'all' | SubjectKey>('all');

  // Badges State
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [badgeSubjectFilter, setBadgeSubjectFilter] = useState<'all' | SubjectKey>('all');

  // Exam State
  const [exams, setExams] = useState<ExamPackage[]>([]);
  const [examAssignmentTab, setExamAssignmentTab] = useState<ExamAssignmentTab>('all');
  const [examSubjectFilter, setExamSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [hasAllTokenAccess, setHasAllTokenAccess] = useState(false);
  const [lynkIdUrl, setLynkIdUrl] = useState('https://lynk.id');
  const [promoBannerText, setPromoBannerText] = useState('Promo Semua Paket Soal Senilai 20.000');
  const [supportBanner, setSupportBanner] = useState<SupportBannerConfig | null>(null);
  const [tokenCodeInput, setTokenCodeInput] = useState('');
  const [redeemingToken, setRedeemingToken] = useState(false);
  const [tokenGatePkg, setTokenGatePkg] = useState<ExamPackage | null>(null);
  const [previewExamPkg, setPreviewExamPkg] = useState<ExamPackage | null>(null);
  const [activeExam, setActiveExam] = useState<ActiveExamPayload | null>(null);
  const [examSubmitResult, setExamSubmitResult] = useState<ExamSubmitResponse | null>(null);

  const activeMateriSubject: SubjectKey | null = MENU_SUBJECT_MAP[activeMenu] ?? null;

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<typeof dashData>('/api/student/dashboard');
      setDashData(data);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
    try {
      const examData = await apiRequest<{ exams: ExamPackage[] }>('/api/student/exams');
      if (Array.isArray(examData?.exams)) {
        setExams(examData.exams);
      }
    } catch {
      // Keep dashboard usable even if background exam summary fails
    }
  };

  const loadChapters = async (subjectKey: SubjectKey) => {
    setLoading(true);
    try {
      const data = await apiRequest<{ chapters: Chapter[] }>(`/api/student/chapters?subject=${subjectKey}`);
      setChapters(data.chapters);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<typeof reportData>('/api/student/report');
      setReportData(data);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loadBadges = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ badges: BadgeItem[] }>('/api/student/badges');
      setBadges(data.badges);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loadExams = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{
        exams: ExamPackage[];
        hasAllTokenAccess?: boolean;
        lynkIdUrl?: string;
        promoBannerText?: string;
        supportBanner?: SupportBannerConfig;
      }>('/api/student/exams');
      setExams(data.exams);
      setHasAllTokenAccess(Boolean(data.hasAllTokenAccess));
      if (data.lynkIdUrl) setLynkIdUrl(data.lynkIdUrl);
      if (data.promoBannerText) setPromoBannerText(data.promoBannerText);
      if (data.supportBanner) setSupportBanner(data.supportBanner);
      return data.exams;
    } catch (err) {
      onToast('error', (err as Error).message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemToken = async (e: React.FormEvent, targetPkg?: ExamPackage | null) => {
    e.preventDefault();
    const code = tokenCodeInput.trim().toUpperCase();
    if (!code) {
      onToast('error', 'Masukkan kode token dari Admin terlebih dahulu.');
      return;
    }
    setRedeemingToken(true);
    try {
      await apiRequest<{ success: boolean; scope: string; packageId: string | null; hasAllTokenAccess?: boolean }>(
        '/api/student/exams/redeem-token',
        {
          method: 'POST',
          body: JSON.stringify({
            tokenCode: code,
            packageId: targetPkg?.id,
          }),
        }
      );
      setTokenCodeInput('');
      setHasAllTokenAccess(true);
      onToast('success', 'Token berhasil diaktifkan! Semua paket soal TKA kini terbuka permanen untuk akunmu.');
      const refreshed = await loadExams();
      if (targetPkg) {
        const updatedPkg = refreshed.find((p) => p.id === targetPkg.id);
        setTokenGatePkg(null);
        if (updatedPkg && updatedPkg.isUnlocked) {
          setPreviewExamPkg(updatedPkg);
        }
      }
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setRedeemingToken(false);
    }
  };

  useEffect(() => {
    setSelectedChapterDetail(null);
    setChapterStatusFilter('all');
    setPracticeQuestions(null);
    setPracticeResult(null);
    setPreviewExamPkg(null);
    setActiveExam(null);
    setExamSubmitResult(null);

    if (activeMenu === 'beranda') void loadDashboard();
    else if (activeMenu in MENU_SUBJECT_MAP) void loadChapters(MENU_SUBJECT_MAP[activeMenu]);
    else if (activeMenu === 'rapor') void loadReport();
    else if (activeMenu === 'lencana') void loadBadges();
    else if (activeMenu === 'ujian') void loadExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMenu]);

  const openChapter = async (chapterId: string) => {
    setLoading(true);
    try {
      const detail = await apiRequest<typeof selectedChapterDetail>(`/api/student/chapters/${chapterId}`);
      setSelectedChapterDetail(detail);
      setPracticeQuestions(null);
      setPracticeResult(null);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (chapterId: string) => {
    try {
      const res = await apiRequest<{
        progress: { status: string; materialRead: boolean; masteryPercent: number };
        newlyUnlockedBadges: BadgeItem[];
      }>(`/api/student/chapters/${chapterId}/mark-read`, { method: 'POST' });

      if (selectedChapterDetail) {
        setSelectedChapterDetail({
          ...selectedChapterDetail,
          progress: { ...selectedChapterDetail.progress, ...res.progress },
        });
      }
      onToast('success', 'Materi ditandai sudah dipelajari!');
      if (res.newlyUnlockedBadges.length > 0) onNewBadges(res.newlyUnlockedBadges);
      if (activeMateriSubject) void loadChapters(activeMateriSubject);
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const startChapterPractice = async (chapterId: string) => {
    setLoading(true);
    try {
      const res = await apiRequest<{ questions: Question[] }>(`/api/student/chapters/${chapterId}/practice`);
      if (res.questions.length === 0) {
        onToast('error', 'Belum ada soal latihan pada bab ini.');
        return;
      }
      setPracticeQuestions(res.questions);
      setPracticeAnswers({});
      setPracticeResult(null);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const submitChapterPractice = async (chapterId: string) => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        summary: { score: number; correctCount: number; wrongCount: number; totalQuestions: number };
        review: Array<{
          questionId: string;
          promptText: string;
          isCorrect: boolean;
          explanation: string;
          correctOptions: string[];
          correctOptionDetails?: Array<{ optionKey: string; optionText: string; imageUrl?: string | null }>;
          correctCategories: Array<{ itemText: string; imageUrl?: string | null; correctCategory: string }>;
        }>;
        newlyUnlockedBadges: BadgeItem[];
      }>(`/api/student/chapters/${chapterId}/practice/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: practiceAnswers }),
      });
      setPracticeResult({ summary: res.summary, review: res.review });
      onToast('success', `Latihan selesai! Nilai kamu: ${res.summary.score}`);
      if (res.newlyUnlockedBadges.length > 0) onNewBadges(res.newlyUnlockedBadges);
      if (activeMateriSubject) void loadChapters(activeMateriSubject);
      try {
        const refreshedDetail = await apiRequest<typeof selectedChapterDetail>(`/api/student/chapters/${chapterId}`);
        if (refreshedDetail) setSelectedChapterDetail(refreshedDetail);
      } catch {
        // Silent fallback: chapter list reload already captures latest progress
      }
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async (packageId: string) => {
    setLoading(true);
    try {
      const data = await apiRequest<ActiveExamPayload>(`/api/student/exams/${packageId}/start`, {
        method: 'POST',
      });
      setPreviewExamPkg(null);
      setExamSubmitResult(null);
      setActiveExam(data);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      user={user}
      navItems={STUDENT_NAV}
      activeMenu={activeMenu}
      onSelectMenu={setActiveMenu}
      onLogout={onLogout}
    >
      {/* MENU 1: BERANDA */}
      {activeMenu === 'beranda' && (
        <div className="space-y-6">
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="glass-surface rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-white/75 via-sky-50/40 to-violet-50/40">
              <div>
                <p className="text-xs font-semibold theme-accent-text mb-2">
                  PAKET SINAU · {user.schoolName} {user.className ? `· Kelas ${user.className}` : ''}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
                  Selamat Datang, {user.fullName}!
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  {dashData?.dailyMotivation || 'Belajar dengan Semangat, Raih Masa Depan yang Hebat!'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveMenu('materi_bahasa_indonesia')}
                  className="px-4 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-semibold shadow-sm hover:brightness-105 transition-all cursor-pointer"
                >
                  Materi B. Indonesia
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveMenu('materi_matematika')}
                  className="px-4 py-2.5 rounded-2xl bg-white/85 border border-violet-200 text-violet-800 text-sm font-semibold hover:bg-white transition-all cursor-pointer"
                >
                  Materi Matematika
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveMenu('materi_ipas')}
                  className="px-4 py-2.5 rounded-2xl bg-white/85 border border-emerald-200 text-emerald-800 text-sm font-semibold hover:bg-white transition-all cursor-pointer"
                >
                  Materi IPA
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveMenu('ujian')}
                  className="px-4 py-2.5 rounded-2xl bg-white/80 border border-white text-slate-800 text-sm font-semibold hover:bg-white transition-all cursor-pointer"
                >
                  Lihat Ujian TKA
                </motion.button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-sky-50/60 border-t lg:border-t-0 lg:border-l border-white/70 min-h-[220px]">
              <img
                src={resolveAssetUrl('/src/assets/images/hero_welcome_3d_1796195365738.jpg')}
                alt="Ilustrasi belajar Bahasa Indonesia bersama PAKET SINAU"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.section>

          {(() => {
            const pendingTasksCount = countPendingAssignedExams(exams);
            if (pendingTasksCount <= 0) return null;
            return (
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  setExamAssignmentTab('assigned');
                  setExamSubjectFilter('all');
                  setActiveMenu('ujian');
                }}
                data-testid="student-pending-tasks-banner"
                className="w-full text-left rounded-3xl border border-indigo-300 bg-gradient-to-r from-indigo-50 via-sky-50 to-white px-5 py-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-bold text-indigo-950">
                      Ada {pendingTasksCount} tugas dari guru
                    </p>
                    <p className="text-xs text-indigo-700 mt-0.5">
                      Tekan untuk membuka halaman Ujian TKA pada tab Tugas dari Guru.
                    </p>
                  </div>
                </div>
                <span className="shrink-0 px-3.5 py-2 rounded-2xl bg-indigo-600 text-white text-xs font-bold">
                  Lihat Tugas
                </span>
              </motion.button>
            );
          })()}

          {/* 4-column Progress Summary */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="glass-card-soft rounded-3xl p-5"
            >
              <p className="text-xs font-medium text-slate-500">Bab Dipelajari</p>
              <p className="font-display text-2xl font-bold theme-accent-text mt-1 tabular-nums">
                {dashData?.stats.chaptersCompleted ?? 0} / {dashData?.stats.totalPublishedChapters ?? 0}
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="glass-card-soft rounded-3xl p-5"
            >
              <p className="text-xs font-medium text-slate-500">Soal Dikerjakan</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {dashData?.stats.totalQuestionsAnswered ?? 0}
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="glass-card-soft rounded-3xl p-5"
            >
              <p className="text-xs font-medium text-slate-500">Lencana Diperoleh</p>
              <p className="font-display text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                {dashData?.stats.badgesEarnedCount ?? 0} / {dashData?.stats.totalBadgesCount ?? 60}
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="glass-card-soft rounded-3xl p-5"
            >
              <p className="text-xs font-medium text-slate-500">Tanggal Hari Ini</p>
              <p className="font-display text-lg font-bold text-slate-900 mt-1">
                {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </motion.div>
          </section>

          {/* Diagram Perkembangan Nilai TKA Siswa */}
          <StudentTkaProgressChart
            examResults={dashData?.examResults ?? []}
            totalActivePackages={dashData?.totalActivePackages ?? 0}
            onStartExamClick={() => setActiveMenu('ujian')}
            onOpenReportClick={() => setActiveMenu('rapor')}
          />

          {/* Kalender Kegiatan & Pengumuman */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-surface rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-sky-600" />
                <h3 className="font-display text-lg font-bold text-slate-900">Jadwal & Kalender Kegiatan</h3>
              </div>
              {!dashData || dashData.schedules.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">Belum ada jadwal kegiatan pembelajaran atau ujian.</p>
              ) : (
                <div className="divide-y divide-white/70">
                  {dashData.schedules.map((sch) => (
                    <div key={sch.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{sch.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {sch.activityType.toUpperCase()} {sch.startTime ? `· ${sch.startTime}` : ''}
                          {sch.description ? ` · ${sch.description}` : ''}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-sky-700 whitespace-nowrap tabular-nums">
                        {new Date(sch.activityDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="glass-surface rounded-3xl p-6">
              <h3 className="font-display text-lg font-bold text-slate-900 mb-4">Pengumuman Terbaru</h3>
              {!dashData || dashData.announcements.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">Belum ada pengumuman terbaru dari sekolah atau pusat.</p>
              ) : (
                <div className="divide-y divide-white/70">
                  {dashData.announcements.map((ann) => (
                    <div key={ann.id} className="py-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className={ann.priority === 'penting' ? 'text-orange-600 font-semibold' : 'text-sky-700 font-semibold'}>
                          {ann.priority === 'penting' ? 'Penting' : 'Info'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(ann.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{ann.title}</p>
                      <p className="text-sm text-slate-600 mt-1">{ann.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* MENU 2: MATERI MULTI-MAPEL (BAHASA INDONESIA, MATEMATIKA, IPAS) */}
      {activeMateriSubject && (
        <div className="space-y-6">
          {!selectedChapterDetail ? (
            (() => {
              const completionSummary = summarizeChapterCompletion(chapters);
              const visibleChapters = filterChaptersByCompletion(chapters, chapterStatusFilter);
              return (
                <>
                  <section className={`glass-surface rounded-3xl p-5 sm:p-6 bg-gradient-to-r ${SUBJECT_META[activeMateriSubject].softBgClass}`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-xl border text-xs font-bold mb-2 ${SUBJECT_META[activeMateriSubject].badgeClass}`}>
                          Mata Pelajaran · {SUBJECT_META[activeMateriSubject].label}
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                          {SUBJECT_META[activeMateriSubject].menuLabel}
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                          Pelajari ringkasan materi, tabel konsep, dan kerjakan latihan soal TKA pada setiap bab.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="glass-card-soft rounded-2xl px-4 py-2.5 text-right tabular-nums">
                          <p className="text-[11px] font-medium text-slate-500">Sudah Dikerjakan</p>
                          <p className="font-display text-lg font-bold text-emerald-700">
                            {completionSummary.completed} / {completionSummary.total}
                          </p>
                        </div>
                        <div className="glass-card-soft rounded-2xl px-4 py-2.5 text-right tabular-nums">
                          <p className="text-[11px] font-medium text-slate-500">Belum Dikerjakan</p>
                          <p className={`font-display text-lg font-bold ${SUBJECT_META[activeMateriSubject].accentTextClass}`}>
                            {completionSummary.incomplete} Bab
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {chapters.length > 0 && (
                    <div
                      role="tablist"
                      aria-label="Filter status pengerjaan materi"
                      data-testid="chapter-completion-filter"
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={chapterStatusFilter === 'all'}
                          onClick={() => setChapterStatusFilter('all')}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer tabular-nums ${
                            chapterStatusFilter === 'all'
                              ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                              : 'glass-card-soft text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span>Semua Bab ({completionSummary.total})</span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={chapterStatusFilter === 'completed'}
                          onClick={() => setChapterStatusFilter('completed')}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer tabular-nums ${
                            chapterStatusFilter === 'completed'
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm'
                              : 'glass-card-soft text-emerald-800 hover:bg-emerald-50/70'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sudah Dikerjakan ({completionSummary.completed})</span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={chapterStatusFilter === 'incomplete'}
                          onClick={() => setChapterStatusFilter('incomplete')}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer tabular-nums ${
                            chapterStatusFilter === 'incomplete'
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                              : 'glass-card-soft text-slate-700 hover:bg-white'
                          }`}
                        >
                          <Circle className="w-3.5 h-3.5" />
                          <span>Belum Dikerjakan ({completionSummary.incomplete})</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {chapters.length === 0 ? (
                    <div className="glass-surface rounded-3xl p-8 text-center max-w-2xl mx-auto">
                      <img
                        src={resolveAssetUrl('/src/assets/images/materi_reading_3d_1796195365173.jpg')}
                        alt="Ilustrasi meja belajar menunggu materi"
                        referrerPolicy="no-referrer"
                        className="w-64 h-48 object-cover rounded-2xl mx-auto mb-5 border border-white/80 shadow-sm"
                      />
                      <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                        Materi {SUBJECT_META[activeMateriSubject].label} Belum Tersedia
                      </h2>
                      <p className="text-sm text-slate-600">
                        Admin Master belum mengunggah atau mempublikasikan bab materi untuk mata pelajaran ini. Silakan cek kembali secara berkala atau hubungi gurumu.
                      </p>
                    </div>
                  ) : visibleChapters.length === 0 ? (
                    <div className="glass-surface rounded-3xl p-8 text-center max-w-xl mx-auto space-y-3">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {chapterStatusFilter === 'completed'
                          ? `Belum Ada Materi ${SUBJECT_META[activeMateriSubject].label} yang Sudah Dikerjakan`
                          : `Hebat! Semua Materi ${SUBJECT_META[activeMateriSubject].label} Sudah Dikerjakan`}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {chapterStatusFilter === 'completed'
                          ? 'Pilih tab "Belum Dikerjakan" atau "Semua Bab" untuk mulai membaca materi dan mengerjakan latihan soal.'
                          : 'Kamu sudah menyelesaikan latihan pada seluruh bab di mata pelajaran ini. Kamu dapat melihat kembali materi lewat tab "Sudah Dikerjakan".'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setChapterStatusFilter('all')}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-xs font-bold shadow-sm hover:brightness-105 cursor-pointer"
                      >
                        Tampilkan Semua Bab
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {visibleChapters.map((ch) => {
                        const display = getChapterCompletionDisplay(ch);
                        const hasVideo = Boolean(toYoutubeWatchUrl(ch.videoUrl));
                        const subjectMeta = SUBJECT_META[normalizeSubjectKey(ch.subject ?? activeMateriSubject)];
                        return (
                          <div
                            key={ch.id}
                            data-completion-state={display.isCompleted ? 'completed' : display.isInProgress ? 'in_progress' : 'incomplete'}
                            className={display.cardClass}
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                                <div className="flex items-center gap-2">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${subjectMeta.badgeClass}`}>
                                    {subjectMeta.shortLabel}
                                  </span>
                                  <span className="font-semibold text-slate-500">Bab {ch.orderIndex}</span>
                                </div>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl border text-[11px] font-bold ${display.badgeClass}`}>
                                  {display.isCompleted ? (
                                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                                  ) : display.isInProgress ? (
                                    <Clock className="w-3 h-3 shrink-0" />
                                  ) : (
                                    <Circle className="w-3 h-3 shrink-0" />
                                  )}
                                  <span>{display.statusLabel}</span>
                                </span>
                              </div>
                              <h3 className="font-display text-lg font-bold text-slate-900 mb-1.5">{ch.title}</h3>
                              {ch.subtitle && <p className="text-xs font-medium text-sky-700 mb-2">{ch.subtitle}</p>}
                              <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                                {ch.description || 'Pelajari materi dan kerjakan latihan soal untuk menguasai bab ini.'}
                              </p>
                            </div>

                            <div>
                              {hasVideo && (
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 mb-2.5">
                                  <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">Video Pembahasan YouTube</span>
                                </div>
                              )}
                              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 tabular-nums">
                                <span>Penguasaan Bab</span>
                                <span className={`font-semibold ${display.isCompleted ? 'text-emerald-700' : 'text-slate-800'}`}>
                                  {ch.progress?.masteryPercent ?? 0}%
                                </span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-white/80 overflow-hidden mb-4 border border-white">
                                <div
                                  className={`h-full rounded-full transition-all ${display.progressBarClass}`}
                                  style={{ width: `${ch.progress?.masteryPercent ?? 0}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                                <span>{ch.materialCount ?? 0} Subbab</span>
                                <span aria-hidden="true">·</span>
                                <span>{ch.practiceQuestionCount ?? 0} Soal Latihan</span>
                                <span aria-hidden="true">·</span>
                                <span className={`tabular-nums ${display.isCompleted ? 'font-bold text-emerald-700' : ''}`}>
                                  Terbaik: {ch.progress?.bestScore ?? 0}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => void openChapter(ch.id)}
                                className={display.buttonClass}
                              >
                                {display.buttonLabel}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()
          ) : practiceQuestions ? (
            /* PRACTICE QUIZ RUNNER */
            <div className="glass-surface rounded-3xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-white/70 pb-4">
                <div>
                  <p className="text-xs text-slate-500">Latihan Soal Bab {selectedChapterDetail.chapter.orderIndex}</p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {selectedChapterDetail.chapter.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeQuestions(null);
                    setPracticeResult(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Kembali ke Materi
                </button>
              </div>

              {practiceResult ? (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-blue-800">Hasil Latihan Bab</p>
                      <p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
                        Nilai: {practiceResult.summary.score} / 100
                      </p>
                      <p className="text-sm text-slate-600 mt-1 tabular-nums">
                        Benar {practiceResult.summary.correctCount} dari {practiceResult.summary.totalQuestions} soal
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void startChapterPractice(selectedChapterDetail.chapter.id)}
                      className="px-4 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                    >
                      Ulangi Latihan
                    </button>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-display text-lg font-bold text-slate-900">Pembahasan Jawaban</h3>
                    {practiceResult.review.map((r, i) => (
                      <div key={r.questionId} className="rounded-xl border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>Soal {i + 1}</span>
                          <span className={r.isCorrect ? 'text-emerald-700' : 'text-rose-600'}>
                            {r.isCorrect ? 'Benar' : 'Perlu Diperbaiki'}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{r.promptText}</p>
                        {r.correctOptions.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs text-emerald-700 font-medium">
                              Kunci Jawaban: {r.correctOptions.join(', ')}
                            </p>
                            {r.correctOptionDetails?.some((d) => Boolean(d.imageUrl)) && (
                              <div className="flex flex-wrap gap-2">
                                {r.correctOptionDetails
                                  .filter((d) => Boolean(d.imageUrl))
                                  .map((d) => (
                                    <div key={d.optionKey} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-1.5">
                                      <span className="text-xs font-bold text-emerald-800">{d.optionKey}.</span>
                                      <img
                                        src={resolveAssetUrl(d.imageUrl!)}
                                        alt={`Kunci jawaban ${d.optionKey}`}
                                        referrerPolicy="no-referrer"
                                        className="h-14 w-auto rounded object-contain bg-white"
                                      />
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        )}
                        {r.correctCategories.length > 0 && (
                          <div className="text-xs text-emerald-700 space-y-1.5">
                            {r.correctCategories.map((c, ci) => (
                              <div key={ci} className="space-y-1">
                                <p>• {c.itemText} → <strong>{c.correctCategory}</strong></p>
                                {c.imageUrl && (
                                  <img
                                    src={resolveAssetUrl(c.imageUrl)}
                                    alt={c.itemText || `Item ${ci + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="h-14 w-auto rounded border border-emerald-200 bg-white object-contain p-0.5 ml-3"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3">
                          <strong>Pembahasan:</strong> {r.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {practiceQuestions.map((q, idx) => (
                    <div key={q.id} className="border-b border-slate-100 pb-6 last:border-b-0">
                      <QuestionRenderer
                        question={q}
                        indexNumber={idx + 1}
                        answer={practiceAnswers[q.id]}
                        onChange={(payload) => setPracticeAnswers((prev) => ({ ...prev, [q.id]: payload }))}
                      />
                    </div>
                  ))}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void submitChapterPractice(selectedChapterDetail.chapter.id)}
                      className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {loading ? 'Menilai...' : 'Kumpulkan Jawaban Latihan'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* CHAPTER READER VIEW */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedChapterDetail(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ← Daftar Bab
                </button>
                <div className="flex items-center gap-3">
                  {!selectedChapterDetail.progress.materialRead && (
                    <button
                      type="button"
                      onClick={() => void handleMarkRead(selectedChapterDetail.chapter.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold hover:bg-blue-100"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Tandai Sudah Dipelajari</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void startChapterPractice(selectedChapterDetail.chapter.id)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105"
                  >
                    <Play className="w-4 h-4" />
                    <span>Kerjakan Latihan ({selectedChapterDetail.chapter.practiceQuestionCount ?? 0} Soal)</span>
                  </button>
                </div>
              </div>

              <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {(() => {
                      const sm = SUBJECT_META[normalizeSubjectKey(selectedChapterDetail.chapter.subject ?? activeMateriSubject)];
                      return (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${sm.badgeClass}`}>
                          {sm.label}
                        </span>
                      );
                    })()}
                    <p className="text-xs font-semibold text-sky-700">
                      Bab {selectedChapterDetail.chapter.orderIndex} · Penguasaan {selectedChapterDetail.progress.masteryPercent}%
                    </p>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {selectedChapterDetail.chapter.title}
                  </h2>
                  {selectedChapterDetail.chapter.description && (
                    <p className="text-sm text-slate-600 mt-2">{selectedChapterDetail.chapter.description}</p>
                  )}
                </div>

                {/* Embedded Chapter YouTube Video Player */}
                {(() => {
                  const chapterEmbedUrl = toYoutubeEmbedUrl(selectedChapterDetail.chapter.videoUrl);
                  const chapterWatchUrl = toYoutubeWatchUrl(selectedChapterDetail.chapter.videoUrl);
                  if (!chapterEmbedUrl || !chapterWatchUrl) return null;
                  const videoTitle =
                    selectedChapterDetail.chapter.videoTitle ||
                    `Pembahasan Bab ${selectedChapterDetail.chapter.orderIndex}: ${selectedChapterDetail.chapter.title}`;
                  return (
                    <section
                      data-testid="chapter-youtube-section"
                      className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-violet-50/70 p-4 sm:p-5 space-y-3.5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                            <PlayCircle className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-sky-700">
                              Video Pembahasan Bab {selectedChapterDetail.chapter.orderIndex}
                            </p>
                            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                              {videoTitle}
                            </h3>
                          </div>
                        </div>
                        <a
                          href={chapterWatchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-rose-600" />
                          <span>Tonton di YouTube</span>
                        </a>
                      </div>

                      <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-sky-200/80 shadow-sm">
                        <iframe
                          src={chapterEmbedUrl}
                          title={videoTitle}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      </div>
                    </section>
                  );
                })()}

                {/* Uploaded PDF / Document Files */}
                {selectedChapterDetail.chapterFiles.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2.5">Berkas Materi Resmi (PDF / Dokumen)</p>
                    <div className="space-y-2">
                      {selectedChapterDetail.chapterFiles.map((file) => (
                        <div key={file.id} className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-blue-700 shrink-0" />
                            <span className="text-sm font-medium text-slate-800 truncate">{file.fileName}</span>
                          </div>
                          <a
                            href={resolveAssetUrl(file.publicUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Buka / Unduh</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Structured Subbab Materials */}
                {selectedChapterDetail.materials.length === 0 && selectedChapterDetail.chapterFiles.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">
                    Subbab atau berkas materi untuk bab ini belum ditambahkan oleh Admin Master.
                  </p>
                ) : (
                  <div className="space-y-6 divide-y divide-slate-100">
                    {selectedChapterDetail.materials.map((mat, idx) => (
                      <article key={mat.id} className="pt-6 first:pt-0 space-y-4">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {idx + 1}. {mat.subchapterTitle}
                        </h3>
                        {mat.illustrationUrl && (
                          <img
                            src={resolveAssetUrl(mat.illustrationUrl)}
                            alt={mat.subchapterTitle}
                            referrerPolicy="no-referrer"
                            className="max-h-64 rounded-xl border border-slate-200 object-contain"
                          />
                        )}
                        {mat.explanation && (
                          <RichTextBlock
                            content={mat.explanation}
                            className="text-sm sm:text-base text-slate-700 leading-relaxed"
                          />
                        )}
                        {mat.keyPoints.length > 0 && (
                          <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4">
                            <p className="text-xs font-bold text-blue-800 mb-2">Poin Penting</p>
                            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                              {mat.keyPoints.map((kp, i) => (
                                <li key={i}>{kp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {mat.examples.length > 0 && (
                          <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-4">
                            <p className="text-xs font-bold text-amber-800 mb-2">Contoh Penerapan</p>
                            <div className="space-y-2 text-sm text-slate-800">
                              {mat.examples.map((ex, i) => (
                                <RichTextBlock key={i} content={ex} className="text-sm text-slate-800 leading-relaxed" />
                              ))}
                            </div>
                          </div>
                        )}
                        {mat.summary && (
                          <div className="text-sm text-slate-600 rounded-xl bg-slate-50/80 border border-slate-200/80 p-3.5">
                            <p className="text-xs font-bold text-slate-800 mb-1">Ringkasan</p>
                            <RichTextBlock content={mat.summary} className="text-sm text-slate-700 leading-relaxed" />
                          </div>
                        )}
                        {mat.keywords.length > 0 && (
                          <p className="text-xs text-slate-500">
                            <strong className="text-slate-700">Kata Kunci:</strong> {mat.keywords.join(' · ')}
                          </p>
                        )}
                        {(() => {
                          if (!mat.videoUrl) return null;
                          const chapterVideoId = extractYoutubeVideoId(selectedChapterDetail.chapter.videoUrl);
                          const subVideoId = extractYoutubeVideoId(mat.videoUrl);
                          const subEmbedUrl = toYoutubeEmbedUrl(mat.videoUrl);
                          const subWatchUrl = toYoutubeWatchUrl(mat.videoUrl);
                          if (subEmbedUrl && subWatchUrl) {
                            if (chapterVideoId && subVideoId === chapterVideoId) return null;
                            return (
                              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800">
                                    <PlayCircle className="w-4 h-4 text-rose-600" />
                                    <span>Video Pendukung: {mat.subchapterTitle}</span>
                                  </span>
                                  <a
                                    href={subWatchUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Tonton di YouTube</span>
                                  </a>
                                </div>
                                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-sky-200">
                                  <iframe
                                    src={subEmbedUrl}
                                    title={`Video ${mat.subchapterTitle}`}
                                    className="w-full h-full border-0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                  />
                                </div>
                              </div>
                            );
                          }
                          let safeUrl: string | null = null;
                          try {
                            const parsed = new URL(mat.videoUrl);
                            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                              safeUrl = parsed.toString();
                            }
                          } catch {
                            safeUrl = null;
                          }
                          if (!safeUrl) return null;
                          return (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Buka Video / Tautan Pendukung</span>
                            </a>
                          );
                        })()}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MENU 3: RAPOR PERKEMBANGAN */}
      {activeMenu === 'rapor' && reportData && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 no-print">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Rapor Perkembangan Belajar</h2>
              <p className="text-sm text-slate-500">Pantau penguasaan materi dan hasil ujian TKA secara langsung.</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Unduh PDF</span>
            </button>
          </div>

          {/* Student Summary Banner */}
          <section className="glass-surface rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 space-y-1.5">
              <p className="text-xs font-semibold text-sky-700">PAKET SINAU</p>
              <h3 className="font-display text-xl font-bold text-slate-900">{reportData.summary.studentName}</h3>
              <p className="text-sm text-slate-600">
                {reportData.summary.schoolName} {reportData.summary.className ? `· Kelas ${reportData.summary.className}` : ''}
                {reportData.summary.nisn ? ` · NISN ${reportData.summary.nisn}` : ''}
              </p>
              <p className="text-sm text-slate-700 pt-3">{reportData.summary.recommendation}</p>
            </div>
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-card-soft rounded-2xl p-4">
                <p className="text-xs text-slate-500">Bab Dipelajari</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {reportData.summary.chaptersLearnedCount}/{reportData.summary.totalChaptersCount}
                </p>
              </div>
              <div className="glass-card-soft rounded-2xl p-4">
                <p className="text-xs text-slate-500">Soal Dikerjakan</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {reportData.summary.totalQuestionsAnswered}
                </p>
              </div>
              <div className="glass-card-soft rounded-2xl p-4">
                <p className="text-xs text-slate-500">Rata-rata Nilai</p>
                <p className="font-display text-2xl font-bold text-sky-700 mt-1 tabular-nums">
                  {reportData.summary.averageScore}
                </p>
                <p className="text-xs font-medium text-slate-600 mt-0.5">{reportData.summary.category.label}</p>
              </div>
              <div className="glass-card-soft rounded-2xl p-4">
                <p className="text-xs text-slate-500">Nilai Tertinggi</p>
                <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                  {reportData.summary.highestScore}
                </p>
              </div>
            </div>
          </section>

          {/* Progress Chart */}
          <section className="glass-surface rounded-3xl p-6">
            <h3 className="font-display text-base font-bold text-slate-900 mb-4">Grafik Perkembangan Nilai</h3>
            {reportData.timeline.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Belum ada riwayat latihan atau ujian untuk ditampilkan pada grafik.</p>
            ) : (
              <div className="space-y-3">
                {reportData.timeline.slice(-10).map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <div className="col-span-4 sm:col-span-3 truncate font-medium text-slate-700">
                      {item.type}: {item.label}
                    </div>
                    <div className="col-span-6 sm:col-span-8 h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.score >= 80 ? 'bg-emerald-600' : item.score >= 70 ? 'bg-blue-600' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, item.score)}%` }}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {item.score}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Subject Filter + Mastered vs Weak + History */}
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setReportSubjectFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                reportSubjectFilter === 'all'
                  ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                  : 'bg-white/80 border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Mapel
            </button>
            {SUBJECT_KEYS.map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => setReportSubjectFilter(sk)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  reportSubjectFilter === sk
                    ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                    : 'bg-white/80 border border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {SUBJECT_META[sk].label}
              </button>
            ))}
          </div>

          {(() => {
            const filteredChapters = reportData.chapters.filter(
              (c) => reportSubjectFilter === 'all' || normalizeSubjectKey(c.subject) === reportSubjectFilter
            );
            const filteredAttempts = reportData.attempts.filter(
              (a) => reportSubjectFilter === 'all' || normalizeSubjectKey(a.subject) === reportSubjectFilter
            );
            const filteredExams = reportData.examResults.filter(
              (e) => reportSubjectFilter === 'all' || normalizeSubjectKey(e.subject) === reportSubjectFilter
            );
            const masteredList = filteredChapters.filter((c) => (c.best_score ?? 0) >= 80);
            const needPracticeList = filteredChapters.filter((c) => (c.best_score ?? 0) < 80);

            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="glass-surface rounded-3xl p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-3">Materi Sudah Dikuasai</h3>
                  {masteredList.length === 0 ? (
                    <p className="text-sm text-slate-500">Belum ada bab dengan penguasaan ≥ 80.</p>
                  ) : (
                    <ul className="space-y-2 text-sm text-emerald-800 max-h-48 overflow-y-auto pr-1">
                      {masteredList.map((ch) => {
                        const sm = SUBJECT_META[normalizeSubjectKey(ch.subject)];
                        return (
                          <li key={ch.id} className="flex items-center justify-between gap-2">
                            <span className="truncate">✓ {ch.title}</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold shrink-0 ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <h3 className="font-display text-base font-bold text-slate-900 mt-6 mb-3">Masih Perlu Dipelajari</h3>
                  {needPracticeList.length === 0 ? (
                    <p className="text-sm text-slate-500">Semua bab sudah dikuasai dengan baik.</p>
                  ) : (
                    <ul className="space-y-2 text-sm text-amber-800 max-h-56 overflow-y-auto pr-1">
                      {needPracticeList.map((ch) => {
                        const sm = SUBJECT_META[normalizeSubjectKey(ch.subject)];
                        return (
                          <li key={ch.id} className="flex items-center justify-between gap-2">
                            <span className="truncate">• {ch.title}</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold shrink-0 ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <section className="glass-surface rounded-3xl p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-3">Riwayat Latihan & Ujian</h3>
                  {filteredAttempts.length === 0 && filteredExams.length === 0 ? (
                    <p className="text-sm text-slate-500">Belum ada riwayat pengerjaan untuk filter ini.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {filteredExams.map((er) => {
                        const sm = SUBJECT_META[normalizeSubjectKey(er.subject)];
                        return (
                          <div key={er.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${sm.badgeClass}`}>
                                  {sm.shortLabel}
                                </span>
                                <p className="font-semibold text-slate-900 truncate">Ujian: {er.package_title}</p>
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">{formatIndonesianShortDate(er.created_at, true)}</p>
                            </div>
                            <span className="font-mono font-bold text-blue-700 tabular-nums shrink-0">{er.score}</span>
                          </div>
                        );
                      })}
                      {filteredAttempts.map((att) => {
                        const sm = SUBJECT_META[normalizeSubjectKey(att.subject)];
                        return (
                          <div key={att.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${sm.badgeClass}`}>
                                  {sm.shortLabel}
                                </span>
                                <p className="font-semibold text-slate-900 truncate">Latihan: {att.chapter_title}</p>
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {att.correct_count}/{att.total_questions} benar · {formatIndonesianShortDate(att.created_at, true)}
                              </p>
                            </div>
                            <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">{att.score}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            );
          })()}
        </div>
      )}

      {/* MENU 4: 20 LENCANA PRESTASI */}
      {activeMenu === 'lencana' && (() => {
        const subjectFilteredBadges =
          badgeSubjectFilter === 'all'
            ? badges
            : badges.filter((b) => normalizeSubjectKey(b.subject) === badgeSubjectFilter);
        const visibleBadges = subjectFilteredBadges.filter((b) =>
          badgeFilter === 'all' ? true : badgeFilter === 'unlocked' ? b.unlocked : !b.unlocked
        );
        const totalBadgeCount = badges.length || 60;
        const unlockedCount = badges.filter((b) => b.unlocked).length;

        return (
          <div className="space-y-6">
            <section className="glass-surface rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-6 sm:p-8 bg-gradient-to-br from-white/75 to-amber-50/45 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-amber-700 mb-1">Koleksi Prestasi Multi-Mapel</p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
                    {totalBadgeCount} Lencana Prestasi Belajar
                  </h2>
                  <p className="text-sm text-slate-600">
                    Kumpulkan lencana unik dari Bahasa Indonesia, Matematika, dan IPAS berdasarkan aktivitas belajar, penguasaan bab, latihan soal, dan ujian TKA.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-display text-xl font-bold text-sky-700 tabular-nums">
                      {unlockedCount} / {totalBadgeCount} Terbuka
                    </p>
                    <div className="flex items-center gap-1 p-1 bg-white/80 border border-slate-200/80 rounded-2xl">
                      {(['all', 'unlocked', 'locked'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setBadgeFilter(tab)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            badgeFilter === tab
                              ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab === 'all' ? 'Semua Status' : tab === 'unlocked' ? 'Terbuka' : 'Terkunci'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/80 border border-slate-200/80 rounded-2xl w-fit max-w-full">
                    <button
                      type="button"
                      onClick={() => setBadgeSubjectFilter('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        badgeSubjectFilter === 'all'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua Mapel ({totalBadgeCount})
                    </button>
                    {SUBJECT_KEYS.map((sk) => {
                      const sm = SUBJECT_META[sk];
                      const subjItems = badges.filter((b) => normalizeSubjectKey(b.subject) === sk);
                      const subjUnlocked = subjItems.filter((b) => b.unlocked).length;
                      const active = badgeSubjectFilter === sk;
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => setBadgeSubjectFilter(sk)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {sm.label} ({subjUnlocked}/{subjItems.length})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 h-52 lg:h-full bg-sky-50/60">
                <img
                  src={resolveAssetUrl('/src/assets/images/lencana_multi_subject_banner_1796640364128.jpg')}
                  alt="Ilustrasi koleksi lencana prestasi Bahasa Indonesia, Matematika, dan IPAS"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            {visibleBadges.length === 0 ? (
              <div className="glass-surface rounded-3xl p-8 text-center">
                <p className="font-display text-base font-bold text-slate-900">Belum ada lencana pada filter ini</p>
                <p className="text-sm text-slate-500 mt-1">
                  Coba ubah filter status atau pilih mata pelajaran lain untuk melihat koleksi lencana.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {visibleBadges.map((badge) => {
                  const subj = normalizeSubjectKey(badge.subject);
                  const subjMeta = SUBJECT_META[subj];
                  return (
                    <div
                      key={badge.id}
                      className={`rounded-3xl p-5 flex flex-col justify-between transition-all ${
                        badge.unlocked
                          ? 'glass-surface border-amber-200/80 shadow-sm'
                          : 'glass-card-soft opacity-85'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <BadgeVisual
                            iconName={badge.iconName}
                            colorTheme={badge.colorTheme}
                            subject={subj}
                            unlocked={badge.unlocked}
                            size="md"
                          />
                          <div className="text-right">
                            <p className={`text-[11px] font-semibold ${subjMeta.accentTextClass}`}>
                              {subjMeta.shortLabel}
                            </p>
                            <p className={`text-xs font-semibold mt-0.5 ${badge.unlocked ? 'text-emerald-700' : 'text-slate-400'}`}>
                              {badge.unlocked ? 'Terbuka' : 'Terkunci'}
                            </p>
                          </div>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900">{badge.name}</h3>
                        <p className="text-xs text-slate-600 mt-1">{badge.description}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                        <p>Syarat: {badge.criteriaText}</p>
                        {badge.awardedAt && (
                          <p className="text-blue-700 font-medium mt-1">
                            Diperoleh: {formatIndonesianShortDate(badge.awardedAt, true)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* MENU 5: UJIAN TKA */}
      {activeMenu === 'ujian' && (
        <div className="space-y-6">
          {activeExam ? (
            <TkaExamRunner
              examData={activeExam}
              onExit={() => {
                setActiveExam(null);
                void loadExams();
              }}
              onSubmitted={(res) => {
                setActiveExam(null);
                setExamSubmitResult(res);
                if (res.newlyUnlockedBadges.length > 0) onNewBadges(res.newlyUnlockedBadges);
                void loadExams();
              }}
              onToast={onToast}
            />
          ) : examSubmitResult ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-emerald-700">Ujian TKA Selesai</p>
                    {examSubmitResult.result.subject && (() => {
                      const sm = SUBJECT_META[normalizeSubjectKey(examSubmitResult.result.subject)];
                      return (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${sm.badgeClass}`}>
                          {sm.label}
                        </span>
                      );
                    })()}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {examSubmitResult.result.packageTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setExamSubmitResult(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Kembali ke Daftar Ujian
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                  <p className="text-xs text-blue-700 font-medium">Nilai Akhir</p>
                  <p className="font-display text-3xl font-extrabold text-blue-800 tabular-nums mt-1">
                    {examSubmitResult.result.score}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                  <p className="text-xs text-emerald-700 font-medium">Jawaban Benar</p>
                  <p className="font-display text-2xl font-bold text-emerald-800 tabular-nums mt-1">
                    {examSubmitResult.result.correctCount}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
                  <p className="text-xs text-rose-700 font-medium">Jawaban Salah</p>
                  <p className="font-display text-2xl font-bold text-rose-800 tabular-nums mt-1">
                    {examSubmitResult.result.wrongCount}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs text-slate-500 font-medium">Belum Dijawab</p>
                  <p className="font-display text-2xl font-bold text-slate-800 tabular-nums mt-1">
                    {examSubmitResult.result.unansweredCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                  <p className="text-xs text-amber-800 font-medium">Keberhasilan</p>
                  <p className="font-display text-2xl font-bold text-amber-900 tabular-nums mt-1">
                    {examSubmitResult.result.percentage}%
                  </p>
                </div>
              </div>

              {examSubmitResult.allowReview && examSubmitResult.review ? (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">Pembahasan Soal Ujian</h3>
                  {examSubmitResult.review.map((item, idx) => (
                    <div key={item.questionId} className="rounded-xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>Soal {idx + 1} · {item.questionType.toUpperCase()}</span>
                        <span className={item.isCorrect ? 'text-emerald-700' : 'text-rose-600'}>
                          {item.isCorrect ? 'Benar Penuh' : `Skor ${(item.ratio * 100).toFixed(0)}%`}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{item.promptText}</p>
                      {item.correctOptions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs text-emerald-700 font-medium">
                            Kunci Jawaban: {item.correctOptions.join(', ')}
                          </p>
                          {item.correctOptionDetails?.some((d) => Boolean(d.imageUrl)) && (
                            <div className="flex flex-wrap gap-2">
                              {item.correctOptionDetails
                                .filter((d) => Boolean(d.imageUrl))
                                .map((d) => (
                                  <div key={d.optionKey} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-1.5">
                                    <span className="text-xs font-bold text-emerald-800">{d.optionKey}.</span>
                                    <img
                                      src={resolveAssetUrl(d.imageUrl!)}
                                      alt={`Kunci jawaban ${d.optionKey}`}
                                      referrerPolicy="no-referrer"
                                      className="h-14 w-auto rounded object-contain bg-white"
                                    />
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      )}
                      {item.correctCategories.length > 0 && (
                        <div className="text-xs text-emerald-700 space-y-1.5">
                          {item.correctCategories.map((c, ci) => (
                            <div key={ci} className="space-y-1">
                              <p>• {c.itemText} → <strong>{c.correctCategory}</strong></p>
                              {c.imageUrl && (
                                <img
                                  src={resolveAssetUrl(c.imageUrl)}
                                  alt={c.itemText || `Item ${ci + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="h-14 w-auto rounded border border-emerald-200 bg-white object-contain p-0.5 ml-3"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3">
                        <strong>Pembahasan:</strong> {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Pembahasan dan kunci jawaban untuk paket ini disembunyikan oleh pengelola ujian.
                </p>
              )}
            </div>
          ) : previewExamPkg ? (
            /* EXAM INSTRUCTIONS & START PAGE */
            <div className="glass-surface rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
              <button
                type="button"
                onClick={() => setPreviewExamPkg(null)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                ← Kembali ke Daftar Paket Ujian
              </button>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  {(() => {
                    const sm = SUBJECT_META[normalizeSubjectKey(previewExamPkg.subject)];
                    return (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${sm.badgeClass}`}>
                        {sm.label}
                      </span>
                    );
                  })()}
                  <h2 className="font-display text-2xl font-bold text-slate-900">{previewExamPkg.title}</h2>
                </div>
                {previewExamPkg.accessMode === 'gratis' && previewExamPkg.maxAttempts ? (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl tabular-nums">
                    Gratis · Sisa {previewExamPkg.remainingAttempts ?? 0} / {previewExamPkg.maxAttempts} kesempatan
                  </span>
                ) : previewExamPkg.accessMode === 'gratis' ? (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
                    Gratis · Bebas Akses
                  </span>
                ) : (
                  <span className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-xl">
                    {previewExamPkg.isUnlocked ? 'Akses Token Terbuka' : 'Memerlukan Token'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                <span>Kategori: {previewExamPkg.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{previewExamPkg.questionCount} Soal</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Durasi {previewExamPkg.durationMinutes} Menit</span>
              </div>
              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 text-sm text-slate-800 space-y-2">
                <p className="font-bold text-sky-900">Petunjuk Pengerjaan Ujian:</p>
                <p className="whitespace-pre-line">
                  {previewExamPkg.instructions || 'Bacalah teks dengan teliti. Pastikan semua nomor terjawab sebelum menekan tombol Kumpulkan.'}
                </p>
              </div>
              {previewExamPkg.accessMode === 'gratis' &&
              previewExamPkg.maxAttempts &&
              (previewExamPkg.remainingAttempts ?? 0) <= 0 &&
              !previewExamPkg.activeSessionId ? (
                <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-4 space-y-3">
                  <p className="text-sm font-bold text-orange-900">
                    Kesempatan gratis {previewExamPkg.maxAttempts} kali untuk paket ini telah habis.
                  </p>
                  <p className="text-xs text-orange-800">
                    Lanjutkan latihanmu dengan membeli akses semua paket soal TKA di Lynk.id!
                  </p>
                  <a
                    href={safeExternalHref(lynkIdUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-sm shadow-sm hover:brightness-105"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Beli Paket Soal di Lynk.id ({promoBannerText})</span>
                  </a>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleStartExam(previewExamPkg.id)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold text-sm shadow-[0_10px_22px_-8px_rgba(56,189,248,0.65)] hover:brightness-105 disabled:opacity-60 cursor-pointer"
                >
                  {previewExamPkg.activeSessionId ? 'Lanjutkan Sesi Ujian' : 'Mulai Ujian TKA Sekarang'}
                </button>
              )}
            </div>
          ) : (
            /* EXAM PACKAGE LIST */
            <div className="space-y-6">
              <section className="glass-surface rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-7 p-6 sm:p-8 bg-gradient-to-br from-white/70 to-sky-50/40">
                  <p className="text-xs font-semibold text-sky-700 mb-1">Evaluasi & Simulasi TKA</p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
                    Ujian TKA Terpadu
                  </h2>
                  <p className="text-sm text-slate-600">
                    Pilih paket simulasi TKA Bahasa Indonesia, Matematika, dan IPAS (PG, MCMA, dan Kategorisasi). Tersedia paket gratis hingga 5 kali kesempatan atau akses penuh dengan token.
                  </p>
                </div>
                <div className="lg:col-span-5 h-44 lg:h-full bg-sky-50/50">
                  <img
                    src={resolveAssetUrl('/src/assets/images/tka_exam_3d_1796195366523.jpg')}
                    alt="Ilustrasi ujian TKA digital PAKET SINAU"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </section>

              {/* Support & Appreciation Banner + Optional Token Input */}
              {hasAllTokenAccess ? (
                <div className="space-y-4">
                  <SupportAppreciationBanner config={supportBanner} />
                  <section className="glass-surface rounded-3xl p-5 border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 via-white/85 to-sky-50/80">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                          <Unlock className="w-4 h-4" />
                          <span>Akses Penuh Semua Paket Soal TKA Aktif</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                          Token aksesmu sudah tersimpan pada akun ini. Semua paket soal TKA langsung terbuka tanpa perlu mengisi token lagi.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-100/90 border border-emerald-200 text-emerald-800 text-xs font-bold whitespace-nowrap">
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Aktif Permanen · Bebas Token</span>
                      </span>
                    </div>
                  </section>
                </div>
              ) : (
                <SupportAppreciationBanner
                  config={supportBanner}
                  rightSlot={
                    <form onSubmit={(e) => void handleRedeemToken(e, null)} className="glass-card-soft rounded-2xl p-4 space-y-2.5 border border-sky-200/70">
                      <label htmlFor="quick-token-input" className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <KeyRound className="w-4 h-4 text-sky-700" />
                        <span>Sudah Punya Kode Token?</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="quick-token-input"
                          type="text"
                          value={tokenCodeInput}
                          onChange={(e) => setTokenCodeInput(e.target.value.toUpperCase())}
                          placeholder="Masukkan token (cth: TKA2026)"
                          className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm font-mono uppercase text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                        />
                        <button
                          type="submit"
                          disabled={redeemingToken}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-xs font-bold whitespace-nowrap hover:brightness-105 disabled:opacity-60 cursor-pointer"
                        >
                          {redeemingToken ? 'Memeriksa...' : 'Aktifkan Token'}
                        </button>
                      </div>
                    </form>
                  }
                />
              )}

              {/* Assignment Tabs */}
              {(() => {
                const assignedCount = countAssignedExams(exams);
                return (
                  <div className="flex flex-wrap items-center gap-2" data-testid="exam-assignment-tabs">
                    <button
                      type="button"
                      onClick={() => setExamAssignmentTab('all')}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                        examAssignmentTab === 'all'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'glass-card-soft text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua Paket
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamAssignmentTab('assigned')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                        examAssignmentTab === 'assigned'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'glass-card-soft text-indigo-700 hover:text-indigo-900 border border-indigo-200/80'
                      }`}
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Tugas dari Guru ({assignedCount})</span>
                    </button>
                  </div>
                );
              })()}

              {/* Subject Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3" data-testid="exam-subject-filter">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExamSubjectFilter('all')}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      examSubjectFilter === 'all'
                        ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                        : 'glass-card-soft text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Semua Mapel ({examAssignmentTab === 'assigned' ? countAssignedExams(exams) : exams.length})
                  </button>
                  {SUBJECT_KEYS.map((sk) => {
                    const basePool = examAssignmentTab === 'assigned' ? exams.filter(isExamAssigned) : exams;
                    const count = basePool.filter((e) => normalizeSubjectKey(e.subject) === sk).length;
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => setExamSubjectFilter(sk)}
                        className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                          examSubjectFilter === sk
                            ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-sm'
                            : 'glass-card-soft text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {SUBJECT_META[sk].label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const filteredExams = filterAndSortStudentExams(exams, {
                  assignmentTab: examAssignmentTab,
                  subjectFilter: examSubjectFilter,
                });
                if (filteredExams.length === 0) {
                  if (examAssignmentTab === 'assigned') {
                    return (
                      <div className="glass-surface rounded-3xl p-8 text-center">
                        <p className="font-display text-lg font-bold text-slate-900 mb-1">
                          Belum Ada Tugas dari Guru
                        </p>
                        <p className="text-sm text-slate-500">
                          Belum ada tugas dari guru. Kamu tetap bisa berlatih dari semua paket.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="glass-surface rounded-3xl p-8 text-center">
                      <p className="font-display text-lg font-bold text-slate-900 mb-1">
                        Belum Ada Paket Ujian Tersedia
                      </p>
                      <p className="text-sm text-slate-500">
                        {examSubjectFilter === 'all'
                          ? 'Guru kelasmu atau Admin Master belum mengaktifkan paket ujian TKA.'
                          : `Belum ada paket ujian TKA aktif untuk mata pelajaran ${SUBJECT_META[examSubjectFilter].label}.`}
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredExams.map((pkg) => {
                      const isFree = pkg.accessMode === 'gratis';
                      const isFreeExhausted =
                        isFree &&
                        pkg.maxAttempts !== null &&
                        pkg.maxAttempts !== undefined &&
                        (pkg.remainingAttempts ?? 0) <= 0 &&
                        !pkg.activeSessionId;
                      const isTokenLocked = pkg.accessMode === 'token' && !pkg.isUnlocked && !pkg.activeSessionId;
                      const subjectMeta = SUBJECT_META[normalizeSubjectKey(pkg.subject)];
                      const isAssigned = isExamAssigned(pkg);
                      const isAssignedDone = isAssigned && Boolean(pkg.latestResult);
                      const dueLabel = isAssigned ? formatIndonesianDueDate(pkg.dueAt) : null;

                      return (
                        <div
                          key={pkg.id}
                          className={`glass-surface rounded-3xl p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform ${
                            isAssignedDone
                              ? 'ring-2 ring-emerald-300/90'
                              : isAssigned
                                ? 'ring-2 ring-indigo-300/90'
                                : ''
                          }`}
                        >
                          <div>
                            {isAssigned && (
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                {isAssignedDone ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-extrabold tracking-wide shadow-xs">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Tugas Selesai</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-[11px] font-extrabold tracking-wide shadow-xs">
                                    <ClipboardCheck className="w-3.5 h-3.5" />
                                    <span>Tugas dari Guru</span>
                                  </span>
                                )}
                                {dueLabel && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-xl">
                                    <Calendar className="w-3 h-3" />
                                    <span>Tenggat: {dueLabel}</span>
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${subjectMeta.badgeClass}`}>
                                  {subjectMeta.label}
                                </span>
                                {isFree && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg border border-amber-300 bg-amber-100 text-[11px] font-extrabold tracking-wide text-amber-900">
                                    GRATIS
                                  </span>
                                )}
                                <span className="font-semibold text-sky-700">{pkg.category}</span>
                              </div>
                              <span className="tabular-nums">{pkg.durationMinutes} Menit · {pkg.questionCount} Soal</span>
                            </div>
                            <h3 className="font-display text-lg font-bold text-slate-900 mb-1">{pkg.title}</h3>
                            <p className="text-sm text-slate-600">
                              {pkg.description || `Paket simulasi TKA ${subjectMeta.label} SD.`}
                            </p>
                          </div>

                        <div className="space-y-3">
                          {isFree && pkg.maxAttempts ? (
                            <div
                              className={`rounded-2xl border px-4 py-2.5 flex items-center justify-between text-xs ${
                                isFreeExhausted
                                  ? 'bg-rose-50/80 border-rose-200 text-rose-800'
                                  : 'bg-sky-50/80 border-sky-200 text-sky-900'
                              }`}
                            >
                              <span className="font-semibold">Paket Gratis (Maks. {pkg.maxAttempts}x)</span>
                              <span className="font-mono font-bold tabular-nums">
                                Sisa {pkg.remainingAttempts ?? 0} / {pkg.maxAttempts}
                              </span>
                            </div>
                          ) : isFree ? (
                            <div className="rounded-2xl border px-4 py-2.5 flex items-center justify-between text-xs bg-emerald-50/80 border-emerald-200 text-emerald-800">
                              <span className="inline-flex items-center gap-1.5 font-semibold">
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Paket Gratis · Bebas Akses</span>
                              </span>
                              <span className="font-semibold">Siap Dikerjakan</span>
                            </div>
                          ) : (
                            <div
                              className={`rounded-2xl border px-4 py-2.5 flex items-center justify-between text-xs ${
                                isTokenLocked
                                  ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                                  : 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 font-semibold">
                                {isTokenLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                <span>{isTokenLocked ? 'Terkunci · Memerlukan Token' : 'Akses Token Aktif'}</span>
                              </span>
                              <span className="font-semibold">
                                {isTokenLocked ? 'Klik untuk isi token' : 'Siap Dikerjakan'}
                              </span>
                            </div>
                          )}

                          {pkg.latestResult && (
                            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 flex items-center justify-between text-xs">
                              <span className="font-semibold text-emerald-800">Nilai Terakhir</span>
                              <span className="font-mono font-bold text-emerald-900 tabular-nums">
                                {pkg.latestResult.score} ({pkg.latestResult.correctCount}/{pkg.latestResult.totalQuestions} benar)
                              </span>
                            </div>
                          )}

                          {isTokenLocked ? (
                            <button
                              type="button"
                              onClick={() => setTokenGatePkg(pkg)}
                              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <KeyRound className="w-4 h-4" />
                              <span>Masukkan Token / Beli di Lynk.id</span>
                            </button>
                          ) : isFreeExhausted ? (
                            <a
                              href={safeExternalHref(lynkIdUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 inline-flex items-center justify-center gap-2"
                            >
                              <ShoppingBag className="w-4 h-4" />
                              <span>Kesempatan Habis · Beli Promo 20.000</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPreviewExamPkg(pkg)}
                              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 cursor-pointer"
                            >
                              {pkg.activeSessionId ? 'Lanjutkan Ujian' : pkg.latestResult ? 'Kerjakan Ulang / Lihat Petunjuk' : 'Buka Petunjuk Ujian'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  </div>
                );
              })()}

              {/* Token Gate Modal when clicking a locked package */}
              {tokenGatePkg && (
                <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="token-modal-title"
                    className="glass-surface bg-white/95 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-bold text-amber-600">Paket Soal Memerlukan Token</p>
                          {(() => {
                            const sm = SUBJECT_META[normalizeSubjectKey(tokenGatePkg.subject)];
                            return (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-bold ${sm.badgeClass}`}>
                                {sm.shortLabel}
                              </span>
                            );
                          })()}
                        </div>
                        <h3 id="token-modal-title" className="font-display text-lg font-bold text-slate-900 mt-0.5">
                          {tokenGatePkg.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTokenGatePkg(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Tutup
                      </button>
                    </div>

                    <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 space-y-2.5">
                      <p className="text-xs font-bold text-orange-800">{promoBannerText}</p>
                      <p className="text-xs text-slate-700">
                        Sekali memasukkan token, <strong>semua paket soal TKA langsung terbuka permanen</strong> untuk akunmu dan tidak perlu mengisi token lagi saat login nanti.
                      </p>
                      <a
                        href={safeExternalHref(lynkIdUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold shadow-sm hover:brightness-105"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Beli Soal di Lynk.id · {promoBannerText}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <form onSubmit={(e) => void handleRedeemToken(e, tokenGatePkg)} className="space-y-3">
                      <div>
                        <label htmlFor="modal-token-input" className="block text-xs font-bold text-slate-700 mb-1">
                          Masukkan Kode Token dari Admin
                        </label>
                        <input
                          id="modal-token-input"
                          type="text"
                          required
                          value={tokenCodeInput}
                          onChange={(e) => setTokenCodeInput(e.target.value.toUpperCase())}
                          placeholder="Contoh: TKA2026"
                          className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm font-mono uppercase text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setTokenGatePkg(null)}
                          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={redeemingToken}
                          className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-xs font-bold hover:brightness-105 disabled:opacity-60 cursor-pointer"
                        >
                          {redeemingToken ? 'Memeriksa...' : 'Aktifkan & Buka Soal'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MENU 6: PROFIL PESERTA */}
      {activeMenu === 'profil' && (
        <ProfileSettingsView user={user} onUserUpdated={onUserUpdated} onToast={onToast} />
      )}
    </AppShell>
  );
}
