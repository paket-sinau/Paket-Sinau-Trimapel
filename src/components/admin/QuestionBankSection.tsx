import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { normalizeStoredFileRef } from '../../utils/questionBank';
import {
  SUBJECT_KEYS,
  SUBJECT_META,
  normalizeSubjectKey,
  type Chapter,
  type Question,
  type QuestionType,
  type SubjectKey,
} from '../../types/domain';

interface EditableOptionState {
  optionKey: string;
  optionText: string;
  imageStoragePath: string | null;
  imagePreviewUrl: string | null;
  isCorrect: boolean;
}

interface EditableCategoryItemState {
  itemText: string;
  imageStoragePath: string | null;
  imagePreviewUrl: string | null;
  correctCategory: string;
}

const DEFAULT_OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

function buildInitialOptions(): EditableOptionState[] {
  return [
    { optionKey: 'A', optionText: '', imageStoragePath: null, imagePreviewUrl: null, isCorrect: true },
    { optionKey: 'B', optionText: '', imageStoragePath: null, imagePreviewUrl: null, isCorrect: false },
    { optionKey: 'C', optionText: '', imageStoragePath: null, imagePreviewUrl: null, isCorrect: false },
    { optionKey: 'D', optionText: '', imageStoragePath: null, imagePreviewUrl: null, isCorrect: false },
  ];
}

