import type { AnswerPayload, MasteryStatus, Question, SubjectKey, UserRole } from '../types/domain';
import { validateUsername } from './username';

export interface QuestionScoreResult {
  questionId: string;
  answered: boolean;
  isFullyCorrect: boolean;
  ratio: number; // 0 to 1
}

export interface AssessmentScoreSummary {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score: number; // 0 to 100
  percentage: number; // 0 to 100
  details: QuestionScoreResult[];
}

export function isAnswerProvided(question: Pick<Question, 'questionType'>, payload?: AnswerPayload | null): boolean {
  if (!payload) return false;
  if (question.questionType === 'pg') {
    return typeof payload.selectedOptionKey === 'string' && payload.selectedOptionKey.trim().length > 0;
  }
  if (question.questionType === 'mcma') {
    return Array.isArray(payload.selectedOptionKeys) && payload.selectedOptionKeys.length > 0;
  }
  if (question.questionType === 'kategorisasi') {
    return Boolean(payload.mappings && Object.values(payload.mappings).some((v) => typeof v === 'string' && v.trim().length > 0));
  }
  return false;
}

export function scoreSingleQuestion(
  question: Question,
  payload?: AnswerPayload | null
): QuestionScoreResult {
  const answered = isAnswerProvided(question, payload);
  if (!answered || !payload) {
    return { questionId: question.id, answered: false, isFullyCorrect: false, ratio: 0 };
  }

  if (question.questionType === 'pg') {
    const correctOption = question.options.find((o) => o.isCorrect);
    const isCorrect = Boolean(correctOption && payload.selectedOptionKey === correctOption.optionKey);
    return {
      questionId: question.id,
      answered: true,
      isFullyCorrect: isCorrect,
      ratio: isCorrect ? 1 : 0,
    };
  }

  if (question.questionType === 'mcma') {
    const correctKeys = new Set(question.options.filter((o) => o.isCorrect).map((o) => o.optionKey));
    const selectedKeys = new Set((payload.selectedOptionKeys ?? []).filter(Boolean));
    if (correctKeys.size === 0) {
      return { questionId: question.id, answered: true, isFullyCorrect: false, ratio: 0 };
    }

    const isExactMatch =
      selectedKeys.size === correctKeys.size &&
      Array.from(correctKeys).every((k) => selectedKeys.has(k));

    if (question.scoringRule === 'exact') {
      return {
        questionId: question.id,
        answered: true,
        isFullyCorrect: isExactMatch,
        ratio: isExactMatch ? 1 : 0,
      };
    }

    // Partial MCMA scoring: +1/N per right choice, -1/N per wrong choice, clamped [0, 1]
    let hits = 0;
    let mistakes = 0;
    for (const key of selectedKeys) {
      if (correctKeys.has(key)) hits += 1;
      else mistakes += 1;
    }
    const rawRatio = Math.max(0, (hits - mistakes) / correctKeys.size);
    const ratio = Number(rawRatio.toFixed(4));
    return {
      questionId: question.id,
      answered: true,
      isFullyCorrect: isExactMatch,
      ratio,
    };
  }

  // Kategorisasi
  const items = question.categoryItems ?? [];
  if (items.length === 0) {
    return { questionId: question.id, answered: true, isFullyCorrect: false, ratio: 0 };
  }

  const mappings = payload.mappings ?? {};
  let matched = 0;
  for (const item of items) {
    const chosen = (mappings[item.id] ?? '').trim();
    const expected = (item.correctCategory ?? '').trim();
    if (chosen && expected && chosen === expected) {
      matched += 1;
    }
  }

  const isExact = matched === items.length;
  const ratio = question.scoringRule === 'exact'
    ? (isExact ? 1 : 0)
    : Number((matched / items.length).toFixed(4));

  return {
    questionId: question.id,
    answered: true,
    isFullyCorrect: isExact,
    ratio,
  };
}

