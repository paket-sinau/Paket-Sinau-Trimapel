import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Eye,
  Plus,
  Power,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  createManagedCheckpoint,
  deactivateManagedCheckpoint,
  fetchInteractiveChapterSummary,
  listManagedCheckpoints,
  updateManagedCheckpoint,
  type CheckpointManagerRole,
} from '../../lib/interactiveApi';
import {
  formatTimeMMSS,
  parseTimeMMSS,
  validateCheckpointInput,
} from '../../utils/interactiveVideo';
import { SUBJECT_META, normalizeSubjectKey, type Chapter, type SchoolClass } from '../../types/domain';
import type {
  InteractiveChapterSummary,
  InteractiveOption,
  ManagedVideoCheckpoint,
} from '../../types/interactiveVideo';
import { ChapterInteractiveVideo } from './ChapterInteractiveVideo';

interface CheckpointManagerPanelProps {
  role: CheckpointManagerRole;
  chapters: Chapter[];
  classes?: SchoolClass[];
  initialChapterId?: string | null;
  onToast: (type: 'success' | 'error', msg: string) => void;
  onClose?: () => void;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const;

function emptyOptions(): InteractiveOption[] {
  return [
    { key: 'A', label: '' },
    { key: 'B', label: '' },
    { key: 'C', label: '' },
  ];
}

export function CheckpointManagerPanel({
  role,
  chapters,
  classes = [],
  initialChapterId = null,
  onToast,
  onClose,
}: CheckpointManagerPanelProps) {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId || chapters[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<'manage' | 'summary'>('manage');
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(true);
  const [unavailableMsg, setUnavailableMsg] = useState<string | null>(null);
  const [checkpoints, setCheckpoints] = useState<ManagedVideoCheckpoint[]>([]);

  // Summary state
  const [classFilter, setClassFilter] = useState<string>('all');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summary, setSummary] = useState<InteractiveChapterSummary | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingOriginalTs, setEditingOriginalTs] = useState<number | null>(null);
  const [timeText, setTimeText] = useState('01:00');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<InteractiveOption[]>(emptyOptions());
  const [correctKey, setCorrectKey] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Student preview modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [remoteVideoMeta, setRemoteVideoMeta] = useState<{
    videoUrl: string | null;
    videoTitle: string | null;
  }>({ videoUrl: null, videoTitle: null });

