import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { validateAndNormalizeQuestionInput } from '../utils/questionBank';
import { scoreAssessment } from '../utils/scoring';
import type { AnswerPayload, Question } from '../types/domain';
import { TKA_PROVINSI_2026_PACKAGES } from './tkaProvinsi2026Seed';

const tmpDbPath = path.join(
  os.tmpdir(),
  `si_indo_tka_provinsi2026_${Date.now()}_${Math.random().toString(36).slice(2)}.db`
);
process.env.SI_INDO_DB_PATH = tmpDbPath;

test.after(() => {
  if (fs.existsSync(tmpDbPath)) fs.unlinkSync(tmpDbPath);
});

test('TKA Provinsi 2026 definitions have 30 questions each, valid schemas, valid keys, and existing local image assets', () => {
  assert.equal(TKA_PROVINSI_2026_PACKAGES.length, 3);

  const expectedBySubject = [
    { subject: 'bahasa_indonesia', count: 30 },
    { subject: 'matematika', count: 30 },
    { subject: 'ipas', count: 30 },
  ] as const;

  const publicRoot = path.resolve(process.cwd(), 'public');

  expectedBySubject.forEach((exp, idx) => {
    const pkg = TKA_PROVINSI_2026_PACKAGES[idx];
    assert.equal(pkg.subject, exp.subject);
    assert.equal(pkg.questions.length, exp.count);

    pkg.questions.forEach((q, qIdx) => {
      const label = `${pkg.subject} Q${qIdx + 1}`;
      const validation = validateAndNormalizeQuestionInput({
        questionType: q.questionType,
        promptText: q.promptText,
        options: q.options?.map((o) => ({
          optionKey: o.key,
          optionText: o.text,
          imageUrl: o.imageUrl ?? null,
          isCorrect: o.isCorrect,
        })),
        categoryItems: q.categoryItems?.map((c) => ({
          itemText: c.itemText,
          imageUrl: c.imageUrl ?? null,
          correctCategory: c.correctCategory,
          availableCategories: c.availableCategories,
        })),
      });
      assert.equal(validation.error, null, `${label} failed validation: ${validation.error}`);

      if (q.imageUrl) {
        assert.ok(
          q.imageUrl.startsWith('/assets/tka_provinsi_2026/'),
          `${label} imageUrl must use local asset under /assets/tka_provinsi_2026/`
        );
        const diskPath = path.join(publicRoot, q.imageUrl.replace(/^\/+/, ''));
        assert.ok(fs.existsSync(diskPath), `${label} missing question image asset: ${diskPath}`);
      }

      if (q.questionType === 'pg') {
        assert.equal(q.scoringRule, 'exact', `${label} PG should use exact scoringRule`);
        const correctOpts = (q.options ?? []).filter((o) => o.isCorrect);
        assert.equal(correctOpts.length, 1, `${label} PG must have 1 correct answer`);
      } else if (q.questionType === 'mcma') {
        const correctOpts = (q.options ?? []).filter((o) => o.isCorrect);
        assert.ok(correctOpts.length >= 1, `${label} MCMA must have >= 1 correct answer`);
      } else if (q.questionType === 'kategorisasi') {
        assert.ok((q.categoryItems ?? []).length >= 1, `${label} kategorisasi must have items`);
        for (const item of q.categoryItems ?? []) {
          assert.ok(
            item.availableCategories.includes(item.correctCategory),
            `${label} invalid correctCategory ${item.correctCategory}`
          );
          if (item.imageUrl) {
            assert.ok(
              item.imageUrl.startsWith('/assets/tka_provinsi_2026/'),
              `${label} category imageUrl must use local asset`
            );
            const itemDiskPath = path.join(publicRoot, item.imageUrl.replace(/^\/+/, ''));
            assert.ok(fs.existsSync(itemDiskPath), `${label} missing category image: ${itemDiskPath}`);
          }
        }
      }

      for (const opt of q.options ?? []) {
        if (opt.imageUrl) {
          assert.ok(
            opt.imageUrl.startsWith('/assets/tka_provinsi_2026/'),
            `${label} option ${opt.key} imageUrl must use local asset`
          );
          const optDiskPath = path.join(publicRoot, opt.imageUrl.replace(/^\/+/, ''));
          assert.ok(fs.existsSync(optDiskPath), `${label} missing option ${opt.key} image: ${optDiskPath}`);
        }
      }
    });
  });

  // Verify every cropped asset in public/assets/tka_provinsi_2026 is referenced (no stray unused assets)
  const referencedAssets = new Set<string>();
  for (const pkg of TKA_PROVINSI_2026_PACKAGES) {
    for (const q of pkg.questions) {
      if (q.imageUrl) referencedAssets.add(path.join(publicRoot, q.imageUrl.replace(/^\/+/, '')));
      for (const opt of q.options ?? []) {
        if (opt.imageUrl) referencedAssets.add(path.join(publicRoot, opt.imageUrl.replace(/^\/+/, '')));
      }
      for (const cat of q.categoryItems ?? []) {
        if (cat.imageUrl) referencedAssets.add(path.join(publicRoot, cat.imageUrl.replace(/^\/+/, '')));
      }
    }
  }
  const assetDirs = ['bindo', 'mtk', 'ipas'].map((d) =>
    path.join(publicRoot, 'assets', 'tka_provinsi_2026', d)
  );
  let totalDiskAssets = 0;
  for (const dir of assetDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      totalDiskAssets += 1;
      const fullPath = path.join(dir, file);
      assert.ok(referencedAssets.has(fullPath), `Unreferenced asset on disk: ${fullPath}`);
    }
  }
  assert.ok(totalDiskAssets >= 65, `Expected at least 65 image assets, found ${totalDiskAssets}`);
});

