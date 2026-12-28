import type { AuthUser } from '../types/domain';
import { parseStudentCsv } from '../utils/scoring';
import { normalizeStoredFileRef } from '../utils/questionBank';
import { validateUsername } from '../utils/username';
import { ApiError, parseApiTarget, parseRpcError, toSupabaseAuthEmail } from './apiError';
import { clearSignedUrlCache, hydrateDisplayUrlsInPayload, uploadPrivateFile } from './storage';
import {
  createEphemeralSupabaseClient,
  getSupabaseBrowserClient,
  requireSupabaseBrowserClient,
} from './supabase';

export { ApiError } from './apiError';

// In-memory reference kept for compatibility with callers that pass/clear a token
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
  if (!token) {
    clearSignedUrlCache();
  }
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export async function signOutSession(): Promise<void> {
  memoryToken = null;
  clearSignedUrlCache();
  const client = getSupabaseBrowserClient();
  if (client) {
    await client.auth.signOut().catch(() => undefined);
  }
}

export async function restoreSessionUser(): Promise<AuthUser | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;

  const { data } = await client.auth.getSession();
  const session = data.session;
  if (!session) {
    memoryToken = null;
    return null;
  }

  memoryToken = session.access_token;
  try {
    const me = await callPsApi<{ user?: AuthUser } | AuthUser>('GET', '/auth/me', {}, {});
    const user = extractAuthUser(me);
    if (!user) {
      await signOutSession();
      return null;
    }
    return user;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      await signOutSession();
    }
    return null;
  }
}

function extractAuthUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as { user?: AuthUser; id?: unknown };
  if (rec.user && typeof rec.user === 'object') return rec.user;
  if (typeof rec.id === 'string') return raw as AuthUser;
  return null;
}

function parseJsonBody(body: BodyInit | null | undefined): Record<string, unknown> {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return {};
}

async function callPsApi<T>(
  method: string,
  rpcPath: string,
  query: Record<string, string>,
  body: Record<string, unknown>
): Promise<T> {
  const supabase = requireSupabaseBrowserClient();
  const { data, error } = await supabase.rpc('ps_api', {
    p_method: method,
    p_path: rpcPath,
    p_query: query ?? {},
    p_body: body ?? {},
  });

  if (error) {
    throw parseRpcError(error);
  }

  return hydrateDisplayUrlsInPayload(data as T);
}

async function fetchAuthenticatedUser(): Promise<AuthUser> {
  const raw = await callPsApi<{ user?: AuthUser } | AuthUser>('GET', '/auth/me', {}, {});
  const user = extractAuthUser(raw);
  if (!user) {
    throw new ApiError('Profil pengguna tidak ditemukan di sistem.', 404, 'PROFILE_NOT_FOUND');
  }
  return user;
}

async function handleLogin(body: Record<string, unknown>) {
  const identifier = String(body.identifier ?? '');
  const password = String(body.password ?? '');
  const authEmail = toSupabaseAuthEmail(identifier);
  if (!authEmail || !password) {
    throw new ApiError('Username dan kata sandi wajib diisi.', 400);
  }

  const supabase = requireSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error || !data.session) {
    throw parseRpcError(error, 'Username atau kata sandi salah.');
  }

  memoryToken = data.session.access_token;
  try {
    const user = await fetchAuthenticatedUser();
    return { token: data.session.access_token, user };
  } catch (err) {
    await signOutSession();
    throw err;
  }
}

