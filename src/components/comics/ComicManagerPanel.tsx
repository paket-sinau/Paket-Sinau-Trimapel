import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { Chapter, SchoolClass } from '../../types/domain';
import { normalizeSubjectKey } from '../../types/domain';
import type {
  ChapterComicPayload,
  ComicChapterSummary,
  ComicCharacterKey,
  ComicExpression,
  ManagedComicBundle,
  ManagedComicInput,
} from '../../types/comic';
import {
  createManagedComic,
  deactivateManagedComic,
  fetchComicChapterSummary,
  listManagedComics,
  updateManagedComic,
  type ComicManagerRole,
} from '../../lib/comicApi';
import {
  BINDO_BAB1_SAMPLE_COMIC,
  listAllRegisteredSceneKeys,
  listAllRegisteredScenes,
} from '../../lib/comicRegistry';
import { isComicSubjectEligible, validateManagedComicForm } from '../../utils/comic';
import { ComicShell } from './ComicShell';

interface ComicManagerPanelProps {
  role: ComicManagerRole;
  chapters: Chapter[];
  classes: SchoolClass[];
  initialChapterId?: string | null;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const CHARACTER_OPTIONS: Array<{ key: ComicCharacterKey; label: string }> = [
  { key: 'sasa', label: 'Sasa' },
  { key: 'dika', label: 'Dika' },
  { key: 'kiko', label: 'Kiko (kucing)' },
  { key: 'pedagang', label: 'Pedagang' },
  { key: 'dokter', label: 'Bu Dokter' },
];

const EXPRESSION_OPTIONS: Array<{ key: ComicExpression; label: string }> = [
  { key: 'senang', label: 'Senang' },
  { key: 'bingung', label: 'Bingung' },
  { key: 'kaget', label: 'Kaget' },
  { key: 'berpikir', label: 'Berpikir' },
  { key: 'bangga', label: 'Bangga' },
];

function cloneBundleToInput(bundle: ManagedComicBundle): ManagedComicInput {
  return {
    comicKey: bundle.comic.comicKey,
    title: bundle.comic.title,
    summary: bundle.comic.summary,
    isActive: bundle.comic.isActive,
    panels: bundle.panels.map((p) => ({
      id: p.id,
      orderIndex: p.orderIndex,
      sceneKey: p.sceneKey,
      title: p.title,
      narration: p.narration,
      closingNarration: p.closingNarration,
      soundText: p.soundText,
      dialogue: p.dialogue.map((d) => ({ ...d })),
      isActive: p.isActive,
    })),
    interactions: bundle.interactions.map((i) => ({
      id: i.id,
      afterPanelOrder: i.afterPanelOrder,
      orderIndex: i.orderIndex,
      interactionType: i.interactionType,
      promptCharacter: i.promptCharacter,
      promptExpression: i.promptExpression,
      question: i.question,
      options: i.options.map((o) => ({ ...o })),
      correctOptionKey: i.correctOptionKey,
      hint: i.hint,
      explanation: i.explanation,
      isActive: i.isActive,
    })),
  };
}

function buildPreviewPayload(chapterId: string, form: ManagedComicInput): ChapterComicPayload {
  const comicId = 'preview-comic';
  return {
    available: true,
    chapterId,
    comic: {
      id: comicId,
      chapterId,
      schoolId: null,
      comicKey: form.comicKey,
      title: form.title || 'Pratinjau Komik',
      summary: form.summary,
      isActive: true,
    },
    panels: form.panels.map((p, idx) => ({
      id: p.id || `preview-p-${idx + 1}`,
      comicId,
      orderIndex: p.orderIndex,
      sceneKey: p.sceneKey,
      title: p.title || `Panel ${idx + 1}`,
      narration: p.narration,
      closingNarration: p.closingNarration,
      soundText: p.soundText,
      dialogue: p.dialogue,
      isActive: p.isActive,
    })),
    interactions: form.interactions.map((inter, idx) => ({
      id: inter.id || `preview-i-${idx + 1}`,
      comicId,
      afterPanelOrder: inter.afterPanelOrder,
      orderIndex: inter.orderIndex,
      interactionType: 'single_choice',
      promptCharacter: inter.promptCharacter,
      promptExpression: inter.promptExpression,
      question: inter.question,
      options: inter.options,
      isActive: inter.isActive,
    })),
    progress: null,
    interactionProgressById: {},
    masteredInteractionsCount: 0,
    totalInteractionsCount: form.interactions.length,
    comicCompleted: false,
    comicCompletedAt: null,
  };
}

export function ComicManagerPanel({
  role,
  chapters,
  classes,
  initialChapterId,
  onToast,
}: ComicManagerPanelProps) {
  const bindoChapters = useMemo(
    () =>
      chapters
        .filter((c) => isComicSubjectEligible(normalizeSubjectKey(c.subject)))
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [chapters]
  );

  const registeredScenes = useMemo(() => listAllRegisteredScenes(), []);
  const registeredSceneKeys = useMemo(() => listAllRegisteredSceneKeys(), []);

  const [selectedChapterId, setSelectedChapterId] = useState(() => {
    if (initialChapterId && bindoChapters.some((c) => c.id === initialChapterId)) {
      return initialChapterId;
    }
    return bindoChapters[0]?.id ?? '';
  });
  const [activeTab, setActiveTab] = useState<'comics' | 'summary'>('comics');
  const [selectedClassId, setSelectedClassId] = useState('all');

  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(true);
  const [unavailableMsg, setUnavailableMsg] = useState<string | null>(null);
  const [comics, setComics] = useState<ManagedComicBundle[]>([]);
  const [summary, setSummary] = useState<ComicChapterSummary | null>(null);

  const [editingComicId, setEditingComicId] = useState<string | null>(null);
  const [form, setForm] = useState<ManagedComicInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const loadComics = async (chapterId: string) => {
    if (!chapterId) return;
    setLoading(true);
    try {
      const res = await listManagedComics(role, chapterId);
      setAvailable(res.available);
      setUnavailableMsg(res.message ?? null);
      setComics(res.comics);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gagal memuat daftar komik.');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async (chapterId: string, classId: string) => {
    if (!chapterId) return;
    setLoading(true);
    try {
      const res = await fetchComicChapterSummary(role, chapterId, classId);
      setAvailable(res.available);
      setSummary(res);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gagal memuat ringkasan komik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedChapterId) return;
    setForm(null);
    setEditingComicId(null);
    setFormErrors([]);
    if (activeTab === 'comics') {
      void loadComics(selectedChapterId);
    } else {
      void loadSummary(selectedChapterId, selectedClassId);
    }
  }, [selectedChapterId, activeTab, selectedClassId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openNewFromTemplate = () => {
    setEditingComicId(null);
    setFormErrors([]);
    const tpl = JSON.parse(JSON.stringify(BINDO_BAB1_SAMPLE_COMIC)) as ManagedComicInput;
    if (role === 'teacher') {
      tpl.comicKey = `${tpl.comicKey}_sekolah_${Date.now().toString(36)}`;
    }
    setForm(tpl);
  };

  const openEditBundle = (bundle: ManagedComicBundle, asSchoolOverride = false) => {
    const cloned = cloneBundleToInput(bundle);
    if (asSchoolOverride) {
      setEditingComicId(null);
      cloned.comicKey = `${bundle.comic.comicKey}_sekolah_${Date.now().toString(36)}`;
    } else {
      setEditingComicId(bundle.comic.id);
    }
    setFormErrors([]);
    setForm(cloned);
  };

  const movePanel = (idx: number, direction: -1 | 1) => {
    if (!form) return;
    const target = idx + direction;
    if (target < 0 || target >= form.panels.length) return;
    const nextPanels = [...form.panels];
    const tmp = nextPanels[idx];
    nextPanels[idx] = nextPanels[target];
    nextPanels[target] = tmp;
    const reindexed = nextPanels.map((p, i) => ({ ...p, orderIndex: i + 1 }));
    setForm({ ...form, panels: reindexed });
  };

  const addPanel = () => {
    if (!form || form.panels.length >= 10) return;
    const nextOrder = form.panels.length + 1;
    setForm({
      ...form,
      panels: [
        ...form.panels,
        {
          orderIndex: nextOrder,
          sceneKey: registeredSceneKeys[0] ?? 'bindo_b1_pasar_pagi',
          title: `Panel ${nextOrder}`,
          narration: '',
          closingNarration: null,
          soundText: null,
          dialogue: [{ speaker: 'sasa', text: '', expression: 'senang', side: 'left' }],
          isActive: true,
        },
      ],
    });
  };

  const removePanel = (idx: number) => {
    if (!form || form.panels.length <= 1) return;
    const nextPanels = form.panels
      .filter((_, i) => i !== idx)
      .map((p, i) => ({ ...p, orderIndex: i + 1 }));
    setForm({ ...form, panels: nextPanels });
  };

  const handleSaveForm = async () => {
    if (!form || !selectedChapterId) return;
    const errs = validateManagedComicForm(form, registeredSceneKeys);
    if (errs.length > 0) {
      setFormErrors(errs);
      onToast('error', errs[0]);
      return;
    }
    setFormErrors([]);
    setSaving(true);
    try {
      if (editingComicId) {
        await updateManagedComic(role, editingComicId, form);
        onToast('success', 'Komik berhasil diperbarui.');
      } else {
        await createManagedComic(role, selectedChapterId, form);
        onToast('success', 'Komik baru berhasil disimpan.');
      }
      setForm(null);
      setEditingComicId(null);
      await loadComics(selectedChapterId);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gagal menyimpan komik.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (comicId: string, title: string) => {
    try {
      await deactivateManagedComic(role, comicId);
      onToast('success', `Komik "${title}" dinonaktifkan.`);
      await loadComics(selectedChapterId);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gagal menonaktifkan komik.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Komik Interaktif Bahasa Indonesia
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {role === 'admin'
                  ? 'Kelola komik global (berlaku semua sekolah) dan pantau ringkasan progres.'
                  : 'Kelola komik khusus sekolah Anda. Komik khusus sekolah menggantikan komik global untuk siswa sekolah Anda.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('comics')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold ${
                activeTab === 'comics'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Kelola Komik & Panel
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 ${
                activeTab === 'summary'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              Ringkasan Progres
            </button>
          </div>
        </div>

        {/* Chapter selector */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-bold text-slate-600">Pilih Bab Bahasa Indonesia</span>
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900"
            >
              {bindoChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Bab {ch.orderIndex}: {ch.title} {ch.isPublished ? '' : '(Draf)'}
                </option>
              ))}
            </select>
          </label>

          {activeTab === 'summary' && (
            <label className="block">
              <span className="text-xs font-bold text-slate-600">Filter Kelas</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900"
              >
                <option value="all">Semua Kelas</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {!available && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex items-start gap-3 text-amber-950">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-sm">Backend Komik Interaktif belum aktif</p>
            <p className="text-sm mt-1">
              {unavailableMsg ||
                'Jalankan supabase/sql/komik_interaktif_stage1.sql di SQL Editor Supabase untuk mengaktifkan tabel dan rute Komik Interaktif.'}
            </p>
          </div>
        </div>
      )}

      {available && activeTab === 'comics' && !form && (
        <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-slate-900">Daftar Komik Bab Ini</h3>
            <button
              type="button"
              onClick={openNewFromTemplate}
              className="min-h-[44px] px-4 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {role === 'admin' ? 'Tambah Komik Global' : 'Buat Komik Sekolah'}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-slate-600 py-6">
              <Loader2 className="w-4 h-4 animate-spin" />
              Memuat komik...
            </div>
          ) : comics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-sky-50/40 p-6 text-center text-sm text-slate-600">
              Belum ada komik di bab ini. Klik tombol di atas untuk mulai menyusun komik.
            </div>
          ) : (
            <div className="space-y-3">
              {comics.map((bundle) => {
                const isGlobal = bundle.comic.schoolId === null;
                const canEdit = role === 'admin' || !isGlobal;
                return (
                  <div
                    key={bundle.comic.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {isGlobal ? 'Global' : 'Khusus Sekolah'}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            bundle.comic.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {bundle.comic.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 mt-1.5">{bundle.comic.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {bundle.comic.comicKey} · {bundle.panels.length} panel ·{' '}
                        {bundle.interactions.length} titik interaktif
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setForm(cloneBundleToInput(bundle));
                          setEditingComicId(canEdit ? bundle.comic.id : null);
                          setPreviewOpen(true);
                        }}
                        className="min-h-[40px] px-3 rounded-xl border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-50 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Pratinjau
                      </button>
                      {canEdit ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditBundle(bundle, false)}
                            className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeactivate(bundle.comic.id, bundle.comic.title)}
                            className="min-h-[40px] px-3 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Nonaktifkan
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openEditBundle(bundle, true)}
                          className="min-h-[40px] px-3 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                        >
                          Salin untuk Sekolah Saya
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Editor form */}
      {available && activeTab === 'comics' && form && (
        <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {editingComicId ? 'Ubah Komik' : 'Komik Baru'}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="min-h-[44px] px-4 rounded-xl border border-blue-300 bg-blue-50 text-blue-800 text-sm font-bold inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                Pratinjau sebagai Siswa
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  setEditingComicId(null);
                  setFormErrors([]);
                }}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                aria-label="Tutup editor komik"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {formErrors.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-1">
              <p className="text-sm font-bold text-amber-900">Periksa isian komik:</p>
              <ul className="list-disc pl-5 text-sm text-amber-900 space-y-0.5">
                {formErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold text-slate-600">Judul Komik</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-600">Kunci Komik (comicKey)</span>
              <input
                type="text"
                value={form.comicKey}
                onChange={(e) => setForm({ ...form, comicKey: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-slate-600">Ringkasan Singkat</span>
            <input
              type="text"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            />
          </label>

          {/* Panels editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900">Panel Cerita ({form.panels.length}/10, minimal 6)</h4>
              <button
                type="button"
                disabled={form.panels.length >= 10}
                onClick={addPanel}
                className="min-h-[40px] px-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold disabled:opacity-40"
              >
                + Tambah Panel
              </button>
            </div>
            {form.panels.map((panel, pIdx) => (
              <div key={pIdx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-blue-800">Panel {panel.orderIndex}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={pIdx === 0}
                      onClick={() => movePanel(pIdx, -1)}
                      aria-label={`Naikkan panel ${panel.orderIndex}`}
                      className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 bg-white flex items-center justify-center disabled:opacity-40"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={pIdx === form.panels.length - 1}
                      onClick={() => movePanel(pIdx, 1)}
                      aria-label={`Turunkan panel ${panel.orderIndex}`}
                      className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 bg-white flex items-center justify-center disabled:opacity-40"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePanel(pIdx)}
                      aria-label={`Hapus panel ${panel.orderIndex}`}
                      className="min-h-[36px] min-w-[36px] rounded-lg border border-rose-200 bg-white text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Adegan (sceneKey dari registry)</span>
                    <select
                      value={panel.sceneKey}
                      onChange={(e) => {
                        const next = [...form.panels];
                        next[pIdx] = { ...next[pIdx], sceneKey: e.target.value };
                        setForm({ ...form, panels: next });
                      }}
                      className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {registeredScenes.map((s) => (
                        <option key={s.sceneKey} value={s.sceneKey}>
                          {s.label} ({s.sceneKey})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Judul Panel</span>
                    <input
                      type="text"
                      value={panel.title}
                      onChange={(e) => {
                        const next = [...form.panels];
                        next[pIdx] = { ...next[pIdx], title: e.target.value };
                        setForm({ ...form, panels: next });
                      }}
                      className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">Narasi (opsional)</span>
                  <input
                    type="text"
                    value={panel.narration ?? ''}
                    onChange={(e) => {
                      const next = [...form.panels];
                      next[pIdx] = { ...next[pIdx], narration: e.target.value || null };
                      setForm({ ...form, panels: next });
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </label>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Dialog</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...form.panels];
                        next[pIdx] = {
                          ...next[pIdx],
                          dialogue: [
                            ...next[pIdx].dialogue,
                            { speaker: 'sasa', text: '', expression: 'senang', side: 'left' },
                          ],
                        };
                        setForm({ ...form, panels: next });
                      }}
                      className="text-xs font-bold text-blue-700 hover:underline"
                    >
                      + Tambah Baris Dialog
                    </button>
                  </div>
                  {panel.dialogue.map((line, dIdx) => (
                    <div key={dIdx} className="grid gap-2 sm:grid-cols-[130px_120px_1fr_auto] items-center">
                      <select
                        value={line.speaker}
                        onChange={(e) => {
                          const next = [...form.panels];
                          const dlg = [...next[pIdx].dialogue];
                          dlg[dIdx] = { ...dlg[dIdx], speaker: e.target.value as ComicCharacterKey };
                          next[pIdx] = { ...next[pIdx], dialogue: dlg };
                          setForm({ ...form, panels: next });
                        }}
                        className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-2 text-xs"
                      >
                        {CHARACTER_OPTIONS.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={line.expression ?? 'senang'}
                        onChange={(e) => {
                          const next = [...form.panels];
                          const dlg = [...next[pIdx].dialogue];
                          dlg[dIdx] = { ...dlg[dIdx], expression: e.target.value as ComicExpression };
                          next[pIdx] = { ...next[pIdx], dialogue: dlg };
                          setForm({ ...form, panels: next });
                        }}
                        className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-2 text-xs"
                      >
                        {EXPRESSION_OPTIONS.map((ex) => (
                          <option key={ex.key} value={ex.key}>
                            {ex.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Isi dialog..."
                        value={line.text}
                        onChange={(e) => {
                          const next = [...form.panels];
                          const dlg = [...next[pIdx].dialogue];
                          dlg[dIdx] = { ...dlg[dIdx], text: e.target.value };
                          next[pIdx] = { ...next[pIdx], dialogue: dlg };
                          setForm({ ...form, panels: next });
                        }}
                        className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                      <button
                        type="button"
                        aria-label="Hapus baris dialog"
                        onClick={() => {
                          const next = [...form.panels];
                          const dlg = next[pIdx].dialogue.filter((_, i) => i !== dIdx);
                          next[pIdx] = { ...next[pIdx], dialogue: dlg };
                          setForm({ ...form, panels: next });
                        }}
                        className="min-h-[40px] px-2 text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Interactions editor */}
          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-slate-900">
              Titik Interaktif ({form.interactions.length}/3, wajib 2–3)
            </h4>
            {form.interactions.map((inter, iIdx) => (
              <div key={iIdx} className="rounded-2xl border border-blue-200 bg-sky-50/40 p-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Sesudah Panel</span>
                    <select
                      value={inter.afterPanelOrder}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        next[iIdx] = { ...next[iIdx], afterPanelOrder: Number(e.target.value) };
                        setForm({ ...form, interactions: next });
                      }}
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {form.panels.map((p) => (
                        <option key={p.orderIndex} value={p.orderIndex}>
                          Panel {p.orderIndex}: {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Tokoh Penanya</span>
                    <select
                      value={inter.promptCharacter}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        next[iIdx] = {
                          ...next[iIdx],
                          promptCharacter: e.target.value as ComicCharacterKey,
                        };
                        setForm({ ...form, interactions: next });
                      }}
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {CHARACTER_OPTIONS.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Kunci Jawaban</span>
                    <select
                      value={inter.correctOptionKey}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        next[iIdx] = { ...next[iIdx], correctOptionKey: e.target.value };
                        setForm({ ...form, interactions: next });
                      }}
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {inter.options.map((o) => (
                        <option key={o.key} value={o.key}>
                          {o.label || o.key}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">Pertanyaan</span>
                  <input
                    type="text"
                    value={inter.question}
                    onChange={(e) => {
                      const next = [...form.interactions];
                      next[iIdx] = { ...next[iIdx], question: e.target.value };
                      setForm({ ...form, interactions: next });
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </label>

                <div className="grid gap-2 sm:grid-cols-3">
                  {inter.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      type="text"
                      placeholder={`Pilihan ${oIdx + 1}`}
                      value={opt.label}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        const opts = [...next[iIdx].options];
                        opts[oIdx] = { ...opts[oIdx], label: e.target.value };
                        next[iIdx] = { ...next[iIdx], options: opts };
                        setForm({ ...form, interactions: next });
                      }}
                      className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Petunjuk Umum (saat salah)</span>
                    <input
                      type="text"
                      value={inter.hint}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        next[iIdx] = { ...next[iIdx], hint: e.target.value };
                        setForm({ ...form, interactions: next });
                      }}
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">Pembahasan (setelah benar)</span>
                    <input
                      type="text"
                      value={inter.explanation}
                      onChange={(e) => {
                        const next = [...form.interactions];
                        next[iIdx] = { ...next[iIdx], explanation: e.target.value };
                        setForm({ ...form, interactions: next });
                      }}
                      className="mt-1 w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setEditingComicId(null);
              }}
              className="min-h-[48px] px-5 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveForm}
              className="min-h-[48px] px-6 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan Komik
            </button>
          </div>
        </div>
      )}

      {/* Teacher / Admin summary */}
      {available && activeTab === 'summary' && (
        <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-slate-600 py-6">
              <Loader2 className="w-4 h-4 animate-spin" />
              Memuat ringkasan...
            </div>
          ) : !summary || !summary.comicId ? (
            <p className="text-sm text-slate-600">Belum ada komik aktif untuk bab ini.</p>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-blue-100 bg-sky-50/70 p-4">
                  <p className="text-xs font-semibold text-blue-700">Total Siswa</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.totalStudents}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                  <p className="text-xs font-semibold text-emerald-700">Sudah Tuntas</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.studentsCompletedComic}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold text-slate-600">Panel / Titik Interaktif</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {summary.totalPanels} / {summary.totalInteractions}
                  </p>
                </div>
              </div>

              {summary.mostMissedInteractions.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
                  <p className="text-sm font-bold text-amber-950">
                    Titik Interaktif Paling Sering Salah
                  </p>
                  <div className="space-y-1.5">
                    {summary.mostMissedInteractions.map((m) => (
                      <div
                        key={m.interactionId}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm bg-white rounded-xl px-3 py-2 border border-amber-100"
                      >
                        <span className="text-slate-800">
                          Tanya {m.orderIndex} (sesudah Panel {m.afterPanelOrder}): {m.question}
                        </span>
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {m.wrongCount} salah dari {m.totalAttempts} percobaan
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                      <th className="py-2.5 pr-4">Nama Siswa</th>
                      <th className="py-2.5 pr-4">Kelas</th>
                      <th className="py-2.5 pr-4">Panel Terakhir</th>
                      <th className="py-2.5 pr-4">Titik Benar</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.students.map((st) => (
                      <tr key={st.studentId}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{st.studentName}</td>
                        <td className="py-3 pr-4 text-slate-600">{st.className || '—'}</td>
                        <td className="py-3 pr-4 tabular-nums">
                          {st.lastPanelOrder > 0 ? `${st.lastPanelOrder}/${summary.totalPanels}` : 'Belum mulai'}
                        </td>
                        <td className="py-3 pr-4 tabular-nums">
                          {st.masteredInteractionsCount}/{summary.totalInteractions}
                        </td>
                        <td className="py-3">
                          {st.completed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              Tuntas
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-slate-500">Berjalan</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Student Preview Modal */}
      {previewOpen && form && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto flex items-start justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Komik sebagai Siswa"
        >
          <div className="w-full max-w-3xl bg-white rounded-3xl p-4 sm:p-5 shadow-2xl space-y-3 my-4">
            <div className="flex items-center justify-between">
              <p className="font-bold text-slate-900">Pratinjau sebagai Siswa</p>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 inline-flex items-center gap-1.5"
              >
                <X className="w-4 h-4" />
                Tutup
              </button>
            </div>
            <ComicShell
              payload={buildPreviewPayload(selectedChapterId, form)}
              previewMode
            />
          </div>
        </div>
      )}
    </div>
  );
}
