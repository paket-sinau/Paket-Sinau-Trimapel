import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import type { AddressInfo } from 'node:net';

const tmpDbPath = path.join(os.tmpdir(), `paketsinau_support_banner_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;
delete process.env.ADMIN_MASTER_PASSWORD;

let baseUrl = '';
let server: ReturnType<ReturnType<typeof express>['listen']>;

async function api(route: string, options: RequestInit & { token?: string } = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const res = await fetch(`${baseUrl}${route}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test.before(async () => {
  const { initDatabase } = await import('./db');
  const { createApiRouter } = await import('./routes');
  initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api', createApiRouter());

  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(() => {
  server?.close();
  for (const suffix of ['', '-wal', '-shm']) {
    const p = `${tmpDbPath}${suffix}`;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
});

test('support appreciation banner defaults, RBAC enforcement, validation, and dynamic persistence', async () => {
  // Bootstrap admin
  const adminRes = await api('/api/auth/bootstrap-admin', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Admin Uji Banner',
      username: 'admin.banner',
      password: 'PasswordAdmin1',
    }),
  });
  assert.equal(adminRes.status, 201);
  const adminToken = String(adminRes.data.token);

  // Create school & teacher
  const schoolRes = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Uji Dukungan' }),
  });
  assert.equal(schoolRes.status, 201);
  const teacherRes = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Uji Banner',
      username: 'guru.banner',
      password: 'PasswordGuru1',
      schoolId: schoolRes.data.id,
    }),
  });
  assert.equal(teacherRes.status, 201);
  const teacherLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.banner', password: 'PasswordGuru1' }),
  });
  assert.equal(teacherLogin.status, 200);
  const teacherToken = String(teacherLogin.data.token);

  // Register student
  const studentRes = await api('/api/auth/register-student', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Siswa Uji Banner',
      username: 'siswa.banner',
      password: 'PasswordSiswa1',
      schoolId: schoolRes.data.id,
      className: '6A',
    }),
  });
  assert.equal(studentRes.status, 201);
  const studentToken = String(studentRes.data.token);

  // Unauthenticated denied
  const unauthRes = await api('/api/support-banner');
  assert.equal(unauthRes.status, 401);

  // Student & Teacher see exact defaults via /api/support-banner and /api/student/exams
  const stuBanner = await api('/api/support-banner', { token: studentToken });
  assert.equal(stuBanner.status, 200);
  assert.equal(stuBanner.data.supportBanner.title, 'Apresiasi Karya, Dukung Pendidikan!');
  assert.equal(stuBanner.data.supportBanner.buttonText, 'BERIKAN DUKUNGAN');
  assert.equal(stuBanner.data.supportBanner.isVisible, true);
  assert.equal(stuBanner.data.supportBanner.url, 'https://lynk.id/paketsinau');

  const stuExams = await api('/api/student/exams', { token: studentToken });
  assert.equal(stuExams.status, 200);
  assert.equal(stuExams.data.supportBanner.title, 'Apresiasi Karya, Dukung Pendidikan!');
  assert.equal(stuExams.data.supportBanner.buttonText, 'BERIKAN DUKUNGAN');

  const teachBanner = await api('/api/support-banner', { token: teacherToken });
  assert.equal(teachBanner.status, 200);
  assert.equal(teachBanner.data.supportBanner.url, 'https://lynk.id/paketsinau');

  // Student & Teacher CANNOT update settings (RBAC 403)
  const stuUpdate = await api('/api/admin/settings', {
    method: 'PUT',
    token: studentToken,
    body: JSON.stringify({ support_banner_url: 'https://evil.example' }),
  });
  assert.equal(stuUpdate.status, 403);

  const teachUpdate = await api('/api/admin/settings', {
    method: 'PUT',
    token: teacherToken,
    body: JSON.stringify({ support_banner_url: 'https://evil.example' }),
  });
  assert.equal(teachUpdate.status, 403);

  // Admin invalid URL rejected (400)
  const badUrl = await api('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: JSON.stringify({ support_banner_url: 'javascript:alert(1)' }),
  });
  assert.equal(badUrl.status, 400);

  // Admin updates all 5 support banner settings including hiding the banner
  const updRes = await api('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: JSON.stringify({
      support_banner_title: 'Terima Kasih Telah Mendukung!',
      support_banner_description: 'Dukungan sukarela Anda sangat berarti.',
      support_banner_button_text: 'DUKUNG SEKARANG',
      support_banner_url: 'https://lynk.id/paketsinau-baru',
      support_banner_visible: false,
    }),
  });
  assert.equal(updRes.status, 200);

  const afterStudent = await api('/api/student/exams', { token: studentToken });
  assert.equal(afterStudent.status, 200);
  assert.deepEqual(afterStudent.data.supportBanner, {
    title: 'Terima Kasih Telah Mendukung!',
    description: 'Dukungan sukarela Anda sangat berarti.',
    buttonText: 'DUKUNG SEKARANG',
    url: 'https://lynk.id/paketsinau-baru',
    isVisible: false,
  });

  const afterTeacher = await api('/api/support-banner', { token: teacherToken });
  assert.equal(afterTeacher.status, 200);
  assert.equal(afterTeacher.data.supportBanner.url, 'https://lynk.id/paketsinau-baru');
  assert.equal(afterTeacher.data.supportBanner.isVisible, false);

  // Component source check: zero hardcoded lynk.id URL, opens in new tab safely
  const compSrc = fs.readFileSync('src/components/shared/SupportAppreciationBanner.tsx', 'utf8');
  assert.doesNotMatch(compSrc, /https?:\/\/lynk\.id/i, 'SupportAppreciationBanner must not hardcode Lynk.id URL');
  assert.match(compSrc, /target="_blank"/);
  assert.match(compSrc, /rel="noopener noreferrer"/);
});