async function handleRegisterStudent(body: Record<string, unknown>) {
  const fullName = String(body.fullName ?? '').trim();
  const username = String(body.username ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const email = typeof body.email === 'string' && body.email.trim() ? body.email.trim() : null;
  const nisn = typeof body.nisn === 'string' && body.nisn.trim() ? body.nisn.trim() : null;
  const rawSchoolId = typeof body.schoolId === 'string' && body.schoolId.trim() ? body.schoolId.trim() : null;
  const newSchoolName =
    typeof body.newSchoolName === 'string' && body.newSchoolName.trim() ? body.newSchoolName.trim() : null;
  const schoolId = rawSchoolId || '__new__';
  const classId = typeof body.classId === 'string' && body.classId.trim() ? body.classId.trim() : null;
  const className = typeof body.className === 'string' && body.className.trim() ? body.className.trim() : null;

  if (!fullName || !username || !password) {
    throw new ApiError('Nama lengkap, username, dan kata sandi wajib diisi.', 400);
  }
  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    throw new ApiError(usernameCheck.error || 'Username tidak valid.', 400, 'INVALID_USERNAME');
  }
  const strictUsername = usernameCheck.username;
  const strictAuthEmail = toSupabaseAuthEmail(strictUsername);
  if (!strictAuthEmail.endsWith('@paketsinau.local')) {
    throw new ApiError('Format identitas login tidak valid.', 400, 'INVALID_USERNAME');
  }
  if (password.length < 6) {
    throw new ApiError('Kata sandi minimal 6 karakter.', 400);
  }

  const supabase = requireSupabaseBrowserClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: strictAuthEmail,
    password,
  });

  if (signUpError) {
    throw parseRpcError(signUpError, 'Gagal mendaftarkan akun siswa.');
  }
  if (!signUpData.session) {
    throw new ApiError(
      'Sesi tidak langsung aktif setelah pendaftaran. Pastikan Confirm Email di Supabase Auth dimatikan.',
      400
    );
  }

  memoryToken = signUpData.session.access_token;

  const { error: rpcError } = await supabase.rpc('ps_register_student', {
    p_payload: {
      fullName,
      username: strictUsername,
      email,
      nisn,
      schoolId,
      newSchoolName: schoolId === '__new__' ? newSchoolName : null,
      classId: schoolId === '__new__' ? null : classId,
      className: schoolId === '__new__' || !classId ? className : null,
    },
  });

  if (rpcError) {
    await signOutSession();
    throw parseRpcError(rpcError, 'Gagal menyimpan profil siswa.');
  }

  const user = await fetchAuthenticatedUser();
  return { token: signUpData.session.access_token, user };
}

async function handleBootstrapAdmin(body: Record<string, unknown>) {
  const fullName = String(body.fullName ?? '').trim();
  const username = String(body.username ?? '').trim().toLowerCase();
  const email = typeof body.email === 'string' && body.email.trim() ? body.email.trim() : null;
  const password = String(body.password ?? '');

  if (!fullName || !username || password.length < 6) {
    throw new ApiError('Lengkapi nama, username, dan password minimal 6 karakter.', 400);
  }
  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    throw new ApiError(usernameCheck.error || 'Username tidak valid.', 400, 'INVALID_USERNAME');
  }
  const strictUsername = usernameCheck.username;

  const supabase = requireSupabaseBrowserClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: toSupabaseAuthEmail(strictUsername),
    password,
  });

  if (signUpError) {
    throw parseRpcError(signUpError, 'Gagal membuat akun autentikasi Admin Master.');
  }
  if (!signUpData.session) {
    throw new ApiError(
      'Sesi tidak langsung aktif setelah setup Admin. Pastikan Confirm Email di Supabase Auth dimatikan.',
      400
    );
  }

  memoryToken = signUpData.session.access_token;

  const { error: rpcError } = await supabase.rpc('ps_bootstrap_admin', {
    p_payload: {
      fullName,
      username: strictUsername,
      email,
    },
  });

  if (rpcError) {
    await signOutSession();
    throw parseRpcError(rpcError, 'Gagal mengaktifkan akun Admin Master.');
  }

  const user = await fetchAuthenticatedUser();
  return { token: signUpData.session.access_token, user };
}

