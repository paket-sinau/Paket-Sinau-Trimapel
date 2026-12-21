import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLearningRecommendation,
  canAccessSchoolData,
  computeChapterMastery,
  deterministicShuffle,
  evaluateEarnedBadges,
  getScoreCategoryLabel,
  parseStudentCsv,
  scoreAssessment,
  scoreSingleQuestion,
} from './scoring';
import type { Question } from '../types/domain';

const samplePgQuestion: Question = {
  id: 'q-pg-1',
  chapterId: 'ch-1',
  subchapter: 'Ide Pokok',
  questionType: 'pg',
  difficulty: 'mudah',
  promptText: 'Apa gagasan utama paragraf tersebut?',
  readingPassage: null,
  imageUrl: null,
  supportingTable: null,
  scoringRule: 'exact',
  isPracticeQuestion: true,
  isActive: true,
  options: [
    { id: 'o1', optionKey: 'A', optionText: 'Pilihan A', isCorrect: false, orderIndex: 1 },
    { id: 'o2', optionKey: 'B', optionText: 'Pilihan B', isCorrect: true, orderIndex: 2 },
    { id: 'o3', optionKey: 'C', optionText: 'Pilihan C', isCorrect: false, orderIndex: 3 },
    { id: 'o4', optionKey: 'D', optionText: 'Pilihan D', isCorrect: false, orderIndex: 4 },
  ],
  categoryItems: [],
};

const sampleMcmaExact: Question = {
  id: 'q-mcma-1',
  chapterId: 'ch-1',
  subchapter: 'Kata Baku',
  questionType: 'mcma',
  difficulty: 'sedang',
  promptText: 'Pilih semua kata baku di bawah ini!',
  readingPassage: null,
  imageUrl: null,
  supportingTable: null,
  scoringRule: 'exact',
  isPracticeQuestion: false,
  isActive: true,
  options: [
    { id: 'm1', optionKey: 'A', optionText: 'Apotek', isCorrect: true, orderIndex: 1 },
    { id: 'm2', optionKey: 'B', optionText: 'Ijin', isCorrect: false, orderIndex: 2 },
    { id: 'm3', optionKey: 'C', optionText: 'Praktik', isCorrect: true, orderIndex: 3 },
    { id: 'm4', optionKey: 'D', optionText: 'Aktifitas', isCorrect: false, orderIndex: 4 },
  ],
  categoryItems: [],
};

const sampleMcmaPartial: Question = {
  ...sampleMcmaExact,
  id: 'q-mcma-2',
  scoringRule: 'partial',
};

const sampleKategorisasi: Question = {
  id: 'q-kat-1',
  chapterId: 'ch-2',
  subchapter: 'Jenis Kalimat',
  questionType: 'kategorisasi',
  difficulty: 'sulit',
  promptText: 'Kelompokkan kalimat berikut ke dalam Fakta atau Opini!',
  readingPassage: null,
  imageUrl: null,
  supportingTable: null,
  scoringRule: 'partial',
  isPracticeQuestion: false,
  isActive: true,
  options: [],
  categoryItems: [
    {
      id: 'c1',
      itemText: 'Indonesia merdeka pada 17 Agustus 1945.',
      correctCategory: 'Fakta',
      availableCategories: ['Fakta', 'Opini'],
      orderIndex: 1,
    },
    {
      id: 'c2',
      itemText: 'Membaca buku adalah kegiatan yang paling menyenangkan.',
      correctCategory: 'Opini',
      availableCategories: ['Fakta', 'Opini'],
      orderIndex: 2,
    },
  ],
};

test('PG scoring validates exact option key', () => {
  const right = scoreSingleQuestion(samplePgQuestion, { selectedOptionKey: 'B' });
  assert.equal(right.isFullyCorrect, true);
  assert.equal(right.ratio, 1);

  const wrong = scoreSingleQuestion(samplePgQuestion, { selectedOptionKey: 'A' });
  assert.equal(wrong.isFullyCorrect, false);
  assert.equal(wrong.ratio, 0);
});

test('MCMA exact requires all correct options and zero wrong options', () => {
  const exact = scoreSingleQuestion(sampleMcmaExact, { selectedOptionKeys: ['C', 'A'] });
  assert.equal(exact.isFullyCorrect, true);
  assert.equal(exact.ratio, 1);

  const incomplete = scoreSingleQuestion(sampleMcmaExact, { selectedOptionKeys: ['A'] });
  assert.equal(incomplete.isFullyCorrect, false);
  assert.equal(incomplete.ratio, 0);

  const extraWrong = scoreSingleQuestion(sampleMcmaExact, { selectedOptionKeys: ['A', 'B', 'C'] });
  assert.equal(extraWrong.isFullyCorrect, false);
  assert.equal(extraWrong.ratio, 0);
});

