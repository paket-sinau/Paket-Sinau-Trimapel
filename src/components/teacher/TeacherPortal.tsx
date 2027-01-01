import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  ClipboardCheck,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FlaskConical,
  GraduationCap,
  Home,
  KeyRound,
  PlayCircle,
  Printer,
  RotateCcw,
  Search,
  Send,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest, downloadCsvFile, resetManagedUserPassword } from '../../lib/api';
import { validateUsername } from '../../utils/username';
import { SupportAppreciationBanner, type SupportBannerConfig } from '../shared/SupportAppreciationBanner';
import {
  filterPackagesByAssignmentStatus,
  isPackageAssignedToTarget,
  resolvePackagesToAssign,
  summarizeAssignmentCounts,
  togglePackageSelection,
  type AssignmentFilterStatus,
} from '../../utils/teacherAssignments';
import {
  filterChaptersByKeyword,
  filterStudentReports,
  getStudentChapterStatusForReport,
  summarizeSelectedChapterForStudents,
  type TeacherChapterStatRow,
  type TeacherStudentChapterProgressRow,
  type TeacherStudentReportRow,
} from '../../utils/teacherReports';
import { SUBJECT_KEYS, SUBJECT_META, normalizeSubjectKey, type AuthUser, type Chapter, type SchoolClass, type SubjectKey } from '../../types/domain';
import type { ClassScoreRecord, ExamResultRow } from '../../utils/teacherAnalytics';
import { AppShell, type NavItem } from '../layout/AppShell';
import { ProfileSettingsView } from '../shared/ProfileSettingsView';
import { ClassSubjectTrendChart, StudentExamProgressModal, TeacherTkaStatsCharts } from './TeacherCharts';
import { CheckpointManagerPanel } from '../interactive/CheckpointManagerPanel';
import { VirtualLabManagerPanel } from '../labs/VirtualLabManagerPanel';
import { ComicManagerPanel } from '../comics/ComicManagerPanel';

const TEACHER_NAV: NavItem[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'siswa', label: 'Data Peserta Didik', icon: Users },
  { id: 'tambah_siswa', label: 'Tambah & Import Siswa', icon: UserPlus },
  { id: 'kelas', label: 'Daftar Kelas', icon: GraduationCap },
  { id: 'rapor', label: 'Rapor Perkembangan', icon: BarChart3 },
  { id: 'hasil_latihan', label: 'Hasil Latihan', icon: BookOpen },
  { id: 'video_interaktif', label: 'Video Interaktif', icon: PlayCircle },
  { id: 'laboratorium_maya', label: 'Laboratorium Maya', icon: FlaskConical },
  { id: 'komik_interaktif', label: 'Komik Interaktif', icon: BookOpen },
  { id: 'hasil_ujian', label: 'Hasil Ujian TKA', icon: ClipboardCheck },
  { id: 'lencana', label: 'Lencana Peserta', icon: Award },
  { id: 'penugasan', label: 'Penugasan Paket Ujian', icon: Send },
  { id: 'jadwal', label: 'Jadwal Kegiatan', icon: Calendar },
  { id: 'profil', label: 'Profil Guru', icon: User },
];

interface TeacherStudentRow {
  id: string;
  username: string;
  fullName: string;
  nisn: string | null;
  classId: string | null;
  className: string | null;
  isActive: boolean;
  badgesCount: number;
  avgPractice: number;
  avgExam: number;
}