export function scoreAssessment(
  questions: Question[],
  answersByQuestionId: Record<string, AnswerPayload | undefined>,
  weightsByQuestionId?: Record<string, number>
): AssessmentScoreSummary {
  if (questions.length === 0) {
    return {
      totalQuestions: 0,
      correctCount: 0,
      wrongCount: 0,
      unansweredCount: 0,
      score: 0,
      percentage: 0,
      details: [],
    };
  }

  let totalWeight = 0;
  let earnedWeight = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const details: QuestionScoreResult[] = [];

  for (const q of questions) {
    const w = weightsByQuestionId?.[q.id] && weightsByQuestionId[q.id] > 0 ? weightsByQuestionId[q.id] : 1;
    totalWeight += w;
    const result = scoreSingleQuestion(q, answersByQuestionId[q.id]);
    details.push(result);
    earnedWeight += w * result.ratio;

    if (!result.answered) {
      unansweredCount += 1;
    } else if (result.isFullyCorrect) {
      correctCount += 1;
    } else {
      wrongCount += 1;
    }
  }

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
  const percentage = Math.round((correctCount / questions.length) * 100);

  return {
    totalQuestions: questions.length,
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    percentage,
    details,
  };
}

export function computeChapterMastery(params: {
  materialRead: boolean;
  bestScore: number;
  attemptsCount: number;
}): { status: MasteryStatus; masteryPercent: number } {
  const { materialRead, bestScore, attemptsCount } = params;
  if (!materialRead && attemptsCount === 0) {
    return { status: 'belum_dipelajari', masteryPercent: 0 };
  }
  if (attemptsCount === 0) {
    return { status: 'sedang_dipelajari', masteryPercent: 25 };
  }
  const masteryPercent = Math.min(100, Math.max(materialRead ? 25 : 15, Math.round((materialRead ? 20 : 0) + bestScore * 0.8)));
  if (bestScore >= 80) {
    return { status: 'sudah_menguasai', masteryPercent: Math.max(masteryPercent, bestScore) };
  }
  if (bestScore >= 50 || attemptsCount >= 1) {
    return { status: 'sudah_dipelajari', masteryPercent };
  }
  return { status: 'sedang_dipelajari', masteryPercent };
}

export function getScoreCategoryLabel(score: number): {
  label: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Latihan';
  tone: 'emerald' | 'blue' | 'amber' | 'orange';
} {
  if (score >= 90) return { label: 'Sangat Baik', tone: 'emerald' };
  if (score >= 80) return { label: 'Baik', tone: 'blue' };
  if (score >= 70) return { label: 'Cukup', tone: 'amber' };
  return { label: 'Perlu Latihan', tone: 'orange' };
}

export function buildLearningRecommendation(params: {
  studentFirstName: string;
  masteredChapterTitles: string[];
  weakChapterTitles: string[];
  averageScore: number;
}): string {
  const { studentFirstName, masteredChapterTitles, weakChapterTitles, averageScore } = params;
  if (masteredChapterTitles.length === 0 && weakChapterTitles.length === 0) {
    return `Halo ${studentFirstName}! Mulailah membaca materi Bab pertama dan kerjakan latihan soalnya untuk melihat perkembangan belajarmu.`;
  }
  if (weakChapterTitles.length > 0 && masteredChapterTitles.length > 0) {
    return `Kamu sudah hebat dalam memahami ${masteredChapterTitles[0]}. Yuk, tingkatkan lagi pemahamanmu pada materi ${weakChapterTitles[0]}!`;
  }
  if (weakChapterTitles.length > 0) {
    return `Terus semangat, ${studentFirstName}! Coba ulangi bacaan dan latihan pada bab ${weakChapterTitles[0]} agar nilaimu semakin meningkat.`;
  }
  if (averageScore >= 90) {
    return `Luar biasa, ${studentFirstName}! Penguasaan materimu sangat mantap. Pertahankan prestasimu dengan mencoba paket Simulasi TKA.`;
  }
  return `Bagus, ${studentFirstName}! Kamu sudah menguasai ${masteredChapterTitles[0]}. Lanjutkan latihan rutin agar siap menghadapi TKA.`;
}

