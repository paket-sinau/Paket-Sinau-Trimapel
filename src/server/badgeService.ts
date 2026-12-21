import { db, newUuid } from './db';
import { evaluateEarnedBadges, type SubjectAchievementStats } from '../utils/scoring';
import { normalizeSubjectKey, SUBJECT_KEYS, type BadgeItem, type SubjectKey } from '../types/domain';

export function syncAndEvaluateStudentBadges(studentId: string, schoolId: string): BadgeItem[] {
  const progressRows = db
    .prepare(
      `SELECT lp.*, c.mastery_topic_key, c.title, c.subject
       FROM learning_progress lp
       JOIN chapters c ON c.id = lp.chapter_id
       WHERE lp.student_id = ? AND lp.school_id = ? AND c.deleted_at IS NULL`
    )
    .all(studentId, schoolId) as Array<{
    status: string;
    material_read: number;
    best_score: number;
    attempts_count: number;
    mastery_topic_key: string | null;
    title: string;
    subject: string | null;
  }>;

  const publishedRows = db
    .prepare(
      `SELECT subject, COUNT(*) AS cnt
       FROM chapters
       WHERE is_published = 1 AND deleted_at IS NULL
       GROUP BY subject`
    )
    .all() as Array<{ subject: string | null; cnt: number }>;

  const publishedBySubject: Record<SubjectKey, number> = {
    bahasa_indonesia: 0,
    matematika: 0,
    ipas: 0,
  };
  let totalPublishedChaptersCount = 0;
  for (const r of publishedRows) {
    const subj = normalizeSubjectKey(r.subject);
    publishedBySubject[subj] += Number(r.cnt);
    totalPublishedChaptersCount += Number(r.cnt);
  }

  const attemptBySubjectRows = db
    .prepare(
      `SELECT c.subject,
              COALESCE(SUM(ca.total_questions), 0) AS total_q,
              COALESCE(MAX(ca.score), 0) AS max_score
       FROM chapter_attempts ca
       JOIN chapters c ON c.id = ca.chapter_id
       WHERE ca.student_id = ? AND ca.school_id = ? AND c.deleted_at IS NULL
       GROUP BY c.subject`
    )
    .all(studentId, schoolId) as Array<{ subject: string | null; total_q: number; max_score: number }>;

  const examBySubjectRows = db
    .prepare(
      `SELECT ep.subject,
              COALESCE(SUM(er.total_questions), 0) AS total_q,
              COALESCE(MAX(er.score), 0) AS max_score,
              COALESCE(AVG(er.score), 0) AS avg_score,
              COUNT(*) AS exam_cnt,
              SUM(CASE WHEN er.score >= 75 THEN 1 ELSE 0 END) AS passed_cnt
       FROM exam_results er
       JOIN exam_packages ep ON ep.id = er.package_id
       WHERE er.student_id = ? AND er.school_id = ?
       GROUP BY ep.subject`
    )
    .all(studentId, schoolId) as Array<{
    subject: string | null;
    total_q: number;
    max_score: number;
    avg_score: number;
    exam_cnt: number;
    passed_cnt: number;
  }>;

  const activeDaysRow = db
    .prepare(
      `SELECT COUNT(DISTINCT d) AS cnt FROM (
         SELECT date(created_at) AS d FROM chapter_attempts WHERE student_id = ? AND school_id = ?
         UNION
         SELECT date(created_at) AS d FROM exam_results WHERE student_id = ? AND school_id = ?
         UNION
         SELECT date(updated_at) AS d FROM learning_progress WHERE student_id = ? AND school_id = ? AND material_read = 1
       )`
    )
    .get(studentId, schoolId, studentId, schoolId, studentId, schoolId) as { cnt: number };

  const bySubject: Record<SubjectKey, SubjectAchievementStats> = {
    bahasa_indonesia: {
      materialsStartedCount: 0,
      chaptersCompletedCount: 0,
      totalPublishedChaptersCount: publishedBySubject.bahasa_indonesia,
      totalQuestionsAnswered: 0,
      highestScore: 0,
      averageExamScore: 0,
      hasCompletedExam: false,
      passedExamCount: 0,
      masteredTopicKeys: [],
      completedChaptersWithMin75Count: 0,
    },
    matematika: {
      materialsStartedCount: 0,
      chaptersCompletedCount: 0,
      totalPublishedChaptersCount: publishedBySubject.matematika,
      totalQuestionsAnswered: 0,
      highestScore: 0,
      averageExamScore: 0,
      hasCompletedExam: false,
      passedExamCount: 0,
      masteredTopicKeys: [],
      completedChaptersWithMin75Count: 0,
    },
    ipas: {
      materialsStartedCount: 0,
      chaptersCompletedCount: 0,
      totalPublishedChaptersCount: publishedBySubject.ipas,
      totalQuestionsAnswered: 0,
      highestScore: 0,
      averageExamScore: 0,
      hasCompletedExam: false,
      passedExamCount: 0,
      masteredTopicKeys: [],
      completedChaptersWithMin75Count: 0,
    },
  };

  let completedLongTextQuiz = false;
  for (const row of progressRows) {
    const subj = normalizeSubjectKey(row.subject);
    const bucket = bySubject[subj];
    if (row.material_read === 1 || row.attempts_count > 0) {
      bucket.materialsStartedCount += 1;
    }
    if (row.status === 'sudah_dipelajari' || row.status === 'sudah_menguasai') {
      bucket.chaptersCompletedCount += 1;
    }
    if (row.best_score >= 75) {
      bucket.completedChaptersWithMin75Count += 1;
    }
    if (row.best_score >= 80 && row.mastery_topic_key) {
      bucket.masteredTopicKeys.push(row.mastery_topic_key);
    }
    if (subj === 'bahasa_indonesia' && row.best_score >= 75 && row.title.toLowerCase().includes('teks')) {
      completedLongTextQuiz = true;
    }
  }

  for (const r of attemptBySubjectRows) {
    const subj = normalizeSubjectKey(r.subject);
    bySubject[subj].totalQuestionsAnswered += Number(r.total_q);
    bySubject[subj].highestScore = Math.max(bySubject[subj].highestScore, Number(r.max_score));
  }

  let totalExamCount = 0;
  let weightedExamSum = 0;
  for (const r of examBySubjectRows) {
    const subj = normalizeSubjectKey(r.subject);
    const cnt = Number(r.exam_cnt);
    const avg = Number(r.avg_score);
    bySubject[subj].totalQuestionsAnswered += Number(r.total_q);
    bySubject[subj].highestScore = Math.max(bySubject[subj].highestScore, Number(r.max_score));
    bySubject[subj].averageExamScore = avg;
    bySubject[subj].hasCompletedExam = cnt > 0;
    bySubject[subj].passedExamCount = Number(r.passed_cnt);
    totalExamCount += cnt;
    weightedExamSum += avg * cnt;
  }

  const totalQuestionsAnswered = SUBJECT_KEYS.reduce(
    (sum, k) => sum + bySubject[k].totalQuestionsAnswered,
    0
  );
  const highestScore = Math.max(...SUBJECT_KEYS.map((k) => bySubject[k].highestScore), 0);
  const overallAvgExamScore = totalExamCount > 0 ? weightedExamSum / totalExamCount : 0;

  const existingBadges = db
    .prepare(
      `SELECT b.code FROM student_badges sb
       JOIN badges b ON b.id = sb.badge_id
       WHERE sb.student_id = ? AND sb.school_id = ?`
    )
    .all(studentId, schoolId) as Array<{ code: string }>;

  const existingCodes = existingBadges.map((b) => b.code);

  const newlyUnlockedCodes = evaluateEarnedBadges({
    materialsStartedCount: bySubject.bahasa_indonesia.materialsStartedCount,
    chaptersCompletedCount: bySubject.bahasa_indonesia.chaptersCompletedCount,
    totalPublishedChaptersCount,
    totalQuestionsAnswered,
    highestScore,
    averageExamScore: overallAvgExamScore,
    hasCompletedExam: totalExamCount > 0,
    activeStudyDaysCount: Number(activeDaysRow.cnt),
    masteredTopicKeys: bySubject.bahasa_indonesia.masteredTopicKeys,
    masteredHighDifficultyQuizOrExam:
      bySubject.bahasa_indonesia.highestScore >= 80 && bySubject.bahasa_indonesia.passedExamCount > 0,
    completedLongTextQuiz,
    existingBadgeCodes: existingCodes,
    bySubject,
  });

  if (newlyUnlockedCodes.length === 0) return [];

  const insertStudentBadge = db.prepare(
    `INSERT INTO student_badges (id, student_id, school_id, badge_id)
     VALUES (?, ?, ?, ?)
     ON CONFLICT (student_id, badge_id) DO NOTHING`
  );
  const findBadge = db.prepare(`SELECT * FROM badges WHERE code = ?`);
  const newlyUnlocked: BadgeItem[] = [];

  for (const code of newlyUnlockedCodes) {
    const b = findBadge.get(code) as
      | {
          id: string;
          code: string;
          subject: string | null;
          order_index: number;
          name: string;
          description: string;
          criteria_text: string;
          color_theme: string;
          icon_name: string;
        }
      | undefined;
    if (!b) continue;
    insertStudentBadge.run(newUuid(), studentId, schoolId, b.id);
    newlyUnlocked.push({
      id: b.id,
      code: b.code,
      subject: normalizeSubjectKey(b.subject),
      orderIndex: b.order_index,
      name: b.name,
      description: b.description,
      criteriaText: b.criteria_text,
      colorTheme: b.color_theme,
      iconName: b.icon_name,
      unlocked: true,
      awardedAt: new Date().toISOString(),
    });
  }

  return newlyUnlocked;
}
