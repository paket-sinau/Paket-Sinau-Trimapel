import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import type { AddressInfo } from 'node:net';

const tmpDbPath = path.join(os.tmpdir(), `si_indo_pkg_admin_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;
delete process.env.ADMIN_MASTER_PASSWORD;

let baseUrl = '';
let server: ReturnType<ReturnType<typeof express>['listen']>;
let initDatabaseFn: () => void;

test.before(async () => {
  const { initDatabase } = await import('./db');
  const { createApiRouter } = await import('./routes');
  initDatabaseFn = initDatabase;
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
  if (fs.existsSync(tmpDbPath)) fs.unlinkSync(tmpDbPath);
});

async function api(pathUrl: string, options: RequestInit & { token?: string } = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const res = await fetch(`${baseUrl}${pathUrl}`, { ...options, headers });
  const data = (await res.json()) as Record<string, unknown>;
  return { status: res.status, data };
}

test('Admin can edit and delete published exam packages, sync to students, and survive initDatabase()', async () => {
  // 1. Setup Admin, School, Teacher, Student
  const adminReg = await api('/api/auth/bootstrap-admin', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Admin Paket',
      username: 'adminpaket',
      password: 'PasswordKuat123',
    }),
  });
  assert.equal(adminReg.status, 201);
  const adminToken = String(adminReg.data.token);

  const schoolRes = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Uji Paket', npsn: '90909090', city: 'Sleman' }),
  });
  assert.equal(schoolRes.status, 201);
  const schoolId = String(schoolRes.data.id);

  const teacherRes = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Uji',
      username: 'guru.uji',
      password: 'PasswordGuru1',
      schoolId,
    }),
  });
  assert.equal(teacherRes.status, 201);

  const studentRes = await api('/api/admin/students', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Siswa Uji',
      username: 'siswa.uji',
      password: 'PasswordSiswa1',
      schoolId,
    }),
  });
  assert.equal(studentRes.status, 201);

  const teacherLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.uji', password: 'PasswordGuru1' }),
  });
  const teacherToken = String(teacherLogin.data.token);

  const studentLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'siswa.uji', password: 'PasswordSiswa1' }),
  });
  const studentToken = String(studentLogin.data.token);

  // 2. Create a chapter & question and a published (aktif) custom exam package
  const ch = await api('/api/admin/chapters', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'matematika',
      title: 'Bilangan Bulat',
      orderIndex: 1,
      masteryTopicKey: 'bilangan_bulat',
      isPublished: true,
    }),
  });
  assert.equal(ch.status, 201);

  const qRes = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'matematika',
      chapterId: String(ch.data.id),
      questionType: 'pg',
      promptText: 'Berapakah 7 + 8?',
      explanation: '7 + 8 = 15.',
      isPracticeQuestion: false,
      options: [
        { optionKey: 'A', optionText: '14', isCorrect: false },
        { optionKey: 'B', optionText: '15', isCorrect: true },
      ],
    }),
  });
  assert.equal(qRes.status, 201);
  const questionId = String(qRes.data.id);

  const pkgRes = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'matematika',
      title: 'Paket Dirilis Awal',
      description: 'Deskripsi awal paket dirilis',
      instructions: 'Petunjuk awal pengerjaan',
      durationMinutes: 45,
      status: 'aktif',
      accessMode: 'gratis',
      isGlobal: true,
      questionIds: [questionId],
    }),
  });
  assert.equal(pkgRes.status, 201);
  const customPkgId = String(pkgRes.data.id);

  // 3. RBAC: Guru & Student cannot PATCH or DELETE admin exam packages
  const guruPatch = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'PATCH',
    token: teacherToken,
    body: JSON.stringify({ title: 'Diubah Guru' }),
  });
  assert.equal(guruPatch.status, 403);

  const studentDelete = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'DELETE',
    token: studentToken,
  });
  assert.equal(studentDelete.status, 403);

  // 4. Validation: empty title or invalid duration rejected
  const badTitle = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(badTitle.status, 400);

  const badDuration = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ durationMinutes: 0 }),
  });
  assert.equal(badDuration.status, 400);

  // 5. Admin edits published package: title, description, instructions, duration
  const editRes = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      title: 'Paket Matematika Revisi Final',
      description: 'Deskripsi baru yang sudah diperbarui',
      instructions: 'Bacalah setiap soal cerita dan hitung dengan teliti sebelum memilih.',
      durationMinutes: 95,
    }),
  });
  assert.equal(editRes.status, 200);

  // Check Admin GET
  const adminPkgs = await api('/api/admin/exam-packages', { token: adminToken });
  assert.equal(adminPkgs.status, 200);
  const adminList = adminPkgs.data.packages as Array<Record<string, unknown>>;
  const updatedCustom = adminList.find((p) => p.id === customPkgId);
  assert.ok(updatedCustom);
  assert.equal(updatedCustom.title, 'Paket Matematika Revisi Final');
  assert.equal(updatedCustom.description, 'Deskripsi baru yang sudah diperbarui');
  assert.equal(updatedCustom.instructions, 'Bacalah setiap soal cerita dan hitung dengan teliti sebelum memilih.');
  assert.equal(updatedCustom.durationMinutes, 95);
  assert.deepEqual(updatedCustom.questionIds, [questionId]);

  // Check Student GET sync
  const studentExams1 = await api('/api/student/exams', { token: studentToken });
  assert.equal(studentExams1.status, 200);
  const studentList1 = studentExams1.data.exams as Array<Record<string, unknown>>;
  const studentVisibleCustom = studentList1.find((p) => p.id === customPkgId);
  assert.ok(studentVisibleCustom);
  assert.equal(studentVisibleCustom.title, 'Paket Matematika Revisi Final');
  assert.equal(studentVisibleCustom.description, 'Deskripsi baru yang sudah diperbarui');
  assert.equal(studentVisibleCustom.instructions, 'Bacalah setiap soal cerita dan hitung dengan teliti sebelum memilih.');
  assert.equal(studentVisibleCustom.durationMinutes, 95);

  // Admin clears description -> becomes null (not blocked by COALESCE)
  const clearDescRes = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ description: '' }),
  });
  assert.equal(clearDescRes.status, 200);
  const adminPkgsAfterClear = await api('/api/admin/exam-packages', { token: adminToken });
  const clearedPkg = (adminPkgsAfterClear.data.packages as Array<Record<string, unknown>>).find(
    (p) => p.id === customPkgId
  );
  assert.equal(clearedPkg?.description, null);

  // 6. Verify all seeded TKA packages across Bahasa Indonesia, Matematika, and IPAS default to 75 minutes,
  // then verify seeded edits & deletion survive initDatabase()
  const seededPackages = adminList.filter((p) => p.id !== customPkgId && p.status === 'aktif');
  assert.ok(seededPackages.length >= 17, 'Expected all seeded published TKA packages');
  for (const sp of seededPackages) {
    assert.equal(sp.durationMinutes, 75, `Seeded package "${String(sp.title)}" should have 75 minutes duration`);
  }
  const seededToEdit = seededPackages[0];
  const seededToDelete = seededPackages[1];
  const seededEditId = String(seededToEdit.id);
  const seededDeleteId = String(seededToDelete.id);

  const editSeededRes = await api(`/api/admin/exam-packages/${seededEditId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      title: 'Paket TKA Diedit Admin',
      description: 'Deskripsi paket TKA disesuaikan admin',
      instructions: 'Instruksi khusus dari admin sekolah.',
      durationMinutes: 110,
    }),
  });
  assert.equal(editSeededRes.status, 200);

  // Delete published custom package AND published seeded package
  const delCustomRes = await api(`/api/admin/exam-packages/${customPkgId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delCustomRes.status, 200);

  const delSeededRes = await api(`/api/admin/exam-packages/${seededDeleteId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delSeededRes.status, 200);

  // Deleting again returns 404
  const delAgainRes = await api(`/api/admin/exam-packages/${seededDeleteId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delAgainRes.status, 404);

  // Deleted package cannot be started by student
  const startDeletedRes = await api(`/api/student/exams/${customPkgId}/start`, {
    method: 'POST',
    token: studentToken,
    body: JSON.stringify({}),
  });
  assert.equal(startDeletedRes.status, 403);

  // Teacher package list does not show deleted package
  const teacherPkgs = await api('/api/teacher/exam-packages', { token: teacherToken });
  assert.equal(teacherPkgs.status, 200);
  const teacherList = teacherPkgs.data.packages as Array<Record<string, unknown>>;
  assert.equal(teacherList.some((p) => p.id === customPkgId), false);
  assert.equal(teacherList.some((p) => p.id === seededDeleteId), false);

  // 7. Simulate server restart by calling initDatabase() again
  initDatabaseFn();

  const adminAfterRestart = await api('/api/admin/exam-packages', { token: adminToken });
  assert.equal(adminAfterRestart.status, 200);
  const listAfterRestart = adminAfterRestart.data.packages as Array<Record<string, unknown>>;

  // Deleted packages must stay deleted after restart
  assert.equal(listAfterRestart.some((p) => p.id === customPkgId), false);
  assert.equal(listAfterRestart.some((p) => p.id === seededDeleteId), false);

  // Edited seeded package must keep admin's edits after restart
  const persistedSeeded = listAfterRestart.find((p) => p.id === seededEditId);
  assert.ok(persistedSeeded);
  assert.equal(persistedSeeded.title, 'Paket TKA Diedit Admin');
  assert.equal(persistedSeeded.description, 'Deskripsi paket TKA disesuaikan admin');
  assert.equal(persistedSeeded.instructions, 'Instruksi khusus dari admin sekolah.');
  assert.equal(persistedSeeded.durationMinutes, 110);

  // Student portal remains synchronized after restart
  const studentAfterRestart = await api('/api/student/exams', { token: studentToken });
  assert.equal(studentAfterRestart.status, 200);
  const studentExamsAfterRestart = studentAfterRestart.data.exams as Array<Record<string, unknown>>;
  assert.equal(studentExamsAfterRestart.some((p) => p.id === customPkgId), false);
  assert.equal(studentExamsAfterRestart.some((p) => p.id === seededDeleteId), false);
  const studentPersisted = studentExamsAfterRestart.find((p) => p.id === seededEditId);
  assert.ok(studentPersisted);
  assert.equal(studentPersisted.title, 'Paket TKA Diedit Admin');
  assert.equal(studentPersisted.durationMinutes, 110);
});
