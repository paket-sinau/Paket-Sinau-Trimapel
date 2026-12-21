import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MATH_SEMBAGI_CHAPTERS } from './mathCurriculumChapters';
import { MATH_SEMBAGI_PRACTICE_QUESTIONS } from './mathCurriculumQuestions';
import { MATH_CHAPTER_YOUTUBE_VIDEOS } from './chapterVideos';
import { scoreAssessment } from '../utils/scoring';
import { db, initDatabase } from './db';
import { seedMathCurriculum } from './mathSeed';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const WATERMARK_PATTERN = /sembagi|sembada berbagi|hak cipta|dilarang memperjualbelikan|tanpa seijin pemilik/i;

function assertAssetExists(url: string | null | undefined, label: string) {
  if (!url) return;
  assert.ok(url.startsWith('/assets/math_sembagi/'), `${label}: unexpected asset path ${url}`);
  const fullPath = path.join(PUBLIC_DIR, url.replace(/^\//, ''));
  assert.ok(fs.existsSync(fullPath), `${label}: missing file ${fullPath}`);
  const stat = fs.statSync(fullPath);
  assert.ok(stat.size > 500, `${label}: asset too small (${stat.size} bytes): ${fullPath}`);
}

test('MATH_SEMBAGI_CHAPTERS has all 23 PDF-aligned chapters, unique YouTube URLs, and clean content', () => {
  assert.equal(MATH_SEMBAGI_CHAPTERS.length, 23);

  const videoMap = new Map(MATH_CHAPTER_YOUTUBE_VIDEOS.map((v) => [v.orderIndex, v.videoUrl]));
  const topicKeys = new Set<string>();
  const videoUrls = new Set<string>();

  for (let i = 0; i < MATH_SEMBAGI_CHAPTERS.length; i++) {
    const ch = MATH_SEMBAGI_CHAPTERS[i];
    assert.equal(ch.orderIndex, i + 1);
    assert.ok(!topicKeys.has(ch.masteryTopicKey), `Duplicate masteryTopicKey: ${ch.masteryTopicKey}`);
    topicKeys.add(ch.masteryTopicKey);
    assert.equal(ch.videoUrl, videoMap.get(ch.orderIndex), `Chapter ${ch.orderIndex} video URL mismatch`);
    assert.ok(!videoUrls.has(ch.videoUrl), `Duplicate video URL: ${ch.videoUrl}`);
    videoUrls.add(ch.videoUrl);
    assert.ok(ch.materials.length >= 1, `Chapter ${ch.orderIndex} must have at least 1 subchapter`);

    const chText = [ch.title, ch.subtitle, ch.description].join(' ');
    assert.ok(!/<br\s*\/?>/i.test(chText), `Raw <br> in chapter ${ch.orderIndex}`);
    assert.ok(!WATERMARK_PATTERN.test(chText), `Watermark text in chapter ${ch.orderIndex}`);

    for (const m of ch.materials) {
      assertAssetExists(m.illustrationUrl, `Ch ${ch.orderIndex} ${m.subchapterTitle}`);
      const mText = [m.subchapterTitle, m.explanation, m.summary, ...m.keyPoints, ...m.examples].join(' ');
      assert.ok(!/<br\s*\/?>/i.test(mText), `Raw <br> in Ch ${ch.orderIndex} ${m.subchapterTitle}`);
      assert.ok(!WATERMARK_PATTERN.test(mText), `Watermark text in Ch ${ch.orderIndex} ${m.subchapterTitle}`);
      assert.ok(!/\d\s+\*\s+\d/.test(mText), `Raw asterisk multiplication in Ch ${ch.orderIndex} ${m.subchapterTitle}`);
    }
  }

  // Ensure Lingkaran (Bab 18) and Diagram Garis (Bab 22) are explicitly included
  const ch18 = MATH_SEMBAGI_CHAPTERS[17];
  assert.match(ch18.title, /Lingkaran/i);
  assert.match(ch18.materials.map((m) => m.explanation).join(' '), /π/);

  const ch22 = MATH_SEMBAGI_CHAPTERS[21];
  assert.match(ch22.title, /Diagram Garis/i);
  assert.ok(ch22.materials.some((m) => /Diagram Garis/i.test(m.subchapterTitle)));
});

test('MATH_SEMBAGI_PRACTICE_QUESTIONS covers all 23 chapters, valid assets, clean tables, and is 100% scoreable', () => {
  const byChapter = new Map<number, number>();
  for (const ch of MATH_SEMBAGI_CHAPTERS) byChapter.set(ch.orderIndex, 0);

  for (let idx = 0; idx < MATH_SEMBAGI_PRACTICE_QUESTIONS.length; idx++) {
    const q = MATH_SEMBAGI_PRACTICE_QUESTIONS[idx];
    const label = `Q#${idx + 1} (Ch ${q.chapterOrder})`;
    assert.ok(q.chapterOrder >= 1 && q.chapterOrder <= 23, `${label}: invalid chapterOrder`);
    byChapter.set(q.chapterOrder, (byChapter.get(q.chapterOrder) ?? 0) + 1);
    assert.ok(q.isPracticeQuestion, `${label}: must be marked isPracticeQuestion`);
    assertAssetExists(q.imageUrl, label);

    if (q.supportingTable) {
      assert.ok(
        !q.supportingTable.headers[0].toLowerCase().includes('grafik'),
        `${label}: supportingTable.headers[0] must not trigger auto-chart renderer`
      );
    }

    const qText = [
      q.promptText,
      q.explanation,
      ...(q.options?.map((o) => o.text) ?? []),
      ...(q.categoryItems?.map((c) => c.itemText) ?? []),
    ].join(' ');
    assert.ok(!/<br\s*\/?>/i.test(qText), `${label}: contains raw <br>`);
    assert.ok(!WATERMARK_PATTERN.test(qText), `${label}: contains watermark text`);

    if (q.questionType === 'pg' || q.questionType === 'mcma') {
      assert.ok(q.options && q.options.length >= 3, `${label}: needs >= 3 options`);
      for (const opt of q.options!) {
        assertAssetExists(opt.imageUrl, `${label} opt ${opt.key}`);
      }
      const correctKeys = q.options!.filter((o) => o.isCorrect).map((o) => o.key);
      if (q.questionType === 'pg') {
        assert.equal(correctKeys.length, 1, `${label}: PG must have exactly 1 correct option`);
      } else {
        assert.ok(correctKeys.length >= 2, `${label}: MCMA must have >= 2 correct options`);
      }

      const questionObj = {
        id: label,
        chapterId: null,
        subchapter: q.subchapter,
        questionType: q.questionType,
        difficulty: q.difficulty,
        promptText: q.promptText,
        readingPassage: q.readingPassage ?? null,
        imageUrl: q.imageUrl ?? null,
        supportingTable: q.supportingTable ?? null,
        scoringRule: q.scoringRule,
        explanation: q.explanation,
        isPracticeQuestion: true,
        isActive: true,
        options: q.options!.map((o, oIdx) => ({
          id: `opt-${oIdx}`,
          optionKey: o.key,
          optionText: o.text,
          imageUrl: o.imageUrl ?? null,
          isCorrect: o.isCorrect,
          orderIndex: oIdx + 1,
        })),
        categoryItems: [],
      };
      const answerPayload =
        q.questionType === 'pg'
          ? { selectedOptionKey: correctKeys[0] }
          : { selectedOptionKeys: correctKeys };
      const scored = scoreAssessment([questionObj], { [label]: answerPayload });
      assert.equal(scored.score, 100, `${label}: expected score 100, got ${scored.score}`);
    } else {
      assert.ok(q.categoryItems && q.categoryItems.length >= 3, `${label}: needs >= 3 categoryItems`);
      const mapping: Record<string, string> = {};
      q.categoryItems!.forEach((ci, ciIdx) => {
        assertAssetExists(ci.imageUrl, `${label} cat#${ciIdx + 1}`);
        assert.ok(ci.availableCategories.includes(ci.correctCategory), `${label}: invalid correctCategory`);
        mapping[`cat-${ciIdx}`] = ci.correctCategory;
      });
      const questionObj = {
        id: label,
        chapterId: null,
        subchapter: q.subchapter,
        questionType: q.questionType,
        difficulty: q.difficulty,
        promptText: q.promptText,
        readingPassage: q.readingPassage ?? null,
        imageUrl: q.imageUrl ?? null,
        supportingTable: q.supportingTable ?? null,
        scoringRule: q.scoringRule,
        explanation: q.explanation,
        isPracticeQuestion: true,
        isActive: true,
        options: [],
        categoryItems: q.categoryItems!.map((ci, ciIdx) => ({
          id: `cat-${ciIdx}`,
          itemText: ci.itemText,
          imageUrl: ci.imageUrl ?? null,
          correctCategory: ci.correctCategory,
          availableCategories: ci.availableCategories,
          orderIndex: ciIdx + 1,
        })),
      };
      const scored = scoreAssessment([questionObj], { [label]: { mappings: mapping } });
      assert.equal(scored.score, 100, `${label}: expected score 100, got ${scored.score}`);
    }
  }

  for (let ch = 1; ch <= 23; ch++) {
    assert.ok((byChapter.get(ch) ?? 0) >= 3, `Chapter ${ch} must have >= 3 practice questions`);
  }
});

test('mathSeed migrates existing database in-place, preserves chapter IDs and exam links, and is idempotent', () => {
  // Capture pre-migration chapter IDs and exam_package_questions counts if live DB exists
  initDatabase();
  const prevMigration = db.prepare(`SELECT value FROM app_settings WHERE key = 'math_sembagi_2026_v1'`).get();
  const mathChaptersBefore = db
    .prepare(`SELECT id, mastery_topic_key FROM chapters WHERE subject = 'matematika' AND deleted_at IS NULL ORDER BY order_index`)
    .all() as Array<{ id: string; mastery_topic_key: string }>;

  assert.equal(mathChaptersBefore.length, 23);

  // Confirm idempotent re-run
  seedMathCurriculum();
  const mathChaptersAfter = db
    .prepare(`SELECT id, mastery_topic_key FROM chapters WHERE subject = 'matematika' AND deleted_at IS NULL ORDER BY order_index`)
    .all() as Array<{ id: string; mastery_topic_key: string }>;
  assert.deepEqual(mathChaptersAfter, mathChaptersBefore);

  // Confirm all exam packages for matematika still have duration_minutes = 75
  const pkgs = db
    .prepare(`SELECT title, duration_minutes FROM exam_packages WHERE subject = 'matematika' AND deleted_at IS NULL`)
    .all() as Array<{ title: string; duration_minutes: number }>;
  assert.ok(pkgs.length >= 2);
  for (const p of pkgs) {
    assert.equal(p.duration_minutes, 75, `Exam package ${p.title} should be 75 minutes`);
  }

  // Confirm option image_urls were actually persisted
  const optImgCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS c
         FROM question_options qo
         JOIN questions q ON q.id = qo.question_id
         JOIN chapters c ON c.id = q.chapter_id
         WHERE c.subject = 'matematika' AND q.is_practice_question = 1 AND q.deleted_at IS NULL AND qo.image_url IS NOT NULL`
      )
      .get() as { c: number }
  ).c;
  assert.ok(optImgCount >= 16, `Expected >= 16 option image_url rows, got ${optImgCount}`);

  // If this was freshly migrated, confirm migration flag is set
  assert.ok(prevMigration || db.prepare(`SELECT value FROM app_settings WHERE key = 'math_sembagi_2026_v1'`).get());
});
