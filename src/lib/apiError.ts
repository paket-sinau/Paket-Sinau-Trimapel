export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const PS_ERROR_RE = /PS(\d{3})\|(?:([A-Z0-9_]+)\|)?([\s\S]+)$/;

/**
 * Parses Supabase RPC error strings shaped as:
 * - `PS<status>|<pesan>`
 * - `PS<status>|<CODE>|<pesan>`
 * and falls back to friendly Indonesian messages for common Auth/network errors.
 */
export function parseRpcError(err: unknown, fallback = 'Terjadi kesalahan pada server.'): ApiError {
  if (err instanceof ApiError) {
    return err;
  }

  const rawMessage = extractRawMessage(err);
  const matched = PS_ERROR_RE.exec(rawMessage);
  if (matched) {
    const status = Number.parseInt(matched[1], 10) || 400;
    const code = matched[2] || undefined;
    const cleanMessage = matched[3].trim() || fallback;
    return new ApiError(cleanMessage, status, code);
  }

  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return new ApiError('Username atau kata sandi salah.', 401, 'INVALID_CREDENTIALS');
  }
  if (lower.includes('email not confirmed')) {
    return new ApiError('Akun belum dikonfirmasi. Hubungi Admin Master.', 401, 'EMAIL_NOT_CONFIRMED');
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return new ApiError('Username sudah digunakan oleh pengguna lain.', 409, 'USER_EXISTS');
  }
  if (lower.includes('password should be at least')) {
    return new ApiError('Kata sandi minimal 6 karakter.', 400, 'WEAK_PASSWORD');
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return new ApiError('Terlalu banyak percobaan. Silakan tunggu sebentar lalu coba lagi.', 429, 'RATE_LIMITED');
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return new ApiError('Gagal terhubung ke server Supabase. Periksa koneksi internet Anda.', 503, 'NETWORK_ERROR');
  }

  return new ApiError(rawMessage || fallback, 500);
}

function extractRawMessage(err: unknown): string {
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

export const AUTH_EMAIL_DOMAIN = 'paketsinau.local';

/**
 * Converts a username (or full auth email) into Supabase Auth login identity
 * `<username>@paketsinau.local`.
 */
export function toSupabaseAuthEmail(identifier: string): string {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return '';
  if (clean.includes('@')) return clean;
  return `${clean}@${AUTH_EMAIL_DOMAIN}`;
}

export interface ParsedApiTarget {
  method: string;
  rpcPath: string;
  query: Record<string, string>;
}

/**
 * Strips the legacy `/api` prefix and splits query parameters for `public.ps_api`.
 */
export function parseApiTarget(rawPath: string, method = 'GET'): ParsedApiTarget {
  const normalizedMethod = method.toUpperCase();
  const [pathOnly, queryString = ''] = rawPath.split('?');
  const stripped = pathOnly.startsWith('/api/')
    ? pathOnly.slice(4)
    : pathOnly === '/api'
      ? '/'
      : pathOnly.startsWith('/')
        ? pathOnly
        : `/${pathOnly}`;

  const query: Record<string, string> = {};
  if (queryString) {
    const params = new URLSearchParams(queryString);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  return {
    method: normalizedMethod,
    rpcPath: stripped,
    query,
  };
}