test('MCMA partial grants proportional score and penalizes wrong picks', () => {
  const half = scoreSingleQuestion(sampleMcmaPartial, { selectedOptionKeys: ['A'] });
  assert.equal(half.ratio, 0.5);
  assert.equal(half.isFullyCorrect, false);

  const penalized = scoreSingleQuestion(sampleMcmaPartial, { selectedOptionKeys: ['A', 'B'] });
  assert.equal(penalized.ratio, 0);
});

test('Kategorisasi partial scores matched pairs accurately', () => {
  const full = scoreSingleQuestion(sampleKategorisasi, {
    mappings: { c1: 'Fakta', c2: 'Opini' },
  });
  assert.equal(full.isFullyCorrect, true);
  assert.equal(full.ratio, 1);

  const half = scoreSingleQuestion(sampleKategorisasi, {
    mappings: { c1: 'Fakta', c2: 'Fakta' },
  });
  assert.equal(half.isFullyCorrect, false);
  assert.equal(half.ratio, 0.5);
});

test('Assessment summary calculates score, counts, and unanswered items', () => {
  const summary = scoreAssessment(
    [samplePgQuestion, sampleMcmaExact, sampleKategorisasi],
    {
      'q-pg-1': { selectedOptionKey: 'B' },
      'q-mcma-1': { selectedOptionKeys: ['A', 'C'] },
    }
  );
  assert.equal(summary.totalQuestions, 3);
  assert.equal(summary.correctCount, 2);
  assert.equal(summary.wrongCount, 0);
  assert.equal(summary.unansweredCount, 1);
  assert.equal(summary.score, 67);
});

test('Chapter mastery & recommendation reflect progress accurately', () => {
  assert.deepEqual(computeChapterMastery({ materialRead: false, bestScore: 0, attemptsCount: 0 }), {
    status: 'belum_dipelajari',
    masteryPercent: 0,
  });
  assert.deepEqual(computeChapterMastery({ materialRead: true, bestScore: 0, attemptsCount: 0 }), {
    status: 'sedang_dipelajari',
    masteryPercent: 25,
  });
  const mastered = computeChapterMastery({ materialRead: true, bestScore: 90, attemptsCount: 1 });
  assert.equal(mastered.status, 'sudah_menguasai');
  assert.ok(mastered.masteryPercent >= 90);
  assert.equal(getScoreCategoryLabel(92).label, 'Sangat Baik');
  assert.equal(getScoreCategoryLabel(65).label, 'Perlu Latihan');

  const rec = buildLearningRecommendation({
    studentFirstName: 'Budi',
    masteredChapterTitles: ['Ide Pokok'],
    weakChapterTitles: ['Menyimpulkan Isi Teks'],
    averageScore: 82,
  });
  assert.match(rec, /Ide Pokok/);
  assert.match(rec, /Menyimpulkan Isi Teks/);
});

test('Badge engine auto-unlocks eligible badges without duplicates', () => {
  const unlocked = evaluateEarnedBadges({
    materialsStartedCount: 1,
    chaptersCompletedCount: 5,
    totalPublishedChaptersCount: 5,
    totalQuestionsAnswered: 100,
    highestScore: 95,
    averageExamScore: 92,
    hasCompletedExam: true,
    activeStudyDaysCount: 7,
    masteredTopicKeys: ['ide_pokok', 'makna_kata', 'ejaan'],
    masteredHighDifficultyQuizOrExam: true,
    completedLongTextQuiz: true,
    existingBadgeCodes: ['sahabat_kata'],
  });
  assert.ok(!unlocked.includes('sahabat_kata'));
  assert.ok(unlocked.includes('penjelajah_literasi'));
  assert.ok(unlocked.includes('kutu_buku'));
  assert.ok(unlocked.includes('raja_ide_pokok'));
  assert.ok(unlocked.includes('pejuang_literasi'));
  assert.ok(unlocked.includes('sang_juara'));
  assert.ok(unlocked.includes('konsisten_belajar'));
  assert.ok(unlocked.includes('kolektor_prestasi'));
  assert.ok(unlocked.includes('master_bahasa'));
  assert.ok(unlocked.includes('bintang_si_indo'));
});

