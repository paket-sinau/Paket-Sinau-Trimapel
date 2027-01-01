import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  ClipboardCheck,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  GraduationCap,
  Heart,
  KeyRound,
  Layers,
  Megaphone,
  Pencil,
  PlayCircle,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Upload,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { apiRequest, downloadCsvFile, resetManagedUserPassword } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { parseTimestampMs } from '../../utils/date';
import { toYoutubeWatchUrl } from '../../utils/youtube';
import { validateUsername } from '../../utils/username';
import {
  SUBJECT_KEYS,
  SUBJECT_META,
  normalizeSubjectKey,
  type ActivityLog,
  type ActivitySchedule,
  type Announcement,
  type AuthUser,
  type Chapter,
  type ExamToken,
  type LearningMaterial,
  type MaterialFile,
  type Question,
  type School,
  type SchoolClass,
  type SubjectKey,
} from '../../types/domain';
import { AppShell, type NavItem } from '../layout/AppShell';
import { ProfileSettingsView } from '../shared/ProfileSettingsView';
import { BadgeVisual } from '../ui/BadgeVisual';
import { ConfirmDialog } from '../ui/ToastAndModal';
import { QuestionBankSection } from './QuestionBankSection';
import { ExamPackageSection, type AdminExamPackageItem } from './ExamPackageSection';
import { CheckpointManagerPanel } from '../interactive/CheckpointManagerPanel';
import { VirtualLabManagerPanel } from '../labs/VirtualLabManagerPanel';
import { ComicManagerPanel } from '../comics/ComicManagerPanel';

const ADMIN_NAV: NavItem[] = [
  { id: 'statistik', label: 'Dashboard Statistik', icon: BarChart3 },
  { id: 'sekolah', label: 'Manajemen Sekolah', icon: Building2 },
  { id: 'guru', label: 'Manajemen Guru', icon: UserCheck },
  { id: 'siswa', label: 'Manajemen Peserta Didik', icon: Users },
  { id: 'kelas', label: 'Manajemen Kelas', icon: GraduationCap },
  { id: 'bab', label: 'Manajemen Bab', icon: Layers },
  { id: 'video_interaktif', label: 'Video Interaktif', icon: PlayCircle },
  { id: 'laboratorium_maya', label: 'Laboratorium Maya', icon: FlaskConical },
  { id: 'komik_interaktif', label: 'Komik Interaktif', icon: BookOpen },
  { id: 'materi', label: 'Manajemen Materi', icon: BookOpen },
  { id: 'bank_soal', label: 'Bank Soal', icon: Database },
  { id: 'paket_ujian', label: 'Manajemen Paket Ujian', icon: ClipboardCheck },
  { id: 'token_promo', label: 'Token & Promo TKA', icon: KeyRound },
  { id: 'jadwal', label: 'Jadwal Kegiatan', icon: Calendar },
  { id: 'lencana', label: 'Manajemen Lencana', icon: Award },
  { id: 'laporan', label: 'Laporan Hasil Belajar', icon: FileText },
  { id: 'pengumuman', label: 'Pengumuman', icon: Megaphone },
  { id: 'pengaturan', label: 'Pengaturan Aplikasi', icon: Settings },
  { id: 'profil', label: 'Profil & Password Admin', icon: User },
  { id: 'log', label: 'Log Aktivitas', icon: Activity },
];

type AdminTeacherRow = {
  id: string;
  username: string;
  email: string | null;
  fullName: string;
  isActive: boolean;
  schoolId: string | null;
  schoolName: string | null;
};

type AdminStudentRow = {
  id: string;
  username: string;
  email: string | null;
  fullName: string;
  isActive: boolean;
  schoolId: string;
  schoolName: string;
  classId: string | null;
  className: string | null;
  nisn: string | null;
  createdAt?: string;
};

