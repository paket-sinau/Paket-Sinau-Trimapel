import { db, newUuid } from './db';
import { IPAS_SEMBAGI_CHAPTERS } from './ipasCurriculumChapters';
import { IPAS_SEMBAGI_PRACTICE_QUESTIONS, type IpasSeedQuestionDef } from './ipasCurriculumQuestions';

function insertPracticeQuestion(chId: string | null, q: IpasSeedQuestionDef): string {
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
    q.options.forEach((opt, idx) => {
      db.prepare(
        `INSERT INTO question_options (id, question_id, option_key, option_text, is_correct, order_index)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(newUuid(), qId, opt.key, opt.text, opt.isCorrect ? 1 : 0, idx + 1);
    });
  }

  if (q.categoryItems) {
    q.categoryItems.forEach((ci, idx) => {
      db.prepare(
        `INSERT INTO question_categories (id, question_id, item_text, correct_category, available_categories, order_index)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(newUuid(), qId, ci.itemText, ci.correctCategory, JSON.stringify(ci.availableCategories), idx + 1);
    });
  }

  return qId;
}

function insertChapterMaterials(chapterId: string, chapterOrder: number): void {
  const def = IPAS_SEMBAGI_CHAPTERS.find((c) => c.orderIndex === chapterOrder);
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

export function seedIpasCurriculum(): void {
  const alreadyMigrated = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'ipas_sembagi_2026_v2'`)
    .get();
  if (alreadyMigrated) return;

  let subject = db.prepare(`SELECT id FROM subjects WHERE code = 'IPAS-SD' LIMIT 1`).get() as
    | { id: string }
    | undefined;
  if (!subject) {
    const sid = newUuid();
    db.prepare(`INSERT INTO subjects (id, code, name, description) VALUES (?, ?, ?, ?)`).run(
      sid,
      'IPAS-SD',
      'IPAS SD',
      'Persiapan Tes Kemampuan Akademik (TKA) Ilmu Pengetahuan Alam dan Sosial Sekolah Dasar'
    );
    subject = { id: sid };
  }

  const existingRows = db
    .prepare(
      `SELECT id, order_index, title, mastery_topic_key, deleted_at
       FROM chapters
       WHERE subject = 'ipas'
       ORDER BY order_index ASC`
    )
    .all() as Array<{
    id: string;
    order_index: number;
    title: string;
    mastery_topic_key: string | null;
    deleted_at: string | null;
  }>;

  // Case A: Fresh database (no IPAS chapters yet)
  if (existingRows.length === 0) {
    const tx = db.transaction(() => {
      const chapterIdByOrder = new Map<number, string>();

      for (const ch of IPAS_SEMBAGI_CHAPTERS) {
        const chId = newUuid();
        chapterIdByOrder.set(ch.orderIndex, chId);

        db.prepare(
          `INSERT INTO chapters (
             id, subject_id, subject, order_index, title, subtitle, description,
             mastery_topic_key, video_url, video_title, is_published
           )
           VALUES (?, ?, 'ipas', ?, ?, ?, ?, ?, ?, ?, 1)`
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

      for (const q of IPAS_SEMBAGI_PRACTICE_QUESTIONS) {
        const chId = chapterIdByOrder.get(q.chapterOrder) ?? null;
        const qId = insertPracticeQuestion(chId, q);
        if (q.chapterOrder <= 6) {
          pkg1QuestionIds.push(qId);
        } else {
          pkg2QuestionIds.push(qId);
        }
      }

      const pkg1Id = newUuid();
      db.prepare(
        `INSERT INTO exam_packages (
           id, subject, title, description, instructions, category, duration_minutes,
           status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, is_global
         )
         VALUES (?, 'ipas', ?, ?, ?, ?, ?, 'aktif', 0, 0, 1, 'token', 1)`
      ).run(
        pkg1Id,
        'Paket TKA IPAS 1: Pancaindera, Siklus Hidup, SDA, Wujud Zat, Energi & Gaya',
        'Latihan terpadu Literasi Sains mencakup Pancaindera, Siklus Hidup Makhluk Hidup, Pelestarian Sumber Daya Alam, Perubahan Wujud Zat, Energi, dan Gaya.',
        'Cermati ilustrasi atau tabel pada setiap soal, lalu tentukan jawaban Pilihan Ganda, MCMA, maupun Kategorisasi dengan teliti.',
        'Simulasi TKA',
        75
      );
      pkg1QuestionIds.slice(0, 20).forEach((qid, idx) => {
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
         VALUES (?, 'ipas', ?, ?, ?, ?, ?, 'aktif', 1, 0, 1, 'token', 1)`
      ).run(
        pkg2Id,
        'Paket TKA IPAS 2: Organ Tubuh Manusia, Ekosistem, Bunyi-Cahaya, Energi Alternatif & Tata Surya',
        'Simulasi komprehensif Literasi Sains mencakup Sistem Organ Tubuh Manusia, Ekosistem & Pelestarian, Gelombang Bunyi dan Cahaya, Energi Alternatif, serta Sistem Tata Surya.',
        'Perhatikan gambar percobaan, bagan organ, dan tabel sebelum memilih jawaban.',
        'Try Out TKA',
        75
      );
      pkg2QuestionIds.slice(0, 20).forEach((qid, idx) => {
        db.prepare(`INSERT INTO exam_package_questions (id, package_id, question_id, order_index) VALUES (?, ?, ?, ?)`).run(
          newUuid(),
          pkg2Id,
          qid,
          idx + 1
        );
      });

      db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_2025_seeded', 'true')`).run();
      db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_sembagi_2026_v1', 'true')`).run();
      db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_sembagi_2026_v2', 'true')`).run();
    });

    tx();
    return;
  }

  // Case B: Existing legacy 33-chapter database -> update relevant chapters in-place,
  // consolidate multi-topic chapters, and soft-delete obsolete non-PDF chapters.
  const tx = db.transaction(() => {
    const activeRows = existingRows.filter((r) => r.deleted_at === null);
    const reusedIds = new Set<string>();
    const chapterIdByOrder = new Map<number, string>();

    for (const chDef of IPAS_SEMBAGI_CHAPTERS) {
      // Match current masteryTopicKey first (v1 -> v2 in-place update), then primary legacy key
      let matched = activeRows.find(
        (r) =>
          !reusedIds.has(r.id) &&
          r.mastery_topic_key != null &&
          r.mastery_topic_key === chDef.masteryTopicKey
      );
      if (!matched) {
        matched = activeRows.find(
          (r) =>
            !reusedIds.has(r.id) &&
            r.mastery_topic_key != null &&
            r.mastery_topic_key === chDef.legacyTopicKeys[0]
        );
      }
      if (!matched) {
        matched = activeRows.find(
          (r) =>
            !reusedIds.has(r.id) &&
            r.mastery_topic_key != null &&
            chDef.legacyTopicKeys.includes(r.mastery_topic_key)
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
           VALUES (?, ?, 'ipas', ?, ?, ?, ?, ?, ?, ?, 1)`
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

    // Detach or soft-delete old IPAS practice questions so only the new PDF-aligned practice questions appear
    const oldPracticeRows = db
      .prepare(
        `SELECT q.id,
                EXISTS (SELECT 1 FROM exam_package_questions epq WHERE epq.question_id = q.id) AS in_exam,
                EXISTS (SELECT 1 FROM student_answers sa WHERE sa.question_id = q.id) AS in_answers
         FROM questions q
         JOIN chapters c ON c.id = q.chapter_id
         WHERE c.subject = 'ipas' AND q.is_practice_question = 1 AND q.deleted_at IS NULL`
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
        // Keep active & intact for any linked exam_packages or historical student answers
        detachPracticeStmt.run(row.id);
      } else {
        softDeletePracticeStmt.run(row.id);
      }
    }

    // Insert new PDF-aligned practice questions for Bab 1..11
    for (const q of IPAS_SEMBAGI_PRACTICE_QUESTIONS) {
      const chId = chapterIdByOrder.get(q.chapterOrder) ?? null;
      insertPracticeQuestion(chId, q);
    }

    // Soft-delete obsolete or consolidated old IPAS chapters & clear their stale subbab materials
    const staleChapterIds = existingRows.filter((r) => !reusedIds.has(r.id)).map((r) => r.id);
    const deleteStaleMat = db.prepare(`DELETE FROM learning_materials WHERE chapter_id = ?`);
    const softDeleteChapter = db.prepare(
      `UPDATE chapters
       SET is_published = 0,
           deleted_at = COALESCE(deleted_at, datetime('now')),
           updated_at = datetime('now')
       WHERE id = ?`
    );

    for (const staleId of staleChapterIds) {
      deleteStaleMat.run(staleId);
      softDeleteChapter.run(staleId);
    }

    db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_2025_seeded', 'true')`).run();
    db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_sembagi_2026_v1', 'true')`).run();
    db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES ('ipas_sembagi_2026_v2', 'true')`).run();
  });

  tx();
}