test('Multi-tenant isolation denies cross-school teacher and student access', () => {
  assert.equal(
    canAccessSchoolData({
      actorRole: 'admin_master',
      actorUserId: 'admin-1',
      actorSchoolId: null,
      targetSchoolId: 'school-b',
    }),
    true
  );
  assert.equal(
    canAccessSchoolData({
      actorRole: 'guru',
      actorUserId: 'guru-a',
      actorSchoolId: 'school-a',
      targetSchoolId: 'school-a',
    }),
    true
  );
  assert.equal(
    canAccessSchoolData({
      actorRole: 'guru',
      actorUserId: 'guru-a',
      actorSchoolId: 'school-a',
      targetSchoolId: 'school-b',
    }),
    false
  );
  assert.equal(
    canAccessSchoolData({
      actorRole: 'peserta_didik',
      actorUserId: 'siswa-1',
      actorSchoolId: 'school-a',
      targetSchoolId: 'school-a',
      targetStudentUserId: 'siswa-2',
    }),
    false
  );
  assert.equal(
    canAccessSchoolData({
      actorRole: 'peserta_didik',
      actorUserId: 'siswa-1',
      actorSchoolId: 'school-a',
      targetSchoolId: 'school-a',
      targetStudentUserId: 'siswa-1',
    }),
    true
  );
});

test('CSV parser parses Indonesian student import rows cleanly', () => {
  const csv = `nama_lengkap,nisn,kelas,username,password_awal
"Siti Rahma",0012345678,6A,siti.rahma,belajar123
Budi Santoso,0098765432,6B,budi.santoso,sinau456`;
  const parsed = parseStudentCsv(csv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].fullName, 'Siti Rahma');
  assert.equal(parsed.rows[1].username, 'budi.santoso');
});

test('Deterministic shuffle produces reproducible order', () => {
  const a = deterministicShuffle([1, 2, 3, 4, 5], 'session-1');
  const b = deterministicShuffle([1, 2, 3, 4, 5], 'session-1');
  assert.deepEqual(a, b);
});

test('Multi-subject badge engine unlocks all 20 Matematika badges without cross-subject leakage', () => {
  const unlocked = evaluateEarnedBadges({
    materialsStartedCount: 0,
    chaptersCompletedCount: 0,
    totalPublishedChaptersCount: 23,
    totalQuestionsAnswered: 120,
    highestScore: 95,
    averageExamScore: 92,
    hasCompletedExam: true,
    activeStudyDaysCount: 2,
    masteredTopicKeys: [],
    masteredHighDifficultyQuizOrExam: false,
    completedLongTextQuiz: false,
    existingBadgeCodes: ['mtk_perintis_angka'],
    bySubject: {
      bahasa_indonesia: {
        materialsStartedCount: 0,
        chaptersCompletedCount: 0,
        totalPublishedChaptersCount: 23,
        totalQuestionsAnswered: 0,
        highestScore: 0,
        averageExamScore: 0,
        hasCompletedExam: false,
        passedExamCount: 0,
        masteredTopicKeys: [],
        completedChaptersWithMin75Count: 0,
      },
      matematika: {
        materialsStartedCount: 23,
        chaptersCompletedCount: 23,
        totalPublishedChaptersCount: 23,
        totalQuestionsAnswered: 120,
        highestScore: 95,
        averageExamScore: 92,
        hasCompletedExam: true,
        passedExamCount: 1,
        masteredTopicKeys: [
          'pecahan_senilai',
          'perbandingan_pecahan',
          'operasi_cacah',
          'kpk_fpb',
          'bangun_datar',
          'volume_bangun_ruang',
          'satuan_panjang_dasar',
          'konversi_panjang',
          'kecepatan',
          'besar_sudut',
          'penyajian_data',
        ],
        completedChaptersWithMin75Count: 10,
      },
      ipas: {
        materialsStartedCount: 0,
        chaptersCompletedCount: 0,
        totalPublishedChaptersCount: 11,
        totalQuestionsAnswered: 0,
        highestScore: 0,
        averageExamScore: 0,
        hasCompletedExam: false,
        passedExamCount: 0,
        masteredTopicKeys: [],
        completedChaptersWithMin75Count: 0,
      },
    },
  });

  // Must not leak into Bahasa Indonesia or IPAS
  assert.ok(!unlocked.includes('sahabat_kata'));
  assert.ok(!unlocked.includes('ipas_ilmuwan_muda'));
  // Already earned Matematika badge must not duplicate
  assert.ok(!unlocked.includes('mtk_perintis_angka'));

  const expectedMtk = [
    'mtk_penjelajah_logika',
    'mtk_pakar_pecahan',
    'mtk_kalkulator_kilat',
    'mtk_detektif_kpk_fpb',
    'mtk_arsitek_datar',
    'mtk_insinyur_ruang',
    'mtk_pengukur_andal',
    'mtk_kapten_kecepatan',
    'mtk_master_sudut',
    'mtk_analis_data',
    'mtk_penakluk_tantangan',
    'mtk_latihan_50',
    'mtk_latihan_100',
    'mtk_juara_90',
    'mtk_raja_tka',
    'mtk_tekun_berlatih',
    'mtk_kolektor_angka',
    'mtk_profesor_cilik',
    'mtk_bintang_matematika',
  ];
  for (const code of expectedMtk) {
    assert.ok(unlocked.includes(code), `Expected Matematika badge ${code} to unlock`);
  }
});

