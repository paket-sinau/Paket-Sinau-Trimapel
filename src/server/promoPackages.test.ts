import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

const tmpDbPath = path.join(os.tmpdir(), `paketsinau_promo_test_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;
delete process.env.ADMIN_MASTER_PASSWORD;

let dbModule: typeof import('./db');

test.before(async () => {
  dbModule = await import('./db');
  dbModule.initDatabase();
});

test.after(() => {
  for (const suffix of ['', '-wal', '-shm']) {
    const p = `${tmpDbPath}${suffix}`;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
});

test('three designated TKA packages are gratis with clean titles while other token packages stay locked', () => {
  const { db } = dbModule;

  const expectedFree = [
    'Paket TKA 1: Pemahaman Kosakata, Informasi & Gagasan',
    'Paket TKA 2: Simulasi Lengkap TKA Bahasa Indonesia',
    'Paket TKA Matematika 1: Bilangan, Pecahan & Pengolahan Data',
  ];

  for (const title of expectedFree) {
    const row = db
      .prepare(
        `SELECT id, title, access_mode, is_global, status,
                (SELECT COUNT(*) FROM exam_package_questions WHERE package_id = ep.id) AS qcnt
         FROM exam_packages ep
         WHERE deleted_at IS NULL AND title = ?`
      )
      .get(title) as { id: string; title: string; access_mode: string; is_global: number; status: string; qcnt: number } | undefined;

    assert.ok(row, `Expected exam package "${title}" to exist`);
    assert.equal(row.access_mode, 'gratis', `"${title}" must be gratis`);
    assert.equal(row.is_global, 1, `"${title}" must be globally visible`);
    assert.equal(row.status, 'aktif', `"${title}" must remain aktif`);
    assert.ok(row.qcnt > 0, `"${title}" must keep its questions`);
  }

  const expectedStillTokenPrefixes = [
    'Paket TKA Matematika 2: Simulasi Geometri, Pengukuran & Kecepatan',
    'Paket TKA IPAS 1:%',
    'Paket TKA IPAS 2:%',
  ];

  for (const pattern of expectedStillTokenPrefixes) {
    const row = db
      .prepare(`SELECT title, access_mode FROM exam_packages WHERE deleted_at IS NULL AND title LIKE ?`)
      .get(pattern) as { title: string; access_mode: string } | undefined;

    assert.ok(row, `Expected token package matching "${pattern}" to exist`);
    assert.equal(row.access_mode, 'token', `"${row.title}" must remain token-gated`);
  }
});

test('migration cleans legacy SEMBAGI text and unlocks legacy packages idempotently', () => {
  const { db, initDatabase } = dbModule;

  // Simulate pre-migration legacy state
  db.prepare(`DELETE FROM app_settings WHERE key = 'paketsinau_free_tka_no_sembagi_v1'`).run();
  db.prepare(
    `UPDATE exam_packages
     SET title = 'Paket TKA 1: Pemahaman Kosakata, Informasi & Gagasan (SEMBAGI)',
         description = 'Latihan terpadu Topik 1–12 SEMBAGI Dinas Pendidikan Sleman 2025.',
         access_mode = 'token'
     WHERE deleted_at IS NULL AND title = 'Paket TKA 1: Pemahaman Kosakata, Informasi & Gagasan'`
  ).run();
  db.prepare(
    `UPDATE exam_packages
     SET title = 'Paket TKA 2: Simulasi Lengkap TKA Bahasa Indonesia (SEMBAGI 2025)',
         access_mode = 'token'
     WHERE deleted_at IS NULL AND title = 'Paket TKA 2: Simulasi Lengkap TKA Bahasa Indonesia'`
  ).run();
  db.prepare(
    `UPDATE exam_packages
     SET access_mode = 'token'
     WHERE deleted_at IS NULL AND title = 'Paket TKA Matematika 1: Bilangan, Pecahan & Pengolahan Data'`
  ).run();
  db.prepare(
    `UPDATE chapters SET subtitle = 'SEMBAGI Topik 4 · Kata Tanya ADIKSIMBA'
     WHERE subject = 'bahasa_indonesia' AND order_index = 4`
  ).run();

  initDatabase();

  const pkgs = db
    .prepare(
      `SELECT title, description, instructions, access_mode
       FROM exam_packages
       WHERE deleted_at IS NULL`
    )
    .all() as Array<{ title: string; description: string | null; instructions: string | null; access_mode: string }>;

  for (const pkg of pkgs) {
    assert.doesNotMatch(pkg.title, /sembagi/i, `Package title still contains SEMBAGI: ${pkg.title}`);
    assert.doesNotMatch(pkg.description || '', /sembagi/i, `Package description still contains SEMBAGI: ${pkg.title}`);
    assert.doesNotMatch(pkg.instructions || '', /sembagi/i, `Package instructions still contains SEMBAGI: ${pkg.title}`);
  }

  const chCount = db
    .prepare(
      `SELECT COUNT(*) AS c FROM chapters
       WHERE lower(COALESCE(title, '')) LIKE '%sembagi%'
          OR lower(COALESCE(subtitle, '')) LIKE '%sembagi%'
          OR lower(COALESCE(description, '')) LIKE '%sembagi%'`
    )
    .get() as { c: number };
  assert.equal(chCount.c, 0, 'No chapter text should contain SEMBAGI');

  const matCount = db
    .prepare(
      `SELECT COUNT(*) AS c FROM learning_materials
       WHERE lower(COALESCE(subchapter_title, '')) LIKE '%sembagi%'
          OR lower(COALESCE(explanation, '')) LIKE '%sembagi%'
          OR lower(COALESCE(key_points, '')) LIKE '%sembagi%'
          OR lower(COALESCE(examples, '')) LIKE '%sembagi%'
          OR lower(COALESCE(summary, '')) LIKE '%sembagi%'
          OR lower(COALESCE(keywords, '')) LIKE '%sembagi%'`
    )
    .get() as { c: number };
  assert.equal(matCount.c, 0, 'No learning material text should contain SEMBAGI');

  const qCount = db
    .prepare(
      `SELECT COUNT(*) AS c FROM questions
       WHERE lower(COALESCE(prompt_text, '')) LIKE '%sembagi%'
          OR lower(COALESCE(reading_passage, '')) LIKE '%sembagi%'
          OR lower(COALESCE(explanation, '')) LIKE '%sembagi%'
          OR lower(COALESCE(subchapter, '')) LIKE '%sembagi%'`
    )
    .get() as { c: number };
  assert.equal(qCount.c, 0, 'No question text should contain SEMBAGI');
});

test('no user-visible SEMBAGI text exists in frontend components or AuthScreen copy', () => {
  const roots = ['src/components', 'index.html', 'metadata.json'];
  const matches: string[] = [];

  const scan = (target: string) => {
    const stat = fs.statSync(target);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(target)) {
        scan(path.join(target, entry));
      }
      return;
    }
    const content = fs.readFileSync(target, 'utf8');
    if (/sembagi/i.test(content)) {
      matches.push(target);
    }
  };

  for (const root of roots) {
    if (fs.existsSync(root)) scan(root);
  }

  assert.deepEqual(matches, [], `Found SEMBAGI in UI files: ${matches.join(', ')}`);

  const authContent = fs.readFileSync('src/components/auth/AuthScreen.tsx', 'utf8');
  assert.match(authContent, /GRATIS UNTUK SISWA!/);
  assert.match(authContent, /Nikmati fasilitas belajar dan latihan soal tanpa biaya\./);
  assert.match(authContent, /KHUSUS BAPAK\/IBU GURU/);
  assert.match(authContent, /INFO LAYANAN GURU/);
  assert.match(authContent, /https:\/\/lynk\.id\/paketsinau/);
  assert.match(authContent, /target="_blank"/);
  assert.match(authContent, /rel="noopener noreferrer"/);
});
