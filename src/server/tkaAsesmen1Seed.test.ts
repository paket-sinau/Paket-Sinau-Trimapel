import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { validateAndNormalizeQuestionInput } from '../utils/questionBank';
import { scoreAssessment } from '../utils/scoring';
import type { AnswerPayload, Question } from '../types/domain';
import { TKA_ASESMEN_1_PACKAGE } from './tkaAsesmen1Seed';

const tmpDbPath = path.join(
  os.tmpdir(),
  `si_indo_tka_asesmen1_${Date.now()}_${Math.random().toString(36).slice(2)}.db`
);
process.env.SI_INDO_DB_PATH = tmpDbPath;

test.after(() => {
  if (fs.existsSync(tmpDbPath)) fs.unlinkSync(tmpDbPath);
});

test('Paket Asesmen TKA 1 definition has 25 valid questions (PG, MCMA, Kategorisasi) with ground-truth keys', () => {
  assert.equal(TKA_ASESMEN_1_PACKAGE.subject, 'bahasa_indonesia');
  assert.equal(TKA_ASESMEN_1_PACKAGE.questions.length, 25);

  TKA_ASESMEN_1_PACKAGE.questions.forEach((q, qIdx) => {
    const label = `Asesmen 1 Q${qIdx + 1}`;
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
    assert.ok(q.readingPassage && q.readingPassage.trim().length > 50, `${label} must include reading passage`);

    if (q.questionType === 'pg') {
      assert.equal((q.options ?? []).filter((o) => o.isCorrect).length, 1, `${label} PG must have 1 correct option`);
    } else if (q.questionType === 'mcma') {
      assert.ok((q.options ?? []).filter((o) => o.isCorrect).length >= 2, `${label} MCMA must have >= 2 correct options`);
    } else {
      assert.equal((q.categoryItems ?? []).length, 3, `${label} kategorisasi should have 3 Benar/Salah statements`);
    }
  });
});

test('seedTkaAsesmen1ExamPackage seeds idempotently into exam_packages and scores 100 on perfect answers', async () => {
  const { db, initDatabase } = await import('./db');
  const { seedTkaAsesmen1ExamPackage } = await import('./tkaAsesmen1Seed');

  initDatabase();
  seedTkaAsesmen1ExamPackage();

  const matches = db
    .prepare(`SELECT * FROM exam_packages WHERE title = ? AND deleted_at IS NULL`)
    .all(TKA_ASESMEN_1_PACKAGE.title) as Array<{
    id: string;
    subject: string;
    title: string;
    status: string;
    access_mode: string;
    is_global: number;
  }>;

  assert.equal(matches.length, 1);
  const pkgRow = matches[0];
  assert.equal(pkgRow.subject, 'bahasa_indonesia');
  assert.equal(pkgRow.status, 'aktif');
  assert.equal(pkgRow.access_mode, 'gratis');
  assert.equal(pkgRow.is_global, 1);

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
    order_index: number;
  }>;

  assert.equal(linkedQuestions.length, 25);

  const hydrated: Question[] = linkedQuestions.map((row, idx) => {
    assert.equal(row.order_index, idx + 1);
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
  for (const q of hydrated) {
    if (q.questionType === 'pg') {
      perfectAnswers[q.id] = { selectedOptionKey: q.options.find((o) => o.isCorrect)!.optionKey };
    } else if (q.questionType === 'mcma') {
      perfectAnswers[q.id] = { selectedOptionKeys: q.options.filter((o) => o.isCorrect).map((o) => o.optionKey) };
    } else {
      const mappings: Record<string, string> = {};
      for (const item of q.categoryItems) {
        mappings[item.id] = item.correctCategory!;
      }
      perfectAnswers[q.id] = { mappings };
    }
  }

  const summary = scoreAssessment(hydrated, perfectAnswers);
  assert.equal(summary.score, 100);
  assert.equal(summary.correctCount, 25);
});