export interface SubjectAchievementStats {
  materialsStartedCount: number;
  chaptersCompletedCount: number;
  totalPublishedChaptersCount: number;
  totalQuestionsAnswered: number;
  highestScore: number;
  averageExamScore: number;
  hasCompletedExam: boolean;
  passedExamCount: number;
  masteredTopicKeys: string[];
  completedChaptersWithMin75Count: number;
}

export interface StudentAchievementMetrics {
  materialsStartedCount: number;
  chaptersCompletedCount: number;
  totalPublishedChaptersCount: number;
  totalQuestionsAnswered: number;
  highestScore: number;
  averageExamScore: number;
  hasCompletedExam: boolean;
  activeStudyDaysCount: number;
  masteredTopicKeys: string[];
  masteredHighDifficultyQuizOrExam: boolean;
  completedLongTextQuiz: boolean;
  existingBadgeCodes: string[];
  bySubject?: Partial<Record<SubjectKey, SubjectAchievementStats>>;
}

const BINDO_BADGE_CODES = new Set([
  'sahabat_kata',
  'penjelajah_literasi',
  'kutu_buku',
  'raja_ide_pokok',
  'detektif_bacaan',
  'pemburu_makna',
  'ahli_kosakata',
  'penakluk_teks',
  'jago_menyimpulkan',
  'maestro_kalimat',
  'penjaga_ejaan',
  'pahlawan_paragraf',
  'pemikir_kritis',
  'bintang_latihan',
  'pejuang_literasi',
  'sang_juara',
  'konsisten_belajar',
  'kolektor_prestasi',
  'master_bahasa',
  'bintang_si_indo',
]);

function countMatchingTopics(topicSet: Set<string>, candidates: string[]): number {
  let count = 0;
  for (const key of candidates) {
    if (topicSet.has(key)) count += 1;
  }
  return count;
}

