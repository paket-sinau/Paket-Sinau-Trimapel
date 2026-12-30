import { useEffect, useMemo, useState } from 'react';
import {
  FlaskConical,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Users,
  X,
} from 'lucide-react';
import type { Chapter, SchoolClass } from '../../types/domain';
import { normalizeSubjectKey } from '../../types/domain';
import type {
  ManagedLabTask,
  ManagedLabTaskInput,
  VirtualLabChapterSummary,
} from '../../types/virtualLab';
import {
  createManagedLabTask,
  deactivateManagedLabTask,
  fetchVirtualLabChapterSummary,
  listManagedLabTasks,
  updateManagedLabTask,
  type LabManagerRole,
} from '../../lib/virtualLabApi';
import { formatLabFamilyLabel, isLabSubjectEligible } from '../../utils/virtualLab';

interface VirtualLabManagerPanelProps {
  role: LabManagerRole;
  chapters: Chapter[];
  classes: SchoolClass[];
  initialChapterId?: string | null;
  onToast: (type: 'success' | 'error', message: string) => void;
}

interface TaskFormState {
  orderIndex: string;
  title: string;
  instruction: string;
  family: string;
  initialStateJson: string;
  choicesJson: string;
  expectedStateJson: string;
  hint: string;
  explanation: string;
  isActive: boolean;
}

function defaultFormForFamily(family: string, nextOrder: number): TaskFormState {
  if (family === 'B/E') {
    return {
      orderIndex: String(nextOrder),
      title: '',
      instruction: '',
      family: 'B/E',
      initialStateJson: JSON.stringify(
        {
          family: 'B/E',
          temperatureC: -5,
          phase: 'padat',
          eventCard: 'es_air',
          heatedOrCooled: false,
          condensationObserved: false,
          sublimationDays: 0,
          selectedChoiceKey: null,
        },
        null,
        2
      ),
      choicesJson: JSON.stringify(
        [
          { key: 'mencair', label: 'Mencair' },
          { key: 'membeku', label: 'Membeku' },
          { key: 'menguap', label: 'Menguap' },
          { key: 'mengembun', label: 'Mengembun' },
        ],
        null,
        2
      ),
      expectedStateJson: JSON.stringify(
        {
          family: 'B/E',
          requiredEventCard: 'es_air',
          requiredPhase: 'cair',
          minTempC: 1,
          maxTempC: 99,
          requiredEventKey: 'mencair',
        },
        null,
        2
      ),
      hint: '',
      explanation: '',
      isActive: true,
    };
  }
  return {
    orderIndex: String(nextOrder),
    title: '',
    instruction: '',
    family: 'A',
    initialStateJson: JSON.stringify(
      {
        family: 'A',
        parts: 2,
        shadedCount: 0,
        shadedIndices: [],
        combinedMode: false,
        hasCut: false,
      },
      null,
      2
    ),
    choicesJson: '[]',
    expectedStateJson: JSON.stringify(
      {
        family: 'A',
        parts: 4,
        shadedCount: 2,
      },
      null,
      2
    ),
    hint: '',
    explanation: '',
    isActive: true,
  };
}