export function AdminPortal({
  user,
  onUserUpdated,
  onLogout,
  onToast,
}: {
  user: AuthUser;
  onUserUpdated?: (user: AuthUser) => void;
  onLogout: () => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [activeMenu, setActiveMenu] = useState('statistik');

  // Core data states
  const [stats, setStats] = useState<{
    schoolsCount: number;
    teachersCount: number;
    studentsCount: number;
    materialsCount: number;
    chaptersCount: number;
    packagesCount: number;
    questionsCount: number;
    totalQuestionActivities: number;
    averageMasteryPercent: number;
    topSchool: { id: string; name: string; activity_total: number } | null;
  } | null>(null);

  const [schools, setSchools] = useState<School[]>([]);
  const [teachers, setTeachers] = useState<AdminTeacherRow[]>([]);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [students, setStudents] = useState<AdminStudentRow[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentSchoolFilter, setStudentSchoolFilter] = useState('');
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterSubjectFilter, setChapterSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [selectedCheckpointChapterId, setSelectedCheckpointChapterId] = useState<string | null>(null);
  const [materialsData, setMaterialsData] = useState<{
    materials: Array<LearningMaterial & { chapterTitle?: string; chapterSubject?: SubjectKey }>;
    files: MaterialFile[];
  }>({ materials: [], files: [] });
  const [materialSubjectFilter, setMaterialSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [packages, setPackages] = useState<AdminExamPackageItem[]>([]);
  const [tokens, setTokens] = useState<ExamToken[]>([]);
  const [schedules, setSchedules] = useState<ActivitySchedule[]>([]);
  const [badges, setBadges] = useState<Array<{
    id: string;
    order_index: number;
    subject?: SubjectKey;
    name: string;
    description: string;
    criteria_text: string;
    color_theme?: string;
    icon_name?: string;
    awarded_count: number;
  }>>([]);
  const [badgeSubjectFilter, setBadgeSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [reports, setReports] = useState<{
    chapterStats: Array<{ id: string; title: string; subject?: SubjectKey; avg_score: number; attempts_count: number; completed_students: number }>;
    examSummary: Array<{ id: string; title: string; subject?: SubjectKey; total_taken: number; avg_score: number; passed_count: number }>;
    studentResults: Array<{ id: string; full_name: string; school_name: string; class_name: string | null; chapters_done: number; avg_practice: number; avg_exam: number; badges_count: number }>;
  } | null>(null);
  const [reportSchoolFilter, setReportSchoolFilter] = useState('');
  const [reportSubjectFilter, setReportSubjectFilter] = useState<'all' | SubjectKey>('all');

  // Settings & Promo form
  const [platformName, setPlatformName] = useState('PAKET SINAU');
  const [tagline, setTagline] = useState('Belajar dengan Semangat, Raih Masa Depan yang Hebat!');
  const [motivationsText, setMotivationsText] = useState(
    'Setiap langkah belajar adalah bekal menuju keberhasilan. Teruslah berusaha, berani mencoba, dan jangan mudah menyerah. Kuasai Bahasa Indonesia, Matematika, dan IPAS dengan penuh semangat. Percayalah, setiap usaha yang kamu lakukan hari ini akan membawamu semakin dekat dengan cita-cita. Kamu pasti bisa menjadi generasi hebat!'
  );
  const [lynkIdUrl, setLynkIdUrl] = useState('https://lynk.id');
  const [promoBannerText, setPromoBannerText] = useState('Promo Semua Paket Soal Senilai 20.000');
  const [supportBannerTitle, setSupportBannerTitle] = useState('Apresiasi Karya, Dukung Pendidikan!');
  const [supportBannerDescription, setSupportBannerDescription] = useState(
    'Paket Sinau hadir untuk membantu siswa belajar dan berlatih secara lebih mudah. Jika aplikasi ini memberikan manfaat bagi Anda, dukungan dan apresiasi sukarela dari Anda akan menjadi penyemangat bagi kami untuk terus mengembangkan fitur, menghadirkan materi berkualitas, dan memberikan manfaat pendidikan yang lebih luas.'
  );
  const [supportBannerButtonText, setSupportBannerButtonText] = useState('BERIKAN DUKUNGAN');
  const [supportBannerUrl, setSupportBannerUrl] = useState('');
  const [supportBannerVisible, setSupportBannerVisible] = useState(true);
  const [savingSupportBanner, setSavingSupportBanner] = useState(false);

  // Confirm delete dialog
  const [confirmDelete, setConfirmDelete] = useState<{ title: string; message: string; onConfirm: () => Promise<void> } | null>(null);

  // Forms: School
  const [schName, setSchName] = useState('');
  const [schNpsn, setSchNpsn] = useState('');
  const [schCity, setSchCity] = useState('');
  const [schProvince, setSchProvince] = useState('');

  // Forms: Teacher
  const [tFullName, setTFullName] = useState('');
  const [tUsername, setTUsername] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPassword, setTPassword] = useState('');
  const [tSchoolId, setTSchoolId] = useState('');
  const [editingTeacher, setEditingTeacher] = useState<AdminTeacherRow | null>(null);
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editTeacherEmail, setEditTeacherEmail] = useState('');
  const [editTeacherSchoolId, setEditTeacherSchoolId] = useState('');
  const [editTeacherPassword, setEditTeacherPassword] = useState('');
  const [editTeacherConfirmPassword, setEditTeacherConfirmPassword] = useState('');
  const [showEditTeacherPass, setShowEditTeacherPass] = useState(false);
  const [resettingTeacherPass, setResettingTeacherPass] = useState(false);
  const [savingTeacherEdit, setSavingTeacherEdit] = useState(false);

  // Forms: Student
  const [sFullName, setSFullName] = useState('');
  const [sNisn, setSNisn] = useState('');
  const [sUsername, setSUsername] = useState('');
  const [sPassword, setSPassword] = useState('');
  const [sSchoolId, setSSchoolId] = useState('');
  const [sClassId, setSClassId] = useState('');
  const [editingStudent, setEditingStudent] = useState<AdminStudentRow | null>(null);
  const [editStudentName, setEditStudentName] = useState('');
  const [editStudentNisn, setEditStudentNisn] = useState('');
  const [editStudentSchoolId, setEditStudentSchoolId] = useState('');
  const [editStudentClassId, setEditStudentClassId] = useState('');
  const [editStudentPassword, setEditStudentPassword] = useState('');
  const [editStudentConfirmPassword, setEditStudentConfirmPassword] = useState('');
  const [showEditStudentPass, setShowEditStudentPass] = useState(false);
  const [resettingStudentPass, setResettingStudentPass] = useState(false);
  const [savingStudentEdit, setSavingStudentEdit] = useState(false);

  // Forms: Class
  const [cSchoolId, setCSchoolId] = useState('');
  const [cName, setCName] = useState('');
  const [cGrade, setCGrade] = useState(6);

  // Forms: Chapter
  const [chSubject, setChSubject] = useState<SubjectKey>('bahasa_indonesia');
  const [chTitle, setChTitle] = useState('');
  const [chSubtitle, setChSubtitle] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [chOrder, setChOrder] = useState(1);
  const [chTopicKey, setChTopicKey] = useState('ide_pokok');
  const [chVideoUrl, setChVideoUrl] = useState('');
  const [chVideoTitle, setChVideoTitle] = useState('');
  const [chPublished, setChPublished] = useState(true);
  const [editingVideoChapterId, setEditingVideoChapterId] = useState<string | null>(null);
  const [editChapterSubject, setEditChapterSubject] = useState<SubjectKey>('bahasa_indonesia');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editVideoTitle, setEditVideoTitle] = useState('');
  const [savingChapterVideo, setSavingChapterVideo] = useState(false);

  // Forms: Material & File Upload
  const [matChapterId, setMatChapterId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matExplanation, setMatExplanation] = useState('');
  const [matKeyPoints, setMatKeyPoints] = useState('');
  const [matExamples, setMatExamples] = useState('');
  const [matSummary, setMatSummary] = useState('');
  const [matKeywords, setMatKeywords] = useState('');
  const [matVideoUrl, setMatVideoUrl] = useState('');
  const [matIllustrationUrl, setMatIllustrationUrl] = useState('');

  // Forms: Exam Token
  const [tkCode, setTkCode] = useState('');
  const [tkDesc, setTkDesc] = useState('');
  const [tkMaxUses, setTkMaxUses] = useState('');
  const [tkExpiresAt, setTkExpiresAt] = useState('');

  // Forms: Schedule & Announcement
  const [actTitle, setActTitle] = useState('');
  const [actType, setActType] = useState('ujian');
  const [actDate, setActDate] = useState('');
  const [actSchoolId, setActSchoolId] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'penting'>('normal');

  const refreshData = async () => {
    try {
      const [st, sc, tc, su, cl, ch, mt, qs, pk, tk, sd, bg, an, lg, rp, cfg] = await Promise.all([
        apiRequest<typeof stats>('/api/admin/stats'),
        apiRequest<{ schools: School[] }>('/api/admin/schools'),
        apiRequest<{ teachers: typeof teachers }>('/api/admin/teachers'),
        apiRequest<{ students: typeof students }>('/api/admin/students'),
        apiRequest<{ classes: SchoolClass[] }>('/api/admin/classes'),
        apiRequest<{ chapters: Chapter[] }>('/api/admin/chapters'),
        apiRequest<typeof materialsData>('/api/admin/materials'),
        apiRequest<{ questions: Question[] }>('/api/admin/questions'),
        apiRequest<{ packages: typeof packages }>('/api/admin/exam-packages'),
        apiRequest<{ tokens: ExamToken[] }>('/api/admin/tokens'),
        apiRequest<{ schedules: ActivitySchedule[] }>('/api/admin/schedules'),
        apiRequest<{ badges: typeof badges }>('/api/admin/badges'),
        apiRequest<{ announcements: Announcement[] }>('/api/admin/announcements'),
        apiRequest<{ logs: ActivityLog[] }>('/api/admin/logs?limit=60'),
        apiRequest<typeof reports>(`/api/admin/reports${reportSchoolFilter ? `?schoolId=${reportSchoolFilter}` : ''}`),
        apiRequest<{ settings: Record<string, unknown> }>('/api/admin/settings'),
      ]);
      setStats(st);
      setSchools(sc.schools);
      setTeachers(tc.teachers);
      setStudents(su.students);
      setClasses(cl.classes);
      setChapters(ch.chapters);
      setMaterialsData(mt);
      setQuestions(qs.questions);
      setPackages(pk.packages);
      setTokens(tk.tokens);
      setSchedules(sd.schedules);
      setBadges(bg.badges);
      setAnnouncements(an.announcements);
      setLogs(lg.logs);
      setReports(rp);
      if (cfg.settings.platform_name) setPlatformName(String(cfg.settings.platform_name));
      if (cfg.settings.tagline) setTagline(String(cfg.settings.tagline));
      if (cfg.settings.lynk_id_url) setLynkIdUrl(String(cfg.settings.lynk_id_url));
      if (cfg.settings.promo_banner_text) setPromoBannerText(String(cfg.settings.promo_banner_text));
      if (typeof cfg.settings.support_banner_title === 'string') setSupportBannerTitle(cfg.settings.support_banner_title);
      if (typeof cfg.settings.support_banner_description === 'string') {
        setSupportBannerDescription(cfg.settings.support_banner_description);
      }
      if (typeof cfg.settings.support_banner_button_text === 'string') {
        setSupportBannerButtonText(cfg.settings.support_banner_button_text);
      }
      if (typeof cfg.settings.support_banner_url === 'string') setSupportBannerUrl(cfg.settings.support_banner_url);
      if (typeof cfg.settings.support_banner_visible === 'boolean') {
        setSupportBannerVisible(cfg.settings.support_banner_visible);
      }
      if (Array.isArray(cfg.settings.daily_motivations)) {
        setMotivationsText((cfg.settings.daily_motivations as string[]).join('\n'));
      }
      if (sc.schools.length > 0) {
        const firstId = sc.schools[0].id;
        if (!tSchoolId) setTSchoolId(firstId);
        if (!sSchoolId) setSSchoolId(firstId);
        if (!cSchoolId) setCSchoolId(firstId);
      }
      if (ch.chapters.length === 0) {
        setMatChapterId('');
      } else {
        const currentExists = ch.chapters.some((c) => c.id === matChapterId);
        if (!matChapterId || !currentExists) {
          const matchingChapter =
            materialSubjectFilter === 'all'
              ? ch.chapters[0]
              : ch.chapters.find((c) => normalizeSubjectKey(c.subject) === materialSubjectFilter) || ch.chapters[0];
          setMatChapterId(matchingChapter?.id || '');
        }
      }
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  useEffect(() => {
    void refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportSchoolFilter]);

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/schools', {
        method: 'POST',
        body: JSON.stringify({ name: schName, npsn: schNpsn, city: schCity, province: schProvince }),
      });
      setSchName('');
      setSchNpsn('');
      setSchCity('');
      setSchProvince('');
      onToast('success', 'Sekolah baru berhasil ditambahkan.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameCheck = validateUsername(tUsername);
    if (!usernameCheck.valid) {
      onToast('error', usernameCheck.error || 'Username guru tidak valid.');
      return;
    }
    try {
      await apiRequest('/api/admin/teachers', {
        method: 'POST',
        body: JSON.stringify({
          fullName: tFullName,
          username: usernameCheck.username,
          email: tEmail || undefined,
          password: tPassword,
          schoolId: tSchoolId,
        }),
      });
      setTFullName('');
      setTUsername('');
      setTEmail('');
      setTPassword('');
      onToast('success', 'Akun Guru berhasil dibuat.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const openEditTeacherModal = (teacher: AdminTeacherRow) => {
    setEditingTeacher(teacher);
    setEditTeacherName(teacher.fullName);
    setEditTeacherEmail(teacher.email || '');
    setEditTeacherSchoolId(teacher.schoolId || '');
    setEditTeacherPassword('');
    setEditTeacherConfirmPassword('');
    setShowEditTeacherPass(false);
  };

  const handleResetTeacherPassword = async () => {
    if (!editingTeacher || resettingTeacherPass) return;
    if (editTeacherPassword.length < 6) {
      onToast('error', 'Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (editTeacherPassword !== editTeacherConfirmPassword) {
      onToast('error', 'Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setResettingTeacherPass(true);
    try {
      const res = await resetManagedUserPassword({
        targetUserId: editingTeacher.id,
        newPassword: editTeacherPassword,
      });
      setEditTeacherPassword('');
      setEditTeacherConfirmPassword('');
      onToast('success', res.message || `Kata sandi guru "${editingTeacher.fullName}" berhasil diperbarui.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setResettingTeacherPass(false);
    }
  };

  const handleSaveTeacherEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher || savingTeacherEdit) return;
    if (!editTeacherName.trim()) {
      onToast('error', 'Nama lengkap guru wajib diisi.');
      return;
    }
    setSavingTeacherEdit(true);
    try {
      await apiRequest(`/api/admin/teachers/${editingTeacher.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editTeacherName.trim(),
          email: editTeacherEmail.trim() || null,
          schoolId: editTeacherSchoolId || undefined,
        }),
      });
      setEditingTeacher(null);
      setEditTeacherPassword('');
      setEditTeacherConfirmPassword('');
      onToast('success', `Data guru "${editTeacherName.trim()}" berhasil diperbarui.`);
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingTeacherEdit(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameCheck = validateUsername(sUsername);
    if (!usernameCheck.valid) {
      onToast('error', usernameCheck.error || 'Username peserta didik tidak valid.');
      return;
    }
    try {
      await apiRequest('/api/admin/students', {
        method: 'POST',
        body: JSON.stringify({
          fullName: sFullName,
          nisn: sNisn,
          username: usernameCheck.username,
          password: sPassword,
          schoolId: sSchoolId,
          classId: sClassId || undefined,
        }),
      });
      setSFullName('');
      setSNisn('');
      setSUsername('');
      setSPassword('');
      onToast('success', 'Peserta didik berhasil didaftarkan.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const openEditStudentModal = (student: AdminStudentRow) => {
    setEditingStudent(student);
    setEditStudentName(student.fullName);
    setEditStudentNisn(student.nisn || '');
    setEditStudentSchoolId(student.schoolId);
    setEditStudentClassId(student.classId || '');
    setEditStudentPassword('');
    setEditStudentConfirmPassword('');
    setShowEditStudentPass(false);
  };

  const handleResetStudentPassword = async () => {
    if (!editingStudent || resettingStudentPass) return;
    if (editStudentPassword.length < 6) {
      onToast('error', 'Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (editStudentPassword !== editStudentConfirmPassword) {
      onToast('error', 'Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setResettingStudentPass(true);
    try {
      const res = await resetManagedUserPassword({
        targetUserId: editingStudent.id,
        newPassword: editStudentPassword,
      });
      setEditStudentPassword('');
      setEditStudentConfirmPassword('');
      onToast('success', res.message || `Kata sandi peserta didik "${editingStudent.fullName}" berhasil diperbarui.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setResettingStudentPass(false);
    }
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent || savingStudentEdit) return;
    if (!editStudentName.trim()) {
      onToast('error', 'Nama lengkap peserta didik wajib diisi.');
      return;
    }
    setSavingStudentEdit(true);
    try {
      await apiRequest(`/api/admin/students/${editingStudent.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editStudentName.trim(),
          nisn: editStudentNisn.trim() || null,
          schoolId: editStudentSchoolId || undefined,
          classId: editStudentClassId || null,
        }),
      });
      setEditingStudent(null);
      setEditStudentPassword('');
      setEditStudentConfirmPassword('');
      onToast('success', `Data peserta didik "${editStudentName.trim()}" berhasil diperbarui.`);
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingStudentEdit(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/classes', {
        method: 'POST',
        body: JSON.stringify({ schoolId: cSchoolId, name: cName, gradeLevel: cGrade }),
      });
      setCName('');
      onToast('success', 'Kelas berhasil dibuat.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/chapters', {
        method: 'POST',
        body: JSON.stringify({
          subject: chSubject,
          title: chTitle,
          subtitle: chSubtitle,
          description: chDesc,
          orderIndex: chOrder,
          masteryTopicKey: chTopicKey,
          videoUrl: chVideoUrl.trim() || undefined,
          videoTitle: chVideoTitle.trim() || undefined,
          isPublished: chPublished,
        }),
      });
      setChTitle('');
      setChSubtitle('');
      setChDesc('');
      setChVideoUrl('');
      setChVideoTitle('');
      onToast('success', 'Bab berhasil disimpan.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleSaveChapterVideo = async (chapterId: string) => {
    setSavingChapterVideo(true);
    try {
      await apiRequest(`/api/admin/chapters/${chapterId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          subject: editChapterSubject,
          videoUrl: editVideoUrl.trim() || null,
          videoTitle: editVideoTitle.trim() || null,
        }),
      });
      setEditingVideoChapterId(null);
      onToast('success', 'Mata pelajaran dan video pembahasan bab berhasil diperbarui.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingChapterVideo(false);
    }
  };

  const handleMaterialFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!matChapterId) {
      onToast('error', 'Pilih bab materi terlebih dahulu sebelum mengunggah berkas.');
      return;
    }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('chapterId', matChapterId);
    try {
      await apiRequest('/api/files/upload', { method: 'POST', body: fd });
      onToast('success', `Berkas "${file.name}" berhasil diunggah ke bab terpilih.`);
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/materials', {
        method: 'POST',
        body: JSON.stringify({
          chapterId: matChapterId,
          subchapterTitle: matTitle,
          explanation: matExplanation,
          keyPoints: matKeyPoints.split('\n').map((s) => s.trim()).filter(Boolean),
          examples: matExamples.split('\n').map((s) => s.trim()).filter(Boolean),
          summary: matSummary,
          keywords: matKeywords.split(',').map((s) => s.trim()).filter(Boolean),
          videoUrl: matVideoUrl || undefined,
          illustrationUrl: matIllustrationUrl.trim() || undefined,
          isPublished: true,
        }),
      });
      setMatTitle('');
      setMatExplanation('');
      setMatKeyPoints('');
      setMatExamples('');
      setMatSummary('');
      setMatKeywords('');
      setMatVideoUrl('');
      setMatIllustrationUrl('');
      onToast('success', 'Materi subbab berhasil disimpan.');
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ id: string; tokenCode: string }>('/api/admin/tokens', {
        method: 'POST',
        body: JSON.stringify({
          tokenCode: tkCode || undefined,
          description: tkDesc || undefined,
          packageId: null,
          maxUses: tkMaxUses ? Number(tkMaxUses) : null,
          expiresAt: tkExpiresAt || null,
          isActive: true,
        }),
      });
      setTkCode('');
      setTkDesc('');
      setTkMaxUses('');
      setTkExpiresAt('');
      onToast('success', `Token "${res.tokenCode}" berhasil dibuat.`);
      void refreshData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const generateRandomTokenCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'TKA-';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setTkCode(code);
  };

  return (
    <AppShell user={user} navItems={ADMIN_NAV} activeMenu={activeMenu} onSelectMenu={setActiveMenu} onLogout={onLogout}>
      {/* 1. STATISTIK */}
      {activeMenu === 'statistik' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Sekolah Terdaftar</p>
              <p className="font-display text-2xl font-bold text-blue-700 mt-1 tabular-nums">{stats.schoolsCount}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Jumlah Guru</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.teachersCount}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Jumlah Peserta Didik</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.studentsCount}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Jumlah Bab & Materi</p>
              <p className="font-display text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                {stats.chaptersCount} / {stats.materialsCount}
              </p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Paket Ujian & Bank Soal</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {stats.packagesCount} / {stats.questionsCount}
              </p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Total Pengerjaan Soal</p>
              <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{stats.totalQuestionActivities}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Rata-rata Penguasaan</p>
              <p className="font-display text-2xl font-bold text-blue-700 mt-1 tabular-nums">{stats.averageMasteryPercent}%</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Sekolah Paling Aktif</p>
              <p className="font-display text-base font-bold text-slate-900 mt-1 truncate">
                {stats.topSchool ? `${stats.topSchool.name} (${stats.topSchool.activity_total})` : 'Belum ada aktivitas'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAJEMEN SEKOLAH */}
      {activeMenu === 'sekolah' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateSchool} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Tambah Sekolah Baru</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input type="text" required value={schName} onChange={(e) => setSchName(e.target.value)} placeholder="SDN Harapan 01" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">NPSN</label>
              <input type="text" value={schNpsn} onChange={(e) => setSchNpsn(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kota/Kabupaten</label>
                <input type="text" value={schCity} onChange={(e) => setSchCity(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Provinsi</label>
                <input type="text" value={schProvince} onChange={(e) => setSchProvince(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">Simpan Sekolah</button>
          </form>

          <div className="lg:col-span-8 glass-surface rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Sekolah</th>
                  <th className="px-4 py-3 font-semibold">NPSN / Kota</th>
                  <th className="px-4 py-3 font-semibold text-right">Guru / Siswa</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schools.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">Belum ada sekolah terdaftar.</td></tr>
                ) : (
                  schools.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.npsn || '-'} · {s.city || '-'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{s.teacherCount ?? 0} / {s.studentCount ?? 0}</td>
                      <td className="px-4 py-3 text-xs font-semibold">{s.isActive ? <span className="text-emerald-700">Aktif</span> : <span className="text-rose-600">Nonaktif</span>}</td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiRequest(`/api/admin/schools/${s.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !s.isActive }) });
                              onToast('success', `Sekolah ${s.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`);
                              void refreshData();
                            } catch (err) {
                              onToast('error', (err as Error).message);
                            }
                          }}
                          className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          {s.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: `Hapus ${s.name}?`,
                              message: 'Sekolah akan dinonaktifkan dan diarsipkan dari daftar aktif.',
                              onConfirm: async () => {
                                try {
                                  await apiRequest(`/api/admin/schools/${s.id}`, { method: 'DELETE' });
                                  setConfirmDelete(null);
                                  onToast('success', `Sekolah "${s.name}" berhasil dihapus.`);
                                  void refreshData();
                                } catch (err) {
                                  setConfirmDelete(null);
                                  onToast('error', (err as Error).message);
                                }
                              },
                            })
                          }
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. MANAJEMEN GURU */}
      {activeMenu === 'guru' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateTeacher} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5 h-fit">
            <h2 className="font-display text-lg font-bold text-slate-900">Tambah Akun Guru</h2>
            <select required value={tSchoolId} onChange={(e) => setTSchoolId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="">Pilih Sekolah</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="text" required value={tFullName} onChange={(e) => setTFullName(e.target.value)} placeholder="Nama Lengkap Guru" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" required value={tUsername} onChange={(e) => setTUsername(e.target.value)} placeholder="Username" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="email" value={tEmail} onChange={(e) => setTEmail(e.target.value)} placeholder="Email (opsional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="password" required minLength={6} value={tPassword} onChange={(e) => setTPassword(e.target.value)} placeholder="Password awal (min 6)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer">Simpan Guru</button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            <div className="glass-surface rounded-3xl p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                  placeholder="Cari nama guru, username, atau sekolah..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total: {teachers.length} guru</span>
            </div>

            <div className="glass-surface rounded-3xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nama Guru</th>
                    <th className="px-4 py-3 font-semibold">Username</th>
                    <th className="px-4 py-3 font-semibold">Sekolah</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers
                    .filter((t) => {
                      const q = teacherSearch.trim().toLowerCase();
                      return (
                        !q ||
                        t.fullName.toLowerCase().includes(q) ||
                        t.username.toLowerCase().includes(q) ||
                        (t.schoolName || '').toLowerCase().includes(q)
                      );
                    })
                    .map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{t.fullName}</p>
                          {t.email && <p className="text-xs text-slate-500">{t.email}</p>}
                        </td>
                        <td className="px-4 py-3 text-slate-600">@{t.username}</td>
                        <td className="px-4 py-3 text-slate-700">{t.schoolName || '-'}</td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          <span className={t.isActive ? 'text-emerald-700' : 'text-rose-600'}>
                            {t.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditTeacherModal(t)}
                              aria-label={`Edit guru ${t.fullName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await apiRequest(`/api/admin/users/${t.id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: !t.isActive }) });
                                  onToast('success', `Akun guru ${t.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`);
                                  void refreshData();
                                } catch (err) {
                                  onToast('error', (err as Error).message);
                                }
                              }}
                              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                            >
                              {t.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. MANAJEMEN PESERTA DIDIK */}
      {activeMenu === 'siswa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateStudent} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5">
            <h2 className="font-display text-lg font-bold text-slate-900">Tambah Peserta Didik</h2>
            <select
              required
              value={sSchoolId}
              onChange={(e) => {
                setSSchoolId(e.target.value);
                setSClassId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Pilih Sekolah</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={sClassId} onChange={(e) => setSClassId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="">Pilih Kelas (Opsional)</option>
              {classes.filter((c) => c.schoolId === sSchoolId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input type="text" required value={sFullName} onChange={(e) => setSFullName(e.target.value)} placeholder="Nama Lengkap" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" value={sNisn} onChange={(e) => setSNisn(e.target.value)} placeholder="NISN" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" required value={sUsername} onChange={(e) => setSUsername(e.target.value)} placeholder="Username" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="password" required minLength={6} value={sPassword} onChange={(e) => setSPassword(e.target.value)} placeholder="Password awal" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">Simpan Siswa</button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            <div className="glass-surface rounded-3xl p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Cari nama, username, atau NISN siswa..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={studentSchoolFilter}
                onChange={(e) => setStudentSchoolFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">Semua Sekolah ({students.length})</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="glass-surface rounded-3xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nama & Kontak</th>
                    <th className="px-4 py-3 font-semibold">Sekolah</th>
                    <th className="px-4 py-3 font-semibold">Kelas</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students
                    .filter((st) => {
                      const matchesSchool = !studentSchoolFilter || st.schoolId === studentSchoolFilter;
                      const q = studentSearch.trim().toLowerCase();
                      const matchesQuery =
                        !q ||
                        st.fullName.toLowerCase().includes(q) ||
                        st.username.toLowerCase().includes(q) ||
                        (st.nisn || '').toLowerCase().includes(q);
                      return matchesSchool && matchesQuery;
                    })
                    .map((st) => (
                      <tr key={st.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {st.fullName} <span className="text-xs font-normal text-slate-500">(@{st.username})</span>
                          </p>
                          {(st.email || st.nisn) && (
                            <p className="text-xs text-slate-500">
                              {st.nisn ? `NISN ${st.nisn}` : ''} {st.email ? `· ${st.email}` : ''}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{st.schoolName}</td>
                        <td className="px-4 py-3 text-slate-600">{st.className || '-'}</td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          <span className={st.isActive ? 'text-emerald-700' : 'text-rose-600'}>
                            {st.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditStudentModal(st)}
                              aria-label={`Edit peserta didik ${st.fullName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await apiRequest(`/api/admin/users/${st.id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: !st.isActive }) });
                                  onToast('success', `Akun peserta didik ${st.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`);
                                  void refreshData();
                                } catch (err) {
                                  onToast('error', (err as Error).message);
                                }
                              }}
                              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                            >
                              {st.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. MANAJEMEN KELAS */}
      {activeMenu === 'kelas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateClass} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5">
            <h2 className="font-display text-lg font-bold text-slate-900">Tambah Kelas</h2>
            <select required value={cSchoolId} onChange={(e) => setCSchoolId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="text" required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nama Kelas (contoh: 6A)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" min={1} max={6} value={cGrade} onChange={(e) => setCGrade(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">Simpan Kelas</button>
          </form>
          <div className="lg:col-span-8 glass-surface rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Sekolah</th>
                  <th className="px-4 py-3 font-semibold">Kelas</th>
                  <th className="px-4 py-3 font-semibold text-right">Jumlah Siswa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classes.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 text-slate-700">{c.schoolName}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{c.name}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{c.studentCount ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. MANAJEMEN BAB */}
      {activeMenu === 'bab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateChapter} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5 h-fit">
            <h2 className="font-display text-lg font-bold text-slate-900">Buat Bab Pembelajaran</h2>
            <div>
              <label htmlFor="admin-ch-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                Mata Pelajaran
              </label>
              <select
                id="admin-ch-subject"
                value={chSubject}
                onChange={(e) => setChSubject(e.target.value as SubjectKey)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
              >
                {SUBJECT_KEYS.map((sk) => (
                  <option key={sk} value={sk}>{SUBJECT_META[sk].label}</option>
                ))}
              </select>
            </div>
            <input type="number" min={1} value={chOrder} onChange={(e) => setChOrder(Number(e.target.value))} placeholder="Urutan Bab" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" required value={chTitle} onChange={(e) => setChTitle(e.target.value)} placeholder="Judul Bab" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" value={chSubtitle} onChange={(e) => setChSubtitle(e.target.value)} placeholder="Subjudul (opsional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <select value={chTopicKey} onChange={(e) => setChTopicKey(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="ide_pokok">Topik: Ide Pokok / Konsep Inti</option>
              <option value="informasi_tersurat">Topik: Informasi Tersurat</option>
              <option value="makna_kata">Topik: Makna Kata</option>
              <option value="kosakata">Topik: Kosakata</option>
              <option value="teks">Topik: Pemahaman Teks</option>
              <option value="menyimpulkan">Topik: Menyimpulkan Isi Teks</option>
              <option value="kalimat">Topik: Struktur Kalimat</option>
              <option value="ejaan">Topik: Ejaan & Tanda Baca</option>
              <option value="paragraf">Topik: Pengembangan Paragraf</option>
              <option value="penalaran">Topik: Penalaran Kritis</option>
              <option value="bilangan">Topik Matematika: Bilangan & Operasi</option>
              <option value="geometri">Topik Matematika: Geometri & Pengukuran</option>
              <option value="data_peluang">Topik Matematika: Data & Peluang</option>
              <option value="makhluk_hidup">Topik IPAS: Makhluk Hidup & Ekosistem</option>
              <option value="energi_bumi">Topik IPAS: Materi, Energi & Bumi</option>
            </select>
            <textarea rows={3} value={chDesc} onChange={(e) => setChDesc(e.target.value)} placeholder="Deskripsi materi bab..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input
              type="url"
              value={chVideoUrl}
              onChange={(e) => setChVideoUrl(e.target.value)}
              placeholder="Link YouTube Pembahasan Bab (opsional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={chVideoTitle}
              onChange={(e) => setChVideoTitle(e.target.value)}
              placeholder="Judul Video YouTube (opsional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={chPublished} onChange={(e) => setChPublished(e.target.checked)} />
              <span>Publikasikan langsung ke siswa</span>
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer">Simpan Bab</button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            <div className="glass-surface rounded-3xl p-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setChapterSubjectFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  chapterSubjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                Semua Mapel ({chapters.length})
              </button>
              {SUBJECT_KEYS.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setChapterSubjectFilter(sk)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    chapterSubjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {SUBJECT_META[sk].label} ({chapters.filter((c) => normalizeSubjectKey(c.subject) === sk).length})
                </button>
              ))}
            </div>

            {(() => {
              const visibleChapters = chapters.filter(
                (c) => chapterSubjectFilter === 'all' || normalizeSubjectKey(c.subject) === chapterSubjectFilter
              );
              if (visibleChapters.length === 0) {
                return (
                  <div className="glass-surface rounded-3xl p-8 text-center text-slate-500">
                    Belum ada bab pembelajaran pada filter mata pelajaran ini.
                  </div>
                );
              }
              return visibleChapters.map((ch) => {
                const watchUrl = toYoutubeWatchUrl(ch.videoUrl);
                const isEditingVideo = editingVideoChapterId === ch.id;
                const sm = SUBJECT_META[normalizeSubjectKey(ch.subject)];
                return (
                  <div key={ch.id} className="glass-surface rounded-3xl p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${sm.badgeClass}`}>
                            {sm.label}
                          </span>
                          <p className="text-xs text-slate-500">Bab {ch.orderIndex} · {ch.isPublished ? 'Dipublikasikan' : 'Draf'}</p>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900">{ch.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">{ch.materialCount ?? 0} subbab · {ch.practiceQuestionCount ?? 0} soal latihan</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                          {watchUrl ? (
                            <a
                              href={watchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-rose-600 hover:underline"
                            >
                              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate max-w-md">{ch.videoTitle || watchUrl}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-slate-400">Belum ada video YouTube terhubung</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCheckpointChapterId(ch.id);
                            setActiveMenu('video_interaktif');
                          }}
                          className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                        >
                          Checkpoint
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingVideo) {
                              setEditingVideoChapterId(null);
                            } else {
                              setEditingVideoChapterId(ch.id);
                              setEditChapterSubject(normalizeSubjectKey(ch.subject));
                              setEditVideoUrl(ch.videoUrl || '');
                              setEditVideoTitle(ch.videoTitle || '');
                            }
                          }}
                          className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                        >
                          {isEditingVideo ? 'Tutup Edit' : 'Edit Mapel / Video'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiRequest(`/api/admin/chapters/${ch.id}`, { method: 'PATCH', body: JSON.stringify({ isPublished: !ch.isPublished }) });
                              onToast('success', `Bab ${ch.isPublished ? 'disembunyikan' : 'dipublikasikan'}.`);
                              void refreshData();
                            } catch (err) {
                              onToast('error', (err as Error).message);
                            }
                          }}
                          className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          {ch.isPublished ? 'Sembunyikan' : 'Publikasikan'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: `Hapus Bab "${ch.title}"?`,
                              message: 'Bab dan tampilannya pada halaman peserta didik akan dinonaktifkan.',
                              onConfirm: async () => {
                                try {
                                  await apiRequest(`/api/admin/chapters/${ch.id}`, { method: 'DELETE' });
                                  setConfirmDelete(null);
                                  onToast('success', `Bab "${ch.title}" berhasil dihapus.`);
                                  void refreshData();
                                } catch (err) {
                                  setConfirmDelete(null);
                                  onToast('error', (err as Error).message);
                                }
                              },
                            })
                          }
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    {isEditingVideo && (
                      <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <select
                            value={editChapterSubject}
                            onChange={(e) => setEditChapterSubject(e.target.value as SubjectKey)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                          >
                            {SUBJECT_KEYS.map((sk) => (
                              <option key={sk} value={sk}>{SUBJECT_META[sk].label}</option>
                            ))}
                          </select>
                          <input
                            type="url"
                            value={editVideoUrl}
                            onChange={(e) => setEditVideoUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={editVideoTitle}
                            onChange={(e) => setEditVideoTitle(e.target.value)}
                            placeholder="Judul video pembahasan"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingVideoChapterId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={savingChapterVideo}
                            onClick={() => void handleSaveChapterVideo(ch.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                          >
                            {savingChapterVideo ? 'Menyimpan...' : 'Simpan Perubahan'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* 6B. VIDEO INTERAKTIF & CHECKPOINT */}
      {activeMenu === 'video_interaktif' && (
        <CheckpointManagerPanel
          role="admin"
          chapters={chapters}
          classes={classes}
          initialChapterId={selectedCheckpointChapterId}
          onToast={onToast}
        />
      )}

      {/* 6C. LABORATORIUM MAYA */}
      {activeMenu === 'laboratorium_maya' && (
        <VirtualLabManagerPanel
          role="admin"
          chapters={chapters}
          classes={classes}
          onToast={onToast}
        />
      )}

      {/* 6D. KOMIK INTERAKTIF BAHASA INDONESIA */}
      {activeMenu === 'komik_interaktif' && (
        <ComicManagerPanel
          role="admin"
          chapters={chapters}
          classes={classes}
          onToast={onToast}
        />
      )}

      {/* 7. MANAJEMEN MATERI & UPLOAD FILE */}
      {activeMenu === 'materi' && (() => {
        const handleMaterialSubjectChange = (nextFilter: 'all' | SubjectKey) => {
          setMaterialSubjectFilter(nextFilter);
          const filtered = chapters.filter(
            (c) => nextFilter === 'all' || normalizeSubjectKey(c.subject) === nextFilter
          );
          if (!filtered.some((c) => c.id === matChapterId)) {
            setMatChapterId(filtered[0]?.id || '');
          }
        };

        return (
        <div className="space-y-6">
          <div className="glass-surface rounded-3xl p-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 mr-1">Filter Mata Pelajaran:</span>
            <button
              type="button"
              onClick={() => handleMaterialSubjectChange('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                materialSubjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Semua Mapel
            </button>
            {SUBJECT_KEYS.map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => handleMaterialSubjectChange(sk)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  materialSubjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {SUBJECT_META[sk].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateMaterial} className="lg:col-span-7 glass-surface rounded-3xl p-6 space-y-3.5">
              <h2 className="font-display text-lg font-bold text-slate-900">Tambah Subbab & Penjelasan Materi</h2>
              <select required value={matChapterId} onChange={(e) => setMatChapterId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                <option value="">Pilih Bab</option>
                {chapters
                  .filter((c) => materialSubjectFilter === 'all' || normalizeSubjectKey(c.subject) === materialSubjectFilter)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      [{SUBJECT_META[normalizeSubjectKey(c.subject)].shortLabel}] Bab {c.orderIndex}: {c.title}
                    </option>
                  ))}
              </select>
              <input type="text" required value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="Judul Subbab" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <div>
                <textarea rows={4} value={matExplanation} onChange={(e) => setMatExplanation(e.target.value)} placeholder="Penjelasan materi lengkap... (mendukung tabel Markdown: | Kolom 1 | Kolom 2 |)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <p className="text-[11px] text-slate-500 mt-1">
                  Tips: Untuk tabel rumus Matematika/IPAS, gunakan format Markdown: <code className="bg-slate-100 px-1 rounded">| Besaran | Satuan |</code>.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea rows={3} value={matKeyPoints} onChange={(e) => setMatKeyPoints(e.target.value)} placeholder="Poin penting (pisahkan per baris)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <textarea rows={3} value={matExamples} onChange={(e) => setMatExamples(e.target.value)} placeholder="Contoh penerapan (pisahkan per baris)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input type="text" value={matSummary} onChange={(e) => setMatSummary(e.target.value)} placeholder="Ringkasan materi" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" value={matKeywords} onChange={(e) => setMatKeywords(e.target.value)} placeholder="Kata kunci (pisahkan koma)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input type="url" value={matVideoUrl} onChange={(e) => setMatVideoUrl(e.target.value)} placeholder="Tautan video (opsional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input type="url" value={matIllustrationUrl} onChange={(e) => setMatIllustrationUrl(e.target.value)} placeholder="URL gambar ilustrasi (opsional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={!matChapterId} className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
                Simpan Subbab Materi
              </button>
            </form>

            <section className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Unggah Berkas Materi (PDF / Dokumen)</h2>
              <p className="text-xs text-slate-500">
                Unggah berkas PDF, DOC, DOCX, TXT, atau gambar untuk dikaitkan ke Bab yang dipilih di sebelah kiri.
              </p>
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center hover:border-blue-500 cursor-pointer">
                <Upload className="w-7 h-7 text-blue-700 mb-2" />
                <span className="text-sm font-semibold text-slate-800">Pilih File PDF / Dokumen</span>
                <span className="text-xs text-slate-500 mt-1">Maksimal 15 MB per berkas</span>
                <input type="file" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp" onChange={handleMaterialFileUpload} className="sr-only" />
              </label>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {materialsData.files.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs">
                    <a href={resolveAssetUrl(f.publicUrl)} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 truncate hover:underline">
                      {f.fileName}
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await apiRequest(`/api/admin/material-files/${f.id}`, { method: 'DELETE' });
                          onToast('success', `Berkas "${f.fileName}" berhasil dihapus.`);
                          void refreshData();
                        } catch (err) {
                          onToast('error', (err as Error).message);
                        }
                      }}
                      className="text-rose-600 font-semibold cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        );
      })()}

      {/* 8. BANK SOAL (PG, MCMA, KATEGORISASI) */}
      {activeMenu === 'bank_soal' && (
        <QuestionBankSection
          chapters={chapters}
          questions={questions}
          onRefresh={refreshData}
          onToast={onToast}
          onConfirmDelete={setConfirmDelete}
        />
      )}

      {/* 9. MANAJEMEN PAKET UJIAN */}
      {activeMenu === 'paket_ujian' && (
        <ExamPackageSection
          packages={packages}
          questions={questions}
          schools={schools}
          onRefresh={refreshData}
          onToast={onToast}
          onConfirmDelete={setConfirmDelete}
        />
      )}

      {/* 9B. TOKEN & PROMO TKA (LYNK.ID) */}
      {activeMenu === 'token_promo' && (
        <div className="space-y-6">
          {/* Promo & Lynk.id Link Configuration */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await apiRequest('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify({
                    lynk_id_url: lynkIdUrl,
                    promo_banner_text: promoBannerText,
                  }),
                });
                onToast('success', 'Tautan Lynk.id dan teks promo berhasil diperbarui.');
                void refreshData();
              } catch (err) {
                onToast('error', (err as Error).message);
              }
            }}
            className="glass-surface rounded-3xl p-6 space-y-4 border border-orange-200/70"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span>Pengaturan Promo & Lynk.id</span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Tautan Pembelian Soal Lynk.id (Promo Rp 20.000)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-xl">
                <ShoppingBag className="w-3.5 h-3.5 text-orange-500" />
                <span>Tampil di halaman Ujian TKA Siswa</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="admin-lynk-url" className="block text-xs font-semibold text-slate-700 mb-1">
                  URL Toko / Produk Lynk.id *
                </label>
                <input
                  id="admin-lynk-url"
                  type="url"
                  required
                  value={lynkIdUrl}
                  onChange={(e) => setLynkIdUrl(e.target.value)}
                  placeholder="https://lynk.id/paketsinau"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="admin-promo-text" className="block text-xs font-semibold text-slate-700 mb-1">
                  Teks Tombol / Banner Promo *
                </label>
                <input
                  id="admin-promo-text"
                  type="text"
                  required
                  value={promoBannerText}
                  onChange={(e) => setPromoBannerText(e.target.value)}
                  placeholder="Promo Semua Paket Soal Senilai 20.000"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 cursor-pointer"
            >
              Simpan Tautan Lynk.id & Promo
            </button>
          </form>

          {/* Token Generator & List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateToken} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5">
              <h2 className="font-display text-lg font-bold text-slate-900">Buat Token Akses TKA</h2>
              <div>
                <label htmlFor="tk-code" className="block text-xs font-semibold text-slate-700 mb-1">
                  Kode Token (otomatis jika dikosongkan)
                </label>
                <div className="flex gap-2">
                  <input
                    id="tk-code"
                    type="text"
                    value={tkCode}
                    onChange={(e) => setTkCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: SINAU20K"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={generateRandomTokenCode}
                    title="Acak kode token"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-900">
                <p className="font-semibold">Cakupan Akses: Semua Paket Soal TKA</p>
                <p className="text-sky-700 mt-0.5">
                  Sekali siswa memasukkan token, seluruh paket soal TKA terbuka permanen dan tidak perlu diisi ulang saat login kembali.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tk-max" className="block text-xs font-semibold text-slate-700 mb-1">
                    Maks. Pemakaian
                  </label>
                  <input
                    id="tk-max"
                    type="number"
                    min={1}
                    value={tkMaxUses}
                    onChange={(e) => setTkMaxUses(e.target.value)}
                    placeholder="Tak terbatas"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="tk-exp" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kedaluwarsa
                  </label>
                  <input
                    id="tk-exp"
                    type="date"
                    value={tkExpiresAt}
                    onChange={(e) => setTkExpiresAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tk-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / Catatan Pembeli
                </label>
                <input
                  id="tk-desc"
                  type="text"
                  value={tkDesc}
                  onChange={(e) => setTkDesc(e.target.value)}
                  placeholder="Contoh: Pembeli Lynk.id Batch Mei"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:brightness-105 cursor-pointer"
              >
                Buat & Aktifkan Token
              </button>
            </form>

            <div className="lg:col-span-8 glass-surface rounded-3xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Kode Token</th>
                    <th className="px-4 py-3 font-semibold">Cakupan Paket</th>
                    <th className="px-4 py-3 font-semibold text-right">Terpakai</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tokens.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        Belum ada token ujian dibuat. Buat token pertama melalui formulir di samping.
                      </td>
                    </tr>
                  ) : (
                    tokens.map((tk) => (
                      <tr key={tk.id}>
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-lg">
                            {tk.tokenCode}
                          </span>
                          {tk.description && <p className="text-xs text-slate-500 mt-1">{tk.description}</p>}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          Semua Paket Soal TKA (Permanen)
                          {tk.expiresAt && <p className="text-slate-400 mt-0.5">Exp: {tk.expiresAt}</p>}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                          {tk.usedCount} / {tk.maxUses ?? '∞'}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          <span className={tk.isActive ? 'text-emerald-700' : 'text-rose-600'}>
                            {tk.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await apiRequest(`/api/admin/tokens/${tk.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ isActive: !tk.isActive }),
                                });
                                onToast('success', `Token ${tk.tokenCode} ${tk.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`);
                                void refreshData();
                              } catch (err) {
                                onToast('error', (err as Error).message);
                              }
                            }}
                            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                          >
                            {tk.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `Hapus token ${tk.tokenCode}?`,
                                message: 'Token yang dihapus tidak dapat digunakan lagi oleh siswa baru.',
                                onConfirm: async () => {
                                  try {
                                    await apiRequest(`/api/admin/tokens/${tk.id}`, { method: 'DELETE' });
                                    setConfirmDelete(null);
                                    onToast('success', `Token ${tk.tokenCode} berhasil dihapus.`);
                                    void refreshData();
                                  } catch (err) {
                                    setConfirmDelete(null);
                                    onToast('error', (err as Error).message);
                                  }
                                },
                              })
                            }
                            className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. JADWAL KEGIATAN */}
      {activeMenu === 'jadwal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await apiRequest('/api/admin/schedules', {
                  method: 'POST',
                  body: JSON.stringify({ title: actTitle, activityType: actType, activityDate: actDate, schoolId: actSchoolId || undefined }),
                });
                setActTitle('');
                onToast('success', 'Jadwal kegiatan berhasil disimpan.');
                void refreshData();
              } catch (err) {
                onToast('error', (err as Error).message);
              }
            }}
            className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">Atur Jadwal Kegiatan</h2>
            <input type="text" required value={actTitle} onChange={(e) => setActTitle(e.target.value)} placeholder="Nama Kegiatan" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <select value={actType} onChange={(e) => setActType(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="pembelajaran">Pembelajaran</option>
              <option value="latihan">Latihan</option>
              <option value="ujian">Ujian TKA</option>
            </select>
            <input type="date" required value={actDate} onChange={(e) => setActDate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <select value={actSchoolId} onChange={(e) => setActSchoolId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="">Semua Sekolah (Nasional)</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">Simpan Jadwal</button>
          </form>

          <div className="lg:col-span-8 glass-surface rounded-3xl p-6 divide-y divide-slate-100">
            {schedules.map((sc) => (
              <div key={sc.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{sc.title}</p>
                  <p className="text-xs text-slate-500">{sc.activityType} · {sc.schoolName || 'Semua Sekolah'} · {sc.activityDate}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await apiRequest(`/api/admin/schedules/${sc.id}`, { method: 'DELETE' });
                      onToast('success', 'Jadwal kegiatan dihapus.');
                      void refreshData();
                    } catch (err) {
                      onToast('error', (err as Error).message);
                    }
                  }}
                  className="text-xs font-semibold text-rose-600 cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. MANAJEMEN LENCANA */}
      {activeMenu === 'lencana' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/80 border border-slate-200 rounded-2xl">
              <button
                type="button"
                onClick={() => setBadgeSubjectFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  badgeSubjectFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Mapel ({badges.length})
              </button>
              {SUBJECT_KEYS.map((sk) => {
                const count = badges.filter((b) => normalizeSubjectKey(b.subject) === sk).length;
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => setBadgeSubjectFilter(sk)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      badgeSubjectFilter === sk ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {SUBJECT_META[sk].label} ({count})
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {badges
              .filter((b) =>
                badgeSubjectFilter === 'all' ? true : normalizeSubjectKey(b.subject) === badgeSubjectFilter
              )
              .map((b) => {
                const subj = normalizeSubjectKey(b.subject);
                const subjMeta = SUBJECT_META[subj];
                return (
                  <div key={b.id} className="glass-surface rounded-3xl p-5 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <BadgeVisual
                          iconName={b.icon_name || 'Award'}
                          colorTheme={b.color_theme || 'blue'}
                          subject={subj}
                          unlocked
                          size="sm"
                        />
                        <div className="text-right">
                          <p className={`text-[11px] font-semibold ${subjMeta.accentTextClass}`}>{subjMeta.shortLabel}</p>
                          <p className="text-xs text-slate-500 tabular-nums">#{b.order_index} · {b.awarded_count} diraih</p>
                        </div>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 mt-1">{b.name}</h3>
                      <p className="text-xs text-slate-600 mt-1">{b.description}</p>
                    </div>
                    <p className="text-xs text-blue-700 pt-2 border-t border-slate-100">Syarat: {b.criteria_text}</p>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 12. LAPORAN HASIL BELAJAR */}
      {activeMenu === 'laporan' && reports && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select value={reportSchoolFilter} onChange={(e) => setReportSchoolFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm">
                <option value="">Semua Sekolah</option>
                {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select
                value={reportSubjectFilter}
                onChange={(e) => setReportSubjectFilter(e.target.value as 'all' | SubjectKey)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="all">Semua Mata Pelajaran</option>
                {SUBJECT_KEYS.map((sk) => (
                  <option key={sk} value={sk}>{SUBJECT_META[sk].label}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsvFile(
                  'laporan_nasional_paket_sinau.csv',
                  ['Nama Siswa', 'Sekolah', 'Kelas', 'Bab Selesai', 'Rata-rata Latihan', 'Rata-rata TKA', 'Lencana'],
                  reports.studentResults.map((r) => [r.full_name, r.school_name, r.class_name || '-', r.chapters_done, r.avg_practice, r.avg_exam, r.badges_count])
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor Laporan CSV</span>
            </button>
          </div>

          <div className="glass-surface rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                  <th className="px-4 py-3 font-semibold">Sekolah</th>
                  <th className="px-4 py-3 font-semibold">Kelas</th>
                  <th className="px-4 py-3 font-semibold text-right">Bab Selesai</th>
                  <th className="px-4 py-3 font-semibold text-right">Latihan</th>
                  <th className="px-4 py-3 font-semibold text-right">Ujian TKA</th>
                  <th className="px-4 py-3 font-semibold text-right">Lencana</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.studentResults.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.full_name}</td>
                    <td className="px-4 py-3 text-slate-700">{r.school_name}</td>
                    <td className="px-4 py-3 text-slate-600">{r.class_name || '-'}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{r.chapters_done}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{r.avg_practice}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-blue-700 tabular-nums">{r.avg_exam}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{r.badges_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-surface rounded-3xl overflow-x-auto">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                <h3 className="font-display text-sm font-bold text-slate-900">Rekap Penguasaan Bab per Mapel</h3>
              </div>
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Mapel</th>
                    <th className="px-4 py-2.5 font-semibold">Judul Bab</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Pengerjaan</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.chapterStats
                    .filter((cs) => reportSubjectFilter === 'all' || normalizeSubjectKey(cs.subject) === reportSubjectFilter)
                    .map((cs) => {
                      const sm = SUBJECT_META[normalizeSubjectKey(cs.subject)];
                      return (
                        <tr key={cs.id}>
                          <td className="px-4 py-2">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </td>
                          <td className="px-4 py-2 font-medium text-slate-800">{cs.title}</td>
                          <td className="px-4 py-2 text-right font-mono tabular-nums">{cs.attempts_count}</td>
                          <td className="px-4 py-2 text-right font-mono font-bold text-blue-700 tabular-nums">{cs.avg_score}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            <div className="glass-surface rounded-3xl overflow-x-auto">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                <h3 className="font-display text-sm font-bold text-slate-900">Rekap Paket Ujian TKA per Mapel</h3>
              </div>
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Mapel</th>
                    <th className="px-4 py-2.5 font-semibold">Paket Ujian</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Peserta</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.examSummary
                    .filter((es) => reportSubjectFilter === 'all' || normalizeSubjectKey(es.subject) === reportSubjectFilter)
                    .map((es) => {
                      const sm = SUBJECT_META[normalizeSubjectKey(es.subject)];
                      return (
                        <tr key={es.id}>
                          <td className="px-4 py-2">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </td>
                          <td className="px-4 py-2 font-medium text-slate-800">{es.title}</td>
                          <td className="px-4 py-2 text-right font-mono tabular-nums">{es.total_taken}</td>
                          <td className="px-4 py-2 text-right font-mono font-bold text-blue-700 tabular-nums">{es.avg_score}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 13. PENGUMUMAN */}
      {activeMenu === 'pengumuman' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await apiRequest('/api/admin/announcements', {
                  method: 'POST',
                  body: JSON.stringify({ title: annTitle, content: annContent, priority: annPriority }),
                });
                setAnnTitle('');
                setAnnContent('');
                onToast('success', 'Pengumuman dipublikasikan.');
                void refreshData();
              } catch (err) {
                onToast('error', (err as Error).message);
              }
            }}
            className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-3.5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">Buat Pengumuman</h2>
            <input type="text" required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Judul Pengumuman" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <select value={annPriority} onChange={(e) => setAnnPriority(e.target.value as 'normal' | 'penting')} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="normal">Prioritas Normal</option>
              <option value="penting">Penting</option>
            </select>
            <textarea rows={4} required value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Isi pengumuman..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">Publikasikan</button>
          </form>

          <div className="lg:col-span-8 glass-surface rounded-3xl p-6 divide-y divide-slate-100">
            {announcements.map((a) => (
              <div key={a.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">{a.title}</p>
                  <p className="text-sm text-slate-600 mt-1">{a.content}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await apiRequest(`/api/admin/announcements/${a.id}`, { method: 'DELETE' });
                      onToast('success', 'Pengumuman dihapus.');
                      void refreshData();
                    } catch (err) {
                      onToast('error', (err as Error).message);
                    }
                  }}
                  className="text-xs font-semibold text-rose-600 cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 14. PENGATURAN APLIKASI */}
      {activeMenu === 'pengaturan' && (
        <div className="space-y-6 max-w-3xl">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await apiRequest('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify({
                    platform_name: platformName,
                    tagline,
                    daily_motivations: motivationsText.split('\n').map((s) => s.trim()).filter(Boolean),
                  }),
                });
                onToast('success', 'Pengaturan aplikasi disimpan.');
              } catch (err) {
                onToast('error', (err as Error).message);
              }
            }}
            className="glass-surface rounded-3xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">Pengaturan Global PAKET SINAU</h2>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Platform</label>
              <input type="text" value={platformName} onChange={(e) => setPlatformName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Tagline</label>
              <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Motivasi Belajar Harian (1 kalimat per baris)</label>
              <textarea rows={5} value={motivationsText} onChange={(e) => setMotivationsText(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer">Simpan Pengaturan</button>
          </form>

          {/* PENGATURAN DUKUNGAN & APRESIASI */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingSupportBanner(true);
              try {
                await apiRequest('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify({
                    support_banner_title: supportBannerTitle,
                    support_banner_description: supportBannerDescription,
                    support_banner_button_text: supportBannerButtonText,
                    support_banner_url: supportBannerUrl,
                    support_banner_visible: supportBannerVisible,
                  }),
                });
                onToast('success', 'Pengaturan dukungan & apresiasi berhasil disimpan.');
                void refreshData();
              } catch (err) {
                onToast('error', (err as Error).message);
              } finally {
                setSavingSupportBanner(false);
              }
            }}
            className="glass-surface rounded-3xl p-6 space-y-4 border border-sky-200/80 bg-gradient-to-br from-sky-50/50 via-white/95 to-amber-50/40"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 uppercase tracking-wider mb-1">
                  <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-600" aria-hidden="true" />
                  <span>Apresiasi Sukarela</span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  PENGATURAN DUKUNGAN &amp; APRESIASI
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Atur tampilan banner apresiasi sukarela dan tautan Lynk.id yang dilihat oleh siswa dan guru.
                </p>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                  supportBannerVisible
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                {supportBannerVisible ? 'Banner Ditampilkan' : 'Banner Disembunyikan'}
              </span>
            </div>

            <div>
              <label htmlFor="support-banner-title" className="block text-sm font-semibold text-slate-700 mb-1">
                Judul Banner *
              </label>
              <input
                id="support-banner-title"
                type="text"
                required
                value={supportBannerTitle}
                onChange={(e) => setSupportBannerTitle(e.target.value)}
                placeholder="Apresiasi Karya, Dukung Pendidikan!"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="support-banner-description" className="block text-sm font-semibold text-slate-700 mb-1">
                Deskripsi Banner *
              </label>
              <textarea
                id="support-banner-description"
                rows={4}
                required
                value={supportBannerDescription}
                onChange={(e) => setSupportBannerDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="support-banner-button" className="block text-sm font-semibold text-slate-700 mb-1">
                  Teks Tombol *
                </label>
                <input
                  id="support-banner-button"
                  type="text"
                  required
                  value={supportBannerButtonText}
                  onChange={(e) => setSupportBannerButtonText(e.target.value)}
                  placeholder="BERIKAN DUKUNGAN"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="support-banner-url" className="block text-sm font-semibold text-slate-700 mb-1">
                  URL Lynk.id *
                </label>
                <input
                  id="support-banner-url"
                  type="url"
                  required
                  value={supportBannerUrl}
                  onChange={(e) => setSupportBannerUrl(e.target.value)}
                  placeholder="https://lynk.id/paketsinau"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <label
              htmlFor="support-banner-visible"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 cursor-pointer"
            >
              <input
                id="support-banner-visible"
                type="checkbox"
                checked={supportBannerVisible}
                onChange={(e) => setSupportBannerVisible(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">Tampilkan Banner Dukungan &amp; Apresiasi</p>
                <p className="text-xs text-slate-500">
                  Jika dinonaktifkan, banner tidak akan ditampilkan pada halaman siswa maupun guru.
                </p>
              </div>
            </label>

            <button
              type="submit"
              disabled={savingSupportBanner}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 text-white text-sm font-bold shadow-sm hover:from-sky-500 hover:to-blue-600 disabled:opacity-60 cursor-pointer"
            >
              {savingSupportBanner ? 'Menyimpan...' : 'SIMPAN PERUBAHAN'}
            </button>
          </form>
        </div>
      )}

      {/* 15. PROFIL & PASSWORD ADMIN */}
      {activeMenu === 'profil' && (
        <ProfileSettingsView
          user={user}
          onUserUpdated={(updatedUser) => onUserUpdated?.(updatedUser)}
          onToast={onToast}
        />
      )}

      {/* 16. LOG AKTIVITAS */}
      {activeMenu === 'log' && (
        <div className="glass-surface rounded-3xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Pengguna</th>
                <th className="px-4 py-3 font-semibold">Sekolah</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
                <th className="px-4 py-3 font-semibold">Entitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => {
                const ts = parseTimestampMs(l.createdAt);
                return (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 text-xs text-slate-500 font-mono tabular-nums">
                      {ts ? new Date(ts).toLocaleString('id-ID') : '-'}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{l.userName || 'Sistem'}</td>
                    <td className="px-4 py-2.5 text-slate-600">{l.schoolName || 'Pusat'}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-blue-700">{l.action}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{l.entityType}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL EDIT GURU */}
      {editingTeacher && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-teacher-modal-title"
        >
          <form
            onSubmit={handleSaveTeacherEdit}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Edit Akun Guru</p>
                <h3 id="edit-teacher-modal-title" className="font-display text-lg font-bold text-slate-900">
                  {editingTeacher.fullName}
                </h3>
                <p className="text-xs text-slate-500">Username: @{editingTeacher.username}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                aria-label="Tutup modal edit guru"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="edit-teacher-fullname" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Guru
                </label>
                <input
                  id="edit-teacher-fullname"
                  type="text"
                  required
                  value={editTeacherName}
                  onChange={(e) => setEditTeacherName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-teacher-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (Opsional)
                </label>
                <input
                  id="edit-teacher-email"
                  type="email"
                  value={editTeacherEmail}
                  onChange={(e) => setEditTeacherEmail(e.target.value)}
                  placeholder="guru@sekolah.sch.id"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-teacher-school" className="block text-xs font-semibold text-slate-700 mb-1">
                  Sekolah
                </label>
                <select
                  id="edit-teacher-school"
                  required
                  value={editTeacherSchoolId}
                  onChange={(e) => setEditTeacherSchoolId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Pilih Sekolah</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                  <label htmlFor="edit-teacher-password" className="block text-xs font-bold text-slate-800">
                    Reset Kata Sandi Guru
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <input
                      id="edit-teacher-password"
                      type={showEditTeacherPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={editTeacherPassword}
                      onChange={(e) => setEditTeacherPassword(e.target.value)}
                      placeholder="Sandi baru (min. 6 karakter)"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-9 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditTeacherPass((prev) => !prev)}
                      aria-label={showEditTeacherPass ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showEditTeacherPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <input
                    id="edit-teacher-confirm-password"
                    type={showEditTeacherPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={editTeacherConfirmPassword}
                    onChange={(e) => setEditTeacherConfirmPassword(e.target.value)}
                    placeholder="Konfirmasi sandi baru"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-slate-600">
                    Diproses aman lewat Edge Function <code className="font-mono">admin-reset-password</code>.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleResetTeacherPassword()}
                    disabled={resettingTeacherPass}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
                  >
                    {resettingTeacherPass ? 'Mereset...' : 'Reset Kata Sandi'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingTeacherEdit}
                className="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {savingTeacherEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL EDIT PESERTA DIDIK */}
      {editingStudent && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-student-modal-title"
        >
          <form
            onSubmit={handleSaveStudentEdit}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Edit Peserta Didik</p>
                <h3 id="edit-student-modal-title" className="font-display text-lg font-bold text-slate-900">
                  {editingStudent.fullName}
                </h3>
                <p className="text-xs text-slate-500">Username: @{editingStudent.username}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                aria-label="Tutup modal edit peserta didik"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="edit-student-fullname" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Peserta Didik
                </label>
                <input
                  id="edit-student-fullname"
                  type="text"
                  required
                  value={editStudentName}
                  onChange={(e) => setEditStudentName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-student-nisn" className="block text-xs font-semibold text-slate-700 mb-1">
                  NISN (Opsional)
                </label>
                <input
                  id="edit-student-nisn"
                  type="text"
                  value={editStudentNisn}
                  onChange={(e) => setEditStudentNisn(e.target.value)}
                  placeholder="0012345678"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-student-school" className="block text-xs font-semibold text-slate-700 mb-1">
                    Sekolah
                  </label>
                  <select
                    id="edit-student-school"
                    required
                    value={editStudentSchoolId}
                    onChange={(e) => {
                      setEditStudentSchoolId(e.target.value);
                      setEditStudentClassId('');
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Pilih Sekolah</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-student-class" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelas
                  </label>
                  <select
                    id="edit-student-class"
                    value={editStudentClassId}
                    onChange={(e) => setEditStudentClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Tanpa Kelas</option>
                    {classes
                      .filter((c) => c.schoolId === editStudentSchoolId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                  <label htmlFor="edit-student-password" className="block text-xs font-bold text-slate-800">
                    Reset Kata Sandi Peserta Didik
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <input
                      id="edit-student-password"
                      type={showEditStudentPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={editStudentPassword}
                      onChange={(e) => setEditStudentPassword(e.target.value)}
                      placeholder="Sandi baru (min. 6 karakter)"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-9 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditStudentPass((prev) => !prev)}
                      aria-label={showEditStudentPass ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showEditStudentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <input
                    id="edit-student-confirm-password"
                    type={showEditStudentPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={editStudentConfirmPassword}
                    onChange={(e) => setEditStudentConfirmPassword(e.target.value)}
                    placeholder="Konfirmasi sandi baru"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-slate-600">
                    Diproses aman lewat Edge Function <code className="font-mono">admin-reset-password</code>.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleResetStudentPassword()}
                    disabled={resettingStudentPass}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
                  >
                    {resettingStudentPass ? 'Mereset...' : 'Reset Kata Sandi'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingStudentEdit}
                className="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {savingStudentEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={confirmDelete?.title || ''}
        message={confirmDelete?.message || ''}
        destructive
        confirmLabel="Ya, Hapus"
        onConfirm={() => {
          if (confirmDelete) void confirmDelete.onConfirm();
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </AppShell>
  );
}
