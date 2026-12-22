import type { QuestionType } from '../types/domain';

export interface QuestionOptionInput {
  optionKey: string;
  optionText?: string | null;
  imageUrl?: string | null;
  isCorrect?: boolean;
}

export interface NormalizedQuestionOptionInput {
  optionKey: string;
  optionText: string;
  imageUrl: string | null;
  isCorrect: boolean;
}

export interface QuestionCategoryItemInput {
  itemText?: string | null;
  imageUrl?: string | null;
  correctCategory: string;
  availableCategories: string[];
}

export interface NormalizedQuestionCategoryItemInput {
  itemText: string;
  imageUrl: string | null;
  correctCategory: string;
  availableCategories: string[];
}

export interface QuestionPayloadInput {
  questionType: string;
  promptText?: string | null;
  options?: QuestionOptionInput[];
  categoryItems?: QuestionCategoryItemInput[];
}

/**
 * Normalizes a stored file reference so signed streaming URLs returned by the legacy
 * backend (`/api/files/view/<storagePath>?exp=...&sig=...`) or Supabase Storage
 * signed URLs (`/storage/v1/object/sign/paket-sinau-materi/<storagePath>?token=...`)
 * are safely unwrapped back to the underlying storagePath before persistence.
 */
export function normalizeStoredFileRef(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const psPrefix = 'ps-storage://paket-sinau-materi/';
  if (trimmed.startsWith(psPrefix)) {
    return trimmed.slice(psPrefix.length).split('?')[0]?.split('#')[0] || null;
  }
  if (trimmed.startsWith('ps-storage://')) {
    return trimmed.slice('ps-storage://'.length).split('?')[0]?.split('#')[0] || null;
  }

  const supabasePrefixes = [
    '/storage/v1/object/sign/paket-sinau-materi/',
    '/storage/v1/object/authenticated/paket-sinau-materi/',
    '/storage/v1/object/public/paket-sinau-materi/',
  ];
  for (const prefix of supabasePrefixes) {
    const idx = trimmed.indexOf(prefix);
    if (idx !== -1 && (trimmed.startsWith(prefix) || /^https?:\/\//i.test(trimmed))) {
      const afterPrefix = trimmed.slice(idx + prefix.length);
      const pathPart = afterPrefix.split('?')[0]?.split('#')[0] ?? '';
      if (pathPart) {
        try {
          return decodeURIComponent(pathPart);
        } catch {
          return pathPart;
        }
      }
    }
  }

  const signedPrefix = '/api/files/view/';
  const viewIdx = trimmed.indexOf(signedPrefix);
  if (viewIdx !== -1 && (trimmed.startsWith(signedPrefix) || /^https?:\/\//i.test(trimmed))) {
    const afterPrefix = trimmed.slice(viewIdx + signedPrefix.length);
    const filenamePart = afterPrefix.split('?')[0]?.split('#')[0] ?? '';
    if (filenamePart) {
      try {
        return decodeURIComponent(filenamePart);
      } catch {
        return filenamePart;
      }
    }
  }

  return trimmed;
}

export function isQuestionOptionPopulated(opt: QuestionOptionInput): boolean {
  const hasText = Boolean(opt.optionText && opt.optionText.trim().length > 0);
  const hasImage = Boolean(normalizeStoredFileRef(opt.imageUrl));
  return hasText || hasImage;
}

export function validateAndNormalizeQuestionInput(body: QuestionPayloadInput): {
  error: string | null;
  options: NormalizedQuestionOptionInput[];
  categoryItems: NormalizedQuestionCategoryItemInput[];
} {
  if (!body.promptText || !body.promptText.trim()) {
    return { error: 'Teks pertanyaan wajib diisi.', options: [], categoryItems: [] };
  }

  const qType = body.questionType as QuestionType;

  if (qType === 'pg' || qType === 'mcma') {
    const rawOptions = body.options ?? [];
    const populated: NormalizedQuestionOptionInput[] = [];
    for (const opt of rawOptions) {
      if (!isQuestionOptionPopulated(opt)) continue;
      const key = (opt.optionKey || '').trim().toUpperCase();
      if (!key) {
        return { error: 'Setiap pilihan jawaban wajib memiliki huruf kunci (mis. A, B, C, D).', options: [], categoryItems: [] };
      }
      populated.push({
        optionKey: key,
        optionText: (opt.optionText ?? '').trim(),
        imageUrl: normalizeStoredFileRef(opt.imageUrl),
        isCorrect: Boolean(opt.isCorrect),
      });
    }

    if (populated.length < 2) {
      return {
        error:
          qType === 'pg'
            ? 'Soal Pilihan Ganda minimal memiliki 2 pilihan jawaban (teks atau gambar).'
            : 'Soal MCMA minimal memiliki 2 pilihan jawaban (teks atau gambar).',
        options: [],
        categoryItems: [],
      };
    }

    const keysSeen = new Set<string>();
    for (const opt of populated) {
      if (keysSeen.has(opt.optionKey)) {
        return { error: `Huruf pilihan jawaban "${opt.optionKey}" tidak boleh ganda.`, options: [], categoryItems: [] };
      }
      keysSeen.add(opt.optionKey);
    }

    const correctCount = populated.filter((o) => o.isCorrect).length;
    if (qType === 'pg' && correctCount !== 1) {
      return {
        error: 'Soal Pilihan Ganda harus memiliki tepat 1 kunci jawaban benar pada pilihan yang terisi.',
        options: [],
        categoryItems: [],
      };
    }
    if (qType === 'mcma' && correctCount < 1) {
      return {
        error: 'Soal MCMA minimal memiliki 1 kunci jawaban benar pada pilihan yang terisi.',
        options: [],
        categoryItems: [],
      };
    }

    return { error: null, options: populated, categoryItems: [] };
  }

  if (qType === 'kategorisasi') {
    const items: NormalizedQuestionCategoryItemInput[] = (body.categoryItems ?? []).map((item) => ({
      itemText: (item.itemText ?? '').trim(),
      imageUrl: normalizeStoredFileRef(item.imageUrl),
      correctCategory: (item.correctCategory ?? '').trim(),
      availableCategories: Array.isArray(item.availableCategories)
        ? item.availableCategories.map((c) => c.trim()).filter(Boolean)
        : [],
    }));
    if (items.length < 1) {
      return { error: 'Soal Kategorisasi minimal memiliki 1 pernyataan/item.', options: [], categoryItems: [] };
    }
    for (const item of items) {
      if ((!item.itemText && !item.imageUrl) || !item.correctCategory || item.availableCategories.length < 2) {
        return {
          error: 'Setiap item kategorisasi harus memiliki teks atau gambar, kategori benar, dan minimal 2 pilihan kategori.',
          options: [],
          categoryItems: [],
        };
      }
    }
    return { error: null, options: [], categoryItems: items };
  }

  return { error: 'Jenis soal tidak valid.', options: [], categoryItems: [] };
}

export function formatOptionReviewLabel(opt: {
  optionKey: string;
  optionText?: string | null;
  imageUrl?: string | null;
}): string {
  const text = (opt.optionText ?? '').trim();
  if (text && opt.imageUrl) {
    return `${opt.optionKey}. ${text} (bergambar)`;
  }
  if (text) {
    return `${opt.optionKey}. ${text}`;
  }
  if (opt.imageUrl) {
    return `${opt.optionKey}. [Gambar Pilihan ${opt.optionKey}]`;
  }
  return `${opt.optionKey}.`;
}
