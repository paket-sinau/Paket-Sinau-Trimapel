import { ApiError, parseRpcError } from './apiError';

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

export const IMAGE_UPLOAD_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;

const EXTENSION_CONTENT_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const PS_ERROR_PREFIX_RE = /PS\d{3}\|/;

export function getFileExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx === -1) return '';
  return fileName.slice(dotIdx).toLowerCase();
}

function sanitizeSegment(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function sanitizeSubSegments(raw: string): string[] {
  const segments = raw
    .split('/')
    .map((seg) => sanitizeSegment(seg))
    .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');

  // Avoid duplicating leading `uploads/` because every object is already rooted at `uploads/<uid>/`.
  if (segments[0] === 'uploads') {
    segments.shift();
  }
  return segments;
}

function isImageOnlyFolder(folder?: string | null): boolean {
  if (!folder) return false;
  const segments = sanitizeSubSegments(folder);
  const first = segments[0];
  return first === 'avatars' || first === 'questions';
}

function getFriendlyFallback(context?: { folder?: string | null; chapterId?: string | null }): string {
  const segments = context?.folder ? sanitizeSubSegments(context.folder) : [];
  if (segments[0] === 'avatars') {
    return 'Foto gagal diunggah. Coba lagi, atau gunakan foto JPG/PNG/WEBP di bawah 15 MB.';
  }
  if (segments[0] === 'questions') {
    return 'Gambar gagal diunggah. Coba lagi, atau gunakan gambar JPG/PNG/WEBP di bawah 15 MB.';
  }
  return 'Berkas gagal diunggah. Coba lagi, atau gunakan format PDF, DOC, DOCX, TXT, PNG, JPG, atau WEBP di bawah 15 MB.';
}

/**
 * Validates file extension and size against the private bucket policy:
 * PDF, DOC, DOCX, TXT, PNG, JPG/JPEG, WEBP up to 15 MB (images only for avatars/questions).
 */
export function validateUploadFile(params: {
  fileName: string;
  sizeBytes: number;
  folder?: string | null;
}): string {
  const { fileName, sizeBytes, folder } = params;
  const ext = getFileExtension(fileName);

  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    throw new ApiError(
      'Format berkas tidak didukung. Gunakan PDF, DOC, DOCX, TXT, PNG, JPG/JPEG, atau WEBP.',
      400,
      'INVALID_FILE_TYPE'
    );
  }

  if (isImageOnlyFolder(folder) && !IMAGE_UPLOAD_EXTENSIONS.has(ext)) {
    const label = sanitizeSubSegments(folder || '')[0] === 'avatars' ? 'foto profil' : 'gambar';
    throw new ApiError(
      `Format ${label} tidak didukung. Gunakan PNG, JPG/JPEG, atau WEBP.`,
      400,
      'INVALID_FILE_TYPE'
    );
  }

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    throw new ApiError('Berkas kosong atau tidak terbaca. Silakan pilih berkas lain.', 400, 'EMPTY_FILE');
  }

  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new ApiError('Ukuran berkas melebihi batas maksimal 15 MB.', 413, 'FILE_TOO_LARGE');
  }

  return ext;
}

/**
 * Normalizes MIME type so browsers sending empty string or `image/jpg`
 * do not trigger bucket MIME rejections for allowed extensions.
 */
export function resolveUploadContentType(fileName: string, browserMimeType?: string): string {
  const ext = getFileExtension(fileName);
  const mapped = EXTENSION_CONTENT_TYPES[ext];
  if (mapped) return mapped;
  return browserMimeType?.trim() || 'application/octet-stream';
}

/**
 * Builds a storage object path strictly matching the Supabase Storage RLS policy:
 * `uploads/<auth.uid()>/...`
 *
 * Examples:
 * - avatar:   `uploads/<uid>/avatars/<uuid>.jpg`
 * - question: `uploads/<uid>/questions/<uuid>.png`
 * - material: `uploads/<uid>/materials/<chapterId>/<uuid>.pdf`
 */
