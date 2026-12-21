import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { db, getUploadsDir, newUuid, writeActivityLog } from './db';
import {
  assertTenantSchoolScope,
  authRateLimiter,
  hashPassword,
  loadAuthUserById,
  requireAuth,
  requireRole,
  signFileAccess,
  signSessionToken,
  verifyFileAccess,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth';
import { syncAndEvaluateStudentBadges } from './badgeService';
import {
  buildLearningRecommendation,
  computeChapterMastery,
  deterministicShuffle,
  getScoreCategoryLabel,
  parseStudentCsv,
  scoreAssessment,
  scoreSingleQuestion,
} from '../utils/scoring';
import { toYoutubeWatchUrl } from '../utils/youtube';
import { parseTimestampMs } from '../utils/date';
import {
  formatOptionReviewLabel,
  normalizeStoredFileRef,
  validateAndNormalizeQuestionInput,
} from '../utils/questionBank';
import {
  normalizeExamPackageStatus,
  validateAndNormalizeExamPackageInput,
} from '../utils/examPackageForm';
import {
  normalizeSubjectKey,
  SUBJECT_META,
  type AnswerPayload,
  type Question,
  type QuestionCategoryItem,
  type QuestionOption,
  type SubjectKey,
  type UserRole,
} from '../types/domain';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, getUploadsDir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${newUuid()}${ALLOWED_EXTENSIONS.has(ext) ? ext : ''}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Format file tidak didukung. Gunakan PDF, DOC, DOCX, TXT, PNG, JPG, atau WEBP.'));
      return;
    }
    cb(null, true);
  },
});

function buildSignedFileUrl(storagePath: string | null): string | null {
  if (!storagePath) return null;
  if (
    storagePath.startsWith('http://') ||
    storagePath.startsWith('https://') ||
    storagePath.startsWith('/src/assets/') ||
    storagePath.startsWith('/assets/')
  ) {
    return storagePath;
  }
  const normalized = normalizeStoredFileRef(storagePath) || storagePath;
  const { exp, sig } = signFileAccess(normalized, 7200);
  return `/api/files/view/${encodeURIComponent(normalized)}?exp=${exp}&sig=${sig}`;
}

function getAppSettingsMap(): Record<string, unknown> {
  const rows = db.prepare('SELECT key, value FROM app_settings').all() as Array<{ key: string; value: string }>;
  const map: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      map[row.key] = JSON.parse(row.value);
    } catch {
      map[row.key] = row.value;
    }
  }
  return map;
}

const DEFAULT_SUPPORT_BANNER = {
  title: 'Apresiasi Karya, Dukung Pendidikan!',
  description:
    'Paket Sinau hadir untuk membantu siswa belajar dan berlatih secara lebih mudah. Jika aplikasi ini memberikan manfaat bagi Anda, dukungan dan apresiasi sukarela dari Anda akan menjadi penyemangat bagi kami untuk terus mengembangkan fitur, menghadirkan materi berkualitas, dan memberikan manfaat pendidikan yang lebih luas.',
  buttonText: 'BERIKAN DUKUNGAN',
  url: 'https://lynk.id/paketsinau',
  isVisible: true,
};

function getSupportBannerConfig(existingMap?: Record<string, unknown>) {
  const settings = existingMap ?? getAppSettingsMap();
  const title =
    typeof settings.support_banner_title === 'string' && settings.support_banner_title.trim()
      ? settings.support_banner_title.trim()
      : DEFAULT_SUPPORT_BANNER.title;
  const description =
    typeof settings.support_banner_description === 'string' && settings.support_banner_description.trim()
      ? settings.support_banner_description.trim()
      : DEFAULT_SUPPORT_BANNER.description;
  const buttonText =
    typeof settings.support_banner_button_text === 'string' && settings.support_banner_button_text.trim()
      ? settings.support_banner_button_text.trim()
      : DEFAULT_SUPPORT_BANNER.buttonText;
  const url =
    sanitizeHttpUrl(typeof settings.support_banner_url === 'string' ? settings.support_banner_url : null, DEFAULT_SUPPORT_BANNER.url) ||
    DEFAULT_SUPPORT_BANNER.url;
  const isVisible =
    typeof settings.support_banner_visible === 'boolean' ? settings.support_banner_visible : DEFAULT_SUPPORT_BANNER.isVisible;
  return { title, description, buttonText, url, isVisible };
}

function sanitizeHttpUrl(rawUrl: string | undefined | null, fallback = 'https://lynk.id'): string | null {
  if (rawUrl === undefined || rawUrl === null) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function friendlyConstraintError(err: unknown, fallback?: string): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err || '');
  const lower = msg.toLowerCase();
  if (lower.includes('unique constraint failed')) {
    if (lower.includes('profiles.username')) {
      return { status: 409, message: 'Username sudah digunakan oleh pengguna lain.' };
    }
    if (lower.includes('profiles.email')) {
      return { status: 409, message: 'Email sudah terdaftar oleh pengguna lain.' };
    }
    if (lower.includes('schools.npsn')) {
      return { status: 409, message: 'NPSN sekolah sudah terdaftar.' };
    }
    if (lower.includes('classes.school_id') || lower.includes('classes.name')) {
      return { status: 409, message: 'Nama kelas sudah ada di sekolah tersebut.' };
    }
    if (lower.includes('exam_tokens.token_code')) {
      return { status: 409, message: 'Kode token sudah ada. Gunakan kode lain.' };
    }
    return { status: 409, message: 'Data duplikat sudah terdaftar.' };
  }
  return { status: 400, message: fallback || msg || 'Permintaan tidak dapat diproses.' };
}

function parseSubjectFilter(raw: unknown): SubjectKey | null {
  if (raw === 'bahasa_indonesia' || raw === 'matematika' || raw === 'ipas') {
    return raw;
  }
  return null;
}

function resolveSubjectRecordId(subjectKey: SubjectKey): string {
  const meta = SUBJECT_META[subjectKey];
  const found = db.prepare(`SELECT id FROM subjects WHERE code = ? LIMIT 1`).get(meta.code) as
    | { id: string }
    | undefined;
  if (found) return found.id;
  const id = newUuid();
  db.prepare(`INSERT INTO subjects (id, code, name, description) VALUES (?, ?, ?, ?)`).run(
    id,
    meta.code,
    `${meta.label} SD`,
    `Persiapan Tes Kemampuan Akademik (TKA) ${meta.label} Sekolah Dasar`
  );
  return id;
}

function fetchQuestionsFull(questionIds: string[], includeKeys: boolean): Question[] {
  if (questionIds.length === 0) return [];
  const placeholders = questionIds.map(() => '?').join(',');
  const qRows = db
    .prepare(
      `SELECT q.*, c.title AS chapter_title, c.subject AS chapter_subject
       FROM questions q
       LEFT JOIN chapters c ON c.id = q.chapter_id
       WHERE q.id IN (${placeholders}) AND q.deleted_at IS NULL`
    )
    .all(...questionIds) as Array<{
    id: string;
    chapter_id: string | null;
    chapter_title: string | null;
    chapter_subject: string | null;
    subchapter: string | null;
    question_type: 'pg' | 'mcma' | 'kategorisasi';
    difficulty: 'mudah' | 'sedang' | 'sulit';
    prompt_text: string;
    reading_passage: string | null;
    image_url: string | null;
    supporting_table: string | null;
    scoring_rule: 'exact' | 'partial';
    explanation: string | null;
    is_practice_question: number;
    is_active: number;
    created_at: string;
  }>;

  const optRows = db
    .prepare(`SELECT * FROM question_options WHERE question_id IN (${placeholders}) ORDER BY order_index ASC`)
    .all(...questionIds) as Array<{
    id: string;
    question_id: string;
    option_key: string;
    option_text: string;
    image_url: string | null;
    is_correct: number;
    order_index: number;
  }>;

  const catRows = db
    .prepare(`SELECT * FROM question_categories WHERE question_id IN (${placeholders}) ORDER BY order_index ASC`)
    .all(...questionIds) as Array<{
    id: string;
    question_id: string;
    item_text: string;
    image_url: string | null;
    correct_category: string;
    available_categories: string;
    order_index: number;
  }>;

  const qMap = new Map<string, Question>();
  for (const q of qRows) {
    let supportingTable: { headers: string[]; rows: string[][] } | null = null;
    if (q.supporting_table) {
      try {
        supportingTable = JSON.parse(q.supporting_table);
      } catch {
        supportingTable = null;
      }
    }
    qMap.set(q.id, {
      id: q.id,
      chapterId: q.chapter_id,
      chapterTitle: q.chapter_title,
      subject: q.chapter_subject ? normalizeSubjectKey(q.chapter_subject) : undefined,
      subchapter: q.subchapter,
      questionType: q.question_type,
      difficulty: q.difficulty,
      promptText: q.prompt_text,
      readingPassage: q.reading_passage,
      imageUrl: buildSignedFileUrl(q.image_url),
      supportingTable,
      scoringRule: q.scoring_rule,
      explanation: includeKeys ? q.explanation : undefined,
      isPracticeQuestion: q.is_practice_question === 1,
      isActive: q.is_active === 1,
      options: [],
      categoryItems: [],
      createdAt: q.created_at,
    });
  }

  for (const o of optRows) {
    const q = qMap.get(o.question_id);
    if (!q) continue;
    const item: QuestionOption = {
      id: o.id,
      optionKey: o.option_key,
      optionText: o.option_text,
      imageUrl: buildSignedFileUrl(o.image_url),
      orderIndex: o.order_index,
      ...(includeKeys ? { isCorrect: o.is_correct === 1 } : {}),
    };
    q.options.push(item);
  }

  for (const c of catRows) {
    const q = qMap.get(c.question_id);
    if (!q) continue;
    let available: string[] = [];
    try {
      available = JSON.parse(c.available_categories);
    } catch {
      available = [];
    }
    const item: QuestionCategoryItem = {
      id: c.id,
      itemText: c.item_text,
      imageUrl: buildSignedFileUrl(c.image_url),
      availableCategories: available,
      orderIndex: c.order_index,
      ...(includeKeys ? { correctCategory: c.correct_category } : {}),
    };
    q.categoryItems.push(item);
  }

  return questionIds.map((id) => qMap.get(id)).filter((q): q is Question => Boolean(q));
}

