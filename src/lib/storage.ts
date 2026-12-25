import { ApiError } from './apiError';
import { PRIVATE_STORAGE_BUCKET, requireSupabaseBrowserClient } from './supabase';
import { normalizeStoredFileRef } from '../utils/questionBank';
import {
  buildPrivateStoragePath,
  formatFriendlyUploadError,
  resolveUploadContentType,
  validateUploadFile,
} from './storagePath';

const DEFAULT_SIGNED_URL_TTL_SECONDS = 3600;
const DISPLAY_URL_KEYS = new Set(['publicUrl', 'imageUrl', 'avatarUrl', 'illustrationUrl']);

interface CachedSignedUrl {
  url: string;
  expiresAtMs: number;
}

const signedUrlCache = new Map<string, CachedSignedUrl>();

function generateClientUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the underlying private bucket storage path when `raw` refers to a private
 * Supabase Storage object (or legacy `/api/files/view/...` ref), or `null` if `raw`
 * is a static app asset (`/assets/...`, `/src/assets/...`) or external URL.
 */
export function extractPrivateStoragePath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('./assets/') ||
    trimmed.startsWith('./src/assets/') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return null;
  }

  const normalized = normalizeStoredFileRef(trimmed);
  if (!normalized) return null;

  if (/^https?:\/\//i.test(normalized) || normalized.startsWith('/')) {
    return null;
  }

  return normalized;
}

export async function createSignedDisplayUrl(
  storagePath: string,
  ttlSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS
): Promise<string> {
  const cleanPath = extractPrivateStoragePath(storagePath) || storagePath.trim();
  const cached = signedUrlCache.get(cleanPath);
  const now = Date.now();
  if (cached && cached.expiresAtMs - 60_000 > now) {
    return cached.url;
  }

  const supabase = requireSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(PRIVATE_STORAGE_BUCKET)
    .createSignedUrl(cleanPath, ttlSeconds);

  if (error || !data?.signedUrl) {
    throw new ApiError('Gagal membuat tautan tampilan berkas sementara.', 500, 'SIGNED_URL_FAILED');
  }

  signedUrlCache.set(cleanPath, {
    url: data.signedUrl,
    expiresAtMs: now + ttlSeconds * 1000,
  });

  return data.signedUrl;
}

export interface UploadedFileResult {
  id: string | null;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  storagePath: string;
  publicUrl: string;
}

export async function uploadPrivateFile(params: {
  file: File;
  chapterId?: string | null;
  materialId?: string | null;
  folder?: string;
}): Promise<UploadedFileResult> {
  const { file, chapterId = null, materialId = null, folder } = params;
  validateUploadFile({
    fileName: file.name,
    sizeBytes: file.size,
    folder,
  });

  const supabase = requireSupabaseBrowserClient();
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user?.id;
  if (!uid) {
    throw new ApiError('Sesi Anda telah berakhir. Silakan masuk kembali.', 401, 'UNAUTHORIZED');
  }

  const storagePath = buildPrivateStoragePath({
    uid,
    fileName: file.name,
    uuid: generateClientUuid(),
    folder,
    chapterId,
  });
  const contentType = resolveUploadContentType(file.name, file.type);

  const { error: uploadError } = await supabase.storage
    .from(PRIVATE_STORAGE_BUCKET)
    .upload(storagePath, file, {
      upsert: false,
      contentType,
      cacheControl: '3600',
    });

  if (uploadError) {
    throw formatFriendlyUploadError(uploadError, { folder, chapterId });
  }

  let fileRecordId: string | null = null;
  if (chapterId) {
    const { data: registered, error: rpcError } = await supabase.rpc('ps_register_upload', {
      p_payload: {
        chapterId,
        materialId: materialId || null,
        fileName: file.name,
        fileType: contentType,
        fileSizeBytes: file.size,
        storagePath,
      },
    });

    if (rpcError) {
      // Best-effort cleanup so orphaned objects are not left in the bucket
      await supabase.storage.from(PRIVATE_STORAGE_BUCKET).remove([storagePath]).catch(() => undefined);
      throw formatFriendlyUploadError(rpcError, { folder, chapterId });
    }

    if (registered && typeof registered === 'object' && 'id' in registered) {
      const idVal = (registered as { id?: unknown }).id;
      fileRecordId = typeof idVal === 'string' ? idVal : null;
    }
  }

  const signedUrl = await createSignedDisplayUrl(storagePath);

  return {
    id: fileRecordId,
    fileName: file.name,
    fileType: contentType,
    fileSizeBytes: file.size,
    storagePath,
    publicUrl: signedUrl,
  };
}

/**
 * Resolves private storage paths in known display URL properties (`publicUrl`,
 * `imageUrl`, `avatarUrl`, `illustrationUrl`) into temporary signed URLs for rendering,
 * while NEVER modifying `storagePath`.
 */
export async function hydrateDisplayUrlsInPayload<T>(payload: T): Promise<T> {
  const uniquePaths = new Set<string>();
  collectPrivateStoragePaths(payload, uniquePaths);
  if (uniquePaths.size === 0) {
    return payload;
  }

  const resolvedMap = new Map<string, string>();
  await Promise.all(
    Array.from(uniquePaths).map(async (storagePath) => {
      try {
        const signed = await createSignedDisplayUrl(storagePath);
        resolvedMap.set(storagePath, signed);
      } catch {
        // Leave original value untouched if user is not authorized or object is missing
      }
    })
  );

  if (resolvedMap.size === 0) {
    return payload;
  }

  return replaceDisplayUrls(payload, resolvedMap) as T;
}

function collectPrivateStoragePaths(node: unknown, target: Set<string>): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectPrivateStoragePaths(item, target);
    return;
  }
  if (typeof node !== 'object') return;
  const rec = node as Record<string, unknown>;
  for (const [key, value] of Object.entries(rec)) {
    if (DISPLAY_URL_KEYS.has(key) && typeof value === 'string') {
      const storagePath = extractPrivateStoragePath(value);
      if (storagePath) target.add(storagePath);
    } else if (value && typeof value === 'object') {
      collectPrivateStoragePaths(value, target);
    }
  }
}

function replaceDisplayUrls(node: unknown, resolvedMap: Map<string, string>): unknown {
  if (!node) return node;
  if (Array.isArray(node)) {
    return node.map((item) => replaceDisplayUrls(item, resolvedMap));
  }
  if (typeof node !== 'object') return node;
  const rec = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rec)) {
    if (DISPLAY_URL_KEYS.has(key) && typeof value === 'string') {
      const storagePath = extractPrivateStoragePath(value);
      out[key] = storagePath && resolvedMap.has(storagePath) ? resolvedMap.get(storagePath) : value;
    } else if (value && typeof value === 'object') {
      out[key] = replaceDisplayUrls(value, resolvedMap);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export function clearSignedUrlCache(): void {
  signedUrlCache.clear();
}