export function QuestionBankSection({
  chapters,
  questions,
  onRefresh,
  onToast,
  onConfirmDelete,
}: {
  chapters: Chapter[];
  questions: Question[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', msg: string) => void;
  onConfirmDelete: (cfg: { title: string; message: string; onConfirm: () => Promise<void> } | null) => void;
}) {
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  // Filters
  const [questionSubjectFilter, setQuestionSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [questionChapterFilter, setQuestionChapterFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Question Form State
  const [qChapterId, setQChapterId] = useState(chapters[0]?.id || '');
  const [qSubchapter, setQSubchapter] = useState('');
  const [qType, setQType] = useState<QuestionType>('pg');
  const [qDifficulty, setQDifficulty] = useState<'mudah' | 'sedang' | 'sulit'>('sedang');
  const [qScoringRule, setQScoringRule] = useState<'exact' | 'partial'>('exact');
  const [qPrompt, setQPrompt] = useState('');
  const [qPassage, setQPassage] = useState('');
  const [qExplanation, setQExplanation] = useState('');
  const [qIsPractice, setQIsPractice] = useState(true);
  const [qImageStoragePath, setQImageStoragePath] = useState<string | null>(null);
  const [qImagePreviewUrl, setQImagePreviewUrl] = useState<string | null>(null);
  const [qSupportingTable, setQSupportingTable] = useState<{ headers: string[]; rows: string[][] } | null>(null);

  const [qOptions, setQOptions] = useState<EditableOptionState[]>(buildInitialOptions);
  const [qCategoryLabels, setQCategoryLabels] = useState('Fakta, Opini');
  const [qCategoryItems, setQCategoryItems] = useState<EditableCategoryItemState[]>([
    { itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: 'Fakta' },
    { itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: 'Opini' },
  ]);

  useEffect(() => {
    if (!qChapterId && !editingQuestionId && chapters.length > 0) {
      setQChapterId(chapters[0].id);
    }
  }, [chapters, qChapterId, editingQuestionId]);

  const resetForm = (keepChapter = true) => {
    setEditingQuestionId(null);
    if (!keepChapter) setQChapterId(chapters[0]?.id || '');
    setQSubchapter('');
    setQType('pg');
    setQDifficulty('sedang');
    setQScoringRule('exact');
    setQPrompt('');
    setQPassage('');
    setQExplanation('');
    setQIsPractice(true);
    setQImageStoragePath(null);
    setQImagePreviewUrl(null);
    setQSupportingTable(null);
    setQOptions(buildInitialOptions());
    setQCategoryLabels('Fakta, Opini');
    setQCategoryItems([
      { itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: 'Fakta' },
      { itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: 'Opini' },
    ]);
  };

  const startEditingQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setQChapterId(q.chapterId || '');
    setQSubchapter(q.subchapter || '');
    setQType(q.questionType);
    setQDifficulty(q.difficulty);
    setQScoringRule(q.scoringRule);
    setQPrompt(q.promptText);
    setQPassage(q.readingPassage || '');
    setQExplanation(q.explanation || '');
    setQIsPractice(q.isPracticeQuestion);
    setQImageStoragePath(normalizeStoredFileRef(q.imageUrl));
    setQImagePreviewUrl(q.imageUrl || null);
    setQSupportingTable(q.supportingTable ?? null);

    if (q.questionType === 'pg' || q.questionType === 'mcma') {
      const mapped: EditableOptionState[] = q.options.map((o, idx) => ({
        optionKey: o.optionKey || DEFAULT_OPTION_KEYS[idx] || String.fromCharCode(65 + idx),
        optionText: o.optionText || '',
        imageStoragePath: normalizeStoredFileRef(o.imageUrl),
        imagePreviewUrl: o.imageUrl || null,
        isCorrect: Boolean(o.isCorrect),
      }));
      while (mapped.length < 4) {
        const nextKey =
          DEFAULT_OPTION_KEYS.find((k) => !mapped.some((m) => m.optionKey === k)) ||
          String.fromCharCode(65 + mapped.length);
        mapped.push({
          optionKey: nextKey,
          optionText: '',
          imageStoragePath: null,
          imagePreviewUrl: null,
          isCorrect: false,
        });
      }
      setQOptions(mapped);
    } else {
      const labels = q.categoryItems[0]?.availableCategories ?? ['Fakta', 'Opini'];
      setQCategoryLabels(labels.join(', '));
      setQCategoryItems(
        q.categoryItems.length > 0
          ? q.categoryItems.map((ci) => ({
              itemText: ci.itemText,
              imageStoragePath: normalizeStoredFileRef(ci.imageUrl),
              imagePreviewUrl: ci.imageUrl || null,
              correctCategory: ci.correctCategory || labels[0] || '',
            }))
          : [{ itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: labels[0] || '' }]
      );
    }

    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuestionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingTarget('question');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'questions');
    try {
      const res = await apiRequest<{ storagePath: string; publicUrl: string | null }>('/api/files/upload', {
        method: 'POST',
        body: fd,
      });
      setQImageStoragePath(normalizeStoredFileRef(res.storagePath));
      setQImagePreviewUrl(res.publicUrl || res.storagePath);
      onToast('success', 'Gambar pendukung soal siap dilampirkan.');
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleOptionImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const optionKey = qOptions[idx]?.optionKey ?? String(idx);
    setUploadingTarget(`option-${optionKey}`);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'questions');
    try {
      const res = await apiRequest<{ storagePath: string; publicUrl: string | null }>('/api/files/upload', {
        method: 'POST',
        body: fd,
      });
      setQOptions((prev) =>
        prev.map((opt, i) =>
          i === idx
            ? {
                ...opt,
                imageStoragePath: normalizeStoredFileRef(res.storagePath),
                imagePreviewUrl: res.publicUrl || res.storagePath,
              }
            : opt
        )
      );
      onToast('success', `Gambar untuk pilihan ${optionKey} berhasil dilampirkan.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleCategoryImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingTarget(`category-${idx}`);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'questions');
    try {
      const res = await apiRequest<{ storagePath: string; publicUrl: string | null }>('/api/files/upload', {
        method: 'POST',
        body: fd,
      });
      setQCategoryItems((prev) =>
        prev.map((item, i) =>
          i === idx
            ? {
                ...item,
                imageStoragePath: normalizeStoredFileRef(res.storagePath),
                imagePreviewUrl: res.publicUrl || res.storagePath,
              }
            : item
        )
      );
      onToast('success', `Gambar untuk pernyataan ${idx + 1} berhasil dilampirkan.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleAddOptionRow = () => {
    const nextKey =
      DEFAULT_OPTION_KEYS.find((k) => !qOptions.some((o) => o.optionKey === k)) ||
      String.fromCharCode(65 + qOptions.length);
    setQOptions((prev) => [
      ...prev,
      { optionKey: nextKey, optionText: '', imageStoragePath: null, imagePreviewUrl: null, isCorrect: false },
    ]);
  };

  const handleRemoveOptionRow = (idx: number) => {
    if (qOptions.length <= 2) return;
    setQOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const cats = qCategoryLabels
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      chapterId: qChapterId || null,
      subchapter: qSubchapter || null,
      questionType: qType,
      difficulty: qDifficulty,
      scoringRule: qScoringRule,
      promptText: qPrompt,
      readingPassage: qPassage || null,
      imageUrl: qImageStoragePath,
      supportingTable: editingQuestionId ? qSupportingTable : undefined,
      explanation: qExplanation || null,
      isPracticeQuestion: qIsPractice,
      options:
        qType === 'pg' || qType === 'mcma'
          ? qOptions
              .filter((o) => o.optionText.trim() || o.imageStoragePath)
              .map((o) => ({
                optionKey: o.optionKey,
                optionText: o.optionText,
                imageUrl: o.imageStoragePath,
                isCorrect: o.isCorrect,
              }))
          : undefined,
      categoryItems:
        qType === 'kategorisasi'
          ? qCategoryItems
              .filter((i) => i.itemText.trim() || i.imageStoragePath)
              .map((i) => ({
                itemText: i.itemText,
                imageUrl: i.imageStoragePath,
                correctCategory: i.correctCategory,
                availableCategories: cats,
              }))
          : undefined,
    };

    setSubmitting(true);
    try {
      if (editingQuestionId) {
        await apiRequest(`/api/admin/questions/${editingQuestionId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        onToast('success', 'Perubahan soal berhasil disimpan.');
      } else {
        await apiRequest('/api/admin/questions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onToast('success', 'Soal berhasil ditambahkan ke Bank Soal.');
      }
      resetForm(true);
      await onRefresh();
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchSubject = questionSubjectFilter === 'all' || normalizeSubjectKey(q.subject) === questionSubjectFilter;
    const matchChapter = !questionChapterFilter || q.chapterId === questionChapterFilter;
    const needle = searchQuery.trim().toLowerCase();
    const matchSearch =
      !needle ||
      q.promptText.toLowerCase().includes(needle) ||
      (q.subchapter ?? '').toLowerCase().includes(needle) ||
      (q.explanation ?? '').toLowerCase().includes(needle) ||
      q.options.some((o) => o.optionText.toLowerCase().includes(needle));
    return matchSubject && matchChapter && matchSearch;
  });

  return (
    <div className="space-y-6">
      <form
        ref={formRef}
        onSubmit={handleSaveQuestion}
        data-testid="question-bank-form"
        className={`glass-surface rounded-3xl p-6 space-y-4 border-2 transition-colors ${
          editingQuestionId ? 'border-amber-300 bg-amber-50/30' : 'border-transparent'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingQuestionId ? 'Edit Soal Bank Soal' : 'Tambah Soal ke Bank Soal Terpusat'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingQuestionId
                ? 'Perbaiki teks pertanyaan, kunci jawaban, pembahasan, atau gambar pada pilihan jawaban lalu klik Simpan Perubahan.'
                : 'Setiap pilihan jawaban PG/MCMA dapat berisi teks, gambar, atau kombinasi teks dan gambar.'}
            </p>
          </div>
          {editingQuestionId && (
            <button
              type="button"
              onClick={() => resetForm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal Edit</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="qb-chapter" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Bab Terkait
            </label>
            <select
              id="qb-chapter"
              value={qChapterId}
              onChange={(e) => setQChapterId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Umum / Tanpa Bab</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  [{SUBJECT_META[normalizeSubjectKey(c.subject)].shortLabel}] Bab {c.orderIndex}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="qb-type" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Tipe Soal
            </label>
            <select
              id="qb-type"
              value={qType}
              onChange={(e) => setQType(e.target.value as QuestionType)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="pg">Pilihan Ganda (PG)</option>
              <option value="mcma">MCMA (Multi-Jawaban)</option>
              <option value="kategorisasi">Kategorisasi</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-difficulty" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Tingkat Kesulitan
            </label>
            <select
              id="qb-difficulty"
              value={qDifficulty}
              onChange={(e) => setQDifficulty(e.target.value as 'mudah' | 'sedang' | 'sulit')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="mudah">Mudah</option>
              <option value="sedang">Sedang</option>
              <option value="sulit">Sulit</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-scoring" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Aturan Penilaian
            </label>
            <select
              id="qb-scoring"
              value={qScoringRule}
              onChange={(e) => setQScoringRule(e.target.value as 'exact' | 'partial')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="exact">Penilaian: Harus Tepat Semua</option>
              <option value="partial">Penilaian: Parsial Proporsional</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <input
            type="text"
            aria-label="Subbab atau Kompetensi"
            value={qSubchapter}
            onChange={(e) => setQSubchapter(e.target.value)}
            placeholder="Subbab / Kompetensi (opsional)"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={qIsPractice}
                onChange={(e) => setQIsPractice(e.target.checked)}
              />
              <span>Tampilkan juga di Latihan Bab</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 cursor-pointer hover:underline">
              <ImagePlus className="w-4 h-4" />
              <span>
                {uploadingTarget === 'question'
                  ? 'Mengunggah...'
                  : qImageStoragePath
                    ? 'Ganti Gambar Soal'
                    : '+ Unggah Gambar Soal'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleQuestionImageUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {qImagePreviewUrl && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={resolveAssetUrl(qImagePreviewUrl)}
                alt="Pratinjau gambar pendukung soal"
                referrerPolicy="no-referrer"
                className="h-16 w-24 rounded-lg border border-slate-200 bg-white object-contain p-1"
              />
              <span className="text-xs font-semibold text-slate-700">Gambar pendukung soal terlampir</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setQImageStoragePath(null);
                setQImagePreviewUrl(null);
              }}
              className="px-2.5 py-1 rounded-lg border border-rose-200 bg-white text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              Hapus Gambar Soal
            </button>
          </div>
        )}

        <textarea
          rows={3}
          aria-label="Teks Bacaan atau Stimulus"
          value={qPassage}
          onChange={(e) => setQPassage(e.target.value)}
          placeholder="Teks Bacaan / Stimulus (opsional)"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <textarea
          rows={2}
          required
          aria-label="Pertanyaan soal"
          value={qPrompt}
          onChange={(e) => setQPrompt(e.target.value)}
          placeholder="Pertanyaan soal..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        />

        {(qType === 'pg' || qType === 'mcma') && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">
                Pilihan Jawaban ({qType === 'pg' ? 'Pilih tepat 1 benar' : 'Centang semua jawaban benar'} — bisa teks, gambar, atau keduanya)
              </p>
              {qOptions.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddOptionRow}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Pilihan</span>
                </button>
              )}
            </div>

            {qOptions.map((opt, idx) => (
              <div
                key={opt.optionKey}
                className="rounded-2xl border border-slate-200 bg-white/80 p-3 space-y-2"
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <span className="w-7 text-xs font-bold text-slate-700 shrink-0">{opt.optionKey}.</span>
                  <input
                    type="text"
                    aria-label={`Teks pilihan ${opt.optionKey}`}
                    value={opt.optionText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQOptions((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, optionText: val } : item))
                      );
                    }}
                    placeholder={`Teks pilihan ${opt.optionKey} (opsional jika memakai gambar)`}
                    className="flex-1 min-w-[180px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />

                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer shrink-0">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>
                      {uploadingTarget === `option-${opt.optionKey}`
                        ? 'Mengunggah...'
                        : opt.imagePreviewUrl
                          ? 'Ganti Gambar'
                          : 'Sisipkan Gambar'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      aria-label={`Unggah gambar pilihan ${opt.optionKey}`}
                      onChange={(e) => void handleOptionImageUpload(idx, e)}
                      className="sr-only"
                    />
                  </label>

                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer px-2">
                    <input
                      type={qType === 'pg' ? 'radio' : 'checkbox'}
                      name="qb-pg-correct"
                      aria-label={`Kunci jawaban benar pilihan ${opt.optionKey}`}
                      checked={opt.isCorrect}
                      onChange={() => {
                        if (qType === 'pg') {
                          setQOptions((prev) => prev.map((o, i) => ({ ...o, isCorrect: i === idx })));
                        } else {
                          setQOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, isCorrect: !o.isCorrect } : o))
                          );
                        }
                      }}
                    />
                    <span>Benar</span>
                  </label>

                  {qOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOptionRow(idx)}
                      aria-label={`Hapus pilihan ${opt.optionKey}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {opt.imagePreviewUrl && (
                  <div className="pl-9 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={resolveAssetUrl(opt.imagePreviewUrl)}
                        alt={`Pratinjau gambar pilihan ${opt.optionKey}`}
                        referrerPolicy="no-referrer"
                        className="h-16 w-24 rounded-lg border border-slate-200 bg-white object-contain p-1"
                      />
                      <span className="text-[11px] font-medium text-emerald-700">
                        Gambar pilihan {opt.optionKey} terlampir
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus gambar pilihan ${opt.optionKey}`}
                      onClick={() => {
                        setQOptions((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, imageStoragePath: null, imagePreviewUrl: null }
                              : item
                          )
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-white text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Hapus Gambar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {qType === 'kategorisasi' && (
          <div className="space-y-3">
            <div>
              <label htmlFor="qb-cat-labels" className="block text-xs font-semibold text-slate-700 mb-1">
                Pilihan Kategori (pisahkan koma)
              </label>
              <input
                id="qb-cat-labels"
                type="text"
                value={qCategoryLabels}
                onChange={(e) => setQCategoryLabels(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            {qCategoryItems.map((ci, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white/80 p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={ci.itemText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQCategoryItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, itemText: val } : item))
                      );
                    }}
                    placeholder={`Pernyataan ${idx + 1}`}
                    className="sm:col-span-6 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={ci.correctCategory}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQCategoryItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, correctCategory: val } : item))
                      );
                    }}
                    placeholder="Kategori benar"
                    className="sm:col-span-3 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <label className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>
                      {uploadingTarget === `category-${idx}`
                        ? 'Mengunggah...'
                        : ci.imagePreviewUrl
                          ? 'Ganti Gambar'
                          : 'Sisipkan Gambar'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      aria-label={`Unggah gambar pernyataan ${idx + 1}`}
                      onChange={(e) => void handleCategoryImageUpload(idx, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
                {ci.imagePreviewUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={resolveAssetUrl(ci.imagePreviewUrl)}
                        alt={`Pratinjau gambar pernyataan ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 rounded-lg border border-slate-200 bg-white object-contain p-1"
                      />
                      <span className="text-[11px] font-medium text-emerald-700">
                        Gambar pernyataan {idx + 1} terlampir
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQCategoryItems((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, imageStoragePath: null, imagePreviewUrl: null }
                              : item
                          )
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-white text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Hapus Gambar
                    </button>
                  </div>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setQCategoryItems([
                  ...qCategoryItems,
                  { itemText: '', imageStoragePath: null, imagePreviewUrl: null, correctCategory: '' },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Baris Pernyataan</span>
            </button>
          </div>
        )}

        <textarea
          rows={2}
          aria-label="Pembahasan jawaban"
          value={qExplanation}
          onChange={(e) => setQExplanation(e.target.value)}
          placeholder="Pembahasan jawaban..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Menyimpan...' : editingQuestionId ? 'Simpan Perubahan' : 'Simpan Soal'}
          </button>
          {editingQuestionId && (
            <button
              type="button"
              onClick={() => resetForm(true)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="glass-surface rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuestionSubjectFilter('all');
                setQuestionChapterFilter('');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                questionSubjectFilter === 'all' ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Semua Mapel ({questions.length})
            </button>
            {SUBJECT_KEYS.map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => {
                  setQuestionSubjectFilter(sk);
                  setQuestionChapterFilter('');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  questionSubjectFilter === sk ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {SUBJECT_META[sk].label} ({questions.filter((q) => normalizeSubjectKey(q.subject) === sk).length})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Cari soal di Bank Soal"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari teks soal..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              aria-label="Filter Bab"
              value={questionChapterFilter}
              onChange={(e) => setQuestionChapterFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            >
              <option value="">Semua Bab</option>
              {chapters
                .filter((c) => questionSubjectFilter === 'all' || normalizeSubjectKey(c.subject) === questionSubjectFilter)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    [{SUBJECT_META[normalizeSubjectKey(c.subject)].shortLabel}] Bab {c.orderIndex}: {c.title}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="glass-surface rounded-3xl divide-y divide-slate-100" data-testid="question-bank-list">
        {filteredQuestions.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">Belum ada soal untuk filter ini.</p>
        ) : (
          filteredQuestions.map((q) => {
            const sm = q.subject ? SUBJECT_META[normalizeSubjectKey(q.subject)] : null;
            const hasOptionImages = q.options.some((o) => Boolean(o.imageUrl));
            const isBeingEdited = editingQuestionId === q.id;
            return (
              <div
                key={q.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4 transition-colors ${
                  isBeingEdited ? 'bg-amber-50/70' : ''
                }`}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {sm && (
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-bold ${sm.badgeClass}`}>
                        {sm.shortLabel}
                      </span>
                    )}
                    <p className="text-xs font-semibold text-blue-700">
                      {q.questionType.toUpperCase()} · {q.difficulty} {q.chapterTitle ? `· ${q.chapterTitle}` : ''}
                      {q.isPracticeQuestion ? ' · Latihan Bab' : ''}
                    </p>
                    {q.imageUrl && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-[10px] font-semibold text-sky-700">
                        Gambar Soal
                      </span>
                    )}
                    {hasOptionImages && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-violet-50 border border-violet-200 text-[10px] font-semibold text-violet-700">
                        Pilihan Bergambar
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-900">{q.promptText}</p>

                  {q.imageUrl && (
                    <img
                      src={resolveAssetUrl(q.imageUrl)}
                      alt="Ilustrasi soal"
                      referrerPolicy="no-referrer"
                      className="max-h-24 rounded-lg border border-slate-200 bg-white object-contain p-1"
                    />
                  )}

                  {(q.questionType === 'pg' || q.questionType === 'mcma') && q.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {q.options.map((opt) => (
                        <div
                          key={opt.id}
                          className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
                            opt.isCorrect
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          <span className="font-bold">{opt.optionKey}.</span>
                          {opt.optionText && <span className="max-w-xs truncate">{opt.optionText}</span>}
                          {opt.imageUrl && (
                            <img
                              src={resolveAssetUrl(opt.imageUrl)}
                              alt={`Gambar pilihan ${opt.optionKey}`}
                              referrerPolicy="no-referrer"
                              className="h-9 w-12 rounded border border-slate-200 bg-white object-contain"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditingQuestion(q)}
                    aria-label={`Edit soal: ${q.promptText.slice(0, 45)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirmDelete({
                        title: 'Hapus Soal dari Bank Soal?',
                        message: `Soal "${q.promptText.slice(0, 80)}" akan dinonaktifkan dari Bank Soal.`,
                        onConfirm: async () => {
                          try {
                            await apiRequest(`/api/admin/questions/${q.id}`, { method: 'DELETE' });
                            if (editingQuestionId === q.id) resetForm(true);
                            onConfirmDelete(null);
                            onToast('success', 'Soal berhasil dihapus.');
                            await onRefresh();
                          } catch (err) {
                            onConfirmDelete(null);
                            onToast('error', (err as Error).message);
                          }
                        },
                      })
                    }
                    className="text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg cursor-pointer"
                    aria-label={`Hapus soal: ${q.promptText.slice(0, 45)}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