export function evaluateEarnedBadges(metrics: StudentAchievementMetrics): string[] {
  const earned = new Set<string>(metrics.existingBadgeCodes);
  const hasPerSubject = Boolean(metrics.bySubject);

  // 1. Bahasa Indonesia Badges (uses subject-scoped stats when bySubject is provided, or top-level fallback for legacy callers)
  const bindo = metrics.bySubject?.bahasa_indonesia;
  const bindoStarted = bindo ? bindo.materialsStartedCount : metrics.materialsStartedCount;
  const bindoCompleted = bindo ? bindo.chaptersCompletedCount : metrics.chaptersCompletedCount;
  const bindoTotalPublished = bindo ? bindo.totalPublishedChaptersCount : metrics.totalPublishedChaptersCount;
  const bindoQuestions = bindo ? bindo.totalQuestionsAnswered : metrics.totalQuestionsAnswered;
  const bindoHighest = bindo ? bindo.highestScore : metrics.highestScore;
  const bindoAvgExam = bindo ? bindo.averageExamScore : metrics.averageExamScore;
  const bindoHasExam = bindo ? bindo.hasCompletedExam : metrics.hasCompletedExam;
  const bindoTopics = new Set(
    (bindo ? bindo.masteredTopicKeys : metrics.masteredTopicKeys).map((t) => t.toLowerCase())
  );

  if (bindoStarted >= 1) earned.add('sahabat_kata');
  if (bindoCompleted >= 3) earned.add('penjelajah_literasi');
  if (bindoCompleted >= 5) earned.add('kutu_buku');

  if (bindoTopics.has('ide_pokok')) earned.add('raja_ide_pokok');
  if (bindoTopics.has('informasi_tersurat')) earned.add('detektif_bacaan');
  if (bindoTopics.has('makna_kata')) earned.add('pemburu_makna');
  if (bindoTopics.has('kosakata')) earned.add('ahli_kosakata');
  if (metrics.completedLongTextQuiz || bindoTopics.has('teks')) earned.add('penakluk_teks');
  if (bindoTopics.has('menyimpulkan')) earned.add('jago_menyimpulkan');
  if (bindoTopics.has('kalimat')) earned.add('maestro_kalimat');
  if (bindoTopics.has('ejaan')) earned.add('penjaga_ejaan');
  if (bindoTopics.has('paragraf')) earned.add('pahlawan_paragraf');
  if (
    (!hasPerSubject && metrics.masteredHighDifficultyQuizOrExam) ||
    bindoTopics.has('penalaran') ||
    (bindo ? bindo.passedExamCount > 0 && bindoHighest >= 80 : false)
  ) {
    earned.add('pemikir_kritis');
  }

  if (bindoQuestions >= 50) earned.add('bintang_latihan');
  if (bindoQuestions >= 100) earned.add('pejuang_literasi');
  if (bindoHighest >= 90) earned.add('sang_juara');
  if (metrics.activeStudyDaysCount >= 7) earned.add('konsisten_belajar');

  if (bindoTotalPublished > 0 && bindoCompleted >= bindoTotalPublished) {
    earned.add('master_bahasa');
  }

  const bindoEarnedCount = hasPerSubject
    ? Array.from(earned).filter((code) => BINDO_BADGE_CODES.has(code)).length
    : earned.size;
  if (bindoEarnedCount >= 10) {
    earned.add('kolektor_prestasi');
  }

  if (
    bindoTotalPublished > 0 &&
    bindoCompleted >= bindoTotalPublished &&
    bindoHasExam &&
    bindoAvgExam >= 90
  ) {
    earned.add('bintang_si_indo');
  }

  // 2. Matematika Badges (20)
  const mtk = metrics.bySubject?.matematika;
  if (mtk) {
    const mtkTopics = new Set(mtk.masteredTopicKeys.map((t) => t.toLowerCase()));
    if (mtk.materialsStartedCount >= 1) earned.add('mtk_perintis_angka');
    if (mtk.chaptersCompletedCount >= 3) earned.add('mtk_penjelajah_logika');
    if (countMatchingTopics(mtkTopics, ['pecahan_senilai', 'perbandingan_pecahan', 'relasi_pecahan']) >= 2) {
      earned.add('mtk_pakar_pecahan');
    }
    if (mtkTopics.has('operasi_cacah') || mtkTopics.has('operasi_pecahan')) {
      earned.add('mtk_kalkulator_kilat');
    }
    if (mtkTopics.has('kpk_fpb')) {
      earned.add('mtk_detektif_kpk_fpb');
    }
    if (mtkTopics.has('bangun_datar') || mtkTopics.has('keliling_luas')) {
      earned.add('mtk_arsitek_datar');
    }
    if (mtkTopics.has('visualisasi_spasial') || mtkTopics.has('volume_bangun_ruang')) {
      earned.add('mtk_insinyur_ruang');
    }
    if (
      countMatchingTopics(mtkTopics, [
        'satuan_panjang_dasar',
        'konversi_panjang',
        'satuan_volume_dasar',
        'konversi_volume',
        'satuan_berat_dasar',
        'konversi_berat',
      ]) >= 2
    ) {
      earned.add('mtk_pengukur_andal');
    }
    if (mtkTopics.has('pengukuran_waktu') || mtkTopics.has('konversi_waktu') || mtkTopics.has('kecepatan')) {
      earned.add('mtk_kapten_kecepatan');
    }
    if (mtkTopics.has('besar_sudut') || mtkTopics.has('penaksiran')) {
      earned.add('mtk_master_sudut');
    }
    if (mtkTopics.has('penyajian_data') || mtkTopics.has('interpretasi_data')) {
      earned.add('mtk_analis_data');
    }
    if (mtk.completedChaptersWithMin75Count >= 8) {
      earned.add('mtk_penakluk_tantangan');
    }
    if (mtk.totalQuestionsAnswered >= 50) earned.add('mtk_latihan_50');
    if (mtk.totalQuestionsAnswered >= 100) earned.add('mtk_latihan_100');
    if (mtk.highestScore >= 90) earned.add('mtk_juara_90');
    if (mtk.passedExamCount >= 1) earned.add('mtk_raja_tka');
    if (mtk.chaptersCompletedCount >= 12) earned.add('mtk_tekun_berlatih');

    const mtkEarnedCount = Array.from(earned).filter((code) => code.startsWith('mtk_')).length;
    if (mtkEarnedCount >= 10) {
      earned.add('mtk_kolektor_angka');
    }
    if (mtk.totalPublishedChaptersCount > 0 && mtk.chaptersCompletedCount >= mtk.totalPublishedChaptersCount) {
      earned.add('mtk_profesor_cilik');
    }
    if (
      mtk.totalPublishedChaptersCount > 0 &&
      mtk.chaptersCompletedCount >= mtk.totalPublishedChaptersCount &&
      mtk.hasCompletedExam &&
      mtk.averageExamScore >= 90
    ) {
      earned.add('mtk_bintang_matematika');
    }
  }

  // 3. IPAS Badges (20)
  const ipas = metrics.bySubject?.ipas;
  if (ipas) {
    const ipasTopics = new Set(ipas.masteredTopicKeys.map((t) => t.toLowerCase()));
    if (ipas.materialsStartedCount >= 1) earned.add('ipas_ilmuwan_muda');
    if (ipas.chaptersCompletedCount >= 3) earned.add('ipas_penjelajah_alam');
    if (
      ipasTopics.has('ekosistem_biotik_abiotik') ||
      ipasTopics.has('pelestarian_sumber_daya_alam') ||
      countMatchingTopics(ipasTopics, ['rantai_makanan', 'simbiosis', 'adaptasi', 'pelestarian_lingkungan']) >= 2
    ) {
      earned.add('ipas_penjaga_ekosistem');
    }
    if (
      ipasTopics.has('siklus_hidup_makhluk_hidup') ||
      countMatchingTopics(ipasTopics, ['bagian_tubuh_makhluk_hidup', 'daur_hidup_hewan', 'perkembangbiakan']) >= 2
    ) {
      earned.add('ipas_ahli_botani_fauna');
    }
    if (
      ipasTopics.has('sistem_organ_manusia') ||
      ipasTopics.has('panca_indera') ||
      countMatchingTopics(ipasTopics, [
        'alat_gerak_rangka',
        'sendi',
        'otot',
        'sistem_pernapasan',
        'sistem_pencernaan',
        'kesehatan_organ',
        'peredaran_darah',
        'panca_indera',
      ]) >= 2
    ) {
      earned.add('ipas_dokter_kecil');
    }
    if (
      ipasTopics.has('perubahan_wujud') ||
      countMatchingTopics(ipasTopics, ['sifat_bahan', 'wujud_benda', 'perubahan_wujud', 'pemuaian_penyusutan']) >= 2
    ) {
      earned.add('ipas_alkemis_materi');
    }
    if (
      ipasTopics.has('perubahan_wujud') ||
      ipasTopics.has('perpindahan_kalor') ||
      ipasTopics.has('konduktor_isolator')
    ) {
      earned.add('ipas_penguasa_kalor');
    }
    if (ipasTopics.has('gaya_dan_gerak') || ipasTopics.has('sifat_magnet')) {
      earned.add('ipas_pakar_gaya_magnet');
    }
    if (
      countMatchingTopics(ipasTopics, [
        'penghematan_energi_alternatif',
        'perubahan_energi',
        'energi_alternatif',
        'rangkaian_listrik',
      ]) >= 2
    ) {
      earned.add('ipas_insinyur_energi');
    }
    if (ipasTopics.has('gelombang_bunyi_cahaya') || ipasTopics.has('sifat_cahaya') || ipasTopics.has('sifat_bunyi')) {
      earned.add('ipas_optik_akustik');
    }
    if (
      ipasTopics.has('pelestarian_sumber_daya_alam') ||
      ipasTopics.has('siklus_air') ||
      ipasTopics.has('sumber_daya_alam')
    ) {
      earned.add('ipas_penjaga_air_bumi');
    }
    if (ipasTopics.has('tata_surya') || countMatchingTopics(ipasTopics, ['tata_surya', 'gerhana', 'gerakan_bumi_bulan']) >= 2) {
      earned.add('ipas_astronot_surya');
    }
    if (ipas.totalQuestionsAnswered >= 50) earned.add('ipas_latihan_50');
    if (ipas.totalQuestionsAnswered >= 100) earned.add('ipas_latihan_100');
    if (ipas.highestScore >= 90) earned.add('ipas_juara_90');
    if (ipas.passedExamCount >= 1) earned.add('ipas_penantang_tka');
    const cendekiaTarget = ipas.totalPublishedChaptersCount > 0 ? Math.min(8, ipas.totalPublishedChaptersCount) : 8;
    if (ipas.chaptersCompletedCount >= cendekiaTarget) earned.add('ipas_cendekia_sains');

    const ipasEarnedCount = Array.from(earned).filter((code) => code.startsWith('ipas_')).length;
    if (ipasEarnedCount >= 10) {
      earned.add('ipas_kolektor_sains');
    }
    if (ipas.totalPublishedChaptersCount > 0 && ipas.chaptersCompletedCount >= ipas.totalPublishedChaptersCount) {
      earned.add('ipas_profesor_alam');
    }
    if (
      ipas.totalPublishedChaptersCount > 0 &&
      ipas.chaptersCompletedCount >= ipas.totalPublishedChaptersCount &&
      ipas.hasCompletedExam &&
      ipas.averageExamScore >= 90
    ) {
      earned.add('ipas_bintang_sains');
    }
  }

  return Array.from(earned).filter((code) => !metrics.existingBadgeCodes.includes(code));
}