export function buildPrivateStoragePath(params: {
  uid: string;
  fileName: string;
  uuid: string;
  folder?: string | null;
  chapterId?: string | null;
}): string {
  const rawUid = params.uid.trim();
  if (!rawUid || rawUid.includes('/') || rawUid.includes('\\') || rawUid === '.' || rawUid === '..') {
    throw new ApiError('Sesi Anda tidak valid. Silakan masuk kembali.', 401, 'UNAUTHORIZED');
  }

  const ext = getFileExtension(params.fileName);
  const safeUuid = sanitizeSegment(params.uuid) || String(Date.now());

  let subSegments: string[] = [];
  if (params.folder && params.folder.trim()) {
    subSegments = sanitizeSubSegments(params.folder);
  } else if (params.chapterId && params.chapterId.trim()) {
    const safeChapterId = sanitizeSegment(params.chapterId);
    if (safeChapterId && safeChapterId !== '.' && safeChapterId !== '..') {
      subSegments = ['materials', safeChapterId];
    }
  }

  const path =
    subSegments.length > 0
      ? `uploads/${rawUid}/${subSegments.join('/')}/${safeUuid}${ext}`
      : `uploads/${rawUid}/${safeUuid}${ext}`;

  if (!path.startsWith(`uploads/${rawUid}/`)) {
    throw new ApiError('Gagal menyiapkan lokasi penyimpanan berkas.', 500, 'INVALID_STORAGE_PATH');
  }

  return path;
}

/**
 * Converts Supabase Storage errors into friendly Indonesian messages without leaking
 * raw English policy or internal error text.
 */
export function formatFriendlyUploadError(
  err: unknown,
  context?: { folder?: string | null; chapterId?: string | null }
): ApiError {
  if (err instanceof ApiError) {
    return err;
  }

  const fallback = getFriendlyFallback(context);
  const rawMessage = extractRawErrorMessage(err);

  if (PS_ERROR_PREFIX_RE.test(rawMessage)) {
    return parseRpcError(err, fallback);
  }

  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('row-level security') ||
    lower.includes('violates') ||
    lower.includes('permission') ||
    lower.includes('forbidden') ||
    lower.includes('not allowed')
  ) {
    return new ApiError(fallback, 403, 'STORAGE_FORBIDDEN');
  }

  if (
    lower.includes('jwt') ||
    lower.includes('expired') ||
    lower.includes('not authenticated') ||
    lower.includes('invalid token') ||
    lower.includes('unauthorized')
  ) {
    return new ApiError('Sesi Anda telah berakhir. Silakan masuk kembali.', 401, 'UNAUTHORIZED');
  }

  if (
    lower.includes('exceeded') ||
    lower.includes('maximum allowed size') ||
    lower.includes('payload too large') ||
    lower.includes('too large') ||
    lower.includes('file size')
  ) {
    return new ApiError('Ukuran berkas melebihi batas maksimal 15 MB.', 413, 'FILE_TOO_LARGE');
  }

  if (
    lower.includes('mime') ||
    lower.includes('content type') ||
    lower.includes('file type') ||
    lower.includes('not supported') ||
    lower.includes('invalid extension')
  ) {
    const msg = isImageOnlyFolder(context?.folder)
      ? `Format ${sanitizeSubSegments(context?.folder || '')[0] === 'avatars' ? 'foto profil' : 'gambar'} tidak didukung. Gunakan PNG, JPG/JPEG, atau WEBP.`
      : 'Format berkas tidak didukung. Gunakan PDF, DOC, DOCX, TXT, PNG, JPG/JPEG, atau WEBP.';
    return new ApiError(msg, 400, 'INVALID_FILE_TYPE');
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('fetch failed') ||
    lower.includes('timeout')
  ) {
    return new ApiError(
      'Gagal terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.',
      503,
      'NETWORK_ERROR'
    );
  }

  return new ApiError(fallback, 500, 'UPLOAD_FAILED');
}

function extractRawErrorMessage(err: unknown): string {
  if (typeof err === 'string') return err.trim();
  if (err && typeof err === 'object') {
    const rec = err as { message?: unknown; error_description?: unknown; error?: unknown };
    if (typeof rec.message === 'string' && rec.message.trim()) return rec.message.trim();
    if (typeof rec.error_description === 'string' && rec.error_description.trim()) {
      return rec.error_description.trim();
    }
    if (typeof rec.error === 'string' && rec.error.trim()) return rec.error.trim();
  }
  return '';
}
