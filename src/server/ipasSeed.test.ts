import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { IPAS_SEMBAGI_CHAPTERS } from './ipasCurriculumChapters';
import { IPAS_SEMBAGI_PRACTICE_QUESTIONS } from './ipasCurriculumQuestions';
import { scoreAssessment } from '../utils/scoring';
import type { AnswerPayload, Question } from '../types/domain';

const tmpDbPath = path.join(os.tmpdir(), `ipas_seed_test_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;

let dbModule: typeof import('./db');
let seedModule: typeof import('./ipasSeed');

test.before(async () => {
  dbModule = await import('./db');
  seedModule = await import('./ipasSeed');
  dbModule.initDatabase();
});

test.after(() => {
  try {
    dbModule?.db?.close();
  } catch {
    // ignore close errors
  }
  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${tmpDbPath}${suffix}`;
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
});

test('All IPAS curriculum and practice question image assets exist on disk and are non-empty', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const referencedUrls = new Set<string>();

  for (const ch of IPAS_SEMBAGI_CHAPTERS) {
    for (const mat of ch.materials) {
      if (mat.illustrationUrl) {
        referencedUrls.add(mat.illustrationUrl);
      }
    }
  }

  for (const q of IPAS_SEMBAGI_PRACTICE_QUESTIONS) {
    if (q.imageUrl) {
      referencedUrls.add(q.imageUrl);
    }
  }

  assert.ok(referencedUrls.size >= 40, 'Expected referenced diagram/question PNGs from Sembagi IPAS PDF');

  for (const urlPath of referencedUrls) {
    assert.ok(urlPath.startsWith('/assets/ipas_sembagi/'), `Unexpected image path prefix: ${urlPath}`);
    const absPath = path.join(publicDir, urlPath.slice(1));
    assert.ok(fs.existsSync(absPath), `Missing IPAS asset on disk: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 500, `Asset looks empty or corrupted (${stat.size} bytes): ${absPath}`);
  }
});

test('IPAS curriculum definitions have zero raw HTML breaks, zero draft notes, and bounded practice sets', () => {
  assert.equal(IPAS_SEMBAGI_CHAPTERS.length, 11);

  const totalSubbabs = IPAS_SEMBAGI_CHAPTERS.reduce((sum, ch) => sum + ch.materials.length, 0);
  assert.equal(totalSubbabs, 31);
  assert.equal(IPAS_SEMBAGI_PRACTICE_QUESTIONS.length, 57);

  for (const ch of IPAS_SEMBAGI_CHAPTERS) {
    const chQuestions = IPAS_SEMBAGI_PRACTICE_QUESTIONS.filter((q) => q.chapterOrder === ch.orderIndex);
    assert.ok(
      chQuestions.length >= 1 && chQuestions.length <= 10,
      `Chapter ${ch.orderIndex} has ${chQuestions.length} practice questions; must be 1..10`
    );
    for (const mat of ch.materials) {
      assert.ok(
        !/^([1-9]\.|[A-D]\.)\s+/.test(mat.subchapterTitle),
        `Unexpected numbering prefix in subchapterTitle: ${mat.subchapterTitle}`
      );
      for (const kp of mat.keyPoints) {
        assert.ok(!/\*/.test(kp), `Unexpected markdown asterisk in keyPoints for Bab ${ch.orderIndex}: ${kp}`);
      }
      const combined = [mat.explanation, mat.summary, ...mat.examples, ...mat.keyPoints].join('\n');
      assert.ok(!/<br\s*\/?>/i.test(combined), `Unexpected <br> tag in Bab ${ch.orderIndex} (${mat.subchapterTitle})`);
      assert.ok(!/Wait:/i.test(combined), `Unexpected draft text in Bab ${ch.orderIndex} (${mat.subchapterTitle})`);
      assert.ok(!/SEMBADA BERBAGI/i.test(combined), `Unexpected PDF watermark in Bab ${ch.orderIndex}`);
    }
  }
});

test('All 57 IPAS practice questions score 100 when answered with their marked correct keys/categories', () => {
  const domainQuestions: Question[] = IPAS_SEMBAGI_PRACTICE_QUESTIONS.map((q, idx) => ({
    id: `ipas-q-${idx + 1}`,
    chapterId: `ch-${q.chapterOrder}`,
    subchapter: q.subchapter,
    questionType: q.questionType,
    difficulty: q.difficulty,
    promptText: q.promptText,
    readingPassage: q.readingPassage ?? null,
    imageUrl: q.imageUrl ?? null,
    supportingTable: q.supportingTable ?? null,
    scoringRule: q.scoringRule,
    explanation: q.explanation,
    isPracticeQuestion: q.isPracticeQuestion,
    isActive: true,
    options: (q.options ?? []).map((opt, oIdx) => ({
      id: `opt-${idx + 1}-${oIdx + 1}`,
      optionKey: opt.key,
      optionText: opt.text,
      isCorrect: opt.isCorrect,
      orderIndex: oIdx + 1,
    })),
    categoryItems: (q.categoryItems ?? []).map((ci, cIdx) => ({
      id: `cat-${idx + 1}-${cIdx + 1}`,
      itemText: ci.itemText,
      correctCategory: ci.correctCategory,
      availableCategories: ci.availableCategories,
      orderIndex: cIdx + 1,
    })),
  }));

  const answers: Record<string, AnswerPayload> = {};
  for (const dq of domainQuestions) {
    if (dq.questionType === 'pg') {
      const correct = dq.options.find((o) => o.isCorrect);
      assert.ok(correct, `PG question ${dq.id} (${dq.promptText.slice(0, 40)}) must have a correct option`);
      answers[dq.id] = { selectedOptionKey: correct.optionKey };
    } else if (dq.questionType === 'mcma') {
      const correctKeys = dq.options.filter((o) => o.isCorrect).map((o) => o.optionKey);
      assert.ok(correctKeys.length >= 1, `MCMA question ${dq.id} must have at least 1 correct option`);
      answers[dq.id] = { selectedOptionKeys: correctKeys };
    } else if (dq.questionType === 'kategorisasi') {
      assert.ok(dq.categoryItems.length >= 1, `Kategorisasi question ${dq.id} must have category items`);
      const mappings: Record<string, string> = {};
      for (const ci of dq.categoryItems) {
        const expectedCat = ci.correctCategory ?? '';
        assert.ok(expectedCat.length > 0, `Question ${dq.id}: missing correctCategory`);
        assert.ok(
          ci.availableCategories.includes(expectedCat),
          `Question ${dq.id}: correctCategory "${expectedCat}" not in availableCategories`
        );
        mappings[ci.id] = expectedCat;
      }
      answers[dq.id] = { mappings };
    }
  }

  const summary = scoreAssessment(domainQuestions, answers);
  assert.equal(summary.totalQuestions, 57);
  assert.equal(summary.correctCount, 57);
  assert.equal(summary.wrongCount, 0);
  assert.equal(summary.unansweredCount, 0);
  assert.equal(summary.score, 100);
});

test('Fresh seed creates 11 IPAS chapters, 31 subbabs, 57 practice questions, and 2 active exam packages', () => {
  const { db } = dbModule;

  const publishedChapters = db
    .prepare(`SELECT id, order_index, title, mastery_topic_key FROM chapters WHERE subject = 'ipas' AND is_published = 1 AND deleted_at IS NULL ORDER BY order_index`)
    .all() as Array<{ id: string; order_index: number; title: string; mastery_topic_key: string }>;
  assert.equal(publishedChapters.length, 11);
  assert.equal(publishedChapters[0].title, 'Bentuk dan Fungsi Pancaindera');
  assert.equal(publishedChapters[10].title, 'Sistem Tata Surya');

  const materialsCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM learning_materials lm
       JOIN chapters c ON c.id = lm.chapter_id
       WHERE c.subject = 'ipas' AND c.deleted_at IS NULL AND lm.is_published = 1`
    )
    .get() as { cnt: number };
  assert.equal(materialsCount.cnt, 31);

  const practiceCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM questions q
       JOIN chapters c ON c.id = q.chapter_id
       WHERE c.subject = 'ipas' AND q.is_practice_question = 1 AND q.is_active = 1 AND q.deleted_at IS NULL`
    )
    .get() as { cnt: number };
  assert.equal(practiceCount.cnt, 57);

  const ipasPackages = db
    .prepare(`SELECT id, title FROM exam_packages WHERE subject = 'ipas' AND status = 'aktif' AND deleted_at IS NULL`)
    .all() as Array<{ id: string; title: string }>;
  assert.ok(ipasPackages.length >= 2);
});

test('Migrating a legacy 33-chapter IPAS database updates 11 chapters in-place, preserves exam-linked questions, soft-deletes obsolete chapters, and is idempotent', () => {
  const { db, newUuid } = dbModule;
  const { seedIpasCurriculum } = seedModule;

  const subjectRow = db.prepare(`SELECT id FROM subjects WHERE code = 'IPAS-SD' LIMIT 1`).get() as { id: string };
  assert.ok(subjectRow);

  // Reset IPAS rows cleanly to simulate a legacy 33-chapter database
  db.transaction(() => {
    db.prepare(`DELETE FROM exam_package_questions WHERE package_id IN (SELECT id FROM exam_packages WHERE subject = 'ipas')`).run();
    db.prepare(`DELETE FROM exam_packages WHERE subject = 'ipas'`).run();
    db.prepare(`DELETE FROM questions WHERE chapter_id IN (SELECT id FROM chapters WHERE subject = 'ipas')`).run();
    db.prepare(`DELETE FROM learning_materials WHERE chapter_id IN (SELECT id FROM chapters WHERE subject = 'ipas')`).run();
    db.prepare(`DELETE FROM chapters WHERE subject = 'ipas'`).run();
    db.prepare(`DELETE FROM app_settings WHERE key IN ('ipas_sembagi_2026_v1', 'ipas_sembagi_2026_v2')`).run();
  })();

  const legacyTopicKeys = [
    'panca_indera',
    'bagian_tubuh_makhluk_hidup',
    'daur_hidup_hewan',
    'perkembangbiakan', // obsolete
    'pelestarian_lingkungan',
    'sifat_bahan', // obsolete
    'wujud_benda', // obsolete
    'perubahan_wujud',
    'perpindahan_kalor', // obsolete
    'konduktor_isolator', // obsolete
    'pemuaian_penyusutan', // obsolete
    'gaya_dan_gerak',
    'perubahan_energi',
    'sifat_magnet', // obsolete
    'rangkaian_listrik', // obsolete
    'alat_gerak_rangka',
    'sendi',
    'otot',
    'sistem_pernapasan',
    'sistem_pencernaan',
    'peredaran_darah',
    'kesehatan_organ',
    'rantai_makanan',
    'simbiosis',
    'adaptasi',
    'sifat_cahaya',
    'sifat_bunyi',
    'siklus_air', // obsolete
    'sumber_daya_alam', // consolidated into BAB III
    'energi_alternatif',
    'tata_surya',
    'gerakan_bumi_bulan',
    'gerhana',
  ];

  const legacyChapterIdByKey = new Map<string, string>();
  const legacyExamQuestionIds: string[] = [];
  const legacyPkgId = newUuid();

  db.transaction(() => {
    legacyTopicKeys.forEach((key, idx) => {
      const chId = newUuid();
      legacyChapterIdByKey.set(key, chId);
      db.prepare(
        `INSERT INTO chapters (id, subject_id, subject, order_index, title, mastery_topic_key, is_published)
         VALUES (?, ?, 'ipas', ?, ?, ?, 1)`
      ).run(chId, subjectRow.id, idx + 1, `Legacy ${key}`, key);

      db.prepare(
        `INSERT INTO learning_materials (id, chapter_id, subchapter_title, order_index, explanation, is_published)
         VALUES (?, ?, ?, 1, 'Old explanation', 1)`
      ).run(newUuid(), chId, `Old subbab ${key}`);

      // Add 2 practice questions per legacy chapter; link the first one to a legacy exam package
      for (let qNum = 1; qNum <= 2; qNum += 1) {
        const qId = newUuid();
        db.prepare(
          `INSERT INTO questions (id, chapter_id, subchapter, question_type, prompt_text, scoring_rule, is_practice_question, is_active)
           VALUES (?, ?, 'Old', 'pg', ?, 'exact', 1, 1)`
        ).run(qId, chId, `Legacy question ${key} #${qNum}`);
        if (qNum === 1 && legacyExamQuestionIds.length < 20) {
          legacyExamQuestionIds.push(qId);
        }
      }
    });

    db.prepare(
      `INSERT INTO exam_packages (id, subject, title, duration_minutes, status, access_mode, is_global)
       VALUES (?, 'ipas', 'Paket TKA IPAS 1 Legacy', 45, 'aktif', 'token', 1)`
    ).run(legacyPkgId);

    legacyExamQuestionIds.forEach((qid, idx) => {
      db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
        newUuid(),
        legacyPkgId,
        qid,
        idx + 1
      );
    });
  })();

  // Run migration once, then a second time to verify idempotency
  seedIpasCurriculum();
  seedIpasCurriculum();

  const publishedAfter = db
    .prepare(`SELECT id, order_index, mastery_topic_key, title FROM chapters WHERE subject = 'ipas' AND is_published = 1 AND deleted_at IS NULL ORDER BY order_index`)
    .all() as Array<{ id: string; order_index: number; mastery_topic_key: string; title: string }>;
  assert.equal(publishedAfter.length, 11);

  // Verify the 11 primary legacy chapters were updated IN PLACE (same IDs preserved)
  const expectedReused = [
    [1, 'panca_indera'],
    [2, 'daur_hidup_hewan'],
    [3, 'pelestarian_lingkungan'],
    [4, 'perubahan_wujud'],
    [5, 'perubahan_energi'],
    [6, 'gaya_dan_gerak'],
    [7, 'alat_gerak_rangka'],
    [8, 'rantai_makanan'],
    [9, 'sifat_cahaya'],
    [10, 'energi_alternatif'],
    [11, 'tata_surya'],
  ] as const;

  for (const [orderIdx, legacyKey] of expectedReused) {
    const ch = publishedAfter.find((c) => c.order_index === orderIdx);
    assert.ok(ch, `Missing Bab ${orderIdx} after migration`);
    assert.equal(ch.id, legacyChapterIdByKey.get(legacyKey), `Bab ${orderIdx} should preserve legacy chapter ID for ${legacyKey}`);
  }

  // Verify 22 obsolete / consolidated chapters were soft-deleted
  const softDeletedCount = db
    .prepare(`SELECT COUNT(*) AS cnt FROM chapters WHERE subject = 'ipas' AND is_published = 0 AND deleted_at IS NOT NULL`)
    .get() as { cnt: number };
  assert.equal(softDeletedCount.cnt, 22);

  // Verify obsolete chapter like siklus_air & rangkaian_listrik are soft-deleted
  for (const obsoleteKey of ['siklus_air', 'rangkaian_listrik', 'sifat_magnet', 'pemuaian_penyusutan', 'perkembangbiakan']) {
    const row = db
      .prepare(`SELECT is_published, deleted_at FROM chapters WHERE id = ?`)
      .get(legacyChapterIdByKey.get(obsoleteKey)!) as { is_published: number; deleted_at: string | null };
    assert.equal(row.is_published, 0);
    assert.ok(row.deleted_at !== null, `Obsolete chapter ${obsoleteKey} must be soft-deleted`);
  }

  // Verify legacy exam package questions remain active, not deleted, and detached from practice quizzes
  const linkedQuestions = db
    .prepare(
      `SELECT q.id, q.is_active, q.deleted_at, q.is_practice_question
       FROM exam_package_questions epq
       JOIN questions q ON q.id = epq.question_id
       WHERE epq.package_id = ?`
    )
    .all(legacyPkgId) as Array<{ id: string; is_active: number; deleted_at: string | null; is_practice_question: number }>;
  assert.equal(linkedQuestions.length, legacyExamQuestionIds.length);
  for (const lq of linkedQuestions) {
    assert.equal(lq.is_active, 1);
    assert.equal(lq.deleted_at, null);
    assert.equal(lq.is_practice_question, 0);
  }

  // Verify active IPAS practice questions are strictly the 57 new Sembagi questions
  const activePracticeCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM questions q
       JOIN chapters c ON c.id = q.chapter_id
       WHERE c.subject = 'ipas' AND q.is_practice_question = 1 AND q.is_active = 1 AND q.deleted_at IS NULL`
    )
    .get() as { cnt: number };
  assert.equal(activePracticeCount.cnt, 57);
});