async function handleCreateManagedUser(params: {
  role: 'guru' | 'peserta_didik';
  fullName: string;
  username: string;
  password: string;
  email?: string | null;
  schoolId?: string | null;
  classId?: string | null;
  className?: string | null;
  nisn?: string | null;
  enforceServerSchool: boolean;
}) {
  const fullName = params.fullName.trim();
  const username = params.username.trim().toLowerCase();
  const password = params.password;

  if (!fullName || !username || !password || password.length < 6) {
    throw new ApiError('Nama lengkap, username, dan password (min. 6 karakter) wajib diisi.', 400);
  }
  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    throw new ApiError(usernameCheck.error || 'Username tidak valid.', 400, 'INVALID_USERNAME');
  }
  const strictUsername = usernameCheck.username;
  if (!params.enforceServerSchool && !params.schoolId) {
    throw new ApiError('Sekolah wajib dipilih.', 400);
  }

  const secondary = createEphemeralSupabaseClient();
  const primary = requireSupabaseBrowserClient();

  let newUserId: string | null = null;
  try {
    const { data: created, error: signUpError } = await secondary.auth.signUp({
      email: toSupabaseAuthEmail(strictUsername),
      password,
    });
    if (signUpError) {
      throw parseRpcError(signUpError, 'Gagal membuat akun autentikasi pengguna.');
    }
    newUserId = created.user?.id ?? null;
    if (!newUserId) {
      throw new ApiError('ID pengguna baru tidak dikembalikan oleh Supabase Auth.', 500);
    }
  } finally {
    await secondary.auth.signOut().catch(() => undefined);
  }

  const { data, error: rpcError } = await primary.rpc('ps_create_managed_user', {
    p_payload: {
      userId: newUserId,
      role: params.role,
      fullName,
      username: strictUsername,
      email: params.email?.trim() || null,
      // When called by a teacher, pass null so server forces caller's own school_id
      schoolId: params.enforceServerSchool ? null : (params.schoolId ?? null),
      classId: params.classId?.trim() || null,
      className: params.className?.trim() || null,
      nisn: params.nisn?.trim() || null,
    },
  });

  if (rpcError) {
    throw parseRpcError(rpcError, 'Gagal menyimpan profil pengguna baru.');
  }

  return data;
}

async function handleTeacherImportStudents(body: Record<string, unknown>) {
  const csvText = String(body.csvText ?? '');
  if (!csvText.trim()) {
    throw new ApiError('Data CSV wajib diisi.', 400);
  }

  const parsed = parseStudentCsv(csvText);
  if (parsed.rows.length === 0) {
    throw new ApiError(parsed.errors.join(' ') || 'Tidak ada baris peserta valid.', 400);
  }

  let importedCount = 0;
  const errors: string[] = [...parsed.errors];

  for (const row of parsed.rows) {
    try {
      await handleCreateManagedUser({
        role: 'peserta_didik',
        fullName: row.fullName,
        username: row.username,
        password: row.password,
        email: null,
        schoolId: null,
        classId: null,
        className: row.className || null,
        nisn: row.nisn || null,
        enforceServerSchool: true,
      });
      importedCount += 1;
    } catch (err) {
      errors.push(`${row.username}: ${(err as Error).message}`);
    }
  }

  return { importedCount, errors };
}

async function handleChangeOwnPassword(body: Record<string, unknown>) {
  const currentPassword = String(body.currentPassword ?? '');
  const newPassword = String(body.newPassword ?? '');
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new ApiError('Password lama dan password baru (min. 6 karakter) wajib diisi.', 400);
  }

  const supabase = requireSupabaseBrowserClient();
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  const authEmail = userData.user?.email;
  if (userErr || !authEmail) {
    throw new ApiError('Sesi tidak valid. Silakan masuk kembali.', 401, 'UNAUTHORIZED');
  }

  // Re-verify current password via ephemeral client so the active session is untouched on error
  const verifier = createEphemeralSupabaseClient();
  try {
    const { error: verifyErr } = await verifier.auth.signInWithPassword({
      email: authEmail,
      password: currentPassword,
    });
    if (verifyErr) {
      throw new ApiError('Kata sandi saat ini tidak sesuai.', 400, 'INVALID_CURRENT_PASSWORD');
    }
  } finally {
    await verifier.auth.signOut().catch(() => undefined);
  }

  const { error: updateErr } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (updateErr) {
    throw parseRpcError(updateErr, 'Gagal memperbarui kata sandi.');
  }

  return { success: true };
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  user?: {
    fullName: string;
    username: string;
  };
}

/**
 * Invokes the `admin-reset-password` Supabase Edge Function using the caller's
 * active session JWT. Never sends or requires a service role key in the browser.
 */
