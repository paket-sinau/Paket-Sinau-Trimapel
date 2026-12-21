import { db, newUuid } from './db';
import { MATH_SEMBAGI_CHAPTERS } from './mathCurriculumChapters';
import { MATH_SEMBAGI_PRACTICE_QUESTIONS, type MathSeedQuestionDef } from './mathCurriculumQuestions';

const MIGRATION_KEY = 'math_sembagi_2026_v1';

function insertPracticeQuestion(chId: string | null, q: MathSeedQuestionDef): string {
  const qId = newUuid();
  db.prepare(
    `INSERT INTO questions (
       id, chapter_id, subchapter, question_type, difficulty, prompt_text,
       reading_passage, image_url, supporting_table, scoring_rule, explanation,
       is_practice_question, is_active
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    qId,
    chId,
    q.subchapter,
    q.questionType,
    q.difficulty,
    q.promptText,
    q.readingPassage ?? null,
    q.imageUrl ?? null,
    q.supportingTable ? JSON.stringify(q.supportingTable) : null,
    q.scoringRule,
    q.explanation,
    q.isPracticeQuestion ? 1 : 0
  );

  if (q.options) {
    const insertOpt = db.prepare(
      `INSERT INTO question_options (id, question_id, option_key, option_text, image_url, is_correct, order_index)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    q.options.forEach((opt, idx) => {
      insertOpt.run(newUuid(), qId, opt.key, opt.text, opt.imageUrl ?? null, opt.isCorrect ? 1 : 0, idx + 1);
    });
  }

  if (q.categoryItems) {
    const insertCat = db.prepare(
      `INSERT INTO question_categories (id, question_id, item_text, image_url, correct_category, available_categories, order_index)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    q.categoryItems.forEach((ci, idx) => {
      insertCat.run(
        newUuid(),
        qId,
        ci.itemText,
        ci.imageUrl ?? null,
        ci.correctCategory,
        JSON.stringify(ci.availableCategories),
        idx + 1
      );
    });
  }

  return qId;
}

function insertChapterMaterials(chapterId: string, chapterOrder: number): void {
  const def = MATH_SEMBAGI_CHAPTERS.find((c) => c.orderIndex === chapterOrder);
  if (!def) return;
  const insertMat = db.prepare(
    `INSERT INTO learning_materials (
       id, chapter_id, subchapter_title, order_index, explanation,
       key_points, examples, summary, keywords, video_url, illustration_url, is_published
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  );
  def.materials.forEach((mat, idx) => {
    insertMat.run(
      newUuid(),
      chapterId,
      mat.subchapterTitle,
      idx + 1,
      mat.explanation,
      JSON.stringify(mat.keyPoints),
      JSON.stringify(mat.examples),
      mat.summary,
      JSON.stringify(mat.keywords),
      mat.videoUrl ?? def.videoUrl,
      mat.illustrationUrl ?? null
    );
  });
}

export function seedMathCurriculum(): void {
  const alreadyMigrated = db
    .prepare(`SELECT value FROM app_settings WHERE key = ?`)
    .get(MIGRATION_KEY);
  if (alreadyMigrated) return;

  let subject = db.prepare(`SELECT id FROM subjects WHERE code = 'MTK-SD' LIMIT 1`).get() as
    | { id: string }
    | undefined;
  if (!subject) {
    const newSubjId = newUuid();
    db.prepare(`INSERT INTO subjects (id, code, name, description) VALUES (?, ?, ?, ?)`).run(
      newSubjId,
      'MTK-SD',
      'Matematika SD',
      'Persiapan Tes Kemampuan Akademik (TKA) Matematika Sekolah Dasar'
    );
    subject = { id: newSubjId };
  }

  const existingRows = db
    .prepare(
      `SELECT id, order_index, title, mastery_topic_key, deleted_at
       FROM chapters
       WHERE subject = 'matematika'
       ORDER BY order_index ASC`
    )
    .all() as Array<{
    id: string;
    order_index: number;
    title: string;
    mastery_topic_key: string | null;
    deleted_at: string | null;
  }>;

  // Case A: Fresh database (no Matematika chapters yet)
  if (existingRows.length === 0) {
    const tx = db.transaction(() => {
      const chapterIdByOrder = new Map<number, string>();

      for (const ch of MATH_SEMBAGI_CHAPTERS) {
        const chId = newUuid();
        chapterIdByOrder.set(ch.orderIndex, chId);

        db.prepare(
          `INSERT INTO chapters (
             id, subject_id, subject, order_index, title, subtitle, description,
             mastery_topic_key, video_url, video_title, is_published
           )
           VALUES (?, ?, 'matematika', ?, ?, ?, ?, ?, ?, ?, 1)`
        ).run(
          chId,
          subject!.id,
          ch.orderIndex,
          ch.title,
          ch.subtitle,
          ch.description,
          ch.masteryTopicKey,
          ch.videoUrl,
          ch.videoTitle
        );

        insertChapterMaterials(chId, ch.orderIndex);
      }

      const pkg1QuestionIds: string[] = [];
      const pkg2QuestionIds: string[] = [];

      for (const q of MATH_SEMBAGI_PRACTICE_QUESTIONS) {
        const chId = chapterIdByOrder.get(q.chapterOrder) ?? null;
        const qId = insertPracticeQuestion(chId, q);
        if (q.chapterOrder <= 6 || q.chapterOrder >= 21) {
          pkg1QuestionIds.push(qId);
        }
        if (q.chapterOrder >= 7) {
          pkg2QuestionIds.push(qId);
        }
      }

      const pkg1Id = newUuid();
      db.prepare(
        `INSERT INTO exam_packages (
           id, subject, title, description, instructions, category, duration_minutes,
           status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, is_global
         )
         VALUES (?, 'matematika', ?, ?, ?, ?, ?, 'aktif', 0, 0, 1, 'gratis', 1)`
      ).run(
        pkg1Id,
        'Paket TKA Matematika 1: Bilangan, Pecahan & Pengolahan Data',
        'Latihan terpadu TKA Matematika mencakup Pecahan Senilai, Operasi Bilangan Cacah & Pecahan, KPK/FPB, Penaksiran, dan Penyajian Data.',
        'Bacalah setiap soal cerita dengan saksama, hitung secara teliti di kertas coretan, lalu pilih jawaban terbaik.',
        'Simulasi TKA',
        75
      );
      pkg1QuestionIds.slice(0, 18).forEach((qid, idx) => {
        db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
          newUuid(),
          pkg1Id,
          qid,
          idx + 1
        );
      });

      const pkg2Id = newUuid();
      db.prepare(
        `INSERT INTO exam_packages (
           id, subject, title, description, instructions, category, duration_minutes,
           status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, is_global
         )
         VALUES (?, 'matematika', ?, ?, ?, ?, ?, 'aktif', 1, 0, 1, 'token', 1)`
      ).run(
        pkg2Id,
        'Paket TKA Matematika 2: Simulasi Geometri, Pengukuran & Kecepatan',
        'Simulasi komprehensif TKA Matematika meliputi Bangun Datar, Bangun Ruang, Konversi Panjang/Volume/Berat/Waktu, Kecepatan, Keliling, Luas, Volume, dan Sudut.',
        'Perhatikan konversi satuan (km, m, cm, liter, kg, jam, menit) sebelum melakukan operasi hitung. Gunakan fitur Tandai untuk soal hitungan panjang.',
        'Try Out TKA',
        75
      );
      pkg2QuestionIds.slice(0, 24).forEach((qid, idx) => {
        db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
          newUuid(),
          pkg2Id,
          qid,
          idx + 1
        );
      });

      db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('math_2025_seeded', 'true')`).run();
      db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, 'true')`).run(MIGRATION_KEY);
    });

    tx();
    return;
  }

  // Case B: Existing database -> update all 23 Matematika chapters in-place by mastery_topic_key
  // preserving chapter IDs, student progress, badges, and all existing TKA exam packages.
  const tx = db.transaction(() => {
    const activeRows = existingRows.filter((r) => r.deleted_at === null);
    const reusedIds = new Set<string>();
    const chapterIdByOrder = new Map<number, string>();

    for (const chDef of MATH_SEMBAGI_CHAPTERS) {
      let matched = activeRows.find(
        (r) =>
          !reusedIds.has(r.id) &&
          r.mastery_topic_key != null &&
          r.mastery_topic_key === chDef.masteryTopicKey
      );
      if (!matched) {
        matched = activeRows.find(
          (r) => !reusedIds.has(r.id) && r.order_index === chDef.orderIndex
        );
      }

      let targetId: string;
      if (matched) {
        targetId = matched.id;
        reusedIds.add(targetId);
        db.prepare(
          `UPDATE chapters
           SET order_index = ?,
               title = ?,
               subtitle = ?,
               description = ?,
               mastery_topic_key = ?,
               video_url = ?,
               video_title = ?,
               is_published = 1,
               deleted_at = NULL,
               updated_at = datetime('now')
           WHERE id = ?`
        ).run(
          chDef.orderIndex,
          chDef.title,
          chDef.subtitle,
          chDef.description,
          chDef.masteryTopicKey,
          chDef.videoUrl,
          chDef.videoTitle,
          targetId
        );
      } else {
        targetId = newUuid();
        reusedIds.add(targetId);
        db.prepare(
          `INSERT INTO chapters (
             id, subject_id, subject, order_index, title, subtitle, description,
             mastery_topic_key, video_url, video_title, is_published
           )
           VALUES (?, ?, 'matematika', ?, ?, ?, ?, ?, ?, ?, 1)`
        ).run(
          targetId,
          subject!.id,
          chDef.orderIndex,
          chDef.title,
          chDef.subtitle,
          chDef.description,
          chDef.masteryTopicKey,
          chDef.videoUrl,
          chDef.videoTitle
        );
      }

      chapterIdByOrder.set(chDef.orderIndex, targetId);

      // Replace old learning materials on this chapter with the updated PDF subbabs
      db.prepare(`DELETE FROM learning_materials WHERE chapter_id = ?`).run(targetId);
      insertChapterMaterials(targetId, chDef.orderIndex);
    }

    // Detach or soft-delete old Matematika practice questions so only the PDF-aligned practice questions appear
    const oldPracticeRows = db
      .prepare(
        `SELECT q.id,
                EXISTS (SELECT 1 FROM exam_package_questions epq WHERE epq.question_id = q.id) AS in_exam,
                EXISTS (SELECT 1 FROM student_answers sa WHERE sa.question_id = q.id) AS in_answers
         FROM questions q
         JOIN chapters c ON c.id = q.chapter_id
         WHERE c.subject = 'matematika' AND q.is_practice_question = 1 AND q.deleted_at IS NULL`
      )
      .all() as Array<{ id: string; in_exam: number; in_answers: number }>;

    const detachPracticeStmt = db.prepare(
      `UPDATE questions SET is_practice_question = 0, updated_at = datetime('now') WHERE id = ?`
    );
    const softDeletePracticeStmt = db.prepare(
      `UPDATE questions SET is_practice_question = 0, is_active = 0, deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
    );

    for (const row of oldPracticeRows) {
      if (row.in_exam || row.in_answers) {
        detachPracticeStmt.run(row.id);
      } else {
        softDeletePracticeStmt.run(row.id);
      }
    }

    // Insert new PDF-aligned practice questions for Materi 1..23
    for (const q of MATH_SEMBAGI_PRACTICE_QUESTIONS) {
      const chId = chapterIdByOrder.get(q.chapterOrder) ?? null;
      insertPracticeQuestion(chId, q);
    }

    db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('math_2025_seeded', 'true')`).run();
    db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, 'true')`).run(MIGRATION_KEY);
  });

  tx();
}
