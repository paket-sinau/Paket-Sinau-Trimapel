import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { BINDO_SEMBAGI_CHAPTERS } from './bindoCurriculumChapters';
import { BINDO_SEMBAGI_PRACTICE_QUESTIONS } from './bindoCurriculumQuestions';
import { scoreAssessment } from '../utils/scoring';
import type { AnswerPayload, Question } from '../types/domain';

const tmpDbPath = path.join(os.tmpdir(), `bindo_seed_test_${Date.now()}_${Math.random().toString(36).slice(2)}.db`);
process.env.SI_INDO_DB_PATH = tmpDbPath;

let dbModule: typeof import('./db');
let seedModule: typeof import('./sembagiSeed');

test.before(async () => {
  dbModule = await import('./db');
  seedModule = await import('./sembagiSeed');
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

test('All Bahasa Indonesia curriculum and practice question image assets exist on disk and are non-empty', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const referencedUrls = new Set<string>();

  for (const ch of BINDO_SEMBAGI_CHAPTERS) {
    for (const mat of ch.materials) {
      if (mat.illustrationUrl) {
        referencedUrls.add(mat.illustrationUrl);
      }
    }
  }

  for (const q of BINDO_SEMBAGI_PRACTICE_QUESTIONS) {
    if (q.imageUrl) {
      referencedUrls.add(q.imageUrl);
    }
    for (const opt of q.options ?? []) {
      if (opt.imageUrl) {
        referencedUrls.add(opt.imageUrl);
      }
    }
  }

  assert.equal(referencedUrls.size, 5, 'Expected 5 referenced PNG diagrams from Sembagi Bahasa Indonesia PDF');

  for (const urlPath of referencedUrls) {
    assert.ok(urlPath.startsWith('/assets/bindo_sembagi/'), `Unexpected image path prefix: ${urlPath}`);
    const absPath = path.join(publicDir, urlPath.slice(1));
    assert.ok(fs.existsSync(absPath), `Missing Bindo asset on disk: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 500, `Asset looks empty or corrupted (${stat.size} bytes): ${absPath}`);
  }
});

test('Bahasa Indonesia curriculum definitions have 16 chapters, 31 subbabs, 44 questions, and clean formatting', () => {
  assert.equal(BINDO_SEMBAGI_CHAPTERS.length, 16);

  const totalSubbabs = BINDO_SEMBAGI_CHAPTERS.reduce((sum, ch) => sum + ch.materials.length, 0);
  assert.equal(totalSubbabs, 31);
  assert.equal(BINDO_SEMBAGI_PRACTICE_QUESTIONS.length, 44);

  for (const ch of BINDO_SEMBAGI_CHAPTERS) {
    const chQuestions = BINDO_SEMBAGI_PRACTICE_QUESTIONS.filter((q) => q.chapterOrder === ch.orderIndex);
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
      assert.ok(!/SEMBADA BERBAGI/i.test(combined), `Unexpected PDF watermark in Bab ${ch.orderIndex}`);
    }
  }
});

test('All 44 Bahasa Indonesia practice questions score 100 when answered with their marked correct keys/categories', () => {
  const domainQuestions: Question[] = BINDO_SEMBAGI_PRACTICE_QUESTIONS.map((q, idx) => ({
    id: `bindo-q-${idx + 1}`,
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
      imageUrl: opt.imageUrl ?? null,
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
  assert.equal(summary.totalQuestions, 44);
  assert.equal(summary.correctCount, 44);
  assert.equal(summary.wrongCount, 0);
  assert.equal(summary.unansweredCount, 0);
  assert.equal(summary.score, 100);
});

test('Fresh seed creates 16 Bahasa Indonesia chapters, 31 subbabs, 44 practice questions, and active exam packages', () => {
  const { db } = dbModule;

  const publishedChapters = db
    .prepare(
      `SELECT id, order_index, title, mastery_topic_key
       FROM chapters
       WHERE subject = 'bahasa_indonesia' AND is_published = 1 AND deleted_at IS NULL
       ORDER BY order_index`
    )
    .all() as Array<{ id: string; order_index: number; title: string; mastery_topic_key: string }>;
  assert.equal(publishedChapters.length, 16);
  assert.equal(publishedChapters[0].title, 'Kosakata Umum dan Kosakata Khusus dalam Berbagai Bidang');
  assert.equal(publishedChapters[15].title, 'Menyimpulkan Respons Emosional Terhadap Unsur Teks Fiksi');

  const materialsCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM learning_materials lm
       JOIN chapters c ON c.id = lm.chapter_id
       WHERE c.subject = 'bahasa_indonesia' AND c.deleted_at IS NULL AND lm.is_published = 1`
    )
    .get() as { cnt: number };
  assert.equal(materialsCount.cnt, 31);

  const practiceCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM questions q
       JOIN chapters c ON c.id = q.chapter_id
       WHERE c.subject = 'bahasa_indonesia' AND q.is_practice_question = 1 AND q.is_active = 1 AND q.deleted_at IS NULL`
    )
    .get() as { cnt: number };
  assert.equal(practiceCount.cnt, 44);

  const tomatOptions = db
    .prepare(
      `SELECT qo.option_key, qo.image_url
       FROM question_options qo
       JOIN questions q ON q.id = qo.question_id
       JOIN chapters c ON c.id = q.chapter_id
       WHERE c.subject = 'bahasa_indonesia' AND c.order_index = 4 AND qo.image_url IS NOT NULL
       ORDER BY qo.order_index`
    )
    .all() as Array<{ option_key: string; image_url: string }>;
  assert.equal(tomatOptions.length, 4);
  assert.equal(tomatOptions[0].image_url, '/assets/bindo_sembagi/bab4_tomat_optA.png');

  const bindoPackages = db
    .prepare(`SELECT id, title FROM exam_packages WHERE subject = 'bahasa_indonesia' AND status = 'aktif' AND deleted_at IS NULL`)
    .all() as Array<{ id: string; title: string }>;
  assert.ok(bindoPackages.length >= 2);
});

test('Migrating a legacy 23-chapter Bahasa Indonesia database updates 15 chapters in-place, inserts Bab 5, preserves exam packages, soft-deletes 8 obsolete chapters, and is idempotent', () => {
  const { db, newUuid } = dbModule;
  const { seedSembagiCurriculum } = seedModule;

  const subjectRow = db.prepare(`SELECT id FROM subjects WHERE code = 'BINDO-SD' LIMIT 1`).get() as { id: string };
  assert.ok(subjectRow);

  // Reset Bahasa Indonesia rows cleanly to simulate a legacy 23-chapter database
  db.transaction(() => {
    db.prepare(`DELETE FROM exam_package_questions WHERE package_id IN (SELECT id FROM exam_packages WHERE subject = 'bahasa_indonesia')`).run();
    db.prepare(`DELETE FROM exam_packages WHERE subject = 'bahasa_indonesia'`).run();
    db.prepare(`DELETE FROM questions WHERE chapter_id IN (SELECT id FROM chapters WHERE subject = 'bahasa_indonesia')`).run();
    db.prepare(`DELETE FROM learning_materials WHERE chapter_id IN (SELECT id FROM chapters WHERE subject = 'bahasa_indonesia')`).run();
    db.prepare(`DELETE FROM chapters WHERE subject = 'bahasa_indonesia'`).run();
    db.prepare(`DELETE FROM app_settings WHERE key IN ('sembagi_2025_seeded', 'bindo_sembagi_2026_v1')`).run();
  })();

  const legacyChapterIdByOrder = new Map<number, string>();
  const legacyExamQuestionIds: string[] = [];
  const legacyPkg1Id = newUuid();
  const legacyPkg2Id = newUuid();

  db.transaction(() => {
    for (let orderIdx = 1; orderIdx <= 23; orderIdx += 1) {
      const chId = newUuid();
      legacyChapterIdByOrder.set(orderIdx, chId);
      db.prepare(
        `INSERT INTO chapters (id, subject_id, subject, order_index, title, mastery_topic_key, is_published)
         VALUES (?, ?, 'bahasa_indonesia', ?, ?, 'teks', 1)`
      ).run(chId, subjectRow.id, orderIdx, `Legacy Topik ${orderIdx}`);

      db.prepare(
        `INSERT INTO learning_materials (id, chapter_id, subchapter_title, order_index, explanation, is_published)
         VALUES (?, ?, ?, 1, 'Old explanation', 1)`
      ).run(newUuid(), chId, `Old subbab ${orderIdx}`);

      for (let qNum = 1; qNum <= 2; qNum += 1) {
        const qId = newUuid();
        db.prepare(
          `INSERT INTO questions (id, chapter_id, subchapter, question_type, prompt_text, scoring_rule, is_practice_question, is_active)
           VALUES (?, ?, 'Old', 'pg', ?, 'exact', 1, 1)`
        ).run(qId, chId, `Legacy Bindo question ${orderIdx}-${qNum}`);
        legacyExamQuestionIds.push(qId);
      }
    }

    db.prepare(
      `INSERT INTO exam_packages (id, subject, title, duration_minutes, status, access_mode, is_global)
       VALUES (?, 'bahasa_indonesia', 'Paket TKA 1: Legacy', 75, 'aktif', 'token', 1)`
    ).run(legacyPkg1Id);
    db.prepare(
      `INSERT INTO exam_packages (id, subject, title, duration_minutes, status, access_mode, is_global)
       VALUES (?, 'bahasa_indonesia', 'Paket TKA 2: Legacy', 75, 'aktif', 'token', 1)`
    ).run(legacyPkg2Id);

    legacyExamQuestionIds.slice(0, 15).forEach((qid, idx) => {
      db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
        newUuid(),
        legacyPkg1Id,
        qid,
        idx + 1
      );
    });
    legacyExamQuestionIds.forEach((qid, idx) => {
      db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
        newUuid(),
        legacyPkg2Id,
        qid,
        idx + 1
      );
    });
  })();

  // Run migration twice to verify idempotency
  seedSembagiCurriculum();
  seedSembagiCurriculum();

  const publishedAfter = db
    .prepare(
      `SELECT id, order_index, mastery_topic_key, title
       FROM chapters
       WHERE subject = 'bahasa_indonesia' AND is_published = 1 AND deleted_at IS NULL
       ORDER BY order_index`
    )
    .all() as Array<{ id: string; order_index: number; mastery_topic_key: string; title: string }>;
  assert.equal(publishedAfter.length, 16);

  // Verify the 15 mapped legacy chapters preserved their IDs in-place
  for (const chDef of BINDO_SEMBAGI_CHAPTERS) {
    const ch = publishedAfter.find((c) => c.order_index === chDef.orderIndex);
    assert.ok(ch, `Missing Bab ${chDef.orderIndex} after migration`);
    if (chDef.legacyOrderIndex != null) {
      assert.equal(
        ch.id,
        legacyChapterIdByOrder.get(chDef.legacyOrderIndex),
        `Bab ${chDef.orderIndex} should preserve legacy chapter ID from Topik ${chDef.legacyOrderIndex}`
      );
    } else {
      assert.ok(!Array.from(legacyChapterIdByOrder.values()).includes(ch.id), 'Bab 5 must be newly inserted');
    }
  }

  // Verify the 8 obsolete 2025 chapters were soft-deleted and their stale materials cleared
  const obsoleteLegacyOrders = [4, 5, 9, 15, 16, 17, 19, 20];
  const softDeletedCount = db
    .prepare(`SELECT COUNT(*) AS cnt FROM chapters WHERE subject = 'bahasa_indonesia' AND is_published = 0 AND deleted_at IS NOT NULL`)
    .get() as { cnt: number };
  assert.equal(softDeletedCount.cnt, 8);

  for (const obsOrder of obsoleteLegacyOrders) {
    const obsId = legacyChapterIdByOrder.get(obsOrder)!;
    const row = db
      .prepare(`SELECT is_published, deleted_at FROM chapters WHERE id = ?`)
      .get(obsId) as { is_published: number; deleted_at: string | null };
    assert.equal(row.is_published, 0);
    assert.ok(row.deleted_at !== null, `Obsolete legacy Topik ${obsOrder} must be soft-deleted`);
    const staleMat = db.prepare(`SELECT COUNT(*) AS cnt FROM learning_materials WHERE chapter_id = ?`).get(obsId) as { cnt: number };
    assert.equal(staleMat.cnt, 0);
  }

  // Verify legacy exam package questions remain active, undeleted, and detached from practice quizzes
  const linkedQuestions = db
    .prepare(
      `SELECT q.id, q.is_active, q.deleted_at, q.is_practice_question
       FROM exam_package_questions epq
       JOIN questions q ON q.id = epq.question_id
       WHERE epq.package_id = ?`
    )
    .all(legacyPkg2Id) as Array<{ id: string; is_active: number; deleted_at: string | null; is_practice_question: number }>;
  assert.equal(linkedQuestions.length, 46);
  for (const lq of linkedQuestions) {
    assert.equal(lq.is_active, 1);
    assert.equal(lq.deleted_at, null);
    assert.equal(lq.is_practice_question, 0);
  }

  // Verify active Bahasa Indonesia practice questions are strictly the 44 new Sembagi questions
  const activePracticeCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM questions q
       JOIN chapters c ON c.id = q.chapter_id
       WHERE c.subject = 'bahasa_indonesia' AND q.is_practice_question = 1 AND q.is_active = 1 AND q.deleted_at IS NULL`
    )
    .get() as { cnt: number };
  assert.equal(activePracticeCount.cnt, 44);
});