export async function resetManagedUserPassword(params: {
  targetUserId: string;
  newPassword: string;
}): Promise<ResetPasswordResponse> {
  const targetUserId = params.targetUserId.trim();
  const newPassword = params.newPassword;

  if (!targetUserId) {
    throw new ApiError('Akun pengguna belum dipilih.', 400);
  }
  if (!newPassword || newPassword.length < 6) {
    throw new ApiError('Kata sandi baru minimal 6 karakter.', 400);
  }

  const supabase = requireSupabaseBrowserClient();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session?.access_token) {
    throw new ApiError('Sesi login Anda telah berakhir. Silakan masuk kembali.', 401, 'UNAUTHORIZED');
  }

  const { data, error } = await supabase.functions.invoke<ResetPasswordResponse>(
    'admin-reset-password',
    {
      body: { targetUserId, newPassword },
    }
  );

  if (error) {
    let serverMessage: string | null = null;
    const status =
      (error as { context?: { status?: number } }).context?.status ?? 500;
    const ctx = (error as { context?: unknown }).context;
    if (ctx && typeof (ctx as Response).json === 'function') {
      try {
        const parsed = (await (ctx as Response).clone().json()) as {
          message?: unknown;
          error?: unknown;
        };
        if (typeof parsed.message === 'string' && parsed.message.trim()) {
          serverMessage = parsed.message.trim();
        } else if (typeof parsed.error === 'string' && parsed.error.trim()) {
          serverMessage = parsed.error.trim();
        }
      } catch {
        // Response body may not be JSON (e.g., function not deployed)
      }
    }

    if (serverMessage) {
      throw new ApiError(serverMessage, status, 'RESET_PASSWORD_REJECTED');
    }

    const rawMsg = (error.message || '').toLowerCase();
    if (
      status === 404 ||
      rawMsg.includes('failed to send a request') ||
      rawMsg.includes('not found') ||
      rawMsg.includes('networkerror') ||
      rawMsg.includes('failed to fetch')
    ) {
      throw new ApiError(
        'Fitur reset kata sandi belum aktif karena Edge Function admin-reset-password belum terpasang di server Supabase atau tidak dapat dihubungi.',
        503,
        'RESET_FUNCTION_UNAVAILABLE'
      );
    }

    throw new ApiError(
      'Reset kata sandi gagal diproses. Pastikan Edge Function admin-reset-password sudah terpasang dan coba lagi.',
      status,
      'RESET_PASSWORD_FAILED'
    );
  }

  if (!data || data.success !== true) {
    throw new ApiError(
      data?.message ||
        'Reset kata sandi belum berhasil diproses. Pastikan Edge Function admin-reset-password aktif.',
      500,
      'RESET_PASSWORD_FAILED'
    );
  }

  return data;
}