function validateQuestionPayload(body: {
  questionType: string;
  promptText?: string;
  options?: Array<{ optionKey: string; optionText?: string; imageUrl?: string | null; isCorrect?: boolean }>;
  categoryItems?: Array<{ itemText?: string; imageUrl?: string | null; correctCategory: string; availableCategories: string[] }>;
}): string | null {
  return validateAndNormalizeQuestionInput(body).error;
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  // ==========================================
  // 1. AUTHENTICATION & FIRST-RUN BOOTSTRAP
  // ==========================================

  router.get('/auth/bootstrap-status', (_req, res) => {
    const adminExists = db
      .prepare(`SELECT 1 FROM user_roles ur JOIN profiles p ON p.id = ur.user_id WHERE ur.role = 'admin_master' AND p.deleted_at IS NULL LIMIT 1`)
      .get();
    const envConfigured = Boolean(process.env.ADMIN_MASTER_PASSWORD && process.env.ADMIN_MASTER_PASSWORD.trim().length > 0);
    const settings = getAppSettingsMap();
    res.json({
      needsAdminSetup: !adminExists && !envConfigured,
      supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
      settings,
    });
  });

  router.get('/auth/public-schools', (_req, res) => {
    const schoolRows = db
      .prepare(
        `SELECT id, name, city
         FROM schools
         WHERE deleted_at IS NULL AND is_active = 1
         ORDER BY name ASC`
      )
      .all() as Array<{ id: string; name: string; city: string | null }>;

    const classRows = db
      .prepare(
        `SELECT id, school_id, name, grade_level
         FROM classes
         WHERE is_active = 1
         ORDER BY grade_level ASC, name ASC`
      )
      .all() as Array<{ id: string; school_id: string; name: string; grade_level: number }>;

    res.json({
      schools: schoolRows.map((s) => ({
        id: s.id,
        name: s.name,
        city: s.city,
        classes: classRows
          .filter((c) => c.school_id === s.id)
          .map((c) => ({ id: c.id, name: c.name, gradeLevel: c.grade_level })),
      })),
    });
  });

  router.post('/auth/register-student', authRateLimiter, (req, res) => {
    const {
      fullName,
      username,
      password,
      email,
      nisn,
      schoolId,
      newSchoolName,
      classId,
      className,
    } = req.body as {
      fullName?: string;
      username?: string;
      password?: string;
      email?: string;
      nisn?: string;
      schoolId?: string;
      newSchoolName?: string;
      classId?: string;
      className?: string;
    };

    if (!fullName?.trim() || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Nama lengkap minimal 2 karakter wajib diisi.' });
      return;
    }

    const cleanUsername = (username || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{4,32}$/.test(cleanUsername)) {
      res.status(400).json({ error: 'Username harus 4–32 karakter (huruf kecil, angka, titik, garis bawah, atau tanda hubung).' });
      return;
    }

    if (!password || password.length < 6) {
      res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
      return;
    }

    const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Format email tidak valid.' });
      return;
    }

    const useExistingSchool = Boolean(schoolId && schoolId.trim() && schoolId !== '__new__');
    const cleanNewSchool = newSchoolName?.trim() || '';
    if (!useExistingSchool && cleanNewSchool.length < 3) {
      res.status(400).json({ error: 'Pilih sekolah atau tuliskan nama sekolah baru (minimal 3 karakter).' });
      return;
    }

    const dupUser = db
      .prepare(
        `SELECT id FROM profiles
         WHERE lower(username) = ? OR (? IS NOT NULL AND lower(email) = ?)
         LIMIT 1`
      )
      .get(cleanUsername, cleanEmail, cleanEmail) as { id: string } | undefined;

    if (dupUser) {
      res.status(409).json({ error: 'Username atau email sudah digunakan oleh akun lain.' });
      return;
    }

    const userId = newUuid();
    let resolvedSchoolId = '';
    let resolvedSchoolName = '';

    try {
      const tx = db.transaction(() => {
        if (useExistingSchool) {
          const existingSchool = db
            .prepare(`SELECT id, name FROM schools WHERE id = ? AND deleted_at IS NULL AND is_active = 1 LIMIT 1`)
            .get(schoolId!.trim()) as { id: string; name: string } | undefined;
          if (!existingSchool) {
            throw new Error('Sekolah yang dipilih tidak ditemukan atau sedang nonaktif.');
          }
          resolvedSchoolId = existingSchool.id;
          resolvedSchoolName = existingSchool.name;
        } else {
          const byName = db
            .prepare(`SELECT id, name, is_active FROM schools WHERE lower(name) = lower(?) AND deleted_at IS NULL LIMIT 1`)
            .get(cleanNewSchool) as { id: string; name: string; is_active: number } | undefined;

          if (byName) {
            if (byName.is_active !== 1) {
              throw new Error('Sekolah tersebut sedang dinonaktifkan oleh Admin.');
            }
            resolvedSchoolId = byName.id;
            resolvedSchoolName = byName.name;
          } else {
            resolvedSchoolId = newUuid();
            resolvedSchoolName = cleanNewSchool;
            db.prepare(
              `INSERT INTO schools (id, name, is_active) VALUES (?, ?, 1)`
            ).run(resolvedSchoolId, resolvedSchoolName);
            db.prepare(
              `INSERT INTO classes (id, school_id, name, grade_level) VALUES (?, ?, '6A', 6)`
            ).run(newUuid(), resolvedSchoolId);
          }
        }

        let resolvedClassId: string | null = null;
        if (classId && classId.trim()) {
          const validClass = db
            .prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ? AND is_active = 1`)
            .get(classId.trim(), resolvedSchoolId) as { id: string } | undefined;
          if (validClass) resolvedClassId = validClass.id;
        }

        if (!resolvedClassId && className?.trim()) {
          const cleanClass = className.trim();
          const matchedClass = db
            .prepare(`SELECT id FROM classes WHERE school_id = ? AND lower(name) = lower(?) LIMIT 1`)
            .get(resolvedSchoolId, cleanClass) as { id: string } | undefined;
          if (matchedClass) {
            resolvedClassId = matchedClass.id;
          } else {
            resolvedClassId = newUuid();
            const gradeMatch = cleanClass.match(/\d+/);
            const gradeNum = gradeMatch ? Math.min(6, Math.max(1, Number(gradeMatch[0]))) : 6;
            db.prepare(
              `INSERT INTO classes (id, school_id, name, grade_level) VALUES (?, ?, ?, ?)`
            ).run(resolvedClassId, resolvedSchoolId, cleanClass, gradeNum);
          }
        }

        if (!resolvedClassId) {
          const fallbackClass = db
            .prepare(`SELECT id FROM classes WHERE school_id = ? AND is_active = 1 ORDER BY grade_level ASC, name ASC LIMIT 1`)
            .get(resolvedSchoolId) as { id: string } | undefined;
          if (fallbackClass) {
            resolvedClassId = fallbackClass.id;
          } else {
            resolvedClassId = newUuid();
            db.prepare(`INSERT INTO classes (id, school_id, name, grade_level) VALUES (?, ?, '6A', 6)`).run(
              resolvedClassId,
              resolvedSchoolId
            );
          }
        }

        db.prepare(
          `INSERT INTO profiles (id, username, email, full_name, password_hash, is_active)
           VALUES (?, ?, ?, ?, ?, 1)`
        ).run(userId, cleanUsername, cleanEmail, fullName.trim(), hashPassword(password));

        // Strictly force 'peserta_didik' role regardless of any extra request payload fields
        db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'peserta_didik')`).run(newUuid(), userId);

        db.prepare(
          `INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active)
           VALUES (?, ?, ?, 'peserta_didik', 1)`
        ).run(newUuid(), userId, resolvedSchoolId);

        db.prepare(
          `INSERT INTO student_profiles (id, user_id, school_id, class_id, nisn)
           VALUES (?, ?, ?, ?, ?)`
        ).run(newUuid(), userId, resolvedSchoolId, resolvedClassId, nisn?.trim() || null);

        writeActivityLog({
          userId,
          schoolId: resolvedSchoolId,
          action: 'student_self_register',
          entityType: 'profiles',
          entityId: userId,
          details: { username: cleanUsername, schoolName: resolvedSchoolName },
        });
      });

      tx();
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
      return;
    }

    const user = loadAuthUserById(userId);
    if (!user) {
      res.status(500).json({ error: 'Gagal memuat profil siswa setelah pendaftaran.' });
      return;
    }
    const token = signSessionToken(user.id, 'peserta_didik');
    res.status(201).json({ token, user });
  });

  router.post('/auth/bootstrap-admin', authRateLimiter, (req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_MASTER_PASSWORD && process.env.ADMIN_MASTER_PASSWORD.trim().length > 0);
    const existingAdmin = db
      .prepare(`SELECT 1 FROM user_roles ur JOIN profiles p ON p.id = ur.user_id WHERE ur.role = 'admin_master' AND p.deleted_at IS NULL LIMIT 1`)
      .get();

    if (existingAdmin || envConfigured) {
      res.status(409).json({ error: 'Akun Admin Master sudah dikonfigurasi.' });
      return;
    }

    const { fullName, username, email, password } = req.body as {
      fullName?: string;
      username?: string;
      email?: string;
      password?: string;
    };

    if (!fullName?.trim() || !username?.trim() || !password || password.length < 6) {
      res.status(400).json({ error: 'Nama lengkap, username, dan password (min. 6 karakter) wajib diisi.' });
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    const userId = newUuid();

    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO profiles (id, username, email, full_name, password_hash, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`
      ).run(userId, cleanUsername, email?.trim() || null, fullName.trim(), hashPassword(password));

      db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin_master')`).run(newUuid(), userId);

      writeActivityLog({
        userId,
        schoolId: null,
        action: 'bootstrap_admin_master',
        entityType: 'profiles',
        entityId: userId,
        details: { username: cleanUsername },
      });
    });

    try {
      tx();
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
      return;
    }

    const user = loadAuthUserById(userId);
    const token = signSessionToken(userId, 'admin_master');
    res.status(201).json({ token, user });
  });

  router.post('/auth/login', authRateLimiter, (req, res) => {
    const { identifier, password } = req.body as { identifier?: string; password?: string };
    if (!identifier?.trim() || !password) {
      res.status(400).json({ error: 'Username/email dan password wajib diisi.' });
      return;
    }

    const cleanId = identifier.trim().toLowerCase();
    const envAdminPass = process.env.ADMIN_MASTER_PASSWORD?.trim();

    // If ADMIN_MASTER_PASSWORD is configured in environment and user signs in as 'admin'
    if (envAdminPass && (cleanId === 'admin' || cleanId === 'admin_master')) {
      if (password !== envAdminPass) {
        res.status(401).json({ error: 'Username atau password salah.' });
        return;
      }
      let adminRow = db
        .prepare(
          `SELECT p.id FROM profiles p
           JOIN user_roles ur ON ur.user_id = p.id
           WHERE ur.role = 'admin_master' AND p.deleted_at IS NULL LIMIT 1`
        )
        .get() as { id: string } | undefined;

      if (!adminRow) {
        const adminId = newUuid();
        db.prepare(
          `INSERT INTO profiles (id, username, email, full_name, password_hash, is_active)
           VALUES (?, 'admin', NULL, 'Admin Master PAKET SINAU', ?, 1)`
        ).run(adminId, hashPassword(envAdminPass));
        db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin_master')`).run(newUuid(), adminId);
        adminRow = { id: adminId };
      }

      const user = loadAuthUserById(adminRow.id);
      if (!user) {
        res.status(403).json({ error: 'Akun Admin Master tidak aktif.' });
        return;
      }
      const token = signSessionToken(user.id, user.role);
      writeActivityLog({ userId: user.id, schoolId: null, action: 'login', entityType: 'auth', entityId: user.id });
      res.json({ token, user });
      return;
    }

    const row = db
      .prepare(
        `SELECT p.id, p.password_hash, p.is_active, p.deleted_at, ur.role
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id
         WHERE (lower(p.username) = ? OR lower(p.email) = ?) AND p.deleted_at IS NULL
         LIMIT 1`
      )
      .get(cleanId, cleanId) as
      | { id: string; password_hash: string; is_active: number; role: UserRole }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Username/email atau password salah.' });
      return;
    }

    if (row.is_active !== 1) {
      res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan. Hubungi guru atau admin.' });
      return;
    }

    const user = loadAuthUserById(row.id);
    if (!user) {
      res.status(403).json({ error: 'Sekolah Anda tidak aktif atau belum terhubung.' });
      return;
    }

    const token = signSessionToken(user.id, user.role);
    writeActivityLog({ userId: user.id, schoolId: user.schoolId, action: 'login', entityType: 'auth', entityId: user.id });
    res.json({ token, user });
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const settings = getAppSettingsMap();
    res.json({
      user: {
        ...req.user,
        avatarUrl: buildSignedFileUrl(req.user?.avatarUrl ?? null),
      },
      settings,
    });
  });

  router.patch('/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { fullName, email, avatarUrl, nisn, classId } = req.body as {
      fullName?: string;
      email?: string | null;
      avatarUrl?: string | null;
      nisn?: string | null;
      classId?: string | null;
    };

    if (!fullName?.trim()) {
      res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
      return;
    }

    // Never allow schoolId or role change here
    if ('schoolId' in req.body && req.body.schoolId !== user.schoolId) {
      writeActivityLog({
        userId: user.id,
        schoolId: user.schoolId,
        action: 'blocked_school_mutation_attempt',
        entityType: 'security',
      });
      res.status(403).json({ error: 'Perpindahan sekolah hanya dapat dilakukan oleh Admin Master.' });
      return;
    }

    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE profiles
         SET full_name = ?, email = ?, avatar_url = COALESCE(?, avatar_url), updated_at = datetime('now')
         WHERE id = ?`
      ).run(fullName.trim(), email?.trim() || null, avatarUrl ?? null, user.id);

      if (user.role === 'peserta_didik' && user.schoolId) {
        const hasNisn = Object.prototype.hasOwnProperty.call(req.body, 'nisn');
        const hasClassId = Object.prototype.hasOwnProperty.call(req.body, 'classId');
        const normalizedClassId = hasClassId ? (classId ? String(classId).trim() : null) : undefined;
        if (normalizedClassId) {
          const validClass = db
            .prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`)
            .get(normalizedClassId, user.schoolId);
          if (!validClass) {
            throw new Error('Kelas tidak valid untuk sekolah Anda.');
          }
        }
        if (hasNisn || hasClassId) {
          const setClauses: string[] = [`updated_at = datetime('now')`];
          const params: unknown[] = [];
          if (hasNisn) {
            setClauses.push(`nisn = ?`);
            params.push(nisn && String(nisn).trim() ? String(nisn).trim() : null);
          }
          if (hasClassId) {
            setClauses.push(`class_id = ?`);
            params.push(normalizedClassId ?? null);
          }
          params.push(user.id, user.schoolId);
          db.prepare(
            `UPDATE student_profiles
             SET ${setClauses.join(', ')}
             WHERE user_id = ? AND school_id = ?`
          ).run(...params);
        }
      }
    });

    try {
      tx();
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
      return;
    }

    const updated = loadAuthUserById(user.id);
    res.json({
      user: updated ? { ...updated, avatarUrl: buildSignedFileUrl(updated.avatarUrl) } : null,
    });
  });

  router.post('/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'Password lama dan password baru (min. 6 karakter) wajib diisi.' });
      return;
    }
    const row = db.prepare(`SELECT password_hash FROM profiles WHERE id = ?`).get(user.id) as { password_hash: string } | undefined;
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      res.status(400).json({ error: 'Password saat ini tidak sesuai.' });
      return;
    }
    db.prepare(`UPDATE profiles SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      hashPassword(newPassword),
      user.id
    );
    writeActivityLog({ userId: user.id, schoolId: user.schoolId, action: 'change_password', entityType: 'profiles', entityId: user.id });
    res.json({ success: true });
  });

  // ==========================================
  // 2. FILE UPLOAD & SIGNED FILE STREAMING
  // ==========================================

  router.post('/files/upload', requireAuth, upload.single('file'), (req: AuthenticatedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }
    const { chapterId, materialId } = req.body as { chapterId?: string; materialId?: string };

    let fileRecordId: string | null = null;
    if (chapterId && req.user!.role === 'admin_master') {
      fileRecordId = newUuid();
      db.prepare(
        `INSERT INTO material_files (id, chapter_id, material_id, file_name, file_type, file_size_bytes, storage_path, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        fileRecordId,
        chapterId,
        materialId || null,
        file.originalname,
        file.mimetype || path.extname(file.originalname),
        file.size,
        file.filename,
        req.user!.id
      );
      writeActivityLog({
        userId: req.user!.id,
        schoolId: null,
        action: 'upload_material_file',
        entityType: 'material_files',
        entityId: fileRecordId,
        details: { fileName: file.originalname, chapterId },
      });
    }

    res.status(201).json({
      id: fileRecordId,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSizeBytes: file.size,
      storagePath: file.filename,
      publicUrl: buildSignedFileUrl(file.filename),
    });
  });

  router.get('/files/view/:filename', (req, res) => {
    const filename = req.params.filename;
    const exp = String(req.query.exp || '');
    const sig = String(req.query.sig || '');
    if (!verifyFileAccess(filename, exp, sig)) {
      res.status(403).json({ error: 'Tautan berkas kedaluwarsa atau tidak valid.' });
      return;
    }
    const baseDir = getUploadsDir();
    const resolved = path.resolve(baseDir, path.basename(filename));
    if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // ==========================================
  // 3. ADMIN MASTER ROUTES
  // ==========================================

  router.get('/admin/stats', requireAuth, requireRole('admin_master'), (_req, res) => {
    const schoolsCount = (db.prepare(`SELECT COUNT(*) AS c FROM schools WHERE deleted_at IS NULL`).get() as { c: number }).c;
    const teachersCount = (
      db.prepare(`SELECT COUNT(*) AS c FROM user_roles ur JOIN profiles p ON p.id = ur.user_id WHERE ur.role = 'guru' AND p.deleted_at IS NULL`).get() as { c: number }
    ).c;
    const studentsCount = (
      db.prepare(`SELECT COUNT(*) AS c FROM user_roles ur JOIN profiles p ON p.id = ur.user_id WHERE ur.role = 'peserta_didik' AND p.deleted_at IS NULL`).get() as { c: number }
    ).c;
    const materialsCount = (db.prepare(`SELECT COUNT(*) AS c FROM learning_materials`).get() as { c: number }).c;
    const chaptersCount = (db.prepare(`SELECT COUNT(*) AS c FROM chapters WHERE deleted_at IS NULL`).get() as { c: number }).c;
    const packagesCount = (db.prepare(`SELECT COUNT(*) AS c FROM exam_packages WHERE deleted_at IS NULL`).get() as { c: number }).c;
    const questionsCount = (db.prepare(`SELECT COUNT(*) AS c FROM questions WHERE deleted_at IS NULL`).get() as { c: number }).c;

    const attemptTotals = db
      .prepare(`SELECT COALESCE(SUM(total_questions), 0) AS q_sum, COUNT(*) AS cnt FROM chapter_attempts`)
      .get() as { q_sum: number; cnt: number };
    const examTotals = db
      .prepare(`SELECT COALESCE(SUM(total_questions), 0) AS q_sum, COUNT(*) AS cnt FROM exam_results`)
      .get() as { q_sum: number; cnt: number };

    const avgMastery = db
      .prepare(`SELECT COALESCE(ROUND(AVG(mastery_percent), 1), 0) AS avg_m FROM learning_progress`)
      .get() as { avg_m: number };

    const topSchool = db
      .prepare(
        `SELECT s.id, s.name,
                (SELECT COUNT(*) FROM chapter_attempts ca WHERE ca.school_id = s.id) +
                (SELECT COUNT(*) FROM exam_results er WHERE er.school_id = s.id) AS activity_total
         FROM schools s
         WHERE s.deleted_at IS NULL
         ORDER BY activity_total DESC
         LIMIT 1`
      )
      .get() as { id: string; name: string; activity_total: number } | undefined;

    res.json({
      schoolsCount,
      teachersCount,
      studentsCount,
      materialsCount,
      chaptersCount,
      packagesCount,
      questionsCount,
      totalQuestionActivities: Number(attemptTotals.q_sum) + Number(examTotals.q_sum),
      totalSubmissions: Number(attemptTotals.cnt) + Number(examTotals.cnt),
      averageMasteryPercent: Number(avgMastery.avg_m),
      topSchool: topSchool && topSchool.activity_total > 0 ? topSchool : null,
    });
  });

  // Schools CRUD
  router.get('/admin/schools', requireAuth, requireRole('admin_master'), (req, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const rows = db
      .prepare(
        `SELECT s.*,
          (SELECT COUNT(*) FROM school_memberships sm JOIN profiles p ON p.id = sm.user_id WHERE sm.school_id = s.id AND sm.member_role = 'peserta_didik' AND p.deleted_at IS NULL) AS student_count,
          (SELECT COUNT(*) FROM school_memberships sm JOIN profiles p ON p.id = sm.user_id WHERE sm.school_id = s.id AND sm.member_role = 'guru' AND p.deleted_at IS NULL) AS teacher_count,
          ((SELECT COUNT(*) FROM chapter_attempts ca WHERE ca.school_id = s.id) + (SELECT COUNT(*) FROM exam_results er WHERE er.school_id = s.id)) AS activity_count
         FROM schools s
         WHERE s.deleted_at IS NULL
         ORDER BY s.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;

    const filtered = rows
      .filter((r) => !search || String(r.name).toLowerCase().includes(search) || String(r.city || '').toLowerCase().includes(search))
      .map((r) => ({
        id: r.id,
        name: r.name,
        npsn: r.npsn,
        address: r.address,
        city: r.city,
        province: r.province,
        phone: r.phone,
        email: r.email,
        isActive: r.is_active === 1,
        createdAt: r.created_at,
        studentCount: r.student_count,
        teacherCount: r.teacher_count,
        activityCount: r.activity_count,
      }));
    res.json({ schools: filtered });
  });

  router.post('/admin/schools', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { name, npsn, address, city, province, phone, email } = req.body as Record<string, string | undefined>;
    if (!name?.trim()) {
      res.status(400).json({ error: 'Nama sekolah wajib diisi.' });
      return;
    }
    const id = newUuid();
    try {
      db.prepare(
        `INSERT INTO schools (id, name, npsn, address, city, province, phone, email, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(id, name.trim(), npsn?.trim() || null, address?.trim() || null, city?.trim() || null, province?.trim() || null, phone?.trim() || null, email?.trim() || null);

      // Create default class 6A so teachers/students can immediately join
      db.prepare(`INSERT INTO classes (id, school_id, name, grade_level) VALUES (?, ?, '6A', 6)`).run(newUuid(), id);

      writeActivityLog({ userId: req.user!.id, schoolId: id, action: 'create_school', entityType: 'schools', entityId: id, details: { name } });
      res.status(201).json({ id, name: name.trim() });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.patch('/admin/schools/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { name, npsn, address, city, province, phone, email, isActive } = req.body as {
      name?: string;
      npsn?: string;
      address?: string;
      city?: string;
      province?: string;
      phone?: string;
      email?: string;
      isActive?: boolean;
    };
    const existing = db.prepare(`SELECT id FROM schools WHERE id = ? AND deleted_at IS NULL`).get(id);
    if (!existing) {
      res.status(404).json({ error: 'Sekolah tidak ditemukan.' });
      return;
    }
    db.prepare(
      `UPDATE schools
       SET name = COALESCE(?, name),
           npsn = COALESCE(?, npsn),
           address = COALESCE(?, address),
           city = COALESCE(?, city),
           province = COALESCE(?, province),
           phone = COALESCE(?, phone),
           email = COALESCE(?, email),
           is_active = COALESCE(?, is_active),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      name?.trim() || null,
      npsn !== undefined ? npsn?.trim() || null : null,
      address !== undefined ? address?.trim() || null : null,
      city !== undefined ? city?.trim() || null : null,
      province !== undefined ? province?.trim() || null : null,
      phone !== undefined ? phone?.trim() || null : null,
      email !== undefined ? email?.trim() || null : null,
      isActive === undefined ? null : isActive ? 1 : 0,
      id
    );
    writeActivityLog({ userId: req.user!.id, schoolId: id, action: 'update_school', entityType: 'schools', entityId: id });
    res.json({ success: true });
  });

  router.delete('/admin/schools/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    db.prepare(`UPDATE schools SET deleted_at = datetime('now'), is_active = 0 WHERE id = ?`).run(id);
    writeActivityLog({ userId: req.user!.id, schoolId: id, action: 'soft_delete_school', entityType: 'schools', entityId: id });
    res.json({ success: true });
  });

  // Classes CRUD (Admin Master)
  router.get('/admin/classes', requireAuth, requireRole('admin_master'), (req, res) => {
    const schoolId = req.query.schoolId ? String(req.query.schoolId) : null;
    const rows = db
      .prepare(
        `SELECT c.*, s.name AS school_name,
          (SELECT COUNT(*) FROM student_profiles sp JOIN profiles p ON p.id = sp.user_id WHERE sp.class_id = c.id AND p.deleted_at IS NULL) AS student_count
         FROM classes c
         JOIN schools s ON s.id = c.school_id
         WHERE s.deleted_at IS NULL ${schoolId ? 'AND c.school_id = ?' : ''}
         ORDER BY s.name ASC, c.grade_level ASC, c.name ASC`
      )
      .all(...(schoolId ? [schoolId] : [])) as Array<Record<string, unknown>>;

    res.json({
      classes: rows.map((r) => ({
        id: r.id,
        schoolId: r.school_id,
        schoolName: r.school_name,
        name: r.name,
        gradeLevel: r.grade_level,
        academicYear: r.academic_year,
        isActive: r.is_active === 1,
        studentCount: r.student_count,
      })),
    });
  });

  router.post('/admin/classes', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { schoolId, name, gradeLevel, academicYear } = req.body as {
      schoolId?: string;
      name?: string;
      gradeLevel?: number;
      academicYear?: string;
    };
    if (!schoolId || !name?.trim()) {
      res.status(400).json({ error: 'Sekolah dan nama kelas wajib diisi.' });
      return;
    }
    const id = newUuid();
    try {
      db.prepare(`INSERT INTO classes (id, school_id, name, grade_level, academic_year) VALUES (?, ?, ?, ?, ?)`).run(
        id,
        schoolId,
        name.trim(),
        Number(gradeLevel) || 6,
        academicYear?.trim() || '2026/2027'
      );
      res.status(201).json({ id, name: name.trim() });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Teachers CRUD (Admin Master)
  router.get('/admin/teachers', requireAuth, requireRole('admin_master'), (req, res) => {
    const schoolId = req.query.schoolId ? String(req.query.schoolId) : null;
    const rows = db
      .prepare(
        `SELECT p.id, p.username, p.email, p.full_name, p.is_active, p.created_at,
                sm.school_id, s.name AS school_name
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id AND ur.role = 'guru'
         LEFT JOIN school_memberships sm ON sm.user_id = p.id
         LEFT JOIN schools s ON s.id = sm.school_id
         WHERE p.deleted_at IS NULL ${schoolId ? 'AND sm.school_id = ?' : ''}
         ORDER BY p.created_at DESC`
      )
      .all(...(schoolId ? [schoolId] : [])) as Array<Record<string, unknown>>;

    res.json({
      teachers: rows.map((r) => ({
        id: r.id,
        username: r.username,
        email: r.email,
        fullName: r.full_name,
        isActive: r.is_active === 1,
        schoolId: r.school_id,
        schoolName: r.school_name,
        createdAt: r.created_at,
      })),
    });
  });

  router.post('/admin/teachers', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { fullName, username, email, password, schoolId, classId } = req.body as {
      fullName?: string;
      username?: string;
      email?: string;
      password?: string;
      schoolId?: string;
      classId?: string;
    };
    if (!fullName?.trim() || !username?.trim() || !password || password.length < 6 || !schoolId) {
      res.status(400).json({ error: 'Nama lengkap, username, sekolah, dan password (min. 6 karakter) wajib diisi.' });
      return;
    }

    if (classId) {
      const validClass = db.prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`).get(classId, schoolId);
      if (!validClass) {
        res.status(400).json({ error: 'Kelas yang dipilih tidak termasuk dalam sekolah tersebut.' });
        return;
      }
    }

    const userId = newUuid();
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO profiles (id, username, email, full_name, password_hash, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`
      ).run(userId, username.trim().toLowerCase(), email?.trim() || null, fullName.trim(), hashPassword(password));
      db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'guru')`).run(newUuid(), userId);
      db.prepare(`INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active) VALUES (?, ?, ?, 'guru', 1)`).run(
        newUuid(),
        userId,
        schoolId
      );
      db.prepare(`INSERT INTO teacher_assignments (id, teacher_id, school_id, class_id) VALUES (?, ?, ?, ?)`).run(
        newUuid(),
        userId,
        schoolId,
        classId || null
      );
      writeActivityLog({ userId: req.user!.id, schoolId, action: 'create_teacher', entityType: 'profiles', entityId: userId });
    });

    try {
      tx();
      res.status(201).json({ id: userId });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.patch('/admin/teachers/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const teacherId = req.params.id;
    const existing = db
      .prepare(
        `SELECT p.id, sm.school_id
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id AND ur.role = 'guru'
         LEFT JOIN school_memberships sm ON sm.user_id = p.id AND sm.is_active = 1
         WHERE p.id = ? AND p.deleted_at IS NULL
         LIMIT 1`
      )
      .get(teacherId) as { id: string; school_id: string | null } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Akun guru tidak ditemukan.' });
      return;
    }

    const { fullName, email, schoolId, isActive, resetPassword } = req.body as {
      fullName?: string;
      email?: string | null;
      schoolId?: string | null;
      isActive?: boolean;
      resetPassword?: string;
    };

    if (fullName !== undefined && !String(fullName).trim()) {
      res.status(400).json({ error: 'Nama lengkap guru wajib diisi.' });
      return;
    }

    const cleanResetPassword = resetPassword !== undefined ? String(resetPassword) : '';
    if (cleanResetPassword && cleanResetPassword.length < 6) {
      res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
      return;
    }

    const hasSchoolId = Object.prototype.hasOwnProperty.call(req.body, 'schoolId');
    const cleanSchoolId = hasSchoolId ? (schoolId ? String(schoolId).trim() : null) : undefined;
    if (cleanSchoolId) {
      const validSchool = db.prepare(`SELECT id FROM schools WHERE id = ? AND deleted_at IS NULL`).get(cleanSchoolId);
      if (!validSchool) {
        res.status(400).json({ error: 'Sekolah tidak ditemukan atau sudah tidak aktif.' });
        return;
      }
    }

    const hasEmail = Object.prototype.hasOwnProperty.call(req.body, 'email');

    const tx = db.transaction(() => {
      const setClauses: string[] = [`updated_at = datetime('now')`];
      const params: unknown[] = [];

      if (fullName !== undefined) {
        setClauses.push(`full_name = ?`);
        params.push(String(fullName).trim());
      }
      if (hasEmail) {
        setClauses.push(`email = ?`);
        params.push(email && String(email).trim() ? String(email).trim().toLowerCase() : null);
      }
      if (typeof isActive === 'boolean') {
        setClauses.push(`is_active = ?`);
        params.push(isActive ? 1 : 0);
      }
      if (cleanResetPassword) {
        setClauses.push(`password_hash = ?`);
        params.push(hashPassword(cleanResetPassword));
      }

      params.push(teacherId);
      db.prepare(`UPDATE profiles SET ${setClauses.join(', ')} WHERE id = ?`).run(...params);

      if (hasSchoolId && cleanSchoolId) {
        const existingMembership = db
          .prepare(`SELECT id FROM school_memberships WHERE user_id = ? LIMIT 1`)
          .get(teacherId) as { id: string } | undefined;
        if (existingMembership) {
          db.prepare(`UPDATE school_memberships SET school_id = ?, is_active = 1 WHERE user_id = ?`).run(
            cleanSchoolId,
            teacherId
          );
        } else {
          db.prepare(
            `INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active) VALUES (?, ?, ?, 'guru', 1)`
          ).run(newUuid(), teacherId, cleanSchoolId);
        }

        if (existing.school_id !== cleanSchoolId) {
          const existingAssignment = db
            .prepare(`SELECT id FROM teacher_assignments WHERE teacher_id = ? LIMIT 1`)
            .get(teacherId) as { id: string } | undefined;
          if (existingAssignment) {
            db.prepare(`UPDATE teacher_assignments SET school_id = ?, class_id = NULL WHERE teacher_id = ?`).run(
              cleanSchoolId,
              teacherId
            );
          } else {
            db.prepare(
              `INSERT INTO teacher_assignments (id, teacher_id, school_id, class_id) VALUES (?, ?, ?, NULL)`
            ).run(newUuid(), teacherId, cleanSchoolId);
          }
        }
      }

      writeActivityLog({
        userId: req.user!.id,
        schoolId: cleanSchoolId ?? existing.school_id,
        action: 'admin_update_teacher',
        entityType: 'profiles',
        entityId: teacherId,
        details: { passwordReset: Boolean(cleanResetPassword) },
      });
    });

    try {
      tx();
      res.json({ success: true });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.patch('/admin/users/:id/status', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { isActive, resetPassword, schoolId } = req.body as {
      isActive?: boolean;
      resetPassword?: string;
      schoolId?: string;
    };

    const tx = db.transaction(() => {
      if (typeof isActive === 'boolean') {
        db.prepare(`UPDATE profiles SET is_active = ?, updated_at = datetime('now') WHERE id = ?`).run(isActive ? 1 : 0, id);
      }
      if (resetPassword && resetPassword.length >= 6) {
        db.prepare(`UPDATE profiles SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(hashPassword(resetPassword), id);
      }
      if (schoolId) {
        db.prepare(`UPDATE school_memberships SET school_id = ? WHERE user_id = ?`).run(schoolId, id);
        db.prepare(`UPDATE student_profiles SET school_id = ?, class_id = NULL WHERE user_id = ?`).run(schoolId, id);
      }
      writeActivityLog({
        userId: req.user!.id,
        schoolId: schoolId || null,
        action: 'admin_update_user',
        entityType: 'profiles',
        entityId: id,
      });
    });

    tx();
    res.json({ success: true });
  });

  router.delete('/admin/users/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    db.prepare(`UPDATE profiles SET deleted_at = datetime('now'), is_active = 0 WHERE id = ?`).run(id);
    writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'soft_delete_user', entityType: 'profiles', entityId: id });
    res.json({ success: true });
  });

  // Students CRUD (Admin Master)
  router.get('/admin/students', requireAuth, requireRole('admin_master'), (req, res) => {
    const schoolId = req.query.schoolId ? String(req.query.schoolId) : null;
    const search = String(req.query.search || '').trim().toLowerCase();
    const rows = db
      .prepare(
        `SELECT p.id, p.username, p.email, p.full_name, p.is_active, p.created_at,
                sp.school_id, s.name AS school_name, sp.class_id, c.name AS class_name, sp.nisn
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id AND ur.role = 'peserta_didik'
         JOIN student_profiles sp ON sp.user_id = p.id
         JOIN schools s ON s.id = sp.school_id
         LEFT JOIN classes c ON c.id = sp.class_id
         WHERE p.deleted_at IS NULL ${schoolId ? 'AND sp.school_id = ?' : ''}
         ORDER BY p.created_at DESC`
      )
      .all(...(schoolId ? [schoolId] : [])) as Array<Record<string, unknown>>;

    const filtered = rows
      .filter(
        (r) =>
          !search ||
          String(r.full_name).toLowerCase().includes(search) ||
          String(r.username).toLowerCase().includes(search) ||
          String(r.nisn || '').toLowerCase().includes(search)
      )
      .map((r) => ({
        id: r.id,
        username: r.username,
        email: r.email,
        fullName: r.full_name,
        isActive: r.is_active === 1,
        schoolId: r.school_id,
        schoolName: r.school_name,
        classId: r.class_id,
        className: r.class_name,
        nisn: r.nisn,
        createdAt: r.created_at,
      }));
    res.json({ students: filtered });
  });

  router.post('/admin/students', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { fullName, nisn, classId, username, password, schoolId } = req.body as {
      fullName?: string;
      nisn?: string;
      classId?: string;
      username?: string;
      password?: string;
      schoolId?: string;
    };
    if (!fullName?.trim() || !username?.trim() || !password || password.length < 6 || !schoolId) {
      res.status(400).json({ error: 'Nama lengkap, username, sekolah, dan password (min. 6 karakter) wajib diisi.' });
      return;
    }

    if (classId) {
      const validClass = db.prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`).get(classId, schoolId);
      if (!validClass) {
        res.status(400).json({ error: 'Kelas yang dipilih tidak termasuk dalam sekolah tersebut.' });
        return;
      }
    }

    const userId = newUuid();
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO profiles (id, username, full_name, password_hash, is_active) VALUES (?, ?, ?, ?, 1)`
      ).run(userId, username.trim().toLowerCase(), fullName.trim(), hashPassword(password));
      db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'peserta_didik')`).run(newUuid(), userId);
      db.prepare(`INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active) VALUES (?, ?, ?, 'peserta_didik', 1)`).run(
        newUuid(),
        userId,
        schoolId
      );
      db.prepare(`INSERT INTO student_profiles (id, user_id, school_id, class_id, nisn) VALUES (?, ?, ?, ?, ?)`).run(
        newUuid(),
        userId,
        schoolId,
        classId || null,
        nisn?.trim() || null
      );
      writeActivityLog({ userId: req.user!.id, schoolId, action: 'create_student', entityType: 'profiles', entityId: userId });
    });

    try {
      tx();
      res.status(201).json({ id: userId });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.patch('/admin/students/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const studentId = req.params.id;
    const existing = db
      .prepare(
        `SELECT p.id, sp.school_id, sp.class_id
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id AND ur.role = 'peserta_didik'
         JOIN student_profiles sp ON sp.user_id = p.id
         WHERE p.id = ? AND p.deleted_at IS NULL
         LIMIT 1`
      )
      .get(studentId) as { id: string; school_id: string; class_id: string | null } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Peserta didik tidak ditemukan.' });
      return;
    }

    const { fullName, email, nisn, schoolId, classId, isActive, resetPassword } = req.body as {
      fullName?: string;
      email?: string | null;
      nisn?: string | null;
      schoolId?: string;
      classId?: string | null;
      isActive?: boolean;
      resetPassword?: string;
    };

    if (fullName !== undefined && !String(fullName).trim()) {
      res.status(400).json({ error: 'Nama lengkap peserta didik wajib diisi.' });
      return;
    }

    const cleanResetPassword = resetPassword !== undefined ? String(resetPassword) : '';
    if (cleanResetPassword && cleanResetPassword.length < 6) {
      res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
      return;
    }

    const targetSchoolId = schoolId && String(schoolId).trim() ? String(schoolId).trim() : existing.school_id;
    if (schoolId !== undefined) {
      const validSchool = db.prepare(`SELECT id FROM schools WHERE id = ? AND deleted_at IS NULL`).get(targetSchoolId);
      if (!validSchool) {
        res.status(400).json({ error: 'Sekolah tidak ditemukan atau sudah tidak aktif.' });
        return;
      }
    }

    const hasEmail = Object.prototype.hasOwnProperty.call(req.body, 'email');
    const hasNisn = Object.prototype.hasOwnProperty.call(req.body, 'nisn');
    const hasClassId = Object.prototype.hasOwnProperty.call(req.body, 'classId');
    const normalizedClassId = hasClassId ? (classId && String(classId).trim() ? String(classId).trim() : null) : undefined;

    if (normalizedClassId) {
      const validClass = db
        .prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`)
        .get(normalizedClassId, targetSchoolId);
      if (!validClass) {
        res.status(400).json({ error: 'Kelas yang dipilih tidak termasuk dalam sekolah tersebut.' });
        return;
      }
    }

    const tx = db.transaction(() => {
      const profileSet: string[] = [`updated_at = datetime('now')`];
      const profileParams: unknown[] = [];

      if (fullName !== undefined) {
        profileSet.push(`full_name = ?`);
        profileParams.push(String(fullName).trim());
      }
      if (hasEmail) {
        profileSet.push(`email = ?`);
        profileParams.push(email && String(email).trim() ? String(email).trim().toLowerCase() : null);
      }
      if (typeof isActive === 'boolean') {
        profileSet.push(`is_active = ?`);
        profileParams.push(isActive ? 1 : 0);
      }
      if (cleanResetPassword) {
        profileSet.push(`password_hash = ?`);
        profileParams.push(hashPassword(cleanResetPassword));
      }

      profileParams.push(studentId);
      db.prepare(`UPDATE profiles SET ${profileSet.join(', ')} WHERE id = ?`).run(...profileParams);

      if (targetSchoolId !== existing.school_id) {
        db.prepare(`UPDATE school_memberships SET school_id = ? WHERE user_id = ?`).run(targetSchoolId, studentId);
      }

      const spSet: string[] = [`updated_at = datetime('now')`];
      const spParams: unknown[] = [];
      if (targetSchoolId !== existing.school_id) {
        spSet.push(`school_id = ?`);
        spParams.push(targetSchoolId);
        if (!hasClassId) {
          spSet.push(`class_id = NULL`);
        }
      }
      if (hasNisn) {
        spSet.push(`nisn = ?`);
        spParams.push(nisn && String(nisn).trim() ? String(nisn).trim() : null);
      }
      if (hasClassId) {
        spSet.push(`class_id = ?`);
        spParams.push(normalizedClassId ?? null);
      }

      if (spSet.length > 1) {
        spParams.push(studentId);
        db.prepare(`UPDATE student_profiles SET ${spSet.join(', ')} WHERE user_id = ?`).run(...spParams);
      }

      writeActivityLog({
        userId: req.user!.id,
        schoolId: targetSchoolId,
        action: 'admin_update_student',
        entityType: 'profiles',
        entityId: studentId,
        details: { passwordReset: Boolean(cleanResetPassword) },
      });
    });

    try {
      tx();
      res.json({ success: true });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Chapters & Materials (Admin Master)
  router.get('/admin/chapters', requireAuth, requireRole('admin_master'), (req, res) => {
    const subjectFilter = parseSubjectFilter(req.query.subject);
    const rows = db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM learning_materials lm WHERE lm.chapter_id = c.id) AS material_count,
          (SELECT COUNT(*) FROM material_files mf WHERE mf.chapter_id = c.id) AS file_count,
          (SELECT COUNT(*) FROM questions q WHERE q.chapter_id = c.id AND q.is_practice_question = 1 AND q.deleted_at IS NULL) AS practice_count
         FROM chapters c
         WHERE c.deleted_at IS NULL
         ${subjectFilter ? 'AND c.subject = ?' : ''}
         ORDER BY c.order_index ASC, c.created_at ASC`
      )
      .all(...(subjectFilter ? [subjectFilter] : [])) as Array<Record<string, unknown>>;

    res.json({
      chapters: rows.map((r) => ({
        id: r.id,
        subjectId: r.subject_id,
        subject: normalizeSubjectKey(r.subject),
        orderIndex: r.order_index,
        title: r.title,
        subtitle: r.subtitle,
        description: r.description,
        masteryTopicKey: r.mastery_topic_key,
        videoUrl: r.video_url || null,
        videoTitle: r.video_title || null,
        isPublished: r.is_published === 1,
        materialCount: r.material_count,
        fileCount: r.file_count,
        practiceQuestionCount: r.practice_count,
        createdAt: r.created_at,
      })),
    });
  });

  router.post('/admin/chapters', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { title, subtitle, description, orderIndex, masteryTopicKey, videoUrl, videoTitle, isPublished, subject } = req.body as {
      title?: string;
      subtitle?: string;
      description?: string;
      orderIndex?: number;
      masteryTopicKey?: string;
      videoUrl?: string;
      videoTitle?: string;
      isPublished?: boolean;
      subject?: SubjectKey;
    };
    if (!title?.trim()) {
      res.status(400).json({ error: 'Judul bab wajib diisi.' });
      return;
    }
    let cleanVideoUrl: string | null = null;
    if (videoUrl && videoUrl.trim()) {
      const normalized = toYoutubeWatchUrl(videoUrl) || sanitizeHttpUrl(videoUrl);
      if (!normalized) {
        res.status(400).json({ error: 'Tautan video YouTube tidak valid.' });
        return;
      }
      cleanVideoUrl = normalized;
    }
    const cleanSubject = normalizeSubjectKey(subject);
    const subjectId = resolveSubjectRecordId(cleanSubject);
    const id = newUuid();
    db.prepare(
      `INSERT INTO chapters (id, subject_id, subject, order_index, title, subtitle, description, mastery_topic_key, video_url, video_title, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      subjectId,
      cleanSubject,
      Number(orderIndex) || 1,
      title.trim(),
      subtitle?.trim() || null,
      description?.trim() || null,
      masteryTopicKey?.trim() || null,
      cleanVideoUrl,
      videoTitle?.trim() || null,
      isPublished ? 1 : 0
    );
    writeActivityLog({
      userId: req.user!.id,
      schoolId: null,
      action: 'create_chapter',
      entityType: 'chapters',
      entityId: id,
      details: { subject: cleanSubject },
    });
    res.status(201).json({ id, subject: cleanSubject });
  });

  router.patch('/admin/chapters/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { title, subtitle, description, orderIndex, masteryTopicKey, videoUrl, videoTitle, isPublished, subject } = req.body as {
      title?: string;
      subtitle?: string;
      description?: string;
      orderIndex?: number;
      masteryTopicKey?: string;
      videoUrl?: string | null;
      videoTitle?: string | null;
      isPublished?: boolean;
      subject?: SubjectKey;
    };

    let cleanVideoUrl: string | null | undefined = undefined;
    if (videoUrl !== undefined) {
      if (videoUrl && videoUrl.trim()) {
        const normalized = toYoutubeWatchUrl(videoUrl) || sanitizeHttpUrl(videoUrl);
        if (!normalized) {
          res.status(400).json({ error: 'Tautan video YouTube tidak valid.' });
          return;
        }
        cleanVideoUrl = normalized;
      } else {
        cleanVideoUrl = null;
      }
    }

    const parsedSubject = parseSubjectFilter(subject);
    const updatedSubjectId = parsedSubject ? resolveSubjectRecordId(parsedSubject) : null;

    db.prepare(
      `UPDATE chapters
       SET title = COALESCE(?, title),
           subtitle = COALESCE(?, subtitle),
           description = COALESCE(?, description),
           order_index = COALESCE(?, order_index),
           mastery_topic_key = COALESCE(?, mastery_topic_key),
           subject = COALESCE(?, subject),
           subject_id = COALESCE(?, subject_id),
           is_published = COALESCE(?, is_published),
           updated_at = datetime('now')
       WHERE id = ? AND deleted_at IS NULL`
    ).run(
      title?.trim() || null,
      subtitle !== undefined ? subtitle?.trim() || null : null,
      description !== undefined ? description?.trim() || null : null,
      orderIndex !== undefined ? Number(orderIndex) : null,
      masteryTopicKey !== undefined ? masteryTopicKey?.trim() || null : null,
      parsedSubject,
      updatedSubjectId,
      isPublished === undefined ? null : isPublished ? 1 : 0,
      id
    );

    if (cleanVideoUrl !== undefined) {
      db.prepare(`UPDATE chapters SET video_url = ?, updated_at = datetime('now') WHERE id = ? AND deleted_at IS NULL`).run(
        cleanVideoUrl,
        id
      );
    }
    if (videoTitle !== undefined) {
      db.prepare(`UPDATE chapters SET video_title = ?, updated_at = datetime('now') WHERE id = ? AND deleted_at IS NULL`).run(
        videoTitle?.trim() || null,
        id
      );
    }

    res.json({ success: true });
  });

  router.delete('/admin/chapters/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    db.prepare(`UPDATE chapters SET deleted_at = datetime('now'), is_published = 0 WHERE id = ?`).run(id);
    res.json({ success: true });
  });

  router.get('/admin/materials', requireAuth, requireRole('admin_master'), (req, res) => {
    const chapterId = req.query.chapterId ? String(req.query.chapterId) : null;
    const subjectFilter = parseSubjectFilter(req.query.subject);
    const params: string[] = [];
    let whereExtra = '';
    if (chapterId) {
      whereExtra += ' AND lm.chapter_id = ?';
      params.push(chapterId);
    }
    if (subjectFilter) {
      whereExtra += ' AND c.subject = ?';
      params.push(subjectFilter);
    }

    const materials = db
      .prepare(
        `SELECT lm.*, c.title AS chapter_title, c.subject AS chapter_subject
         FROM learning_materials lm
         JOIN chapters c ON c.id = lm.chapter_id
         WHERE c.deleted_at IS NULL ${whereExtra}
         ORDER BY c.order_index ASC, lm.order_index ASC, lm.created_at ASC`
      )
      .all(...params) as Array<Record<string, unknown>>;

    const files = db
      .prepare(`SELECT * FROM material_files ${chapterId ? 'WHERE chapter_id = ?' : ''} ORDER BY created_at DESC`)
      .all(...(chapterId ? [chapterId] : [])) as Array<Record<string, unknown>>;

    res.json({
      materials: materials.map((m) => ({
        id: m.id,
        chapterId: m.chapter_id,
        chapterTitle: m.chapter_title,
        chapterSubject: normalizeSubjectKey(m.chapter_subject),
        subchapterTitle: m.subchapter_title,
        orderIndex: m.order_index,
        explanation: m.explanation,
        keyPoints: JSON.parse(String(m.key_points || '[]')),
        examples: JSON.parse(String(m.examples || '[]')),
        summary: m.summary,
        keywords: JSON.parse(String(m.keywords || '[]')),
        videoUrl: m.video_url,
        illustrationUrl: buildSignedFileUrl((m.illustration_url as string | null) ?? null),
        isPublished: m.is_published === 1,
        createdAt: m.created_at,
      })),
      files: files.map((f) => ({
        id: f.id,
        chapterId: f.chapter_id,
        materialId: f.material_id,
        fileName: f.file_name,
        fileType: f.file_type,
        fileSizeBytes: f.file_size_bytes,
        storagePath: f.storage_path,
        publicUrl: buildSignedFileUrl(String(f.storage_path)),
        createdAt: f.created_at,
      })),
    });
  });

  router.post('/admin/materials', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { chapterId, subchapterTitle, orderIndex, explanation, keyPoints, examples, summary, keywords, videoUrl, illustrationUrl, isPublished } =
      req.body as {
        chapterId?: string;
        subchapterTitle?: string;
        orderIndex?: number;
        explanation?: string;
        keyPoints?: string[];
        examples?: string[];
        summary?: string;
        keywords?: string[];
        videoUrl?: string;
        illustrationUrl?: string;
        isPublished?: boolean;
      };
    if (!chapterId || !subchapterTitle?.trim()) {
      res.status(400).json({ error: 'Bab dan judul subbab wajib diisi.' });
      return;
    }
    const id = newUuid();
    db.prepare(
      `INSERT INTO learning_materials (id, chapter_id, subchapter_title, order_index, explanation, key_points, examples, summary, keywords, video_url, illustration_url, is_published, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      chapterId,
      subchapterTitle.trim(),
      Number(orderIndex) || 1,
      explanation?.trim() || null,
      JSON.stringify(Array.isArray(keyPoints) ? keyPoints : []),
      JSON.stringify(Array.isArray(examples) ? examples : []),
      summary?.trim() || null,
      JSON.stringify(Array.isArray(keywords) ? keywords : []),
      videoUrl?.trim() || null,
      illustrationUrl || null,
      isPublished === false ? 0 : 1,
      req.user!.id
    );
    writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'create_material', entityType: 'learning_materials', entityId: id });
    res.status(201).json({ id });
  });

  router.delete('/admin/materials/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    db.prepare(`DELETE FROM learning_materials WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });

  router.delete('/admin/material-files/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    db.prepare(`DELETE FROM material_files WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });

  // Question Bank (Admin Master)
  router.get('/admin/questions', requireAuth, requireRole('admin_master'), (req, res) => {
    const chapterId = req.query.chapterId ? String(req.query.chapterId) : null;
    const qType = req.query.questionType ? String(req.query.questionType) : null;
    const subjectFilter = parseSubjectFilter(req.query.subject);
    const params: string[] = [];
    let whereSql = 'WHERE q.deleted_at IS NULL';
    if (chapterId) {
      whereSql += ' AND q.chapter_id = ?';
      params.push(chapterId);
    }
    if (qType) {
      whereSql += ' AND q.question_type = ?';
      params.push(qType);
    }
    if (subjectFilter) {
      whereSql += ' AND c.subject = ?';
      params.push(subjectFilter);
    }
    const rows = db
      .prepare(
        `SELECT q.id
         FROM questions q
         LEFT JOIN chapters c ON c.id = q.chapter_id
         ${whereSql}
         ORDER BY q.created_at DESC`
      )
      .all(...params) as Array<{ id: string }>;

    const questions = fetchQuestionsFull(rows.map((r) => r.id), true);
    res.json({ questions });
  });

  router.post('/admin/questions', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const body = req.body as {
      chapterId?: string | null;
      subchapter?: string | null;
      questionType: 'pg' | 'mcma' | 'kategorisasi';
      difficulty?: 'mudah' | 'sedang' | 'sulit';
      promptText: string;
      readingPassage?: string | null;
      imageUrl?: string | null;
      supportingTable?: { headers: string[]; rows: string[][] } | null;
      scoringRule?: 'exact' | 'partial';
      explanation?: string | null;
      isPracticeQuestion?: boolean;
      isActive?: boolean;
      options?: Array<{ optionKey: string; optionText?: string; imageUrl?: string | null; isCorrect: boolean }>;
      categoryItems?: Array<{ itemText?: string; imageUrl?: string | null; correctCategory: string; availableCategories: string[] }>;
    };

    const validated = validateAndNormalizeQuestionInput(body);
    if (validated.error) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const questionId = newUuid();
    const normalizedQuestionImage = normalizeStoredFileRef(body.imageUrl);
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO questions (id, chapter_id, subchapter, question_type, difficulty, prompt_text, reading_passage, image_url, supporting_table, scoring_rule, explanation, is_practice_question, is_active, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        questionId,
        body.chapterId || null,
        body.subchapter?.trim() || null,
        body.questionType,
        body.difficulty || 'sedang',
        body.promptText.trim(),
        body.readingPassage?.trim() || null,
        normalizedQuestionImage,
        body.supportingTable ? JSON.stringify(body.supportingTable) : null,
        body.scoringRule || 'exact',
        body.explanation?.trim() || null,
        body.isPracticeQuestion ? 1 : 0,
        body.isActive === false ? 0 : 1,
        req.user!.id
      );

      if (body.questionType === 'pg' || body.questionType === 'mcma') {
        const insOpt = db.prepare(
          `INSERT INTO question_options (id, question_id, option_key, option_text, image_url, is_correct, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        validated.options.forEach((opt, idx) => {
          insOpt.run(newUuid(), questionId, opt.optionKey, opt.optionText, opt.imageUrl, opt.isCorrect ? 1 : 0, idx + 1);
        });
      } else if (body.questionType === 'kategorisasi') {
        const insCat = db.prepare(
          `INSERT INTO question_categories (id, question_id, item_text, image_url, correct_category, available_categories, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        validated.categoryItems.forEach((item, idx) => {
          insCat.run(
            newUuid(),
            questionId,
            item.itemText,
            item.imageUrl,
            item.correctCategory,
            JSON.stringify(item.availableCategories),
            idx + 1
          );
        });
      }

      writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'create_question', entityType: 'questions', entityId: questionId });
    });

    tx();
    res.status(201).json({ id: questionId });
  });

  router.patch('/admin/questions/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const questionId = req.params.id;
    const existing = db
      .prepare(`SELECT id, supporting_table, is_active FROM questions WHERE id = ? AND deleted_at IS NULL`)
      .get(questionId) as { id: string; supporting_table: string | null; is_active: number } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Soal tidak ditemukan.' });
      return;
    }

    const body = req.body as {
      chapterId?: string | null;
      subchapter?: string | null;
      questionType: 'pg' | 'mcma' | 'kategorisasi';
      difficulty?: 'mudah' | 'sedang' | 'sulit';
      promptText: string;
      readingPassage?: string | null;
      imageUrl?: string | null;
      supportingTable?: { headers: string[]; rows: string[][] } | null;
      scoringRule?: 'exact' | 'partial';
      explanation?: string | null;
      isPracticeQuestion?: boolean;
      isActive?: boolean;
      options?: Array<{ optionKey: string; optionText?: string; imageUrl?: string | null; isCorrect: boolean }>;
      categoryItems?: Array<{ itemText?: string; imageUrl?: string | null; correctCategory: string; availableCategories: string[] }>;
    };

    const validated = validateAndNormalizeQuestionInput(body);
    if (validated.error) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const normalizedQuestionImage = normalizeStoredFileRef(body.imageUrl);
    const nextSupportingTable =
      body.supportingTable === undefined
        ? existing.supporting_table
        : body.supportingTable
          ? JSON.stringify(body.supportingTable)
          : null;
    const nextIsActive = body.isActive === undefined ? existing.is_active : body.isActive ? 1 : 0;

    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE questions
         SET chapter_id = ?,
             subchapter = ?,
             question_type = ?,
             difficulty = ?,
             prompt_text = ?,
             reading_passage = ?,
             image_url = ?,
             supporting_table = ?,
             scoring_rule = ?,
             explanation = ?,
             is_practice_question = ?,
             is_active = ?,
             updated_at = datetime('now')
         WHERE id = ? AND deleted_at IS NULL`
      ).run(
        body.chapterId || null,
        body.subchapter?.trim() || null,
        body.questionType,
        body.difficulty || 'sedang',
        body.promptText.trim(),
        body.readingPassage?.trim() || null,
        normalizedQuestionImage,
        nextSupportingTable,
        body.scoringRule || 'exact',
        body.explanation?.trim() || null,
        body.isPracticeQuestion ? 1 : 0,
        nextIsActive,
        questionId
      );

      db.prepare(`DELETE FROM question_options WHERE question_id = ?`).run(questionId);
      db.prepare(`DELETE FROM question_categories WHERE question_id = ?`).run(questionId);

      if (body.questionType === 'pg' || body.questionType === 'mcma') {
        const insOpt = db.prepare(
          `INSERT INTO question_options (id, question_id, option_key, option_text, image_url, is_correct, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        validated.options.forEach((opt, idx) => {
          insOpt.run(newUuid(), questionId, opt.optionKey, opt.optionText, opt.imageUrl, opt.isCorrect ? 1 : 0, idx + 1);
        });
      } else if (body.questionType === 'kategorisasi') {
        const insCat = db.prepare(
          `INSERT INTO question_categories (id, question_id, item_text, image_url, correct_category, available_categories, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        validated.categoryItems.forEach((item, idx) => {
          insCat.run(
            newUuid(),
            questionId,
            item.itemText,
            item.imageUrl,
            item.correctCategory,
            JSON.stringify(item.availableCategories),
            idx + 1
          );
        });
      }

      writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'update_question', entityType: 'questions', entityId: questionId });
    });

    tx();
    const [updated] = fetchQuestionsFull([questionId], true);
    res.json({ id: questionId, question: updated });
  });

  router.delete('/admin/questions/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    db.prepare(`UPDATE questions SET deleted_at = datetime('now'), is_active = 0 WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });

  // Exam Packages (Admin Master)
  router.get('/admin/exam-packages', requireAuth, requireRole('admin_master'), (req, res) => {
    const subjectFilter = parseSubjectFilter(req.query.subject);
    const rows = db
      .prepare(
        `SELECT ep.*,
          (SELECT COUNT(*) FROM exam_package_questions epq WHERE epq.package_id = ep.id) AS question_count
         FROM exam_packages ep
         WHERE ep.deleted_at IS NULL
         ${subjectFilter ? 'AND ep.subject = ?' : ''}
         ORDER BY ep.created_at DESC`
      )
      .all(...(subjectFilter ? [subjectFilter] : [])) as Array<Record<string, unknown>>;

    const assignments = db
      .prepare(
        `SELECT ea.*, s.name AS school_name, c.name AS class_name
         FROM exam_assignments ea
         JOIN schools s ON s.id = ea.school_id
         LEFT JOIN classes c ON c.id = ea.class_id`
      )
      .all() as Array<Record<string, unknown>>;

    const pkgQuestions = db
      .prepare(
        `SELECT package_id, question_id
         FROM exam_package_questions
         ORDER BY order_index ASC`
      )
      .all() as Array<{ package_id: string; question_id: string }>;

    const questionIdsByPkg = new Map<string, string[]>();
    for (const link of pkgQuestions) {
      const list = questionIdsByPkg.get(link.package_id);
      if (list) {
        list.push(link.question_id);
      } else {
        questionIdsByPkg.set(link.package_id, [link.question_id]);
      }
    }

    res.json({
      packages: rows.map((r) => ({
        id: r.id,
        subject: normalizeSubjectKey(r.subject),
        title: r.title,
        description: r.description,
        instructions: r.instructions,
        category: r.category,
        durationMinutes: r.duration_minutes,
        startAt: r.start_at,
        endAt: r.end_at,
        status: r.status,
        randomizeQuestions: r.randomize_questions === 1,
        randomizeOptions: r.randomize_options === 1,
        allowReviewAfterSubmit: r.allow_review_after_submit === 1,
        accessMode: r.access_mode === 'token' ? 'token' : 'gratis',
        maxAttempts: r.max_attempts !== null && r.max_attempts !== undefined ? Number(r.max_attempts) : null,
        isGlobal: r.is_global === 1,
        questionCount: r.question_count,
        questionIds: questionIdsByPkg.get(String(r.id)) ?? [],
        createdAt: r.created_at,
        assignments: assignments
          .filter((a) => a.package_id === r.id)
          .map((a) => ({ id: a.id, schoolId: a.school_id, schoolName: a.school_name, classId: a.class_id, className: a.class_name })),
      })),
    });
  });

  router.post('/admin/exam-packages', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const body = req.body as {
      subject?: SubjectKey;
      title?: string;
      description?: string;
      instructions?: string;
      category?: string;
      durationMinutes?: number;
      startAt?: string;
      endAt?: string;
      status?: 'draft' | 'aktif' | 'selesai' | 'arsip';
      randomizeQuestions?: boolean;
      randomizeOptions?: boolean;
      allowReviewAfterSubmit?: boolean;
      accessMode?: 'gratis' | 'token';
      maxAttempts?: number | null;
      isGlobal?: boolean;
      questionIds?: string[];
    };

    const { error, payload } = validateAndNormalizeExamPackageInput(body);
    if (error || !payload) {
      res.status(400).json({ error: error || 'Data paket ujian tidak valid.' });
      return;
    }

    const pkgId = newUuid();
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO exam_packages (id, subject, title, description, instructions, category, duration_minutes, start_at, end_at, status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, max_attempts, is_global, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        pkgId,
        payload.subject,
        payload.title,
        payload.description,
        payload.instructions,
        payload.category,
        payload.durationMinutes,
        body.startAt || null,
        body.endAt || null,
        payload.status,
        payload.randomizeQuestions ? 1 : 0,
        payload.randomizeOptions ? 1 : 0,
        payload.allowReviewAfterSubmit ? 1 : 0,
        payload.accessMode,
        payload.maxAttempts,
        payload.isGlobal ? 1 : 0,
        req.user!.id
      );

      if (Array.isArray(payload.questionIds)) {
        const ins = db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`);
        payload.questionIds.forEach((qid, idx) => {
          ins.run(newUuid(), pkgId, qid, idx + 1);
        });
      }

      writeActivityLog({
        userId: req.user!.id,
        schoolId: null,
        action: 'create_exam_package',
        entityType: 'exam_packages',
        entityId: pkgId,
        details: { subject: payload.subject },
      });
    });

    tx();
    res.status(201).json({ id: pkgId, subject: payload.subject });
  });

  router.patch('/admin/exam-packages/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const existing = db
      .prepare(`SELECT * FROM exam_packages WHERE id = ? AND deleted_at IS NULL LIMIT 1`)
      .get(id) as Record<string, unknown> | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Paket ujian tidak ditemukan atau sudah dihapus.' });
      return;
    }

    const body = req.body as {
      subject?: SubjectKey;
      status?: string;
      title?: string;
      description?: string | null;
      instructions?: string | null;
      category?: string | null;
      durationMinutes?: number | string;
      startAt?: string | null;
      endAt?: string | null;
      randomizeQuestions?: boolean;
      randomizeOptions?: boolean;
      allowReviewAfterSubmit?: boolean;
      accessMode?: 'gratis' | 'token';
      maxAttempts?: number | string | null;
      isGlobal?: boolean;
      questionIds?: string[];
    };

    const nextTitle = body.title !== undefined ? body.title.trim() : String(existing.title || '');
    if (!nextTitle) {
      res.status(400).json({ error: 'Nama paket ujian wajib diisi.' });
      return;
    }

    let nextDuration = Number(existing.duration_minutes || 60);
    if (body.durationMinutes !== undefined) {
      const parsedDuration = Number(body.durationMinutes);
      if (!Number.isFinite(parsedDuration) || parsedDuration < 1 || parsedDuration > 600) {
        res.status(400).json({ error: 'Durasi pengerjaan ujian harus antara 1 hingga 600 menit.' });
        return;
      }
      nextDuration = Math.round(parsedDuration);
    }

    let nextMaxAttempts: number | null =
      existing.max_attempts !== null && existing.max_attempts !== undefined ? Number(existing.max_attempts) : null;
    if (body.maxAttempts !== undefined) {
      if (body.maxAttempts === null || String(body.maxAttempts).trim() === '') {
        nextMaxAttempts = null;
      } else {
        const parsedAttempts = Number(body.maxAttempts);
        if (!Number.isFinite(parsedAttempts) || parsedAttempts < 1) {
          res.status(400).json({ error: 'Batas pengerjaan harus berupa angka minimal 1 atau dikosongkan.' });
          return;
        }
        nextMaxAttempts = Math.floor(parsedAttempts);
      }
    }

    const nextSubject =
      body.subject !== undefined
        ? parseSubjectFilter(body.subject) || normalizeSubjectKey(existing.subject)
        : normalizeSubjectKey(existing.subject);
    const nextDescription =
      body.description !== undefined
        ? body.description && body.description.trim()
          ? body.description.trim()
          : null
        : (existing.description as string | null);
    const nextInstructions =
      body.instructions !== undefined
        ? body.instructions && body.instructions.trim()
          ? body.instructions.trim()
          : 'Bacalah setiap soal dengan teliti sebelum memilih jawaban.'
        : (existing.instructions as string | null);
    const nextCategory =
      body.category !== undefined
        ? body.category && body.category.trim()
          ? body.category.trim()
          : 'Simulasi TKA'
        : String(existing.category || 'Simulasi TKA');
    const nextStatus =
      body.status !== undefined
        ? normalizeExamPackageStatus(body.status, normalizeExamPackageStatus(existing.status, 'aktif'))
        : normalizeExamPackageStatus(existing.status, 'aktif');
    const nextStartAt = body.startAt !== undefined ? body.startAt || null : (existing.start_at as string | null);
    const nextEndAt = body.endAt !== undefined ? body.endAt || null : (existing.end_at as string | null);
    const nextRandomQ =
      body.randomizeQuestions === undefined ? Number(existing.randomize_questions) === 1 : Boolean(body.randomizeQuestions);
    const nextRandomOpt =
      body.randomizeOptions === undefined ? Number(existing.randomize_options) === 1 : Boolean(body.randomizeOptions);
    const nextAllowReview =
      body.allowReviewAfterSubmit === undefined
        ? Number(existing.allow_review_after_submit) === 1
        : Boolean(body.allowReviewAfterSubmit);
    const nextAccessMode =
      body.accessMode === 'token' || body.accessMode === 'gratis'
        ? body.accessMode
        : existing.access_mode === 'token'
          ? 'token'
          : 'gratis';
    const nextIsGlobal = body.isGlobal === undefined ? Number(existing.is_global) === 1 : Boolean(body.isGlobal);

    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE exam_packages
         SET subject = ?,
             status = ?,
             title = ?,
             description = ?,
             instructions = ?,
             category = ?,
             duration_minutes = ?,
             start_at = ?,
             end_at = ?,
             randomize_questions = ?,
             randomize_options = ?,
             allow_review_after_submit = ?,
             access_mode = ?,
             max_attempts = ?,
             is_global = ?,
             updated_at = datetime('now')
         WHERE id = ? AND deleted_at IS NULL`
      ).run(
        nextSubject,
        nextStatus,
        nextTitle,
        nextDescription,
        nextInstructions,
        nextCategory,
        nextDuration,
        nextStartAt,
        nextEndAt,
        nextRandomQ ? 1 : 0,
        nextRandomOpt ? 1 : 0,
        nextAllowReview ? 1 : 0,
        nextAccessMode,
        nextMaxAttempts,
        nextIsGlobal ? 1 : 0,
        id
      );

      if (Array.isArray(body.questionIds)) {
        const cleanQIds = Array.from(new Set(body.questionIds.map((qid) => String(qid).trim()).filter(Boolean)));
        db.prepare(`DELETE FROM exam_package_questions WHERE package_id = ?`).run(id);
        const ins = db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`);
        cleanQIds.forEach((qid, idx) => {
          ins.run(newUuid(), id, qid, idx + 1);
        });
      }

      writeActivityLog({
        userId: req.user!.id,
        schoolId: null,
        action: 'update_exam_package',
        entityType: 'exam_packages',
        entityId: id,
        details: { subject: nextSubject, title: nextTitle, durationMinutes: nextDuration, status: nextStatus },
      });
    });

    tx();
    res.json({ success: true, id });
  });

  router.delete('/admin/exam-packages/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const existing = db
      .prepare(`SELECT id, title, status FROM exam_packages WHERE id = ? AND deleted_at IS NULL LIMIT 1`)
      .get(id) as { id: string; title: string; status: string } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Paket ujian tidak ditemukan atau sudah dihapus.' });
      return;
    }

    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE exam_packages
         SET deleted_at = datetime('now'), status = 'arsip', updated_at = datetime('now')
         WHERE id = ? AND deleted_at IS NULL`
      ).run(id);

      db.prepare(`UPDATE exam_assignments SET is_active = 0 WHERE package_id = ?`).run(id);
      db.prepare(`UPDATE exam_sessions SET status = 'expired' WHERE package_id = ? AND status = 'in_progress'`).run(id);

      writeActivityLog({
        userId: req.user!.id,
        schoolId: null,
        action: 'delete_exam_package',
        entityType: 'exam_packages',
        entityId: id,
        details: { title: existing.title, previousStatus: existing.status },
      });
    });

    tx();
    res.json({ success: true, id });
  });

  router.post('/admin/exam-packages/:id/assign', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { schoolId, classId, dueAt } = req.body as { schoolId?: string; classId?: string; dueAt?: string };
    if (!schoolId) {
      res.status(400).json({ error: 'Sekolah wajib dipilih.' });
      return;
    }
    const assignId = newUuid();
    db.prepare(
      `INSERT INTO exam_assignments (id, package_id, school_id, class_id, assigned_by, due_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    ).run(assignId, id, schoolId, classId || null, req.user!.id, dueAt || null);
    res.status(201).json({ id: assignId });
  });

  // Exam Tokens Management (Admin Master)
  router.get('/admin/tokens', requireAuth, requireRole('admin_master'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT et.*, ep.title AS package_title
         FROM exam_tokens et
         LEFT JOIN exam_packages ep ON ep.id = et.package_id
         ORDER BY et.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      tokens: rows.map((r) => ({
        id: r.id,
        tokenCode: r.token_code,
        description: r.description,
        packageId: r.package_id,
        packageTitle: r.package_title || null,
        maxUses: r.max_uses !== null && r.max_uses !== undefined ? Number(r.max_uses) : null,
        usedCount: Number(r.used_count || 0),
        expiresAt: r.expires_at,
        isActive: r.is_active === 1,
        createdAt: r.created_at,
      })),
    });
  });

  router.post('/admin/tokens', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { tokenCode, description, packageId, maxUses, expiresAt, isActive } = req.body as {
      tokenCode?: string;
      description?: string;
      packageId?: string | null;
      maxUses?: number | null;
      expiresAt?: string | null;
      isActive?: boolean;
    };

    const rawCode = tokenCode?.trim()
      ? tokenCode.trim().toUpperCase()
      : `TKA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    if (!/^[A-Z0-9_-]{4,32}$/.test(rawCode)) {
      res.status(400).json({ error: 'Kode token harus 4–32 karakter (huruf kapital, angka, -, atau _).' });
      return;
    }

    const dup = db.prepare(`SELECT id FROM exam_tokens WHERE upper(token_code) = ? LIMIT 1`).get(rawCode);
    if (dup) {
      res.status(409).json({ error: 'Kode token tersebut sudah ada.' });
      return;
    }

    const cleanPkgId = packageId && packageId.trim() ? packageId.trim() : null;
    if (cleanPkgId) {
      const pkg = db.prepare(`SELECT id FROM exam_packages WHERE id = ? AND deleted_at IS NULL`).get(cleanPkgId);
      if (!pkg) {
        res.status(404).json({ error: 'Paket ujian target tidak ditemukan.' });
        return;
      }
    }

    const cleanMaxUses = maxUses !== undefined && maxUses !== null && Number(maxUses) > 0 ? Math.floor(Number(maxUses)) : null;
    const cleanExpires = expiresAt?.trim() ? expiresAt.trim() : null;
    const id = newUuid();

    db.prepare(
      `INSERT INTO exam_tokens (id, token_code, description, package_id, max_uses, used_count, expires_at, is_active, created_by)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`
    ).run(id, rawCode, description?.trim() || null, cleanPkgId, cleanMaxUses, cleanExpires, isActive === false ? 0 : 1, req.user!.id);

    writeActivityLog({
      userId: req.user!.id,
      schoolId: null,
      action: 'create_exam_token',
      entityType: 'exam_tokens',
      entityId: id,
      details: { tokenCode: rawCode, packageId: cleanPkgId },
    });

    res.status(201).json({ id, tokenCode: rawCode });
  });

  router.patch('/admin/tokens/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { tokenCode, description, packageId, maxUses, expiresAt, isActive } = req.body as {
      tokenCode?: string;
      description?: string | null;
      packageId?: string | null;
      maxUses?: number | null;
      expiresAt?: string | null;
      isActive?: boolean;
    };

    const existing = db.prepare(`SELECT id FROM exam_tokens WHERE id = ?`).get(id);
    if (!existing) {
      res.status(404).json({ error: 'Token tidak ditemukan.' });
      return;
    }

    let cleanCode: string | null = null;
    if (tokenCode !== undefined) {
      cleanCode = tokenCode.trim().toUpperCase();
      if (!/^[A-Z0-9_-]{4,32}$/.test(cleanCode)) {
        res.status(400).json({ error: 'Format kode token tidak valid (4–32 karakter A-Z, 0-9, -, _).' });
        return;
      }
      const dup = db.prepare(`SELECT id FROM exam_tokens WHERE upper(token_code) = ? AND id != ? LIMIT 1`).get(cleanCode, id);
      if (dup) {
        res.status(409).json({ error: 'Kode token sudah dipakai oleh token lain.' });
        return;
      }
    }

    db.prepare(
      `UPDATE exam_tokens
       SET token_code = COALESCE(?, token_code),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`
    ).run(cleanCode, isActive === undefined ? null : isActive ? 1 : 0, id);

    if (description !== undefined) {
      db.prepare(`UPDATE exam_tokens SET description = ? WHERE id = ?`).run(description?.trim() || null, id);
    }
    if (packageId !== undefined) {
      db.prepare(`UPDATE exam_tokens SET package_id = ? WHERE id = ?`).run(packageId?.trim() || null, id);
    }
    if (maxUses !== undefined) {
      const val = maxUses !== null && Number(maxUses) > 0 ? Math.floor(Number(maxUses)) : null;
      db.prepare(`UPDATE exam_tokens SET max_uses = ? WHERE id = ?`).run(val, id);
    }
    if (expiresAt !== undefined) {
      db.prepare(`UPDATE exam_tokens SET expires_at = ? WHERE id = ?`).run(expiresAt?.trim() || null, id);
    }

    writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'update_exam_token', entityType: 'exam_tokens', entityId: id });
    res.json({ success: true });
  });

  router.delete('/admin/tokens/:id', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    db.prepare(`DELETE FROM exam_tokens WHERE id = ?`).run(id);
    writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'delete_exam_token', entityType: 'exam_tokens', entityId: id });
    res.json({ success: true });
  });

  // Schedules, Announcements, Badges, Settings, Reports, Logs (Admin Master)
  router.get('/admin/schedules', requireAuth, requireRole('admin_master'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT a.*, s.name AS school_name FROM activity_schedules a
         LEFT JOIN schools s ON s.id = a.school_id
         ORDER BY a.activity_date ASC`
      )
      .all() as Array<Record<string, unknown>>;
    res.json({
      schedules: rows.map((r) => ({
        id: r.id,
        schoolId: r.school_id,
        schoolName: r.school_name,
        title: r.title,
        activityType: r.activity_type,
        activityDate: r.activity_date,
        startTime: r.start_time,
        endTime: r.end_time,
        description: r.description,
      })),
    });
  });

  router.post('/admin/schedules', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { schoolId, title, activityType, activityDate, startTime, endTime, description } = req.body as Record<string, string | undefined>;
    if (!title?.trim() || !activityDate) {
      res.status(400).json({ error: 'Judul kegiatan dan tanggal wajib diisi.' });
      return;
    }
    const id = newUuid();
    db.prepare(
      `INSERT INTO activity_schedules (id, school_id, title, activity_type, activity_date, start_time, end_time, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, schoolId || null, title.trim(), activityType || 'pembelajaran', activityDate, startTime || null, endTime || null, description || null, req.user!.id);
    res.status(201).json({ id });
  });

  router.delete('/admin/schedules/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    db.prepare(`DELETE FROM activity_schedules WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });

  router.get('/admin/announcements', requireAuth, requireRole('admin_master'), (_req, res) => {
    const rows = db.prepare(`SELECT * FROM announcements ORDER BY created_at DESC`).all() as Array<Record<string, unknown>>;
    res.json({
      announcements: rows.map((r) => ({
        id: r.id,
        schoolId: r.school_id,
        title: r.title,
        content: r.content,
        priority: r.priority,
        isPublished: r.is_published === 1,
        createdAt: r.created_at,
      })),
    });
  });

  router.post('/admin/announcements', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const { schoolId, title, content, priority } = req.body as {
      schoolId?: string | null;
      title?: string;
      content?: string;
      priority?: 'normal' | 'penting';
    };
    if (!title?.trim() || !content?.trim()) {
      res.status(400).json({ error: 'Judul dan isi pengumuman wajib diisi.' });
      return;
    }
    const id = newUuid();
    db.prepare(
      `INSERT INTO announcements (id, school_id, title, content, priority, is_published, created_by)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    ).run(id, schoolId || null, title.trim(), content.trim(), priority || 'normal', req.user!.id);
    res.status(201).json({ id });
  });

  router.delete('/admin/announcements/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    db.prepare(`DELETE FROM announcements WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });

  router.get('/admin/badges', requireAuth, requireRole('admin_master'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT b.*, (SELECT COUNT(*) FROM student_badges sb WHERE sb.badge_id = b.id) AS awarded_count
         FROM badges b ORDER BY b.order_index ASC`
      )
      .all() as Array<Record<string, unknown>>;
    res.json({
      badges: rows.map((r) => ({
        ...r,
        subject: normalizeSubjectKey(r.subject),
      })),
    });
  });

  router.patch('/admin/badges/:id', requireAuth, requireRole('admin_master'), (req, res) => {
    const { name, description, criteriaText } = req.body as { name?: string; description?: string; criteriaText?: string };
    db.prepare(
      `UPDATE badges SET name = COALESCE(?, name), description = COALESCE(?, description), criteria_text = COALESCE(?, criteria_text) WHERE id = ?`
    ).run(name?.trim() || null, description?.trim() || null, criteriaText?.trim() || null, req.params.id);
    res.json({ success: true });
  });

  router.get('/support-banner', requireAuth, (_req, res) => {
    res.json({ supportBanner: getSupportBannerConfig() });
  });

  router.get('/admin/settings', requireAuth, requireRole('admin_master'), (_req, res) => {
    res.json({ settings: getAppSettingsMap() });
  });

  router.put('/admin/settings', requireAuth, requireRole('admin_master'), (req: AuthenticatedRequest, res) => {
    const {
      platform_name,
      tagline,
      daily_motivations,
      lynk_id_url,
      promo_banner_text,
      support_banner_title,
      support_banner_description,
      support_banner_button_text,
      support_banner_url,
      support_banner_visible,
    } = req.body as {
      platform_name?: string;
      tagline?: string;
      daily_motivations?: string[];
      lynk_id_url?: string;
      promo_banner_text?: string;
      support_banner_title?: string;
      support_banner_description?: string;
      support_banner_button_text?: string;
      support_banner_url?: string;
      support_banner_visible?: boolean;
    };

    if (lynk_id_url !== undefined) {
      const safeLynk = sanitizeHttpUrl(lynk_id_url);
      if (!safeLynk) {
        res.status(400).json({ error: 'Tautan Lynk.id harus berupa URL http:// atau https:// yang valid.' });
        return;
      }
    }

    if (support_banner_url !== undefined) {
      const safeSupportUrl = sanitizeHttpUrl(support_banner_url, '');
      if (!safeSupportUrl) {
        res.status(400).json({ error: 'URL Lynk.id dukungan harus berupa URL http:// atau https:// yang valid.' });
        return;
      }
    }

    if (support_banner_visible !== undefined && typeof support_banner_visible !== 'boolean') {
      res.status(400).json({ error: 'Status tampil banner dukungan harus berupa nilai boolean.' });
      return;
    }

    const upsert = db.prepare(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
    );
    if (platform_name) upsert.run('platform_name', JSON.stringify(platform_name));
    if (tagline) upsert.run('tagline', JSON.stringify(tagline));
    if (Array.isArray(daily_motivations)) upsert.run('daily_motivations', JSON.stringify(daily_motivations));
    if (lynk_id_url !== undefined) {
      upsert.run('lynk_id_url', JSON.stringify(sanitizeHttpUrl(lynk_id_url)!));
    }
    if (promo_banner_text !== undefined && promo_banner_text.trim()) {
      upsert.run('promo_banner_text', JSON.stringify(promo_banner_text.trim()));
    }
    if (support_banner_title !== undefined && support_banner_title.trim()) {
      upsert.run('support_banner_title', JSON.stringify(support_banner_title.trim()));
    }
    if (support_banner_description !== undefined && support_banner_description.trim()) {
      upsert.run('support_banner_description', JSON.stringify(support_banner_description.trim()));
    }
    if (support_banner_button_text !== undefined && support_banner_button_text.trim()) {
      upsert.run('support_banner_button_text', JSON.stringify(support_banner_button_text.trim()));
    }
    if (support_banner_url !== undefined) {
      upsert.run('support_banner_url', JSON.stringify(sanitizeHttpUrl(support_banner_url, '')!));
    }
    if (support_banner_visible !== undefined) {
      upsert.run('support_banner_visible', JSON.stringify(support_banner_visible));
    }
    writeActivityLog({ userId: req.user!.id, schoolId: null, action: 'update_settings', entityType: 'app_settings' });
    res.json({ settings: getAppSettingsMap() });
  });

  router.get('/admin/reports', requireAuth, requireRole('admin_master'), (req, res) => {
    const schoolId = req.query.schoolId ? String(req.query.schoolId) : null;
    const subjectFilter = parseSubjectFilter(req.query.subject);

    const chapterParams: string[] = [];
    if (schoolId) chapterParams.push(schoolId, schoolId);
    if (subjectFilter) chapterParams.push(subjectFilter);

    const chapterStats = db
      .prepare(
        `SELECT c.id, c.title, c.subject, c.order_index,
          COALESCE(ROUND(AVG(ca.score), 1), 0) AS avg_score,
          COUNT(ca.id) AS attempts_count,
          COUNT(DISTINCT CASE WHEN lp.status IN ('sudah_dipelajari', 'sudah_menguasai') THEN lp.student_id END) AS completed_students
         FROM chapters c
         LEFT JOIN chapter_attempts ca ON ca.chapter_id = c.id ${schoolId ? 'AND ca.school_id = ?' : ''}
         LEFT JOIN learning_progress lp ON lp.chapter_id = c.id ${schoolId ? 'AND lp.school_id = ?' : ''}
         WHERE c.deleted_at IS NULL ${subjectFilter ? 'AND c.subject = ?' : ''}
         GROUP BY c.id
         ORDER BY c.subject ASC, c.order_index ASC`
      )
      .all(...chapterParams);

    const examParams: string[] = [];
    if (schoolId) examParams.push(schoolId);
    if (subjectFilter) examParams.push(subjectFilter);

    const examSummary = db
      .prepare(
        `SELECT ep.id, ep.title, ep.subject,
          COUNT(er.id) AS total_taken,
          COALESCE(ROUND(AVG(er.score), 1), 0) AS avg_score,
          COUNT(CASE WHEN er.score >= 70 THEN 1 END) AS passed_count
         FROM exam_packages ep
         LEFT JOIN exam_results er ON er.package_id = ep.id ${schoolId ? 'AND er.school_id = ?' : ''}
         WHERE ep.deleted_at IS NULL ${subjectFilter ? 'AND ep.subject = ?' : ''}
         GROUP BY ep.id
         ORDER BY ep.created_at DESC`
      )
      .all(...examParams);

    const studentResults = db
      .prepare(
        `SELECT p.id, p.full_name, s.name AS school_name, cl.name AS class_name,
          (SELECT COUNT(*) FROM learning_progress lp WHERE lp.student_id = p.id AND lp.status IN ('sudah_dipelajari', 'sudah_menguasai')) AS chapters_done,
          (SELECT COALESCE(ROUND(AVG(ca.score), 1), 0) FROM chapter_attempts ca WHERE ca.student_id = p.id) AS avg_practice,
          (SELECT COALESCE(ROUND(AVG(er.score), 1), 0) FROM exam_results er WHERE er.student_id = p.id) AS avg_exam,
          (SELECT COUNT(*) FROM student_badges sb WHERE sb.student_id = p.id) AS badges_count
         FROM profiles p
         JOIN student_profiles sp ON sp.user_id = p.id
         JOIN schools s ON s.id = sp.school_id
         LEFT JOIN classes cl ON cl.id = sp.class_id
         WHERE p.deleted_at IS NULL ${schoolId ? 'AND sp.school_id = ?' : ''}
         ORDER BY s.name ASC, p.full_name ASC`
      )
      .all(...(schoolId ? [schoolId] : []));

    res.json({ chapterStats, examSummary, studentResults });
  });

  router.get('/admin/logs', requireAuth, requireRole('admin_master'), (req, res) => {
    const limit = Math.min(200, Math.max(10, Number(req.query.limit) || 50));
    const rows = db
      .prepare(
        `SELECT l.*, p.full_name AS user_name, s.name AS school_name
         FROM activity_logs l
         LEFT JOIN profiles p ON p.id = l.user_id
         LEFT JOIN schools s ON s.id = l.school_id
         ORDER BY l.created_at DESC
         LIMIT ?`
      )
      .all(limit) as Array<Record<string, unknown>>;

    res.json({
      logs: rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        userName: r.user_name,
        schoolId: r.school_id,
        schoolName: r.school_name,
        action: r.action,
        entityType: r.entity_type,
        entityId: r.entity_id,
        details: r.details,
        createdAt: r.created_at,
      })),
    });
  });

  // ==========================================
  // 4. TEACHER (GURU) ROUTES - STRICT TENANT ISOLATION
  // ==========================================

  router.get('/teacher/dashboard', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;

    const studentCount = (
      db
        .prepare(`SELECT COUNT(*) AS c FROM student_profiles sp JOIN profiles p ON p.id = sp.user_id WHERE sp.school_id = ? AND p.deleted_at IS NULL`)
        .get(schoolId) as { c: number }
    ).c;
    const classCount = (db.prepare(`SELECT COUNT(*) AS c FROM classes WHERE school_id = ?`).get(schoolId) as { c: number }).c;
    const avgPractice = (
      db.prepare(`SELECT COALESCE(ROUND(AVG(score), 1), 0) AS a FROM chapter_attempts WHERE school_id = ?`).get(schoolId) as { a: number }
    ).a;
    const avgExam = (
      db.prepare(`SELECT COALESCE(ROUND(AVG(score), 1), 0) AS a FROM exam_results WHERE school_id = ?`).get(schoolId) as { a: number }
    ).a;

    const recentAttempts = db
      .prepare(
        `SELECT ca.id, ca.score, ca.created_at, p.full_name AS student_name, c.title AS chapter_title, c.subject AS subject
         FROM chapter_attempts ca
         JOIN profiles p ON p.id = ca.student_id
         JOIN chapters c ON c.id = ca.chapter_id
         WHERE ca.school_id = ?
         ORDER BY ca.created_at DESC LIMIT 8`
      )
      .all(schoolId);

    const schedules = db
      .prepare(`SELECT * FROM activity_schedules WHERE school_id IS NULL OR school_id = ? ORDER BY activity_date ASC LIMIT 10`)
      .all(schoolId);

    const practiceClassRows = db
      .prepare(
        `SELECT 'practice' AS source, COALESCE(c.subject, 'bahasa_indonesia') AS subject,
                sp.class_id AS class_id, cl.name AS class_name,
                ca.score AS score, ca.created_at AS created_at
         FROM chapter_attempts ca
         JOIN chapters c ON c.id = ca.chapter_id
         JOIN student_profiles sp ON sp.user_id = ca.student_id
         LEFT JOIN classes cl ON cl.id = sp.class_id
         WHERE ca.school_id = ?
         ORDER BY ca.created_at ASC`
      )
      .all(schoolId);

    const examClassRows = db
      .prepare(
        `SELECT 'exam' AS source, COALESCE(ep.subject, 'bahasa_indonesia') AS subject,
                sp.class_id AS class_id, cl.name AS class_name,
                er.score AS score, er.created_at AS created_at
         FROM exam_results er
         JOIN exam_packages ep ON ep.id = er.package_id
         JOIN student_profiles sp ON sp.user_id = er.student_id
         LEFT JOIN classes cl ON cl.id = sp.class_id
         WHERE er.school_id = ?
         ORDER BY er.created_at ASC`
      )
      .all(schoolId);

    const classPerformanceRecords = [...practiceClassRows, ...examClassRows];

    res.json({
      studentCount,
      classCount,
      avgPractice,
      avgExam,
      recentAttempts,
      schedules,
      classPerformanceRecords,
    });
  });

  router.get('/teacher/classes', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;
    const rows = db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM student_profiles sp JOIN profiles p ON p.id = sp.user_id WHERE sp.class_id = c.id AND p.deleted_at IS NULL) AS student_count
         FROM classes c WHERE c.school_id = ? ORDER BY c.grade_level ASC, c.name ASC`
      )
      .all(schoolId) as Array<Record<string, unknown>>;

    res.json({
      classes: rows.map((r) => ({
        id: r.id,
        schoolId: r.school_id,
        name: r.name,
        gradeLevel: r.grade_level,
        academicYear: r.academic_year,
        isActive: r.is_active === 1,
        studentCount: r.student_count,
      })),
    });
  });

  router.post('/teacher/classes', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, (req.body as { schoolId?: string }).schoolId);
    if (!schoolId) return;
    const { name, gradeLevel, academicYear } = req.body as { name?: string; gradeLevel?: number; academicYear?: string };
    if (!name?.trim()) {
      res.status(400).json({ error: 'Nama kelas wajib diisi.' });
      return;
    }
    const id = newUuid();
    try {
      db.prepare(`INSERT INTO classes (id, school_id, name, grade_level, academic_year) VALUES (?, ?, ?, ?, ?)`).run(
        id,
        schoolId,
        name.trim(),
        Number(gradeLevel) || 6,
        academicYear?.trim() || '2026/2027'
      );
      res.status(201).json({ id, name: name.trim(), schoolId });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  router.get('/teacher/students', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;
    const rows = db
      .prepare(
        `SELECT p.id, p.username, p.email, p.full_name, p.is_active, p.created_at,
                sp.school_id, sp.class_id, c.name AS class_name, sp.nisn,
                (SELECT COUNT(*) FROM student_badges sb WHERE sb.student_id = p.id) AS badges_count,
                (SELECT COALESCE(ROUND(AVG(ca.score), 1), 0) FROM chapter_attempts ca WHERE ca.student_id = p.id) AS avg_practice,
                (SELECT COALESCE(ROUND(AVG(er.score), 1), 0) FROM exam_results er WHERE er.student_id = p.id) AS avg_exam
         FROM profiles p
         JOIN user_roles ur ON ur.user_id = p.id AND ur.role = 'peserta_didik'
         JOIN student_profiles sp ON sp.user_id = p.id
         LEFT JOIN classes c ON c.id = sp.class_id
         WHERE sp.school_id = ? AND p.deleted_at IS NULL
         ORDER BY p.full_name ASC`
      )
      .all(schoolId) as Array<Record<string, unknown>>;

    res.json({
      students: rows.map((r) => ({
        id: r.id,
        username: r.username,
        email: r.email,
        fullName: r.full_name,
        isActive: r.is_active === 1,
        schoolId: r.school_id,
        classId: r.class_id,
        className: r.class_name,
        nisn: r.nisn,
        badgesCount: r.badges_count,
        avgPractice: r.avg_practice,
        avgExam: r.avg_exam,
        createdAt: r.created_at,
      })),
    });
  });

  router.post('/teacher/students', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, (req.body as { schoolId?: string }).schoolId);
    if (!schoolId) return;
    const { fullName, nisn, classId, username, password } = req.body as {
      fullName?: string;
      nisn?: string;
      classId?: string;
      username?: string;
      password?: string;
    };

    if (!fullName?.trim() || !username?.trim() || !password || password.length < 6) {
      res.status(400).json({ error: 'Nama lengkap, username, dan password awal (min. 6 karakter) wajib diisi.' });
      return;
    }

    if (classId) {
      const validClass = db.prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`).get(classId, schoolId);
      if (!validClass) {
        res.status(403).json({ error: 'Kelas tidak berasal dari sekolah Anda.' });
        return;
      }
    }

    const userId = newUuid();
    const tx = db.transaction(() => {
      db.prepare(`INSERT INTO profiles (id, username, full_name, password_hash, is_active) VALUES (?, ?, ?, ?, 1)`).run(
        userId,
        username.trim().toLowerCase(),
        fullName.trim(),
        hashPassword(password)
      );
      db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'peserta_didik')`).run(newUuid(), userId);
      db.prepare(`INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active) VALUES (?, ?, ?, 'peserta_didik', 1)`).run(
        newUuid(),
        userId,
        schoolId
      );
      db.prepare(`INSERT INTO student_profiles (id, user_id, school_id, class_id, nisn) VALUES (?, ?, ?, ?, ?)`).run(
        newUuid(),
        userId,
        schoolId,
        classId || null,
        nisn?.trim() || null
      );
      writeActivityLog({ userId: req.user!.id, schoolId, action: 'teacher_create_student', entityType: 'profiles', entityId: userId });
    });

    try {
      tx();
      res.status(201).json({ id: userId, schoolId });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.post('/teacher/students/import', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, (req.body as { schoolId?: string }).schoolId);
    if (!schoolId) return;
    const { csvText } = req.body as { csvText?: string };
    if (!csvText?.trim()) {
      res.status(400).json({ error: 'Data CSV wajib diisi.' });
      return;
    }

    const parsed = parseStudentCsv(csvText);
    if (parsed.rows.length === 0) {
      res.status(400).json({ error: parsed.errors.join(' ') || 'Tidak ada baris peserta valid.' });
      return;
    }

    let importedCount = 0;
    const rowErrors: string[] = [...parsed.errors];

    const findClass = db.prepare(`SELECT id FROM classes WHERE school_id = ? AND lower(name) = lower(?) LIMIT 1`);
    const insClass = db.prepare(`INSERT INTO classes (id, school_id, name, grade_level) VALUES (?, ?, ?, 6)`);

    for (const r of parsed.rows) {
      try {
        let cls = findClass.get(schoolId, r.className) as { id: string } | undefined;
        if (!cls) {
          const cid = newUuid();
          insClass.run(cid, schoolId, r.className);
          cls = { id: cid };
        }
        const userId = newUuid();
        db.transaction(() => {
          db.prepare(`INSERT INTO profiles (id, username, full_name, password_hash, is_active) VALUES (?, ?, ?, ?, 1)`).run(
            userId,
            r.username,
            r.fullName,
            hashPassword(r.password)
          );
          db.prepare(`INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'peserta_didik')`).run(newUuid(), userId);
          db.prepare(`INSERT INTO school_memberships (id, user_id, school_id, member_role, is_active) VALUES (?, ?, ?, 'peserta_didik', 1)`).run(
            newUuid(),
            userId,
            schoolId
          );
          db.prepare(`INSERT INTO student_profiles (id, user_id, school_id, class_id, nisn) VALUES (?, ?, ?, ?, ?)`).run(
            newUuid(),
            userId,
            schoolId,
            cls!.id,
            r.nisn || null
          );
        })();
        importedCount += 1;
      } catch (err) {
        rowErrors.push(`${r.username}: ${(err as Error).message}`);
      }
    }

    writeActivityLog({
      userId: req.user!.id,
      schoolId,
      action: 'teacher_import_students',
      entityType: 'student_profiles',
      details: { importedCount },
    });
    res.status(201).json({ importedCount, errors: rowErrors });
  });

  router.patch('/teacher/students/:id', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = req.user!.schoolId!;
    const studentId = req.params.id;
    const student = db
      .prepare(`SELECT user_id, school_id FROM student_profiles WHERE user_id = ?`)
      .get(studentId) as { user_id: string; school_id: string } | undefined;

    if (!student || student.school_id !== schoolId) {
      writeActivityLog({
        userId: req.user!.id,
        schoolId,
        action: 'blocked_cross_school_student_edit',
        entityType: 'security',
        entityId: studentId,
      });
      res.status(403).json({ error: 'Peserta didik tidak ditemukan di sekolah Anda.' });
      return;
    }

    const { fullName, nisn, classId, isActive, resetPassword } = req.body as {
      fullName?: string;
      nisn?: string;
      classId?: string | null;
      isActive?: boolean;
      resetPassword?: string;
    };

    const tx = db.transaction(() => {
      if (fullName?.trim() || typeof isActive === 'boolean' || (resetPassword && resetPassword.length >= 6)) {
        db.prepare(
          `UPDATE profiles
           SET full_name = COALESCE(?, full_name),
               is_active = COALESCE(?, is_active),
               password_hash = COALESCE(?, password_hash),
               updated_at = datetime('now')
           WHERE id = ?`
        ).run(
          fullName?.trim() || null,
          typeof isActive === 'boolean' ? (isActive ? 1 : 0) : null,
          resetPassword && resetPassword.length >= 6 ? hashPassword(resetPassword) : null,
          studentId
        );
      }
      const hasNisn = nisn !== undefined;
      const hasClassId = classId !== undefined;
      if (hasNisn || hasClassId) {
        const normalizedClassId = hasClassId ? (classId ? String(classId).trim() : null) : undefined;
        if (normalizedClassId) {
          const validClass = db.prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`).get(normalizedClassId, schoolId);
          if (!validClass) throw new Error('Kelas tidak valid untuk sekolah Anda.');
        }
        const setClauses: string[] = [`updated_at = datetime('now')`];
        const params: unknown[] = [];
        if (hasNisn) {
          setClauses.push(`nisn = ?`);
          params.push(nisn && String(nisn).trim() ? String(nisn).trim() : null);
        }
        if (hasClassId) {
          setClauses.push(`class_id = ?`);
          params.push(normalizedClassId ?? null);
        }
        params.push(studentId, schoolId);
        db.prepare(
          `UPDATE student_profiles
           SET ${setClauses.join(', ')}
           WHERE user_id = ? AND school_id = ?`
        ).run(...params);
      }
    });

    try {
      tx();
      res.json({ success: true });
    } catch (err) {
      const mapped = friendlyConstraintError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  router.get('/teacher/reports', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;
    const subjectFilter = parseSubjectFilter(req.query.subject);

    const studentReports = db
      .prepare(
        `SELECT p.id, p.full_name, p.username, sp.nisn, sp.class_id AS class_id, c.name AS class_name,
          (SELECT COUNT(*) FROM learning_progress lp WHERE lp.student_id = p.id AND lp.school_id = ? AND lp.status IN ('sudah_dipelajari', 'sudah_menguasai')) AS chapters_done,
          (SELECT COALESCE(ROUND(AVG(ca.score), 1), 0) FROM chapter_attempts ca WHERE ca.student_id = p.id AND ca.school_id = ?) AS avg_practice,
          (SELECT COALESCE(ROUND(AVG(er.score), 1), 0) FROM exam_results er WHERE er.student_id = p.id AND er.school_id = ?) AS avg_exam,
          (SELECT COUNT(*) FROM student_badges sb WHERE sb.student_id = p.id AND sb.school_id = ?) AS badges_count
         FROM profiles p
         JOIN student_profiles sp ON sp.user_id = p.id
         LEFT JOIN classes c ON c.id = sp.class_id
         WHERE sp.school_id = ? AND p.deleted_at IS NULL
         ORDER BY p.full_name ASC`
      )
      .all(schoolId, schoolId, schoolId, schoolId, schoolId);

    const chapterStats = db
      .prepare(
        `SELECT c.id, c.title, c.subject, c.order_index,
          COALESCE(ROUND(AVG(ca.score), 1), 0) AS avg_score,
          COUNT(ca.id) AS attempts_count
         FROM chapters c
         LEFT JOIN chapter_attempts ca ON ca.chapter_id = c.id AND ca.school_id = ?
         WHERE c.deleted_at IS NULL AND c.is_published = 1 ${subjectFilter ? 'AND c.subject = ?' : ''}
         GROUP BY c.id ORDER BY c.subject ASC, c.order_index ASC`
      )
      .all(...(subjectFilter ? [schoolId, subjectFilter] : [schoolId]));

    const studentChapterProgress = db
      .prepare(
        `SELECT lp.student_id, lp.chapter_id, lp.status, lp.material_read, lp.mastery_percent, lp.best_score, lp.attempts_count
         FROM learning_progress lp
         JOIN chapters c ON c.id = lp.chapter_id
         WHERE lp.school_id = ? AND c.deleted_at IS NULL AND c.is_published = 1`
      )
      .all(schoolId);

    const examResults = db
      .prepare(
        `SELECT er.*, ep.title AS package_title, ep.subject AS subject, p.full_name AS student_name, cl.name AS class_name
         FROM exam_results er
         JOIN exam_packages ep ON ep.id = er.package_id
         JOIN profiles p ON p.id = er.student_id
         JOIN student_profiles sp ON sp.user_id = p.id
         LEFT JOIN classes cl ON cl.id = sp.class_id
         WHERE er.school_id = ? ${subjectFilter ? 'AND ep.subject = ?' : ''}
         ORDER BY er.created_at DESC`
      )
      .all(...(subjectFilter ? [schoolId, subjectFilter] : [schoolId]));

    const studentBadges = db
      .prepare(
        `SELECT sb.student_id, p.full_name AS student_name, b.name AS badge_name, b.code, sb.awarded_at
         FROM student_badges sb
         JOIN profiles p ON p.id = sb.student_id
         JOIN badges b ON b.id = sb.badge_id
         WHERE sb.school_id = ?
         ORDER BY sb.awarded_at DESC`
      )
      .all(schoolId);

    const totalActivePackages = (
      db
        .prepare(`SELECT COUNT(*) AS c FROM exam_packages WHERE deleted_at IS NULL AND status IN ('aktif', 'selesai')`)
        .get() as { c: number }
    ).c;

    const totalBadgesCount = (
      db.prepare(`SELECT COUNT(*) AS c FROM badges`).get() as { c: number }
    ).c;

    res.json({
      studentReports,
      chapterStats,
      studentChapterProgress,
      examResults,
      studentBadges,
      totalActivePackages,
      totalBadgesCount,
    });
  });

  router.get('/teacher/exam-packages', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;
    const subjectFilter = parseSubjectFilter(req.query.subject);

    const packages = db
      .prepare(
        `SELECT ep.*,
          (SELECT COUNT(*) FROM exam_package_questions epq WHERE epq.package_id = ep.id) AS question_count
         FROM exam_packages ep
         WHERE ep.deleted_at IS NULL AND ep.status IN ('aktif', 'selesai')
         ${subjectFilter ? 'AND ep.subject = ?' : ''}
         ORDER BY ep.created_at DESC`
      )
      .all(...(subjectFilter ? [subjectFilter] : [])) as Array<Record<string, unknown>>;

    const assignments = db
      .prepare(
        `SELECT ea.*, c.name AS class_name
         FROM exam_assignments ea
         LEFT JOIN classes c ON c.id = ea.class_id
         WHERE ea.school_id = ?`
      )
      .all(schoolId) as Array<Record<string, unknown>>;

    res.json({
      packages: packages.map((p) => ({
        id: p.id,
        subject: normalizeSubjectKey(p.subject),
        title: p.title,
        description: p.description,
        category: p.category,
        durationMinutes: p.duration_minutes,
        status: p.status,
        questionCount: p.question_count,
        assignments: assignments.filter((a) => a.package_id === p.id),
      })),
    });
  });

  router.post('/teacher/exam-assignments', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, (req.body as { schoolId?: string }).schoolId);
    if (!schoolId) return;
    const { packageId, packageIds, classId, dueAt } = req.body as {
      packageId?: string;
      packageIds?: string[];
      classId?: string;
      dueAt?: string;
    };

    const rawIds = [
      ...(Array.isArray(packageIds) ? packageIds : []),
      ...(packageId ? [packageId] : []),
    ]
      .map((id) => String(id).trim())
      .filter(Boolean);
    const targetPackageIds = Array.from(new Set(rawIds));

    if (targetPackageIds.length === 0) {
      res.status(400).json({ error: 'Minimal 1 paket ujian wajib dipilih.' });
      return;
    }

    if (classId) {
      const cls = db.prepare(`SELECT id FROM classes WHERE id = ? AND school_id = ?`).get(classId, schoolId);
      if (!cls) {
        res.status(403).json({ error: 'Kelas tidak berasal dari sekolah Anda.' });
        return;
      }
    }

    const placeholders = targetPackageIds.map(() => '?').join(',');
    const validPackages = db
      .prepare(
        `SELECT id FROM exam_packages
         WHERE id IN (${placeholders}) AND deleted_at IS NULL AND status IN ('aktif', 'selesai')`
      )
      .all(...targetPackageIds) as Array<{ id: string }>;

    if (validPackages.length !== targetPackageIds.length) {
      res.status(400).json({ error: 'Sebagian paket ujian tidak ditemukan atau belum aktif.' });
      return;
    }

    const createdIds: string[] = [];
    let firstExistingId: string | null = null;

    const tx = db.transaction(() => {
      const findExisting = classId
        ? db.prepare(
            `SELECT id FROM exam_assignments
             WHERE package_id = ? AND school_id = ? AND class_id = ? AND is_active = 1
             LIMIT 1`
          )
        : db.prepare(
            `SELECT id FROM exam_assignments
             WHERE package_id = ? AND school_id = ? AND class_id IS NULL AND is_active = 1
             LIMIT 1`
          );

      const ins = db.prepare(
        `INSERT INTO exam_assignments (id, package_id, school_id, class_id, assigned_by, due_at, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      );

      for (const pkgId of targetPackageIds) {
        const existing = (
          classId ? findExisting.get(pkgId, schoolId, classId) : findExisting.get(pkgId, schoolId)
        ) as { id: string } | undefined;

        if (existing) {
          if (!firstExistingId) firstExistingId = existing.id;
          continue;
        }

        const id = newUuid();
        ins.run(id, pkgId, schoolId, classId || null, req.user!.id, dueAt || null);
        createdIds.push(id);
      }
    });

    tx();
    res.status(201).json({
      id: createdIds[0] ?? firstExistingId,
      createdIds,
      assignedCount: createdIds.length,
      schoolId,
    });
  });

  router.delete('/teacher/exam-assignments/:id', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = req.user!.schoolId!;
    const existing = db.prepare(`SELECT school_id FROM exam_assignments WHERE id = ?`).get(req.params.id) as { school_id: string } | undefined;
    if (!existing || existing.school_id !== schoolId) {
      res.status(403).json({ error: 'Penugasan tidak ditemukan di sekolah Anda.' });
      return;
    }
    db.prepare(`DELETE FROM exam_assignments WHERE id = ? AND school_id = ?`).run(req.params.id, schoolId);
    res.json({ success: true });
  });

  router.get('/teacher/schedules', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, req.query.schoolId as string | undefined);
    if (!schoolId) return;
    const rows = db
      .prepare(`SELECT * FROM activity_schedules WHERE school_id IS NULL OR school_id = ? ORDER BY activity_date ASC`)
      .all(schoolId);
    res.json({ schedules: rows });
  });

  router.post('/teacher/schedules', requireAuth, requireRole('guru'), (req: AuthenticatedRequest, res) => {
    const schoolId = assertTenantSchoolScope(req, res, (req.body as { schoolId?: string }).schoolId);
    if (!schoolId) return;
    const { title, activityType, activityDate, startTime, endTime, description } = req.body as Record<string, string | undefined>;
    if (!title?.trim() || !activityDate) {
      res.status(400).json({ error: 'Judul dan tanggal kegiatan wajib diisi.' });
      return;
    }
    const id = newUuid();
    db.prepare(
      `INSERT INTO activity_schedules (id, school_id, title, activity_type, activity_date, start_time, end_time, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, schoolId, title.trim(), activityType || 'pembelajaran', activityDate, startTime || null, endTime || null, description || null, req.user!.id);
    res.status(201).json({ id, schoolId });
  });

  // ==========================================
  // 5. STUDENT (PESERTA DIDIK) ROUTES
  // ==========================================

  router.get('/student/dashboard', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;

    const settings = getAppSettingsMap();
    const motivations =
      Array.isArray(settings.daily_motivations) && settings.daily_motivations.length > 0
        ? (settings.daily_motivations as string[])
        : [
            'Setiap langkah belajar adalah bekal menuju keberhasilan. Teruslah berusaha, berani mencoba, dan jangan mudah menyerah. Kuasai Bahasa Indonesia, Matematika, dan IPAS dengan penuh semangat. Percayalah, setiap usaha yang kamu lakukan hari ini akan membawamu semakin dekat dengan cita-cita. Kamu pasti bisa menjadi generasi hebat!',
          ];
    const dayIndex = new Date().getDate() % motivations.length;

    const totalPublishedChapters = (
      db.prepare(`SELECT COUNT(*) AS c FROM chapters WHERE is_published = 1 AND deleted_at IS NULL`).get() as { c: number }
    ).c;

    const chaptersCompleted = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM learning_progress lp
           JOIN chapters c ON c.id = lp.chapter_id
           WHERE lp.student_id = ? AND lp.school_id = ? AND c.deleted_at IS NULL AND lp.status IN ('sudah_dipelajari', 'sudah_menguasai')`
        )
        .get(user.id, schoolId) as { c: number }
    ).c;

    const practiceQCount = (
      db.prepare(`SELECT COALESCE(SUM(total_questions), 0) AS s FROM chapter_attempts WHERE student_id = ? AND school_id = ?`).get(user.id, schoolId) as { s: number }
    ).s;
    const examQCount = (
      db.prepare(`SELECT COALESCE(SUM(total_questions), 0) AS s FROM exam_results WHERE student_id = ? AND school_id = ?`).get(user.id, schoolId) as { s: number }
    ).s;

    const badgesEarnedCount = (
      db.prepare(`SELECT COUNT(*) AS c FROM student_badges WHERE student_id = ? AND school_id = ?`).get(user.id, schoolId) as { c: number }
    ).c;

    const totalBadgesCount = (
      db.prepare(`SELECT COUNT(*) AS c FROM badges`).get() as { c: number }
    ).c;

    const announcements = db
      .prepare(
        `SELECT * FROM announcements
         WHERE is_published = 1 AND (school_id IS NULL OR school_id = ?)
         ORDER BY created_at DESC LIMIT 5`
      )
      .all(schoolId) as Array<Record<string, unknown>>;

    const schedules = db
      .prepare(
        `SELECT * FROM activity_schedules
         WHERE school_id IS NULL OR school_id = ?
         ORDER BY activity_date ASC LIMIT 12`
      )
      .all(schoolId) as Array<Record<string, unknown>>;

    const examResults = db
      .prepare(
        `SELECT er.id, er.package_id, ep.title AS package_title, ep.subject AS subject,
                er.score, er.correct_count, er.total_questions, er.percentage, er.created_at
         FROM exam_results er
         JOIN exam_packages ep ON ep.id = er.package_id
         WHERE er.student_id = ? AND er.school_id = ?
         ORDER BY er.created_at ASC`
      )
      .all(user.id, schoolId) as Array<{
      id: string;
      package_id: string;
      package_title: string;
      subject: string;
      score: number;
      correct_count: number;
      total_questions: number;
      percentage: number;
      created_at: string;
    }>;

    const totalActivePackages = (
      db
        .prepare(
          `SELECT COUNT(*) AS c
           FROM exam_packages ep
           WHERE ep.deleted_at IS NULL
             AND ep.status IN ('aktif', 'selesai')
             AND (
               ep.is_global = 1
               OR EXISTS (
                 SELECT 1 FROM exam_assignments ea
                 WHERE ea.package_id = ep.id
                   AND ea.school_id = ?
                   AND ea.is_active = 1
                   AND (ea.class_id IS NULL OR ea.class_id = ?)
               )
             )`
        )
        .get(schoolId, user.classId || '') as { c: number }
    ).c;

    res.json({
      dailyMotivation: motivations[dayIndex],
      stats: {
        totalPublishedChapters,
        chaptersCompleted,
        totalQuestionsAnswered: Number(practiceQCount) + Number(examQCount),
        badgesEarnedCount,
        totalBadgesCount,
      },
      examResults,
      totalActivePackages,
      announcements: announcements.map((a) => ({
        id: a.id,
        title: a.title,
        content: a.content,
        priority: a.priority,
        createdAt: a.created_at,
      })),
      schedules: schedules.map((s) => ({
        id: s.id,
        title: s.title,
        activityType: s.activity_type,
        activityDate: s.activity_date,
        startTime: s.start_time,
        endTime: s.end_time,
        description: s.description,
      })),
    });
  });

  router.get('/student/chapters', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const subjectFilter = parseSubjectFilter(req.query.subject);
    const params: string[] = [user.id];
    if (subjectFilter) params.push(subjectFilter);

    const rows = db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM learning_materials lm WHERE lm.chapter_id = c.id AND lm.is_published = 1) AS material_count,
          (SELECT COUNT(*) FROM questions q WHERE q.chapter_id = c.id AND q.is_practice_question = 1 AND q.is_active = 1 AND q.deleted_at IS NULL) AS practice_count,
          lp.status AS progress_status,
          lp.material_read,
          lp.mastery_percent,
          lp.best_score,
          lp.attempts_count
         FROM chapters c
         LEFT JOIN learning_progress lp ON lp.chapter_id = c.id AND lp.student_id = ?
         WHERE c.is_published = 1 AND c.deleted_at IS NULL
         ${subjectFilter ? 'AND c.subject = ?' : ''}
         ORDER BY c.order_index ASC, c.created_at ASC`
      )
      .all(...params) as Array<Record<string, unknown>>;

    res.json({
      chapters: rows.map((r) => ({
        id: r.id,
        subjectId: r.subject_id,
        subject: normalizeSubjectKey(r.subject),
        orderIndex: r.order_index,
        title: r.title,
        subtitle: r.subtitle,
        description: r.description,
        masteryTopicKey: r.mastery_topic_key,
        videoUrl: r.video_url || null,
        videoTitle: r.video_title || null,
        isPublished: r.is_published === 1,
        materialCount: r.material_count,
        practiceQuestionCount: r.practice_count,
        progress: {
          status: (r.progress_status as string) || 'belum_dipelajari',
          materialRead: r.material_read === 1,
          masteryPercent: Number(r.mastery_percent || 0),
          bestScore: Number(r.best_score || 0),
          attemptsCount: Number(r.attempts_count || 0),
        },
      })),
    });
  });

  router.get('/student/chapters/:id', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const chapter = db
      .prepare(`SELECT * FROM chapters WHERE id = ? AND is_published = 1 AND deleted_at IS NULL`)
      .get(req.params.id) as Record<string, unknown> | undefined;

    if (!chapter) {
      res.status(404).json({ error: 'Bab tidak ditemukan atau belum dipublikasikan.' });
      return;
    }

    const materials = db
      .prepare(`SELECT * FROM learning_materials WHERE chapter_id = ? AND is_published = 1 ORDER BY order_index ASC`)
      .all(req.params.id) as Array<Record<string, unknown>>;

    const files = db
      .prepare(`SELECT * FROM material_files WHERE chapter_id = ? ORDER BY created_at DESC`)
      .all(req.params.id) as Array<Record<string, unknown>>;

    const progress = db
      .prepare(`SELECT * FROM learning_progress WHERE student_id = ? AND chapter_id = ?`)
      .get(user.id, req.params.id) as Record<string, unknown> | undefined;

    const practiceCount = (
      db
        .prepare(`SELECT COUNT(*) AS c FROM questions WHERE chapter_id = ? AND is_practice_question = 1 AND is_active = 1 AND deleted_at IS NULL`)
        .get(req.params.id) as { c: number }
    ).c;

    res.json({
      chapter: {
        id: chapter.id,
        subject: normalizeSubjectKey(chapter.subject),
        orderIndex: chapter.order_index,
        title: chapter.title,
        subtitle: chapter.subtitle,
        description: chapter.description,
        videoUrl: chapter.video_url || null,
        videoTitle: chapter.video_title || null,
        practiceQuestionCount: practiceCount,
      },
      materials: materials.map((m) => ({
        id: m.id,
        chapterId: m.chapter_id,
        subchapterTitle: m.subchapter_title,
        orderIndex: m.order_index,
        explanation: m.explanation,
        keyPoints: JSON.parse(String(m.key_points || '[]')),
        examples: JSON.parse(String(m.examples || '[]')),
        summary: m.summary,
        keywords: JSON.parse(String(m.keywords || '[]')),
        videoUrl: m.video_url,
        illustrationUrl: buildSignedFileUrl((m.illustration_url as string | null) ?? null),
        files: files
          .filter((f) => f.material_id === m.id)
          .map((f) => ({
            id: f.id,
            fileName: f.file_name,
            fileType: f.file_type,
            fileSizeBytes: f.file_size_bytes,
            publicUrl: buildSignedFileUrl(String(f.storage_path)),
          })),
      })),
      chapterFiles: files.map((f) => ({
        id: f.id,
        fileName: f.file_name,
        fileType: f.file_type,
        fileSizeBytes: f.file_size_bytes,
        publicUrl: buildSignedFileUrl(String(f.storage_path)),
      })),
      progress: progress
        ? {
            status: progress.status,
            materialRead: progress.material_read === 1,
            masteryPercent: progress.mastery_percent,
            bestScore: progress.best_score,
            attemptsCount: progress.attempts_count,
          }
        : { status: 'belum_dipelajari', materialRead: false, masteryPercent: 0, bestScore: 0, attemptsCount: 0 },
    });
  });

  router.post('/student/chapters/:id/mark-read', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;
    const chapterId = req.params.id;

    const existing = db
      .prepare(`SELECT * FROM learning_progress WHERE student_id = ? AND chapter_id = ?`)
      .get(user.id, chapterId) as { best_score: number; attempts_count: number } | undefined;

    const bestScore = existing?.best_score ?? 0;
    const attemptsCount = existing?.attempts_count ?? 0;
    const mastery = computeChapterMastery({ materialRead: true, bestScore, attemptsCount });

    db.prepare(
      `INSERT INTO learning_progress (id, student_id, school_id, chapter_id, status, material_read, mastery_percent, best_score, attempts_count)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
       ON CONFLICT (student_id, chapter_id) DO UPDATE SET
         material_read = 1,
         status = excluded.status,
         mastery_percent = MAX(learning_progress.mastery_percent, excluded.mastery_percent),
         updated_at = datetime('now')`
    ).run(newUuid(), user.id, schoolId, chapterId, mastery.status, mastery.masteryPercent, bestScore, attemptsCount);

    const newlyUnlockedBadges = syncAndEvaluateStudentBadges(user.id, schoolId);
    res.json({ progress: { ...mastery, materialRead: true }, newlyUnlockedBadges });
  });

  router.get('/student/chapters/:id/practice', requireAuth, requireRole('peserta_didik'), (req, res) => {
    const rows = db
      .prepare(
        `SELECT id FROM questions
         WHERE chapter_id = ? AND is_practice_question = 1 AND is_active = 1 AND deleted_at IS NULL
         ORDER BY created_at ASC LIMIT 10`
      )
      .all(req.params.id) as Array<{ id: string }>;

    const questions = fetchQuestionsFull(rows.map((r) => r.id), false);
    res.json({ questions });
  });

  router.post('/student/chapters/:id/practice/submit', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;
    const chapterId = req.params.id;
    const { answers } = req.body as { answers?: Record<string, AnswerPayload> };

    const qRows = db
      .prepare(
        `SELECT id FROM questions
         WHERE chapter_id = ? AND is_practice_question = 1 AND is_active = 1 AND deleted_at IS NULL
         ORDER BY created_at ASC LIMIT 10`
      )
      .all(chapterId) as Array<{ id: string }>;

    if (qRows.length === 0) {
      res.status(400).json({ error: 'Belum ada soal latihan pada bab ini.' });
      return;
    }

    const fullQuestions = fetchQuestionsFull(qRows.map((r) => r.id), true);
    const summary = scoreAssessment(fullQuestions, answers ?? {});

    const review = fullQuestions.map((q) => {
      const detail = summary.details.find((d) => d.questionId === q.id)!;
      return {
        questionId: q.id,
        promptText: q.promptText,
        questionType: q.questionType,
        studentAnswer: answers?.[q.id] ?? null,
        isCorrect: detail.isFullyCorrect,
        ratio: detail.ratio,
        explanation: q.explanation || 'Belum ada pembahasan.',
        correctOptions: q.options.filter((o) => o.isCorrect).map((o) => formatOptionReviewLabel(o)),
        correctOptionDetails: q.options
          .filter((o) => o.isCorrect)
          .map((o) => ({ optionKey: o.optionKey, optionText: o.optionText, imageUrl: o.imageUrl ?? null })),
        correctCategories: q.categoryItems.map((c) => ({
          itemText: c.itemText,
          imageUrl: c.imageUrl ?? null,
          correctCategory: c.correctCategory,
        })),
      };
    });

    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO chapter_attempts (id, student_id, school_id, chapter_id, score, correct_count, total_questions, answers_detail)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(newUuid(), user.id, schoolId, chapterId, summary.score, summary.correctCount, summary.totalQuestions, JSON.stringify(answers ?? {}));

      const existing = db
        .prepare(`SELECT * FROM learning_progress WHERE student_id = ? AND chapter_id = ?`)
        .get(user.id, chapterId) as { material_read: number; best_score: number; attempts_count: number } | undefined;

      const materialRead = existing ? existing.material_read === 1 : true;
      const bestScore = Math.max(existing?.best_score ?? 0, summary.score);
      const attemptsCount = (existing?.attempts_count ?? 0) + 1;
      const mastery = computeChapterMastery({ materialRead, bestScore, attemptsCount });

      db.prepare(
        `INSERT INTO learning_progress (id, student_id, school_id, chapter_id, status, material_read, mastery_percent, best_score, attempts_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (student_id, chapter_id) DO UPDATE SET
           status = excluded.status,
           mastery_percent = excluded.mastery_percent,
           best_score = excluded.best_score,
           attempts_count = excluded.attempts_count,
           updated_at = datetime('now')`
      ).run(newUuid(), user.id, schoolId, chapterId, mastery.status, materialRead ? 1 : 0, mastery.masteryPercent, bestScore, attemptsCount);

      writeActivityLog({
        userId: user.id,
        schoolId,
        action: 'submit_chapter_practice',
        entityType: 'chapter_attempts',
        entityId: chapterId,
        details: { score: summary.score },
      });
    });

    tx();
    const newlyUnlockedBadges = syncAndEvaluateStudentBadges(user.id, schoolId);
    res.json({ summary, review, newlyUnlockedBadges });
  });

  router.get('/student/report', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;

    const chapters = db
      .prepare(
        `SELECT c.id, c.title, c.subject, c.order_index, lp.status, lp.mastery_percent, lp.best_score, lp.attempts_count
         FROM chapters c
         LEFT JOIN learning_progress lp ON lp.chapter_id = c.id AND lp.student_id = ?
         WHERE c.is_published = 1 AND c.deleted_at IS NULL
         ORDER BY c.subject ASC, c.order_index ASC`
      )
      .all(user.id) as Array<{
      id: string;
      title: string;
      subject: string;
      order_index: number;
      status: string | null;
      mastery_percent: number | null;
      best_score: number | null;
      attempts_count: number | null;
    }>;

    const attempts = db
      .prepare(
        `SELECT ca.id, ca.chapter_id, c.title AS chapter_title, c.subject AS subject, ca.score, ca.correct_count, ca.total_questions, ca.created_at
         FROM chapter_attempts ca
         JOIN chapters c ON c.id = ca.chapter_id
         WHERE ca.student_id = ? AND ca.school_id = ?
         ORDER BY ca.created_at DESC`
      )
      .all(user.id, schoolId) as Array<{
      id: string;
      chapter_id: string;
      chapter_title: string;
      subject: string;
      score: number;
      correct_count: number;
      total_questions: number;
      created_at: string;
    }>;

    const examResults = db
      .prepare(
        `SELECT er.*, ep.title AS package_title, ep.subject AS subject
         FROM exam_results er
         JOIN exam_packages ep ON ep.id = er.package_id
         WHERE er.student_id = ? AND er.school_id = ?
         ORDER BY er.created_at DESC`
      )
      .all(user.id, schoolId) as Array<Record<string, unknown>>;

    const allScores = [...attempts.map((a) => a.score), ...examResults.map((e) => Number(e.score))];
    const avgScore = allScores.length > 0 ? Math.round(allScores.reduce((s, n) => s + n, 0) / allScores.length) : 0;
    const highestScore = allScores.length > 0 ? Math.max(...allScores) : 0;
    const totalQuestionsAnswered =
      attempts.reduce((s, a) => s + a.total_questions, 0) + examResults.reduce((s, e) => s + Number(e.total_questions), 0);

    const masteredChapters = chapters.filter((c) => (c.best_score ?? 0) >= 80).map((c) => c.title);
    const weakChapters = chapters.filter((c) => (c.attempts_count ?? 0) > 0 && (c.best_score ?? 0) < 75).map((c) => c.title);
    const notStartedChapters = chapters.filter((c) => !c.status || c.status === 'belum_dipelajari').map((c) => c.title);

    const timeline = [
      ...attempts.map((a) => ({ label: a.chapter_title, score: a.score, date: a.created_at, type: 'Latihan' })),
      ...examResults.map((e) => ({ label: String(e.package_title), score: Number(e.score), date: String(e.created_at), type: 'Ujian TKA' })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    const firstName = user.fullName.split(' ')[0];
    const recommendation = buildLearningRecommendation({
      studentFirstName: firstName,
      masteredChapterTitles: masteredChapters,
      weakChapterTitles: weakChapters.length > 0 ? weakChapters : notStartedChapters,
      averageScore: avgScore,
    });

    res.json({
      summary: {
        studentName: user.fullName,
        schoolName: user.schoolName,
        className: user.className,
        nisn: user.nisn,
        chaptersLearnedCount: chapters.filter((c) => c.status === 'sudah_dipelajari' || c.status === 'sudah_menguasai').length,
        totalChaptersCount: chapters.length,
        totalQuestionsAnswered,
        averageScore: avgScore,
        highestScore,
        category: getScoreCategoryLabel(avgScore),
        recommendation,
      },
      chapters,
      masteredChapters,
      weakChapters: weakChapters.length > 0 ? weakChapters : notStartedChapters,
      timeline,
      attempts,
      examResults,
    });
  });

  router.get('/student/badges', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const rows = db
      .prepare(
        `SELECT b.*, sb.awarded_at
         FROM badges b
         LEFT JOIN student_badges sb ON sb.badge_id = b.id AND sb.student_id = ?
         ORDER BY b.order_index ASC`
      )
      .all(user.id) as Array<Record<string, unknown>>;

    res.json({
      badges: rows.map((r) => ({
        id: r.id,
        code: r.code,
        subject: normalizeSubjectKey(r.subject),
        orderIndex: r.order_index,
        name: r.name,
        description: r.description,
        criteriaText: r.criteria_text,
        colorTheme: r.color_theme,
        iconName: r.icon_name,
        unlocked: Boolean(r.awarded_at),
        awardedAt: r.awarded_at || null,
      })),
    });
  });

  // Student TKA Exams
  router.get('/student/exams', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;
    const subjectFilter = parseSubjectFilter(req.query.subject);

    const examParams: string[] = [schoolId, user.classId || '', schoolId, user.classId || '', schoolId, user.classId || ''];
    if (subjectFilter) examParams.push(subjectFilter);

    const packages = db
      .prepare(
        `SELECT DISTINCT ep.*,
          (SELECT ea.id FROM exam_assignments ea WHERE ea.package_id = ep.id AND ea.school_id = ? AND ea.is_active = 1 AND (ea.class_id IS NULL OR ea.class_id = ?) LIMIT 1) AS assignment_id,
          (SELECT ea.due_at FROM exam_assignments ea WHERE ea.package_id = ep.id AND ea.school_id = ? AND ea.is_active = 1 AND (ea.class_id IS NULL OR ea.class_id = ?) LIMIT 1) AS due_at,
          (SELECT COUNT(*) FROM exam_package_questions epq WHERE epq.package_id = ep.id) AS question_count
         FROM exam_packages ep
         WHERE ep.deleted_at IS NULL
           AND ep.status IN ('aktif', 'selesai')
           AND (
             ep.is_global = 1
             OR EXISTS (
               SELECT 1 FROM exam_assignments ea
               WHERE ea.package_id = ep.id
                 AND ea.school_id = ?
                 AND ea.is_active = 1
                 AND (ea.class_id IS NULL OR ea.class_id = ?)
             )
           )
           ${subjectFilter ? 'AND ep.subject = ?' : ''}
         ORDER BY CASE WHEN ep.access_mode = 'gratis' THEN 0 ELSE 1 END ASC, ep.created_at DESC`
      )
      .all(...examParams) as Array<Record<string, unknown>>;

    const results = db
      .prepare(`SELECT * FROM exam_results WHERE student_id = ? AND school_id = ? ORDER BY created_at DESC`)
      .all(user.id, schoolId) as Array<Record<string, unknown>>;

    const sessions = db
      .prepare(`SELECT * FROM exam_sessions WHERE student_id = ? AND school_id = ? AND status = 'in_progress'`)
      .all(user.id, schoolId) as Array<Record<string, unknown>>;

    const submittedCountsRows = db
      .prepare(`SELECT package_id, COUNT(*) AS cnt FROM exam_sessions WHERE student_id = ? AND status = 'submitted' GROUP BY package_id`)
      .all(user.id) as Array<{ package_id: string; cnt: number }>;
    const submittedCountMap = new Map(submittedCountsRows.map((r) => [r.package_id, Number(r.cnt)]));

    const unlocks = db
      .prepare(`SELECT id FROM student_package_unlocks WHERE student_id = ? LIMIT 1`)
      .all(user.id);
    const hasAllTokenAccess = unlocks.length > 0;

    const settings = getAppSettingsMap();
    const lynkIdUrl = sanitizeHttpUrl(typeof settings.lynk_id_url === 'string' ? settings.lynk_id_url : null) || 'https://lynk.id';
    const promoBannerText =
      typeof settings.promo_banner_text === 'string' && settings.promo_banner_text.trim()
        ? settings.promo_banner_text.trim()
        : 'Promo Semua Paket Soal Senilai 20.000';

    const supportBanner = getSupportBannerConfig(settings);

    res.json({
      lynkIdUrl,
      promoBannerText,
      supportBanner,
      hasAllTokenAccess,
      exams: packages.map((p) => {
        const latest = results.find((r) => r.package_id === p.id);
        const activeSession = sessions.find((s) => s.package_id === p.id);
        const accessMode = p.access_mode === 'token' ? 'token' : 'gratis';
        const maxAttempts = p.max_attempts !== null && p.max_attempts !== undefined ? Number(p.max_attempts) : null;
        const attemptsUsed = submittedCountMap.get(String(p.id)) ?? 0;
        const remainingAttempts = maxAttempts !== null ? Math.max(0, maxAttempts - attemptsUsed) : null;
        const isUnlocked = accessMode === 'gratis' || hasAllTokenAccess;
        return {
          id: p.id,
          subject: normalizeSubjectKey(p.subject),
          title: p.title,
          description: p.description,
          instructions: p.instructions,
          category: p.category,
          durationMinutes: p.duration_minutes,
          startAt: p.start_at,
          endAt: p.end_at,
          status: p.status,
          allowReviewAfterSubmit: p.allow_review_after_submit === 1,
          accessMode,
          maxAttempts,
          attemptsUsed,
          remainingAttempts,
          isGlobal: p.is_global === 1,
          isUnlocked,
          questionCount: p.question_count,
          assignmentId: p.assignment_id,
          dueAt: p.due_at,
          activeSessionId: activeSession ? activeSession.id : null,
          latestResult: latest
            ? {
                id: latest.id,
                subject: normalizeSubjectKey(p.subject),
                score: latest.score,
                correctCount: latest.correct_count,
                wrongCount: latest.wrong_count,
                unansweredCount: latest.unanswered_count,
                totalQuestions: latest.total_questions,
                percentage: latest.percentage,
                durationSeconds: latest.duration_seconds,
                createdAt: latest.created_at,
              }
            : null,
        };
      }),
    });
  });

  router.post('/student/exams/redeem-token', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { tokenCode } = req.body as { tokenCode?: string; packageId?: string };

    const cleanCode = (tokenCode || '').trim().toUpperCase();
    if (!cleanCode) {
      res.status(400).json({ error: 'Masukkan kode token terlebih dahulu.' });
      return;
    }

    const alreadyUnlockedStudent = db
      .prepare(`SELECT id FROM student_package_unlocks WHERE student_id = ? LIMIT 1`)
      .get(user.id);

    if (alreadyUnlockedStudent) {
      res.json({
        success: true,
        alreadyUnlocked: true,
        scope: 'all',
        packageId: null,
        hasAllTokenAccess: true,
      });
      return;
    }

    const tokenRow = db
      .prepare(`SELECT * FROM exam_tokens WHERE upper(token_code) = ? LIMIT 1`)
      .get(cleanCode) as
      | {
          id: string;
          token_code: string;
          package_id: string | null;
          max_uses: number | null;
          used_count: number;
          expires_at: string | null;
          is_active: number;
        }
      | undefined;

    if (!tokenRow || tokenRow.is_active !== 1) {
      res.status(400).json({ error: 'Token tidak ditemukan atau sudah dinonaktifkan oleh Admin.' });
      return;
    }

    if (tokenRow.expires_at) {
      const expStr = tokenRow.expires_at.length === 10 ? `${tokenRow.expires_at}T23:59:59Z` : tokenRow.expires_at;
      const expMs = new Date(expStr).getTime();
      if (!Number.isNaN(expMs) && Date.now() > expMs) {
        res.status(400).json({ error: 'Masa berlaku token sudah habis.' });
        return;
      }
    }

    try {
      const tx = db.transaction(() => {
        const updateRes = db
          .prepare(
            `UPDATE exam_tokens
             SET used_count = used_count + 1
             WHERE id = ?
               AND is_active = 1
               AND (max_uses IS NULL OR used_count < max_uses)`
          )
          .run(tokenRow.id);

        if (updateRes.changes === 0) {
          throw new Error('Kuota pemakaian token ini sudah habis.');
        }

        // Always store package_id = NULL so every TKA package (existing & future) is unlocked permanently for this student
        db.prepare(
          `INSERT INTO student_package_unlocks (id, student_id, token_id, package_id)
           VALUES (?, ?, ?, NULL)`
        ).run(newUuid(), user.id, tokenRow.id);

        writeActivityLog({
          userId: user.id,
          schoolId: user.schoolId,
          action: 'redeem_exam_token',
          entityType: 'exam_tokens',
          entityId: tokenRow.id,
          details: { tokenCode: tokenRow.token_code, scope: 'all_packages_permanent' },
        });
      });

      tx();
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
      return;
    }

    res.json({
      success: true,
      scope: 'all',
      packageId: null,
      hasAllTokenAccess: true,
    });
  });

  router.post('/student/exams/:packageId/start', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;
    const { packageId } = req.params;

    const assigned = db
      .prepare(
        `SELECT ep.* FROM exam_packages ep
         WHERE ep.id = ?
           AND ep.status = 'aktif'
           AND ep.deleted_at IS NULL
           AND (
             ep.is_global = 1
             OR EXISTS (
               SELECT 1 FROM exam_assignments ea
               WHERE ea.package_id = ep.id
                 AND ea.school_id = ?
                 AND ea.is_active = 1
                 AND (ea.class_id IS NULL OR ea.class_id = ?)
             )
           )
         LIMIT 1`
      )
      .get(packageId, schoolId, user.classId || '') as Record<string, unknown> | undefined;

    if (!assigned) {
      res.status(403).json({ error: 'Paket ujian ini belum ditugaskan ke sekolah/kelas Anda atau belum aktif.' });
      return;
    }

    const pkgQuestions = db
      .prepare(`SELECT question_id FROM exam_package_questions WHERE package_id = ? ORDER BY order_index ASC`)
      .all(packageId) as Array<{ question_id: string }>;

    if (pkgQuestions.length === 0) {
      res.status(400).json({ error: 'Paket ujian belum memiliki soal.' });
      return;
    }

    let session = db
      .prepare(`SELECT * FROM exam_sessions WHERE package_id = ? AND student_id = ? AND status = 'in_progress' LIMIT 1`)
      .get(packageId, user.id) as Record<string, unknown> | undefined;

    if (!session) {
      if (assigned.access_mode === 'token') {
        const unlocked = db
          .prepare(
            `SELECT 1 FROM student_package_unlocks
             WHERE student_id = ?
             LIMIT 1`
          )
          .get(user.id);

        if (!unlocked) {
          res.status(403).json({
            code: 'TOKEN_REQUIRED',
            error: 'Paket soal ini terkunci oleh token. Masukkan token dari Admin atau beli akses semua paket soal di Lynk.id.',
          });
          return;
        }
      }

      if (assigned.max_attempts !== null && assigned.max_attempts !== undefined) {
        const maxAllowed = Number(assigned.max_attempts);
        const submittedCount = (
          db
            .prepare(`SELECT COUNT(*) AS c FROM exam_sessions WHERE package_id = ? AND student_id = ? AND status = 'submitted'`)
            .get(packageId, user.id) as { c: number }
        ).c;
        if (submittedCount >= maxAllowed) {
          res.status(403).json({
            code: 'FREE_LIMIT_REACHED',
            error: `Kesempatan gratis ${maxAllowed} kali untuk paket ini telah habis. Silakan gunakan token atau beli semua paket soal di Lynk.id.`,
          });
          return;
        }
      }

      const sessionId = newUuid();
      const rawIds = pkgQuestions.map((q) => q.question_id);
      const orderedIds = assigned.randomize_questions === 1 ? deterministicShuffle(rawIds, sessionId) : rawIds;
      db.prepare(
        `INSERT INTO exam_sessions (id, package_id, student_id, school_id, status, question_order, flagged_questions)
         VALUES (?, ?, ?, ?, 'in_progress', ?, '[]')`
      ).run(sessionId, packageId, user.id, schoolId, JSON.stringify(orderedIds));
      session = db.prepare(`SELECT * FROM exam_sessions WHERE id = ?`).get(sessionId) as Record<string, unknown>;
    }

    const orderedQuestionIds = JSON.parse(String(session.question_order || '[]')) as string[];
    // STRICT SECURITY: Never send answer keys (isCorrect, correctCategory, explanation) before submit!
    let questions = fetchQuestionsFull(orderedQuestionIds, false);
    if (assigned.randomize_options === 1) {
      questions = questions.map((q) => ({
        ...q,
        options: deterministicShuffle(q.options, `${session!.id}-${q.id}`),
      }));
    }

    const savedAnswerRows = db
      .prepare(`SELECT question_id, answer_payload FROM student_answers WHERE session_id = ? AND student_id = ?`)
      .all(session.id, user.id) as Array<{ question_id: string; answer_payload: string }>;

    const savedAnswers: Record<string, AnswerPayload> = {};
    for (const row of savedAnswerRows) {
      try {
        savedAnswers[row.question_id] = JSON.parse(row.answer_payload);
      } catch {
        // ignore invalid json
      }
    }

    const startedMs = parseTimestampMs(session.started_at) || Date.now();
    const totalMs = Number(assigned.duration_minutes) * 60 * 1000;
    const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
    const remainingSeconds = Math.max(0, Math.floor(totalMs / 1000) - elapsedSec);

    res.json({
      sessionId: session.id,
      package: {
        id: assigned.id,
        subject: normalizeSubjectKey(assigned.subject),
        title: assigned.title,
        instructions: assigned.instructions,
        durationMinutes: assigned.duration_minutes,
        allowReviewAfterSubmit: assigned.allow_review_after_submit === 1,
      },
      remainingSeconds,
      flaggedQuestions: JSON.parse(String(session.flagged_questions || '[]')),
      savedAnswers,
      questions,
    });
  });

  router.put('/student/exams/sessions/:sessionId/answer', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { sessionId } = req.params;
    const { questionId, answerPayload, flaggedQuestions } = req.body as {
      questionId?: string;
      answerPayload?: AnswerPayload;
      flaggedQuestions?: string[];
    };

    const session = db
      .prepare(`SELECT id, student_id, school_id, status FROM exam_sessions WHERE id = ?`)
      .get(sessionId) as { id: string; student_id: string; school_id: string; status: string } | undefined;

    if (!session || session.student_id !== user.id || session.school_id !== user.schoolId) {
      res.status(403).json({ error: 'Sesi ujian tidak valid.' });
      return;
    }
    if (session.status !== 'in_progress') {
      res.status(400).json({ error: 'Sesi ujian sudah dikumpulkan.' });
      return;
    }

    if (questionId && answerPayload) {
      db.prepare(
        `INSERT INTO student_answers (id, session_id, question_id, student_id, school_id, answer_payload, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT (session_id, question_id) DO UPDATE SET
           answer_payload = excluded.answer_payload,
           updated_at = datetime('now')`
      ).run(newUuid(), sessionId, questionId, user.id, user.schoolId!, JSON.stringify(answerPayload));
    }

    if (Array.isArray(flaggedQuestions)) {
      db.prepare(`UPDATE exam_sessions SET flagged_questions = ? WHERE id = ?`).run(JSON.stringify(flaggedQuestions), sessionId);
    }

    res.json({ saved: true });
  });

  router.post('/student/exams/sessions/:sessionId/submit', requireAuth, requireRole('peserta_didik'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const schoolId = user.schoolId!;
    const { sessionId } = req.params;
    const { answers: submittedAnswers, durationSeconds } = req.body as {
      answers?: Record<string, AnswerPayload>;
      durationSeconds?: number;
    };

    const session = db
      .prepare(`SELECT * FROM exam_sessions WHERE id = ?`)
      .get(sessionId) as Record<string, unknown> | undefined;

    if (!session || session.student_id !== user.id || session.school_id !== schoolId) {
      res.status(403).json({ error: 'Sesi ujian tidak ditemukan.' });
      return;
    }

    const pkg = db.prepare(`SELECT * FROM exam_packages WHERE id = ?`).get(session.package_id) as Record<string, unknown>;
    const orderedIds = JSON.parse(String(session.question_order || '[]')) as string[];

    if (session.status === 'submitted') {
      const existingResult = db
        .prepare(`SELECT * FROM exam_results WHERE session_id = ?`)
        .get(sessionId) as Record<string, unknown> | undefined;
      if (existingResult) {
        const allowReview = pkg?.allow_review_after_submit === 1;
        let review = null;
        if (allowReview) {
          const fullQuestions = fetchQuestionsFull(orderedIds, true);
          const storedRows = db
            .prepare(`SELECT question_id, answer_payload FROM student_answers WHERE session_id = ?`)
            .all(sessionId) as Array<{ question_id: string; answer_payload: string }>;
          const storedAnswers: Record<string, AnswerPayload> = {};
          for (const r of storedRows) {
            try {
              storedAnswers[r.question_id] = JSON.parse(r.answer_payload);
            } catch {
              // skip invalid JSON
            }
          }
          const summary = scoreAssessment(fullQuestions, storedAnswers);
          review = fullQuestions.map((q) => {
            const detail = summary.details.find((d) => d.questionId === q.id)!;
            return {
              questionId: q.id,
              promptText: q.promptText,
              questionType: q.questionType,
              studentAnswer: storedAnswers[q.id] ?? null,
              isCorrect: detail.isFullyCorrect,
              ratio: detail.ratio,
              explanation: q.explanation || 'Belum ada pembahasan.',
              correctOptions: q.options.filter((o) => o.isCorrect).map((o) => formatOptionReviewLabel(o)),
              correctOptionDetails: q.options
                .filter((o) => o.isCorrect)
                .map((o) => ({ optionKey: o.optionKey, optionText: o.optionText, imageUrl: o.imageUrl ?? null })),
              correctCategories: q.categoryItems.map((c) => ({
                itemText: c.itemText,
                imageUrl: c.imageUrl ?? null,
                correctCategory: c.correctCategory,
              })),
            };
          });
        }
        res.json({
          result: {
            id: existingResult.id,
            subject: normalizeSubjectKey(pkg?.subject),
            packageTitle: pkg?.title || '',
            score: Number(existingResult.score || 0),
            correctCount: Number(existingResult.correct_count || 0),
            wrongCount: Number(existingResult.wrong_count || 0),
            unansweredCount: Number(existingResult.unanswered_count || 0),
            totalQuestions: Number(existingResult.total_questions || orderedIds.length),
            percentage: Number(existingResult.percentage || 0),
            durationSeconds: Number(existingResult.duration_seconds || 0),
          },
          allowReview,
          review,
          newlyUnlockedBadges: [],
        });
        return;
      }
    }

    // Merge stored answers with final submitted payload
    const storedRows = db
      .prepare(`SELECT question_id, answer_payload FROM student_answers WHERE session_id = ?`)
      .all(sessionId) as Array<{ question_id: string; answer_payload: string }>;

    const finalAnswers: Record<string, AnswerPayload> = {};
    for (const r of storedRows) {
      try {
        finalAnswers[r.question_id] = JSON.parse(r.answer_payload);
      } catch {
        // skip
      }
    }
    if (submittedAnswers) {
      for (const [qid, payload] of Object.entries(submittedAnswers)) {
        finalAnswers[qid] = payload;
      }
    }

    const fullQuestions = fetchQuestionsFull(orderedIds, true);
    const summary = scoreAssessment(fullQuestions, finalAnswers);

    const startedMs = parseTimestampMs(session.started_at) || Date.now();
    const computedDuration = durationSeconds && durationSeconds > 0 ? Math.round(durationSeconds) : Math.max(1, Math.floor((Date.now() - startedMs) / 1000));
    const resultId = newUuid();

    db.transaction(() => {
      for (const q of fullQuestions) {
        const qRes = scoreSingleQuestion(q, finalAnswers[q.id]);
        db.prepare(
          `INSERT INTO student_answers (id, session_id, question_id, student_id, school_id, answer_payload, is_correct, score_earned)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (session_id, question_id) DO UPDATE SET
             answer_payload = excluded.answer_payload,
             is_correct = excluded.is_correct,
             score_earned = excluded.score_earned,
             updated_at = datetime('now')`
        ).run(
          newUuid(),
          sessionId,
          q.id,
          user.id,
          schoolId,
          JSON.stringify(finalAnswers[q.id] ?? {}),
          qRes.isFullyCorrect ? 1 : 0,
          qRes.ratio
        );
      }

      db.prepare(`UPDATE exam_sessions SET status = 'submitted', submitted_at = datetime('now'), duration_seconds = ? WHERE id = ?`).run(
        computedDuration,
        sessionId
      );

      db.prepare(
        `INSERT INTO exam_results (id, session_id, package_id, student_id, school_id, score, correct_count, wrong_count, unanswered_count, total_questions, percentage, duration_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        resultId,
        sessionId,
        String(session.package_id),
        user.id,
        schoolId,
        summary.score,
        summary.correctCount,
        summary.wrongCount,
        summary.unansweredCount,
        summary.totalQuestions,
        summary.percentage,
        computedDuration
      );

      writeActivityLog({
        userId: user.id,
        schoolId,
        action: 'submit_tka_exam',
        entityType: 'exam_results',
        entityId: resultId,
        details: { packageId: session.package_id, score: summary.score },
      });
    })();

    const newlyUnlockedBadges = syncAndEvaluateStudentBadges(user.id, schoolId);
    const allowReview = pkg.allow_review_after_submit === 1;

    const review = allowReview
      ? fullQuestions.map((q) => {
          const detail = summary.details.find((d) => d.questionId === q.id)!;
          return {
            questionId: q.id,
            promptText: q.promptText,
            questionType: q.questionType,
            studentAnswer: finalAnswers[q.id] ?? null,
            isCorrect: detail.isFullyCorrect,
            ratio: detail.ratio,
            explanation: q.explanation || 'Belum ada pembahasan.',
            correctOptions: q.options.filter((o) => o.isCorrect).map((o) => formatOptionReviewLabel(o)),
            correctOptionDetails: q.options
              .filter((o) => o.isCorrect)
              .map((o) => ({ optionKey: o.optionKey, optionText: o.optionText, imageUrl: o.imageUrl ?? null })),
            correctCategories: q.categoryItems.map((c) => ({
              itemText: c.itemText,
              imageUrl: c.imageUrl ?? null,
              correctCategory: c.correctCategory,
            })),
          };
        })
      : null;

    res.json({
      result: {
        id: resultId,
        subject: normalizeSubjectKey(pkg.subject),
        packageTitle: pkg.title,
        score: summary.score,
        correctCount: summary.correctCount,
        wrongCount: summary.wrongCount,
        unansweredCount: summary.unansweredCount,
        totalQuestions: summary.totalQuestions,
        percentage: summary.percentage,
        durationSeconds: computedDuration,
      },
      allowReview,
      review,
      newlyUnlockedBadges,
    });
  });

  // Multer error handler
  router.use((err: Error, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    next();
  });

  return router;
}
