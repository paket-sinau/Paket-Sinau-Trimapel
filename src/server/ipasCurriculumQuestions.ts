export interface IpasSeedQuestionDef {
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
  options?: Array<{ key: string; text: string; isCorrect: boolean }>;
  categoryItems?: Array<{
    itemText: string;
    correctCategory: string;
    availableCategories: string[];
  }>;
}

export const IPAS_SEMBAGI_PRACTICE_QUESTIONS: IpasSeedQuestionDef[] = [
  // ============================================================================
  // BAB I: BENTUK DAN FUNGSI PANCAINDERA
  // ============================================================================
  {
    chapterOrder: 1,
    subchapter: 'Indera Pendengaran (Telinga)',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab1_soal_telinga.png',
    promptText:
      'Salah satu bagian telinga berfungsi menerima gelombang suara. Ketika gelombang suara mencapai bagian ini, ia akan bergetar. Getaran ini akan menggerakkan tulang pendengaran. Bagian yang dimaksud ditunjukkan nomor ....',
    explanation:
      'Bagian indera pendengaran yang bergetar saat gelombang suara masuk dari liang telinga adalah gendang telinga (membran timpani), yang ditunjukkan oleh nomor (1).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(1)', isCorrect: true },
      { key: 'B', text: '(2)', isCorrect: false },
      { key: 'C', text: '(3)', isCorrect: false },
      { key: 'D', text: '(4)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Indera Penglihatan (Mata)',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab1_soal_mata_fahila.png',
    promptText:
      'Fahila membuat kartu bagian-bagian mata dan fungsinya seperti pada gambar, lalu meminta Kayla memberi tanggapan. Tentukan tanggapan Kayla yang benar terhadap kartu Fahila tersebut! (Jawaban benar lebih dari satu)',
    explanation:
      'Pada gambar, T adalah retina yang berfungsi menangkap bayangan benda yang dilihat, U adalah saraf optik yang meneruskan rangsang/impuls saraf ke otak, dan V adalah lensa yang berfungsi memfokuskan cahaya agar jatuh tepat di retina (bukan mengatur banyak sedikitnya cahaya yang merupakan fungsi iris/pupil).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Fungsi T seharusnya menangkap bayangan benda yang dilihat', isCorrect: true },
      { key: 'B', text: 'Fungsi U seharusnya meneruskan rangsang ke otak', isCorrect: true },
      { key: 'C', text: 'Fungsi V seharusnya mengatur banyak sedikit cahaya masuk ke mata', isCorrect: false },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Gangguan Indera Penglihatan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Pasangkan masing-masing gangguan mata berikut dengan penyebab atau ciri utamanya!',
    explanation:
      'Miopi terjadi karena bayangan jatuh di depan retina sehingga buram saat melihat jauh; Hipermetropi terjadi karena bayangan jatuh di belakang retina sehingga buram saat melihat dekat; Katarak disebabkan lensa mata menjadi keruh.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Tidak jelas melihat benda jauh karena cahaya jatuh di depan retina (Miopi)',
        correctCategory: 'Rabun Jauh',
        availableCategories: ['Rabun Jauh', 'Rabun Dekat', 'Katarak'],
      },
      {
        itemText: 'Tidak jelas melihat benda dekat karena cahaya jatuh di belakang retina (Hipermetropi)',
        correctCategory: 'Rabun Dekat',
        availableCategories: ['Rabun Jauh', 'Rabun Dekat', 'Katarak'],
      },
      {
        itemText: 'Lensa mata menjadi keruh sehingga pandangan menjadi buram',
        correctCategory: 'Katarak',
        availableCategories: ['Rabun Jauh', 'Rabun Dekat', 'Katarak'],
      },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Fungsi Hidung, Lidah, dan Kulit',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Kelompokkan bagian panca indera berikut sesuai alat inderanya!',
    explanation:
      'Reseptor olfaktori berada di rongga hidung untuk mendeteksi bau, papila lidah mengandung sel pengecap rasa (manis, asam, asin, pahit, umami), sedangkan epidermis dan dermis merupakan lapisan pelindung pada kulit.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Reseptor olfaktori dan saraf olfaktori',
        correctCategory: 'Hidung',
        availableCategories: ['Hidung', 'Lidah', 'Kulit'],
      },
      {
        itemText: 'Papila pengecap lima rasa dasar',
        correctCategory: 'Lidah',
        availableCategories: ['Hidung', 'Lidah', 'Kulit'],
      },
      {
        itemText: 'Lapisan epidermis, dermis, dan reseptor sentuhan',
        correctCategory: 'Kulit',
        availableCategories: ['Hidung', 'Lidah', 'Kulit'],
      },
    ],
  },

  // ============================================================================
  // BAB II: SIKLUS HIDUP MAKHLUK HIDUP DAN UPAYA PELESTARIANNYA
  // ============================================================================
  {
    chapterOrder: 2,
    subchapter: 'A. Daur Hidup Hewan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab2_soal1_tts.png',
    promptText:
      'Jawablah teka-teki silang nama hewan dengan tahapan daur hidup seperti pada gambar! Jawaban yang tepat untuk nomor 1, 2, dan 3 berturut-turut adalah ....',
    explanation:
      '1 Menurun: imago hewan yang dapat membawa beberapa penyakit adalah lalat. 2 Mendatar: hewan bermetamorfosis sempurna perusak pohon kelapa adalah kumbang. 3 Mendatar: hewan yang tahap larva (jentik)-nya berada di air adalah nyamuk.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1 lebah, 2 ngengat, 3 capung', isCorrect: false },
      { key: 'B', text: '1 rayap, 2 klabang, 3 biawak', isCorrect: false },
      { key: 'C', text: '1 rayap, 2 kumbang, 3 nyamuk', isCorrect: false },
      { key: 'D', text: '1 lalat, 2 kumbang, 3 nyamuk', isCorrect: true },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'A. Daur Hidup Hewan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab2_soal2_serangga.png',
    promptText:
      'Hewan-hewan pada gambar (1) ngengat, (2) lalat, (3) lebah, dan (4) rayap mengalami metamorfosis yang berbeda. Tentukan Benar atau Salah untuk setiap pernyataan terkait metamorfosis hewan-hewan tersebut!',
    explanation:
      'Hewan nomor (1) ngengat, (2) lalat, dan (3) lebah mengalami metamorfosis sempurna (melewati tahap pupa/kepompong). Sementara hewan nomor (4) rayap mengalami metamorfosis tidak sempurna.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Hewan nomor (1) dan (2) mengalami metamorfosis sempurna',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Tahap pupa dialami hewan nomor (1) dan (3)',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Metamorfosis tidak sempurna dialami hewan nomor (3) dan (4)',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'B. Bagian Tubuh Hewan dan Manfaat Sumber Daya Alam',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab2_soal3_sda4.png',
    promptText:
      'Perhatikan kartu gambar sumber daya alam dan manfaatnya berikut! Pasangan yang tepat antara sumber daya alam dan manfaatnya ditunjukkan oleh gambar nomor ....',
    explanation:
      'Gambar (I) bambu tepat untuk bahan bangunan, mebel, dan kerajinan; gambar (III) sapi tepat sebagai bahan pangan, pupuk, dan kerajinan. Sementara (II) lidah buaya bukan bahan baku nilon dan (IV) singkong merupakan bahan bioetanol, bukan biodiesel.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: true },
      { key: 'C', text: 'II dan III', isCorrect: false },
      { key: 'D', text: 'II dan IV', isCorrect: false },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'B. Bagian Tubuh Hewan dan Manfaat Sumber Daya Alam',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab2_soal4_tabel.png',
    promptText:
      'Perhatikan tabel sumber daya alam dan manfaatnya berikut! Pasangan yang tepat antara sumber daya alam dan manfaatnya ditunjukkan oleh nomor ....',
    explanation:
      'Nomor 3 (kambing) tepat dipasangkan sebagai sumber bahan pangan, bahan baku industri, dan bahan sandang. Kelapa bukan bahan sandang, jahe bukan bahan kerajinan, dan ayam bukan bahan sandang.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1', isCorrect: false },
      { key: 'B', text: '2', isCorrect: false },
      { key: 'C', text: '3', isCorrect: true },
      { key: 'D', text: '4', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB III: PELESTARIAN SUMBER DAYA ALAM
  // ============================================================================
  {
    chapterOrder: 3,
    subchapter: 'A. Manfaat dan Cara Pelestarian Sumber Daya Alam',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Jumlah sampah plastik dan kaleng yang dihasilkan oleh kawasan wisata pantai semakin meningkat akibat banyaknya penjualan minuman kemasan. Masyarakat telah melakukan beberapa upaya untuk menangani sampah tersebut:\nI. menimbun sampah kaleng ke dalam tanah\nII. menyediakan bak sampah berdasarkan jenisnya\nIII. membakar sampah plastik yang sudah menumpuk\nIV. memanfaatkan sampah plastik dan kaleng menjadi kerajinan\nV. mengumpulkan dan membawa sampah ke unit pengelola sampah',
    promptText:
      'Upaya yang tepat untuk melestarikan lingkungan tersebut ditunjukkan oleh nomor ....',
    explanation:
      'Menyediakan bak sampah terpilah (II), mendaur ulang menjadi kerajinan (IV), dan membawa ke unit pengelola sampah (V) adalah langkah lestari. Menimbun kaleng mencemari tanah dan membakar plastik mencemari udara.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: false },
      { key: 'C', text: 'II, III, dan V', isCorrect: false },
      { key: 'D', text: 'II, IV, dan V', isCorrect: true },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'A. Manfaat dan Cara Pelestarian Sumber Daya Alam',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Pada musim hujan sering terjadi banjir akibat aliran sungai tersumbat oleh sampah, terutama sampah plastik yang dibuang sembarangan di sungai.',
    promptText:
      'Berdasarkan ilustrasi tersebut, faktor pemicu terjadinya bencana banjir adalah .... (Jawaban benar lebih dari satu)',
    explanation:
      'Banjir akibat sumbatan sampah di sungai dipicu oleh berkurangnya kesadaran masyarakat menjaga kebersihan lingkungan serta kebiasaan membuang sampah langsung ke sungai, bukan akibat naiknya suhu permukaan air laut.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Berkurangnya kesadaran masyarakat menjaga kebersihan lingkungan', isCorrect: true },
      { key: 'B', text: 'Kebiasaan membuang sampah secara langsung ke sungai', isCorrect: true },
      { key: 'C', text: 'Naiknya suhu permukaan air laut secara signifikan', isCorrect: false },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'B. Dampak Buruk Aktivitas Manusia terhadap Lingkungan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Saat ini sering dilakukan pembukaan lahan hutan untuk dijadikan kawasan pemukiman penduduk. Beberapa dampak yang mungkin terjadi:\n1) Rusaknya habitat berbagai jenis hewan dan tumbuhan\n2) Terjadinya hujan asam di lingkungan penduduk\n3) Berkurangnya keanekaragaman hayati\n4) Meningkatnya emisi gas karbon\n5) Hilangnya mata pencaharian penduduk sekitar hutan',
    promptText:
      'Dampak negatif alih fungsi hutan menjadi pemukiman penduduk terhadap lingkungan ditunjukkan oleh nomor ....',
    explanation:
      'Pembukaan hutan menjadi pemukiman merusak habitat hewan/tumbuhan (1), mengurangi keanekaragaman hayati (3), dan meningkatkan emisi gas karbon akibat hilangnya pepohonan penyerap karbon (4).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(1), (2), dan (3)', isCorrect: false },
      { key: 'B', text: '(1), (3), dan (4)', isCorrect: true },
      { key: 'C', text: '(3) dan (5)', isCorrect: false },
      { key: 'D', text: '(4) dan (5)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 3,
    subchapter: 'B. Dampak Buruk Aktivitas Manusia terhadap Lingkungan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Aktivitas manusia yang paling memicu berkurangnya produksi oksigen (O₂) di bumi adalah ....',
    explanation:
      'Tumbuhan hijau di hutan merupakan penghasil utama oksigen melalui proses fotosintesis. Penebangan dan pembakaran hutan mengurangi populasi tumbuhan secara drastis sehingga menurunkan produksi oksigen.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Penggunaan pupuk dan pestisida kimia secara berlebihan', isCorrect: false },
      { key: 'B', text: 'Pencemaran air sungai oleh limbah rumah tangga', isCorrect: false },
      { key: 'C', text: 'Perburuan liar satwa yang dilindungi', isCorrect: false },
      { key: 'D', text: 'Penebangan dan pembakaran hutan', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB IV: PROSES PERUBAHAN WUJUD ZAT
  // ============================================================================
  {
    chapterOrder: 4,
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Rembang merupakan salah satu kota di pesisir pantai utara Jawa yang memiliki banyak pohon siwalan penghasil nira. Masyarakat Rembang banyak yang bermata pencaharian sebagai pembuat gula merah berbahan dasar nira. Dalam proses pembuatannya, nira dipanaskan hingga mengental, lalu dituangkan ke dalam cetakan dan dibiarkan dingin sampai mengeras menjadi gula merah.',
    promptText:
      'Peristiwa yang memiliki kesamaan perubahan wujud benda seperti kegiatan pencetakan gula merah tersebut adalah ....',
    explanation:
      'Nira cair yang didinginkan menjadi gula merah padat mengalami proses membeku (cair → padat). Peristiwa serupa adalah tetesan lilin (malam) panas pada lembar kain saat membatik yang mendingin dan mengeras.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Air mendidih ketika dipanaskan', isCorrect: false },
      { key: 'B', text: 'Munculnya titik air pada dinding luar gelas berisi es', isCorrect: false },
      { key: 'C', text: 'Kamper yang semakin mengecil ketika digunakan', isCorrect: false },
      { key: 'D', text: 'Tetesan lilin panas pada lembar kain ketika membatik', isCorrect: true },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab4_soal2_peristiwa.png',
    promptText:
      'Perhatikan keempat gambar peristiwa perubahan wujud zat berikut! Penjelasan yang benar tentang perubahan wujud pada bagian yang ditunjuk anak panah adalah ....',
    explanation:
      'Gambar (4) menunjukkan titik-titik air pada bagian dalam tutup panci yang merupakan peristiwa mengembun, yaitu perubahan wujud benda gas (uap air) menjadi benda cair.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Menyublim terjadi pada gambar (1) yaitu benda padat menjadi gas', isCorrect: false },
      { key: 'B', text: 'Menguap terjadi pada gambar (2) yaitu benda gas menjadi cair', isCorrect: false },
      { key: 'C', text: 'Mengembun terjadi pada gambar (3) yaitu benda padat menjadi cair', isCorrect: false },
      { key: 'D', text: 'Mengembun terjadi pada gambar (4) yaitu benda gas menjadi cair', isCorrect: true },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab4_soal3_bagan.png',
    promptText:
      'Perhatikan bagan perubahan wujud bernomor 1, 2, dan 3 pada gambar! Pilihlah pernyataan peristiwa yang tepat sesuai nomor pada bagan! (Jawaban benar lebih dari satu)',
    explanation:
      'Nomor 1 (padat → gas) adalah menyublim (contoh: mengecilnya kamper). Nomor 2 (cair → gas) adalah menguap (contoh: mengeringnya air keringat). Nomor 3 (cair → padat) adalah membeku, sedangkan melelehnya mentega adalah mencair (padat → cair).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Mengecilnya kamper di kamar mandi merupakan contoh nomor 1', isCorrect: true },
      { key: 'B', text: 'Mengeringnya air keringat setelah berolahraga merupakan contoh nomor 2', isCorrect: true },
      { key: 'C', text: 'Melelehnya mentega di atas penggorengan merupakan contoh nomor 3', isCorrect: false },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Kelompokkan proses perubahan wujud benda berikut berdasarkan kondisi kalor (memerlukan kalor vs melepaskan kalor)!',
    explanation:
      'Mencair, menguap, dan menyublim memerlukan/menerima kalor; sedangkan membeku, mengembun, dan mengkristal (menghablur) melepaskan kalor.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Es batu mencair dan air laut menguap',
        correctCategory: 'Memerlukan Kalor',
        availableCategories: ['Memerlukan Kalor', 'Melepaskan Kalor'],
      },
      {
        itemText: 'Kamper menyublim menjadi gas di dalam lemari',
        correctCategory: 'Memerlukan Kalor',
        availableCategories: ['Memerlukan Kalor', 'Melepaskan Kalor'],
      },
      {
        itemText: 'Terbentuknya bunga es (frost) dan titik embun pada daun pagi hari',
        correctCategory: 'Melepaskan Kalor',
        availableCategories: ['Memerlukan Kalor', 'Melepaskan Kalor'],
      },
    ],
  },

  // ============================================================================
  // BAB V: ENERGI DAN PERUBAHANNYA
  // ============================================================================
  {
    chapterOrder: 5,
    subchapter: 'B. Perubahan Energi Listrik dan Energi Kimia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab5_soal1_bu_ani.png',
    promptText:
      'Bu Ani memperlihatkan gambar blender di papan tulis dan membagikan kartu gambar kepada Andi (kipas angin), Budi (rice cooker), Candra (mesin cuci), dan Deni (setrika). Peralatan yang memiliki kesamaan perubahan bentuk energi dengan gambar yang ditunjukkan Bu Ani adalah kartu milik ....',
    explanation:
      'Blender mengubah energi listrik menjadi energi gerak. Peralatan dengan perubahan serupa adalah kipas angin (Andi) dan mesin cuci (Candra), sedangkan rice cooker dan setrika mengubah listrik menjadi energi panas.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Andi dan Budi', isCorrect: false },
      { key: 'B', text: 'Andi dan Candra', isCorrect: true },
      { key: 'C', text: 'Budi dan Deni', isCorrect: false },
      { key: 'D', text: 'Candra dan Deni', isCorrect: false },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'B. Perubahan Energi Listrik dan Energi Kimia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab5_soal2_bu_ani.png',
    promptText:
      'Bu Ani memperlihatkan gambar setrika listrik di papan tulis dan membagikan kartu kepada Alena (solder listrik), Beti (kipas angin), Caca (teko pemanas air listrik), dan Dinda (blender). Kartu yang memiliki kesamaan perubahan energi dengan setrika adalah milik ....',
    explanation:
      'Setrika mengubah energi listrik menjadi energi panas. Alat dengan perubahan serupa adalah solder listrik (Alena) dan teko listrik (Caca), sedangkan kipas angin dan blender mengubah listrik menjadi gerak.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Alena dan Beti', isCorrect: false },
      { key: 'B', text: 'Alena dan Caca', isCorrect: true },
      { key: 'C', text: 'Beti dan Dinda', isCorrect: false },
      { key: 'D', text: 'Caca dan Dinda', isCorrect: false },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'B. Perubahan Energi Listrik dan Energi Kimia',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Kelompokkan peralatan berikut sesuai perubahan energi listrik yang terjadi saat digunakan!',
    explanation:
      'Mixer dan bor listrik mengubah energi listrik menjadi gerak; catokan rambut dan oven listrik mengubah listrik menjadi panas; bel listrik dan speaker mengubah listrik menjadi bunyi.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Mixer, bor listrik, dan pompa air',
        correctCategory: 'Listrik → Gerak',
        availableCategories: ['Listrik → Gerak', 'Listrik → Panas', 'Listrik → Bunyi'],
      },
      {
        itemText: 'Oven listrik, hair dryer, dan catokan rambut',
        correctCategory: 'Listrik → Panas',
        availableCategories: ['Listrik → Gerak', 'Listrik → Panas', 'Listrik → Bunyi'],
      },
      {
        itemText: 'Speaker, bel listrik, dan klakson mobil',
        correctCategory: 'Listrik → Bunyi',
        availableCategories: ['Listrik → Gerak', 'Listrik → Panas', 'Listrik → Bunyi'],
      },
    ],
  },
  {
    chapterOrder: 5,
    subchapter: 'A & B. Hukum Kekekalan Energi & Energi Kimia',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Pilihlah pernyataan yang benar mengenai sifat energi dan perubahan energi kimia dalam kehidupan sehari-hari! (Jawaban benar lebih dari satu)',
    explanation:
      'Menurut Hukum Kekekalan Energi, energi tidak dapat diciptakan maupun dimusnahkan melainkan hanya berubah bentuk. Baterai dan aki mengubah energi kimia menjadi listrik saat dipakai, sedangkan saat mengisi daya HP (charging) energi listrik diubah menjadi energi kimia.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Energi tidak dapat diciptakan atau dimusnahkan, hanya dapat berubah bentuk', isCorrect: true },
      { key: 'B', text: 'Baterai dan aki kendaraan mengubah energi kimia menjadi energi listrik saat digunakan', isCorrect: true },
      { key: 'C', text: 'Saat men-charge HP, energi gerak diubah langsung menjadi energi cahaya', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB VI: JENIS GAYA DAN PENGARUHNYA TERHADAP BENDA
  // ============================================================================
  {
    chapterOrder: 6,
    subchapter: 'A. Macam-Macam Gaya',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab6_soal1_pancing.png',
    promptText:
      'Ina bermain pancing ikan mainan seperti pada gambar (X: ujung kail, Y: tangan memegang gagang, Z: mulut ikan menempel di kail). Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
    explanation:
      'Bagian X ujung kail tidak menggunakan gaya pegas melainkan magnet (Salah). Bagian Y tangan anak menggerakkan gagang dengan gaya otot (Benar). Bagian Z ikan mainan menempel pada kail karena gaya magnet (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Gaya pegas bekerja pada gambar bagian X sehingga pancing bisa bergerak bebas',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gaya otot bekerja pada gambar bagian Y sehingga anak dapat menggerakkan pancing mainan',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gaya magnet bekerja pada gambar bagian Z saat ikan mainan menempel pada kail pancing mainan',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'B. Pengaruh Gaya terhadap Benda',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab6_soal2_aktivitas.png',
    promptText:
      'Perhatikan keempat gambar aktivitas gaya dalam kehidupan sehari-hari: (1) menggunting kertas, (2) kiper menangkap bola, (3) rem mendadak pada motor, dan (4) menendang bola yang diam! Penjelasan pengaruh gaya yang tepat adalah ....',
    explanation:
      'Gambar (1) menggunting kertas mengubah bentuk lembaran kertas, sedangkan gambar (3) mengerem motor mengubah kecepatan gerak benda (memperlambat hingga menghentikan laju motor).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Gambar (1) gaya mengubah bentuk, sedangkan gambar (3) gaya mengubah kecepatan gerak benda', isCorrect: true },
      { key: 'B', text: 'Gambar (2) gaya mempercepat gerak, sedangkan gambar (4) gaya mengubah bentuk benda', isCorrect: false },
      { key: 'C', text: 'Gambar (3) gaya dapat mengubah bentuk, sedangkan gambar (4) gaya memperlambat gerak benda', isCorrect: false },
      { key: 'D', text: 'Gambar (2) gaya menghentikan gerak, sedangkan gambar (3) gaya mempercepat gerak benda', isCorrect: false },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'A. Gaya Gesek',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Kelompokkan tindakan berikut apakah bertujuan memperbesar atau memperkecil gaya gesek!',
    explanation:
      'Membuat permukaan kasar (batikan ban/alas sepatu) dan menambah beban memperbesar gaya gesek; sedangkan memberi pelumas pada as roda dan memasang roda/bantalan memperkecil gaya gesek.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Membuat alur/batikan pada ban kendaraan dan alas sepatu',
        correctCategory: 'Memperbesar Gaya Gesek',
        availableCategories: ['Memperbesar Gaya Gesek', 'Memperkecil Gaya Gesek'],
      },
      {
        itemText: 'Memberi pelumas oli pada as roda dan rantai sepeda',
        correctCategory: 'Memperkecil Gaya Gesek',
        availableCategories: ['Memperbesar Gaya Gesek', 'Memperkecil Gaya Gesek'],
      },
      {
        itemText: 'Menambah beban pada benda yang bergesekan dan memperluas bidang sentuh',
        correctCategory: 'Memperbesar Gaya Gesek',
        availableCategories: ['Memperbesar Gaya Gesek', 'Memperkecil Gaya Gesek'],
      },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'A. Macam-Macam Gaya',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Pilihlah pasangan contoh penerapan gaya yang benar! (Jawaban benar lebih dari satu)',
    explanation:
      'Penggaris mika yang digosok ke rambut kering menarik potongan kertas kecil memakai gaya listrik statis. Ketapel, busur panah, dan trampolin memanfaatkan gaya pegas. Buah jatuh ke tanah akibat gaya gravitasi, sedangkan menendang bola memakai gaya otot.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Penggaris mika digosok rambut menarik sobekan kertas memakai gaya listrik statis', isCorrect: true },
      { key: 'B', text: 'Ketapel, busur panah, dan trampolin memanfaatkan sifat lentur gaya pegas', isCorrect: true },
      { key: 'C', text: 'Buah jatuh dari pohon ke tanah terjadi karena gaya listrik statis', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB VII: SISTEM ORGAN TUBUH MANUSIA (10 SOAL DARI PDF)
  // ============================================================================
  {
    chapterOrder: 7,
    subchapter: '2. Sendi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_sendi1.png',
    promptText:
      'Perhatikan gambar rangka manusia dengan sendi K (pergelangan tangan), L (pangkal paha), dan M (lutut)! Tentukan Benar atau Salah untuk setiap pernyataan tentang sendi dan arah geraknya!',
    explanation:
      'K (pergelangan tangan) bukan sendi putar melainkan sendi geser/gulung yang tidak memutar dua arah (Salah). L (pangkal paha) adalah sendi peluru yang memungkinkan gerakan ke segala arah (Benar). M (lutut) adalah sendi engsel yang bergerak satu arah (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'K merupakan sendi putar yang memungkinkan gerakan dua arah',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'L merupakan sendi peluru yang memungkinkan gerakan ke segala arah',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'M merupakan sendi engsel yang memungkinkan gerakan satu arah',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '3. Otot',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_otot1.png',
    promptText:
      'Perhatikan gambar sel otot dengan ciri-ciri: bekerja secara sadar, mudah lelah, dan kontraksi cepat! Bagian tubuh yang tersusun atas jenis otot sesuai ciri tersebut adalah ....',
    explanation:
      'Gambar menunjukkan otot lurik (otot rangka) yang silindris memanjang, berlurik, berinti banyak di tepi, bekerja secara sadar, cepat berkontraksi, dan mudah lelah. Otot ini melekat pada rangka seperti punggung dan paha.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Usus dan jantung', isCorrect: false },
      { key: 'B', text: 'Lambung dan lengan', isCorrect: false },
      { key: 'C', text: 'Lambung dan usus', isCorrect: false },
      { key: 'D', text: 'Punggung dan paha', isCorrect: true },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '4. Sistem Pernapasan Manusia',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_napas1.png',
    promptText:
      'Perhatikan gambar organ pernapasan bertanda huruf Q (rongga hidung), R (trakea), dan S (alveolus)! Tentukan Benar atau Salah untuk setiap pernyataan proses pernapasan berikut!',
    explanation:
      'Penyesuaian suhu dan kelembapan udara hanya terjadi pada rongga hidung (Q), bukan di S (Salah). Penyaringan kotoran terjadi di rambut hidung (Q) dan silia trakea (R) (Benar). Pertukaran O₂ dan CO₂ terjadi di alveolus (S) (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Penyesuaian suhu dan kelembapan udara pernapasan terjadi pada bagian R dan S',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Penyaringan kotoran yang terbawa oleh udara pernapasan terjadi pada bagian Q dan R',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Pertukaran gas oksigen dengan karbondioksida terjadi pada bagian S',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '4. Sistem Pernapasan Manusia',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Perhatikan kartu mekanisme pernapasan berikut:\n(1) Otot antartulang rusuk berkontraksi\n(2) Tulang rusuk terangkat\n(3) Volume rongga dada membesar',
    promptText:
      'Mekanisme pernapasan yang sesuai dengan ketiga kartu tersebut adalah ....',
    explanation:
      'Saat otot antartulang rusuk berkontraksi, tulang rusuk terangkat, volume rongga dada membesar, tekanan udara paru-paru mengecil, dan udara masuk ke paru-paru. Proses ini adalah inspirasi pernapasan dada.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Ekspirasi pernapasan perut', isCorrect: false },
      { key: 'B', text: 'Inspirasi pernapasan perut', isCorrect: false },
      { key: 'C', text: 'Ekspirasi pernapasan dada', isCorrect: false },
      { key: 'D', text: 'Inspirasi pernapasan dada', isCorrect: true },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '5. Sistem Pencernaan pada Manusia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_cerna1.png',
    promptText:
      'Perhatikan gambar organ pencernaan berhuruf P (rongga mulut), Q (lambung), R (usus besar), dan S (usus halus)! Proses penyerapan air dan garam mineral serta pembusukan sisa makanan oleh bakteri terjadi pada bagian bertanda huruf ....',
    explanation:
      'P = rongga mulut, Q = lambung, R = usus besar (kolon), dan S = usus halus. Penyerapan air & garam mineral serta pembusukan sisa makanan menjadi feses oleh bakteri Escherichia coli berlangsung di usus besar (R).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'P', isCorrect: false },
      { key: 'B', text: 'Q', isCorrect: false },
      { key: 'C', text: 'R', isCorrect: true },
      { key: 'D', text: 'S', isCorrect: false },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '5. Sistem Pencernaan pada Manusia',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_cerna2.png',
    promptText:
      'Setiap organ pencernaan manusia memiliki peran masing-masing. Fungsi organ yang ditunjuk oleh anak panah pada gambar adalah ....',
    explanation:
      'Anak panah menunjuk organ hati, yang berperan menawarkan racun, menyimpan cadangan glukosa, serta menghasilkan cairan empedu untuk mengemulsikan lemak di usus dua belas jari.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Memproduksi getah yang berisi enzim pencerna karbohidrat, protein, dan lemak', isCorrect: false },
      { key: 'B', text: 'Menawarkan racun dan menghasilkan cairan empedu', isCorrect: true },
      { key: 'C', text: 'Menghasilkan enzim pepsin dan asam lambung', isCorrect: false },
      { key: 'D', text: 'Melakukan gerak peristaltik mendorong makanan ke lambung', isCorrect: false },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '6. Peredaran Darah pada Manusia',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_darah1.png',
    promptText:
      'Dayu membuat diagram sistem peredaran darah beserta keterangan I, II, dan III seperti pada gambar. Temukan kesalahan dari diagram buatan Dayu dan pilihlah penjelasan perbaikan yang tepat!',
    explanation:
      'Pada Keterangan II nomor 3 tertulis "Dinding pembuluh darah tipis dan memiliki katup". Pernyataan ini keliru karena bagian II nomor 3 menunjuk pembuluh nadi (aorta/arteri) yang seharusnya berdinding tebal, kuat, dan elastis.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Keterangan II nomor 1 seharusnya menyalurkan darah miskin O₂ ke seluruh tubuh', isCorrect: false },
      { key: 'B', text: 'Keterangan I nomor 2 seharusnya aliran darah cepat dan memancar ketika terluka', isCorrect: false },
      { key: 'C', text: 'Keterangan II nomor 3 seharusnya dinding pembuluh darah tebal, kuat, dan elastis', isCorrect: true },
      { key: 'D', text: 'Keterangan III nomor 1 seharusnya menyalurkan darah kaya O₂ dari seluruh tubuh', isCorrect: false },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '6. Peredaran Darah pada Manusia',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_darah3.png',
    promptText:
      'Manakah urutan peredaran darah yang tepat berdasarkan skema bernomor 1–10 pada gambar? (Jawaban benar lebih dari satu)',
    explanation:
      'Nomor 1=serambi kanan, 2=bilik kanan, 3=serambi kiri, 4=bilik kiri, 5=tubuh, 6=paru-paru, 7=vena kava, 8=arteri pulmonalis, 9=vena pulmonalis, 10=aorta. Jalur 5→7→1→2→8 adalah darah kaya CO₂ (salah). Peredaran darah besar adalah 4→10→5→7→1 (benar) dan peredaran darah kecil adalah 2→8→6→9→3 (benar).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Peredaran darah kaya oksigen: 5 – 7 – 1 – 2 – 8', isCorrect: false },
      { key: 'B', text: 'Peredaran darah besar: 4 – 10 – 5 – 7 – 1', isCorrect: true },
      { key: 'C', text: 'Peredaran darah kecil: 2 – 8 – 6 – 9 – 3', isCorrect: true },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '7. Kesehatan Organ Tubuh Manusia',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_poster_cerna.png',
    promptText:
      'Siswa kelas VI membuat empat poster tentang gangguan pencernaan dan cara mencegahnya. Poster yang tepat mengenai gangguan pencernaan dan pencegahannya ditunjukkan oleh nomor ....',
    explanation:
      'Poster (II) Sembelit tepat (makanan tinggi serat, minum 8 gelas air putih sehari, jangan menunda BAB) dan Poster (III) Diare tepat (cuci tangan pakai sabun, jaga kebersihan alat makan, cuci sayur dan buah dengan air mengalir). Poster (I) maag dan (IV) usus buntu memuat saran yang keliru.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(I) dan (II)', isCorrect: false },
      { key: 'B', text: '(I) dan (IV)', isCorrect: false },
      { key: 'C', text: '(II) dan (III)', isCorrect: true },
      { key: 'D', text: '(III) dan (IV)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: '7. Kesehatan Organ Tubuh Manusia',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab7_soal_anemia.png',
    promptText:
      'Perhatikan poster gejala gangguan kesehatan (pusing, mudah lelah, napas pendek, kuku/wajah terlihat pucat, jantung berdebar cepat)! Tentukan Benar atau Salah setiap upaya berikut untuk mencegah gangguan kesehatan tersebut!',
    explanation:
      'Gejala tersebut adalah anemia (kurang sel darah merah/Hb). Makanan tinggi gula hanya memberi energi sesaat (Salah), sedangkan bayam/brokoli kaya zat besi dan hati ayam kaya vitamin B12 serta zat besi sangat tepat untuk mencegah anemia (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Makan makanan tinggi gula untuk menambah energi',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Mengonsumsi sayur tinggi zat besi seperti bayam dan brokoli',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Makan makanan yang mengandung vitamin B12 seperti hati ayam',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },

  // ============================================================================
  // BAB VIII: HUBUNGAN ANTAR KOMPONEN BIOTIK DAN ABIOTIK DALAM EKOSISTEM (9 SOAL PDF)
  // ============================================================================
  {
    chapterOrder: 8,
    subchapter: 'A. Rantai Makanan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Padi, burung elang, tikus, dan ular sawah merupakan makhluk hidup yang ada di sawah dan membentuk rantai makanan. Suatu hari, kawanan burung pipit datang ke ekosistem tersebut dalam jumlah yang banyak sehingga terjadi kompetisi antara burung pipit dan salah satu hewan.',
    promptText:
      'Hal yang akan terjadi pada ekosistem tersebut akibat kedatangan kawanan burung pipit adalah ....',
    explanation:
      'Burung pipit adalah pemakan biji-bijian sehingga berkompetisi dengan tikus memakan padi. Padi cepat habis dan populasi tikus menurun karena kelaparan. Sementara ular sawah masih dapat memangsa burung pipit sehingga populasi ular dan elang ikut meningkat.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Populasi padi meningkat', isCorrect: false },
      { key: 'B', text: 'Populasi tikus meningkat', isCorrect: false },
      { key: 'C', text: 'Populasi ular sawah menurun', isCorrect: false },
      { key: 'D', text: 'Populasi burung elang meningkat', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'A. Rantai Makanan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_sungai.png',
    promptText:
      'Dito mengamati makhluk hidup di sungai: (1) ganggang/lumut, (2) ikan kecil, (3) teratai, (4) capung, (5) ikan gabus, dan (6) burung pelikan. Rantai makanan yang terbentuk pada ekosistem sungai tersebut adalah ....',
    explanation:
      'Pada ekosistem sungai tersebut, ganggang/lumut (1) bertindak sebagai produsen, dimakan ikan kecil (2), dimakan ikan gabus (5), dan dimakan burung pelikan (6).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(1) → (2) → (3) → (4)', isCorrect: false },
      { key: 'B', text: '(1) → (2) → (5) → (6)', isCorrect: true },
      { key: 'C', text: '(1) → (3) → (4) → (5)', isCorrect: false },
      { key: 'D', text: '(1) → (5) → (4) → (6)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'B. Simbiosis',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_simbiosis.png',
    promptText:
      'Berdasarkan ketiga gambar contoh simbiosis (K: burung pemakan biji benalu, L: anggrek di pohon inang, M: bunga rafflesia di pohon inang), tentukan Benar atau Salah untuk setiap pernyataan berikut!',
    explanation:
      'K mutualisme karena burung mendapat makanan dan benalu dibantu penyebaran bijinya (Benar). L komensalisme karena anggrek mendapat tempat hidup/cahaya dan pohon tidak dirugikan (Benar). M adalah parasitisme (bukan komensalisme) karena Rafflesia menyerap nutrisi pohon inang (Salah).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'K mutualisme, burung memakan biji benalu dan benalu dibantu penyebarannya',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'L komensalisme, anggrek mendapat tempat hidup dan mudah mendapat cahaya matahari sedangkan pohon inang tidak untung maupun rugi',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'M komensalisme, Rafflesia mendapat tempat hidup dan pohon inang tidak mendapat keuntungan maupun kerugian',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'B. Simbiosis',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Hutan merupakan tempat hidup dan interaksi berbagai makhluk hidup. Misalnya, ada tumbuhan anggrek yang menempel di pohon inangnya.',
    promptText:
      'Interaksi manakah yang memiliki kesamaan jenis simbiosis dengan ilustrasi tumbuhan anggrek tersebut? (Jawaban benar lebih dari satu)',
    explanation:
      'Anggrek menempel pada pohon inangnya adalah simbiosis komensalisme. Hal yang sama terjadi pada tumbuhan sirih yang melekat di tanaman lain dan tumbuhan vanili yang menempel pada pohon kelor. Bunga rafflesia merupakan parasitisme karena mengambil nutrisi inangnya.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Bunga rafflesia yang menempel pada tanaman inangnya', isCorrect: false },
      { key: 'B', text: 'Tumbuhan sirih yang melekat di tanaman lain', isCorrect: true },
      { key: 'C', text: 'Tumbuhan vanili yang menempel pada pohon kelor', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'C. Adaptasi Makhluk Hidup',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_adaptasi1.png',
    promptText:
      'Perhatikan gambar hewan bertanda P (belalang daun) serta hewan I (kumbang koksi), II (gurita), III (lebah), dan IV (bunglon)! Hewan yang memiliki kesamaan cara adaptasi dalam melindungi diri dari pemangsa dengan hewan P adalah ....',
    explanation:
      'Hewan P (belalang daun) melindungi diri dengan penyamaran warna/bentuk tubuh terhadap lingkungan sekitarnya, sama seperti gurita (II) dan bunglon (IV) yang mengubah warna kulit menyerupai lingkungannya.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: false },
      { key: 'C', text: 'II dan III', isCorrect: false },
      { key: 'D', text: 'II dan IV', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'C. Adaptasi Makhluk Hidup',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_adaptasi2.png',
    promptText:
      'Edo mendapatkan tugas memasangkan makhluk hidup dengan cara adaptasinya seperti pada gambar! Hasil tugas Edo yang tepat ditunjukkan oleh pasangan nomor ....',
    explanation:
      'Gambar (i) memiliki lidah lengket untuk menangkap serangga dan (ii) memiliki pelindung tubuh/duri/sisik yang tepat sesuai garis pada kartu Edo.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(i) dan (ii)', isCorrect: true },
      { key: 'B', text: '(i) dan (iii)', isCorrect: false },
      { key: 'C', text: '(ii) dan (iv)', isCorrect: false },
      { key: 'D', text: '(iii) dan (iv)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'D. Pelestarian Lingkungan',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_tambang.png',
    promptText:
      'Perhatikan gambar kerusakan lahan bekas kegiatan penambangan berikut! Tentukan Benar atau Salah setiap pernyataan upaya pemerintah dan masyarakat untuk mengatasi kerusakan akibat kegiatan tersebut!',
    explanation:
      'Menggali dasar sungai lebih dalam lagi justru memperparah kerusakan (Salah). Melakukan reklamasi lahan penambangan dan menerapkan ekowisata daripada penambangan ilegal memulihkan kondisi lingkungan (Benar).',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Menggali dasar sungai lebih dalam lagi',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Melakukan reklamasi lahan penambangan',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menerapkan ekowisata daripada penambangan ilegal',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'D. Pelestarian Lingkungan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_abrasi.png',
    readingPassage:
      'Beberapa pantai di Indonesia mengalami abrasi yang dipengaruhi oleh faktor alam maupun manusia. Upaya yang dapat dilakukan antara lain:\n(1) penanaman pohon bakau\n(2) pelestarian terumbu karang\n(3) perluasan wilayah penambangan pasir\n(4) pembatasan kunjungan wisatawan\n(5) pembuatan pemecah ombak gelombang air laut\n(6) pembangunan tempat pembuangan sampah di daerah pesisir',
    promptText:
      'Upaya yang paling tepat untuk mencegah kerusakan lingkungan pesisir akibat abrasi ditunjukkan oleh nomor ....',
    explanation:
      'Abrasi pantai dicegah dengan menanam pohon bakau/mangrove (1), melestarikan terumbu karang (2), dan membuat pemecah ombak (5). Penambangan pasir justru mempercepat abrasi.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(1), (2), dan (3)', isCorrect: false },
      { key: 'B', text: '(1), (2), dan (5)', isCorrect: true },
      { key: 'C', text: '(2), (3), dan (4)', isCorrect: false },
      { key: 'D', text: '(4), (5), dan (6)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'D. Pelestarian Lingkungan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab8_soal_sungai_sampah.png',
    promptText:
      'Pada gambar tampak seorang warga mengeluh aliran sungai sangat kotor oleh sampah rumah tangga dan bertanya cara mengatasinya. Manakah langkah yang tepat untuk menjawab pertanyaan tersebut? (Jawaban benar lebih dari satu)',
    explanation:
      'Untuk mengatasi sungai kotor dan tercemar sampah, langkah tepatnya adalah mengelola limbah rumah tangga sebelum dibuang dan membuat perangkap sampah serta membersihkannya secara berkala. Membangun tanggul tidak membersihkan sampah di aliran sungai.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Mengelola limbah rumah tangga', isCorrect: true },
      { key: 'B', text: 'Membangun tanggul di sepanjang aliran sungai', isCorrect: false },
      { key: 'C', text: 'Membuat perangkap sampah dan membersihkannya secara berkala', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB IX: GELOMBANG BUNYI DAN CAHAYA (4 SOAL PDF)
  // ============================================================================
  {
    chapterOrder: 9,
    subchapter: 'A. Sifat Cahaya',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab9_soal_cahaya1.png',
    promptText:
      'Perhatikan Gambar 1 (bayangan apel pada cermin), Gambar 2 (bayang-bayang pohon), dan Gambar 3 (berkas cahaya senter menembus piring kaca)! Tentukan Benar atau Salah setiap pernyataan terkait sifat-sifat cahaya berikut!',
    explanation:
      'Gambar 1 benar karena cermin memantulkan cahaya dari apel menuju mata. Gambar 2 salah karena munculnya bayangan pohon disebabkan cahaya merambat lurus dan menabrak benda gelap, bukan dibiaskan. Gambar 3 benar karena piring kaca benda bening sehingga cahaya senter merambat lurus menembusnya.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Bayangan apel pada gambar 1 menunjukkan sifat cahaya dapat dipantulkan',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Bayang-bayang pohon pada gambar 2 menunjukkan sifat cahaya dibiaskan',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Berkas cahaya senter pada gambar 3 menunjukkan sifat cahaya merambat lurus dan menembus benda bening',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'A. Sifat Cahaya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab9_soal_cahaya2.png',
    promptText:
      'Edo memasukkan sedotan ke dalam gelas berisi air seperti pada gambar dan melihat sedotan tampak patah/berbeda saat diamati dari samping. Sifat-sifat cahaya yang terdapat pada peristiwa tersebut adalah ....',
    explanation:
      'Sedotan tampak patah/membengkok dalam gelas air disebabkan cahaya merambat lurus, menembus benda bening (gelas kaca dan air), dan dapat dibiaskan (dibelokkan saat melewati dua medium berbeda kerapatan: udara dan air).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Merambat lurus, menembus benda bening, dan dapat dibiaskan', isCorrect: true },
      { key: 'B', text: 'Menembus benda bening, dapat diuraikan, dan dapat dipantulkan', isCorrect: false },
      { key: 'C', text: 'Dapat dipantulkan, menembus benda bening, dan merambat lurus', isCorrect: false },
      { key: 'D', text: 'Merambat lurus, dapat diuraikan, dan dapat dipantulkan', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'B. Percobaan Bunyi',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab9_soal_gelas.png',
    promptText:
      'Adik memukul empat gelas kaca berisi air berbeda tinggi (1, 2, 3, 4) menggunakan sendok. Urutan gelas jika diurutkan dari nada tertinggi hingga terendah adalah ....',
    explanation:
      'Ketika gelas dipukul, gelas yang paling sedikit airnya (atau kosong) bergetar paling cepat sehingga menghasilkan nada paling tinggi, sedangkan gelas penuh air bergetar paling lambat (nada paling rendah). Urutan dari nada tertinggi adalah 4 – 3 – 1 – 2.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '4 – 3 – 2 – 1', isCorrect: false },
      { key: 'B', text: '4 – 3 – 1 – 2', isCorrect: true },
      { key: 'C', text: '2 – 1 – 3 – 4', isCorrect: false },
      { key: 'D', text: '1 – 2 – 3 – 4', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'B. Percobaan Bunyi',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab9_soal_gamelan.png',
    promptText:
      'Alat musik tradisional gamelan pada gambar memiliki bilah P, Q, R, dan S yang dipukul dengan alat dan cara yang sama. Bagaimana tinggi rendah bunyi yang dihasilkan masing-masing bilah ketika dimainkan? (Jawaban benar lebih dari satu)',
    explanation:
      'Semakin pendek bilah gamelan, semakin cepat getarannya dan semakin tinggi nadanya. Bilah S paling panjang sehingga bernada paling rendah (pernyataan 1 salah). Bilah Q lebih pendek daripada R dan S sehingga menghasilkan nada lebih tinggi daripada R dan S (benar), dan bilah R lebih panjang daripada Q sehingga nadanya lebih rendah daripada Q (benar).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Bunyi nada tertinggi dihasilkan oleh bilah bertanda huruf S', isCorrect: false },
      { key: 'B', text: 'Bilah Q menghasilkan bunyi dengan nada lebih tinggi daripada bilah R dan S', isCorrect: true },
      { key: 'C', text: 'Bunyi yang dihasilkan bilah R memiliki nada yang lebih rendah daripada bilah Q', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB X: PENGHEMATAN ENERGI & ENERGI ALTERNATIF (2 SOAL PDF + 2 KONSEP PDF)
  // ============================================================================
  {
    chapterOrder: 10,
    subchapter: 'Penggunaan Energi Alternatif',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab10_soal_desa_edo.png',
    promptText:
      'Pak Edo adalah insinyur sipil yang bertugas merancang pemanfaatan sumber energi alternatif sesuai kondisi desa pada gambar (lembah dengan sungai beraliran deras stabil sepanjang tahun dan sinar matahari terhalang pegunungan). Pemanfaatan energi alternatif yang paling sesuai adalah ....',
    explanation:
      'Karena desa berada di lembah dengan aliran sungai deras dan stabil sepanjang tahun sementara cahaya matahari terhalang pegunungan, solusi paling optimal adalah memanfaatkan aliran air untuk memutar turbin generator listrik (PLTA / mikrohidro).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Memanfaatkan panas bumi untuk menggerakkan generator penghasil listrik', isCorrect: false },
      { key: 'B', text: 'Memasang genset berbahan bakar bensin di setiap rumah untuk menghasilkan listrik', isCorrect: false },
      { key: 'C', text: 'Memasang sel surya di atap rumah warga untuk mengubah panas matahari menjadi listrik', isCorrect: false },
      { key: 'D', text: 'Memanfaatkan aliran air untuk memutar turbin yang terhubung dengan generator listrik', isCorrect: true },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Penggunaan Energi Alternatif',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab10_soal_infografis.png',
    promptText:
      'Berdasarkan infografis kondisi wilayah desa (penyinaran matahari cerah stabil sepanjang tahun, sungai besar berarus deras, angin lemah, dan sumber panas bumi lemah), pembangkit listrik energi alternatif yang paling tepat dikembangkan adalah ....',
    explanation:
      'Potensi unggulan desa adalah sinar matahari cerah sepanjang tahun untuk Pembangkit Listrik Tenaga Surya (PLTS) serta sungai besar beraliran deras untuk Pembangkit Listrik Tenaga Air (PLTA).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pembangkit Listrik Tenaga Bayu (PLTB) dan Pembangkit Listrik Tenaga Air (PLTA)', isCorrect: false },
      { key: 'B', text: 'Pembangkit Listrik Tenaga Uap (PLTU) dan Pembangkit Listrik Tenaga Nuklir (PLTN)', isCorrect: false },
      { key: 'C', text: 'Pembangkit Listrik Tenaga Surya (PLTS) dan Pembangkit Listrik Tenaga Air (PLTA)', isCorrect: true },
      { key: 'D', text: 'Pembangkit Listrik Tenaga Uap (PLTU) dan Pembangkit Listrik Tenaga Bayu (PLTB)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Biomassa dan Jenis Energi Alternatif',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText:
      'Pasangkan produk olahan energi biomassa berikut dengan bahan organik asalnya!',
    explanation:
      'Sesuai materi biomassa: biofuel diolah dari tebu, biogas diolah dari kotoran hewan, biodiesel diolah dari biji jarak/kelapa/sawit, dan bioetanol diolah dari umbi-umbian seperti singkong dan kentang.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Biofuel',
        correctCategory: 'Tebu',
        availableCategories: ['Tebu', 'Kotoran hewan', 'Biji jarak / sawit', 'Singkong / kentang'],
      },
      {
        itemText: 'Biogas',
        correctCategory: 'Kotoran hewan',
        availableCategories: ['Tebu', 'Kotoran hewan', 'Biji jarak / sawit', 'Singkong / kentang'],
      },
      {
        itemText: 'Biodiesel',
        correctCategory: 'Biji jarak / sawit',
        availableCategories: ['Tebu', 'Kotoran hewan', 'Biji jarak / sawit', 'Singkong / kentang'],
      },
      {
        itemText: 'Bioetanol',
        correctCategory: 'Singkong / kentang',
        availableCategories: ['Tebu', 'Kotoran hewan', 'Biji jarak / sawit', 'Singkong / kentang'],
      },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Manfaat dan Kekurangan Energi Alternatif',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText:
      'Manakah pernyataan yang benar mengenai manfaat serta tantangan pemanfaatan energi alternatif? (Jawaban benar lebih dari satu)',
    explanation:
      'Energi alternatif mengurangi ketergantungan pada energi fosil serta polusi udara, dan nuklir memanfaatkan batang uranium/elemen radioaktif memanaskan air. Kekurangannya antara lain biaya instalasi awal yang masih tinggi (bukan tanpa biaya sama sekali).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Mengurangi ketergantungan pada energi fosil dan menekan polusi udara', isCorrect: true },
      { key: 'B', text: 'Biaya instalasi awal energi alternatif masih tergolong tinggi', isCorrect: true },
      { key: 'C', text: 'Energi nuklir menggunakan kincir angin sebagai sumber panas utamanya', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB XI: SISTEM TATA SURYA (6 SOAL PDF)
  // ============================================================================
  {
    chapterOrder: 11,
    subchapter: 'A. Planet dalam Tata Surya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_orbit1.png',
    promptText:
      'Perhatikan potongan gambar tata surya berikut! Planet yang memiliki arah rotasi dari timur ke barat ditunjukkan gambar nomor 2. Planet yang ditunjukkan nomor 1, 3, dan 4 secara berturut-turut adalah ....',
    explanation:
      'Planet nomor 2 yang berotasi dari timur ke barat adalah Venus (orbit ke-2). Maka orbit ke-1 adalah Merkurius, orbit ke-3 adalah Bumi, dan orbit ke-4 adalah Mars.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Merkurius, Bumi, Mars', isCorrect: true },
      { key: 'B', text: 'Mars, Saturnus, Uranus', isCorrect: false },
      { key: 'C', text: 'Bumi, Jupiter, Saturnus', isCorrect: false },
      { key: 'D', text: 'Jupiter, Uranus, Neptunus', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'A. Planet dalam Tata Surya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_orbit2.png',
    promptText:
      'Setiap planet beredar melalui orbitnya mengelilingi pusat tata surya seperti pada gambar bernomor 1–8 dari orbit terluar ke terdalam. Planet yang jarak revolusinya paling panjang dan planet kaya oksigen ditunjukkan nomor ....',
    explanation:
      'Pada gambar, orbit terluar (nomor 1) adalah Neptunus yang memiliki kala/jarak revolusi paling panjang, sedangkan orbit nomor 6 adalah Bumi sebagai planet kaya oksigen.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1 dan 6', isCorrect: true },
      { key: 'B', text: '2 dan 7', isCorrect: false },
      { key: 'C', text: '3 dan 5', isCorrect: false },
      { key: 'D', text: '4 dan 8', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'B. Gerakan Bumi dan Bulan',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_rotasi.png',
    promptText:
      'Perhatikan gambar gerakan Bumi berputar pada porosnya! Apa saja akibat dari gerakan Bumi yang ditunjukkan gambar tersebut? (Jawaban benar lebih dari satu)',
    explanation:
      'Gambar menunjukkan rotasi Bumi pada porosnya, yang menyebabkan gerak semu harian Matahari (seolah terbit di timur dan bergeser ke barat) serta terjadinya siang dan malam. Penghangatan/pendinginan belahan bumi adalah akibat revolusi Bumi.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Belahan Bumi utara mulai menghangat, sementara Belahan Bumi selatan mulai mendingin', isCorrect: false },
      { key: 'B', text: 'Matahari seolah berpindah posisi dari timur ke barat; sebenarnya Bumi yang bergerak, bukan Matahari', isCorrect: true },
      { key: 'C', text: 'Terjadinya peristiwa pergantian siang dan malam di permukaan Bumi', isCorrect: true },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'B. Gerakan Bumi dan Bulan',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_poster_bumi.png',
    promptText:
      'Perhatikan poster hasil kerja Kelompok 1, Kelompok 2, dan Kelompok 3 tentang rotasi dan revolusi Bumi pada gambar! Kelompok manakah yang membuat poster dengan benar? (Jawaban benar lebih dari satu)',
    explanation:
      'Poster Kelompok 1 tertukar antara akibat rotasi dan revolusi Bumi pada poin nomor 2 (perbedaan lamanya siang-malam adalah revolusi, sedangkan perbedaan waktu adalah rotasi). Kelompok 2 dan Kelompok 3 seluruh isinya sudah benar.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Kelompok 1', isCorrect: false },
      { key: 'B', text: 'Kelompok 2', isCorrect: true },
      { key: 'C', text: 'Kelompok 3', isCorrect: true },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'C. Gerhana Matahari dan Bulan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_gerhana1.png',
    promptText:
      'Perhatikan keempat gambar peristiwa gerhana (w), (x), (y), dan (z)! Gambar Gerhana Matahari Total dan Gerhana Matahari Cincin berturut-turut ditunjukkan oleh huruf ....',
    explanation:
      'Gerhana Matahari Total terjadi ketika wilayah Bumi terkena bayangan umbra Bulan pada gambar (w), sedangkan Gerhana Matahari Cincin terjadi ketika Bumi terkena perpanjangan bayangan umbra Bulan pada gambar (z).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '(w) dan (y)', isCorrect: false },
      { key: 'B', text: '(w) dan (z)', isCorrect: true },
      { key: 'C', text: '(x) dan (y)', isCorrect: false },
      { key: 'D', text: '(x) dan (z)', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'C. Gerhana Matahari dan Bulan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/ipas_sembagi/bab11_soal_gerhana2.png',
    promptText:
      'Perhatikan posisi Bulan bernomor 1, 2, 3, dan 4 di belakang bayangan Bumi! Posisi Bulan ketika terjadi Gerhana Bulan Total ditunjukkan oleh gambar nomor ....',
    explanation:
      'Gerhana Bulan Total terjadi jika seluruh permukaan Bulan masuk ke dalam bayangan inti (umbra) Bumi, yang ditunjukkan oleh posisi nomor 3.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: '1', isCorrect: false },
      { key: 'B', text: '2', isCorrect: false },
      { key: 'C', text: '3', isCorrect: true },
      { key: 'D', text: '4', isCorrect: false },
    ],
  },
];
