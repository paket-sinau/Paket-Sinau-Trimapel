export interface MathSeedOptionDef {
  key: string;
  text: string;
  imageUrl?: string | null;
  isCorrect: boolean;
}

export interface MathSeedCategoryItemDef {
  itemText: string;
  imageUrl?: string | null;
  correctCategory: string;
  availableCategories: string[];
}

export interface MathSeedQuestionDef {
  chapterOrder: number;
  subchapter: string;
  questionType: 'pg' | 'mcma' | 'kategorisasi';
  difficulty: 'mudah' | 'sedang' | 'sulit';
  scoringRule: 'exact' | 'partial';
  readingPassage?: string;
  promptText: string;
  imageUrl?: string | null;
  supportingTable?: { headers: string[]; rows: string[][] };
  explanation: string;
  isPracticeQuestion: boolean;
  options?: MathSeedOptionDef[];
  categoryItems?: MathSeedCategoryItemDef[];
}

export const MATH_SEMBAGI_PRACTICE_QUESTIONS: MathSeedQuestionDef[] = [
  // ============================================================================
  // BAB I — MATERI 1: PECAHAN SENILAI
  // ============================================================================
  {
    chapterOrder: 1,
    subchapter: 'Mengenal Bagian-Bagian Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab1_lingkaran12.png',
    promptText:
      'Perhatikan gambar lingkaran yang dibagi menjadi 12 bagian sama besar berikut. Pecahan yang senilai dengan bagian yang berwarna biru adalah ....',
    explanation:
      'Terdapat 4 bagian berwarna biru dari 12 bagian sama besar, sehingga pecahannya adalah 4/12. Jika pembilang dan penyebut dibagi 4 diperoleh (4 ÷ 4)/(12 ÷ 4) = 1/3.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1/4', isCorrect: false },
      { key: 'B', text: '1/3', isCorrect: true },
      { key: 'C', text: '2/3', isCorrect: false },
      { key: 'D', text: '3/4', isCorrect: false },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Menentukan Pecahan Senilai dengan Gambar, Perkalian, dan Pembagian',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Bu Aminah membuat kue berbentuk persegi panjang. Kue dipotong menjadi 12 bagian sama besar. Sepertiga bagian kue diberikan kepada tetangga. Setengah dari sisa kue dimasukkan kotak makan. Sisa kue terakhir disajikan di meja makan. Pilihlah pernyataan yang benar! (Jawaban benar lebih dari satu)',
    explanation:
      'Tetangga mendapat 1/3 × 12 = 4 potong (1/3 bagian). Sisa kue = 12 − 4 = 8 potong. Setengah dari sisa = 1/2 × 8 = 4 potong dimasukkan kotak makan. Sisa terakhir yang disajikan = 4 potong = 4/12 = 1/3 bagian (bukan 1/4).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Bu Aminah memasukkan 4 potong kue ke dalam kotak makan.', isCorrect: true },
      { key: 'B', text: 'Kue yang diberikan kepada tetangga 1/3 bagian dari keseluruhan.', isCorrect: true },
      { key: 'C', text: 'Kue yang disajikan adalah 1/4 bagian dari keseluruhan.', isCorrect: false },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Menentukan Pecahan Senilai dengan Gambar, Perkalian, dan Pembagian',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: 'Tentukan Benar atau Salah untuk setiap pasangan pecahan senilai berikut!',
    explanation:
      '3/4 = (3 × 3)/(4 × 3) = 9/12 (Benar). 14/49 = (14 ÷ 7)/(49 ÷ 7) = 2/7 (Benar). 2/5 = 4/10, bukan 6/10 (Salah).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: '3/4 senilai dengan 9/12', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: '14/49 senilai dengan 2/7', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: '2/5 senilai dengan 6/10', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Menentukan Pecahan Senilai dengan Gambar, Perkalian, dan Pembagian',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Bentuk paling sederhana dari pecahan 12/18 adalah ....',
    explanation: 'FPB dari 12 dan 18 adalah 6. Bagi pembilang dan penyebut dengan 6: (12 ÷ 6)/(18 ÷ 6) = 2/3.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1/2', isCorrect: false },
      { key: 'B', text: '2/3', isCorrect: true },
      { key: 'C', text: '3/4', isCorrect: false },
      { key: 'D', text: '4/6', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB I — MATERI 2: PERBANDINGAN DAN PENGURUTAN PECAHAN
  // ============================================================================
  {
    chapterOrder: 2,
    subchapter: 'Menyederhanakan dan Membandingkan Dua Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab2_pembangkit.png',
    promptText:
      'Berdasarkan gambar kontribusi energi listrik (PLTU = 1/2, PLTA = 0,075, dan PLTG = 5%), urutan pembangkit dari kontribusi terbesar ke terkecil adalah ....',
    explanation:
      'Ubah ke desimal: PLTU = 1/2 = 0,500; PLTA = 0,075; PLTG = 5% = 0,050. Urutan dari terbesar: PLTU, PLTA, PLTG.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'PLTU, PLTG, PLTA', isCorrect: false },
      { key: 'B', text: 'PLTU, PLTA, PLTG', isCorrect: true },
      { key: 'C', text: 'PLTA, PLTU, PLTG', isCorrect: false },
      { key: 'D', text: 'PLTG, PLTA, PLTU', isCorrect: false },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'Mengurutkan Berbagai Bentuk Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    supportingTable: {
      headers: ['Bahan Kue', 'Berat (kg)'],
      rows: [
        ['Tepung tapioka', '1 4/5'],
        ['Gula pasir', '15/8'],
        ['Tepung beras', '1,7'],
        ['Susu bubuk', '6/4'],
        ['Margarin', '1 3/8'],
      ],
    },
    promptText:
      'Urutan bahan kue Bu Citra dari yang paling berat ke yang paling ringan adalah ....',
    explanation:
      'Ubah semua ke desimal tiga angka belakang koma: Gula pasir 15/8 = 1,875; Tepung tapioka 1 4/5 = 1,800; Tepung beras 1,700; Susu bubuk 6/4 = 1,500; Margarin 1 3/8 = 1,375.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Gula pasir, tepung tapioka, tepung beras, susu bubuk, margarin', isCorrect: true },
      { key: 'B', text: 'Tepung tapioka, gula pasir, tepung beras, susu bubuk, margarin', isCorrect: false },
      { key: 'C', text: 'Gula pasir, tepung beras, tepung tapioka, margarin, susu bubuk', isCorrect: false },
      { key: 'D', text: 'Margarin, susu bubuk, tepung beras, tepung tapioka, gula pasir', isCorrect: false },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'Mengurutkan Berbagai Bentuk Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Adi berlari sejauh 4/5 km, Beni sejauh 7/10 km, dan Candra sejauh 9/20 km. Urutan siswa dari jarak lari terjauh adalah ....',
    explanation:
      'Samakan penyebut ke 20: Adi = 16/20 (0,80 km), Beni = 14/20 (0,70 km), Candra = 9/20 (0,45 km). Jadi urutannya Adi, Beni, Candra.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Beni, Adi, Candra', isCorrect: false },
      { key: 'B', text: 'Candra, Beni, Adi', isCorrect: false },
      { key: 'C', text: 'Adi, Beni, Candra', isCorrect: true },
      { key: 'D', text: 'Adi, Candra, Beni', isCorrect: false },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'Menyederhanakan dan Membandingkan Dua Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Bentuk pecahan paling sederhana dari 16/28 adalah ....',
    explanation: 'FPB dari 16 dan 28 adalah 4. Maka (16 ÷ 4)/(28 ÷ 4) = 4/7.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '2/7', isCorrect: false },
      { key: 'B', text: '4/7', isCorrect: true },
      { key: 'C', text: '8/14', isCorrect: false },
      { key: 'D', text: '4/9', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB I — MATERI 3: RELASI BERBAGAI BENTUK PECAHAN
  // ============================================================================
  {
    chapterOrder: 3,
    subchapter: 'Mengubah Pecahan Biasa, Campuran, Desimal, dan Persen',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Bentuk desimal dari pecahan 7/8 adalah ....',
    explanation: 'Ubah penyebut menjadi 1.000: (7 × 125)/(8 × 125) = 875/1.000 = 0,875.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '0,625', isCorrect: false },
      { key: 'B', text: '0,750', isCorrect: false },
      { key: 'C', text: '0,785', isCorrect: false },
      { key: 'D', text: '0,875', isCorrect: true },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'Mengubah Pecahan Biasa, Campuran, Desimal, dan Persen',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Bentuk persen dari pecahan 9/36 adalah ....',
    explanation: 'Sederhanakan 9/36 = 1/4. Kalikan 100%: 1/4 × 100% = 25%.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '20%', isCorrect: false },
      { key: 'B', text: '25%', isCorrect: true },
      { key: 'C', text: '36%', isCorrect: false },
      { key: 'D', text: '40%', isCorrect: false },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'Penerapan Relasi Pecahan dalam Masalah Sehari-hari',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: 'Tentukan Benar atau Salah untuk kesetaraan potongan harga (diskon) berikut!',
    explanation:
      '15% = 15/100 = 3/20 (Benar). 60% = 60/100 = 3/5 (Benar). 25% = 25/100 = 1/4, bukan 1/5 (Salah).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Diskon 15% setara dengan 3/20 bagian harga awal.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Diskon 60% setara dengan 3/5 bagian harga awal.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Diskon 25% setara dengan 1/5 bagian harga awal.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'Penerapan Relasi Pecahan dalam Masalah Sehari-hari',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Kakek memiliki lahan seluas 1 1/4 hektare. Sebanyak 20% ditanami kedelai dan 3/5 bagian ditanami jagung. Sisanya dibuat kolam ikan. Pilihlah pernyataan yang benar! (Jawaban benar lebih dari satu)',
    explanation:
      'Luas lahan = 1,25 ha. Kedelai = 20% = 0,20 × 1,25 = 0,25 ha. Jagung = 3/5 = 60% = 0,60 × 1,25 = 0,75 ha. Sisa kolam = 100% − 20% − 60% = 20% = 0,25 ha.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Luas lahan yang ditanami kedelai adalah 0,25 hektare.', isCorrect: true },
      { key: 'B', text: 'Persentase lahan yang ditanami jagung adalah 60%.', isCorrect: true },
      { key: 'C', text: 'Luas kolam ikan lebih luas daripada lahan jagung.', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB I — MATERI 4: OPERASI HITUNG BILANGAN CACAH
  // ============================================================================
  {
    chapterOrder: 4,
    subchapter: 'Penerapan Operasi Hitung dan Diagram Alir (Flowchart)',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab4_toko_arjuna.png',
    promptText:
      'Pak Arjuna membeli 1 pasang sepatu (Rp160.000), 1 buah tas (Rp128.000), dan 3 buah kaos (@ Rp35.000). Ia membayar dengan 4 lembar uang Rp100.000. Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut!',
    explanation:
      'Total kaos = 3 × Rp35.000 = Rp105.000. Total belanja = Rp160.000 + Rp128.000 + Rp105.000 = Rp393.000 (bukan Rp395.000). Uang dibayar = Rp400.000. Uang kembalian = Rp400.000 − Rp393.000 = Rp7.000.',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Total belanja Pak Arjuna adalah Rp395.000.', correctCategory: 'Tidak Sesuai', availableCategories: ['Sesuai', 'Tidak Sesuai'] },
      { itemText: 'Jumlah harga 3 buah kaos adalah Rp105.000.', correctCategory: 'Sesuai', availableCategories: ['Sesuai', 'Tidak Sesuai'] },
      { itemText: 'Uang kembalian yang diterima Pak Arjuna adalah Rp7.000.', correctCategory: 'Sesuai', availableCategories: ['Sesuai', 'Tidak Sesuai'] },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Mengenal Bilangan Cacah dan Prioritas Operasi Hitung',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Hasil dari 12.679 + 1.337 − 3.948 + 19.256 adalah ....',
    explanation:
      'Kerjakan urut dari kiri ke kanan: 12.679 + 1.337 = 14.016; 14.016 − 3.948 = 10.068; 10.068 + 19.256 = 29.324.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '28.324', isCorrect: false },
      { key: 'B', text: '29.224', isCorrect: false },
      { key: 'C', text: '29.324', isCorrect: true },
      { key: 'D', text: '30.324', isCorrect: false },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Mengenal Bilangan Cacah dan Prioritas Operasi Hitung',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Pak Daru memiliki persediaan 4.120 kg pakan ternak. Ia membeli lagi 45 karung pakan, masing-masing beratnya 60 kg. Total pakan ternak Pak Daru sekarang adalah ....',
    explanation:
      'Dahulukan perkalian: 4.120 + (45 × 60) = 4.120 + 2.700 = 6.820 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '6.720 kg', isCorrect: false },
      { key: 'B', text: '6.820 kg', isCorrect: true },
      { key: 'C', text: '6.920 kg', isCorrect: false },
      { key: 'D', text: '7.120 kg', isCorrect: false },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Penerapan Operasi Hitung dan Diagram Alir (Flowchart)',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab4_karung_beras.png',
    promptText:
      'Sebuah warung memiliki 4 Karung Jenis A dan 6 Karung Jenis B sesuai gambar. Jumlah berat seluruh beras tersebut adalah ....',
    explanation:
      'Berat 4 Karung Jenis A = 4 × 5 kg = 20 kg. Berat 6 Karung Jenis B = 6 × 3 kg = 18 kg. Total berat = 20 + 18 = 38 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '32 kg', isCorrect: false },
      { key: 'B', text: '35 kg', isCorrect: false },
      { key: 'C', text: '38 kg', isCorrect: true },
      { key: 'D', text: '42 kg', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB I — MATERI 5: OPERASI HITUNG BILANGAN PECAHAN
  // ============================================================================
  {
    chapterOrder: 5,
    subchapter: 'Menyelesaikan Soal Cerita Pecahan Bertahap',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Siti memiliki 40 kg tepung terigu. Sebanyak 3/4 bagian digunakan untuk membuat kue. Sisa tepung dikemas dalam kantong plastik, masing-masing berisi 2 1/2 kg. Banyak kantong plastik yang diperlukan adalah ....',
    explanation:
      'Tepung yang digunakan = 3/4 × 40 = 30 kg. Sisa tepung = 40 − 30 = 10 kg. Banyak kantong = 10 ÷ 2 1/2 = 10 ÷ 5/2 = 10 × 2/5 = 4 kantong.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4 kantong', isCorrect: true },
      { key: 'B', text: '6 kantong', isCorrect: false },
      { key: 'C', text: '8 kantong', isCorrect: false },
      { key: 'D', text: '12 kantong', isCorrect: false },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'Aturan Operasi Hitung Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 1,2 ÷ 8% × 1/6 adalah ....',
    explanation:
      'Ubah ke pecahan biasa: (12/10 ÷ 8/100) × 1/6 = (6/5 × 100/8) × 1/6 = (600/40) × 1/6 = 15 × 1/6 = 15/6 = 2 1/2.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1 1/2', isCorrect: false },
      { key: 'B', text: '2', isCorrect: false },
      { key: 'C', text: '2 1/2', isCorrect: true },
      { key: 'D', text: '3', isCorrect: false },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'Aturan Operasi Hitung Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 50 + 12 ÷ 8% adalah ....',
    explanation:
      'Dahulukan pembagian: 12 ÷ 8/100 = 12 × 100/8 = 150. Kemudian jumlahkan: 50 + 150 = 200.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '150', isCorrect: false },
      { key: 'B', text: '180', isCorrect: false },
      { key: 'C', text: '200', isCorrect: true },
      { key: 'D', text: '250', isCorrect: false },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'Aturan Operasi Hitung Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab5_susu_segar.png',
    promptText:
      'Susu segar rasa Original sebanyak 6 liter akan dikemas ke dalam botol berukuran 1/2 liter, sedangkan rasa Cokelat sebanyak 3 liter dikemas ke dalam botol berukuran 1/4 liter. Total botol yang dibutuhkan adalah ....',
    explanation:
      'Original: 6 ÷ 1/2 = 6 × 2 = 12 botol. Cokelat: 3 ÷ 1/4 = 3 × 4 = 12 botol. Total = 12 + 12 = 24 botol.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '18 botol', isCorrect: false },
      { key: 'B', text: '20 botol', isCorrect: false },
      { key: 'C', text: '24 botol', isCorrect: true },
      { key: 'D', text: '30 botol', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB I — MATERI 6: KELIPATAN, FAKTOR, KPK, DAN FPB
  // ============================================================================
  {
    chapterOrder: 6,
    subchapter: 'Ciri Soal Cerita KPK dan FPB',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab6_kursus_melodi.png',
    promptText:
      'Berdasarkan jadwal reguler Les Musik Melodi, kelas Piano dilaksanakan setiap 3 hari sekali dan kelas Gitar setiap 4 hari sekali. Jika hari ini kedua kelas berjalan bersamaan, berapa hari lagi keduanya akan berjalan bersamaan kembali?',
    explanation:
      'Gunakan KPK(3, 4). Kelipatan 3 = 3, 6, 9, 12, ... dan kelipatan 4 = 4, 8, 12, ... sehingga KPK = 12 hari.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '7 hari lagi', isCorrect: false },
      { key: 'B', text: '12 hari lagi', isCorrect: true },
      { key: 'C', text: '16 hari lagi', isCorrect: false },
      { key: 'D', text: '24 hari lagi', isCorrect: false },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'Ciri Soal Cerita KPK dan FPB',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Panitia HUT RI menyiapkan 36 buku tulis, 72 pensil, dan 48 penghapus untuk dibuat paket hadiah dengan jenis dan jumlah yang sama banyak di setiap paket. Selisih banyak pensil dan buku tulis dalam setiap paket adalah ....',
    explanation:
      'FPB(36, 72, 48) = 12 paket terbanyak. Isi tiap paket: buku = 36 ÷ 12 = 3 buah, pensil = 72 ÷ 12 = 6 buah. Selisih = 6 − 3 = 3 buah.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '2 buah', isCorrect: false },
      { key: 'B', text: '3 buah', isCorrect: true },
      { key: 'C', text: '4 buah', isCorrect: false },
      { key: 'D', text: '6 buah', isCorrect: false },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'Kelipatan, Faktor, dan Cara Menentukan KPK & FPB',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Tiga lampu taman menyala setiap 12 detik, 15 detik, dan 40 detik sekali. Jika ketiga lampu menyala bersamaan pada pukul 19.30, maka ketiga lampu akan menyala bersamaan kembali pada pukul ....',
    explanation:
      'Faktorisasi prima: 12 = 2² × 3; 15 = 3 × 5; 40 = 2³ × 5. KPK = 2³ × 3 × 5 = 120 detik = 2 menit. Jadi menyala bersama lagi pukul 19.32.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '19.31', isCorrect: false },
      { key: 'B', text: '19.32', isCorrect: true },
      { key: 'C', text: '19.33', isCorrect: false },
      { key: 'D', text: '19.35', isCorrect: false },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'Ciri Soal Cerita KPK dan FPB',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    promptText:
      'Andi, Budi, dan Cici berenang setiap 12 hari, 9 hari, dan 8 hari sekali. Mereka berenang bersama pada hari Minggu, 18 Februari 2024. Mereka akan berenang bersama lagi pada hari dan tanggal ....',
    explanation:
      'KPK(12, 9, 8) = 2³ × 3² = 72 hari. Tahun 2024 adalah tahun kabisat (Februari = 29 hari). Sisa Februari = 29 − 18 = 11 hari. Tambah Maret (31 hari) = 42 hari. Sisa untuk April = 72 − 42 = 30 April 2024. Sisa hari bagi 7: 72 ÷ 7 = 10 sisa 2 hari → Minggu + 2 hari = Selasa.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Senin, 29 April 2024', isCorrect: false },
      { key: 'B', text: 'Selasa, 30 April 2024', isCorrect: true },
      { key: 'C', text: 'Rabu, 1 Mei 2024', isCorrect: false },
      { key: 'D', text: 'Kamis, 2 Mei 2024', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 7: BENTUK BANGUN DATAR
  // ============================================================================
  {
    chapterOrder: 7,
    subchapter: 'Sifat-Sifat Bangun Segi Empat (Persegi, Persegi Panjang, Jajargenjang, Belah Ketupat, Layang-Layang, Trapesium)',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab7_layang_joni.png',
    promptText:
      'Perhatikan gambar layang-layang Joni tersebut. Sifat-sifat bangun datar yang tepat adalah .... (Jawaban benar lebih dari satu)',
    explanation:
      'Layang-layang memiliki 2 pasang sisi berdekatan sama panjang, diagonal berpotongan tegak lurus, dan 1 simetri lipat (tidak memiliki sisi sejajar).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Memiliki 2 pasang sisi yang berdekatan sama panjang.', isCorrect: true },
      { key: 'B', text: 'Kedua diagonalnya berpotongan tegak lurus.', isCorrect: true },
      { key: 'C', text: 'Memiliki 2 pasang sisi yang saling sejajar.', isCorrect: false },
      { key: 'D', text: 'Memiliki 1 simetri lipat.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: 'Sifat-Sifat Bangun Segi Empat (Persegi, Persegi Panjang, Jajargenjang, Belah Ketupat, Layang-Layang, Trapesium)',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab7_trapesium_sulis.png',
    promptText: 'Berdasarkan gambar trapesium sama kaki berikut, tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      'Trapesium sama kaki memiliki tepat 1 pasang sisi sejajar (AB ∥ DC), 2 sudut alas sama besar (∠A = ∠B), dan hanya 1 simetri lipat.',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Memiliki tepat 1 pasang sisi sejajar.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Memiliki sepasang kaki miring yang sama panjang.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Memiliki 2 simetri lipat.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: 'Segi Banyak dan Pengelompokan Segitiga',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab7_simbol_pmi.png',
    promptText: 'Berdasarkan jumlah sisi dan sudutnya, bangun datar pada simbol tersebut termasuk ....',
    explanation:
      'Simbol tanda tambah memiliki 12 ruas garis lurus tertutup dengan sudut siku-siku (90°) dan sudut refleks (270°) yang tidak sama, sehingga termasuk segi banyak tidak beraturan.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Segi banyak beraturan', isCorrect: false },
      { key: 'B', text: 'Segi banyak tidak beraturan', isCorrect: true },
      { key: 'C', text: 'Bukan segi banyak', isCorrect: false },
      { key: 'D', text: 'Lingkaran', isCorrect: false },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: 'Sifat-Sifat Bangun Segi Empat (Persegi, Persegi Panjang, Jajargenjang, Belah Ketupat, Layang-Layang, Trapesium)',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab7_soal8_jajargenjang.png',
    promptText: 'Bangun datar pada gambar tersebut adalah jajargenjang. Jumlah simetri lipat dan simetri putarnya berturut-turut adalah ....',
    explanation:
      'Jajargenjang tidak dapat dilipat saling menutup sempurna sehingga memiliki 0 simetri lipat, namun memiliki 2 simetri putar.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '0 dan 2', isCorrect: true },
      { key: 'B', text: '2 dan 2', isCorrect: false },
      { key: 'C', text: '1 dan 2', isCorrect: false },
      { key: 'D', text: '2 dan 4', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 8: KONSTRUKSI BANGUN RUANG & VISUALISASI SPASIAL
  // ============================================================================
  {
    chapterOrder: 8,
    subchapter: 'Mengonstruksi, Mengurai, dan Proyeksi Tiga Arah',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab8_latihan1_kubus.png',
    promptText: 'Banyak kubus satuan yang menyusun bangun pada gambar berikut adalah ....',
    explanation:
      'Pada deret diagonal terdapat 4 kubus dasar, ditambah 1 kubus menonjol di depan kiri, serta 1 tumpukan berisi 2 kubus di belakang kanan. Total = 4 + 1 + 2 = 7 kubus satuan.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4', isCorrect: false },
      { key: 'B', text: '5', isCorrect: false },
      { key: 'C', text: '6', isCorrect: false },
      { key: 'D', text: '7', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Mengonstruksi, Mengurai, dan Proyeksi Tiga Arah',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab8_latihan2_kardus.png',
    promptText:
      'Tumpukan kardus berikut tersusun atas kardus-kardus identik berbentuk kubus berukuran 1 × 1 × 1. Banyak seluruh kardus pada tumpukan tersebut adalah ....',
    explanation:
      'Bagian kiri berukuran 1 × 2 × 2 = 4 kardus. Bagian kanan berukuran 2 × 2 × 1 = 4 kardus. Total = 4 + 4 = 8 kardus.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '7 kardus', isCorrect: false },
      { key: 'B', text: '8 kardus', isCorrect: true },
      { key: 'C', text: '9 kardus', isCorrect: false },
      { key: 'D', text: '10 kardus', isCorrect: false },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Mengonstruksi, Mengurai, dan Proyeksi Tiga Arah',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Budi memiliki kardus balok berukuran panjang 40 cm, lebar 20 cm, dan tinggi 30 cm. Kardus diisi kotak kayu berbentuk kubus dengan rusuk 10 cm. Di dalam kardus sudah terisi 8 kotak kayu. Tentukan Benar atau Salah pernyataan berikut!',
    explanation:
      'Kapasitas = (40 ÷ 10) × (20 ÷ 10) × (30 ÷ 10) = 4 × 2 × 3 = 24 kotak. Kekurangan = 24 − 8 = 16 kotak (bukan 20). Setiap lapis berisi 4 × 2 = 8 kotak. Jumlah tumpukan = 30 ÷ 10 = 3 tumpuk (bukan 2).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Banyak kotak kayu yang diperlukan untuk memenuhi kardus ada 20 buah.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Dalam setiap tumpukan (lapis) ada 8 kotak kayu.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Kotak kayu dalam kardus dapat disusun menjadi 2 tumpuk.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Mengonstruksi, Mengurai, dan Proyeksi Tiga Arah',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab8_balok_kubus.png',
    promptText:
      'Sebuah balok transparan berukuran panjang 5 kubus satuan, lebar 3 kubus satuan, dan tinggi 3 kubus satuan diisi sebagian kubus satuan seperti gambar (terisi 9 kubus satuan). Tentukan Benar atau Salah setiap pernyataan!',
    explanation:
      'Volume balok penuh = 5 × 3 × 3 = 45 kubus satuan. Sudah terisi 9 kubus satuan (pernyataan 1 Benar). Sisa yang dibutuhkan = 45 − 9 = 36 kubus satuan (pernyataan "35 kubus" Salah). Satu lapis penuh = 5 × 3 = 15 kubus satuan (pernyataan 3 Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Volume penuh balok tersebut adalah 45 kubus satuan.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Dibutuhkan 35 kubus satuan tambahan untuk memenuhi balok.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Setiap lapisan mendatar memuat 15 kubus satuan.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 9: PANJANG BENDA MENGGUNAKAN SATUAN BAKU
  // ============================================================================
  {
    chapterOrder: 9,
    subchapter: 'Mengukur Panjang Benda dengan Tepat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab9_hp_penggaris.png',
    promptText: 'Berdasarkan pengukuran pada penggaris berikut, panjang telepon genggam tersebut adalah ....',
    explanation:
      'Pangkal telepon genggam berada di angka 1 dan ujungnya berada di angka 9. Jadi panjangnya = 9 − 1 = 8 cm.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '10 cm', isCorrect: false },
      { key: 'B', text: '9 cm', isCorrect: false },
      { key: 'C', text: '8 cm', isCorrect: true },
      { key: 'D', text: '7 cm', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'Mengukur Panjang Benda dengan Tepat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab9_cutter.png',
    promptText: 'Panjang cutter yang diukur menggunakan penggaris pada gambar adalah ....',
    explanation:
      'Pengukuran dimulai dari angka 2 dan berakhir di angka 18. Panjang cutter = 18 − 2 = 16 cm.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '14 cm', isCorrect: false },
      { key: 'B', text: '15 cm', isCorrect: false },
      { key: 'C', text: '16 cm', isCorrect: true },
      { key: 'D', text: '18 cm', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'Mengukur Panjang Benda dengan Tepat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab9_bolpoin.png',
    promptText: 'Panjang bolpoin pada gambar penggaris berikut adalah ....',
    explanation:
      'Pangkal bolpoin berada di angka 2 dan ujung pena berada di angka 17. Panjang bolpoin = 17 − 2 = 15 cm.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '14 cm', isCorrect: false },
      { key: 'B', text: '15 cm', isCorrect: true },
      { key: 'C', text: '16 cm', isCorrect: false },
      { key: 'D', text: '17 cm', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 10: HUBUNGAN ANTAR-SATUAN BAKU PANJANG
  // ============================================================================
  {
    chapterOrder: 10,
    subchapter: 'Tangga Satuan Panjang dan Aturan Konversi',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab10_tongkat_himpitan.png',
    promptText:
      'Tiga buah tongkat disambung dengan cara dihimpitkan sepanjang 120 mm pada setiap sambungan. Panjang tongkat pertama 237 cm, tongkat kedua 21,6 dm, dan panjang gabungan seluruhnya 4,6 m. Panjang tongkat ketiga adalah ....',
    explanation:
      'Ubah ke cm: tongkat pertama = 237 cm; tongkat kedua = 216 cm; gabungan = 460 cm; tiap himpitan = 12 cm (ada 2 sambungan → total himpitan = 24 cm). Panjang tongkat ketiga = 460 + 24 − 237 − 216 = 31 cm.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '19 cm', isCorrect: false },
      { key: 'B', text: '28 cm', isCorrect: false },
      { key: 'C', text: '31 cm', isCorrect: true },
      { key: 'D', text: '43 cm', isCorrect: false },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Tangga Satuan Panjang dan Aturan Konversi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab10_peta_taman.png',
    promptText: 'Berdasarkan peta taman, total jarak dari Taman ke Puskesmas adalah 1,7 km. Jika dinyatakan dalam meter, jarak tersebut adalah ....',
    explanation: 'Dari km ke m turun 3 tingkat (× 1.000): 1,7 × 1.000 = 1.700 meter.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '170 meter', isCorrect: false },
      { key: 'B', text: '1.070 meter', isCorrect: false },
      { key: 'C', text: '1.700 meter', isCorrect: true },
      { key: 'D', text: '17.000 meter', isCorrect: false },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Tangga Satuan Panjang dan Aturan Konversi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Hasil dari 2,5 m + 150 cm − 800 mm adalah ....',
    explanation: 'Ubah semua ke cm: 250 cm + 150 cm − 80 cm = 320 cm (atau 3,2 m).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '220 cm', isCorrect: false },
      { key: 'B', text: '320 cm', isCorrect: true },
      { key: 'C', text: '380 cm', isCorrect: false },
      { key: 'D', text: '420 cm', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 11: VOLUME BENDA MENGGUNAKAN SATUAN BAKU
  // ============================================================================
  {
    chapterOrder: 11,
    subchapter: 'Alat Ukur Volume dan Membaca Skala Cairan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Beni, Citra, Dodi, dan Evi memasukkan madu ke dalam empat botol kaca berukuran sama: Botol A = 325 ml, Botol B = 200 ml, Botol C = 450 ml, dan Botol D = 275 ml. Gambar yang tepat menunjukkan tinggi permukaan madu di setiap botol adalah ....',
    explanation:
      'Urutan dari paling sedikit ke paling banyak: Botol B (200 ml) < Botol D (275 ml) < Botol A (325 ml) < Botol C (450 ml). Gambar A menunjukkan C tertinggi, lalu A, D, dan B terendah.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pilihan A', imageUrl: '/assets/math_sembagi/bab11_madu_optA.png', isCorrect: true },
      { key: 'B', text: 'Pilihan B', imageUrl: '/assets/math_sembagi/bab11_madu_optB.png', isCorrect: false },
      { key: 'C', text: 'Pilihan C', imageUrl: '/assets/math_sembagi/bab11_madu_optC.png', isCorrect: false },
      { key: 'D', text: 'Pilihan D', imageUrl: '/assets/math_sembagi/bab11_madu_optD.png', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'Alat Ukur Volume dan Membaca Skala Cairan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab11_alat_ukur.png',
    promptText: 'Berdasarkan gambar, manakah yang termasuk alat ukur volume zat cair baku? (Jawaban benar lebih dari satu)',
    explanation:
      'Gelas ukur, labu erlenmeyer, pipet, dan buret merupakan alat ukur volume baku. Penggaris dan neraca bukan alat ukur volume cairan.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Gelas ukur', isCorrect: true },
      { key: 'B', text: 'Labu erlenmeyer', isCorrect: true },
      { key: 'C', text: 'Pipet', isCorrect: true },
      { key: 'D', text: 'Penggaris', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'Alat Ukur Volume dan Membaca Skala Cairan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab12_benda_volume.png',
    promptText:
      'Berdasarkan gambar benda sehari-hari (sendok 5 ml, cangkir kopi 180 ml, kaleng cola 330 ml, gayung 1 l, ember 8 l), urutan benda dari volume terkecil ke terbesar adalah ....',
    explanation:
      'Ubah ke ml: sendok (5 ml), cangkir kopi (180 ml), kaleng cola (330 ml), gayung (1.000 ml), ember (8.000 ml).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Sendok, cangkir kopi, kaleng cola, gayung, ember', isCorrect: true },
      { key: 'B', text: 'Cangkir kopi, sendok, kaleng cola, ember, gayung', isCorrect: false },
      { key: 'C', text: 'Ember, gayung, kaleng cola, cangkir kopi, sendok', isCorrect: false },
      { key: 'D', text: 'Sendok, kaleng cola, cangkir kopi, gayung, ember', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 12: HUBUNGAN ANTAR-SATUAN BAKU VOLUME
  // ============================================================================
  {
    chapterOrder: 12,
    subchapter: 'Tangga Satuan Volume dan Kesetaraan Penting',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Ibu membeli 3 botol air mineral yang berisi 1,5 liter dan 6 botol air mineral berukuran 330 ml. Air tersebut dituang ke dalam wadah dan tersisa 640 ml dalam botol. Tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      '3 × 1,5 liter = 4.500 ml. 6 × 330 ml = 1.980 ml = 1,98 liter. Total air = 4.500 + 1.980 = 6.480 ml. Air dituang = 6.480 − 640 = 5.840 ml.',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Banyak air yang dituang dalam wadah adalah 4.048 ml.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Banyak air yang dituang dalam wadah adalah 5.840 ml.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Banyak air mineral dari botol kecil ada 1,98 liter.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Tangga Satuan Volume dan Kesetaraan Penting',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Botol A diisi air merah 450 ml, Botol B air hijau 530 ml, Botol C air kuning 540 ml, dan Botol D air biru 470 ml pada empat botol berukuran sama. Gambar yang tepat menunjukkan tinggi permukaan air di setiap botol adalah ....',
    explanation:
      'Urutan tinggi air dari terendah ke tertinggi: A (450 ml) < D (470 ml) < B (530 ml) < C (540 ml). Susunan tersebut sesuai dengan gambar B.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pilihan A', imageUrl: '/assets/math_sembagi/bab12_warna_optA.png', isCorrect: false },
      { key: 'B', text: 'Pilihan B', imageUrl: '/assets/math_sembagi/bab12_warna_optB.png', isCorrect: true },
      { key: 'C', text: 'Pilihan C', imageUrl: '/assets/math_sembagi/bab12_warna_optC.png', isCorrect: false },
      { key: 'D', text: 'Pilihan D', imageUrl: '/assets/math_sembagi/bab12_warna_optD.png', isCorrect: false },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Tangga Satuan Volume dan Kesetaraan Penting',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab12_zahra_botol.png',
    promptText:
      'Zahra menuangkan 1 botol air mineral berisi 1,5 liter ke dalam gelas-gelas berkapasitas 250 ml hingga habis. Banyak gelas yang terisi penuh adalah ....',
    explanation: '1,5 liter = 1.500 ml. Banyak gelas = 1.500 ÷ 250 = 6 gelas.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4 gelas', isCorrect: false },
      { key: 'B', text: '5 gelas', isCorrect: false },
      { key: 'C', text: '6 gelas', isCorrect: true },
      { key: 'D', text: '8 gelas', isCorrect: false },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Tangga Satuan Volume dan Kesetaraan Penting',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab12_gelas_botol.png',
    promptText:
      'Sebuah botol berisi 1,2 liter air akan dituangkan ke gelas berukuran 250 ml sebanyak 4 gelas penuh. Sisa air di dalam botol adalah ....',
    explanation: '1,2 liter = 1.200 ml. Air dituang = 4 × 250 ml = 1.000 ml. Sisa = 1.200 − 1.000 = 200 ml.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '100 ml', isCorrect: false },
      { key: 'B', text: '150 ml', isCorrect: false },
      { key: 'C', text: '200 ml', isCorrect: true },
      { key: 'D', text: '250 ml', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 13: BERAT BENDA MENGGUNAKAN SATUAN BAKU
  // ============================================================================
  {
    chapterOrder: 13,
    subchapter: 'Macam-Macam Alat Ukur Berat dan Neraca',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab13_semangka.png',
    promptText:
      'Perhatikan timbangan duduk berikut. Semangka seimbang dengan anak timbangan 1 kg dan 500 g. Berat semangka tersebut adalah ....',
    explanation: '1 kg = 1.000 gram. Total = 1.000 g + 500 g = 1.500 gram (1,5 kg).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1.050 gram', isCorrect: false },
      { key: 'B', text: '1.250 gram', isCorrect: false },
      { key: 'C', text: '1.500 gram', isCorrect: true },
      { key: 'D', text: '2.000 gram', isCorrect: false },
    ],
  },
  {
    chapterOrder: 13,
    subchapter: 'Macam-Macam Alat Ukur Berat dan Neraca',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab13_alat_ukur_berat.png',
    promptText: 'Tentukan Benar atau Salah kesesuaian alat ukur berat dengan kegunaannya!',
    explanation:
      'Neraca dua lengan untuk benda ringan (emas/obat), timbangan badan untuk mengukur berat badan manusia, dan timbangan pasar/duduk untuk hasil panen atau beras (bukan perhiasan emas kecil).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Neraca dua lengan digunakan untuk menimbang emas atau obat.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Timbangan badan digunakan untuk mengukur berat badan manusia.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Timbangan duduk pasar cocok untuk menimbang 1 gram emas.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 13,
    subchapter: 'Macam-Macam Alat Ukur Berat dan Neraca',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab13_neraca_ruri.png',
    promptText:
      'Pada neraca Ruri, sisi kiri (buku + beban 250 g) lebih tinggi daripada sisi kanan (beban A = 200 g, beban B = 500 g, dan buah naga). Jika berat buku adalah 600 g, maka kesimpulan yang benar adalah ....',
    explanation:
      'Berat sisi kiri = 600 + 250 = 850 g. Berat sisi kanan tanpa buah naga = 200 + 500 = 700 g. Karena sisi kanan lebih rendah (lebih berat dari 850 g), maka berat buah naga lebih dari 850 − 700 = 150 g.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Berat buah naga kurang dari 100 g', isCorrect: false },
      { key: 'B', text: 'Berat buah naga tepat 150 g', isCorrect: false },
      { key: 'C', text: 'Berat buah naga lebih dari 150 g', isCorrect: true },
      { key: 'D', text: 'Kedua sisi timbangan sama berat', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 14: HUBUNGAN ANTAR-SATUAN BAKU BERAT
  // ============================================================================
  {
    chapterOrder: 14,
    subchapter: 'Tangga Satuan Berat dan Kesetaraan Satuan Besar',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab14_jamu_sari.png',
    promptText:
      'Sari membeli bahan jamu: kunyit segar 2 kg 500 g, asam jawa 1 kg 750 g, dan gula merah 750 g. Total berat seluruh bahan jamu Sari adalah ....',
    explanation:
      'Ubah ke gram: 2.500 g + 1.750 g + 750 g = 5.000 g = 5 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4 kg', isCorrect: false },
      { key: 'B', text: '4,5 kg', isCorrect: false },
      { key: 'C', text: '5 kg', isCorrect: true },
      { key: 'D', text: '5,5 kg', isCorrect: false },
    ],
  },
  {
    chapterOrder: 14,
    subchapter: 'Tangga Satuan Berat dan Kesetaraan Satuan Besar',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Hasil dari 2 ton + 3 kuintal + 50 kg dalam satuan kilogram adalah ....',
    explanation: '2 ton = 2.000 kg; 3 kuintal = 300 kg. Total = 2.000 + 300 + 50 = 2.350 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '2.035 kg', isCorrect: false },
      { key: 'B', text: '2.350 kg', isCorrect: true },
      { key: 'C', text: '2.530 kg', isCorrect: false },
      { key: 'D', text: '3.250 kg', isCorrect: false },
    ],
  },
  {
    chapterOrder: 14,
    subchapter: 'Tangga Satuan Berat dan Kesetaraan Satuan Besar',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 4 kg − 15 ons − 800 g adalah ....',
    explanation: 'Ubah ke gram: 4 kg = 4.000 g; 15 ons (hg) = 1.500 g. Maka 4.000 − 1.500 − 800 = 1.700 g.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1.500 g', isCorrect: false },
      { key: 'B', text: '1.700 g', isCorrect: true },
      { key: 'C', text: '1.800 g', isCorrect: false },
      { key: 'D', text: '2.700 g', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 15: WAKTU
  // ============================================================================
  {
    chapterOrder: 15,
    subchapter: 'Membaca Jam Analog dan Jam Digital',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab15_jam_digital_soal1.png',
    promptText: 'Pada jam digital berikut, angka yang menunjukkan menit adalah ....',
    explanation: 'Pada format JJ:MM, jam digital menampilkan 10:58. Angka 10 adalah jam dan angka 58 adalah menit.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '10', isCorrect: false },
      { key: 'B', text: '11', isCorrect: false },
      { key: 'C', text: '58', isCorrect: true },
      { key: 'D', text: '02', isCorrect: false },
    ],
  },
  {
    chapterOrder: 15,
    subchapter: 'Membaca Jam Analog dan Jam Digital',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Pukul 09.15 malam apabila ditulis dalam format waktu 24 jam menjadi ....',
    explanation: 'Untuk waktu siang/malam, tambahkan 12 jam: 09.15 + 12.00 = 21.15.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '19.15', isCorrect: false },
      { key: 'B', text: '20.15', isCorrect: false },
      { key: 'C', text: '21.15', isCorrect: true },
      { key: 'D', text: '22.15', isCorrect: false },
    ],
  },
  {
    chapterOrder: 15,
    subchapter: 'Membaca Jam Analog dan Jam Digital',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab15_alat_waktu.png',
    promptText: 'Alat ukur waktu yang paling tepat digunakan guru olahraga untuk mencatat waktu lari 100 meter hingga ketelitian detik adalah ....',
    explanation: 'Stopwatch dirancang khusus untuk mengukur selang waktu singkat secara presisi.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Kalender', isCorrect: false },
      { key: 'B', text: 'Jam dinding', isCorrect: false },
      { key: 'C', text: 'Stopwatch', isCorrect: true },
      { key: 'D', text: 'Penggaris', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 16: HUBUNGAN ANTAR-SATUAN WAKTU
  // ============================================================================
  {
    chapterOrder: 16,
    subchapter: 'Konversi Satuan Waktu dan Menghitung Durasi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab16_jam_bulusi.png',
    promptText: 'Perhatikan gambar jam dinding berikut. Lama waktu Bu Lusi memasak makanan tersebut adalah ....',
    explanation: 'Mulai memasak pukul 08.15 dan selesai pukul 10.25. Durasi = 10.25 − 08.15 = 2 jam 10 menit.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '2 jam 10 menit', isCorrect: true },
      { key: 'B', text: '2 jam 15 menit', isCorrect: false },
      { key: 'C', text: '2 jam 20 menit', isCorrect: false },
      { key: 'D', text: '3 jam 10 menit', isCorrect: false },
    ],
  },
  {
    chapterOrder: 16,
    subchapter: 'Konversi Satuan Waktu dan Menghitung Durasi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: '2 jam 35 menit sama dengan ....',
    explanation: '2 jam = 2 × 60 = 120 menit. Total = 120 + 35 = 155 menit.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '135 menit', isCorrect: false },
      { key: 'B', text: '145 menit', isCorrect: false },
      { key: 'C', text: '155 menit', isCorrect: true },
      { key: 'D', text: '235 menit', isCorrect: false },
    ],
  },
  {
    chapterOrder: 16,
    subchapter: 'Konversi Satuan Waktu dan Menghitung Durasi',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 3 windu + 2 lustrum adalah ....',
    explanation: '1 windu = 8 tahun → 3 windu = 24 tahun. 1 lustrum = 5 tahun → 2 lustrum = 10 tahun. Total = 24 + 10 = 34 tahun.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '29 tahun', isCorrect: false },
      { key: 'B', text: '34 tahun', isCorrect: true },
      { key: 'C', text: '40 tahun', isCorrect: false },
      { key: 'D', text: '44 tahun', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 17: LAJU PERUBAHAN (KECEPATAN)
  // ============================================================================
  {
    chapterOrder: 17,
    subchapter: 'Rumus Segitiga JKW dan Satuan Kecepatan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab17_segitiga_jkw.png',
    promptText: 'Sebuah mobil menempuh jarak 120 km dalam waktu 2 jam. Kecepatan rata-rata mobil tersebut adalah ....',
    explanation: 'Gunakan rumus K = J ÷ W = 120 ÷ 2 = 60 km/jam.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '40 km/jam', isCorrect: false },
      { key: 'B', text: '50 km/jam', isCorrect: false },
      { key: 'C', text: '60 km/jam', isCorrect: true },
      { key: 'D', text: '80 km/jam', isCorrect: false },
    ],
  },
  {
    chapterOrder: 17,
    subchapter: 'Rumus Segitiga JKW dan Satuan Kecepatan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab17_peta_alfa_farid.png',
    promptText:
      'Jarak rumah Alfa ke sekolah 1,5 km dan jarak sekolah ke rumah Farid 0,5 km. Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
    explanation:
      'Total jarak rumah Alfa ke Farid = 1,5 + 0,5 = 2 km = 2.000 m. Jika Alfa berjalan dengan kecepatan 100 m/menit, waktu ke sekolah = 1.500 ÷ 100 = 15 menit (bukan 10 menit).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Jarak rumah Alfa ke rumah Farid melalui sekolah adalah 2 km.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Jarak rumah Alfa ke sekolah sama dengan 1.500 meter.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Dengan kecepatan 100 m/menit, Alfa tiba di sekolah dalam 10 menit.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 17,
    subchapter: 'Rumus Segitiga JKW dan Satuan Kecepatan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Ayah berangkat pukul 07.15 menuju kota berjarak 90 km dengan kecepatan rata-rata 60 km/jam. Ayah akan tiba di tujuan pada pukul ....',
    explanation:
      'Waktu tempuh W = J ÷ K = 90 ÷ 60 = 1,5 jam = 1 jam 30 menit. Waktu tiba = 07.15 + 01.30 = 08.45.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '08.15', isCorrect: false },
      { key: 'B', text: '08.30', isCorrect: false },
      { key: 'C', text: '08.45', isCorrect: true },
      { key: 'D', text: '09.00', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 18: KELILING & LUAS (SEGITIGA, SEGIEMPAT, SEGI BANYAK, LINGKARAN)
  // ============================================================================
  {
    chapterOrder: 18,
    subchapter: 'Rumus Layang-Layang, Trapesium, Lingkaran, dan Bangun Gabungan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Pak Okta memiliki kebun berbentuk trapesium sama kaki dengan panjang sisi sejajar 20 m dan 32 m. Tinggi kebun 8 m, sedangkan panjang sisi miringnya 2 m lebih panjang dari tingginya. Jika biaya pagar kawat Rp35.000,00 per meter, biaya minimum untuk memagari seluruh kebun adalah ....',
    explanation:
      'Panjang sisi miring = 8 + 2 = 10 m (ada 2 sisi miring). Keliling = 20 + 32 + 10 + 10 = 72 m. Total biaya = 72 × Rp35.000 = Rp2.520.000,00.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Rp2.520.000,00', isCorrect: true },
      { key: 'B', text: 'Rp2.800.000,00', isCorrect: false },
      { key: 'C', text: 'Rp3.080.000,00', isCorrect: false },
      { key: 'D', text: 'Rp3.220.000,00', isCorrect: false },
    ],
  },
  {
    chapterOrder: 18,
    subchapter: 'Rumus Keliling dan Luas Segitiga, Persegi, Persegi Panjang, Jajargenjang & Belah Ketupat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab18_pak_doni.png',
    promptText: 'Keliling bangun datar milik Pak Doni pada gambar berikut adalah ....',
    explanation:
      'Jumlahkan seluruh sisi terluar (dua sisi tegak sama panjang = 5 cm, dua sisi miring sama panjang = 12 cm): K = 25 + 5 + 12 + 14 + 12 + 5 = 73 cm.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '61 cm', isCorrect: false },
      { key: 'B', text: '68 cm', isCorrect: false },
      { key: 'C', text: '73 cm', isCorrect: true },
      { key: 'D', text: '78 cm', isCorrect: false },
    ],
  },
  {
    chapterOrder: 18,
    subchapter: 'Rumus Layang-Layang, Trapesium, Lingkaran, dan Bangun Gabungan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab18_setengah_lingkaran.png',
    promptText:
      'Luas bangun gabungan persegi panjang dan setengah lingkaran berikut (gunakan π = 22/7) adalah ....',
    explanation:
      'Luas persegi panjang = 20 × 14 = 280 cm². Diameter setengah lingkaran = 14 cm, maka r = 7 cm. Luas setengah lingkaran = 1/2 × 22/7 × 7 × 7 = 77 cm². Total luas = 280 + 77 = 357 cm².',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '318 cm²', isCorrect: false },
      { key: 'B', text: '357 cm²', isCorrect: true },
      { key: 'C', text: '434 cm²', isCorrect: false },
      { key: 'D', text: '454 cm²', isCorrect: false },
    ],
  },
  {
    chapterOrder: 18,
    subchapter: 'Rumus Layang-Layang, Trapesium, Lingkaran, dan Bangun Gabungan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab18_segi_banyak_grid.png',
    promptText:
      'Bangun segi banyak pada petak berikut disusun dari segitiga-segitiga kongruen dengan luas segitiga diarsir 18 cm². Tentukan Benar atau Salah setiap pernyataan!',
    explanation:
      'Jika dihitung berdasarkan garis petak, bangun terdiri dari 10 segitiga kongruen (1 diarsir + 9 tidak diarsir). Pernyataan "8 buah" Salah. Luas tidak diarsir = 9 × 18 = 162 cm² (Benar). Luas keseluruhan = 10 × 18 = 180 cm² (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Segi banyak terdiri atas 8 buah segitiga yang kongruen.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Luas daerah yang tidak diarsir adalah 162 cm².', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Luas keseluruhan segi banyak adalah 180 cm².', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 18,
    subchapter: 'Rumus Keliling dan Luas Segitiga, Persegi, Persegi Panjang, Jajargenjang & Belah Ketupat',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab18_lukisan_rahma.png',
    promptText:
      'Rahma menyediakan ruang dinding seluas 5.500 cm² untuk memajang lukisan. Pasangan lukisan manakah yang dapat dipajang Rahma? (Jawaban benar lebih dari satu)',
    explanation:
      'Luas A = 10 × 100 = 1.000 cm²; B = 100 × 90 = 9.000 cm²; C = 50 × 90 = 4.500 cm²; D = 30 × 30 = 900 cm². Jadi A + C = 5.500 cm² (muat), C + D = 5.400 cm² (muat), sedangkan A + B = 10.000 cm² (tidak muat).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Lukisan A dan C', isCorrect: true },
      { key: 'B', text: 'Lukisan A dan B', isCorrect: false },
      { key: 'C', text: 'Lukisan C dan D', isCorrect: true },
    ],
  },
  {
    chapterOrder: 18,
    subchapter: 'Rumus Layang-Layang, Trapesium, Lingkaran, dan Bangun Gabungan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Keliling dan luas sebuah lingkaran dengan jari-jari 14 cm (π = 22/7) berturut-turut adalah ....',
    explanation:
      'Keliling K = 2 × 22/7 × 14 = 88 cm. Luas L = 22/7 × 14 × 14 = 616 cm².',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '44 cm dan 616 cm²', isCorrect: false },
      { key: 'B', text: '88 cm dan 308 cm²', isCorrect: false },
      { key: 'C', text: '88 cm dan 616 cm²', isCorrect: true },
      { key: 'D', text: '176 cm dan 616 cm²', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 19: VOLUME BANGUN RUANG
  // ============================================================================
  {
    chapterOrder: 19,
    subchapter: 'Volume Kubus dan Balok',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab19_rubik_joko.png',
    promptText:
      'Kardus besar milik Joko berukuran 48 cm × 30 cm × 37 cm akan diisi penuh kardus rubik kecil berbentuk kubus bervolume 216 cm³. Banyak kardus rubik maksimal yang dapat dikemas adalah ....',
    explanation:
      'Rusuk rubik = ∛216 = 6 cm. Panjang muat 48 ÷ 6 = 8 kotak; lebar muat 30 ÷ 6 = 5 kotak; tinggi muat 37 ÷ 6 = 6 kotak (sisa 1 cm). Total = 8 × 5 × 6 = 240 kotak rubik.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '200 kotak', isCorrect: false },
      { key: 'B', text: '220 kotak', isCorrect: false },
      { key: 'C', text: '240 kotak', isCorrect: true },
      { key: 'D', text: '246 kotak', isCorrect: false },
    ],
  },
  {
    chapterOrder: 19,
    subchapter: 'Volume Kubus dan Balok',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab19_wadah_budi.png',
    promptText:
      'Wadah balok milik Budi berukuran 12 dm × 4 dm × 8 dm telah berisi air sebanyak 150 liter. Agar wadah terisi penuh, banyak air yang harus ditambahkan adalah ....',
    explanation:
      'Volume penuh = 12 × 4 × 8 = 384 dm³ = 384 liter. Air tambahan = 384 − 150 = 234 liter.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '214 liter', isCorrect: false },
      { key: 'B', text: '224 liter', isCorrect: false },
      { key: 'C', text: '234 liter', isCorrect: true },
      { key: 'D', text: '244 liter', isCorrect: false },
    ],
  },
  {
    chapterOrder: 19,
    subchapter: 'Volume Bangun Ruang Gabungan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab19_gabungan.png',
    promptText:
      'Sebuah bangun gabungan terdiri dari dua kubus berhimpitan dengan panjang rusuk masing-masing 12 cm dan 6 cm. Volume gabungan bangun tersebut adalah ....',
    explanation:
      'Volume kubus besar = 12 × 12 × 12 = 1.728 cm³. Volume kubus kecil = 6 × 6 × 6 = 216 cm³. Total volume = 1.728 + 216 = 1.944 cm³.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1.844 cm³', isCorrect: false },
      { key: 'B', text: '1.944 cm³', isCorrect: true },
      { key: 'C', text: '2.044 cm³', isCorrect: false },
      { key: 'D', text: '2.160 cm³', isCorrect: false },
    ],
  },
  {
    chapterOrder: 19,
    subchapter: 'Volume Kubus dan Balok',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Pak Romlan memerah susu lalu mengemasnya menjadi 55 bungkus plastik berukuran 125 ml dan sisanya 8.750 ml dikemas dalam botol berukuran 250 ml. Tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      'Susu kemasan plastik = 55 × 125 = 6.875 ml. Banyak botol 250 ml = 8.750 ÷ 250 = 35 botol. Total susu = 6.875 + 8.750 = 15.625 ml (bukan 15.525 ml).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Total susu yang diperoleh Pak Romlan adalah 15.525 ml.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Banyak susu dalam kemasan plastik 125 ml adalah 6.875 ml.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Banyak botol ukuran 250 ml yang dibutuhkan adalah 35 buah.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 20: BESAR SUDUT
  // ============================================================================
  {
    chapterOrder: 20,
    subchapter: 'Jenis Sudut dan Sudut Bertolak Belakang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab20_gunting.png',
    promptText: 'Sebuah gunting dibuka sehingga membentuk sudut 35° seperti pada gambar. Besar sudut yang ditandai tanda tanya (?) adalah ....',
    explanation: 'Sudut yang saling bertolak belakang memiliki besar yang sama, yaitu 35°.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '35°', isCorrect: true },
      { key: 'B', text: '55°', isCorrect: false },
      { key: 'C', text: '70°', isCorrect: false },
      { key: 'D', text: '145°', isCorrect: false },
    ],
  },
  {
    chapterOrder: 20,
    subchapter: 'Jenis Sudut dan Sudut Bertolak Belakang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab20_stapler.png',
    promptText: 'Perhatikan sudut pada stapler terbuka berikut. Besar sudut pelurus (?) dari sudut 15° adalah ....',
    explanation: 'Sudut lurus berjumlah 180°. Maka sudut pelurus = 180° − 15° = 165°.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '75°', isCorrect: false },
      { key: 'B', text: '150°', isCorrect: false },
      { key: 'C', text: '165°', isCorrect: true },
      { key: 'D', text: '175°', isCorrect: false },
    ],
  },
  {
    chapterOrder: 20,
    subchapter: 'Menentukan Sudut pada Segitiga dan Segi Empat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab20_jajargenjang_115.png',
    promptText: 'Pada jajargenjang ABCD dengan besar sudut B = 115°, besar sudut A dan sudut D berturut-turut adalah ....',
    explanation:
      'Dua sudut berdekatan pada jajargenjang berjumlah 180°, maka ∠A = 180° − 115° = 65°. Sudut berhadapan sama besar, maka ∠D = ∠B = 115°.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '65° dan 115°', isCorrect: true },
      { key: 'B', text: '115° dan 65°', isCorrect: false },
      { key: 'C', text: '55° dan 125°', isCorrect: false },
      { key: 'D', text: '65° dan 65°', isCorrect: false },
    ],
  },
  {
    chapterOrder: 20,
    subchapter: 'Menentukan Sudut pada Segitiga dan Segi Empat',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab20_trapesium_rian.png',
    promptText:
      'Perhatikan gambar trapesium sama kaki ABCD milik Rian berikut. Tinggi dari D tegak lurus alas AB dan membentuk sudut 25° di titik D. Tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      'Dalam segitiga siku-siku kecil: ∠A = 180° − 90° − 25° = 65° (Benar). Karena sama kaki: ∠B = ∠A = 65° (pernyataan "115°" Salah). Sudut sepihak ∠D = 180° − 65° = 115° (Benar), sehingga ∠C = ∠D = 115° (pernyataan "65°" Salah).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Besar sudut A adalah 65°.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Besar sudut B adalah 115°.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Besar sudut C adalah 65°.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Besar sudut D adalah 115°.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 20,
    subchapter: 'Menentukan Sudut pada Segitiga dan Segi Empat',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab20_layang_abcd.png',
    promptText:
      'Pada layang-layang ABCD, diagonal BD membagi sudut puncak D sehingga setengahnya 24° (total ∠D = 48°) dan setengah sudut B sebesar 26° (total ∠B = 52°). Besar sudut A adalah ....',
    explanation:
      'Jumlah keempat sudut segi empat = 360°. Pada layang-layang ∠A = ∠C. Maka ∠A = (360° − 48° − 52°) ÷ 2 = 260° ÷ 2 = 130°.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '110°', isCorrect: false },
      { key: 'B', text: '120°', isCorrect: false },
      { key: 'C', text: '130°', isCorrect: true },
      { key: 'D', text: '140°', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB II — MATERI 21: PENAKSIRAN UKURAN
  // ============================================================================
  {
    chapterOrder: 21,
    subchapter: 'Aturan Pembulatan dan Penaksiran Ukuran Benda',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab21_timbangan_siti.png',
    promptText:
      'Siti menimbang satu keranjang tomat. Jarum timbangan menunjuk sedikit melewati tanda setengah antara angka 2 kg dan 3 kg. Taksiran berat tomat ke kilogram terdekat adalah ....',
    explanation: 'Karena posisi jarum lebih dari 2,5 kg, maka dibulatkan ke atas menjadi 3 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1 kg', isCorrect: false },
      { key: 'B', text: '2 kg', isCorrect: false },
      { key: 'C', text: '3 kg', isCorrect: true },
      { key: 'D', text: '4 kg', isCorrect: false },
    ],
  },
  {
    chapterOrder: 21,
    subchapter: 'Aturan Pembulatan dan Penaksiran Ukuran Benda',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: 'Tentukan Benar atau Salah hasil pembulatan ke puluhan sentimeter terdekat berikut!',
    explanation:
      '43 cm → 40 cm (Benar). 78 cm → 80 cm (Benar). 125 cm → angka satuan 5 dibulatkan ke atas menjadi 130 cm, bukan 120 cm (Salah).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: '43 cm dibulatkan menjadi 40 cm.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: '78 cm dibulatkan menjadi 80 cm.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: '125 cm dibulatkan menjadi 120 cm.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 21,
    subchapter: 'Aturan Pembulatan dan Penaksiran Ukuran Benda',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Ibu membeli 2,8 kg apel, 1,2 kg jeruk, dan 0,9 kg anggur. Taksiran terbaik berat seluruh belanjaan Ibu ke kilogram terdekat adalah ....',
    explanation: '2,8 ≈ 3 kg; 1,2 ≈ 1 kg; 0,9 ≈ 1 kg. Total taksiran = 3 + 1 + 1 = 5 kg.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4 kg', isCorrect: false },
      { key: 'B', text: '5 kg', isCorrect: true },
      { key: 'C', text: '6 kg', isCorrect: false },
      { key: 'D', text: '7 kg', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB III — MATERI 22: PENYAJIAN DATA
  // ============================================================================
  {
    chapterOrder: 22,
    subchapter: 'Piktogram, Tabel Frekuensi, dan Diagram Batang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Pak Toni memanen 325 buah apel. Jika 1 gambar apel utuh mewakili 50 buah dan setengah gambar apel mewakili 25 buah, diagram gambar buatan Pak Toni yang benar adalah ....',
    explanation:
      '325 = (6 × 50) + 25 = 6 apel utuh + 1 setengah apel. Gambar yang sesuai adalah pilihan C.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pilihan A', imageUrl: '/assets/math_sembagi/bab22_apel_optA.png', isCorrect: false },
      { key: 'B', text: 'Pilihan B', imageUrl: '/assets/math_sembagi/bab22_apel_optB.png', isCorrect: false },
      { key: 'C', text: 'Pilihan C', imageUrl: '/assets/math_sembagi/bab22_apel_optC.png', isCorrect: true },
      { key: 'D', text: 'Pilihan D', imageUrl: '/assets/math_sembagi/bab22_apel_optD.png', isCorrect: false },
    ],
  },
  {
    chapterOrder: 22,
    subchapter: 'Penyajian Data dalam Bentuk Diagram Garis',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    supportingTable: {
      headers: ['Bulan', 'Januari', 'Februari', 'Maret', 'April', 'Mei'],
      rows: [
        ['Laki-laki', '12', '15', '18', '16', '20'],
        ['Perempuan', '10', '14', '16', '19', '22'],
      ],
    },
    promptText:
      'Diagram garis yang tepat untuk menyajikan data peserta kegiatan ekstrakurikuler SD Semangat pada tabel tersebut adalah ....',
    explanation:
      'Periksa setiap titik: garis biru (Laki-laki) 12 → 15 → 18 → turun ke 16 → naik ke 20. Garis oranye (Perempuan) naik terus 10 → 14 → 16 → 19 → 22 (melampaui laki-laki di bulan April & Mei). Gambar D tepat.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pilihan A', imageUrl: '/assets/math_sembagi/bab22_ekstra_optA.png', isCorrect: false },
      { key: 'B', text: 'Pilihan B', imageUrl: '/assets/math_sembagi/bab22_ekstra_optB.png', isCorrect: false },
      { key: 'C', text: 'Pilihan C', imageUrl: '/assets/math_sembagi/bab22_ekstra_optC.png', isCorrect: false },
      { key: 'D', text: 'Pilihan D', imageUrl: '/assets/math_sembagi/bab22_ekstra_optD.png', isCorrect: true },
    ],
  },
  {
    chapterOrder: 22,
    subchapter: 'Penyajian Data dalam Bentuk Diagram Garis',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab22_diagram_garis_perpus.png',
    promptText:
      'Berdasarkan diagram garis jumlah pengunjung perpustakaan tersebut, kenaikan jumlah pengunjung tertinggi terjadi pada perpindahan hari ....',
    explanation:
      'Senin→Selasa: +10 (20 ke 30). Selasa→Rabu: −5 (30 ke 25). Rabu→Kamis: +15 (25 ke 40). Kamis→Jumat: −5 (40 ke 35). Kenaikan tertinggi terjadi dari Rabu ke Kamis.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Senin ke Selasa', isCorrect: false },
      { key: 'B', text: 'Selasa ke Rabu', isCorrect: false },
      { key: 'C', text: 'Rabu ke Kamis', isCorrect: true },
      { key: 'D', text: 'Kamis ke Jumat', isCorrect: false },
    ],
  },
  {
    chapterOrder: 22,
    subchapter: 'Penyajian Data dalam Bentuk Diagram Garis',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab22_garis_perubahan.png',
    promptText: 'Tentukan Benar atau Salah fungsi bagian-bagian diagram garis berikut!',
    explanation:
      'Sumbu X (mendatar) menunjukkan waktu atau kategori, sumbu Y (tegak) menunjukkan jumlah/nilai data, dan garis mendatar lurus berarti data tetap (bukan naik).',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Sumbu X (mendatar) menunjukkan waktu atau kategori.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Sumbu Y (tegak) menunjukkan jumlah atau nilai data.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Garis yang lurus mendatar menandakan data sedang naik.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },

  // ============================================================================
  // BAB III — MATERI 23: PENGAMBILAN INFORMASI & PENGGUNAAN DATA
  // ============================================================================
  {
    chapterOrder: 23,
    subchapter: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    supportingTable: {
      headers: ['Ekstrakurikuler', 'Laki-laki', 'Perempuan'],
      rows: [
        ['Renang', '6', '9'],
        ['Lukis', '7', '14'],
        ['Musik', '9', '9'],
        ['Badminton', '18', '6'],
      ],
    },
    promptText:
      'Dengan keterangan 1 gambar orang mewakili 3 siswa, penyajian piktogram yang tepat sesuai tabel tersebut adalah ....',
    explanation:
      'Total siswa: Renang = 15 (5 gambar), Lukis = 21 (7 gambar), Musik = 18 (6 gambar), Badminton = 24 (8 gambar). Piktogram yang tepat adalah pilihan C.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pilihan A', imageUrl: '/assets/math_sembagi/bab23_ekstra_optA.png', isCorrect: false },
      { key: 'B', text: 'Pilihan B', imageUrl: '/assets/math_sembagi/bab23_ekstra_optB.png', isCorrect: false },
      { key: 'C', text: 'Pilihan C', imageUrl: '/assets/math_sembagi/bab23_ekstra_optC.png', isCorrect: true },
      { key: 'D', text: 'Pilihan D', imageUrl: '/assets/math_sembagi/bab23_ekstra_optD.png', isCorrect: false },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab23_toko_cerdas.png',
    promptText:
      'Perhatikan piktogram penjualan buku Toko Cerdas (1 buku besar = 30 buku, 1 buku kecil = 10 buku). Tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      'Minggu I = 5×30 + 2×10 = 170 buku. Minggu II = 7×30 = 210 buku. Minggu III = 6×30 + 2×10 = 200 buku. Minggu IV = 6×30 + 1×10 = 190 buku. Jadi selisih penjualan Minggu I dan II = 210 − 170 = 40 buku; penjualan tertinggi pada Minggu II; total Minggu III dan IV = 200 + 190 = 390 buku.',
    isPracticeQuestion: true,
    categoryItems: [
      { itemText: 'Jumlah buku yang terjual pada Minggu I adalah 180 buku.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Penjualan buku paling banyak terjadi pada Minggu II.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Total penjualan buku pada Minggu III dan Minggu IV adalah 390 buku.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    supportingTable: {
      headers: ['Kelas', 'Laki-laki', 'Perempuan'],
      rows: [
        ['I', '16', '16'],
        ['II', '17', '13'],
        ['III', '18', '16'],
        ['IV', '12', '20'],
        ['V', '14', '18'],
        ['VI', '19', '11'],
      ],
    },
    promptText: 'Berdasarkan tabel jumlah siswa per kelas tersebut, kelas dengan jumlah siswa terbanyak adalah kelas ....',
    explanation:
      'Jumlah per kelas: I = 32, II = 30, III = 34, IV = 32, V = 32, VI = 30. Jumlah terbanyak adalah kelas III sebanyak 34 siswa.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'II', isCorrect: false },
      { key: 'B', text: 'III', isCorrect: true },
      { key: 'C', text: 'IV', isCorrect: false },
      { key: 'D', text: 'V', isCorrect: false },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab23_nilai_sd_sembada.png',
    promptText: 'Berdasarkan diagram batang nilai ulangan Bahasa Indonesia kelas VI tersebut, jumlah seluruh siswa adalah ....',
    explanation:
      'Jumlah siswa: 8 (nilai 60) + 6 (70) + 10 (75) + 4 (80) + 2 (85) + 1 (90) + 3 (95) + 1 (100) = 35 siswa.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '30 siswa', isCorrect: false },
      { key: 'B', text: '32 siswa', isCorrect: false },
      { key: 'C', text: '35 siswa', isCorrect: true },
      { key: 'D', text: '40 siswa', isCorrect: false },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/math_sembagi/bab23_profesi_ortu.png',
    promptText:
      'Berdasarkan diagram batang profesi orang tua siswa, selisih banyak orang tua yang bekerja sebagai Petani dan Wiraswasta adalah ....',
    explanation: 'Petani = 12 orang dan Wiraswasta = 2 orang. Selisih = 12 − 2 = 10 orang.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '10 orang', isCorrect: true },
      { key: 'B', text: '8 orang', isCorrect: false },
      { key: 'C', text: '6 orang', isCorrect: false },
      { key: 'D', text: '4 orang', isCorrect: false },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Menyimpulkan dan Menggunakan Data untuk Pengambilan Keputusan',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab23_screen_time_siska.png',
    promptText:
      'Batas aman waktu layar (screen time) untuk anak adalah maksimal 2 jam per hari. Berdasarkan diagram Siska pada hari sekolah, tindakan yang tepat agar ia memenuhi batas aman adalah .... (Jawaban benar lebih dari satu)',
    explanation:
      'Total hari sekolah = TV (1) + Komputer (0,5) + Laptop (1) + Game (2,5) + HP (2) = 7 jam. Agar ≤ 2 jam, ia harus mengurangi minimal 5 jam (mengurangi 5 jam menjadi 2 jam, mengurangi 6 jam menjadi 1 jam).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Mengurangi waktu layar sebesar 6 jam per hari.', isCorrect: true },
      { key: 'B', text: 'Mengurangi waktu layar sebesar 5 jam per hari.', isCorrect: true },
      { key: 'C', text: 'Tidak perlu mengurangi waktu layar sama sekali.', isCorrect: false },
    ],
  },
  {
    chapterOrder: 23,
    subchapter: 'Menyimpulkan dan Menggunakan Data untuk Pengambilan Keputusan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/math_sembagi/bab23_garis_kacang_hijau.png',
    promptText:
      'Perhatikan diagram garis pertumbuhan tinggi tanaman kacang hijau berikut. Pilihlah pernyataan yang benar! (Jawaban benar lebih dari satu)',
    explanation:
      'Tinggi minggu ke-2 = 8 cm (Benar). Pertambahan minggu ke-3 (12 cm) ke minggu ke-4 (15 cm) = 3 cm (Benar). Tinggi minggu ke-5 = 19 cm, bukan 15 cm (Salah).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Tinggi tanaman pada minggu kedua adalah 8 cm.', isCorrect: true },
      { key: 'B', text: 'Pertambahan tinggi tanaman dari minggu ketiga ke minggu keempat adalah 3 cm.', isCorrect: true },
      { key: 'C', text: 'Tinggi tanaman pada minggu kelima adalah 15 cm.', isCorrect: false },
    ],
  },
];