export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function canAccessSchoolData(params: {
  actorRole: UserRole;
  actorUserId: string;
  actorSchoolId: string | null;
  targetSchoolId: string;
  targetStudentUserId?: string;
}): boolean {
  const { actorRole, actorUserId, actorSchoolId, targetSchoolId, targetStudentUserId } = params;
  if (actorRole === 'admin_master') return true;
  if (!actorSchoolId || actorSchoolId !== targetSchoolId) return false;
  if (actorRole === 'guru') return true;
  if (actorRole === 'peserta_didik') {
    return !targetStudentUserId || targetStudentUserId === actorUserId;
  }
  return false;
}

export function splitCsvLine(line: string, delimiter = ','): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export interface ParsedStudentRow {
  fullName: string;
  nisn: string;
  className: string;
  username: string;
  password: string;
}

export function parseStudentCsv(rawText: string): { rows: ParsedStudentRow[]; errors: string[] } {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { rows: [], errors: ['Berkas CSV kosong.'] };
  }

  const firstLine = lines[0];
  const delimiter = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
  const headers = splitCsvLine(firstLine, delimiter).map((h) => h.toLowerCase());
  const hasHeader = headers.some((h) => h.includes('nama') || h.includes('username'));
  const startIdx = hasHeader ? 1 : 0;

  const rows: ParsedStudentRow[] = [];
  const errors: string[] = [];

  for (let i = startIdx; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.length < 4) {
      errors.push(`Baris ${i + 1}: kolom kurang (minimal nama_lengkap, nisn, kelas, username, password_awal).`);
      continue;
    }
    const [fullName, nisn, className, username, password] = cols;
    if (!fullName || !username || !password) {
      errors.push(`Baris ${i + 1}: nama lengkap, username, dan password awal wajib diisi.`);
      continue;
    }
    const usernameCheck = validateUsername(username);
    if (!usernameCheck.valid) {
      errors.push(`Baris ${i + 1}: ${usernameCheck.error}`);
      continue;
    }
    rows.push({
      fullName,
      nisn: nisn || '',
      className: className || '6A',
      username: usernameCheck.username,
      password,
    });
  }

  return { rows, errors };
}
