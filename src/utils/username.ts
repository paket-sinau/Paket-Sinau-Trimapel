export const USERNAME_RULE_HINT =
  '4–32 karakter (a–z, 0–9, ., _, -), diawali & diakhiri huruf/angka, tanpa spasi atau ".."';

const ALLOWED_CHARS_RE = /^[a-z0-9._-]+$/;
const STARTS_AND_ENDS_ALNUM_RE = /^[a-z0-9].*[a-z0-9]$/;

export interface UsernameValidationResult {
  valid: boolean;
  username: string;
  error?: string;
}

/**
 * Normalizes and validates a username across self-registration, Admin/Guru account
 * creation, and CSV import.
 *
 * Rules:
 * - Lowercase `a-z`, digits `0-9`, `.`, `_`, `-`
 * - Length 4–32 characters
 * - Must start and end with a letter or digit (rejects trailing `.`, `_`, `-`)
 * - No consecutive dots (`..`)
 * - No spaces or other characters
 */
export function validateUsername(raw: string): UsernameValidationResult {
  const username = String(raw ?? '').trim().toLowerCase();

  if (!username) {
    return { valid: false, username: '', error: 'Username wajib diisi.' };
  }

  if (/\s/.test(username)) {
    return {
      valid: false,
      username,
      error: 'Username tidak boleh mengandung spasi.',
    };
  }

  if (username.length < 4 || username.length > 32) {
    return {
      valid: false,
      username,
      error: 'Username harus terdiri dari 4–32 karakter.',
    };
  }

  if (!ALLOWED_CHARS_RE.test(username)) {
    return {
      valid: false,
      username,
      error: 'Username hanya boleh berisi huruf kecil a–z, angka 0–9, titik (.), garis bawah (_), dan tanda hubung (-).',
    };
  }

  if (username.includes('..')) {
    return {
      valid: false,
      username,
      error: 'Username tidak boleh mengandung dua titik berurutan (..).',
    };
  }

  if (!STARTS_AND_ENDS_ALNUM_RE.test(username)) {
    return {
      valid: false,
      username,
      error: 'Username harus diawali dan diakhiri huruf atau angka, tanpa spasi.',
    };
  }

  return { valid: true, username };
}
