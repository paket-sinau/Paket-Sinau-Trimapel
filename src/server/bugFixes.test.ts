import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import type { AddressInfo } from 'node:net';

const tmpDbPath = path.join(os.tmpdir(), `si_indo_bugfixes_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;
delete process.env.ADMIN_MASTER_PASSWORD;

let baseUrl = '';
let server: ReturnType<ReturnType<typeof express>['listen']>;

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

test('Backend bug fixes: duplicate 409 errors, class/nisn clearing, dashboard package count, and idempotent exam submit', async () => {
  // 1. Setup Admin & 2 Schools
  const adminReg = await api('/api/auth/bootstrap-admin', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Admin Bugfix',
      username: 'adminbugfix',
      password: 'PasswordKuat123',
    }),
  });
  assert.equal(adminReg.status, 201);
  const adminToken = String(adminReg.data.token);

  const s1Res = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Satu Bugfix', npsn: '11112222', city: 'Yogyakarta' }),
  });
  assert.equal(s1Res.status, 201);
  const school1Id = String(s1Res.data.id);

  const s2Res = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Dua Bugfix', npsn: '33334444', city: 'Bantul' }),
  });
  assert.equal(s2Res.status, 201);
  const school2Id = String(s2Res.data.id);

  // Get class IDs for school 1 & 2
  const classesRes = await api('/api/admin/classes', { token: adminToken });
  assert.equal(classesRes.status, 200);
  const allClasses = classesRes.data.classes as Array<{ id: string; schoolId: string }>;
  const school1ClassId = allClasses.find((c) => c.schoolId === school1Id)!.id;
  const school2ClassId = allClasses.find((c) => c.schoolId === school2Id)!.id;

  // Create teacher in School 1
  const teacherRes = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Satu',
      username: 'guru.bugfix',
      password: 'PasswordGuru1',
      schoolId: school1Id,
    }),
  });
  assert.equal(teacherRes.status, 201);

  // Duplicate teacher username should return friendly 409
  const dupTeacherRes = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Duplikat',
      username: 'guru.bugfix',
      password: 'PasswordGuru1',
      schoolId: school1Id,
    }),
  });
  assert.equal(dupTeacherRes.status, 409);
  assert.match(String(dupTeacherRes.data.error), /username sudah digunakan/i);

  // Admin creating student with mismatched classId from School 2 in School 1 should fail 400
  const badClassStudent = await api('/api/admin/students', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Siswa Salah Kelas',
      username: 'siswa.salahkelas',
      password: 'PasswordSiswa1',
      schoolId: school1Id,
      classId: school2ClassId,
    }),
  });
  assert.equal(badClassStudent.status, 400);

  // Create student in School 1 with classId & NISN
  const stuRes = await api('/api/admin/students', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Siswa Bugfix',
      username: 'siswa.bugfix',
      nisn: '0099887766',
      password: 'PasswordSiswa1',
      schoolId: school1Id,
      classId: school1ClassId,
    }),
  });
  assert.equal(stuRes.status, 201);
  const studentId = String(stuRes.data.id);

  // Login teacher and student
  const teacherLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.bugfix', password: 'PasswordGuru1' }),
  });
  const teacherToken = String(teacherLogin.data.token);

  const studentLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'siswa.bugfix', password: 'PasswordSiswa1' }),
  });
  const studentToken = String(studentLogin.data.token);

  // 2. Teacher clears student's classId (Tanpa Kelas) and nisn
  const clearClassRes = await api(`/api/teacher/students/${studentId}`, {
    method: 'PATCH',
    token: teacherToken,
    body: JSON.stringify({ fullName: 'Siswa Bugfix', classId: null, nisn: '' }),
  });
  assert.equal(clearClassRes.status, 200);

  const stuListAfterClear = await api('/api/teacher/students', { token: teacherToken });
  const clearedStu = (stuListAfterClear.data.students as Array<Record<string, unknown>>).find((s) => s.id === studentId)!;
  assert.equal(clearedStu.classId, null);
  assert.equal(clearedStu.nisn, null);

  // Student sets nisn via profile then clears it via empty string
  const setNisnRes = await api('/api/auth/profile', {
    method: 'PATCH',
    token: studentToken,
    body: JSON.stringify({ fullName: 'Siswa Bugfix', nisn: '1234567890' }),
  });
  assert.equal(setNisnRes.status, 200);
  assert.equal((setNisnRes.data.user as Record<string, unknown>).nisn, '1234567890');

  const clearNisnRes = await api('/api/auth/profile', {
    method: 'PATCH',
    token: studentToken,
    body: JSON.stringify({ fullName: 'Siswa Bugfix', nisn: '' }),
  });
  assert.equal(clearNisnRes.status, 200);
  assert.equal((clearNisnRes.data.user as Record<string, unknown>).nisn, null);

  // 3. Exam package count on student dashboard & idempotent double-submit
  const ch = await api('/api/admin/chapters', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'bahasa_indonesia',
      title: 'Bab Bugfix',
      orderIndex: 1,
      isPublished: true,
    }),
  });
  assert.equal(ch.status, 201);

  const qRes = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'bahasa_indonesia',
      chapterId: String(ch.data.id),
      questionType: 'pg',
      promptText: 'Ibu kota Indonesia saat ini adalah?',
      explanation: 'Jakarta.',
      isPracticeQuestion: false,
      options: [
        { optionKey: 'A', optionText: 'Jakarta', isCorrect: true },
        { optionKey: 'B', optionText: 'Bandung', isCorrect: false },
      ],
    }),
  });
  assert.equal(qRes.status, 201);

  // Global active package (accessible to School 1 student)
  const globalPkg = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'bahasa_indonesia',
      title: 'Paket Global Aktif',
      durationMinutes: 30,
      status: 'aktif',
      accessMode: 'gratis',
      isGlobal: true,
      allowReviewAfterSubmit: true,
      questionIds: [qRes.data.id],
    }),
  });
  assert.equal(globalPkg.status, 201);

  // School-2-only active package (NOT accessible to School 1 student)
  const privatePkg = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'bahasa_indonesia',
      title: 'Paket Khusus Sekolah 2',
      durationMinutes: 30,
      status: 'aktif',
      accessMode: 'gratis',
      isGlobal: false,
      questionIds: [qRes.data.id],
    }),
  });
  assert.equal(privatePkg.status, 201);
  await api(`/api/admin/exam-packages/${privatePkg.data.id}/assign`, {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ schoolId: school2Id }),
  });

  // Soft-deleted global package (must NOT be counted)
  const deletedPkg = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'bahasa_indonesia',
      title: 'Paket Akan Dihapus',
      durationMinutes: 30,
      status: 'aktif',
      accessMode: 'gratis',
      isGlobal: true,
      questionIds: [qRes.data.id],
    }),
  });
  assert.equal(deletedPkg.status, 201);
  await api(`/api/admin/exam-packages/${deletedPkg.data.id}`, {
    method: 'DELETE',
    token: adminToken,
  });

  const dashboardRes = await api('/api/student/dashboard', { token: studentToken });
  assert.equal(dashboardRes.status, 200);
  // Seeded global packages + globalPkg (privatePkg & deletedPkg excluded)
  const examsRes = await api('/api/student/exams', { token: studentToken });
  assert.equal(examsRes.status, 200);
  const visibleExams = examsRes.data.exams as Array<{ id: string }>;
  assert.equal(dashboardRes.data.totalActivePackages, visibleExams.length);

  // Start globalPkg and submit twice
  const startRes = await api(`/api/student/exams/${globalPkg.data.id}/start`, {
    method: 'POST',
    token: studentToken,
  });
  assert.equal(startRes.status, 200);
  const sessionId = String(startRes.data.sessionId);

  const firstSubmit = await api(`/api/student/exams/sessions/${sessionId}/submit`, {
    method: 'POST',
    token: studentToken,
    body: JSON.stringify({
      answers: { [String(qRes.data.id)]: { selectedOptionKey: 'A' } },
      durationSeconds: 45,
    }),
  });
  assert.equal(firstSubmit.status, 200);
  assert.equal((firstSubmit.data.result as Record<string, unknown>).score, 100);
  assert.equal((firstSubmit.data.result as Record<string, unknown>).packageTitle, 'Paket Global Aktif');
  assert.ok(Array.isArray(firstSubmit.data.newlyUnlockedBadges));

  const secondSubmit = await api(`/api/student/exams/sessions/${sessionId}/submit`, {
    method: 'POST',
    token: studentToken,
    body: JSON.stringify({}),
  });
  assert.equal(secondSubmit.status, 200);
  const secondResult = secondSubmit.data.result as Record<string, unknown>;
  assert.equal(secondResult.packageTitle, 'Paket Global Aktif');
  assert.equal(secondResult.score, 100);
  assert.equal(secondSubmit.data.allowReview, true);
  assert.ok(Array.isArray(secondSubmit.data.review));
  assert.deepEqual(secondSubmit.data.newlyUnlockedBadges, []);
});

test('Admin can edit teacher/student names, schools, classes, passwords, and own admin profile/password', async () => {
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'adminbugfix', password: 'PasswordKuat123' }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = String(adminLogin.data.token);

  const schoolsRes = await api('/api/admin/schools', { token: adminToken });
  const schoolsList = schoolsRes.data.schools as Array<{ id: string }>;
  const school1Id = schoolsList[0].id;
  const school2Id = schoolsList[1].id;

  const classesRes = await api('/api/admin/classes', { token: adminToken });
  const school2ClassId = (classesRes.data.classes as Array<{ id: string; schoolId: string }>).find(
    (c) => c.schoolId === school2Id
  )!.id;

  // Create teacher & student for edit test
  const tCreate = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Awal',
      username: 'guru.edit.uji',
      password: 'PasswordAwal1',
      schoolId: school1Id,
    }),
  });
  assert.equal(tCreate.status, 201);
  const teacherId = String(tCreate.data.id);

  const sCreate = await api('/api/admin/students', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Siswa Awal',
      username: 'siswa.edit.uji',
      password: 'PasswordAwal1',
      schoolId: school1Id,
    }),
  });
  assert.equal(sCreate.status, 201);
  const studentId = String(sCreate.data.id);

  // RBAC: teacher cannot call admin edit routes
  const tLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.edit.uji', password: 'PasswordAwal1' }),
  });
  const teacherToken = String(tLogin.data.token);
  const forbiddenTeacherEdit = await api(`/api/admin/teachers/${teacherId}`, {
    method: 'PATCH',
    token: teacherToken,
    body: JSON.stringify({ fullName: 'Hack Guru' }),
  });
  assert.equal(forbiddenTeacherEdit.status, 403);

  // Validation: short password rejected
  const shortPassRes = await api(`/api/admin/teachers/${teacherId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ fullName: 'Guru Baru', resetPassword: '123' }),
  });
  assert.equal(shortPassRes.status, 400);

  // Admin edits teacher name, email, school, and password
  const tEdit = await api(`/api/admin/teachers/${teacherId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Guru Sudah Diedit',
      email: 'guru.diedit@sekolah.id',
      schoolId: school2Id,
      resetPassword: 'PasswordBaruGuru1',
    }),
  });
  assert.equal(tEdit.status, 200);

  const teachersAfter = await api('/api/admin/teachers', { token: adminToken });
  const updatedTeacher = (teachersAfter.data.teachers as Array<Record<string, unknown>>).find((t) => t.id === teacherId)!;
  assert.equal(updatedTeacher.fullName, 'Guru Sudah Diedit');
  assert.equal(updatedTeacher.email, 'guru.diedit@sekolah.id');
  assert.equal(updatedTeacher.schoolId, school2Id);

  // Old teacher password rejected, new password accepted
  const oldTLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.edit.uji', password: 'PasswordAwal1' }),
  });
  assert.equal(oldTLogin.status, 401);
  const newTLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.edit.uji', password: 'PasswordBaruGuru1' }),
  });
  assert.equal(newTLogin.status, 200);

  // Admin edits student name, NISN, school, class, and password
  const sEdit = await api(`/api/admin/students/${studentId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Siswa Sudah Diedit',
      nisn: '8877665544',
      schoolId: school2Id,
      classId: school2ClassId,
      resetPassword: 'PasswordBaruSiswa1',
    }),
  });
  assert.equal(sEdit.status, 200);

  const studentsAfter = await api('/api/admin/students', { token: adminToken });
  const updatedStudent = (studentsAfter.data.students as Array<Record<string, unknown>>).find((s) => s.id === studentId)!;
  assert.equal(updatedStudent.fullName, 'Siswa Sudah Diedit');
  assert.equal(updatedStudent.nisn, '8877665544');
  assert.equal(updatedStudent.schoolId, school2Id);
  assert.equal(updatedStudent.classId, school2ClassId);

  // New student password works
  const newSLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'siswa.edit.uji', password: 'PasswordBaruSiswa1' }),
  });
  assert.equal(newSLogin.status, 200);

  // Wrong-role target returns 404
  const wrongRoleRes = await api(`/api/admin/teachers/${studentId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ fullName: 'Bukan Guru' }),
  });
  assert.equal(wrongRoleRes.status, 404);

  // Admin updates own name and password
  const adminProfilePatch = await api('/api/auth/profile', {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ fullName: 'Admin Master Baru', email: 'admin.baru@siindo.id' }),
  });
  assert.equal(adminProfilePatch.status, 200);
  assert.equal((adminProfilePatch.data.user as Record<string, unknown>).fullName, 'Admin Master Baru');

  const adminPassChange = await api('/api/auth/change-password', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ currentPassword: 'PasswordKuat123', newPassword: 'PasswordAdminBaru99' }),
  });
  assert.equal(adminPassChange.status, 200);

  const adminNewLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'adminbugfix', password: 'PasswordAdminBaru99' }),
  });
  assert.equal(adminNewLogin.status, 200);
});

