import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatOptionReviewLabel,
  normalizeStoredFileRef,
  validateAndNormalizeQuestionInput,
} from './questionBank';

test('normalizeStoredFileRef unwraps signed /api/files/view URLs cleanly', () => {
  assert.equal(
    normalizeStoredFileRef('/api/files/view/1765123_segitiga%20siku.png?exp=999999&sig=abcdef'),
    '1765123_segitiga siku.png'
  );
  assert.equal(
    normalizeStoredFileRef('https://app.example.com/api/files/view/option_a.webp?exp=123&sig=456'),
    'option_a.webp'
  );
  assert.equal(normalizeStoredFileRef('1765123_raw.png'), '1765123_raw.png');
  assert.equal(normalizeStoredFileRef('https://cdn.example.com/shape.png'), 'https://cdn.example.com/shape.png');
  assert.equal(normalizeStoredFileRef('   '), null);
  assert.equal(normalizeStoredFileRef(null), null);
});

test('validateAndNormalizeQuestionInput accepts image-only and mixed text+image PG options', () => {
  const res = validateAndNormalizeQuestionInput({
    questionType: 'pg',
    promptText: 'Manakah bangun datar segitiga sama sisi?',
    options: [
      { optionKey: 'a', optionText: '', imageUrl: 'opt_a.png', isCorrect: true },
      { optionKey: 'B', optionText: 'Persegi', imageUrl: '/api/files/view/opt_b.png?exp=10&sig=20', isCorrect: false },
      { optionKey: 'C', optionText: '', imageUrl: null, isCorrect: false },
    ],
  });

  assert.equal(res.error, null);
  assert.equal(res.options.length, 2);
  assert.deepEqual(res.options[0], {
    optionKey: 'A',
    optionText: '',
    imageUrl: 'opt_a.png',
    isCorrect: true,
  });
  assert.deepEqual(res.options[1], {
    optionKey: 'B',
    optionText: 'Persegi',
    imageUrl: 'opt_b.png',
    isCorrect: false,
  });
});

test('validateAndNormalizeQuestionInput rejects PG when correct option was left empty or multiple marked correct', () => {
  const missingCorrect = validateAndNormalizeQuestionInput({
    questionType: 'pg',
    promptText: 'Pilih gambar daun menyirip!',
    options: [
      { optionKey: 'A', optionText: 'Daun A', isCorrect: false },
      { optionKey: 'B', optionText: 'Daun B', isCorrect: false },
      { optionKey: 'C', optionText: '', imageUrl: null, isCorrect: true },
    ],
  });
  assert.match(missingCorrect.error ?? '', /tepat 1 kunci jawaban benar/i);

  const duplicateKeys = validateAndNormalizeQuestionInput({
    questionType: 'mcma',
    promptText: 'Pilih dua gambar hewan herbivora!',
    options: [
      { optionKey: 'A', optionText: '', imageUrl: 'sapi.png', isCorrect: true },
      { optionKey: 'a', optionText: '', imageUrl: 'kambing.png', isCorrect: true },
    ],
  });
  assert.match(duplicateKeys.error ?? '', /tidak boleh ganda/i);
});

test('formatOptionReviewLabel renders clean labels for text, image-only, and text+image options', () => {
  assert.equal(
    formatOptionReviewLabel({ optionKey: 'A', optionText: 'Fotosintesis', imageUrl: null }),
    'A. Fotosintesis'
  );
  assert.equal(
    formatOptionReviewLabel({ optionKey: 'B', optionText: '', imageUrl: '/api/files/view/daun.png?exp=1&sig=2' }),
    'B. [Gambar Pilihan B]'
  );
  assert.equal(
    formatOptionReviewLabel({ optionKey: 'C', optionText: 'Segitiga', imageUrl: '/api/files/view/tri.png?exp=1&sig=2' }),
    'C. Segitiga (bergambar)'
  );
});

test('validateAndNormalizeQuestionInput supports kategorisasi items with imageUrl and validates item content', () => {
  const valid = validateAndNormalizeQuestionInput({
    questionType: 'kategorisasi',
    promptText: 'Tentukan gambar yang sesuai!',
    categoryItems: [
      {
        itemText: '',
        imageUrl: '/api/files/view/q1_cat1.png?exp=123&sig=abc',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Neraca 2',
        imageUrl: '/assets/tka_2026/mtk/q18_cat2.png',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  });

  assert.equal(valid.error, null);
  assert.equal(valid.categoryItems.length, 2);
  assert.deepEqual(valid.categoryItems[0], {
    itemText: '',
    imageUrl: 'q1_cat1.png',
    correctCategory: 'Benar',
    availableCategories: ['Benar', 'Salah'],
  });
  assert.deepEqual(valid.categoryItems[1], {
    itemText: 'Neraca 2',
    imageUrl: '/assets/tka_2026/mtk/q18_cat2.png',
    correctCategory: 'Salah',
    availableCategories: ['Benar', 'Salah'],
  });

  const emptyItem = validateAndNormalizeQuestionInput({
    questionType: 'kategorisasi',
    promptText: 'Pilih kategori',
    categoryItems: [
      {
        itemText: '   ',
        imageUrl: null,
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  });
  assert.match(emptyItem.error ?? '', /teks atau gambar/i);
});