  useEffect(() => {
    if (initialChapterId && chapters.some((c) => c.id === initialChapterId)) {
      setSelectedChapterId(initialChapterId);
    } else if (!selectedChapterId && chapters[0]?.id) {
      setSelectedChapterId(chapters[0].id);
    }
  }, [initialChapterId, chapters, selectedChapterId]);

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === selectedChapterId) ?? null,
    [chapters, selectedChapterId]
  );

  const loadCheckpoints = async (chapterId: string) => {
    if (!chapterId) return;
    setLoading(true);
    setUnavailableMsg(null);
    try {
      const res = await listManagedCheckpoints(role, chapterId);
      setAvailable(res.available);
      setUnavailableMsg(res.message ?? null);
      setRemoteVideoMeta({
        videoUrl: res.videoUrl ?? null,
        videoTitle: res.videoTitle ?? null,
      });
      setCheckpoints(
        [...res.checkpoints].sort((a, b) => a.timestampSeconds - b.timestampSeconds)
      );
    } catch (err) {
      onToast('error', (err as Error).message || 'Gagal memuat daftar checkpoint.');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async (chapterId: string, clsId: string) => {
    if (!chapterId) return;
    setSummaryLoading(true);
    try {
      const res = await fetchInteractiveChapterSummary(role, chapterId, clsId);
      setSummary(res);
    } catch (err) {
      onToast('error', (err as Error).message || 'Gagal memuat ringkasan video interaktif.');
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedChapterId) return;
    void loadCheckpoints(selectedChapterId);
    if (activeTab === 'summary') {
      void loadSummary(selectedChapterId, classFilter);
    }
  }, [selectedChapterId]);

  useEffect(() => {
    if (activeTab === 'summary' && selectedChapterId) {
      void loadSummary(selectedChapterId, classFilter);
    }
  }, [activeTab, classFilter, selectedChapterId]);

  const resetForm = () => {
    setEditingId(null);
    setEditingOriginalTs(null);
    setTimeText('01:00');
    setPrompt('');
    setOptions(emptyOptions());
    setCorrectKey('A');
    setExplanation('');
    setIsActive(true);
    setFormErrors([]);
  };

  const handleStartEdit = (cp: ManagedVideoCheckpoint) => {
    setEditingId(cp.id);
    setEditingOriginalTs(cp.isActive ? cp.timestampSeconds : null);
    setTimeText(formatTimeMMSS(cp.timestampSeconds));
    setPrompt(cp.prompt);
    setOptions(cp.options.length >= 2 ? cp.options.map((o) => ({ ...o })) : emptyOptions());
    setCorrectKey(cp.correctOptionKey);
    setExplanation(cp.explanation);
    setIsActive(cp.isActive);
    setFormErrors([]);
  };

  const handleAddOption = () => {
    if (options.length >= 5) return;
    const used = new Set(options.map((o) => o.key));
    const nextKey = OPTION_KEYS.find((k) => !used.has(k)) || OPTION_KEYS[options.length];
    setOptions([...options, { key: nextKey, label: '' }]);
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    const removed = options[idx];
    const next = options.filter((_, i) => i !== idx);
    setOptions(next);
    if (removed.key === correctKey && next[0]) {
      setCorrectKey(next[0].key);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChapterId) return;

    const parsedTime = parseTimeMMSS(timeText);
    if (!parsedTime.valid) {
      setFormErrors([parsedTime.error || 'Format waktu checkpoint tidak valid.']);
      return;
    }

    const input = {
      timestampSeconds: parsedTime.seconds,
      prompt: prompt.trim(),
      options: options.map((o) => ({ key: o.key.trim().toUpperCase(), label: o.label.trim() })),
      correctOptionKey: correctKey.trim().toUpperCase(),
      explanation: explanation.trim(),
      isActive,
    };

    const existingActiveTimestamps = checkpoints
      .filter((c) => c.isActive && c.id !== editingId)
      .map((c) => c.timestampSeconds);

    const validation = validateCheckpointInput(input, {
      existingActiveTimestamps,
      editingOriginalTimestamp: editingOriginalTs,
    });
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors([]);
    setSaving(true);
    try {
      if (editingId) {
        await updateManagedCheckpoint(role, editingId, input);
        onToast('success', 'Checkpoint berhasil diperbarui.');
      } else {
        await createManagedCheckpoint(role, selectedChapterId, input);
        onToast('success', 'Checkpoint baru berhasil ditambahkan.');
      }
      resetForm();
      await loadCheckpoints(selectedChapterId);
    } catch (err) {
      onToast('error', (err as Error).message || 'Gagal menyimpan checkpoint.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cp: ManagedVideoCheckpoint) => {
    try {
      if (cp.isActive) {
        await deactivateManagedCheckpoint(role, cp.id);
        onToast('success', 'Checkpoint dinonaktifkan. Progres siswa tetap aman tersimpan.');
      } else {
        await updateManagedCheckpoint(role, cp.id, { isActive: true });
        onToast('success', 'Checkpoint diaktifkan kembali.');
      }
      await loadCheckpoints(selectedChapterId);
    } catch (err) {
      onToast('error', (err as Error).message || 'Gagal mengubah status checkpoint.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="glass-surface rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Video Interaktif & Checkpoint
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {role === 'admin'
              ? 'Kelola checkpoint global atau per bab tanpa mengubah video YouTube yang sudah ada.'
              : 'Kelola checkpoint khusus sekolah Anda dan pantau ringkasan belajar siswa (tanpa peringkat).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(selectedChapter?.videoUrl || remoteVideoMeta.videoUrl) && (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-violet-300 bg-violet-50 text-violet-900 text-xs font-bold hover:bg-violet-100 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Lihat sebagai Siswa</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Tutup</span>
            </button>
          )}
        </div>
      </div>

      {/* Chapter selector + sub-tabs */}
      <div className="glass-surface rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[240px]">
          <label htmlFor="cp-chapter-select" className="block text-xs font-bold text-slate-700 mb-1">
            Pilih Bab
          </label>
          <select
            id="cp-chapter-select"
            value={selectedChapterId}
            onChange={(e) => {
              setSelectedChapterId(e.target.value);
              resetForm();
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          >
            {chapters.map((ch) => {
              const sm = SUBJECT_META[normalizeSubjectKey(ch.subject)];
              return (
                <option key={ch.id} value={ch.id}>
                  [{sm.shortLabel}] Bab {ch.orderIndex}: {ch.title}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex items-center gap-2 pt-4 sm:pt-5">
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              activeTab === 'manage'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Kelola Checkpoint ({checkpoints.filter((c) => c.isActive).length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              activeTab === 'summary'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Ringkasan Belajar</span>
          </button>
        </div>
      </div>

      {/* Unavailable notice if SQL not installed */}
      {!available && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-950">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {unavailableMsg ||
              'Fitur checkpoint video menunggu instalasi tabel dan RPC SQL Tahap 1 di Supabase.'}
          </p>
        </div>
      )}

      {/* TAB: MANAGE CHECKPOINTS */}
      {activeTab === 'manage' && available && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 glass-surface rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingId ? 'Edit Checkpoint' : 'Tambah Checkpoint Baru'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Batal Edit
                </button>
              )}
            </div>

            {formErrors.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-1 text-xs text-amber-950">
                {formErrors.map((err, i) => (
                  <p key={i}>• {err}</p>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cp-time" className="block text-xs font-bold text-slate-700 mb-1">
                  Waktu (MM:SS)
                </label>
                <input
                  id="cp-time"
                  type="text"
                  required
                  value={timeText}
                  onChange={(e) => setTimeText(e.target.value)}
                  placeholder="01:30"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-sky-600"
                  />
                  <span>Aktif untuk siswa</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="cp-prompt" className="block text-xs font-bold text-slate-700 mb-1">
                Pertanyaan Checkpoint
              </label>
              <textarea
                id="cp-prompt"
                rows={2}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Tulis pertanyaan singkat yang mudah dipahami siswa kelas 6 SD..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Pilihan Jawaban (2–5 opsi, pilih 1 kunci)
                </span>
                {options.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Opsi</span>
                  </button>
                )}
              </div>

              {options.map((opt, idx) => (
                <div key={opt.key} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="cp-correct-key"
                    checked={correctKey === opt.key}
                    onChange={() => setCorrectKey(opt.key)}
                    aria-label={`Jadikan opsi ${opt.key} sebagai kunci jawaban`}
                    className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                  />
                  <span className="w-6 text-xs font-bold text-slate-700 shrink-0">{opt.key}</span>
                  <input
                    type="text"
                    required
                    value={opt.label}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = { ...opt, label: e.target.value };
                      setOptions(next);
                    }}
                    placeholder={`Teks opsi ${opt.key}`}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Hapus opsi ${opt.key}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="cp-explanation" className="block text-xs font-bold text-slate-700 mb-1">
                Pembahasan Singkat (1–2 kalimat)
              </label>
              <textarea
                id="cp-explanation"
                rows={2}
                required
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Jelaskan dengan bahasa ramah mengapa jawabannya benar..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-2xl theme-accent-gradient text-white text-sm font-bold shadow-sm hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Tambah Checkpoint'}</span>
            </button>
          </form>

          {/* List */}
          <div className="lg:col-span-7 glass-surface rounded-3xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Daftar Checkpoint Bab Ini
            </h3>

            {loading ? (
              <p className="text-sm text-slate-500 py-6">Memuat checkpoint…</p>
            ) : checkpoints.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">
                Belum ada checkpoint untuk bab ini. Tambahkan titik pertanyaan pertama di samping.
              </p>
            ) : (
              <div className="space-y-3">
                {checkpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      cp.isActive
                        ? 'border-slate-200 bg-white'
                        : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-950 border border-amber-200 tabular-nums">
                          {formatTimeMMSS(cp.timestampSeconds)}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-lg ${
                            cp.isActive
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {cp.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {cp.schoolId ? 'Checkpoint Sekolah' : 'Global Pusat'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(cp)}
                          className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(cp)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer ${
                            cp.isActive ? 'text-amber-800' : 'text-emerald-700'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{cp.isActive ? 'Nonaktifkan' : 'Aktifkan'}</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-sm font-bold text-slate-900">{cp.prompt}</p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {cp.options.map((opt) => (
                        <li
                          key={opt.key}
                          className={
                            opt.key === cp.correctOptionKey
                              ? 'font-bold text-emerald-800 flex items-center gap-1.5'
                              : 'flex items-center gap-1.5'
                          }
                        >
                          {opt.key === cp.correctOptionKey && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span>
                            {opt.key}. {opt.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <strong>Pembahasan:</strong> {cp.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: TEACHER / ADMIN SUMMARY (no rankings/leaderboards) */}
      {activeTab === 'summary' && available && (
        <div className="space-y-4">
          {classes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="cp-summary-class" className="text-xs font-bold text-slate-700">
                Filter Kelas:
              </label>
              <select
                id="cp-summary-class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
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

          {summaryLoading ? (
            <div className="glass-surface rounded-3xl p-6 text-sm text-slate-500">
              Memuat ringkasan belajar…
            </div>
          ) : !summary || !summary.available ? (
            <div className="glass-surface rounded-3xl p-6 text-sm text-slate-500">
              Ringkasan video interaktif belum tersedia sampai SQL Tahap 1 dipasang di Supabase.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-surface rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-500">Selesai Menonton Video</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.studentsCompletedVideo} / {summary.totalStudents}
                  </p>
                </div>
                <div className="glass-surface rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-500">Checkpoint Aktif Bab</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.totalActiveCheckpoints}
                  </p>
                </div>
                <div className="glass-surface rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-500">Checkpoint Paling Sering Salah</p>
                  {summary.mostMissedCheckpoint ? (
                    <div className="mt-1">
                      <p className="text-xs font-mono font-bold text-amber-800">
                        {formatTimeMMSS(summary.mostMissedCheckpoint.timestampSeconds)} ·{' '}
                        {summary.mostMissedCheckpoint.wrongAttemptsCount} percobaan salah
                      </p>
                      <p className="text-xs text-slate-700 line-clamp-2 mt-0.5">
                        {summary.mostMissedCheckpoint.prompt}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-slate-500 mt-1">Belum ada data</p>
                  )}
                </div>
              </div>

              <div className="glass-surface rounded-3xl p-5 overflow-x-auto">
                <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                  Progres per Peserta Didik (diurutkan nama, tanpa peringkat)
                </h3>
                {summary.students.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada data siswa pada filter ini.</p>
                ) : (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Nama Siswa</th>
                        <th className="py-2 pr-3 font-semibold">Kelas</th>
                        <th className="py-2 pr-3 font-semibold">Status Video</th>
                        <th className="py-2 pr-3 font-semibold">Checkpoint Tuntas</th>
                        <th className="py-2 font-semibold">Tantangan 60 Detik Terakhir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {summary.students.map((st) => (
                        <tr key={st.studentId}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900">{st.studentName}</td>
                          <td className="py-2.5 pr-3 text-slate-600">{st.className || '—'}</td>
                          <td className="py-2.5 pr-3">
                            {st.videoCompleted ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Selesai</span>
                              </span>
                            ) : st.lastPositionSeconds > 0 ? (
                              <span className="text-xs font-mono text-sky-700 tabular-nums">
                                Menit {formatTimeMMSS(st.lastPositionSeconds)}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">Belum mulai</span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold text-slate-800 tabular-nums">
                            {st.checkpointsMastered} / {st.checkpointsTotal}
                          </td>
                          <td className="py-2.5 text-xs text-slate-700 tabular-nums">
                            {st.latestChallengeCorrect !== null && st.latestChallengeTotal !== null
                              ? `${st.latestChallengeCorrect} dari ${st.latestChallengeTotal}`
                              : 'Belum mencoba'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Student Preview Modal (saves zero progress) */}
      {previewOpen && selectedChapter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Video Interaktif sebagai Siswa"
        >
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-violet-900">
                Pratinjau Siswa — Progres tidak akan disimpan
              </p>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
                aria-label="Tutup pratinjau siswa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ChapterInteractiveVideo
              chapterId={selectedChapter.id}
              chapterOrderIndex={selectedChapter.orderIndex}
              chapterTitle={selectedChapter.title}
              videoUrl={selectedChapter.videoUrl || remoteVideoMeta.videoUrl}
              videoTitle={selectedChapter.videoTitle || remoteVideoMeta.videoTitle}
              previewMode
              previewCheckpoints={checkpoints}
            />
          </div>
        </div>
      )}
    </div>
  );
}