export function VirtualLabManagerPanel({
  role,
  chapters,
  classes,
  initialChapterId,
  onToast,
}: VirtualLabManagerPanelProps) {
  const labChapters = useMemo(
    () =>
      chapters
        .filter((c) => isLabSubjectEligible(normalizeSubjectKey(c.subject)))
        .sort((a, b) => {
          if (a.subject !== b.subject) return a.subject.localeCompare(b.subject);
          return a.orderIndex - b.orderIndex;
        }),
    [chapters]
  );

  const [selectedChapterId, setSelectedChapterId] = useState(() => {
    if (initialChapterId && labChapters.some((c) => c.id === initialChapterId)) {
      return initialChapterId;
    }
    return labChapters[0]?.id ?? '';
  });

  const [activeTab, setActiveTab] = useState<'tasks' | 'summary'>('tasks');
  const [selectedClassId, setSelectedClassId] = useState('all');

  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(true);
  const [unavailableMsg, setUnavailableMsg] = useState<string | null>(null);
  const [labMeta, setLabMeta] = useState<{
    id: string;
    chapterId: string;
    simKey: string;
    family: string;
    title: string;
    shortGoal: string;
    isActive: boolean;
  } | null>(null);
  const [tasks, setTasks] = useState<ManagedLabTask[]>([]);
  const [summary, setSummary] = useState<VirtualLabChapterSummary | null>(null);

  const [editingTask, setEditingTask] = useState<ManagedLabTask | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<TaskFormState>(() => defaultFormForFamily('A', 1));

  useEffect(() => {
    if (initialChapterId && labChapters.some((c) => c.id === initialChapterId)) {
      setSelectedChapterId(initialChapterId);
    } else if (!selectedChapterId && labChapters[0]) {
      setSelectedChapterId(labChapters[0].id);
    }
  }, [initialChapterId, labChapters, selectedChapterId]);

  const loadTasks = async (chapterId: string) => {
    if (!chapterId) return;
    setLoading(true);
    try {
      const res = await listManagedLabTasks(role, chapterId);
      setAvailable(res.available);
      setUnavailableMsg(res.message ?? null);
      setLabMeta(res.lab);
      setTasks(res.tasks);
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Gagal memuat daftar tugas laboratorium.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async (chapterId: string, classId: string) => {
    if (!chapterId) return;
    setLoading(true);
    try {
      const res = await fetchVirtualLabChapterSummary(role, chapterId, classId);
      setAvailable(res.available);
      setSummary(res);
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Gagal memuat ringkasan progres laboratorium.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedChapterId) return;
    if (activeTab === 'tasks') {
      void loadTasks(selectedChapterId);
    } else {
      void loadSummary(selectedChapterId, selectedClassId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChapterId, activeTab, selectedClassId, role]);

  const openCreateForm = () => {
    const nextOrder =
      tasks.length > 0 ? Math.max(...tasks.map((t) => t.orderIndex)) + 1 : 1;
    setEditingTask(null);
    setForm(defaultFormForFamily(labMeta?.family || 'A', nextOrder));
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (task: ManagedLabTask) => {
    setEditingTask(task);
    setForm({
      orderIndex: String(task.orderIndex),
      title: task.title,
      instruction: task.instruction,
      family: task.family,
      initialStateJson: JSON.stringify(task.initialState ?? {}, null, 2),
      choicesJson: JSON.stringify(task.choices ?? [], null, 2),
      expectedStateJson: JSON.stringify(task.expectedState ?? {}, null, 2),
      hint: task.hint ?? '',
      explanation: task.explanation ?? '',
      isActive: task.isActive,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim() || !form.instruction.trim() || !form.explanation.trim()) {
      setFormError('Judul, instruksi, dan pembahasan wajib diisi.');
      return;
    }

    let initialState: Record<string, unknown>;
    let expectedState: Record<string, unknown>;
    let choices: Array<{ key: string; label: string }>;

    try {
      const parsedInit = JSON.parse(form.initialStateJson || '{}');
      if (!parsedInit || typeof parsedInit !== 'object' || Array.isArray(parsedInit)) {
        throw new Error('Keadaan awal harus berbentuk objek JSON.');
      }
      initialState = parsedInit as Record<string, unknown>;

      const parsedExpected = JSON.parse(form.expectedStateJson || '{}');
      if (!parsedExpected || typeof parsedExpected !== 'object' || Array.isArray(parsedExpected)) {
        throw new Error('Keadaan yang diharapkan harus berbentuk objek JSON.');
      }
      expectedState = parsedExpected as Record<string, unknown>;

      const parsedChoices = JSON.parse(form.choicesJson || '[]');
      if (!Array.isArray(parsedChoices)) {
        throw new Error('Pilihan harus berbentuk array JSON.');
      }
      choices = parsedChoices.map((c) => ({
        key: String((c as { key?: unknown })?.key ?? '').trim(),
        label: String((c as { label?: unknown })?.label ?? '').trim(),
      })).filter((c) => c.key && c.label);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Format JSON tidak valid.');
      return;
    }

    const input: ManagedLabTaskInput = {
      orderIndex: Math.max(1, Math.trunc(Number(form.orderIndex) || 1)),
      title: form.title.trim(),
      instruction: form.instruction.trim(),
      family: form.family.trim() || labMeta?.family || 'A',
      initialState,
      choices,
      expectedState,
      hint: form.hint.trim() || null,
      explanation: form.explanation.trim(),
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingTask) {
        await updateManagedLabTask(role, editingTask.id, input);
        onToast('success', 'Tugas laboratorium berhasil diperbarui.');
      } else {
        await createManagedLabTask(role, selectedChapterId, input);
        onToast('success', 'Tugas laboratorium baru berhasil disimpan.');
      }
      setFormOpen(false);
      setEditingTask(null);
      await loadTasks(selectedChapterId);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan tugas laboratorium.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (task: ManagedLabTask) => {
    try {
      await deactivateManagedLabTask(role, task.id);
      onToast('success', 'Tugas laboratorium dinonaktifkan.');
      await loadTasks(selectedChapterId);
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menonaktifkan tugas.'
      );
    }
  };

  const selectedChapter = labChapters.find((c) => c.id === selectedChapterId);

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Laboratorium Maya
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {role === 'admin'
                  ? 'Kelola tugas laboratorium global untuk bab Matematika dan IPAS.'
                  : 'Kelola tugas laboratorium khusus sekolah Anda dan pantau progres siswa.'}
              </p>
            </div>
          </div>

          {/* Sub-navigation segmented buttons */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeTab === 'tasks'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kelola Tugas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeTab === 'summary'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ringkasan Progres
            </button>
          </div>
        </div>

        {/* Chapter & class filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          <div className="md:col-span-8">
            <label htmlFor="lab-mgr-chapter" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pilih bab (Matematika / IPAS)
            </label>
            <select
              id="lab-mgr-chapter"
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
            >
              {labChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {normalizeSubjectKey(ch.subject) === 'matematika' ? 'Matematika' : 'IPAS'} · Bab{' '}
                  {ch.orderIndex}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          {activeTab === 'summary' && (
            <div className="md:col-span-4">
              <label htmlFor="lab-mgr-class" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Filter kelas
              </label>
              <select
                id="lab-mgr-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
              >
                <option value="all">Semua Kelas</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Loading / Unavailable state */}
      {loading ? (
        <div className="glass-surface rounded-3xl p-10 flex items-center justify-center gap-3 text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Memuat data laboratorium...</span>
        </div>
      ) : !available ? (
        <div className="glass-surface rounded-3xl p-6 sm:p-8 flex items-start gap-4 border border-amber-200 bg-amber-50/40">
          <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-slate-900">
              Backend Laboratorium Maya belum terpasang
            </h3>
            <p className="text-sm text-slate-600">
              {unavailableMsg ||
                'Jalankan file SQL Tahap 5 Gelombang 0 di Supabase SQL Editor terlebih dahulu sebelum mengelola tugas atau melihat progres.'}
            </p>
          </div>
        </div>
      ) : activeTab === 'tasks' ? (
        <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
          {!labMeta ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-1.5">
              <p className="font-display text-base font-bold text-slate-900">
                Laboratorium bab ini sedang disiapkan
              </p>
              <p className="text-sm text-slate-600">
                {selectedChapter
                  ? `Bab ${selectedChapter.orderIndex}: ${selectedChapter.title} belum memiliki modul simulasi terdaftar di Gelombang 0.`
                  : 'Pilih bab lain yang sudah memiliki modul laboratorium.'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Kunci simulasi: <span className="font-mono text-slate-700">{labMeta.simKey}</span> ·{' '}
                    {formatLabFamilyLabel(labMeta.family)}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {labMeta.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Tugas</span>
                </button>
              </div>

              {tasks.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Belum ada tugas pada laboratorium bab ini.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {tasks.map((task) => {
                    const canEdit = role === 'admin' || task.schoolId !== null;
                    return (
                      <div
                        key={task.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-slate-800 tabular-nums">
                              #{task.orderIndex}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{task.schoolId ? 'Khusus sekolah' : 'Global pusat'}</span>
                            <span aria-hidden="true">·</span>
                            <span className={task.isActive ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                              {task.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                          <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">
                            {task.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600">{task.instruction}</p>
                        </div>

                        {canEdit ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditForm(task)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Ubah</span>
                            </button>
                            {task.isActive && (
                              <button
                                type="button"
                                onClick={() => void handleDeactivate(task)}
                                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Nonaktifkan</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 shrink-0">
                            Tugas global (baca saja)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        /* Summary Tab */
        <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
          {!summary || !summary.simKey ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Laboratorium bab ini belum memiliki data ringkasan progres.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Total siswa</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums flex items-center gap-2">
                    <Users className="w-5 h-5 text-slate-400" />
                    {summary.totalStudents}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Lab tuntas</p>
                  <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    {summary.studentsCompletedLab}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Total tugas aktif</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.totalActiveTasks}
                  </p>
                </div>
              </div>

              {summary.students.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Belum ada data siswa pada filter ini.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Nama Siswa</th>
                        <th className="px-4 py-3">Kelas</th>
                        <th className="px-4 py-3 text-right">Tugas Selesai</th>
                        <th className="px-4 py-3 text-right">Percobaan</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {summary.students.map((row) => (
                        <tr key={row.studentId} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-slate-900">{row.studentName}</td>
                          <td className="px-4 py-3 text-slate-600">{row.className || '—'}</td>
                          <td className="px-4 py-3 text-right tabular-nums font-medium text-slate-800">
                            {row.completedTasksCount} / {row.totalTasksCount}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                            {row.totalAttemptsCount}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">
                            {row.labCompleted ? (
                              <span className="text-emerald-700">Tuntas</span>
                            ) : row.completedTasksCount > 0 ? (
                              <span className="text-amber-700">Berjalan</span>
                            ) : (
                              <span className="text-slate-400">Belum mulai</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingTask ? 'Ubah tugas laboratorium' : 'Tambah tugas laboratorium'}
        >
          <form
            onSubmit={(e) => void handleSave(e)}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingTask ? 'Ubah Tugas Laboratorium' : 'Tambah Tugas Laboratorium'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Tutup formulir"
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul tugas</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Urutan</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.orderIndex}
                  onChange={(e) => setForm((f) => ({ ...f, orderIndex: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Instruksi siswa</label>
              <textarea
                rows={2}
                required
                value={form.instruction}
                onChange={(e) => setForm((f) => ({ ...f, instruction: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keadaan awal (JSON)
                </label>
                <textarea
                  rows={5}
                  value={form.initialStateJson}
                  onChange={(e) => setForm((f) => ({ ...f, initialStateJson: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kunci keadaan diharapkan (JSON, rahasia server)
                </label>
                <textarea
                  rows={5}
                  value={form.expectedStateJson}
                  onChange={(e) => setForm((f) => ({ ...f, expectedStateJson: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilihan label (JSON array, tanpa kunci benar)
              </label>
              <textarea
                rows={3}
                value={form.choicesJson}
                onChange={(e) => setForm((f) => ({ ...f, choicesJson: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Petunjuk umum saat salah (jangan membocorkan jawaban)
              </label>
              <input
                type="text"
                value={form.hint}
                onChange={(e) => setForm((f) => ({ ...f, hint: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pembahasan (ditampilkan sesudah jawaban benar)
              </label>
              <textarea
                rows={2}
                required
                value={form.explanation}
                onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="w-4 h-4 accent-teal-600"
              />
              <span>Tugas aktif</span>
            </label>

            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Tugas'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
