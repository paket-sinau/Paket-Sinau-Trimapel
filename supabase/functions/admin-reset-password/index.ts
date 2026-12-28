import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { success: false, message: 'Metode permintaan tidak diizinkan.' },
      405
    );
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      {
        success: false,
        message: 'Konfigurasi server reset kata sandi belum lengkap.',
      },
      500
    );
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return jsonResponse(
      {
        success: false,
        message: 'Sesi login tidak ditemukan. Silakan masuk kembali.',
      },
      401
    );
  }
  const callerJwt = authHeader.slice(7).trim();
  if (!callerJwt) {
    return jsonResponse(
      {
        success: false,
        message: 'Token sesi tidak valid. Silakan masuk kembali.',
      },
      401
    );
  }

  let body: { targetUserId?: unknown; newPassword?: unknown };
  try {
    body = (await req.json()) as { targetUserId?: unknown; newPassword?: unknown };
  } catch {
    return jsonResponse(
      { success: false, message: 'Format permintaan tidak valid.' },
      400
    );
  }

  const targetUserId = typeof body.targetUserId === 'string' ? body.targetUserId.trim() : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!targetUserId || !isValidUuid(targetUserId)) {
    return jsonResponse(
      { success: false, message: 'ID akun pengguna yang dipilih tidak valid.' },
      400
    );
  }

  if (newPassword.length < 6) {
    return jsonResponse(
      { success: false, message: 'Kata sandi baru minimal 6 karakter.' },
      400
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  // 1. Verify caller identity from JWT
  const { data: callerAuthData, error: callerAuthError } = await adminClient.auth.getUser(callerJwt);
  const callerUser = callerAuthData?.user;
  if (callerAuthError || !callerUser) {
    return jsonResponse(
      {
        success: false,
        message: 'Sesi login Anda tidak valid atau telah berakhir. Silakan masuk kembali.',
      },
      401
    );
  }

  // 2. Load caller profile, roles, and school memberships
  const [callerProfileRes, callerRolesRes, callerSchoolsRes] = await Promise.all([
    adminClient.from('profiles').select('id, is_active').eq('id', callerUser.id).maybeSingle(),
    adminClient.from('user_roles').select('role').eq('user_id', callerUser.id),
    adminClient.from('school_memberships').select('school_id').eq('user_id', callerUser.id),
  ]);

  if (callerProfileRes.error || callerRolesRes.error || callerSchoolsRes.error) {
    return jsonResponse(
      { success: false, message: 'Gagal memverifikasi hak akses Anda.' },
      500
    );
  }

  if (!callerProfileRes.data || callerProfileRes.data.is_active === false) {
    return jsonResponse(
      { success: false, message: 'Akun Anda tidak aktif atau tidak memiliki akses.' },
      403
    );
  }

  const callerRoles = new Set((callerRolesRes.data ?? []).map((r) => String(r.role)));
  const isAdminMaster = callerRoles.has('admin_master');
  const isTeacher = callerRoles.has('guru');

  if (!isAdminMaster && !isTeacher) {
    return jsonResponse(
      {
        success: false,
        message: 'Anda tidak memiliki izin untuk mereset kata sandi akun lain.',
      },
      403
    );
  }

  // 3. Load target profile, roles, and school memberships
  const [targetProfileRes, targetRolesRes, targetSchoolsRes] = await Promise.all([
    adminClient
      .from('profiles')
      .select('id, full_name, username')
      .eq('id', targetUserId)
      .maybeSingle(),
    adminClient.from('user_roles').select('role').eq('user_id', targetUserId),
    adminClient.from('school_memberships').select('school_id').eq('user_id', targetUserId),
  ]);

  if (targetProfileRes.error || targetRolesRes.error || targetSchoolsRes.error) {
    return jsonResponse(
      { success: false, message: 'Gagal membaca data akun tujuan.' },
      500
    );
  }

  const targetProfile = targetProfileRes.data;
  if (!targetProfile) {
    return jsonResponse(
      { success: false, message: 'Akun pengguna yang dituju tidak ditemukan.' },
      404
    );
  }

  const targetRoles = new Set((targetRolesRes.data ?? []).map((r) => String(r.role)));
  const targetIsAdminMaster = targetRoles.has('admin_master');
  const targetIsTeacher = targetRoles.has('guru');
  const targetIsStudent = targetRoles.has('peserta_didik');

  if (isAdminMaster) {
    if (targetIsAdminMaster || (!targetIsTeacher && !targetIsStudent)) {
      return jsonResponse(
        {
          success: false,
          message: 'Admin Master hanya dapat mereset kata sandi akun guru dan peserta didik.',
        },
        403
      );
    }
  } else if (isTeacher) {
    if (!targetIsStudent || targetIsTeacher || targetIsAdminMaster) {
      return jsonResponse(
        {
          success: false,
          message: 'Guru hanya diperbolehkan mereset kata sandi akun peserta didik.',
        },
        403
      );
    }

    const callerSchoolIds = new Set(
      (callerSchoolsRes.data ?? []).map((m) => String(m.school_id))
    );
    const targetSchoolIds = (targetSchoolsRes.data ?? []).map((m) => String(m.school_id));
    const sharesSchool = targetSchoolIds.some((schoolId) => callerSchoolIds.has(schoolId));

    if (callerSchoolIds.size === 0 || !sharesSchool) {
      return jsonResponse(
        {
          success: false,
          message:
            'Akses ditolak. Anda hanya dapat mereset kata sandi peserta didik di sekolah Anda sendiri.',
        },
        403
      );
    }
  }

  // 4. Reset target password via Auth Admin API (never log or return newPassword)
  const { error: updateError } = await adminClient.auth.admin.updateUserById(targetUserId, {
    password: newPassword,
  });

  if (updateError) {
    return jsonResponse(
      {
        success: false,
        message: 'Gagal memperbarui kata sandi pengguna pada layanan autentikasi.',
      },
      500
    );
  }

  const safeFullName = String(targetProfile.full_name ?? '');
  const safeUsername = String(targetProfile.username ?? '');

  return jsonResponse(
    {
      success: true,
      message: `Kata sandi untuk ${safeFullName} (@${safeUsername}) berhasil diperbarui.`,
      user: {
        fullName: safeFullName,
        username: safeUsername,
      },
    },
    200
  );
});