test('Multi-subject badge engine unlocks all 20 IPAS badges cleanly with 11 Sembagi chapters', () => {
  const unlocked = evaluateEarnedBadges({
    materialsStartedCount: 0,
    chaptersCompletedCount: 0,
    totalPublishedChaptersCount: 11,
    totalQuestionsAnswered: 110,
    highestScore: 94,
    averageExamScore: 91,
    hasCompletedExam: true,
    activeStudyDaysCount: 3,
    masteredTopicKeys: [],
    masteredHighDifficultyQuizOrExam: false,
    completedLongTextQuiz: false,
    existingBadgeCodes: [],
    bySubject: {
      bahasa_indonesia: {
        materialsStartedCount: 0,
        chaptersCompletedCount: 0,
        totalPublishedChaptersCount: 23,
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
        totalPublishedChaptersCount: 23,
        totalQuestionsAnswered: 0,
        highestScore: 0,
        averageExamScore: 0,
        hasCompletedExam: false,
        passedExamCount: 0,
        masteredTopicKeys: [],
        completedChaptersWithMin75Count: 0,
      },
      ipas: {
        materialsStartedCount: 11,
        chaptersCompletedCount: 11,
        totalPublishedChaptersCount: 11,
        totalQuestionsAnswered: 110,
        highestScore: 94,
        averageExamScore: 91,
        hasCompletedExam: true,
        passedExamCount: 1,
        masteredTopicKeys: [
          'panca_indera',
          'siklus_hidup_makhluk_hidup',
          'pelestarian_sumber_daya_alam',
          'perubahan_wujud',
          'perubahan_energi',
          'gaya_dan_gerak',
          'sistem_organ_manusia',
          'ekosistem_biotik_abiotik',
          'gelombang_bunyi_cahaya',
          'penghematan_energi_alternatif',
          'tata_surya',
        ],
        completedChaptersWithMin75Count: 11,
      },
    },
  });

  assert.ok(!unlocked.includes('sahabat_kata'));
  assert.ok(!unlocked.includes('mtk_perintis_angka'));

  const ipasUnlocked = unlocked.filter((c) => c.startsWith('ipas_'));
  assert.equal(ipasUnlocked.length, 20);
});

test('IPAS badge engine remains backward-compatible with legacy topic keys', () => {
  const unlocked = evaluateEarnedBadges({
    materialsStartedCount: 0,
    chaptersCompletedCount: 0,
    totalPublishedChaptersCount: 11,
    totalQuestionsAnswered: 55,
    highestScore: 90,
    averageExamScore: 85,
    hasCompletedExam: true,
    activeStudyDaysCount: 1,
    masteredTopicKeys: [],
    masteredHighDifficultyQuizOrExam: false,
    completedLongTextQuiz: false,
    existingBadgeCodes: [],
    bySubject: {
      ipas: {
        materialsStartedCount: 4,
        chaptersCompletedCount: 8,
        totalPublishedChaptersCount: 11,
        totalQuestionsAnswered: 55,
        highestScore: 90,
        averageExamScore: 85,
        hasCompletedExam: true,
        passedExamCount: 1,
        masteredTopicKeys: [
          'rantai_makanan',
          'simbiosis',
          'daur_hidup_hewan',
          'perkembangbiakan',
          'sistem_pernapasan',
          'peredaran_darah',
          'wujud_benda',
          'sifat_bahan',
          'perpindahan_kalor',
          'sifat_magnet',
          'energi_alternatif',
          'rangkaian_listrik',
          'sifat_cahaya',
          'siklus_air',
          'gerakan_bumi_bulan',
          'gerhana',
        ],
        completedChaptersWithMin75Count: 8,
      },
    },
  });

  for (const expected of [
    'ipas_penjaga_ekosistem',
    'ipas_ahli_botani_fauna',
    'ipas_dokter_kecil',
    'ipas_alkemis_materi',
    'ipas_penguasa_kalor',
    'ipas_pakar_gaya_magnet',
    'ipas_insinyur_energi',
    'ipas_optik_akustik',
    'ipas_penjaga_air_bumi',
    'ipas_astronot_surya',
    'ipas_cendekia_sains',
  ]) {
    assert.ok(unlocked.includes(expected), `Expected legacy IPAS badge ${expected} to unlock`);
  }
});
