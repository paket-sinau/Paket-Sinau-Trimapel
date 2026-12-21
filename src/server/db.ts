import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { seedSembagiCurriculum } from './sembagiSeed';
import { seedMathCurriculum } from './mathSeed';
import { seedIpasCurriculum } from './ipasSeed';
import { seedTka2026ExamPackages } from './tka2026Seed';
import { seedTkaProvinsi2026ExamPackages } from './tkaProvinsi2026Seed';
import { seedTkaPaket4ExamPackages } from './tkaPaket4Seed';
import { seedTkaAsesmen1ExamPackage } from './tkaAsesmen1Seed';
import { CHAPTER_YOUTUBE_VIDEOS, MATH_CHAPTER_YOUTUBE_VIDEOS, IPAS_CHAPTER_YOUTUBE_VIDEOS } from './chapterVideos';
import { ALL_BADGE_DEFINITIONS } from './badgeSeedData';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getUploadsDir(): string {
  return UPLOADS_DIR;
}

const DB_FILE = process.env.SI_INDO_DB_PATH
  ? path.resolve(process.env.SI_INDO_DB_PATH)
  : path.join(DATA_DIR, 'si_indo.db');

export const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function newUuid(): string {
  return crypto.randomUUID();
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      npsn TEXT UNIQUE,
      address TEXT,
      city TEXT,
      province TEXT,
      phone TEXT,
      email TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('admin_master', 'guru', 'peserta_didik')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, role)
    );

    CREATE TABLE IF NOT EXISTS school_memberships (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      member_role TEXT NOT NULL CHECK (member_role IN ('guru', 'peserta_didik')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, school_id)
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      grade_level INTEGER NOT NULL DEFAULT 6,
      academic_year TEXT NOT NULL DEFAULT '2026/2027',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (school_id, name, academic_year)
    );

    CREATE TABLE IF NOT EXISTS teacher_assignments (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      subject_name TEXT NOT NULL DEFAULT 'Bahasa Indonesia',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (teacher_id, school_id, class_id)
    );

    CREATE TABLE IF NOT EXISTS student_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
      nisn TEXT,
      grade_label TEXT,
      daily_streak INTEGER NOT NULL DEFAULT 0,
      last_study_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      subject TEXT NOT NULL DEFAULT 'bahasa_indonesia' CHECK (subject IN ('bahasa_indonesia', 'matematika', 'ipas')),
      order_index INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      subtitle TEXT,
      description TEXT,
      mastery_topic_key TEXT,
      video_url TEXT,
      video_title TEXT,
      is_published INTEGER NOT NULL DEFAULT 0,
      deleted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS learning_materials (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      subchapter_title TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 1,
      explanation TEXT,
      key_points TEXT NOT NULL DEFAULT '[]',
      examples TEXT NOT NULL DEFAULT '[]',
      summary TEXT,
      keywords TEXT NOT NULL DEFAULT '[]',
      video_url TEXT,
      illustration_url TEXT,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS material_files (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      material_id TEXT REFERENCES learning_materials(id) ON DELETE SET NULL,
      file_name TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL DEFAULT 0,
      storage_path TEXT NOT NULL,
      uploaded_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      chapter_id TEXT REFERENCES chapters(id) ON DELETE SET NULL,
      subchapter TEXT,
      question_type TEXT NOT NULL CHECK (question_type IN ('pg', 'mcma', 'kategorisasi')),
      difficulty TEXT NOT NULL DEFAULT 'sedang' CHECK (difficulty IN ('mudah', 'sedang', 'sulit')),
      prompt_text TEXT NOT NULL,
      reading_passage TEXT,
      image_url TEXT,
      supporting_table TEXT,
      scoring_rule TEXT NOT NULL DEFAULT 'exact' CHECK (scoring_rule IN ('exact', 'partial')),
      explanation TEXT,
      is_practice_question INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS question_options (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      option_key TEXT NOT NULL,
      option_text TEXT NOT NULL,
      image_url TEXT,
      is_correct INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS question_categories (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      item_text TEXT NOT NULL,
      image_url TEXT,
      correct_category TEXT NOT NULL,
      available_categories TEXT NOT NULL DEFAULT '[]',
      order_index INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS exam_packages (
      id TEXT PRIMARY KEY,
      subject TEXT NOT NULL DEFAULT 'bahasa_indonesia' CHECK (subject IN ('bahasa_indonesia', 'matematika', 'ipas')),
      title TEXT NOT NULL,
      description TEXT,
      instructions TEXT,
      category TEXT NOT NULL DEFAULT 'Simulasi TKA',
      duration_minutes INTEGER NOT NULL DEFAULT 75,
      start_at TEXT,
      end_at TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'aktif', 'selesai', 'arsip')),
      randomize_questions INTEGER NOT NULL DEFAULT 0,
      randomize_options INTEGER NOT NULL DEFAULT 0,
      allow_review_after_submit INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      deleted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exam_package_questions (
      id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL REFERENCES exam_packages(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL DEFAULT 1,
      weight REAL NOT NULL DEFAULT 1.0,
      UNIQUE (package_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS exam_assignments (
      id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL REFERENCES exam_packages(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      assigned_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      due_at TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exam_sessions (
      id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL REFERENCES exam_packages(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
      question_order TEXT NOT NULL DEFAULT '[]',
      flagged_questions TEXT NOT NULL DEFAULT '[]',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      submitted_at TEXT,
      duration_seconds INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS student_answers (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES exam_sessions(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      answer_payload TEXT NOT NULL,
      is_correct INTEGER,
      score_earned REAL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (session_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'belum_dipelajari' CHECK (status IN ('belum_dipelajari', 'sedang_dipelajari', 'sudah_dipelajari', 'sudah_menguasai')),
      material_read INTEGER NOT NULL DEFAULT 0,
      mastery_percent INTEGER NOT NULL DEFAULT 0,
      best_score INTEGER NOT NULL DEFAULT 0,
      attempts_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (student_id, chapter_id)
    );

    CREATE TABLE IF NOT EXISTS chapter_attempts (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      score INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      answers_detail TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exam_results (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL UNIQUE REFERENCES exam_sessions(id) ON DELETE CASCADE,
      package_id TEXT NOT NULL REFERENCES exam_packages(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      score REAL NOT NULL,
      correct_count INTEGER NOT NULL,
      wrong_count INTEGER NOT NULL,
      unanswered_count INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      percentage REAL NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      subject TEXT NOT NULL DEFAULT 'bahasa_indonesia',
      order_index INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      criteria_text TEXT NOT NULL,
      color_theme TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_badges (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
      awarded_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (student_id, badge_id)
    );

    CREATE TABLE IF NOT EXISTS activity_schedules (
      id TEXT PRIMARY KEY,
      school_id TEXT REFERENCES schools(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      activity_type TEXT NOT NULL CHECK (activity_type IN ('pembelajaran', 'latihan', 'ujian', 'pengumuman')),
      activity_date TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      description TEXT,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      school_id TEXT REFERENCES schools(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'penting')),
      is_published INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      school_id TEXT REFERENCES schools(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exam_tokens (
      id TEXT PRIMARY KEY,
      token_code TEXT NOT NULL UNIQUE,
      description TEXT,
      package_id TEXT REFERENCES exam_packages(id) ON DELETE CASCADE,
      max_uses INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_package_unlocks (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      token_id TEXT REFERENCES exam_tokens(id) ON DELETE SET NULL,
      package_id TEXT REFERENCES exam_packages(id) ON DELETE CASCADE,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_memberships_school ON school_memberships(school_id, user_id);
    CREATE INDEX IF NOT EXISTS idx_student_profiles_school ON student_profiles(school_id, class_id);
    CREATE INDEX IF NOT EXISTS idx_classes_school ON classes(school_id);
    CREATE INDEX IF NOT EXISTS idx_learning_progress_school_student ON learning_progress(school_id, student_id);
    CREATE INDEX IF NOT EXISTS idx_chapter_attempts_school_student ON chapter_attempts(school_id, student_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_exam_results_school_student ON exam_results(school_id, student_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_exam_sessions_student ON exam_sessions(student_id, package_id);
    CREATE INDEX IF NOT EXISTS idx_questions_chapter_active ON questions(chapter_id, is_active);
    CREATE INDEX IF NOT EXISTS idx_activity_logs_school_time ON activity_logs(school_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_student_unlocks_student ON student_package_unlocks(student_id, package_id);
  `);

  ensureExamPackageColumns();
  ensureChapterColumns();
  ensureQuestionOptionColumns();
  ensureQuestionCategoryColumns();
  ensureBadgeColumns();
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_chapters_subject_order ON chapters(subject, order_index);
    CREATE INDEX IF NOT EXISTS idx_exam_packages_subject_status ON exam_packages(subject, status);
    CREATE INDEX IF NOT EXISTS idx_badges_subject_order ON badges(subject, order_index);
  `);
  seedRequiredStaticDefinitions();
  seedSembagiCurriculum();
  migrateTokenAndFreeExamSetup();
  seedMathCurriculum();
  seedIpasCurriculum();
  seedTka2026ExamPackages();
  seedTkaProvinsi2026ExamPackages();
  seedTkaPaket4ExamPackages();
  seedTkaAsesmen1ExamPackage();
  migrateTkaExamDurationsTo75();
  migrateFreeTkaPackagesAndRemoveSembagi();
  syncChapterYoutubeVideos();
}

function ensureExamPackageColumns(): void {
  const cols = db.prepare(`PRAGMA table_info(exam_packages)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  if (!existing.has('access_mode')) {
    db.exec(`ALTER TABLE exam_packages ADD COLUMN access_mode TEXT NOT NULL DEFAULT 'gratis'`);
  }
  if (!existing.has('max_attempts')) {
    db.exec(`ALTER TABLE exam_packages ADD COLUMN max_attempts INTEGER`);
  }
  if (!existing.has('is_global')) {
    db.exec(`ALTER TABLE exam_packages ADD COLUMN is_global INTEGER NOT NULL DEFAULT 0`);
  }
  if (!existing.has('subject')) {
    db.exec(`ALTER TABLE exam_packages ADD COLUMN subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'`);
  }
}

function ensureChapterColumns(): void {
  const cols = db.prepare(`PRAGMA table_info(chapters)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  if (!existing.has('video_url')) {
    db.exec(`ALTER TABLE chapters ADD COLUMN video_url TEXT`);
  }
  if (!existing.has('video_title')) {
    db.exec(`ALTER TABLE chapters ADD COLUMN video_title TEXT`);
  }
  if (!existing.has('subject')) {
    db.exec(`ALTER TABLE chapters ADD COLUMN subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'`);
  }
}

function ensureQuestionOptionColumns(): void {
  const cols = db.prepare(`PRAGMA table_info(question_options)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  if (!existing.has('image_url')) {
    db.exec(`ALTER TABLE question_options ADD COLUMN image_url TEXT`);
  }
}

function ensureQuestionCategoryColumns(): void {
  const cols = db.prepare(`PRAGMA table_info(question_categories)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  if (!existing.has('image_url')) {
    db.exec(`ALTER TABLE question_categories ADD COLUMN image_url TEXT`);
  }
}

function ensureBadgeColumns(): void {
  const cols = db.prepare(`PRAGMA table_info(badges)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  if (!existing.has('subject')) {
    db.exec(`ALTER TABLE badges ADD COLUMN subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'`);
  }
}

function syncChapterYoutubeVideos(): void {
  const tx = db.transaction(() => {
    const updateChapter = db.prepare(
      `UPDATE chapters
       SET video_url = COALESCE(NULLIF(trim(video_url), ''), ?),
           video_title = COALESCE(NULLIF(trim(video_title), ''), ?),
           updated_at = datetime('now')
       WHERE order_index = ? AND subject = ? AND deleted_at IS NULL`
    );

    const updateMaterial = db.prepare(
      `UPDATE learning_materials
       SET video_url = COALESCE(NULLIF(trim(video_url), ''), ?),
           updated_at = datetime('now')
       WHERE chapter_id IN (SELECT id FROM chapters WHERE order_index = ? AND subject = ? AND deleted_at IS NULL)`
    );

    const subjectSets: Array<[string, ReadonlyArray<{ orderIndex: number; videoUrl: string; videoTitle: string }>]> = [
      ['bahasa_indonesia', CHAPTER_YOUTUBE_VIDEOS],
      ['matematika', MATH_CHAPTER_YOUTUBE_VIDEOS],
      ['ipas', IPAS_CHAPTER_YOUTUBE_VIDEOS],
    ];

    for (const [subject, entries] of subjectSets) {
      for (const entry of entries) {
        updateChapter.run(entry.videoUrl, entry.videoTitle, entry.orderIndex, subject);
        updateMaterial.run(entry.videoUrl, entry.orderIndex, subject);
      }
    }
  });

  tx();
}

function migrateTokenAndFreeExamSetup(): void {
  const alreadyMigrated = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'token_gate_migrated_v1'`)
    .get();
  if (alreadyMigrated) return;

  const tx = db.transaction(() => {
    // Set initial Bahasa Indonesia TKA packages as globally visible (later unlocked via paketsinau_free_tka_no_sembagi_v1)
    db.prepare(
      `UPDATE exam_packages
       SET access_mode = 'token', is_global = 1
       WHERE deleted_at IS NULL
         AND (title LIKE 'Paket TKA 1:%' OR title LIKE 'Paket TKA 2:%')`
    ).run();

    // Ensure 1 Free TKA package exists with max 5 attempts
    const existingFree = db
      .prepare(
        `SELECT id FROM exam_packages
         WHERE deleted_at IS NULL AND access_mode = 'gratis' AND max_attempts = 5
         LIMIT 1`
      )
      .get() as { id: string } | undefined;

    if (!existingFree) {
      const sampleQuestions = db
        .prepare(
          `SELECT id FROM questions
           WHERE deleted_at IS NULL AND is_active = 1
           ORDER BY created_at ASC
           LIMIT 10`
        )
        .all() as Array<{ id: string }>;

      if (sampleQuestions.length > 0) {
        const freePkgId = newUuid();
        db.prepare(
          `INSERT INTO exam_packages (id, title, description, instructions, category, duration_minutes, status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, max_attempts, is_global)
           VALUES (?, ?, ?, ?, ?, ?, 'aktif', 0, 0, 1, 'gratis', 5, 1)`
        ).run(
          freePkgId,
          'Paket TKA Gratis: Latihan Perdana Bahasa Indonesia',
          'Paket coba gratis berisi 10 soal pilihan (PG, MCMA, Kategorisasi) yang dapat dikerjakan hingga 5 kali kesempatan.',
          'Ini adalah paket latihan TKA gratis yang dapat kamu kerjakan maksimal 5 kali. Bacalah setiap teks bacaan dengan teliti sebelum menjawab.',
          'Gratis 5x',
          75
        );

        const insQ = db.prepare(
          `INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`
        );
        sampleQuestions.forEach((q, idx) => {
          insQ.run(newUuid(), freePkgId, q.id, idx + 1);
        });
      }
    }

    db.prepare(`INSERT OR IGNORE INTO app_settings (key, value) VALUES ('token_gate_migrated_v1', 'true')`).run();
  });

  tx();
}

function migrateTkaExamDurationsTo75(): void {
  const alreadyMigrated = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'tka_duration_75m_migrated_v1'`)
    .get();
  if (alreadyMigrated) return;

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE exam_packages
       SET duration_minutes = 75,
           updated_at = datetime('now')
       WHERE deleted_at IS NULL
         AND subject IN ('bahasa_indonesia', 'matematika', 'ipas')
         AND duration_minutes != 75`
    ).run();
    db.prepare(
      `INSERT OR IGNORE INTO app_settings (key, value) VALUES ('tka_duration_75m_migrated_v1', 'true')`
    ).run();
  });

  tx();
}

function cleanSembagiLabel(value: string): string {
  return value
    .replace(/\s*\(\s*SEMBAGI(?:\s+\d{4}(?:\/\d{4})?)?\s*\)/gi, '')
    .replace(/\bSEMBAGI\b\s*/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function migrateFreeTkaPackagesAndRemoveSembagi(): void {
  const alreadyMigrated = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'paketsinau_free_tka_no_sembagi_v1'`)
    .get();
  if (alreadyMigrated) return;

  const tx = db.transaction(() => {
    // 1. Update the 3 designated TKA packages to 'gratis' (unlocked globally for all students)
    // and normalize their titles without modifying questions, keys, explanations, or other packages.
    const freeTargetPackages: Array<{ matchSql: string; matchParam: string; nextTitle: string }> = [
      {
        matchSql: `title LIKE ?`,
        matchParam: 'Paket TKA 1: Pemahaman Kosakata, Informasi & Gagasan%',
        nextTitle: 'Paket TKA 1: Pemahaman Kosakata, Informasi & Gagasan',
      },
      {
        matchSql: `title LIKE ?`,
        matchParam: 'Paket TKA 2: Simulasi Lengkap TKA Bahasa Indonesia%',
        nextTitle: 'Paket TKA 2: Simulasi Lengkap TKA Bahasa Indonesia',
      },
      {
        matchSql: `title LIKE ?`,
        matchParam: 'Paket TKA Matematika 1: Bilangan, Pecahan & Pengolahan Data%',
        nextTitle: 'Paket TKA Matematika 1: Bilangan, Pecahan & Pengolahan Data',
      },
    ];

    for (const target of freeTargetPackages) {
      db.prepare(
        `UPDATE exam_packages
         SET title = ?,
             access_mode = 'gratis',
             is_global = 1,
             updated_at = datetime('now')
         WHERE deleted_at IS NULL AND ${target.matchSql}`
      ).run(target.nextTitle, target.matchParam);
    }

    // 2. Remove any remaining user-visible "SEMBAGI" text from exam packages (title, description, instructions)
    const pkgRows = db
      .prepare(
        `SELECT id, title, description, instructions
         FROM exam_packages
         WHERE lower(COALESCE(title, '')) LIKE '%sembagi%'
            OR lower(COALESCE(description, '')) LIKE '%sembagi%'
            OR lower(COALESCE(instructions, '')) LIKE '%sembagi%'`
      )
      .all() as Array<{ id: string; title: string; description: string | null; instructions: string | null }>;
    const updatePkgText = db.prepare(
      `UPDATE exam_packages SET title = ?, description = ?, instructions = ?, updated_at = datetime('now') WHERE id = ?`
    );
    for (const row of pkgRows) {
      updatePkgText.run(
        cleanSembagiLabel(row.title),
        row.description !== null ? cleanSembagiLabel(row.description) : null,
        row.instructions !== null ? cleanSembagiLabel(row.instructions) : null,
        row.id
      );
    }

    // 3. Remove any remaining user-visible "SEMBAGI" text from chapters (including soft-deleted legacy rows)
    const chapterRows = db
      .prepare(
        `SELECT id, title, subtitle, description
         FROM chapters
         WHERE lower(COALESCE(title, '')) LIKE '%sembagi%'
            OR lower(COALESCE(subtitle, '')) LIKE '%sembagi%'
            OR lower(COALESCE(description, '')) LIKE '%sembagi%'`
      )
      .all() as Array<{ id: string; title: string; subtitle: string | null; description: string | null }>;
    const updateChapterText = db.prepare(
      `UPDATE chapters SET title = ?, subtitle = ?, description = ?, updated_at = datetime('now') WHERE id = ?`
    );
    for (const row of chapterRows) {
      updateChapterText.run(
        cleanSembagiLabel(row.title),
        row.subtitle !== null ? cleanSembagiLabel(row.subtitle) : null,
        row.description !== null ? cleanSembagiLabel(row.description) : null,
        row.id
      );
    }

    // 4. Remove any remaining user-visible "SEMBAGI" text from learning materials text fields (preserve illustration_url)
    const matRows = db
      .prepare(
        `SELECT id, subchapter_title, explanation, key_points, examples, summary, keywords
         FROM learning_materials
         WHERE lower(COALESCE(subchapter_title, '')) LIKE '%sembagi%'
            OR lower(COALESCE(explanation, '')) LIKE '%sembagi%'
            OR lower(COALESCE(key_points, '')) LIKE '%sembagi%'
            OR lower(COALESCE(examples, '')) LIKE '%sembagi%'
            OR lower(COALESCE(summary, '')) LIKE '%sembagi%'
            OR lower(COALESCE(keywords, '')) LIKE '%sembagi%'`
      )
      .all() as Array<{
        id: string;
        subchapter_title: string;
        explanation: string | null;
        key_points: string | null;
        examples: string | null;
        summary: string | null;
        keywords: string | null;
      }>;
    const updateMatText = db.prepare(
      `UPDATE learning_materials
       SET subchapter_title = ?, explanation = ?, key_points = ?, examples = ?, summary = ?, keywords = ?, updated_at = datetime('now')
       WHERE id = ?`
    );
    for (const row of matRows) {
      updateMatText.run(
        cleanSembagiLabel(row.subchapter_title),
        row.explanation !== null ? cleanSembagiLabel(row.explanation) : null,
        row.key_points !== null ? cleanSembagiLabel(row.key_points) : null,
        row.examples !== null ? cleanSembagiLabel(row.examples) : null,
        row.summary !== null ? cleanSembagiLabel(row.summary) : null,
        row.keywords !== null ? cleanSembagiLabel(row.keywords) : null,
        row.id
      );
    }

    // 5. Remove legacy test artifact wording containing "sembagi" in activity_logs.details
    const logRows = db
      .prepare(`SELECT id, details FROM activity_logs WHERE lower(COALESCE(details, '')) LIKE '%sembagi%'`)
      .all() as Array<{ id: string; details: string }>;
    const updateLog = db.prepare(`UPDATE activity_logs SET details = ? WHERE id = ?`);
    for (const row of logRows) {
      updateLog.run(row.details.replace(/\.sembagi/gi, '').replace(/sembagi/gi, '').trim(), row.id);
    }

    db.prepare(
      `INSERT OR IGNORE INTO app_settings (key, value) VALUES ('paketsinau_free_tka_no_sembagi_v1', 'true')`
    ).run();
  });

  tx();
}

function seedRequiredStaticDefinitions(): void {
  const subjectDefinitions: Array<[string, string, string]> = [
    [
      'BINDO-SD',
      'Bahasa Indonesia SD',
      'Persiapan Tes Kemampuan Akademik (TKA) Bahasa Indonesia Sekolah Dasar',
    ],
    [
      'MTK-SD',
      'Matematika SD',
      'Persiapan Tes Kemampuan Akademik (TKA) Matematika Sekolah Dasar',
    ],
    [
      'IPAS-SD',
      'IPAS SD',
      'Persiapan Tes Kemampuan Akademik (TKA) Ilmu Pengetahuan Alam dan Sosial Sekolah Dasar',
    ],
  ];

  const findSubject = db.prepare('SELECT id FROM subjects WHERE code = ?');
  const insertSubject = db.prepare('INSERT INTO subjects (id, code, name, description) VALUES (?, ?, ?, ?)');
  for (const [code, name, description] of subjectDefinitions) {
    if (!findSubject.get(code)) {
      insertSubject.run(newUuid(), code, name, description);
    }
  }

  const insertBadge = db.prepare(`
    INSERT INTO badges (id, code, subject, order_index, name, description, criteria_text, color_theme, icon_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (code) DO UPDATE SET
      subject = excluded.subject,
      order_index = excluded.order_index,
      criteria_text = excluded.criteria_text,
      color_theme = excluded.color_theme,
      icon_name = excluded.icon_name
  `);
  for (const badge of ALL_BADGE_DEFINITIONS) {
    insertBadge.run(
      newUuid(),
      badge.code,
      badge.subject,
      badge.orderIndex,
      badge.name,
      badge.description,
      badge.criteriaText,
      badge.colorTheme,
      badge.iconName
    );
  }

  const upsertSetting = db.prepare(`
    INSERT INTO app_settings (key, value) VALUES (?, ?)
    ON CONFLICT (key) DO NOTHING
  `);
  upsertSetting.run('platform_name', JSON.stringify('PAKET SINAU'));
  db.prepare(`UPDATE app_settings SET value = ? WHERE key = 'platform_name' AND value IN (?, ?)`).run(
    JSON.stringify('PAKET SINAU'),
    JSON.stringify('Si INDO – by Paket Sinau'),
    JSON.stringify('Si INDO')
  );
  const newTagline = 'Belajar dengan Semangat, Raih Masa Depan yang Hebat!';
  const newMotivations = [
    'Setiap langkah belajar adalah bekal menuju keberhasilan. Teruslah berusaha, berani mencoba, dan jangan mudah menyerah. Kuasai Bahasa Indonesia, Matematika, dan IPAS dengan penuh semangat. Percayalah, setiap usaha yang kamu lakukan hari ini akan membawamu semakin dekat dengan cita-cita. Kamu pasti bisa menjadi generasi hebat!',
  ];

  upsertSetting.run('tagline', JSON.stringify(newTagline));
  db.prepare(`UPDATE app_settings SET value = ? WHERE key = 'tagline' AND value = ?`).run(
    JSON.stringify(newTagline),
    JSON.stringify('Belajar Bahasa Indonesia, Berlatih dengan Gembira, Siap Menghadapi TKA.')
  );

  upsertSetting.run('daily_motivations', JSON.stringify(newMotivations));
  const legacyMotivations = [
    'Setiap halaman yang kamu baca membawamu selangkah lebih dekat menuju impian.',
    'Membaca adalah jendela dunia, menulis adalah jejak karyamu.',
    'Tidak ada soal yang terlalu sulit jika kita berlatih dengan gembira.',
    'Kata-kata yang baik mencerminkan pikiran yang jernih. Semangat belajar!',
  ];
  db.prepare(`UPDATE app_settings SET value = ? WHERE key = 'daily_motivations' AND value = ?`).run(
    JSON.stringify(newMotivations),
    JSON.stringify(legacyMotivations)
  );
  upsertSetting.run('lynk_id_url', JSON.stringify('https://lynk.id'));
  upsertSetting.run('promo_banner_text', JSON.stringify('Promo Semua Paket Soal Senilai 20.000'));
  upsertSetting.run('support_banner_title', JSON.stringify('Apresiasi Karya, Dukung Pendidikan!'));
  upsertSetting.run(
    'support_banner_description',
    JSON.stringify(
      'Paket Sinau hadir untuk membantu siswa belajar dan berlatih secara lebih mudah. Jika aplikasi ini memberikan manfaat bagi Anda, dukungan dan apresiasi sukarela dari Anda akan menjadi penyemangat bagi kami untuk terus mengembangkan fitur, menghadirkan materi berkualitas, dan memberikan manfaat pendidikan yang lebih luas.'
    )
  );
  upsertSetting.run('support_banner_button_text', JSON.stringify('BERIKAN DUKUNGAN'));
  upsertSetting.run('support_banner_url', JSON.stringify('https://lynk.id/paketsinau'));
  upsertSetting.run('support_banner_visible', JSON.stringify(true));
}

export function writeActivityLog(params: {
  userId: string | null;
  schoolId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown> | string | null;
}): void {
  const detailsStr =
    params.details == null
      ? null
      : typeof params.details === 'string'
        ? params.details
        : JSON.stringify(params.details);
  db.prepare(
    `INSERT INTO activity_logs (id, user_id, school_id, action, entity_type, entity_id, details)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    newUuid(),
    params.userId,
    params.schoolId,
    params.action,
    params.entityType,
    params.entityId ?? null,
    detailsStr
  );
}
