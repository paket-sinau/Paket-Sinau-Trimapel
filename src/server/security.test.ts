import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import type { AddressInfo } from 'node:net';

const tmpDbPath = path.join(os.tmpdir(), `si_indo_test_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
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

test('End-to-end multi-tenant isolation, RBAC, and anti-leak exam security', async () => {
  // 1. Bootstrap status & first-run Admin Master setup
  const boot0 = await api('/api/auth/bootstrap-status');
  assert.equal(boot0.data.needsAdminSetup, true);

  const adminReg = await api('/api/auth/bootstrap-admin', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Admin Utama',
      username: 'adminmaster',
      password: 'PasswordKuat123',
    }),
  });
  assert.equal(adminReg.status, 201);
  const adminToken = String(adminReg.data.token);

  // Second bootstrap attempt must fail (409)
  const secondBoot = await api('/api/auth/bootstrap-admin', {
    method: 'POST',
    body: JSON.stringify({ fullName: 'Hacker', username: 'hacker', password: 'Password123' }),
  });
  assert.equal(secondBoot.status, 409);

  // 2. Admin creates School A and School B
  const sA = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Harapan A', npsn: '10101010', city: 'Yogyakarta' }),
  });
  const sB = await api('/api/admin/schools', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ name: 'SDN Merdeka B', npsn: '20202020', city: 'Surabaya' }),
  });
  assert.equal(sA.status, 201);
  assert.equal(sB.status, 201);
  const schoolAId = String(sA.data.id);
  const schoolBId = String(sB.data.id);

  // 3. Admin creates Guru A in School A & Siswa B in School B
  const gA = await api('/api/admin/teachers', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Ibu Sari A',
      username: 'guru.a',
      password: 'PasswordGuru1',
      schoolId: schoolAId,
    }),
  });
  assert.equal(gA.status, 201);

  const stuB = await api('/api/admin/students', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      fullName: 'Raka B',
      username: 'siswa.b',
      password: 'PasswordSiswa1',
      schoolId: schoolBId,
    }),
  });
  assert.equal(stuB.status, 201);
  const studentBId = String(stuB.data.id);

  // 4. Guru A logs in
  const loginGuruA = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru.a', password: 'PasswordGuru1' }),
  });
  assert.equal(loginGuruA.status, 200);
  const guruAToken = String(loginGuruA.data.token);

  // Guru A cannot access Admin Master routes
  const guruTryAdmin = await api('/api/admin/schools', { token: guruAToken });
  assert.equal(guruTryAdmin.status, 403);

  // Guru A cannot query School B data via query param
  const guruTrySchoolB = await api(`/api/teacher/students?schoolId=${schoolBId}`, { token: guruAToken });
  assert.equal(guruTrySchoolB.status, 403);

  // Guru A cannot modify Student B in School B
  const guruEditStuB = await api(`/api/teacher/students/${studentBId}`, {
    method: 'PATCH',
    token: guruAToken,
    body: JSON.stringify({ fullName: 'Hacked' }),
  });
  assert.equal(guruEditStuB.status, 403);

  // Guru A adds Siswa A -> automatically bound to School A
  const stuA = await api('/api/teacher/students', {
    method: 'POST',
    token: guruAToken,
    body: JSON.stringify({
      fullName: 'Dina A',
      nisn: '0055443322',
      username: 'siswa.a',
      password: 'PasswordSiswaA',
    }),
  });
  assert.equal(stuA.status, 201);
  assert.equal(stuA.data.schoolId, schoolAId);

  // 5. Admin creates a Chapter, a PG Question, MCMA Question, and Kategorisasi Question, and an Exam Package assigned to School A
  const ch = await api('/api/admin/chapters', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      title: 'Ide Pokok Bacaan',
      orderIndex: 1,
      masteryTopicKey: 'ide_pokok',
      isPublished: true,
    }),
  });
  const chapterId = String(ch.data.id);

  const qPg = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      chapterId,
      questionType: 'pg',
      promptText: 'Apa ide pokok paragraf di atas?',
      explanation: 'Kalimat utama berada di awal paragraf.',
      isPracticeQuestion: true,
      options: [
        { optionKey: 'A', optionText: 'Opsi A', isCorrect: true },
        { optionKey: 'B', optionText: 'Opsi B', isCorrect: false },
      ],
    }),
  });
  const qMcma = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      chapterId,
      questionType: 'mcma',
      scoringRule: 'exact',
      promptText: 'Pilih kata baku!',
      options: [
        { optionKey: 'A', optionText: 'Apotek', isCorrect: true },
        { optionKey: 'B', optionText: 'Ijin', isCorrect: false },
        { optionKey: 'C', optionText: 'Praktik', isCorrect: true },
      ],
    }),
  });
  const qKat = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      chapterId,
      questionType: 'kategorisasi',
      scoringRule: 'partial',
      promptText: 'Kelompokkan fakta atau opini!',
      categoryItems: [
        { itemText: 'Matahari terbit dari timur.', correctCategory: 'Fakta', availableCategories: ['Fakta', 'Opini'] },
        { itemText: 'Bakso adalah makanan terenak.', correctCategory: 'Opini', availableCategories: ['Fakta', 'Opini'] },
      ],
    }),
  });

  const pkg = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      title: 'TKA Paket 1',
      durationMinutes: 30,
      status: 'aktif',
      allowReviewAfterSubmit: true,
      questionIds: [qPg.data.id, qMcma.data.id, qKat.data.id],
    }),
  });
  const pkgId = String(pkg.data.id);

  await api(`/api/admin/exam-packages/${pkgId}/assign`, {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({ schoolId: schoolAId }),
  });

  // 6. Siswa A logs in, cannot mutate schoolId, starts exam without seeing answer keys
  const loginSiswaA = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'siswa.a', password: 'PasswordSiswaA' }),
  });
  assert.equal(loginSiswaA.status, 200);
  const siswaAToken = String(loginSiswaA.data.token);

  const tryMoveSchool = await api('/api/auth/profile', {
    method: 'PATCH',
    token: siswaAToken,
    body: JSON.stringify({ fullName: 'Dina A', schoolId: schoolBId }),
  });
  assert.equal(tryMoveSchool.status, 403);

  const startExam = await api(`/api/student/exams/${pkgId}/start`, {
    method: 'POST',
    token: siswaAToken,
  });
  assert.equal(startExam.status, 200);
  const examQuestions = startExam.data.questions as Array<{
    id: string;
    questionType: string;
    explanation?: string;
    options: Array<{ isCorrect?: boolean }>;
    categoryItems: Array<{ id: string; correctCategory?: string }>;
  }>;

  // Verify zero answer key leakage before submit!
  for (const q of examQuestions) {
    assert.equal(q.explanation, undefined);
    for (const opt of q.options) assert.equal(opt.isCorrect, undefined);
    for (const ci of q.categoryItems) assert.equal(ci.correctCategory, undefined);
  }

  // Submit all correct answers
  const sessionId = String(startExam.data.sessionId);
  const katQ = examQuestions.find((q) => q.questionType === 'kategorisasi')!;
  const submitExam = await api(`/api/student/exams/sessions/${sessionId}/submit`, {
    method: 'POST',
    token: siswaAToken,
    body: JSON.stringify({
      answers: {
        [String(qPg.data.id)]: { selectedOptionKey: 'A' },
        [String(qMcma.data.id)]: { selectedOptionKeys: ['A', 'C'] },
        [katQ.id]: {
          mappings: {
            [katQ.categoryItems[0].id]: 'Fakta',
            [katQ.categoryItems[1].id]: 'Opini',
          },
        },
      },
    }),
  });
  assert.equal(submitExam.status, 200);
  const result = submitExam.data.result as { score: number; correctCount: number };
  assert.equal(result.score, 100);
  assert.equal(result.correctCount, 3);

  // Verify Sang Juara badge auto-unlocked!
  const badges = submitExam.data.newlyUnlockedBadges as Array<{ code: string }>;
  assert.ok(badges.some((b) => b.code === 'sang_juara'));

  // 7. Verify SEMBAGI Bahasa Indonesia, Matematika, and IPAS curriculum seeded cleanly & idempotently
  const chaptersBindRes = await api('/api/student/chapters?subject=bahasa_indonesia', { token: siswaAToken });
  assert.equal(chaptersBindRes.status, 200);
  const allChapters = chaptersBindRes.data.chapters as Array<{
    id: string;
    subject: string;
    orderIndex: number;
    title: string;
    videoUrl?: string | null;
    videoTitle?: string | null;
  }>;
  assert.equal(allChapters.length, 17); // 16 SEMBAGI chapters + 1 test chapter created above
  const seededChapters = allChapters.filter((c) => c.id !== chapterId);
  assert.equal(seededChapters.length, 16);
  for (const sc of seededChapters) {
    assert.equal(sc.subject, 'bahasa_indonesia');
    assert.ok(sc.videoUrl && sc.videoUrl.includes('youtube.com/watch?v='), `Bab ${sc.orderIndex} harus memiliki video YouTube`);
    assert.ok(sc.videoTitle && sc.videoTitle.trim().length > 0, `Bab ${sc.orderIndex} harus memiliki judul video`);
  }

  // Verify Chapter 1 detail includes videoUrl & videoTitle
  const ch1 = seededChapters.find((c) => c.orderIndex === 1);
  assert.ok(ch1);
  const ch1Detail = await api(`/api/student/chapters/${ch1.id}`, { token: siswaAToken });
  assert.equal(ch1Detail.status, 200);
  const ch1Data = ch1Detail.data.chapter as { videoUrl?: string | null; videoTitle?: string | null };
  assert.equal(ch1Data.videoUrl, ch1.videoUrl);
  assert.equal(ch1Data.videoTitle, ch1.videoTitle);

  // Verify Matematika (23 chapters) & IPAS (11 chapters) YouTube videos & unfiltered total (51)
  const mathChaptersRes = await api('/api/student/chapters?subject=matematika', { token: siswaAToken });
  assert.equal(mathChaptersRes.status, 200);
  const mathChapters = mathChaptersRes.data.chapters as Array<{
    id: string;
    orderIndex: number;
    subject: string;
    videoUrl?: string | null;
    videoTitle?: string | null;
  }>;
  assert.equal(mathChapters.length, 23);
  for (const mc of mathChapters) {
    assert.equal(mc.subject, 'matematika');
    assert.ok(mc.videoUrl && mc.videoUrl.includes('youtube.com/watch?v='), `Matematika Bab ${mc.orderIndex} harus memiliki video YouTube`);
    assert.ok(mc.videoTitle && mc.videoTitle.trim().length > 0, `Matematika Bab ${mc.orderIndex} harus memiliki judul video`);
  }
  assert.equal(new Set(mathChapters.map((c) => c.videoUrl)).size, 23);
  const mathCh1 = mathChapters[0];
  const mathCh1Detail = await api(`/api/student/chapters/${mathCh1.id}`, { token: siswaAToken });
  assert.equal(mathCh1Detail.status, 200);
  assert.equal((mathCh1Detail.data.chapter as { videoUrl?: string | null }).videoUrl, mathCh1.videoUrl);
  assert.equal((mathCh1Detail.data.chapter as { videoTitle?: string | null }).videoTitle, mathCh1.videoTitle);

  const ipasChaptersRes = await api('/api/student/chapters?subject=ipas', { token: siswaAToken });
  assert.equal(ipasChaptersRes.status, 200);
  const ipasChapters = ipasChaptersRes.data.chapters as Array<{
    id: string;
    orderIndex: number;
    subject: string;
    videoUrl?: string | null;
    videoTitle?: string | null;
  }>;
  assert.equal(ipasChapters.length, 11);
  for (const ic of ipasChapters) {
    assert.equal(ic.subject, 'ipas');
    assert.ok(ic.videoUrl && ic.videoUrl.includes('youtube.com/watch?v='), `IPAS Bab ${ic.orderIndex} harus memiliki video YouTube`);
    assert.ok(ic.videoTitle && ic.videoTitle.trim().length > 0, `IPAS Bab ${ic.orderIndex} harus memiliki judul video`);
  }
  assert.equal(new Set(ipasChapters.map((c) => c.videoUrl)).size, 11);
  const ipasCh1 = ipasChapters[0];
  const ipasCh1Detail = await api(`/api/student/chapters/${ipasCh1.id}`, { token: siswaAToken });
  assert.equal(ipasCh1Detail.status, 200);
  assert.equal((ipasCh1Detail.data.chapter as { videoUrl?: string | null }).videoUrl, ipasCh1.videoUrl);
  assert.equal((ipasCh1Detail.data.chapter as { videoTitle?: string | null }).videoTitle, ipasCh1.videoTitle);

  const allUnfilteredRes = await api('/api/student/chapters', { token: siswaAToken });
  assert.equal(allUnfilteredRes.status, 200);
  assert.equal((allUnfilteredRes.data.chapters as unknown[]).length, 51);

  // Verify Admin chapter video validation & update
  const badChVideo = await api(`/api/admin/chapters/${chapterId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({ videoUrl: 'javascript:alert(1)' }),
  });
  assert.equal(badChVideo.status, 400);

  const goodChVideo = await api(`/api/admin/chapters/${chapterId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      videoUrl: 'https://youtu.be/IP0A6IuvaTM',
      videoTitle: 'Pembahasan Uji Coba Bab',
    }),
  });
  assert.equal(goodChVideo.status, 200);

  const adminExams = await api('/api/admin/exam-packages', { token: adminToken });
  assert.equal(adminExams.status, 200);
  const pkgs = adminExams.data.packages as Array<{ id: string; title: string; subject: string }>;
  assert.ok(pkgs.some((p) => p.subject === 'bahasa_indonesia' && p.title.includes('Paket TKA 1')));
  assert.ok(pkgs.some((p) => p.subject === 'bahasa_indonesia' && p.title.includes('Paket TKA 2')));
  assert.ok(pkgs.some((p) => p.subject === 'matematika'));
  assert.ok(pkgs.some((p) => p.subject === 'ipas'));

  // Verify Chapter 15 Kesesuaian Sampah image + kategorisasi practice & Chapter 4 bagan option images
  const ch15 = allChapters.find((c) => c.orderIndex === 15 && c.title.includes('Kesesuaian'));
  assert.ok(ch15);
  const { initDatabase: reInitDb } = await import('./db');
  reInitDb(); // Idempotency check: must not duplicate SEMBAGI, Math, or IPAS chapters or packages
  const chaptersAfterReInit = await api('/api/student/chapters', { token: siswaAToken });
  assert.equal((chaptersAfterReInit.data.chapters as unknown[]).length, 51);
  const ch15Practice = await api(`/api/student/chapters/${ch15.id}/practice`, { token: siswaAToken });
  assert.equal(ch15Practice.status, 200);
  const ch15Questions = ch15Practice.data.questions as Array<{
    id: string;
    imageUrl?: string | null;
    categoryItems: Array<{ id: string; itemText: string }>;
  }>;
  const sampahQ = ch15Questions.find((q) => q.imageUrl?.includes('bab15_tempat_sampah.png'));
  assert.ok(sampahQ);
  const sampahMappings: Record<string, string> = {};
  for (const ci of sampahQ.categoryItems) {
    sampahMappings[ci.id] = ci.itemText.includes('warna sampah') ? 'Tidak Sesuai' : 'Sesuai';
  }
  const submitSampah = await api(`/api/student/chapters/${ch15.id}/practice/submit`, {
    method: 'POST',
    token: siswaAToken,
    body: JSON.stringify({
      answers: {
        [sampahQ.id]: { mappings: sampahMappings },
      },
    }),
  });
  assert.equal(submitSampah.status, 200);
  const sampahReview = (submitSampah.data.review as Array<{ questionId: string; isCorrect: boolean }>).find(
    (r) => r.questionId === sampahQ.id
  );
  assert.equal(sampahReview?.isCorrect, true);

  const ch4 = allChapters.find((c) => c.orderIndex === 4 && c.title.includes('Ikhtisar'));
  assert.ok(ch4);
  const ch4Practice = await api(`/api/student/chapters/${ch4.id}/practice`, { token: siswaAToken });
  assert.equal(ch4Practice.status, 200);
  const tomatQ = (ch4Practice.data.questions as Array<{ options: Array<{ optionKey: string; imageUrl?: string | null }> }>).find((q) =>
    q.options.some((o) => o.imageUrl?.includes('bab4_tomat_optA.png'))
  );
  assert.ok(tomatQ);
  assert.equal(tomatQ.options.filter((o) => o.imageUrl?.includes('/assets/bindo_sembagi/bab4_tomat_opt')).length, 4);

  // 8. Student Self-Registration (connected to Admin + forced peserta_didik role)
  const pubSchools = await api('/api/auth/public-schools');
  assert.equal(pubSchools.status, 200);
  const schoolList = pubSchools.data.schools as Array<{ id: string; name: string }>;
  assert.ok(schoolList.some((s) => s.id === schoolAId));

  // Register student into existing School A even if attacker attempts role escalation
  const selfReg1 = await api('/api/auth/register-student', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Nadia Mandiri',
      username: 'nadia.mandiri',
      password: 'PasswordNadia1',
      email: 'nadia@example.com',
      nisn: '0099887766',
      schoolId: schoolAId,
      role: 'admin_master', // must be ignored!
    }),
  });
  assert.equal(selfReg1.status, 201);
  const nadiaUser = selfReg1.data.user as { id: string; role: string; schoolId: string };
  assert.equal(nadiaUser.role, 'peserta_didik');
  assert.equal(nadiaUser.schoolId, schoolAId);
  const nadiaToken = String(selfReg1.data.token);

  // Register student with a brand new school name
  const selfReg2 = await api('/api/auth/register-student', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Budi Sekolah Baru',
      username: 'budi.baru',
      password: 'PasswordBudi1',
      newSchoolName: 'SDN Karya Mandiri 09',
      className: '6B',
    }),
  });
  assert.equal(selfReg2.status, 201);
  const budiToken = String(selfReg2.data.token);

  // Duplicate username rejected cleanly with 409
  const dupReg = await api('/api/auth/register-student', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Nadia Duplicate',
      username: 'nadia.mandiri',
      password: 'PasswordNadia2',
      schoolId: schoolAId,
    }),
  });
  assert.equal(dupReg.status, 409);

  // Both self-registered students appear immediately in Admin students list
  const adminStudents = await api('/api/admin/students', { token: adminToken });
  assert.equal(adminStudents.status, 200);
  const stuRows = adminStudents.data.students as Array<{ username: string; schoolName: string }>;
  assert.ok(stuRows.some((s) => s.username === 'nadia.mandiri' && s.schoolName === 'SDN Harapan A'));
  assert.ok(stuRows.some((s) => s.username === 'budi.baru' && s.schoolName === 'SDN Karya Mandiri 09'));

  // 9. Free 5x TKA Package, Token Gate & Lynk.id Promo Settings
  // Non-admin cannot access admin token endpoints
  const studentTryTokens = await api('/api/admin/tokens', { token: nadiaToken });
  assert.equal(studentTryTokens.status, 403);

  // Reject unsafe javascript: URL in Lynk.id settings
  const badUrl = await api('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: JSON.stringify({ lynk_id_url: 'javascript:alert(1)' }),
  });
  assert.equal(badUrl.status, 400);

  // Save valid Lynk.id URL & promo text
  const goodUrl = await api('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: JSON.stringify({
      lynk_id_url: 'https://lynk.id/paketsinau',
      promo_banner_text: 'Promo Semua Paket Soal Senilai 20.000',
    }),
  });
  assert.equal(goodUrl.status, 200);

  // Check student exam list shows Free 5x package, locked Token packages, and Lynk.id promo
  const nadiaExams = await api('/api/student/exams', { token: nadiaToken });
  assert.equal(nadiaExams.status, 200);
  assert.equal(nadiaExams.data.hasAllTokenAccess, false);
  assert.equal(nadiaExams.data.lynkIdUrl, 'https://lynk.id/paketsinau');
  assert.equal(nadiaExams.data.promoBannerText, 'Promo Semua Paket Soal Senilai 20.000');

  const examList = nadiaExams.data.exams as Array<{
    id: string;
    title: string;
    accessMode: string;
    maxAttempts: number | null;
    remainingAttempts: number | null;
    isUnlocked: boolean;
  }>;
  const freePkg = examList.find((e) => e.accessMode === 'gratis' && e.maxAttempts === 5);
  const paidPkgs = examList.filter((e) => e.accessMode === 'token');
  const paidPkg = paidPkgs[0];
  assert.ok(freePkg);
  assert.ok(paidPkgs.length >= 2);
  assert.equal(freePkg.remainingAttempts, 5);
  assert.equal(freePkg.isUnlocked, true);
  assert.ok(paidPkgs.every((p) => p.isUnlocked === false));

  // Free package can be taken 5 times and 6th attempt is blocked (403)
  for (let attempt = 1; attempt <= 5; attempt++) {
    const startFree = await api(`/api/student/exams/${freePkg.id}/start`, {
      method: 'POST',
      token: nadiaToken,
    });
    assert.equal(startFree.status, 200);
    const sid = String(startFree.data.sessionId);
    const subFree = await api(`/api/student/exams/sessions/${sid}/submit`, {
      method: 'POST',
      token: nadiaToken,
      body: JSON.stringify({ answers: {} }),
    });
    assert.equal(subFree.status, 200);
  }

  const sixthFree = await api(`/api/student/exams/${freePkg.id}/start`, {
    method: 'POST',
    token: nadiaToken,
  });
  assert.equal(sixthFree.status, 403);
  assert.equal(sixthFree.data.code, 'FREE_LIMIT_REACHED');

  // Token package blocked before redeeming token
  const startLocked = await api(`/api/student/exams/${paidPkg.id}/start`, {
    method: 'POST',
    token: nadiaToken,
  });
  assert.equal(startLocked.status, 403);
  assert.equal(startLocked.data.code, 'TOKEN_REQUIRED');

  // Admin creates single-use global token + inactive token
  const tok1 = await api('/api/admin/tokens', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      tokenCode: 'SINAU20K',
      description: 'Promo Lynk.id 20.000',
      packageId: null,
      maxUses: 1,
      isActive: true,
    }),
  });
  assert.equal(tok1.status, 201);

  const tokInactive = await api('/api/admin/tokens', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      tokenCode: 'MATI20K',
      isActive: false,
    }),
  });
  assert.equal(tokInactive.status, 201);

  // Student fails with invalid or inactive token
  const badRedeem = await api('/api/student/exams/redeem-token', {
    method: 'POST',
    token: nadiaToken,
    body: JSON.stringify({ tokenCode: 'MATI20K' }),
  });
  assert.equal(badRedeem.status, 400);

  // Nadia redeems valid token SINAU20K -> unlocks ALL token packages permanently
  const goodRedeem = await api('/api/student/exams/redeem-token', {
    method: 'POST',
    token: nadiaToken,
    body: JSON.stringify({ tokenCode: 'SINAU20K' }),
  });
  assert.equal(goodRedeem.status, 200);
  assert.equal(goodRedeem.data.hasAllTokenAccess, true);
  assert.equal(goodRedeem.data.scope, 'all');

  // Nadia can now start ANY paidPkg and no answer keys are leaked before submit
  const startUnlocked = await api(`/api/student/exams/${paidPkg.id}/start`, {
    method: 'POST',
    token: nadiaToken,
  });
  assert.equal(startUnlocked.status, 200);
  const unlockedQs = startUnlocked.data.questions as Array<{
    explanation?: string;
    options: Array<{ isCorrect?: boolean }>;
  }>;
  for (const q of unlockedQs) {
    assert.equal(q.explanation, undefined);
    for (const o of q.options) assert.equal(o.isCorrect, undefined);
  }

  // Budi cannot redeem maxUses=1 token after Nadia already consumed it
  const budiRedeem = await api('/api/student/exams/redeem-token', {
    method: 'POST',
    token: budiToken,
    body: JSON.stringify({ tokenCode: 'SINAU20K' }),
  });
  assert.equal(budiRedeem.status, 400);

  // Admin creates a brand new token-gated TKA package AFTER Nadia already redeemed, and deletes SINAU20K
  const newTokenPkg = await api('/api/admin/exam-packages', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      title: 'Paket TKA Baru Susulan',
      category: 'Try Out TKA',
      durationMinutes: 40,
      status: 'aktif',
      accessMode: 'token',
      isGlobal: true,
      questionIds: [String(qPg.data.id)],
    }),
  });
  assert.equal(newTokenPkg.status, 201);
  const delTok = await api(`/api/admin/tokens/${tok1.data.id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delTok.status, 200);

  // Nadia logs in again on a new session -> does NOT need to re-enter token; all TKA packages (including newTokenPkg) remain unlocked!
  const nadiaRelogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'nadia.mandiri', password: 'PasswordNadia1' }),
  });
  assert.equal(nadiaRelogin.status, 200);
  const nadiaReloginToken = String(nadiaRelogin.data.token);

  const reloginExams = await api('/api/student/exams', { token: nadiaReloginToken });
  assert.equal(reloginExams.status, 200);
  assert.equal(reloginExams.data.hasAllTokenAccess, true);
  const reloginList = reloginExams.data.exams as Array<{ id: string; accessMode: string; isUnlocked: boolean }>;
  assert.ok(reloginList.some((e) => e.id === String(newTokenPkg.data.id)));
  assert.ok(reloginList.every((e) => e.isUnlocked === true));

  const startSecondPaid = await api(`/api/student/exams/${paidPkgs[1].id}/start`, {
    method: 'POST',
    token: nadiaReloginToken,
  });
  assert.equal(startSecondPaid.status, 200);

  const startNewPkg = await api(`/api/student/exams/${newTokenPkg.data.id}/start`, {
    method: 'POST',
    token: nadiaReloginToken,
  });
  assert.equal(startNewPkg.status, 200);

  // 10. Multi-subject TKA exam filtering & Admin chapter/package subject creation
  const mathExamsRes = await api('/api/student/exams?subject=matematika', { token: nadiaReloginToken });
  assert.equal(mathExamsRes.status, 200);
  const mathExamList = mathExamsRes.data.exams as Array<{ subject: string; title: string }>;
  assert.ok(mathExamList.length >= 2);
  assert.ok(mathExamList.every((e) => e.subject === 'matematika'));

  const ipasExamsRes = await api('/api/student/exams?subject=ipas', { token: nadiaReloginToken });
  assert.equal(ipasExamsRes.status, 200);
  const ipasExamList = ipasExamsRes.data.exams as Array<{ subject: string; title: string }>;
  assert.ok(ipasExamList.length >= 2);
  assert.ok(ipasExamList.every((e) => e.subject === 'ipas'));

  const adminNewMathCh = await api('/api/admin/chapters', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      subject: 'matematika',
      title: 'Latihan Tambahan Matematika',
      orderIndex: 24,
      isPublished: true,
    }),
  });
  assert.equal(adminNewMathCh.status, 201);
  assert.equal(adminNewMathCh.data.subject, 'matematika');

  // 11. Bank Soal: option images on creation & editing existing questions (PATCH)
  const qWithOptImages = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      chapterId: String(adminNewMathCh.data.id),
      questionType: 'pg',
      difficulty: 'mudah',
      promptText: 'Pilih gambar bangun segitiga siku-siku (typ0)!',
      isPracticeQuestion: true,
      options: [
        { optionKey: 'A', optionText: '', imageUrl: 'opt_segitiga_siku.png', isCorrect: true },
        { optionKey: 'B', optionText: 'Persegi', imageUrl: 'opt_persegi.png', isCorrect: false },
      ],
    }),
  });
  assert.equal(qWithOptImages.status, 201);
  const imgQId = String(qWithOptImages.data.id);

  // Verify admin fetch returns signed URLs on options
  const adminQsRes = await api(`/api/admin/questions?chapterId=${String(adminNewMathCh.data.id)}`, {
    token: adminToken,
  });
  assert.equal(adminQsRes.status, 200);
  const createdImgQ = (adminQsRes.data.questions as Array<{
    id: string;
    promptText: string;
    options: Array<{ optionKey: string; optionText: string; imageUrl?: string | null; isCorrect?: boolean }>;
  }>).find((q) => q.id === imgQId);
  assert.ok(createdImgQ);
  assert.ok(createdImgQ.options[0].imageUrl?.includes('/api/files/view/opt_segitiga_siku.png'));
  assert.equal(createdImgQ.options[0].isCorrect, true);

  // Non-admin cannot edit question
  const forbiddenPatch = await api(`/api/admin/questions/${imgQId}`, {
    method: 'PATCH',
    token: guruAToken,
    body: JSON.stringify({
      questionType: 'pg',
      promptText: 'Hacked',
      options: [
        { optionKey: 'A', optionText: '1', isCorrect: true },
        { optionKey: 'B', optionText: '2', isCorrect: false },
      ],
    }),
  });
  assert.equal(forbiddenPatch.status, 403);

  // Admin edits question: fixes typo, flips correct key to B, keeps signed URL on B without double-signing, adds text on A
  const patchedQ = await api(`/api/admin/questions/${imgQId}`, {
    method: 'PATCH',
    token: adminToken,
    body: JSON.stringify({
      chapterId: String(adminNewMathCh.data.id),
      questionType: 'pg',
      difficulty: 'sedang',
      promptText: 'Pilih gambar bangun persegi panjang!',
      explanation: 'Pilihan B menampilkan persegi panjang.',
      isPracticeQuestion: true,
      options: [
        { optionKey: 'A', optionText: 'Segitiga', imageUrl: createdImgQ.options[0].imageUrl, isCorrect: false },
        { optionKey: 'B', optionText: 'Persegi Panjang', imageUrl: createdImgQ.options[1].imageUrl, isCorrect: true },
      ],
    }),
  });
  assert.equal(patchedQ.status, 200);
  const updatedQ = patchedQ.data.question as {
    promptText: string;
    difficulty: string;
    options: Array<{ optionKey: string; optionText: string; imageUrl?: string | null; isCorrect?: boolean }>;
  };
  assert.equal(updatedQ.promptText, 'Pilih gambar bangun persegi panjang!');
  assert.equal(updatedQ.difficulty, 'sedang');
  assert.equal(updatedQ.options[0].optionText, 'Segitiga');
  assert.equal(updatedQ.options[0].isCorrect, false);
  assert.equal(updatedQ.options[1].optionText, 'Persegi Panjang');
  assert.equal(updatedQ.options[1].isCorrect, true);
  assert.ok(updatedQ.options[1].imageUrl?.startsWith('/api/files/view/opt_persegi.png'));
  assert.equal((updatedQ.options[1].imageUrl?.match(/\/api\/files\/view\//g) ?? []).length, 1);

  // Student practice fetch includes option imageUrl and omits isCorrect
  const practiceRes = await api(`/api/student/chapters/${String(adminNewMathCh.data.id)}/practice`, {
    token: nadiaReloginToken,
  });
  assert.equal(practiceRes.status, 200);
  const studentPracticeQs = practiceRes.data.questions as Array<{
    id: string;
    options: Array<{ optionKey: string; imageUrl?: string | null; isCorrect?: boolean }>;
  }>;
  const studentImgQ = studentPracticeQs.find((q) => q.id === imgQId);
  assert.ok(studentImgQ);
  assert.equal(studentImgQ.options[0].isCorrect, undefined);
  assert.ok(studentImgQ.options[1].imageUrl?.startsWith('/api/files/view/opt_persegi.png'));

  // 12. Teacher batch exam assignment with duplicate prevention
  // pkgId was already assigned to School A (school-wide) in Step 5, so only newTokenPkg is newly assigned here
  const teacherAssignBatch = await api('/api/teacher/exam-assignments', {
    method: 'POST',
    token: guruAToken,
    body: JSON.stringify({
      packageIds: [pkgId, String(newTokenPkg.data.id)],
    }),
  });
  assert.equal(teacherAssignBatch.status, 201);
  assert.equal(teacherAssignBatch.data.assignedCount, 1);

  // Create a specific class and batch-assign both packages to that class -> assigns both (2)
  const createdClass = await api('/api/teacher/classes', {
    method: 'POST',
    token: guruAToken,
    body: JSON.stringify({ name: '6B', gradeLevel: 6 }),
  });
  assert.equal(createdClass.status, 201);
  const classAId = String(createdClass.data.id);

  const teacherAssignClassBatch = await api('/api/teacher/exam-assignments', {
    method: 'POST',
    token: guruAToken,
    body: JSON.stringify({
      packageIds: [pkgId, String(newTokenPkg.data.id)],
      classId: classAId,
    }),
  });
  assert.equal(teacherAssignClassBatch.status, 201);
  assert.equal(teacherAssignClassBatch.data.assignedCount, 2);

  // Re-assigning the same packages for the same school/class skips duplicates
  const teacherAssignDup = await api('/api/teacher/exam-assignments', {
    method: 'POST',
    token: guruAToken,
    body: JSON.stringify({
      packageIds: [pkgId, String(newTokenPkg.data.id)],
      classId: classAId,
    }),
  });
  assert.equal(teacherAssignDup.status, 201);
  assert.equal(teacherAssignDup.data.assignedCount, 0);

  // 13. Teacher reports return class_id and school-scoped studentChapterProgress
  const teacherReportsRes = await api('/api/teacher/reports', {
    token: guruAToken,
  });
  assert.equal(teacherReportsRes.status, 200);
  const stuReports = teacherReportsRes.data.studentReports as Array<{ id: string; class_id?: string | null; full_name: string }>;
  const stuChapterProgress = teacherReportsRes.data.studentChapterProgress as Array<{
    student_id: string;
    chapter_id: string;
    status: string;
  }>;
  assert.ok(stuReports.length >= 1);
  assert.ok('class_id' in stuReports[0]);
  assert.ok(!stuReports.some((r) => r.id === studentBId), 'Student from School B must not leak into School A teacher reports');
  assert.ok(Array.isArray(stuChapterProgress));
  assert.ok(Number(teacherReportsRes.data.totalActivePackages) >= 1);

  const teacherDashRes = await api('/api/teacher/dashboard', {
    token: guruAToken,
  });
  assert.equal(teacherDashRes.status, 200);
  const perfRecords = teacherDashRes.data.classPerformanceRecords as Array<{ source: string; subject: string; score: number }>;
  assert.ok(Array.isArray(perfRecords));
  assert.ok(perfRecords.length >= 1);
});