function sanitizeOutgoingStorageRefs(rpcPath: string, body: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...body };

  // Never send expiring signed URLs back to database for profile avatar
  if (rpcPath === '/auth/profile' && 'avatarUrl' in cleaned && typeof cleaned.avatarUrl === 'string') {
    cleaned.avatarUrl = normalizeStoredFileRef(cleaned.avatarUrl);
  }

  // Never send expiring signed URLs back to database for questions, options, or category items
  if (rpcPath === '/admin/questions' || /^\/admin\/questions\/[^/]+$/.test(rpcPath)) {
    if (typeof cleaned.imageUrl === 'string') {
      cleaned.imageUrl = normalizeStoredFileRef(cleaned.imageUrl);
    }
    if (Array.isArray(cleaned.options)) {
      cleaned.options = cleaned.options.map((opt) => {
        if (opt && typeof opt === 'object' && 'imageUrl' in opt && typeof (opt as { imageUrl?: unknown }).imageUrl === 'string') {
          return {
            ...(opt as Record<string, unknown>),
            imageUrl: normalizeStoredFileRef((opt as { imageUrl: string }).imageUrl),
          };
        }
        return opt;
      });
    }
    if (Array.isArray(cleaned.categoryItems)) {
      cleaned.categoryItems = cleaned.categoryItems.map((item) => {
        if (item && typeof item === 'object' && 'imageUrl' in item && typeof (item as { imageUrl?: unknown }).imageUrl === 'string') {
          return {
            ...(item as Record<string, unknown>),
            imageUrl: normalizeStoredFileRef((item as { imageUrl: string }).imageUrl),
          };
        }
        return item;
      });
    }
  }

  // Never forward resetPassword to ps_api (requires dedicated Edge Function later)
  if (
    /^\/admin\/(teachers|students)\/[^/]+$/.test(rpcPath) ||
    /^\/teacher\/students\/[^/]+$/.test(rpcPath)
  ) {
    delete cleaned.resetPassword;
  }

  return cleaned;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { method, rpcPath, query } = parseApiTarget(path, options.method || 'GET');

  // File upload uses private Supabase Storage bucket + optional ps_register_upload RPC
  if (method === 'POST' && rpcPath === '/files/upload') {
    if (!(options.body instanceof FormData)) {
      throw new ApiError('Format unggahan berkas tidak valid.', 400);
    }
    const file = options.body.get('file');
    if (!(file instanceof File)) {
      throw new ApiError('Berkas tidak ditemukan.', 400);
    }
    const rawChapterId = options.body.get('chapterId');
    const rawMaterialId = options.body.get('materialId');
    const rawFolder = options.body.get('folder');

    const result = await uploadPrivateFile({
      file,
      chapterId: typeof rawChapterId === 'string' && rawChapterId.trim() ? rawChapterId.trim() : null,
      materialId: typeof rawMaterialId === 'string' && rawMaterialId.trim() ? rawMaterialId.trim() : null,
      folder: typeof rawFolder === 'string' && rawFolder.trim() ? rawFolder.trim() : undefined,
    });
    return result as T;
  }

  const body = parseJsonBody(options.body);

  // Auth & managed user special flows
  if (method === 'POST' && rpcPath === '/auth/login') {
    return (await handleLogin(body)) as T;
  }
  if (method === 'POST' && rpcPath === '/auth/register-student') {
    return (await handleRegisterStudent(body)) as T;
  }
  if (method === 'POST' && rpcPath === '/auth/bootstrap-admin') {
    return (await handleBootstrapAdmin(body)) as T;
  }
  if (method === 'POST' && rpcPath === '/auth/change-password') {
    return (await handleChangeOwnPassword(body)) as T;
  }
  if (method === 'POST' && rpcPath === '/admin/teachers') {
    return (await handleCreateManagedUser({
      role: 'guru',
      fullName: String(body.fullName ?? ''),
      username: String(body.username ?? ''),
      password: String(body.password ?? ''),
      email: typeof body.email === 'string' ? body.email : null,
      schoolId: typeof body.schoolId === 'string' ? body.schoolId : null,
      classId: typeof body.classId === 'string' ? body.classId : null,
      className: null,
      nisn: null,
      enforceServerSchool: false,
    })) as T;
  }
  if (method === 'POST' && rpcPath === '/admin/students') {
    return (await handleCreateManagedUser({
      role: 'peserta_didik',
      fullName: String(body.fullName ?? ''),
      username: String(body.username ?? ''),
      password: String(body.password ?? ''),
      email: typeof body.email === 'string' ? body.email : null,
      schoolId: typeof body.schoolId === 'string' ? body.schoolId : null,
      classId: typeof body.classId === 'string' ? body.classId : null,
      className: null,
      nisn: typeof body.nisn === 'string' ? body.nisn : null,
      enforceServerSchool: false,
    })) as T;
  }
  if (method === 'POST' && rpcPath === '/teacher/students') {
    return (await handleCreateManagedUser({
      role: 'peserta_didik',
      fullName: String(body.fullName ?? ''),
      username: String(body.username ?? ''),
      password: String(body.password ?? ''),
      email: null,
      schoolId: null,
      classId: typeof body.classId === 'string' ? body.classId : null,
      className: null,
      nisn: typeof body.nisn === 'string' ? body.nisn : null,
      enforceServerSchool: true,
    })) as T;
  }
  if (method === 'POST' && rpcPath === '/teacher/students/import') {
    return (await handleTeacherImportStudents(body)) as T;
  }

  // All other routes delegate directly to public.ps_api
  const safeBody = sanitizeOutgoingStorageRefs(rpcPath, body);
  return callPsApi<T>(method, rpcPath, query, safeBody);
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  const escapeCell = (val: string | number | null | undefined) => {
    const str = val == null ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