export function TeacherPortal({
  user,
  onUserUpdated,
  onLogout,
  onToast,
}: {
  user: AuthUser;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [activeMenu, setActiveMenu] = useState('beranda');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectKey>('all');

  const [dashboard, setDashboard] = useState<{
    studentCount: number;
    classCount: number;
    avgPractice: number;
    avgExam: number;
    recentAttempts: Array<{ id: string; score: number; created_at: string; student_name: string; chapter_title: string; subject?: SubjectKey }>;
    schedules: Array<{ id: string; title: string; activity_type: string; activity_date: string; start_time: string | null }>;
    classPerformanceRecords?: ClassScoreRecord[];
  } | null>(null);

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [students, setStudents] = useState<TeacherStudentRow[]>([]);
  const [reports, setReports] = useState<{
    studentReports: TeacherStudentReportRow[];
    chapterStats: TeacherChapterStatRow[];
    studentChapterProgress?: TeacherStudentChapterProgressRow[];
    examResults: ExamResultRow[];
    studentBadges: Array<{ student_id: string; student_name: string; badge_name: string; awarded_at: string }>;
    totalActivePackages?: number;
    totalBadgesCount?: number;
  } | null>(null);
  const [selectedExamStudent, setSelectedExamStudent] = useState<{
    studentId: string;
    studentName: string;
    className: string | null;
  } | null>(null);
  const [raporNameFilter, setRaporNameFilter] = useState('');
  const [raporClassFilter, setRaporClassFilter] = useState('all');
  const [tkaClassFilter, setTkaClassFilter] = useState('all');
  const [raporChapterKeyword, setRaporChapterKeyword] = useState('');
  const [raporChapterId, setRaporChapterId] = useState('all');
  const [packages, setPackages] = useState<Array<{
    id: string;
    subject?: SubjectKey;
    title: string;
    description?: string | null;
    category: string;
    durationMinutes: number;
    questionCount: number;
    assignments: Array<{ id: string; class_id?: string | null; class_name: string | null; due_at: string | null }>;
  }>>([]);
  const [schedules, setSchedules] = useState<Array<{ id: string; title: string; activity_type: string; activity_date: string; start_time: string | null; description: string | null; school_id: string | null }>>([]);

  // Forms
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState(6);

  const [stuFullName, setStuFullName] = useState('');
  const [stuNisn, setStuNisn] = useState('');
  const [stuClassId, setStuClassId] = useState('');
  const [stuUsername, setStuUsername] = useState('');
  const [stuPassword, setStuPassword] = useState('');
  const [csvText, setCsvText] = useState('');

  const [editingStudent, setEditingStudent] = useState<TeacherStudentRow | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editNisn, setEditNisn] = useState('');
  const [editClassId, setEditClassId] = useState('');
  const [editResetPass, setEditResetPass] = useState('');
  const [editResetConfirmPass, setEditResetConfirmPass] = useState('');
  const [showEditResetPass, setShowEditResetPass] = useState(false);
  const [resettingStudentPass, setResettingStudentPass] = useState(false);

  const [assignPkgId, setAssignPkgId] = useState('');
  const [assignClassId, setAssignClassId] = useState('');
  const [assignStatusFilter, setAssignStatusFilter] = useState<AssignmentFilterStatus>('all');
  const [selectedAssignPkgIds, setSelectedAssignPkgIds] = useState<string[]>([]);
  const [assigningExams, setAssigningExams] = useState(false);

  const [schTitle, setSchTitle] = useState('');
  const [schType, setSchType] = useState('pembelajaran');
  const [schDate, setSchDate] = useState('');
  const [schTime, setSchTime] = useState('');
  const [schDesc, setSchDesc] = useState('');
  const [supportBanner, setSupportBanner] = useState<SupportBannerConfig | null>(null);

  const loadAllTeacherData = async () => {
    try {
      const [dRes, cRes, sRes, rRes, pRes, scRes, sbRes] = await Promise.all([
        apiRequest<typeof dashboard>('/api/teacher/dashboard'),
        apiRequest<{ classes: SchoolClass[] }>('/api/teacher/classes'),
        apiRequest<{ students: TeacherStudentRow[] }>('/api/teacher/students'),
        apiRequest<typeof reports>('/api/teacher/reports'),
        apiRequest<{ packages: typeof packages }>('/api/teacher/exam-packages'),
        apiRequest<{ schedules: typeof schedules }>('/api/teacher/schedules'),
        apiRequest<{ supportBanner?: SupportBannerConfig }>('/api/support-banner').catch(() => ({ supportBanner: undefined })),
      ]);
      setDashboard(dRes);
      setClasses(cRes.classes);
      setStudents(sRes.students);
      setReports(rRes);
      setPackages(pRes.packages);
      setSchedules(scRes.schedules);
      if (sbRes.supportBanner) setSupportBanner(sbRes.supportBanner);
      if (cRes.classes.length > 0) {
        if (!stuClassId || !cRes.classes.some((c) => c.id === stuClassId)) {
          setStuClassId(cRes.classes[0].id);
        }
      } else if (stuClassId) {
        setStuClassId('');
      }
      if (pRes.packages.length > 0) {
        if (!assignPkgId || !pRes.packages.some((p) => p.id === assignPkgId)) {
          setAssignPkgId(pRes.packages[0].id);
        }
      } else if (assignPkgId) {
        setAssignPkgId('');
      }
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  useEffect(() => {
    void loadAllTeacherData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/teacher/classes', {
        method: 'POST',
        body: JSON.stringify({ name: newClassName, gradeLevel: newClassGrade }),
      });
      setNewClassName('');
      onToast('success', 'Kelas berhasil ditambahkan.');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameCheck = validateUsername(stuUsername);
    if (!usernameCheck.valid) {
      onToast('error', usernameCheck.error || 'Username peserta didik tidak valid.');
      return;
    }
    try {
      await apiRequest('/api/teacher/students', {
        method: 'POST',
        body: JSON.stringify({
          fullName: stuFullName,
          nisn: stuNisn,
          classId: stuClassId || undefined,
          username: usernameCheck.username,
          password: stuPassword,
        }),
      });
      setStuFullName('');
      setStuNisn('');
      setStuUsername('');
      setStuPassword('');
      onToast('success', 'Peserta didik berhasil didaftarkan ke sekolah Anda.');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleImportCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ importedCount: number; errors: string[] }>('/api/teacher/students/import', {
        method: 'POST',
        body: JSON.stringify({ csvText }),
      });
      onToast('success', `Berhasil mengimpor ${res.importedCount} peserta didik.`);
      if (res.errors.length > 0) {
        onToast('error', res.errors[0]);
      }
      setCsvText('');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleResetStudentPassword = async () => {
    if (!editingStudent || resettingStudentPass) return;
    if (editResetPass.length < 6) {
      onToast('error', 'Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (editResetPass !== editResetConfirmPass) {
      onToast('error', 'Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setResettingStudentPass(true);
    try {
      const res = await resetManagedUserPassword({
        targetUserId: editingStudent.id,
        newPassword: editResetPass,
      });
      setEditResetPass('');
      setEditResetConfirmPass('');
      onToast('success', res.message || `Kata sandi "${editingStudent.fullName}" berhasil diperbarui.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setResettingStudentPass(false);
    }
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      await apiRequest(`/api/teacher/students/${editingStudent.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editFullName,
          nisn: editNisn,
          classId: editClassId || null,
        }),
      });
      setEditingStudent(null);
      setEditResetPass('');
      setEditResetConfirmPass('');
      onToast('success', 'Data peserta didik diperbarui.');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const toggleStudentActive = async (stu: TeacherStudentRow) => {
    try {
      await apiRequest(`/api/teacher/students/${stu.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !stu.isActive }),
      });
      onToast('success', `Akun ${stu.fullName} ${!stu.isActive ? 'diaktifkan' : 'dinonaktifkan'}.`);
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const assignPackageIds = async (targetPackageIds: string[]) => {
    if (targetPackageIds.length === 0) {
      onToast('error', 'Pilih atau centang minimal 1 paket ujian terlebih dahulu.');
      return;
    }
    setAssigningExams(true);
    try {
      const res = await apiRequest<{ assignedCount: number }>('/api/teacher/exam-assignments', {
        method: 'POST',
        body: JSON.stringify({
          packageIds: targetPackageIds,
          classId: assignClassId || undefined,
        }),
      });
      setSelectedAssignPkgIds((prev) => prev.filter((id) => !targetPackageIds.includes(id)));
      if (res.assignedCount > 0) {
        onToast('success', `${res.assignedCount} paket ujian berhasil ditugaskan.`);
      } else {
        onToast('success', 'Paket ujian yang dipilih sudah ditugaskan untuk target kelas tersebut.');
      }
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setAssigningExams(false);
    }
  };

  const handleAssignExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetIds = resolvePackagesToAssign(selectedAssignPkgIds, assignPkgId);
    await assignPackageIds(targetIds);
  };

  const handleDeleteAssignment = async (id: string) => {
    try {
      await apiRequest(`/api/teacher/exam-assignments/${id}`, { method: 'DELETE' });
      onToast('success', 'Penugasan ujian dihapus.');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/teacher/schedules', {
        method: 'POST',
        body: JSON.stringify({
          title: schTitle,
          activityType: schType,
          activityDate: schDate,
          startTime: schTime || undefined,
          description: schDesc || undefined,
        }),
      });
      setSchTitle('');
      setSchDesc('');
      onToast('success', 'Jadwal kegiatan sekolah ditambahkan.');
      void loadAllTeacherData();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      !search.trim() ||
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.username.toLowerCase().includes(search.toLowerCase()) ||
      (s.nisn || '').includes(search);
    const matchesClass = classFilter === 'all' || s.classId === classFilter;
    return matchesSearch && matchesClass;
  });

  const exportStudentsCsv = () => {
    downloadCsvFile(
      `peserta_didik_${user.schoolName || 'sekolah'}.csv`,
      ['Nama Lengkap', 'Username', 'NISN', 'Kelas', 'Status', 'Rata-rata Latihan', 'Rata-rata TKA', 'Lencana'],
      filteredStudents.map((s) => [
        s.fullName,
        s.username,
        s.nisn || '-',
        s.className || '-',
        s.isActive ? 'Aktif' : 'Nonaktif',
        s.avgPractice,
        s.avgExam,
        s.badgesCount,
      ])
    );
  };

  return (
    <AppShell user={user} navItems={TEACHER_NAV} activeMenu={activeMenu} onSelectMenu={setActiveMenu} onLogout={onLogout}>
      {/* 1. BERANDA */}
      {activeMenu === 'beranda' && (
        <div className="space-y-6">
          <div className="glass-surface rounded-3xl p-6">
            <p className="text-xs font-semibold text-blue-700">Dashboard Sekolah · {user.schoolName}</p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Selamat Datang, {user.fullName}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Kelola peserta didik, pantau perkembangan literasi kelas, dan tugaskan paket ujian TKA khusus untuk sekolah Anda.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Peserta Didik</p>
              <p className="font-display text-2xl font-bold text-blue-700 mt-1 tabular-nums">{dashboard?.studentCount ?? 0}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Jumlah Kelas</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">{dashboard?.classCount ?? 0}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Rata-rata Latihan</p>
              <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{dashboard?.avgPractice ?? 0}</p>
            </div>
            <div className="glass-surface rounded-3xl p-5">
              <p className="text-xs text-slate-500">Rata-rata Ujian TKA</p>
              <p className="font-display text-2xl font-bold text-amber-600 mt-1 tabular-nums">{dashboard?.avgExam ?? 0}</p>
            </div>
          </div>

          <ClassSubjectTrendChart
            classes={classes}
            records={dashboard?.classPerformanceRecords ?? []}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-surface rounded-3xl p-6">
              <h3 className="font-display text-base font-bold text-slate-900 mb-3">Aktivitas Latihan Terbaru</h3>
              {!dashboard || dashboard.recentAttempts.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada peserta didik yang mengerjakan latihan bab.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.recentAttempts.map((a) => {
                    const sm = SUBJECT_META[normalizeSubjectKey(a.subject)];
                    return (
                      <div key={a.id} className="py-2.5 flex items-center justify-between text-sm gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-semibold text-slate-900">{a.student_name}</p>
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-bold ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate">{a.chapter_title}</p>
                        </div>
                        <span className="font-mono font-bold text-blue-700 tabular-nums shrink-0">{a.score}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
            <section className="glass-surface rounded-3xl p-6">
              <h3 className="font-display text-base font-bold text-slate-900 mb-3">Jadwal Kegiatan Mendatang</h3>
              {!dashboard || dashboard.schedules.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada jadwal kegiatan.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.schedules.map((sc) => (
                    <div key={sc.id} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{sc.title}</p>
                        <p className="text-xs text-slate-500">{sc.activity_type}</p>
                      </div>
                      <span className="text-xs font-semibold text-blue-700 tabular-nums">{sc.activity_date}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          <SupportAppreciationBanner config={supportBanner} compact />
        </div>
      )}

      {/* 2. DATA PESERTA DIDIK */}
      {activeMenu === 'siswa' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, username, NISN..."
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm w-64"
              />
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="all">Semua Kelas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={exportStudentsCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor Excel / CSV</span>
            </button>
          </div>

          {editingStudent && (
            <form onSubmit={handleUpdateStudent} className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
              <h3 className="font-display font-bold text-slate-900">Edit Data: {editingStudent.fullName}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editNisn}
                  onChange={(e) => setEditNisn(e.target.value)}
                  placeholder="NISN"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <select
                  value={editClassId}
                  onChange={(e) => setEditClassId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Tanpa Kelas</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                  <span className="text-xs font-bold text-slate-800">Reset Kata Sandi Peserta Didik</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <input
                      type={showEditResetPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={editResetPass}
                      onChange={(e) => setEditResetPass(e.target.value)}
                      placeholder="Sandi baru (min. 6 karakter)"
                      aria-label="Kata sandi baru peserta didik"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-9 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditResetPass((prev) => !prev)}
                      aria-label={showEditResetPass ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showEditResetPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <input
                    type={showEditResetPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={editResetConfirmPass}
                    onChange={(e) => setEditResetConfirmPass(e.target.value)}
                    placeholder="Konfirmasi sandi baru"
                    aria-label="Konfirmasi kata sandi baru peserta didik"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-slate-600">
                    Hanya berlaku untuk peserta didik di sekolah Anda (via Edge Function <code className="font-mono">admin-reset-password</code>).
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
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold">
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent(null);
                    setEditResetPass('');
                    setEditResetConfirmPass('');
                    setShowEditResetPass(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="glass-surface rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">NISN</th>
                  <th className="px-4 py-3 font-semibold">Kelas</th>
                  <th className="px-4 py-3 font-semibold text-right">Latihan</th>
                  <th className="px-4 py-3 font-semibold text-right">Ujian</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      Belum ada peserta didik di sekolah Anda. Gunakan menu Tambah & Import Siswa untuk mendaftarkan.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{stu.fullName}</td>
                      <td className="px-4 py-3 text-slate-600">{stu.username}</td>
                      <td className="px-4 py-3 text-slate-600 tabular-nums">{stu.nisn || '-'}</td>
                      <td className="px-4 py-3 text-slate-700">{stu.className || '-'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{stu.avgPractice}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{stu.avgExam}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold ${stu.isActive ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {stu.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStudent(stu);
                            setEditFullName(stu.fullName);
                            setEditNisn(stu.nisn || '');
                            setEditClassId(stu.classId || '');
                            setEditResetPass('');
                            setEditResetConfirmPass('');
                            setShowEditResetPass(false);
                          }}
                          className="text-xs font-semibold text-blue-700 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleStudentActive(stu)}
                          className="text-xs font-semibold text-slate-600 hover:underline"
                        >
                          {stu.isActive ? 'Nonaktifkan' : 'Aktifkan'}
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

      {/* 3. TAMBAH & IMPORT SISWA */}
      {activeMenu === 'tambah_siswa' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="glass-surface rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">Daftarkan Peserta Didik</h2>
            <p className="text-xs text-slate-500 mb-5">
              Akun siswa otomatis terhubung ke sekolah Anda ({user.schoolName}).
            </p>
            <form onSubmit={handleCreateStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" required value={stuFullName} onChange={(e) => setStuFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">NISN</label>
                  <input type="text" value={stuNisn} onChange={(e) => setStuNisn(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Kelas</label>
                  <select value={stuClassId} onChange={(e) => setStuClassId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm">
                    <option value="">Pilih Kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Username</label>
                  <input type="text" required value={stuUsername} onChange={(e) => setStuUsername(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Password Awal</label>
                  <input type="password" required minLength={6} value={stuPassword} onChange={(e) => setStuPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                </div>
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800">
                Simpan Peserta Didik
              </button>
            </form>
          </section>

          <section className="glass-surface rounded-3xl p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-lg font-bold text-slate-900">Import Massal (CSV / Excel)</h2>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(
                    'template_siswa_paket_sinau.csv',
                    ['nama_lengkap', 'nisn', 'kelas', 'username', 'password_awal'],
                    [['Contoh Siswa', '0012345678', '6A', 'contoh.siswa', 'belajar123']]
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Unduh Template</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Format kolom: nama_lengkap, nisn, kelas, username, password_awal
            </p>
            <form onSubmit={handleImportCsv} className="space-y-4">
              <input type="file" accept=".csv,.txt" onChange={handleCsvFileUpload} className="block w-full text-xs text-slate-600" />
              <textarea
                rows={6}
                required
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={'nama_lengkap,nisn,kelas,username,password_awal\nSiti Aminah,0011223344,6A,siti.aminah,sinau123'}
                className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
                Proses Import CSV
              </button>
            </form>
          </section>
        </div>
      )}

      {/* 4. DAFTAR KELAS */}
      {activeMenu === 'kelas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-surface rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Tambah Kelas Baru</h2>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Kelas</label>
                <input type="text" required value={newClassName} onChange={(e) => setNewClassName(e.target.value)} placeholder="Contoh: 6B" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tingkat Kelas (SD)</label>
                <select value={newClassGrade} onChange={(e) => setNewClassGrade(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm">
                  {[1, 2, 3, 4, 5, 6].map((g) => (
                    <option key={g} value={g}>Kelas {g}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">
                Simpan Kelas
              </button>
            </form>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {classes.map((c) => (
              <div key={c.id} className="glass-surface rounded-3xl p-5">
                <p className="text-xs text-slate-500">Kelas {c.gradeLevel} · {c.academicYear}</p>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1">{c.name}</h3>
                <p className="text-sm text-blue-700 font-semibold mt-2 tabular-nums">{c.studentCount ?? 0} Peserta Didik</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. RAPOR PERKEMBANGAN */}
      {activeMenu === 'rapor' && reports && (() => {
        const progressRows = reports.studentChapterProgress ?? [];
        const matchingChapters = filterChaptersByKeyword(reports.chapterStats, raporChapterKeyword);
        const selectedChapter =
          raporChapterId !== 'all'
            ? reports.chapterStats.find((c) => c.id === raporChapterId) ?? null
            : null;
        const filteredReports = filterStudentReports(reports.studentReports, {
          nameKeyword: raporNameFilter,
          classId: raporClassFilter,
        });
        const chapterSummary = selectedChapter
          ? summarizeSelectedChapterForStudents(filteredReports, progressRows, selectedChapter.id)
          : null;
        const hasActiveRaporFilter =
          Boolean(raporNameFilter.trim()) ||
          raporClassFilter !== 'all' ||
          Boolean(raporChapterKeyword.trim()) ||
          raporChapterId !== 'all';

        const resetRaporFilters = () => {
          setRaporNameFilter('');
          setRaporClassFilter('all');
          setRaporChapterKeyword('');
          setRaporChapterId('all');
        };

        const selectedClassLabel =
          raporClassFilter === 'all'
            ? 'Semua Kelas'
            : raporClassFilter === 'none'
              ? 'Tanpa Kelas'
              : classes.find((c) => c.id === raporClassFilter)?.name || 'Kelas Terpilih';

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <h2 className="font-display text-xl font-bold text-slate-900">Rapor Perkembangan Sekolah</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedChapter) {
                      downloadCsvFile(
                        `rapor_${user.schoolName || 'sekolah'}_${selectedChapter.title.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}.csv`,
                        ['Nama Siswa', 'Kelas', 'Bab', 'Status Bab', 'Nilai Bab', 'Percobaan Bab', 'Rata-rata Ujian TKA', 'Lencana'],
                        filteredReports.map((r) => {
                          const st = getStudentChapterStatusForReport(progressRows, r.id, selectedChapter.id);
                          return [
                            r.full_name,
                            r.class_name || '-',
                            selectedChapter.title,
                            st.statusLabel,
                            st.attemptsCount > 0 ? st.bestScore : '-',
                            st.attemptsCount,
                            r.avg_exam,
                            r.badges_count,
                          ];
                        })
                      );
                    } else {
                      downloadCsvFile(
                        `rapor_${user.schoolName || 'sekolah'}.csv`,
                        ['Nama Siswa', 'Kelas', 'Bab Selesai', 'Rata-rata Latihan', 'Rata-rata Ujian TKA', 'Lencana'],
                        filteredReports.map((r) => [
                          r.full_name,
                          r.class_name || '-',
                          r.chapters_done,
                          r.avg_practice,
                          r.avg_exam,
                          r.badges_count,
                        ])
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor Excel/CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / PDF</span>
                </button>
              </div>
            </div>

            {/* Filter Rapor: Nama, Kelas, dan Bab (plus Kata Kunci Bab) */}
            <section aria-label="Filter Rapor Perkembangan" className="glass-surface rounded-3xl p-4 sm:p-5 space-y-3 no-print">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label htmlFor="rapor-filter-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Siswa / Kata Kunci
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="rapor-filter-name"
                      type="search"
                      value={raporNameFilter}
                      onChange={(e) => setRaporNameFilter(e.target.value)}
                      placeholder="Cari nama, username, NISN..."
                      className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="rapor-filter-class" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelas
                  </label>
                  <select
                    id="rapor-filter-class"
                    value={raporClassFilter}
                    onChange={(e) => setRaporClassFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  >
                    <option value="all">Semua Kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                    <option value="none">Tanpa Kelas</option>
                  </select>
                </div>

                <div className="md:col-span-5">
                  <label htmlFor="rapor-filter-chapter-keyword" className="block text-xs font-semibold text-slate-700 mb-1">
                    Bab Materi (Kata Kunci & Pilihan Bab)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="rapor-filter-chapter-keyword"
                        type="search"
                        value={raporChapterKeyword}
                        onChange={(e) => {
                          const nextKeyword = e.target.value;
                          setRaporChapterKeyword(nextKeyword);
                          if (raporChapterId !== 'all') {
                            const nextMatches = filterChaptersByKeyword(reports.chapterStats, nextKeyword);
                            if (!nextMatches.some((c) => c.id === raporChapterId)) {
                              setRaporChapterId('all');
                            }
                          }
                        }}
                        placeholder="Kata kunci bab..."
                        aria-label="Kata kunci bab"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                      />
                    </div>
                    <select
                      id="rapor-filter-chapter"
                      aria-label="Pilih Bab"
                      value={raporChapterId}
                      onChange={(e) => setRaporChapterId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                    >
                      <option value="all">
                        {raporChapterKeyword.trim()
                          ? `Semua Bab Tersaring (${matchingChapters.length})`
                          : `Semua Bab (${reports.chapterStats.length})`}
                      </option>
                      {SUBJECT_KEYS.map((sk) => {
                        const groupChapters = matchingChapters.filter(
                          (c) => normalizeSubjectKey(c.subject) === sk
                        );
                        if (groupChapters.length === 0) return null;
                        return (
                          <optgroup key={sk} label={SUBJECT_META[sk].label}>
                            {groupChapters.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>

              {raporChapterKeyword.trim() !== '' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {matchingChapters.length === 0 ? (
                    <span className="text-xs text-rose-600 font-medium">
                      Tidak ada bab yang cocok dengan kata kunci &ldquo;{raporChapterKeyword.trim()}&rdquo;.
                    </span>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-slate-500">
                        Bab cocok ({matchingChapters.length}):
                      </span>
                      {matchingChapters.slice(0, 6).map((ch) => {
                        const sm = SUBJECT_META[normalizeSubjectKey(ch.subject)];
                        const isPicked = raporChapterId === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setRaporChapterId(isPicked ? 'all' : ch.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                              isPicked
                                ? 'bg-blue-700 border-blue-700 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                          >
                            <span className={isPicked ? 'text-blue-100' : 'text-slate-400'}>{sm.shortLabel}</span>
                            <span className="truncate max-w-[220px]">{ch.title}</span>
                          </button>
                        );
                      })}
                    </>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
                <span>
                  Menampilkan <strong className="text-slate-900 tabular-nums">{filteredReports.length}</strong> dari{' '}
                  <strong className="text-slate-900 tabular-nums">{reports.studentReports.length}</strong> siswa
                  {raporClassFilter !== 'all' && ` · Kelas: ${selectedClassLabel}`}
                  {selectedChapter && ` · Bab: ${selectedChapter.title}`}
                </span>
                {hasActiveRaporFilter && (
                  <button
                    type="button"
                    onClick={resetRaporFilters}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filter</span>
                  </button>
                )}
              </div>
            </section>

            {selectedChapter && chapterSummary && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${
                        SUBJECT_META[normalizeSubjectKey(selectedChapter.subject)].badgeClass
                      }`}
                    >
                      {SUBJECT_META[normalizeSubjectKey(selectedChapter.subject)].label}
                    </span>
                    <span className="text-xs font-semibold text-blue-800">Fokus Bab Terpilih</span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 mt-0.5">{selectedChapter.title}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-slate-500">Sudah Dikerjakan: </span>
                    <strong className="text-slate-900 tabular-nums">
                      {chapterSummary.doneCount}/{chapterSummary.totalStudents} siswa
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Menguasai: </span>
                    <strong className="text-emerald-700 tabular-nums">{chapterSummary.masteredCount} siswa</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Rata-rata Nilai Bab: </span>
                    <strong className="text-blue-700 font-mono tabular-nums">{chapterSummary.avgBestScore}</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="glass-surface rounded-3xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                    <th className="px-4 py-3 font-semibold">Kelas</th>
                    {selectedChapter ? (
                      <>
                        <th className="px-4 py-3 font-semibold">Status Bab</th>
                        <th className="px-4 py-3 font-semibold text-right">Nilai Terbaik Bab</th>
                        <th className="px-4 py-3 font-semibold text-right">Percobaan</th>
                      </>
                    ) : (
                      <>
                        <th className="px-4 py-3 font-semibold text-right">Bab Selesai</th>
                        <th className="px-4 py-3 font-semibold text-right">Rata-rata Latihan</th>
                      </>
                    )}
                    <th className="px-4 py-3 font-semibold text-right">Rata-rata TKA</th>
                    <th className="px-4 py-3 font-semibold text-right">Lencana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={selectedChapter ? 7 : 6} className="px-4 py-8 text-center text-slate-500 space-y-2">
                        <p>
                          {reports.studentReports.length === 0
                            ? 'Belum ada data peserta didik di sekolah Anda.'
                            : 'Tidak ada data siswa yang sesuai dengan filter pencarian.'}
                        </p>
                        {hasActiveRaporFilter && (
                          <button
                            type="button"
                            onClick={resetRaporFilters}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-blue-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset Filter</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((r) => {
                      const chapterSt = selectedChapter
                        ? getStudentChapterStatusForReport(progressRows, r.id, selectedChapter.id)
                        : null;
                      return (
                        <tr key={r.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{r.full_name}</p>
                            <p className="text-[11px] text-slate-500">
                              @{r.username}
                              {r.nisn ? ` · NISN ${r.nisn}` : ''}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{r.class_name || '-'}</td>
                          {chapterSt ? (
                            <>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${chapterSt.toneClass}`}>
                                  {chapterSt.statusLabel}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                                {chapterSt.attemptsCount > 0 ? chapterSt.bestScore : '-'}
                              </td>
                              <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums">
                                {chapterSt.attemptsCount}x
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">{r.chapters_done}</td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">{r.avg_practice}</td>
                            </>
                          )}
                          <td className="px-4 py-3 text-right font-mono font-bold text-blue-700 tabular-nums">{r.avg_exam}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">
                            {r.badges_count}/{reports.totalBadgesCount ?? 60}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* 6. HASIL LATIHAN PER BAB */}
      {activeMenu === 'hasil_latihan' && reports && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                subjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Semua Mapel
            </button>
            {SUBJECT_KEYS.map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => setSubjectFilter(sk)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  subjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {SUBJECT_META[sk].label}
              </button>
            ))}
          </div>

          <div className="glass-surface rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Mapel</th>
                  <th className="px-4 py-3 font-semibold">Bab Pembelajaran</th>
                  <th className="px-4 py-3 font-semibold text-right">Total Pengerjaan</th>
                  <th className="px-4 py-3 font-semibold text-right">Rata-rata Nilai Sekolah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(() => {
                  const filtered = reports.chapterStats.filter(
                    (c) => subjectFilter === 'all' || normalizeSubjectKey(c.subject) === subjectFilter
                  );
                  if (filtered.length === 0) {
                    return <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-500">Belum ada bab yang dipublikasikan untuk filter ini.</td></tr>;
                  }
                  return filtered.map((c) => {
                    const sm = SUBJECT_META[normalizeSubjectKey(c.subject)];
                    return (
                      <tr key={c.id}>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${sm.badgeClass}`}>
                            {sm.shortLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{c.title}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">{c.attempts_count}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-blue-700 tabular-nums">{c.avg_score}</td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. HASIL UJIAN TKA */}
      {activeMenu === 'hasil_ujian' && reports && (() => {
        const tkaClassOptions = Array.from(
          new Set(
            reports.examResults
              .map((er) => er.class_name?.trim() || '')
              .filter((c) => c.length > 0)
          )
        ).sort((a, b) => a.localeCompare(b, 'id'));

        const filteredExamResults = reports.examResults.filter((er) => {
          const matchesSubject = subjectFilter === 'all' || normalizeSubjectKey(er.subject) === subjectFilter;
          const matchesClass = tkaClassFilter === 'all' || (er.class_name?.trim() || '') === tkaClassFilter;
          return matchesSubject && matchesClass;
        });

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubjectFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    subjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  Semua Mapel
                </button>
                {SUBJECT_KEYS.map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => setSubjectFilter(sk)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      subjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {SUBJECT_META[sk].label}
                  </button>
                ))}
                {tkaClassOptions.length > 0 && (
                  <select
                    aria-label="Filter Kelas Hasil TKA"
                    value={tkaClassFilter}
                    onChange={(e) => setTkaClassFilter(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <option value="all">Semua Kelas</option>
                    {tkaClassOptions.map((clsName) => (
                      <option key={clsName} value={clsName}>
                        Kelas {clsName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Klik batang grafik atau nama peserta untuk melihat diagram progres &amp; nilai paket soal TKA.
              </p>
            </div>

            <TeacherTkaStatsCharts
              examResults={filteredExamResults}
              onSelectStudent={(stu) => setSelectedExamStudent(stu)}
            />

            <div className="glass-surface rounded-3xl overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                    <th className="px-4 py-3 font-semibold">Kelas</th>
                    <th className="px-4 py-3 font-semibold">Mapel</th>
                    <th className="px-4 py-3 font-semibold">Paket Ujian</th>
                    <th className="px-4 py-3 font-semibold text-right">Benar</th>
                    <th className="px-4 py-3 font-semibold text-right">Nilai</th>
                    <th className="px-4 py-3 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExamResults.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                        Belum ada hasil ujian TKA untuk filter ini.
                      </td>
                    </tr>
                  ) : (
                    filteredExamResults.map((er) => {
                      const sm = SUBJECT_META[normalizeSubjectKey(er.subject)];
                      return (
                        <tr key={er.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedExamStudent({
                                  studentId: er.student_id,
                                  studentName: er.student_name,
                                  className: er.class_name,
                                })
                              }
                              aria-label={`Lihat diagram progres nilai ${er.student_name}`}
                              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline text-left cursor-pointer"
                            >
                              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                              <span>{er.student_name}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{er.class_name || '-'}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${sm.badgeClass}`}>
                              {sm.shortLabel}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-800">{er.package_title}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{er.correct_count}/{er.total_questions}</td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-blue-700 tabular-nums">{er.score}</td>
                          <td className="px-4 py-3 text-xs text-slate-500">{new Date(er.created_at).toLocaleDateString('id-ID')}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {selectedExamStudent && (
              <StudentExamProgressModal
                studentId={selectedExamStudent.studentId}
                studentName={selectedExamStudent.studentName}
                className={selectedExamStudent.className}
                examResults={reports.examResults}
                totalActivePackages={reports.totalActivePackages ?? 0}
                onClose={() => setSelectedExamStudent(null)}
              />
            )}
          </div>
        );
      })()}

      {/* 8. LENCANA PESERTA */}
      {activeMenu === 'lencana' && reports && (
        <div className="glass-surface rounded-3xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama Peserta Didik</th>
                <th className="px-4 py-3 font-semibold">Lencana Diperoleh</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.studentBadges.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-500">Belum ada lencana diperoleh siswa.</td></tr>
              ) : (
                reports.studentBadges.map((sb, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{sb.student_name}</td>
                    <td className="px-4 py-3 text-amber-700 font-semibold">{sb.badge_name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(sb.awarded_at).toLocaleDateString('id-ID')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 9. PENUGASAN PAKET UJIAN */}
      {activeMenu === 'penugasan' && (() => {
        const subjectPackages = packages.filter(
          (p) => subjectFilter === 'all' || normalizeSubjectKey(p.subject) === subjectFilter
        );
        const statusCounts = summarizeAssignmentCounts(subjectPackages, assignClassId);
        const visiblePackages = filterPackagesByAssignmentStatus(
          subjectPackages,
          assignStatusFilter,
          assignClassId
        );
        const allVisibleChecked =
          visiblePackages.length > 0 && visiblePackages.every((p) => selectedAssignPkgIds.includes(p.id));

        return (
          <div className="space-y-6">
            <form onSubmit={handleAssignExam} className="glass-surface rounded-3xl p-6 space-y-3">
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="teacher-assign-pkg" className="block text-xs font-semibold text-slate-700 mb-1">
                    Paket Ujian TKA
                  </label>
                  <select
                    id="teacher-assign-pkg"
                    value={assignPkgId}
                    disabled={selectedAssignPkgIds.length > 0}
                    onChange={(e) => setAssignPkgId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{SUBJECT_META[normalizeSubjectKey(p.subject)].shortLabel}] {p.title} ({p.questionCount} soal)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-56">
                  <label htmlFor="teacher-assign-class" className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Kelas
                  </label>
                  <select
                    id="teacher-assign-class"
                    value={assignClassId}
                    onChange={(e) => setAssignClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="">Semua Kelas di Sekolah</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={assigningExams || (!assignPkgId && selectedAssignPkgIds.length === 0)}
                  className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                >
                  {assigningExams
                    ? 'Menugaskan...'
                    : selectedAssignPkgIds.length > 0
                      ? `Tugaskan Paket (${selectedAssignPkgIds.length})`
                      : 'Tugaskan Paket'}
                </button>
              </div>

              {selectedAssignPkgIds.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-xs">
                  <span className="font-semibold text-sky-900">
                    {selectedAssignPkgIds.length} paket dicentang dari kotak keterangan di bawah. Klik &ldquo;Tugaskan Paket ({selectedAssignPkgIds.length})&rdquo; untuk menugaskan sekaligus.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAssignPkgIds([])}
                    className="font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    Batal Pilih
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubjectFilter('all')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      subjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    Semua Mapel ({packages.length})
                  </button>
                  {SUBJECT_KEYS.map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => setSubjectFilter(sk)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        subjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {SUBJECT_META[sk].label} ({packages.filter((p) => normalizeSubjectKey(p.subject) === sk).length})
                    </button>
                  ))}
                </div>

                {visiblePackages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (allVisibleChecked) {
                        const visibleSet = new Set(visiblePackages.map((p) => p.id));
                        setSelectedAssignPkgIds((prev) => prev.filter((id) => !visibleSet.has(id)));
                      } else {
                        setSelectedAssignPkgIds((prev) =>
                          Array.from(new Set([...prev, ...visiblePackages.map((p) => p.id)]))
                        );
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {allVisibleChecked ? 'Hapus Centang Semua' : 'Centang Semua Paket Tampil'}
                  </button>
                )}
              </div>

              <div role="group" aria-label="Filter status penugasan paket" className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-1">Status Penugasan:</span>
                <button
                  type="button"
                  onClick={() => setAssignStatusFilter('all')}
                  aria-pressed={assignStatusFilter === 'all'}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    assignStatusFilter === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Semua Status ({statusCounts.total})
                </button>
                <button
                  type="button"
                  onClick={() => setAssignStatusFilter('assigned')}
                  aria-pressed={assignStatusFilter === 'assigned'}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    assignStatusFilter === 'assigned'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  Sudah Ditugaskan ({statusCounts.assigned})
                </button>
                <button
                  type="button"
                  onClick={() => setAssignStatusFilter('unassigned')}
                  aria-pressed={assignStatusFilter === 'unassigned'}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    assignStatusFilter === 'unassigned'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white border border-slate-200 text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  Belum Ditugaskan ({statusCounts.unassigned})
                </button>
              </div>
            </div>

            {visiblePackages.length === 0 ? (
              <div className="glass-surface rounded-3xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-700">
                  {assignStatusFilter === 'assigned'
                    ? 'Belum ada paket ujian yang ditugaskan untuk target dan filter ini.'
                    : assignStatusFilter === 'unassigned'
                      ? 'Semua paket ujian pada filter ini sudah ditugaskan.'
                      : 'Belum ada paket ujian yang tersedia untuk filter ini.'}
                </p>
                {assignStatusFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setAssignStatusFilter('all')}
                    className="inline-flex items-center px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-blue-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Tampilkan Semua Status
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visiblePackages.map((p) => {
                const sm = SUBJECT_META[normalizeSubjectKey(p.subject)];
                const isChecked = selectedAssignPkgIds.includes(p.id);
                const alreadyAssignedToTarget = isPackageAssignedToTarget(p.assignments, assignClassId);

                return (
                  <div
                    key={p.id}
                    className={`glass-surface rounded-3xl p-5 space-y-3.5 border-2 transition-colors ${
                      isChecked ? 'border-sky-400 bg-sky-50/40' : 'border-transparent'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${sm.badgeClass}`}>
                          {sm.label}
                        </span>
                        <p className="text-xs font-semibold text-blue-700">
                          {p.category} · {p.durationMinutes} Menit · {p.questionCount} Soal
                        </p>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">{p.title}</h3>
                    </div>

                    {/* Kotak Keterangan + Tombol Centang untuk Tugaskan Paket */}
                    <div
                      className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
                        isChecked
                          ? 'border-sky-300 bg-white'
                          : 'border-slate-200/90 bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          Keterangan Paket
                        </span>
                        {alreadyAssignedToTarget && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                            Sudah ditugaskan ke target ini
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {p.description || 'Paket evaluasi TKA siap ditugaskan kepada peserta didik sesuai target kelas yang dipilih.'}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          aria-label={`Centang untuk tugaskan paket: ${p.title}`}
                          onClick={() => setSelectedAssignPkgIds((prev) => togglePackageSelection(prev, p.id))}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            isChecked
                              ? 'border-blue-600 bg-blue-50 text-blue-800'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                              isChecked
                                ? 'bg-blue-700 border-blue-700 text-white'
                                : 'bg-white border-slate-400'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3" />}
                          </span>
                          <span>{isChecked ? 'Tercentang · Siap Ditugaskan' : 'Centang untuk Tugaskan'}</span>
                        </button>

                        {isChecked && (
                          <button
                            type="button"
                            disabled={assigningExams}
                            onClick={() => void assignPackageIds([p.id])}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            <span>Tugaskan Paket</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {p.assignments.length === 0 ? (
                      <p className="text-xs text-slate-500">Belum ditugaskan ke sekolah Anda.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {p.assignments.map((a) => (
                          <div key={a.id} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2">
                            <span className="font-medium text-slate-800">Ditugaskan ke: {a.class_name || 'Semua Kelas'}</span>
                            <button
                              type="button"
                              onClick={() => void handleDeleteAssignment(a.id)}
                              className="text-rose-600 font-semibold hover:underline cursor-pointer"
                            >
                              Cabut
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              </div>
            )}
          </div>
        );
      })()}

      {/* 10. JADWAL KEGIATAN */}
      {activeMenu === 'jadwal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateSchedule} className="lg:col-span-4 glass-surface rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Tambah Jadwal Sekolah</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Kegiatan</label>
              <input type="text" required value={schTitle} onChange={(e) => setSchTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
                <select value={schType} onChange={(e) => setSchType(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                  <option value="pembelajaran">Pembelajaran</option>
                  <option value="latihan">Latihan</option>
                  <option value="ujian">Ujian</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                <input type="date" required value={schDate} onChange={(e) => setSchDate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Waktu (Opsional)</label>
              <input type="text" value={schTime} onChange={(e) => setSchTime(e.target.value)} placeholder="08.00 - 09.30" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
              <textarea rows={2} value={schDesc} onChange={(e) => setSchDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">
              Simpan Jadwal
            </button>
          </form>

          <div className="lg:col-span-8 glass-surface rounded-3xl p-6 divide-y divide-slate-100">
            {schedules.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada jadwal kegiatan.</p>
            ) : (
              schedules.map((sc) => (
                <div key={sc.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">{sc.title}</p>
                    <p className="text-xs text-slate-500">
                      {sc.activity_type.toUpperCase()} · {sc.school_id ? 'Jadwal Sekolah' : 'Jadwal Pusat'}
                      {sc.start_time ? ` · ${sc.start_time}` : ''}
                    </p>
                    {sc.description && <p className="text-xs text-slate-600 mt-1">{sc.description}</p>}
                  </div>
                  <span className="text-xs font-semibold text-blue-700 tabular-nums">{sc.activity_date}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 11. PROFIL GURU */}
      {activeMenu === 'profil' && (
        <ProfileSettingsView user={user} onUserUpdated={onUserUpdated} onToast={onToast} />
      )}

      {/* 12. VIDEO INTERAKTIF & CHECKPOINT SEKOLAH */}
      {activeMenu === 'video_interaktif' && (() => {
        const teacherChapters: Chapter[] = (reports?.chapterStats ?? []).map((cs, idx) => ({
          id: cs.id,
          subjectId: '',
          subject: normalizeSubjectKey(cs.subject),
          orderIndex: cs.order_index ?? idx + 1,
          title: cs.title,
          subtitle: null,
          description: null,
          masteryTopicKey: null,
          videoUrl: null,
          videoTitle: null,
          isPublished: true,
          createdAt: '',
        }));
        return (
          <CheckpointManagerPanel
            role="teacher"
            chapters={teacherChapters}
            classes={classes}
            onToast={onToast}
          />
        );
      })()}

      {/* 13. LABORATORIUM MAYA SEKOLAH */}
      {activeMenu === 'laboratorium_maya' && (() => {
        const teacherChapters: Chapter[] = (reports?.chapterStats ?? []).map((cs, idx) => ({
          id: cs.id,
          subjectId: '',
          subject: normalizeSubjectKey(cs.subject),
          orderIndex: cs.order_index ?? idx + 1,
          title: cs.title,
          subtitle: null,
          description: null,
          masteryTopicKey: null,
          videoUrl: null,
          videoTitle: null,
          isPublished: true,
          createdAt: '',
        }));
        return (
          <VirtualLabManagerPanel
            role="teacher"
            chapters={teacherChapters}
            classes={classes}
            onToast={onToast}
          />
        );
      })()}

      {/* 14. KOMIK INTERAKTIF SEKOLAH */}
      {activeMenu === 'komik_interaktif' && (() => {
        const teacherChapters: Chapter[] = (reports?.chapterStats ?? []).map((cs, idx) => ({
          id: cs.id,
          subjectId: '',
          subject: normalizeSubjectKey(cs.subject),
          orderIndex: cs.order_index ?? idx + 1,
          title: cs.title,
          subtitle: null,
          description: null,
          masteryTopicKey: null,
          videoUrl: null,
          videoTitle: null,
          isPublished: true,
          createdAt: '',
        }));
        return (
          <ComicManagerPanel
            role="teacher"
            chapters={teacherChapters}
            classes={classes}
            onToast={onToast}
          />
        );
      })()}
    </AppShell>
  );
}