test('seedTkaProvinsi2026ExamPackages seeds cleanly, is idempotent, preserves prior packages, and scores 100/0 accurately', async () => {
  const { db, initDatabase } = await import('./db');
  const { seedTkaProvinsi2026ExamPackages } = await import('./tkaProvinsi2026Seed');

  initDatabase();
  // Verify idempotency when invoked repeatedly
  seedTkaProvinsi2026ExamPackages();

  const allPkgs = db
    .prepare(`SELECT * FROM exam_packages WHERE deleted_at IS NULL`)
    .all() as Array<{
    id: string;
    subject: string;
    title: string;
    status: string;
    access_mode: string;
    max_attempts: number | null;
    is_global: number;
    randomize_questions: number;
    randomize_options: number;
    allow_review_after_submit: number;
  }>;

  // Existing 10+ packages + 3 new TKA Provinsi 2026 packages must all remain intact
  assert.ok(allPkgs.length >= 13, `Expected at least 13 total packages, found ${allPkgs.length}`);

  for (const def of TKA_PROVINSI_2026_PACKAGES) {
    const matches = allPkgs.filter((p) => p.title === def.title);
    assert.equal(matches.length, 1, `Package "${def.title}" should exist exactly once`);
    const pkgRow = matches[0];
    assert.equal(pkgRow.subject, def.subject);
    assert.equal(pkgRow.status, 'aktif');
    assert.equal(pkgRow.access_mode, 'gratis');
    assert.equal(pkgRow.max_attempts, null);
    assert.equal(pkgRow.is_global, 1);
    assert.equal(pkgRow.randomize_questions, 0);
    assert.equal(pkgRow.randomize_options, 0);
    assert.equal(pkgRow.allow_review_after_submit, 1);

    const linkedQuestions = db
      .prepare(
        `SELECT q.*, epq.order_index
         FROM exam_package_questions epq
         JOIN questions q ON q.id = epq.question_id
         WHERE epq.package_id = ?
         ORDER BY epq.order_index ASC`
      )
      .all(pkgRow.id) as Array<{
      id: string;
      chapter_id: string | null;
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
      order_index: number;
    }>;

    assert.equal(linkedQuestions.length, def.questions.length);

    const hydratedQuestions: Question[] = linkedQuestions.map((row, idx) => {
      assert.equal(row.order_index, idx + 1);
      assert.equal(row.is_practice_question, 0);
      assert.equal(row.is_active, 1);
      assert.ok(row.chapter_id, `Question ${idx + 1} should link to a chapter of ${def.subject}`);

      const options = db
        .prepare(`SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC`)
        .all(row.id) as Array<{
        id: string;
        option_key: string;
        option_text: string;
        image_url: string | null;
        is_correct: number;
        order_index: number;
      }>;

      const cats = db
        .prepare(`SELECT * FROM question_categories WHERE question_id = ? ORDER BY order_index ASC`)
        .all(row.id) as Array<{
        id: string;
        item_text: string;
        image_url: string | null;
        correct_category: string;
        available_categories: string;
        order_index: number;
      }>;

      return {
        id: row.id,
        chapterId: row.chapter_id,
        subchapter: row.subchapter,
        questionType: row.question_type,
        difficulty: row.difficulty,
        promptText: row.prompt_text,
        readingPassage: row.reading_passage,
        imageUrl: row.image_url,
        supportingTable: row.supporting_table ? JSON.parse(row.supporting_table) : null,
        scoringRule: row.scoring_rule,
        explanation: row.explanation,
        isPracticeQuestion: false,
        isActive: true,
        options: options.map((o) => ({
          id: o.id,
          optionKey: o.option_key,
          optionText: o.option_text,
          imageUrl: o.image_url,
          isCorrect: o.is_correct === 1,
          orderIndex: o.order_index,
        })),
        categoryItems: cats.map((c) => ({
          id: c.id,
          itemText: c.item_text,
          imageUrl: c.image_url,
          correctCategory: c.correct_category,
          availableCategories: JSON.parse(c.available_categories),
          orderIndex: c.order_index,
        })),
      };
    });

    const perfectAnswers: Record<string, AnswerPayload> = {};
    const zeroAnswers: Record<string, AnswerPayload> = {};
    for (const q of hydratedQuestions) {
      if (q.questionType === 'pg') {
        const right = q.options.find((o) => o.isCorrect)!;
        const wrong = q.options.find((o) => !o.isCorrect)!;
        perfectAnswers[q.id] = { selectedOptionKey: right.optionKey };
        zeroAnswers[q.id] = { selectedOptionKey: wrong.optionKey };
      } else if (q.questionType === 'mcma') {
        const rights = q.options.filter((o) => o.isCorrect).map((o) => o.optionKey);
        const wrongs = q.options.filter((o) => !o.isCorrect).map((o) => o.optionKey);
        perfectAnswers[q.id] = { selectedOptionKeys: rights };
        zeroAnswers[q.id] = { selectedOptionKeys: wrongs };
      } else {
        const rightMap: Record<string, string> = {};
        const wrongMap: Record<string, string> = {};
        for (const item of q.categoryItems) {
          rightMap[item.id] = item.correctCategory!;
          wrongMap[item.id] = item.availableCategories.find((c) => c !== item.correctCategory) ?? '';
        }
        perfectAnswers[q.id] = { mappings: rightMap };
        zeroAnswers[q.id] = { mappings: wrongMap };
      }
    }

    const perfectSummary = scoreAssessment(hydratedQuestions, perfectAnswers);
    assert.equal(perfectSummary.score, 100, `${def.subject} perfect score should be 100`);
    assert.equal(perfectSummary.correctCount, def.questions.length);

    const zeroSummary = scoreAssessment(hydratedQuestions, zeroAnswers);
    assert.equal(zeroSummary.score, 0, `${def.subject} all-wrong score should be 0`);
  }
});
