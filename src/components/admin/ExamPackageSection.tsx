import React, { useEffect, useState } from 'react';
import { Pencil, Search, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  validateAndNormalizeExamPackageInput,
  type ExamPackageStatus,
} from '../../utils/examPackageForm';
import {
  SUBJECT_KEYS,
  SUBJECT_META,
  normalizeSubjectKey,
  type Question,
  type School,
  type SubjectKey,
} from '../../types/domain';

export interface AdminExamPackageItem {
  id: string;
  subject: SubjectKey;
  title: string;
  description: string | null;
  instructions: string | null;
  category: string;
  durationMinutes: number;
  status: string;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  allowReviewAfterSubmit: boolean;
  accessMode?: 'gratis' | 'token';
  maxAttempts?: number | null;
  isGlobal?: boolean;
  questionCount: number;
  questionIds?: string[];
  assignments: Array<{ id: string; schoolId: string; schoolName: string; className: string | null }>;
}

const STATUS_BADGE_MAP: Record<string, { label: string; badgeClass: string }> = {
  aktif: {
    label: 'Dirilis / Aktif',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  draft: {
    label: 'Draf',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  selesai: {
    label: 'Selesai',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  arsip: {
    label: 'Arsip',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function ExamPackageSection({
  packages,
  questions,
  schools,
  onRefresh,
  onToast,
  onConfirmDelete,
}: {
  packages: AdminExamPackageItem[];
  questions: Question[];
  schools: School[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', msg: string) => void;
  onConfirmDelete: (cfg: { title: string; message: string; onConfirm: () => Promise<void> } | null) => void;
}) {
  // Create form state
  const [pkgSubject, setPkgSubject] = useState<SubjectKey>('bahasa_indonesia');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgInstructions, setPkgInstructions] = useState('');
  const [pkgDuration, setPkgDuration] = useState<number>(75);
  const [pkgRandomQ, setPkgRandomQ] = useState(false);
  const [pkgRandomOpt, setPkgRandomOpt] = useState(false);
  const [pkgAllowReview, setPkgAllowReview] = useState(true);
  const [pkgAccessMode, setPkgAccessMode] = useState<'token' | 'gratis'>('token');
  const [pkgMaxAttempts, setPkgMaxAttempts] = useState('');
  const [pkgIsGlobal, setPkgIsGlobal] = useState(true);
  const [pkgSelectedQIds, setPkgSelectedQIds] = useState<string[]>([]);
  const [pkgShowAllSubjectQs, setPkgShowAllSubjectQs] = useState(false);

  // Assign & Filter state
  const [assignPkgId, setAssignPkgId] = useState('');
  const [assignSchoolId, setAssignSchoolId] = useState('');
  const [packageSubjectFilter, setPackageSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [packageSearchQuery, setPackageSearchQuery] = useState('');

  // Edit modal state
  const [editingPkg, setEditingPkg] = useState<AdminExamPackageItem | null>(null);
  const [editSubject, setEditSubject] = useState<SubjectKey>('bahasa_indonesia');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editInstructions, setEditInstructions] = useState('');
  const [editCategory, setEditCategory] = useState('Simulasi TKA');
  const [editDuration, setEditDuration] = useState<number>(75);
  const [editStatus, setEditStatus] = useState<ExamPackageStatus>('aktif');
  const [editAccessMode, setEditAccessMode] = useState<'token' | 'gratis'>('gratis');
  const [editMaxAttempts, setEditMaxAttempts] = useState('');
  const [editIsGlobal, setEditIsGlobal] = useState(true);
  const [editRandomQ, setEditRandomQ] = useState(false);
  const [editRandomOpt, setEditRandomOpt] = useState(false);
  const [editAllowReview, setEditAllowReview] = useState(true);
  const [editSelectedQIds, setEditSelectedQIds] = useState<string[]>([]);
  const [editShowAllSubjectQs, setEditShowAllSubjectQs] = useState(false);
  const [editQuestionsExpanded, setEditQuestionsExpanded] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (schools.length > 0 && (!assignSchoolId || !schools.some((s) => s.id === assignSchoolId))) {
      setAssignSchoolId(schools[0].id);
    }
  }, [schools, assignSchoolId]);

  useEffect(() => {
    if (packages.length > 0 && (!assignPkgId || !packages.some((p) => p.id === assignPkgId))) {
      setAssignPkgId(packages[0].id);
    } else if (packages.length === 0 && assignPkgId) {
      setAssignPkgId('');
    }
  }, [packages, assignPkgId]);

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error, payload } = validateAndNormalizeExamPackageInput({
      subject: pkgSubject,
      title: pkgTitle,
      description: pkgDesc,
      instructions: pkgInstructions,
      durationMinutes: pkgDuration,
      status: 'aktif',
      randomizeQuestions: pkgRandomQ,
      randomizeOptions: pkgRandomOpt,
      allowReviewAfterSubmit: pkgAllowReview,
      accessMode: pkgAccessMode,
      maxAttempts: pkgMaxAttempts,
      isGlobal: pkgIsGlobal,
      questionIds: pkgSelectedQIds,
    });
    if (error || !payload) {
      onToast('error', error || 'Periksa kembali isian paket ujian.');
      return;
    }

    try {
      await apiRequest('/api/admin/exam-packages', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setPkgTitle('');
      setPkgDesc('');
      setPkgInstructions('');
      setPkgMaxAttempts('');
      setPkgSelectedQIds([]);
      onToast('success', 'Paket ujian TKA berhasil dibuat.');
      await onRefresh();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleAssignPkgToSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/admin/exam-packages/${assignPkgId}/assign`, {
        method: 'POST',
        body: JSON.stringify({ schoolId: assignSchoolId }),
      });
      onToast('success', 'Paket ujian berhasil ditugaskan ke sekolah.');
      await onRefresh();
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const openEditModal = (pkg: AdminExamPackageItem) => {
    setEditingPkg(pkg);
    setEditSubject(normalizeSubjectKey(pkg.subject));
    setEditTitle(pkg.title || '');
    setEditDesc(pkg.description || '');
    setEditInstructions(pkg.instructions || '');
    setEditCategory(pkg.category || 'Simulasi TKA');
    setEditDuration(Number(pkg.durationMinutes) || 60);
    setEditStatus(
      pkg.status === 'draft' || pkg.status === 'selesai' || pkg.status === 'arsip' ? pkg.status : 'aktif'
    );
    setEditAccessMode(pkg.accessMode === 'token' ? 'token' : 'gratis');
    setEditMaxAttempts(pkg.maxAttempts !== null && pkg.maxAttempts !== undefined ? String(pkg.maxAttempts) : '');
    setEditIsGlobal(pkg.isGlobal !== false);
    setEditRandomQ(Boolean(pkg.randomizeQuestions));
    setEditRandomOpt(Boolean(pkg.randomizeOptions));
    setEditAllowReview(pkg.allowReviewAfterSubmit !== false);
    setEditSelectedQIds(Array.isArray(pkg.questionIds) ? pkg.questionIds : []);
    setEditShowAllSubjectQs(false);
    setEditQuestionsExpanded(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPkg || savingEdit) return;

    const { error, payload } = validateAndNormalizeExamPackageInput({
      subject: editSubject,
      title: editTitle,
      description: editDesc,
      instructions: editInstructions,
      category: editCategory,
      durationMinutes: editDuration,
      status: editStatus,
      accessMode: editAccessMode,
      maxAttempts: editMaxAttempts,
      isGlobal: editIsGlobal,
      randomizeQuestions: editRandomQ,
      randomizeOptions: editRandomOpt,
      allowReviewAfterSubmit: editAllowReview,
      questionIds: Array.isArray(editingPkg.questionIds) ? editSelectedQIds : undefined,
    });

    if (error || !payload) {
      onToast('error', error || 'Periksa kembali isian paket ujian.');
      return;
    }

    setSavingEdit(true);
    try {
      await apiRequest(`/api/admin/exam-packages/${editingPkg.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditingPkg(null);
      onToast('success', 'Perubahan paket ujian berhasil disimpan.');
      await onRefresh();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRequestDeletePackage = (pkg: AdminExamPackageItem) => {
    onConfirmDelete({
      title: 'Hapus Paket Ujian?',
      message: `Paket ujian "${pkg.title}" akan dihapus dari daftar paket aktif dan halaman peserta didik. Tindakan ini tidak dapat dibatalkan.`,
      onConfirm: async () => {
        try {
          await apiRequest(`/api/admin/exam-packages/${pkg.id}`, {
            method: 'DELETE',
          });
          setConfirmIfEditing(pkg.id);
          onConfirmDelete(null);
          onToast('success', `Paket ujian "${pkg.title}" berhasil dihapus.`);
          await onRefresh();
        } catch (err) {
          onConfirmDelete(null);
          onToast('error', (err as Error).message);
        }
      },
    });
  };

  const setConfirmIfEditing = (deletedId: string) => {
    if (editingPkg?.id === deletedId) {
      setEditingPkg(null);
    }
    if (assignPkgId === deletedId) {
      setAssignPkgId('');
    }
  };

  const normalizedQuery = packageSearchQuery.trim().toLowerCase();
  const visiblePackages = packages.filter((p) => {
    if (packageSubjectFilter !== 'all' && normalizeSubjectKey(p.subject) !== packageSubjectFilter) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${p.title} ${p.description || ''} ${p.category || ''}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreatePackage} className="lg:col-span-7 glass-surface rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Buat Paket Ujian TKA</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={pkgSubject}
              onChange={(e) => setPkgSubject(e.target.value as SubjectKey)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              {SUBJECT_KEYS.map((sk) => (
                <option key={sk} value={sk}>{SUBJECT_META[sk].label}</option>
              ))}
            </select>
            <input
              type="text"
              required
              value={pkgTitle}
              onChange={(e) => setPkgTitle(e.target.value)}
              placeholder="Nama Paket Ujian"
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={1}
              max={600}
              value={pkgDuration}
              onChange={(e) => setPkgDuration(Number(e.target.value))}
              placeholder="Durasi (menit)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            value={pkgDesc}
            onChange={(e) => setPkgDesc(e.target.value)}
            placeholder="Deskripsi paket"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={pkgInstructions}
            onChange={(e) => setPkgInstructions(e.target.value)}
            placeholder="Petunjuk pengerjaan ujian..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-sky-50/70 border border-sky-200 rounded-2xl p-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mode Akses Paket</label>
              <select
                value={pkgAccessMode}
                onChange={(e) => setPkgAccessMode(e.target.value as 'token' | 'gratis')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value="token">Memerlukan Token</option>
                <option value="gratis">Gratis</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Batas Pengerjaan</label>
              <input
                type="number"
                min={1}
                value={pkgMaxAttempts}
                onChange={(e) => setPkgMaxAttempts(e.target.value)}
                placeholder="Kosong = Tak terbatas (cth: 5)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={pkgIsGlobal} onChange={(e) => setPkgIsGlobal(e.target.checked)} />
                <span>Tampilkan Global (Semua Sekolah)</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pkgRandomQ} onChange={(e) => setPkgRandomQ(e.target.checked)} /> Acak Urutan Soal
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pkgRandomOpt} onChange={(e) => setPkgRandomOpt(e.target.checked)} /> Acak Pilihan
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pkgAllowReview} onChange={(e) => setPkgAllowReview(e.target.checked)} /> Izinkan Review Pembahasan
            </label>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-semibold text-slate-700">Pilih Soal dari Bank Soal ({pkgSelectedQIds.length} dipilih)</p>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgShowAllSubjectQs}
                  onChange={(e) => setPkgShowAllSubjectQs(e.target.checked)}
                />
                <span>Tampilkan soal dari semua mapel</span>
              </label>
            </div>
            <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
              {questions
                .filter((q) => pkgShowAllSubjectQs || normalizeSubjectKey(q.subject) === pkgSubject)
                .map((q) => {
                  const sm = q.subject ? SUBJECT_META[normalizeSubjectKey(q.subject)] : null;
                  return (
                    <label key={q.id} className="flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pkgSelectedQIds.includes(q.id)}
                        onChange={() => {
                          setPkgSelectedQIds((prev) =>
                            prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                          );
                        }}
                      />
                      {sm && (
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ${sm.badgeClass}`}>
                          {sm.shortLabel}
                        </span>
                      )}
                      <span className="font-semibold text-blue-700 shrink-0">{q.questionType.toUpperCase()}</span>
                      <span className="truncate text-slate-800">{q.promptText}</span>
                    </label>
                  );
                })}
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer">
            Simpan Paket Ujian
          </button>
        </form>

        <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
          <form onSubmit={handleAssignPkgToSchool} className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Tugaskan Paket ke Sekolah</h2>
            <select
              required
              value={assignPkgId}
              onChange={(e) => setAssignPkgId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Pilih Paket Ujian</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  [{SUBJECT_META[normalizeSubjectKey(p.subject)].shortLabel}] {p.title}
                </option>
              ))}
            </select>
            <select
              required
              value={assignSchoolId}
              onChange={(e) => setAssignSchoolId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Pilih Sekolah</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer">
              Tugaskan Paket
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Daftar Paket Ujian ({visiblePackages.length})
              </h3>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={packageSearchQuery}
                onChange={(e) => setPackageSearchQuery(e.target.value)}
                placeholder="Cari nama atau deskripsi paket..."
                aria-label="Cari nama atau deskripsi paket ujian"
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPackageSubjectFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  packageSubjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Semua ({packages.length})
              </button>
              {SUBJECT_KEYS.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setPackageSubjectFilter(sk)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    packageSubjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {SUBJECT_META[sk].shortLabel} ({packages.filter((p) => normalizeSubjectKey(p.subject) === sk).length})
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-[28rem] overflow-y-auto pr-0.5">
              {visiblePackages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6 bg-white/60 rounded-xl border border-slate-200">
                  Tidak ada paket ujian yang sesuai filter.
                </p>
              ) : (
                visiblePackages.map((p) => {
                  const sm = SUBJECT_META[normalizeSubjectKey(p.subject)];
                  const statusMeta = STATUS_BADGE_MAP[p.status] || STATUS_BADGE_MAP.aktif;
                  return (
                    <div
                      key={p.id}
                      data-testid={`admin-pkg-card-${p.id}`}
                      className="text-xs border border-slate-200 rounded-xl p-3 space-y-1.5 bg-white/85"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.badgeClass}`}>
                              {sm.label}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${statusMeta.badgeClass}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900">
                            {p.title} ({p.questionCount} soal · {p.durationMinutes} mnt)
                          </p>
                          {p.description && (
                            <p className="text-[11px] text-slate-600 line-clamp-2">{p.description}</p>
                          )}
                        </div>
                        <span className={`font-semibold whitespace-nowrap ${p.accessMode === 'token' ? 'text-amber-700' : 'text-emerald-700'}`}>
                          {p.accessMode === 'token' ? 'Token' : `Gratis${p.maxAttempts ? ` (${p.maxAttempts}x)` : ''}`}
                        </span>
                      </div>

                      <p className="text-slate-500">
                        Cakupan: {p.isGlobal ? 'Global (Semua Sekolah)' : p.assignments.length > 0 ? p.assignments.map((a) => a.schoolName).join(', ') : 'Belum ditugaskan'}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await apiRequest(`/api/admin/exam-packages/${p.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ accessMode: p.accessMode === 'token' ? 'gratis' : 'token' }),
                                });
                                onToast('success', `Akses paket "${p.title}" diperbarui.`);
                                await onRefresh();
                              } catch (err) {
                                onToast('error', (err as Error).message);
                              }
                            }}
                            className="text-blue-700 font-semibold hover:underline cursor-pointer"
                          >
                            Ubah ke {p.accessMode === 'token' ? 'Gratis' : 'Butuh Token'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await apiRequest(`/api/admin/exam-packages/${p.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ isGlobal: !p.isGlobal }),
                                });
                                onToast('success', `Cakupan paket "${p.title}" diperbarui.`);
                                await onRefresh();
                              } catch (err) {
                                onToast('error', (err as Error).message);
                              }
                            }}
                            className="text-violet-700 font-semibold hover:underline cursor-pointer"
                          >
                            {p.isGlobal ? 'Jadikan Per Sekolah' : 'Jadikan Global'}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Edit paket ${p.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 font-semibold hover:bg-sky-100 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestDeletePackage(p)}
                            aria-label={`Hapus paket ${p.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* EDIT EXAM PACKAGE MODAL */}
      {editingPkg && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-pkg-modal-title"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Edit Paket Ujian</p>
                <h3 id="edit-pkg-modal-title" className="font-display text-lg font-bold text-slate-900">
                  {editingPkg.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPkg(null)}
                aria-label="Tutup modal edit paket ujian"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label htmlFor="edit-pkg-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Paket Ujian
                </label>
                <input
                  id="edit-pkg-title"
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mata Pelajaran
                </label>
                <select
                  id="edit-pkg-subject"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value as SubjectKey)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {SUBJECT_KEYS.map((sk) => (
                    <option key={sk} value={sk}>{SUBJECT_META[sk].label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="edit-pkg-duration" className="block text-xs font-semibold text-slate-700 mb-1">
                  Durasi Pengerjaan (menit)
                </label>
                <input
                  id="edit-pkg-duration"
                  type="number"
                  required
                  min={1}
                  max={600}
                  value={editDuration}
                  onChange={(e) => setEditDuration(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-category" className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori
                </label>
                <input
                  id="edit-pkg-category"
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  placeholder="Simulasi TKA"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-status" className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Paket Ujian
                </label>
                <select
                  id="edit-pkg-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ExamPackageStatus)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="aktif">Aktif (Dirilis)</option>
                  <option value="draft">Draf</option>
                  <option value="selesai">Selesai</option>
                  <option value="arsip">Arsip</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="edit-pkg-description" className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Paket Ujian
                </label>
                <textarea
                  id="edit-pkg-description"
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Deskripsi singkat tentang materi atau cakupan soal..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="edit-pkg-instructions" className="block text-xs font-semibold text-slate-700 mb-1">
                  Petunjuk / Instruksi Pengerjaan Ujian
                </label>
                <textarea
                  id="edit-pkg-instructions"
                  rows={3}
                  value={editInstructions}
                  onChange={(e) => setEditInstructions(e.target.value)}
                  placeholder="Petunjuk pengerjaan yang ditampilkan kepada peserta didik sebelum ujian dimulai..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-sky-50/70 border border-sky-200 rounded-2xl p-3">
              <div>
                <label htmlFor="edit-pkg-access-mode" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mode Akses Paket
                </label>
                <select
                  id="edit-pkg-access-mode"
                  value={editAccessMode}
                  onChange={(e) => setEditAccessMode(e.target.value as 'token' | 'gratis')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                >
                  <option value="token">Memerlukan Token</option>
                  <option value="gratis">Gratis</option>
                </select>
              </div>
              <div>
                <label htmlFor="edit-pkg-max-attempts" className="block text-xs font-semibold text-slate-700 mb-1">
                  Batas Pengerjaan
                </label>
                <input
                  id="edit-pkg-max-attempts"
                  type="number"
                  min={1}
                  value={editMaxAttempts}
                  onChange={(e) => setEditMaxAttempts(e.target.value)}
                  placeholder="Kosong = Tak terbatas"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={editIsGlobal} onChange={(e) => setEditIsGlobal(e.target.checked)} />
                  <span>Tampilkan Global</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={editRandomQ} onChange={(e) => setEditRandomQ(e.target.checked)} /> Acak Urutan Soal
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={editRandomOpt} onChange={(e) => setEditRandomOpt(e.target.checked)} /> Acak Pilihan
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={editAllowReview} onChange={(e) => setEditAllowReview(e.target.checked)} /> Izinkan Review Pembahasan
              </label>
            </div>

            {Array.isArray(editingPkg.questionIds) && (
              <div className="rounded-2xl border border-slate-200 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Soal dalam Paket ({editSelectedQIds.length} soal dipilih)
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditQuestionsExpanded((v) => !v)}
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    {editQuestionsExpanded ? 'Sembunyikan Daftar Soal' : 'Ubah Daftar Soal'}
                  </button>
                </div>

                {editQuestionsExpanded && (
                  <>
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editShowAllSubjectQs}
                        onChange={(e) => setEditShowAllSubjectQs(e.target.checked)}
                      />
                      <span>Tampilkan soal dari semua mapel</span>
                    </label>
                    <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                      {questions
                        .filter((q) => editShowAllSubjectQs || normalizeSubjectKey(q.subject) === editSubject)
                        .map((q) => {
                          const sm = q.subject ? SUBJECT_META[normalizeSubjectKey(q.subject)] : null;
                          return (
                            <label key={q.id} className="flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editSelectedQIds.includes(q.id)}
                                onChange={() => {
                                  setEditSelectedQIds((prev) =>
                                    prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                                  );
                                }}
                              />
                              {sm && (
                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ${sm.badgeClass}`}>
                                  {sm.shortLabel}
                                </span>
                              )}
                              <span className="font-semibold text-blue-700 shrink-0">{q.questionType.toUpperCase()}</span>
                              <span className="truncate text-slate-800">{q.promptText}</span>
                            </label>
                          );
                        })}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPkg(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold text-sm hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
