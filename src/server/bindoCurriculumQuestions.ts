export interface BindoSeedQuestionDef {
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
  options?: Array<{
    key: string;
    text: string;
    imageUrl?: string | null;
    isCorrect: boolean;
  }>;
  categoryItems?: Array<{
    itemText: string;
    correctCategory: string;
    availableCategories: string[];
  }>;
}

export const BINDO_SEMBAGI_PRACTICE_QUESTIONS: BindoSeedQuestionDef[] = [
  // ============================================================================
  // BAB 1: KOSAKATA UMUM DAN KOSAKATA KHUSUS (PDF I.A.1–2 · Hal. 3–7) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 1,
    subchapter: 'Kosakata Umum (Hipernim) dan Kosakata Khusus (Hiponim)',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Menghemat energi listrik adalah langkah penting untuk menjaga kelestarian Bumi sekaligus mengamankan masa depan anak keturunan kita. Di era modern ini, hampir seluruh aktivitas manusia bergantung pada listrik. Namun, kesadaran untuk menggunakannya secara bijak masih sering terabaikan. Kita harus menghemat energi listrik karena sumber energi listrik masih mengambil dari alam. Sumber yang digunakan adalah sumber daya alam yang tidak dapat diperbarui. Jika digunakan terus-menerus akan habis dan merusak lingkungan alam.\n\nAda beberapa cara menghemat energi listrik di rumah. Salah satunya menggunakan benda elektronik dengan bijak. Gunakan lampu hemat energi! Mari kita biasakan menghemat listrik dari sekarang! Dengan begitu kita membantu menjaga Bumi. Selain itu juga memastikan energi tetap tersedia.',
    promptText:
      'Apa kata umum yang terdapat dalam teks tersebut? (Pilihlah jawaban benar! Jawaban benar lebih dari satu)',
    explanation:
      'Televisi termasuk kata khusus (hiponim) dari elektronik. Energi termasuk kata umum (hipernim) dari energi listrik, energi kinetik, energi panas, dan energi cahaya. Elektronik termasuk kata umum (hipernim) dari televisi, radio, komputer, dan ponsel.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'televisi', isCorrect: false },
      { key: 'B', text: 'energi', isCorrect: true },
      { key: 'C', text: 'elektronik', isCorrect: true },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Kosakata Umum (Hipernim) dan Kosakata Khusus (Hiponim)',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Lingkungan Pedesaan yang Asri\n\nLingkungan desa masih sangat asri dan terjaga kealamiannya. Sejauh mata memandang, terhampar permadani sawah yang hijau. Ada latar belakang pegunungan yang megah dan berwarna biru. Udara pagi terasa sangat sejuk dan bersih dari polusi. Terdapat aroma tanah basah dan embun yang menempel di pucuk-pucuk daun. Setiap fajar menyingsing, suasana diramaikan oleh harmoni alam berupa kicauan burung pipit. Terdengar gemericik air sungai yang mengalir jernih membelah perkampungan.',
    promptText: 'Kata umum yang terdapat pada teks tersebut adalah ….',
    explanation:
      'Biru merupakan kata khusus (hipernimnya warna), pipit merupakan kata khusus (hipernimnya burung), dan pucuk merupakan kata khusus (hipernimnya daun/bagian tumbuhan). Kata aroma merupakan kata umum (hipernim), contoh hiponimnya adalah aroma tanah basah.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'biru', isCorrect: false },
      { key: 'B', text: 'pipit', isCorrect: false },
      { key: 'C', text: 'pucuk', isCorrect: false },
      { key: 'D', text: 'aroma', isCorrect: true },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Kosakata Umum (Hipernim) dan Kosakata Khusus (Hiponim)',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Hemat Air\n\nAir sangat penting untuk kehidupan. Kita butuh air untuk aktivitas sehari-hari, seperti minum, mencuci, dan mandi. Kalau kita boros, lama-lama air bisa habis.\n\nAda beberapa cara untuk menghemat air. Misalnya mematikan keran saat menggosok gigi. Selain itu, gunakan air bekas cucian sayur untuk menyiram tanaman. Pastikan tidak ada keran yang bocor. Mari menghemat air dari sekarang!',
    promptText:
      'Manakah kata umum yang benar berdasarkan teks tersebut? Tentukan Benar atau Salah untuk setiap pernyataan!',
    explanation:
      'Mencuci merupakan kata khusus (hiponim). Aktivitas adalah kata umum (hipernim) yang bermakna kegiatan seperti minum, mencuci, dan mandi. Tanaman adalah kata umum (hipernim) dari tanaman sayuran dan lainnya.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Mencuci.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Aktivitas.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Tanaman.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 1,
    subchapter: 'Kosakata Umum (Hipernim) dan Kosakata Khusus (Hiponim)',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Saat merencanakan liburan, sebagian besar wisatawan memilih biro perjalanan. Biro perjalanan menawarkan paket wisata inklusif demi kemudahan mobilitas. Paket wisata biasanya mencakup akomodasi hotel, tiket objek wisata, serta layanan pemandu. Bagi pecinta alam, tren liburan ekowisata menjadi pilihan utama untuk menikmati keindahan hayati. Ekowisata juga dapat mendukung pelestarian lingkungan.\n\nSebelum keberangkatan, pihak agensi akan menerbitkan rencana perjalanan yang terperinci. Pihak agensi akan memastikan seluruh manifes penumpang pesawat telah siap. Melalui pengelolaan yang profesional, industri perhotelan dan sektor pariwisata terus bersinergi. Hal ini diharapkan dapat menyajikan pengalaman liburan yang aman dan berkesan.',
    promptText:
      'Kata khusus pada teks tersebut adalah …. (Pilihlah jawaban benar! Jawaban benar lebih dari satu)',
    explanation:
      'Kata liburan merupakan kata umum (hipernim), sedangkan aman, ekowisata, tiket, dan pemandu termasuk kata khusus (hiponim).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'aman', isCorrect: true },
      { key: 'B', text: 'ekowisata', isCorrect: true },
      { key: 'C', text: 'liburan', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 2: MAKNA KATA DAN ISTILAH (PDF I.A.3 · Hal. 8–11) — 3 Soal
  // ============================================================================
  {
    chapterOrder: 2,
    subchapter: 'Pengertian Makna Kata dan Istilah dalam Bidang Tertentu',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Menanam sayuran dengan metode **hidroponik** kini semakin populer karena lebih efisien dan higienis. Dalam sistem ini petani tidak menggunakan tanah melainkan air kaya nutrisi. Air tersebut dialirkan langsung ke akar tanaman melalui teknik Nutrient Film Technique (NFT). Agar hasil maksimal, kualitas benih unggul harus diperhatikan sejak tahap persemaian. Tanaman sayur daun seperti selada dan pakcoy membutuhkan intensitas cahaya yang cukup. Petani sayur juga melakukan pengendalian hama kutu daun secara hayati. Menjelang masa panen, petani perlu memantau tingkat kematangan daun agar sayuran segar optimal. Setelah dipetik, proses sortasi dilakukan untuk memisahkan sayur berkualitas tinggi dengan yang rusak. Setelah itu, sayur baru didistribusikan ke pasar hingga sampai ke konsumen.',
    promptText:
      'Tentukan Benar atau Salah untuk setiap pernyataan tentang arti kata bercetak tebal (hidroponik) berdasarkan paragraf tersebut!',
    explanation:
      'Sesuai KBBI, kata hidroponik artinya cara bercocok tanam tanpa menggunakan tanah, biasanya dikerjakan dalam kamar kaca dengan menggunakan medium air yang berisi zat hara.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Cara bercocok tanam tanpa menggunakan media tanah.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Tumbuhan yang menjalani seluruh daur hidupnya dalam air.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Budidaya tanaman di kamar kaca dengan menggunakan medium air berisi zat hara.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'Tujuh Metode Menentukan Makna Kata dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Deforestasi menjadi salah satu ancaman paling serius bagi keberlangsungan bumi saat ini. Aktivitasnya yaitu melakukan penebangan liar dan pembukaan lahan secara besar-besaran. Selain itu juga melakukan alih fungsi lahan untuk area perkebunan atau industri.\n\nDeforestasi mengakibatkan hilangnya jutaan hektar hutan setiap tahun. Kegiatan ini menyebabkan habitat asli flora dan fauna menjadi rusak. Hal tersebut memicu kepunahan massal berbagai spesies langka. Berkurangnya jumlah pohon secara drastis juga menurunkan kemampuan Bumi dalam menyerap emisi karbon. Oleh karena itu, deforestasi dapat memicu laju perubahan iklim dan pemanasan global.',
    promptText: 'Makna deforestasi pada paragraf tersebut adalah ….',
    explanation:
      'Deforestasi artinya penebangan hutan; penyebab utamanya adalah kegiatan penebangan kayu komersial dan pembukaan lahan secara besar-besaran.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'bercocok tanam', isCorrect: false },
      { key: 'B', text: 'penebangan hutan', isCorrect: true },
      { key: 'C', text: 'penanaman kembali', isCorrect: false },
      { key: 'D', text: 'membersihkan hama', isCorrect: false },
    ],
  },
  {
    chapterOrder: 2,
    subchapter: 'Pengertian Makna Kata dan Istilah dalam Bidang Tertentu',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Menjaga kesehatan tulang sejak dini merupakan investasi jangka panjang yang sangat krusial. Kesehatan tulang untuk mempertahankan kualitas hidup dan mendukung mobilitas tubuh hingga usia lanjut. Tulang berfungsi sebagai penopang struktur tubuh, pelindung organ vital, dan menyimpan cadangan kalsium. Massa puncak tulang terjadi pada usia 25-30 tahun. Pada usia tersebut kepadatan tulang menurun secara bertahap. Kunci utama menjaga kekuatannya melalui gaya hidup sehat dan rutin melakukan olahraga beban. Cara yang lain dengan jalan cepat atau joging, serta memenuhi kebutuhan nutrisi harian. Memastikan tubuh mendapatkan asupan kalsium sebanyak 1.000-1.200 mg per hari. Kalsium tersebut diperoleh dari makanan seperti susu, tahu, dan sayuran hijau. Hal ini sangat penting untuk mencegah osteoporosis.',
    promptText:
      'Istilah kesehatan tulang yang ada pada paragraf tersebut adalah …. (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Kalsium adalah unsur mineral bernomor atom 20 (Ca) yang sangat dibutuhkan tulang, sedangkan osteoporosis adalah keadaan tulang menjadi keropos dan lapuk. Investasi merupakan istilah di bidang ekonomi/keuangan (penanaman uang atau modal untuk memperoleh keuntungan).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'kalsium', isCorrect: true },
      { key: 'B', text: 'investasi', isCorrect: false },
      { key: 'C', text: 'osteoporosis', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 3: MENGIDENTIFIKASI OBJEK TEKS FIKSI & NONFIKSI (PDF I.B.1–2 · Hal. 12–14) — 1 Soal
  // ============================================================================
  {
    chapterOrder: 3,
    subchapter: 'Mengidentifikasi Objek dalam Teks Nonfiksi',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Bunga mawar merupakan salah satu tanaman hias yang banyak disukai orang. Kelopaknya berwarna merah ketika mekar. Batangnya memiliki duri yang tajam, sedangkan aromanya harum dan menenangkan. Bunga mawar sering digunakan sebagai hadiah untuk mengungkapkan rasa kasih sayang.',
    promptText:
      'Apa informasi yang menunjukkan ciri fisik bunga mawar dari teks tersebut? (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Informasi yang menunjukkan ciri fisik bunga mawar terdapat pada kalimat "Kelopaknya berwarna merah ketika mekar" dan "Batangnya memiliki duri yang tajam". Kedua pernyataan tersebut menjelaskan ciri fisik yang dapat diamati langsung pada bunga mawar.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'kelopaknya berwarna merah ketika mekar', isCorrect: true },
      { key: 'B', text: 'aromanya harum dan menenangkan', isCorrect: false },
      { key: 'C', text: 'batangnya memiliki duri yang tajam', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 4: IKHTISAR DAN BAGAN (PDF I.B.3 · Hal. 15–19) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 4,
    subchapter: 'Menyusun Ringkasan / Ikhtisar Bacaan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Bunga matahari merupakan tumbuhan yang sangat unik. Bunga ini tumbuh optimal di daerah yang terpapar sinar matahari. Kelopak cantiknya selalu bergerak mekar mengikuti arah datangnya sinar matahari. Bunga matahari juga menghasilkan biji kaya nutrisi yang bermanfaat bagi manusia.',
    promptText: 'Ikhtisar paragraf tersebut adalah ….',
    explanation:
      'Pilihan D merupakan ikhtisar (rangkuman) yang mencakup seluruh poin penting dari paragraf, sedangkan pilihan A, B, dan C hanya mengambil satu kalimat/gagasan penjelas saja.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Bunga matahari merupakan tumbuhan yang sangat unik.', isCorrect: false },
      { key: 'B', text: 'Bunga ini tumbuh optimal di daerah yang terpapar sinar matahari.', isCorrect: false },
      { key: 'C', text: 'Kelopak cantiknya bergerak mekar mengikuti datangnya sinar matahari.', isCorrect: false },
      { key: 'D', text: 'Bunga matahari unik, mekar mengikuti matahari, dan bijinya bermanfaat.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Menyusun Ringkasan / Ikhtisar Bacaan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Gajah merupakan mamalia darat terbesar di dunia. Hewan ini hidup berkelompok yang dipimpin oleh gajah betina. Gajah menggunakan belalainya yang panjang untuk mengambil makanan dan air. Selain itu, gajah memiliki ingatan yang sangat kuat untuk mengenali wilayahnya.',
    promptText:
      'Tentukan ringkasan yang Sesuai atau Tidak Sesuai berdasarkan paragraf tersebut!',
    explanation:
      'Pernyataan pertama sesuai sebagai ringkasan paragraf karena merupakan kalimat paling lengkap yang memuat kata kunci dalam setiap kalimat. Dua pernyataan lain hanya menyebut satu gagasan penjelas.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Gajah mamalia terbesar yang hidup berkelompok, berbelalai, dan beringatan kuat.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Belalai gajah berfungsi mengambil makanan dan air.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Gajah merupakan mamalia darat terbesar di dunia.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Menyajikan Informasi Teks dalam Bentuk Bagan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Budidaya tomat dimulai dari menyiapkan media tanam yang gembur dan kaya nutrisi. Kemudian, tanam bibit tomat secara perlahan ke dalam pot. Siram tanaman secara teratur setiap pagi dan sore hari. Berikan pupuk secara berkala agar tanaman tumbuh subur. Pangkas batang liar yang dapat mengganggu pertumbuhan buah. Akhirnya, tanaman tomat menjadi subur dan lebat.',
    promptText: 'Bagan mana yang sesuai untuk menggambarkan informasi pada teks tersebut?',
    explanation:
      'Bagan pada pilihan A menggambarkan alur proses budidaya tomat secara berurutan dan runtut sesuai dengan isi teks: Menyiapkan media tanam → Menanam bibit tomat → Menyiram tanam → Memberi pupuk → Memangkas batang liar → Tanaman tumbuh subur dan lebat.',
    isPracticeQuestion: true,
    options: [
      {
        key: 'A',
        text: '',
        imageUrl: '/assets/bindo_sembagi/bab4_tomat_optA.png',
        isCorrect: true,
      },
      {
        key: 'B',
        text: '',
        imageUrl: '/assets/bindo_sembagi/bab4_tomat_optB.png',
        isCorrect: false,
      },
      {
        key: 'C',
        text: '',
        imageUrl: '/assets/bindo_sembagi/bab4_tomat_optC.png',
        isCorrect: false,
      },
      {
        key: 'D',
        text: '',
        imageUrl: '/assets/bindo_sembagi/bab4_tomat_optD.png',
        isCorrect: false,
      },
    ],
  },
  {
    chapterOrder: 4,
    subchapter: 'Menyusun Ringkasan / Ikhtisar Bacaan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Mengonsumsi makanan bergizi secara teratur menjadi fondasi dalam menjaga kesehatan tubuh. Makanan yang bergizi juga dapat memperkuat sistem kekebalan tubuh. Makanan yang bergizi juga melindungi organ vital dari risiko penyakit kronis. Pemenuhan gizi yang seimbang turut mendukung fungsi otak dan menjaga berat badan tetap ideal. Oleh karena itu, penerapan pola makan sehat dan bernutrisi sangat penting untuk menunjang daya tahan tubuh dan kualitas hidup secara keseluruhan.',
    promptText: 'Ikhtisar dari paragraf tersebut adalah ….',
    explanation:
      'Pilihan A, B, dan D tidak mencakup/mengikat semua pernyataan. Pilihan C merangkum gagasan utama paragraf secara ringkas dan menyeluruh.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Makanan bergizi hanya berfungsi menjaga berat badan dan fungsi otak.', isCorrect: false },
      { key: 'B', text: 'Penyakit kronis dapat dicegah hanya dengan menghindari makanan berlemak.', isCorrect: false },
      { key: 'C', text: 'Makanan bergizi penting untuk meningkatkan kesehatan dan daya tahan tubuh.', isCorrect: true },
      { key: 'D', text: 'Daya tahan tubuh sepenuhnya ditentukan oleh asupan vitamin dan mineral.', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 5: ALUR DAN BAGAN DALAM TEKS CERITA (PDF I.B.4 · Hal. 19–21) — 1 Soal
  // ============================================================================
  {
    chapterOrder: 5,
    subchapter: 'Memetakan Peristiwa Cerita ke dalam Bagan Alur',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Kisah Si Kucing dan Tikus Kecil\n\nDahulu, ada seekor kucing besar bernama Jaka. Jaka sangat sombong dan suka meremehkan hewan lain. Ia selalu mengejek hewan-hewan kecil di hutan.\n\nSuatu hari, Jaka terjebak di dalam lubang dalam. Kakinya terluka dan ia tidak bisa keluar. Jaka mengeong keras meminta tolong kepada siapa pun.\n\nTidak lama kemudian, datanglah seekor tikus kecil. Tikus itu adalah hewan yang sering diejek Jaka. Jaka merasa malu dan takut tikus itu pergi.\n\nNamun, tikus kecil tidak pendendam sama sekali. Ia justru mendekat dan menggigit tali jebakan itu. Dengan giginya yang tajam, tikus berhasil memotong tali tersebut. Jaka akhirnya bisa keluar dari lubang yang gelap.\n\nJaka sangat terkejut melihat kebaikan hati si tikus. Ia merasa sangat menyesal atas perbuatannya selama ini.\n\nSejak hari itu, ia menjadi kucing yang ramah dan suka menolong. Jaka dan tikus kecil pun bersahabat baik.',
    promptText: 'Bagan manakah yang sesuai dengan alur cerita pada teks tersebut?',
    explanation:
      'Bagan alur cerita yang runtut terdiri dari: (1) Pengenalan: tokoh Jaka memiliki sifat sombong dan suka mengejek; (2) Munculnya konflik: Jaka terjebak di dalam lubang dan ditolong oleh tikus kecil; (3) Puncak konflik (klimaks): Jaka merasa sangat malu, tersadar, dan menyesal; (4) Penyelesaian: Jaka berubah menjadi ramah, suka menolong, dan bersahabat dengan tikus kecil.',
    isPracticeQuestion: true,
    options: [
      {
        key: 'A',
        text: 'Jaka sombong dan suka mengejek → Jaka terjebak dan ditolong tikus → Jaka merasa menyesal → Jaka berubah ramah dan bersahabat dengan tikus.',
        isCorrect: true,
      },
      {
        key: 'B',
        text: 'Jaka sombong dan suka mengejek → Jaka merasa menyesal → Jaka terjebak dan ditolong tikus → Jaka berubah ramah dan bersahabat dengan tikus.',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Jaka sombong dan suka mengejek → Jaka terjebak dan ditolong tikus → Jaka berubah ramah dan bersahabat dengan tikus → Jaka merasa menyesal.',
        isCorrect: false,
      },
      {
        key: 'D',
        text: 'Jaka terjebak dan ditolong tikus → Jaka sombong dan suka mengejek → Jaka berubah ramah dan bersahabat dengan tikus → Jaka merasa menyesal.',
        isCorrect: false,
      },
    ],
  },

  // ============================================================================
  // BAB 6: IDE POKOK / FOKUS UTAMA TEKS (PDF II.A.1 · Hal. 22–23) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 6,
    subchapter: 'Letak Kalimat Utama dan Cara Menyimpulkan Ide Pokok',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Membersihkan karang gigi dapat mencegah penyakit gusi dan gigi berlubang. Selain itu, membersihkan karang gigi dapat menghilangkan bau mulut. Membersihkan karang gigi juga dapat membuat gigi tampak lebih cerah. Itulah, manfaat membersihkan karang gigi bagi kesehatan gigi dan mulut.',
    promptText:
      'Ide pokok paragraf tersebut adalah …. Tentukan ide pokok berikut Sesuai atau Tidak Sesuai berdasarkan paragraf tersebut!',
    explanation:
      'Paragraf ini berpola induktif dengan kalimat utama di akhir ("Itulah, manfaat membersihkan karang gigi bagi kesehatan gigi dan mulut"). Pernyataan 1 dan 2 hanya merupakan kalimat penjelas.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'membersihkan karang gigi mencegah penyakit gusi dan gigi berlubang.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'membersihkan karang gigi dapat menghilangkan bau mulut',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'manfaat membersihkan karang gigi bagi kesehatan gigi dan mulut',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  {
    chapterOrder: 6,
    subchapter: 'Letak Kalimat Utama dan Cara Menyimpulkan Ide Pokok',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Bunga lengkap mempunyai kelopak dan mahkota, benang sari, serta putik yang memiliki fungsi. Kelopak berfungsi untuk melindungi bagian dalam bunga, mahkota berfungsi menarik serangga. Benang sari menghasilkan serbuk sari untuk penyerbukan. Putik berfungsi menerima serbuk sari sehingga terjadi pembuahan.',
    promptText: 'Ide pokok paragraf tersebut adalah ….',
    explanation:
      'Ide pokok pada paragraf deduktif tersebut diambil dari kata-kata kunci pada kalimat pertama, yaitu fungsi bagian-bagian bunga lengkap.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'manfaat putik untuk pembuahan', isCorrect: false },
      { key: 'B', text: 'fungsi kelopak dan mahkota bunga', isCorrect: false },
      { key: 'C', text: 'fungsi bagian-bagian bunga lengkap', isCorrect: true },
      { key: 'D', text: 'fungsi benang sari pada bunga lengkap', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 7: GAGASAN PENDUKUNG DALAM TEKS (PDF II.A.2 · Hal. 23–26) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 7,
    subchapter: 'Ciri-Ciri dan Cara Menentukan Gagasan Pendukung',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Menabung memiliki beberapa manfaat. Menabung dapat membangun kebiasaan hemat dan disiplin diri. Kegiatan ini juga dapat mempersiapkan kebutuhan dana darurat. Selain itu, dengan menabung dapat mempersiapkan kebutuhan di masa depan.',
    promptText:
      'Gagasan pendukung paragraf tersebut adalah …. Tentukan gagasan pendukung berikut Sesuai atau Tidak Sesuai berdasarkan paragraf tersebut!',
    explanation:
      'Pernyataan 1 ("Beberapa manfaat menabung") merupakan ide pokok, bukan gagasan pendukung. Pernyataan ke-2 dan ke-3 merupakan gagasan pendukung yang merinci manfaat menabung.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Beberapa manfaat menabung',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Membangun kebiasaan hemat dan disiplin diri',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Mempersiapkan kebutuhan masa depan',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  {
    chapterOrder: 7,
    subchapter: 'Ciri-Ciri dan Cara Menentukan Gagasan Pendukung',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Kupu-kupu mengalami metamorfosis sempurna. Kupu-kupu akan bertelur. Selanjutnya telur menetas menjadi ulat. Tak lama kemudian, ulat berubah bentuk menjadi kepompong. Kepompong berubah bentuk menjadi kupu-kupu yang indah.',
    promptText:
      'Apa saja gagasan pendukung paragraf tersebut? (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Pernyataan "metamorfosis sempurna kupu-kupu" merupakan gagasan pokok, sedangkan "kupu-kupu bertelur" dan "ulat berubah bentuk menjadi kepompong" merupakan gagasan pendukung.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'metamorfosis sempurna kupu-kupu', isCorrect: false },
      { key: 'B', text: 'kupu-kupu bertelur', isCorrect: true },
      { key: 'C', text: 'ulat berubah bentuk menjadi kepompong', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 8: SIFAT TOKOH, PERUBAHAN WATAK & RELEVANSI CERITA (PDF Hal. 26–33) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 8,
    subchapter: 'Sifat Tokoh dan Perubahannya dalam Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Kisah Si Kucing dan Tikus Kecil\n\nDahulu, ada seekor kucing besar bernama Jaka. Jaka sangat sombong dan suka meremehkan hewan lain. Ia selalu mengejek hewan-hewan kecil di hutan.\n\nSuatu hari, Jaka terjebak di dalam lubang dalam. Kakinya terluka dan ia tidak bisa keluar. Jaka mengeong keras meminta tolong kepada siapa pun.\n\nTidak lama kemudian, datanglah seekor tikus kecil. Tikus itu adalah hewan yang sering diejek Jaka. Jaka merasa malu dan takut tikus itu pergi.\n\nNamun, tikus kecil tidak pendendam sama sekali. Ia justru mendekat dan menggigit tali jebakan itu. Dengan giginya yang tajam, tikus berhasil memotong tali tersebut. Jaka akhirnya bisa keluar dari lubang yang gelap.\n\nJaka sangat terkejut melihat kebaikan hati si tikus. Ia merasa sangat menyesal atas perbuatannya selama ini.\n\nSejak hari itu, ia menjadi kucing yang ramah dan suka menolong. Jaka dan tikus kecil pun bersahabat baik.',
    promptText: 'Bagaimana perubahan sikap Jaka setelah terjebak di dalam lubang?',
    explanation:
      'Di awal cerita dijelaskan bahwa Jaka sombong dan suka meremehkan hewan lain. Setelah ditolong oleh tikus kecil, ia merasa menyesal dan sikapnya berubah menjadi kucing yang ramah dan suka menolong.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Pendendam berubah menjadi ramah.', isCorrect: false },
      { key: 'B', text: 'Pendendam berubah menjadi suka menolong.', isCorrect: false },
      { key: 'C', text: 'Ramah dan bersahabat berubah menjadi sombong.', isCorrect: false },
      { key: 'D', text: 'Sombong berubah menjadi ramah dan suka menolong.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Menilai Relevansi Peristiwa Cerita dengan Kehidupan Sehari-hari',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Kisah Si Kucing dan Tikus Kecil\n\nDahulu, ada seekor kucing besar bernama Jaka. Jaka sangat sombong dan suka meremehkan hewan lain. Ia selalu mengejek hewan-hewan kecil di hutan.\n\nSuatu hari, Jaka terjebak di dalam lubang dalam. Kakinya terluka dan ia tidak bisa keluar. Jaka mengeong keras meminta tolong kepada siapa pun.\n\nTidak lama kemudian, datanglah seekor tikus kecil. Tikus itu adalah hewan yang sering diejek Jaka. Jaka merasa malu dan takut tikus itu pergi.\n\nNamun, tikus kecil tidak pendendam sama sekali. Ia justru mendekat dan menggigit tali jebakan itu. Dengan giginya yang tajam, tikus berhasil memotong tali tersebut. Jaka akhirnya bisa keluar dari lubang yang gelap.\n\nJaka sangat terkejut melihat kebaikan hati si tikus. Ia merasa sangat menyesal atas perbuatannya selama ini.\n\nSejak hari itu, ia menjadi kucing yang ramah dan suka menolong. Jaka dan tikus kecil pun bersahabat baik.',
    promptText:
      'Apa yang dilakukan Sela agar tidak merasa sombong berdasarkan pengalaman cerita Jaka? Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan isi teks!',
    explanation:
      'Jaka akhirnya sadar bahwa Tikus Kecil memiliki kelebihan gigi tajam untuk memotong tali, lalu menyesali kesombongannya dan menjadi ramah kepada siapa pun. Sebaliknya, membantu teman hanya jika teman memiliki kekuatan lebih justru mencerminkan kesombongan dan sifat pilih-pilih teman.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Menyadari setiap orang memiliki kelebihan serta keahliannya masing-masing.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menyesali perbuatan buruk yang pernah dilakukannya dan memperbaiki perbuatan tersebut.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Membantu teman, jika teman tersebut memiliki kekuatan yang lebih dari kita.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Menyimpulkan Sifat atau Karakter Tokoh beserta Petunjuknya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Kancil dan Burung Pipit yang Terluka\n\nPagi itu, Kancil berjalan menyusuri tepi hutan. Ia melihat seekor Burung Pipit tergeletak di bawah pohon. Salah satu sayap Burung Pipit tampak terluka. Burung itu kesulitan untuk terbang kembali ke sarangnya.\n\nKancil segera menghampiri Burung Pipit. Ia bertanya tentang kejadian yang dialaminya. Burung Pipit bercerita bahwa dirinya terjatuh ketika menghindari ranting yang patah. Kancil kemudian mencari daun lebar untuk melindungi Burung Pipit dari panas matahari.\n\nTidak lama kemudian, Kancil bertemu Kura-Kura. Kancil meminta bantuan Kura-Kura untuk membawa Burung Pipit ke tempat yang lebih aman. Kura-Kura bersedia membantu meskipun langkahnya lambat. Mereka bekerja sama mengantarkan Burung Pipit ke rumah Tupai yang berada dekat pohon besar.\n\nTupai dikenal pandai merawat hewan yang terluka. Ia segera membantu Burung Pipit beristirahat. Setelah itu, Kancil dan Kura-Kura berpamitan. Burung Pipit mengucapkan terima kasih atas pertolongan mereka.\n\nBeberapa hari kemudian, Burung Pipit kembali dapat terbang. Ia menemui Kancil dan Kura-Kura untuk mengucapkan terima kasih. Sejak saat itu, mereka semakin akrab. Mereka menyadari bahwa membantu sesama membuat kehidupan di hutan menjadi lebih baik.',
    promptText:
      'Kesimpulan karakter tokoh Kancil dan Kura-Kura dalam cerita tersebut adalah keduanya ….',
    explanation:
      'Kancil dan Kura-Kura menunjukkan kepedulian melalui tindakan nyata menolong Burung Pipit yang terluka serta mau bekerja sama meskipun memiliki kemampuan berbeda.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'memiliki kemampuan yang sama', isCorrect: false },
      { key: 'B', text: 'ingin mendapatkan pujian dari Tupai', isCorrect: false },
      { key: 'C', text: 'takut menghadapi kesulitan di dalam hutan', isCorrect: false },
      { key: 'D', text: 'memiliki kepedulian dan mau bekerja sama', isCorrect: true },
    ],
  },
  {
    chapterOrder: 8,
    subchapter: 'Menyimpulkan Sifat atau Karakter Tokoh beserta Petunjuknya',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Semut dan Belalang yang Kelaparan\n\nPada musim panas, Semut sibuk mengumpulkan makanan. Setiap hari, ia membawa biji-bijian ke sarangnya. Sementara itu, Belalang menghabiskan waktunya dengan bernyanyi dan bermain. Belalang beberapa kali mengajak Semut beristirahat.\n\nSemut menjawab dengan ramah, "Aku ingin bersenang-senang juga. Namun, persediaan makanan perlu disiapkan sebelum musim hujan."\n\nBelalang hanya tertawa mendengar nasihat tersebut. Ia merasa musim hujan masih lama. Karena itu, ia tidak pernah mengumpulkan makanan.\n\nBeberapa minggu kemudian, hujan turun hampir setiap hari. Belalang kesulitan mencari makanan. Ia kemudian mendatangi sarang Semut untuk meminta bantuan.\n\nSemut menyambut Belalang dengan baik. Ia memberikan sebagian makanannya. Semut juga mengajak Belalang belajar menyiapkan persediaan untuk masa mendatang. Belalang merasa bersyukur dan berjanji mengubah kebiasaannya.',
    promptText:
      'Pilihlah semua pernyataan yang menunjukkan karakter tokoh dalam cerita! (Jawaban benar lebih dari satu)',
    explanation:
      'Pernyataan A dan B sesuai dengan tindakan tokoh (Semut rajin mengumpulkan makanan dan suka menolong; Belalang santai bernyanyi serta kurang mempersiapkan diri). Pernyataan C tidak sesuai karena Semut justru ramah dan peduli.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Semut memiliki sifat rajin dan suka menolong.', isCorrect: true },
      { key: 'B', text: 'Belalang memiliki sifat santai dan kurang mempersiapkan diri.', isCorrect: true },
      { key: 'C', text: 'Semut memiliki sifat sombong dan tidak peduli terhadap teman.', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 9: INFERENSI & NILAI-NILAI DALAM TEKS DAN PUISI (PDF II.A.6 · Hal. 33–38) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 9,
    subchapter: 'Menyusun Inferensi dan Membedakan Informasi Tersurat–Tersirat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Hujan di Tanah Kering\n\nLangit kelabu menutup mentari,\nTetes hujan membasahi bumi.\nTanah yang retak kembali basah,\nDaun yang layu mulai merekah.\n\nPetani tersenyum memandang sawah,\nAir mengalir memenuhi tanah.\nBurung bernyanyi di dahan tinggi,\nAlam kembali berseri-seri.',
    promptText:
      'Simpulan yang paling tepat berdasarkan isi puisi tersebut adalah hujan membawa ….',
    explanation:
      'Isi puisi menggambarkan bahwa hujan membuat alam kembali berseri-seri (keindahan bagi alam) dan membuat petani tersenyum memandang sawahnya (kebahagiaan bagi petani).',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'keindahan bagi alam dan kebahagiaan bagi petani', isCorrect: true },
      { key: 'B', text: 'kesejukan bagi udara dan keindahan bagi lingkungan', isCorrect: false },
      { key: 'C', text: 'kesegaran bagi lingkungan dan alam indah berseri-seri', isCorrect: false },
      { key: 'D', text: 'kehidupan bagi tumbuhan dan keceriaan bagi hewan', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'Menyusun Inferensi dan Membedakan Informasi Tersurat–Tersirat',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Pagi di Desa\n\nMentari muncul di balik bukit,\nCahayanya menyentuh sawah menghijau.\nPetani melangkah membawa cangkul,\nBersiap bekerja dengan penuh semangat.\n\nBurung berkicau di antara dahan,\nAngin berembus menyapa dedaunan.\nAnak-anak berjalan menuju sekolah,\nMenyambut hari dengan penuh harapan.',
    promptText:
      'Simpulan yang paling tepat berdasarkan isi puisi tersebut adalah pagi menghadirkan ….',
    explanation:
      'Puisi menggambarkan suasana pagi di desa melalui dua kegiatan utama manusia: petani bersiap bekerja dan anak-anak berjalan menuju sekolah untuk belajar.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'kesibukan warga dalam bekerja dan belajar', isCorrect: true },
      { key: 'B', text: 'keindahan alam dan kesejukan udara desa', isCorrect: false },
      { key: 'C', text: 'semangat petani dan keceriaan anak sekolah', isCorrect: false },
      { key: 'D', text: 'suasana tenteram dan keindahan lingkungan desa', isCorrect: false },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'Menyimpulkan Jenis-Jenis Nilai dalam Puisi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Sahabat di Kala Hujan\n\nSaat hujan membasahi jalan,\nKulihat teman berjalan sendirian.\nKubuka payung, kubagi tempat,\nAgar langkahnya terasa hangat.\n\nTak perlu hadiah untuk berbagi,\nTak perlu pujian untuk peduli.\nSebab kebaikan tumbuh bermakna,\nSaat dilakukan dengan tulus hati.',
    promptText: 'Nilai yang paling menonjol dalam puisi tersebut adalah ….',
    explanation:
      'Puisi menunjukkan kepedulian kepada teman dengan berbagi payung secara tulus hati, sehingga nilai yang paling tepat adalah nilai sosial tentang kepedulian terhadap sesama.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Nilai budaya tentang tradisi masyarakat.', isCorrect: false },
      { key: 'B', text: 'Nilai agama tentang kewajiban beribadah.', isCorrect: false },
      { key: 'C', text: 'Nilai pendidikan tentang semangat belajar.', isCorrect: false },
      { key: 'D', text: 'Nilai sosial tentang kepedulian terhadap sesama.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 9,
    subchapter: 'Menyimpulkan Jenis-Jenis Nilai dalam Puisi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Sungai di Kampungku\n\nDahulu air mengalir jernih,\nIkan berenang dengan riang.\nKini sampah memenuhi sungai,\nAir keruh mengusik kehidupan.\n\nWahai manusia, bukalah mata,\nJangan biarkan alam terluka.\nRawat sungai sepanjang masa,\nAgar kehidupan tetap terjaga.',
    promptText: 'Nilai yang paling tepat berdasarkan puisi tersebut adalah ….',
    explanation:
      'Puisi mengajak manusia menjaga kebersihan sungai dan tidak membiarkan alam terluka, sehingga nilai yang tepat adalah nilai lingkungan tentang menjaga kebersihan alam.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Nilai ekonomi tentang pemanfaatan sungai.', isCorrect: false },
      { key: 'B', text: 'Nilai budaya tentang kehidupan masyarakat.', isCorrect: false },
      { key: 'C', text: 'Nilai pendidikan tentang pentingnya membaca.', isCorrect: false },
      { key: 'D', text: 'Nilai lingkungan tentang menjaga kebersihan alam.', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 10: SUBSTANSI & RELEVANSI ISI TEKS (PDF II.A.7–8 · Hal. 38–42) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 10,
    subchapter: 'Menyimpulkan Isi atau Substansi dalam Teks',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Bencana Kebakaran Hutan dan Lahan\n\nBencana kebakaran hutan dan lahan sering terjadi pada saat musim kemarau panjang. Asap tebal akibat kebakaran tersebut dapat mengganggu kesehatan seluruh warga sekitar. Banyak warga mengalami penyakit pernapasan. Selain itu aktivitas sekolah juga terpaksa dihentikan demi keselamatan para murid. Petugas pemadam kebakaran terus bekerja keras untuk memadamkan kobaran api di hutan.\n\nMasyarakat diimbau untuk tidak membuka lahan baru dengan cara dibakar. Ulah manusia yang tidak bertanggung jawab menjadi penyebab utama bencana ini. Pemerintah memberikan sanksi yang sangat tegas kepada pelaku pembakaran liar tersebut. Kerja sama semua pihak sangat dibutuhkan untuk mencegah bencana ini terulang lagi. Hutan yang lestari akan memberikan manfaat yang sangat besar bagi kehidupan bersama.\n\nPendidikan mengenai pentingnya menjaga hutan perlu diberikan sejak dini. Anak-anak harus diajarkan untuk menyayangi lingkungan hidup yang ada di sekeliling mereka. Menjaga kelestarian alam merupakan tugas penting bagi kita semua. Mari kita jaga hutan agar udara tetap bersih!',
    promptText: 'Hal apa yang perlu dilakukan untuk mencegah dampak buruk kebakaran hutan?',
    explanation:
      'Kesimpulan bacaan tersebut adalah kebakaran hutan yang berdampak buruk perlu dicegah melalui kesadaran dan kerja sama bersama. Pilihan A, B, dan C terlalu terbatas atau tidak sesuai konteks keseluruhan teks.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'menyerahkan semua tanggung jawab kepada petugas pemadam', isCorrect: false },
      { key: 'B', text: 'menghentikan seluruh kegiatan masyarakat di luar rumah', isCorrect: false },
      { key: 'C', text: 'melarang anak-anak untuk mendekati pusat kebakaran', isCorrect: false },
      { key: 'D', text: 'meningkatkan kesadaran dan kerja sama masyarakat', isCorrect: true },
    ],
  },
  {
    chapterOrder: 10,
    subchapter: 'Menyusun Kesimpulan untuk Menentukan Relevansi Isi dalam Teks',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Pentingnya Memilah Sampah Sekolah\n\nKebiasaan memilah sampah rumah tangga sangat penting untuk kelestarian lingkungan kita semua. Sampah jenis organik dapat diolah kembali menjadi pupuk kompos yang sangat berguna. Pupuk alami tersebut bisa memelihara tanaman agar tumbuh dengan jauh lebih subur. Sementara itu sampah anorganik seperti plastik dapat didaur ulang menjadi benda berguna.\n\nKegiatan pemilahan sampah ini juga mampu mengurangi penumpukan di lokasi tempat pembuangan. Penumpukan sampah yang dibiarkan terus menerus akan menimbulkan berbagai macam sumber penyakit. Udara kotor dari tumpukan sampah juga sangat berbahaya bagi kesehatan tubuh manusia. Oleh sebab itu anak sekolah harus diajarkan memilah sampah sejak usia dini.\n\nKebiasaan baik tersebut dapat diterapkan secara langsung di dalam lingkungan area sekolah. Siswa dapat menyediakan tempat sampah terpisah berdasarkan jenis dari limbah barang bekas. Langkah kecil ini merupakan bentuk nyata kepedulian terhadap kelestarian alam daerah sekitar. Seluruh warga sekolah diharapkan dapat menjalankan aksi kebersihan ini secara lebih konsisten. Lingkungan sekolah yang selalu bersih akan membuat suasana belajar terasa sangat nyaman. Mari kita selalu menjaga kebersihan lingkungan demi menciptakan masa depan lebih indah.',
    promptText: 'Mengapa memilah sampah sangat penting diterapkan di sekolah?',
    explanation:
      'Pilihan B merupakan kesimpulan yang relevan dengan seluruh isi bacaan, karena teks menjelaskan bahwa memilah sampah berguna untuk mengurangi penumpukan limbah, mencegah bahaya penyakit, serta menciptakan lingkungan belajar yang nyaman.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Karena sampah plastik hanya didaur ulang jika dikumpulkan oleh siswa di sekolah.', isCorrect: false },
      { key: 'B', text: 'Karena kegiatan tersebut dapat mencegah penyakit, mengurangi limbah, dan membuat belajar nyaman.', isCorrect: true },
      { key: 'C', text: 'Karena tempat pembuangan sampah akhir sudah tidak mampu menampung sampah warga.', isCorrect: false },
      { key: 'D', text: 'Karena pupuk kompos dapat dijual untuk menambah dana sekolah.', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 11: UNSUR INTRINSIK, PERASAAN & SIFAT TOKOH (PDF II.A.9–10 · Hal. 42–45) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 11,
    subchapter: 'Menyusun Kesimpulan Berdasarkan Unsur Intrinsik dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Pelajaran Berharga untuk Rani\n\nRani sangat suka merawat tanaman bunga mawar di halaman rumahnya. Setiap sore hari ia selalu menyiram tanaman tersebut dengan tekun. Suatu hari Rani terburu-buru pergi bermain bersama teman-temannya di taman. Ia lupa mengunci pagar depan rumah dengan rapat dan benar. Seekor ayam tetangga masuk ke halaman dan merusak pot bunga. Pot bunga mawar kesayangan Rani pecah dan tanahnya menjadi berantakan.\n\nRani merasa sangat sedih dan menyesal saat melihat kejadian tersebut. Ia menyadari bahwa kecerobohannya telah merugikan diri sendiri dan tanaman. Rani segera membersihkan pecahan pot dan merapikan kembali tanahnya. Ia memindahkan tanaman mawar itu ke dalam wadah yang baru.\n\nSetelah kejadian itu Rani selalu memeriksa kuncian pagar sebelum pergi. Kecerobohan Rani membuatnya belajar untuk menjadi anak yang lebih bertanggung jawab. Sekarang halaman rumah Rani kembali terlihat indah dan rapi seperti semula. Pengalaman berharga tersebut menjadi pelajaran sangat penting bagi kehidupan Rani. Pembiasaan positif ini membuat orang tua Rani merasa bangga padanya. Lingkungan rumah yang aman membuat semua tanaman tumbuh dengan subur.',
    promptText: 'Peristiwa apa yang membuat Rani menjadi lebih bertanggung jawab?',
    explanation:
      'Dalam bacaan disebutkan bahwa kelalaian Rani yang lupa mengunci pagar membuat ayam tetangga masuk dan merusak pot bunga mawar kesayangannya. Kejadian tersebut menyadarkannya dan mendorongnya berubah menjadi anak yang lebih bertanggung jawab.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Teman-teman Rani menolak diajak bermain bersama di taman.', isCorrect: false },
      { key: 'B', text: 'Ayam tetangga memakan seluruh daun tanaman mawar hingga layu.', isCorrect: false },
      { key: 'C', text: 'Pot bunga mawarnya rusak akibat kecerobohannya lupa mengunci pagar.', isCorrect: true },
      { key: 'D', text: 'Orang tua Rani memberikan teguran keras karena ia malas menyiram tanaman.', isCorrect: false },
    ],
  },
  {
    chapterOrder: 11,
    subchapter: 'Menyimpulkan Perasaan dan Sifat Tokoh dalam Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Kebaikan Kiku si Kura-Kura\n\nTupi si tupai kecil melompat gembira di atas dahan pohon. Ia membawa kantong berisi buah beri segar untuk bekal makan siang. Tiba-tiba angin kencang berembus dan menggoyangkan ranting pohon dengan sangat kuat. Kantong makanan milik Tupi terlepas lalu jatuh ke dasar sungai. Tupi menundukkan kepala sambil menangis sedih di tepi sungai itu. Ia merasa sangat panik karena tidak bisa berenang mengambil buahnya.\n\nKiku si kura-kura melihat Tupi yang sedang bersedih di sana. Tanpa ragu Kiku langsung berenang menuju ke tengah aliran sungai. Ia mengambil kantong buah beri itu menggunakan mulutnya secara perlahan. Kiku menyerahkan kantong makanan itu kembali kepada Tupi dengan senyuman. Tupi merasa lega dan mengucapkan terima kasih kepada sahabat baiknya. Kiku senang bisa membantu temannya yang sedang berada dalam kesulitan. Sejak hari itu Tupi belajar untuk lebih berhati-hati saat berjalan. Kiku selalu bersiap membantu siapa pun yang membutuhkan pertolongan di hutan. Keharmonisan hidup di antara mereka membuat suasana hutan semakin damai.',
    promptText:
      'Bagaimana perasaan Tupi saat kantong makanannya jatuh ke sungai? (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Pada paragraf pertama dijelaskan bahwa Tupi menundukkan kepala sambil menangis sedih dan merasa sangat panik karena ia tidak bisa berenang mengambil buahnya yang tercebur.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Marah.', isCorrect: false },
      { key: 'B', text: 'Sedih.', isCorrect: true },
      { key: 'C', text: 'Panik.', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 12: PERUBAHAN OBJEK, KARAKTER, PERBEDAAN & LATAR (PDF II.B · Hal. 46–52) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 12,
    subchapter: 'Menyimpulkan Perubahan Objek dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Di sudut ruang kelas, tersimpan sebuah meja kayu jati milik Pak Guru yang sudah tampak usang dan berdebu karena bertahun-tahun diletakkan di dekat jendela yang sering terkena panas dan hujan ringan. Kayunya sudah mulai rapuh di beberapa bagian dan warnanya pun memudar.\n\nMenjelang perpisahan sekolah, para pengurus kelas berinisiatif untuk memperbaiki meja tersebut sebagai kenang-kenangan. Mereka memanggil seorang tukang kayu untuk memperkuat bagian yang rapuh, lalu mengampelas permukaannya hingga halus. Setelah itu, meja tersebut dicat ulang dengan warna cokelat tua yang mengilap dan diberi pelapis anti-rayap. Kini, meja tua itu tampak seperti baru kembali dan menghiasi ruang guru dengan sangat anggun.',
    promptText:
      'Bagaimana perubahan kondisi fisik meja kayu jati milik Pak Guru dari awal cerita hingga akhir teks?',
    explanation:
      'Berdasarkan paragraf pertama, kondisi awal meja tampak usang, berdebu, rapuh, dan warnanya memudar. Setelah diperbaiki tukang kayu (diperkuat, diampelas, dicat ulang cokelat tua, dan dilapisi anti-rayap), meja kini tampak seperti baru kembali, kuat, dan mengilap.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Dari meja yang kokoh dan mengilap berubah menjadi meja usang yang penuh debu di ruang kelas.', isCorrect: false },
      { key: 'B', text: 'Dari meja yang usang, rapuh, dan memudar berubah menjadi meja yang tampak seperti baru, kuat, dan mengilap.', isCorrect: true },
      { key: 'C', text: 'Dari meja baru berwarna cokelat tua berubah menjadi meja yang rusak akibat terkena hujan di dekat jendela.', isCorrect: false },
      { key: 'D', text: 'Dari meja yang dicat ulang oleh tukang kayu berubah menjadi meja yang rapuh dan dibiarkan di sudut ruangan.', isCorrect: false },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Menyimpulkan Perubahan Karakter atau Watak Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Dika dikenal sebagai anak yang sangat egois dan sombong di kelasnya. Ia tidak pernah mau meminjamkan alat tulisnya kepada teman-teman dan selalu membanggakan prestasi nilai ulangannya yang selalu mendapat peringkat pertama. Suatu hari, Dika jatuh sakit dan harus izin tidak masuk sekolah selama seminggu penuh. Selama ia di rumah, ia tertinggal banyak materi pelajaran dan tugas-tugas penting.\n\nTanpa diduga, teman-teman sekelas yang dahulu sering ia abaikan datang berkunjung ke rumahnya. Mereka membawakan catatan pelajaran, menjelaskan materi yang belum ia pahami, bahkan membawakan buah tangan. Merasa terharu atas kebaikan dan ketulusan teman-temannya, air mata Dika berlinang. Sejak hari itu, sikap Dika berubah drastis; ia menjadi anak yang ramah, suka membantu teman yang kesulitan belajar, dan tidak pernah lagi bersikap sombong.',
    promptText:
      'Bagaimana perubahan karakter atau watak tokoh Dika dari awal cerita hingga akhir teks?',
    explanation:
      'Pada awal cerita Dika digambarkan sebagai anak yang egois dan sombong. Titik balik terjadi saat Dika sakit dan mendapat ketulusan teman-teman sekelas yang dulu ia abaikan, sehingga wataknya berubah drastis menjadi ramah serta suka menolong.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Dari anak yang pemalu dan pendiam berubah menjadi anak yang sangat cerdas di kelas.', isCorrect: false },
      { key: 'B', text: 'Dari anak yang rajin belajar berubah menjadi anak yang malas setelah dibantu teman-temannya.', isCorrect: false },
      { key: 'C', text: 'Dari anak yang suka menolong teman berubah menjadi anak yang sombong ketika sakit.', isCorrect: false },
      { key: 'D', text: 'Dari anak yang sombong dan egois berubah menjadi anak yang ramah serta suka menolong.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Menyimpulkan Perbedaan Informasi dan Perubahan Latar dalam Teks',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage:
      'Teks 1: Program Makan Siang Sehat Sekolah yang diuji coba di SD Merdeka pada awal tahun ajaran ini menggunakan sistem katering terpusat. Pemerintah daerah menyediakan seluruh menu makanan dari dapur utama kota, yang kemudian didistribusikan ke setiap sekolah menggunakan mobil box khusus dalam wadah plastik sekali pakai.\n\nTeks 2: Sementara itu, uji coba program makan siang di SD Harapan Bangsa menerapkan konsep pemberdayaan kantin lokal. Pihak sekolah bekerja sama langsung dengan para ibu PKK dan pedagang sekitar untuk memasak makanan segar di dapur sekolah. Penyajiannya pun menggunakan piring dan gelas kaca reusable yang ramah lingkungan.',
    promptText:
      'Apa perbedaan informasi yang paling menonjol antara Teks 1 dan Teks 2 terkait pelaksanaan program makan siang?',
    explanation:
      'Berdasarkan Teks 1, pelaksanaan di SD Merdeka menggunakan katering terpusat dari dapur utama kota dan wadah plastik sekali pakai. Berdasarkan Teks 2, pelaksanaan di SD Harapan Bangsa memberdayakan kantin lokal/ibu PKK dengan piring dan gelas kaca reusable yang ramah lingkungan.',
    isPracticeQuestion: true,
    options: [
      {
        key: 'A',
        text: 'Teks 1 membahas makanan sehat dari katering terpusat dengan wadah plastik, sedangkan Teks 2 membahas makanan dari kantin lokal/ibu PKK dengan wadah ramah lingkungan.',
        isCorrect: true,
      },
      {
        key: 'B',
        text: 'Teks 1 membahas program makan siang di SD Harapan Bangsa, sedangkan Teks 2 membahas program di SD Merdeka.',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Teks 1 menggunakan piring kaca yang ramah lingkungan, sedangkan Teks 2 menggunakan mobil box khusus sekali pakai.',
        isCorrect: false,
      },
      {
        key: 'D',
        text: 'Teks 1 dikelola oleh pedagang sekitar sekolah, sedangkan Teks 2 dikelola langsung oleh pemerintah pusat.',
        isCorrect: false,
      },
    ],
  },
  {
    chapterOrder: 12,
    subchapter: 'Menyimpulkan Perbedaan Informasi dan Perubahan Latar dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Pagi hari yang cerah di halaman sekolah dipenuhi suara tawa riang anak-anak yang sedang berbaris rapi untuk mengikuti upacara bendera. Suasana terasa sangat khidmat ketika sang Saka Merah Putih mulai dikibarkan diiringi lagu kebangsaan.\n\nMenjelang sore hari, suasana di tempat yang sama berubah drastis. Hujan deras disertai angin kencang melanda halaman sekolah. Suasana menjadi sepi, tegang, dan mencekam karena genangan air mulai meninggi, membuat para guru sibuk mengamankan barang-barang di ruang kelas.',
    promptText:
      'Bagaimana perubahan latar (waktu dan suasana) yang terjadi pada cerita tersebut dari bagian awal hingga akhir?',
    explanation:
      'Latar awal menunjukkan pagi hari dengan suasana cerah dan khidmat saat upacara bendera. Latar akhir bergeser menjadi sore hari dengan suasana tegang, sepi, dan mencekam akibat hujan deras dan angin kencang.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Dari latar pagi hari dengan suasana tenang dan mencekam berubah menjadi sore hari yang penuh tawa riang.', isCorrect: false },
      { key: 'B', text: 'Dari latar siang hari yang sepi berubah menjadi malam hari yang cerah dan menyenangkan.', isCorrect: false },
      { key: 'C', text: 'Dari latar pagi hari dengan suasana cerah dan khidmat berubah menjadi sore hari yang tegang akibat hujan deras.', isCorrect: true },
      { key: 'D', text: 'Dari latar sore hari yang penuh hujan berubah menjadi pagi hari yang dipenuhi kegiatan upacara bendera.', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 13: UNGKAPAN, PERIBAHASA, DAN MAJAS (PDF II.C · Hal. 52–56) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 13,
    subchapter: 'Ungkapan dan Peribahasa beserta Contohnya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Boni: "Aduh, bagaimana ini? Aku cuma berniat menutup pintunya, tapi kok malah lepas!"\nLani: (Berjalan mendekat) "Ada apa, Boni? Astaga, pintu lemarinya patah?"\nBoni: "Iya, Lani. Tolong jangan bilang ke Bu Ratna, ya? Aku takut dihukum. Kamu kan ketua kelas, tolong tutup mata saja buat kejadian kali ini. Pura-pura tidak tahu, ya?"\nLani: "Wah, tidak bisa begitu, Boni. Arti tutup mata itu kan membiarkan kesalahan atau pelanggaran terjadi begitu saja. Kalau aku tutup mata, masalah ini tidak akan selesai."\nBoni: "Tapi aku benar-benar tidak sengaja, Lani. Aku takut …."\nLani: "Jujur itu lebih baik, Boni. Daripada kita tutup mata dan nanti malah orang lain yang dituduh, lebih baik kita laporkan ke Bu Ratna dan jelaskan kejadian yang sebenarnya. Bu Ratna pasti menghargai kejujuranmu."\nBoni: (Menunduk, lalu menghela napas) "Kamu benar, Lani. Kita tidak boleh tutup mata atas kerusakan ini. Yuk, antar aku bicara ke Bu Ratna."\nLani: "Nah, begitu dong! Ayo, aku temani."',
    promptText:
      'Makna ungkapan tutup mata berdasarkan dialog yang diucapkan Lani dalam wacana tersebut adalah ….',
    explanation:
      'Ungkapan tutup mata berarti berpura-pura tidak tahu masalah yang terjadi atau membiarkan kesalahan berlalu begitu saja.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'berpura-pura tidak tahu masalah yang terjadi', isCorrect: true },
      { key: 'B', text: 'menyembunyikan mainan di dalam lemari', isCorrect: false },
      { key: 'C', text: 'memejamkan mata karena mengantuk', isCorrect: false },
      { key: 'D', text: 'menjaga rahasia kebaikan teman', isCorrect: false },
    ],
  },
  {
    chapterOrder: 13,
    subchapter: 'Ungkapan dan Peribahasa beserta Contohnya',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Siti berkata kepada semua teman, bahwa tidak ada satu pun yang menandingi kepandaiannya. Memang, Siti besar kepala.',
    promptText:
      'Berdasarkan ilustrasi tersebut, makna ungkapan yang tepat menggambarkan watak Siti adalah …. (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Ungkapan besar kepala bermakna sombong, angkuh, jemawa, dan congkak. Sedangkan kikir berarti pelit.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'congkak', isCorrect: true },
      { key: 'B', text: 'jemawa', isCorrect: true },
      { key: 'C', text: 'kikir', isCorrect: false },
    ],
  },

  // ============================================================================
  // BAB 14: RELEVANSI PERISTIWA DENGAN KEHIDUPAN SEHARI-HARI (PDF III.A · Hal. 57–62) — 4 Soal
  // ============================================================================
  {
    chapterOrder: 14,
    subchapter: 'Merefleksi Peristiwa dan Nilai Keteladanan dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Setiap pulang sekolah, Dimas selalu melihat seorang kakek pemulung yang kesusahan mendorong gerobak di jalan tanjakan dekat rumahnya. Awalnya, Dimas hanya memperhatikan dari kejauhan. Namun, setelah membaca kisah tentang pentingnya tolong-menolong di buku cerita kelas, keesokan harinya Dimas memutuskan untuk berlari kecil menghampiri Kakek tersebut dan ikut membantu mendorong gerobak sampai ke jalan yang datar.',
    promptText:
      'Perilaku Dimas pada cerita tersebut mencerminkan sikap dalam kehidupan sehari-hari yaitu ….',
    explanation:
      'Dimas merefleksikan isi bacaan tentang tolong-menolong ke dalam tindakan nyata di lingkungan sekitarnya dengan membantu kakek pemulung yang kesusahan.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'menolong orang lain yang sedang mengalami kesulitan', isCorrect: true },
      { key: 'B', text: 'menghindari pekerjaan berat agar cepat sampai rumah', isCorrect: false },
      { key: 'C', text: 'acuh tak acuh terhadap kesulitan orang lain di jalan', isCorrect: false },
      { key: 'D', text: 'mau membantu orang lain jika diberi imbalan uang', isCorrect: false },
    ],
  },
  {
    chapterOrder: 14,
    subchapter: 'Merefleksi Peristiwa dan Nilai Keteladanan dalam Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage:
      'Ki Hajar Dewantara adalah pahlawan pendidikan Indonesia. Beliau berasal dari keluarga bangsawan, namun beliau memilih hidup sederhana dan merakyat. Beliau sangat berani mengkritik pemerintah kolonial Belanda yang tidak adil melalui tulisan-tulisannya. Akibatnya, beliau pernah dibuang ke pengasingan. Meskipun menghadapi banyak kesulitan, beliau tidak pernah menyerah untuk mendirikan sekolah Taman Siswa agar anak-anak Indonesia bisa bersekolah dan menjadi pintar.',
    promptText:
      'Berdasarkan teks tersebut, manakah tindakan di kehidupan sehari-hari yang menunjukkan refleksi nilai keteladanan dari tokoh Ki Hajar Dewantara? (Pilihlah dua jawaban yang benar!)',
    explanation:
      'Pilihan 1 salah karena mencontek bukan teladan yang baik. Pilihan 2 dan 3 benar karena mencerminkan ketekunan belajar di tengah keterbatasan serta keberanian mengingatkan ketidakadilan seperti keteladanan Ki Hajar Dewantara.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'mencontek jawaban teman saat ujian', isCorrect: false },
      { key: 'B', text: 'tekun belajar meskipun fasilitas terbatas', isCorrect: true },
      { key: 'C', text: 'mengingatkan teman yang berbuat tidak adil', isCorrect: true },
    ],
  },
  {
    chapterOrder: 14,
    subchapter: 'Merefleksi Pengetahuan Baru dan Peristiwa Serupa Sehari-Hari',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Andi baru saja membaca sebuah artikel tentang manfaat sarapan pagi. Di dalam artikel tersebut dijelaskan bahwa sarapan memberikan energi bagi tubuh agar konsentrasi belajar meningkat. Sebaliknya, melewatkan sarapan bisa membuat tubuh lemas dan memicu rasa kantuk di kelas. Selama ini, Andi sering sengaja tidak sarapan karena takut terlambat ke sekolah.',
    promptText:
      'Berdasarkan teks tersebut, manakah tindakan berikut yang menunjukkan bahwa Andi telah merefleksikan pengetahuan baru tersebut dalam kehidupan sehari-hari? (Pilihan jawaban benar lebih dari satu)',
    explanation:
      'Pilihan 1 bukan refleksi perubahan perilaku kehidupan sehari-hari, melainkan hanya aktivitas mengulang informasi. Pilihan 2 dan 3 benar karena menunjukkan perubahan tindakan nyata sehari-hari (bangun lebih pagi dan selalu sarapan roti agar fokus belajar) setelah memperoleh pengetahuan baru.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Andi menceritakan kembali isi artikel tentang sarapan kepada ibunya saat malam hari.', isCorrect: false },
      { key: 'B', text: 'Andi mulai bangun lebih pagi agar memiliki waktu sarapan sebelum berangkat sekolah.', isCorrect: true },
      { key: 'C', text: 'Andi selalu makan setangkup roti setiap pagi sebelum sekolah agar fokus belajar.', isCorrect: true },
    ],
  },
  {
    chapterOrder: 14,
    subchapter: 'Merefleksi Pengetahuan Baru dan Peristiwa Serupa Sehari-Hari',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Heru dan Juju melihat mobil mainan yang sangat keren di sebuah toko. Namun, harga mobil mainan itu terlalu mahal.\n\n“Bagaimana kalau kita buat mobil sendiri?” ajak Heru.\n\nJuju setuju. Dengan botol dan tutup botol bekas mereka membuat mobil-mobilan. Agar terlihat keren, mobil-mobilan tersebut dicat warna-warni.\n\nMobil-mobilan mereka memang tidak bisa melaju cepat, tapi mereka lebih bangga.',
    promptText:
      'Apa contoh peristiwa yang dapat ditemukan dalam kehidupan sehari-hari berdasarkan cerita dalam teks tersebut? (Pilihlah jawaban yang benar! Jawaban benar lebih dari satu)',
    explanation:
      'Dani lebih memilih membeli daripada membuat sendiri. Sebaliknya, Sinta berkreasi dengan barang bekas (plastik kantong belanja) dan Safa berkreasi menyambung tongkat untuk memetik mangga, mirip dengan kreativitas Heru dan Juju.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Dani membeli es teh di warung dekat rumah.', isCorrect: false },
      { key: 'B', text: 'Sinta membuat bunga dari plastik kantong belanja.', isCorrect: true },
      { key: 'C', text: 'Safa menyambung dua tongkat untuk memetik buah mangga.', isCorrect: true },
    ],
  },

  // ============================================================================
  // BAB 15: KESESUAIAN ANTARUNSUR & ANTARINFORMASI (PDF III.B · Hal. 62–66) — 2 Soal
  // ============================================================================
  {
    chapterOrder: 15,
    subchapter: 'Menilai Kesesuaian Judul dengan Isi Teks',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Suatu hari, air sungai mengalir dengan deras. Seekor semut tak sengaja jatuh terpeleset ke dalamnya. Semut berteriak sekencang mungkin dan meminta pertolongan.\n\n"Tolong, tolong! Aku tidak bisa keluar dari sungai," kata si Semut dari kejauhan.\n\nSeekor Merpati melihat kejadian itu. Merpati terbang mencari sehelai daun untuk membantu Semut. Merpati melempar daun itu untuk menolong Semut keluar dari sungai.\n\n"Tenang Semut! Aku akan menolongmu, tangkap daun ini," kata burung Merpati kepada Semut.\n\nSemut pun selamat dari kejadian yang menimpanya. Semut pun mengucapkan terima kasih kepada Merpati karena telah menolongnya.\n\n"Terima kasih banyak Merpati! Tanpa kamu, mungkin aku sudah hanyut bersama derasnya air sungai," ujar Semut sambil menangis haru.\n\nKeesokan harinya, Semut melihat Pemburu yang sedang mengarahkan target tembakannya ke burung Merpati. Melihat hal tersebut, Semut mencari cara agar Pemburu gagal untuk menembaknya.\n\n"Oh tidak! Merpati yang menyelamatkan aku kemarin akan ditembak oleh pemburu! Aku harus cari cara untuk mencegahnya," ucap Semut dalam hati. Semut menggigit kaki Pemburu hingga membuatnya kesakitan. Akhirnya Pemburu salah membidik sasaran. Merpati kemudian mengetahui kalau Semut telah menggagalkan aksi Pemburu. Ia kemudian mengucapkan terima kasih.\n\n"Terima kasih banyak Semut! Tanpa kamu, aku mungkin sudah mati terkena tembakan Pemburu," kata Merpati.',
    promptText:
      'Apa judul yang sesuai untuk teks tersebut? Klik pilihan Sesuai atau Tidak Sesuai untuk setiap pernyataan berdasarkan isi teks!',
    explanation:
      'Pernyataan 1 tidak sesuai karena tokoh utama adalah Semut dan Merpati, bukan Pemburu. Pernyataan 2 sesuai karena inti cerita adalah Semut membalas budi baik Merpati dengan menolongnya dari pemburu. Pernyataan 3 tidak sesuai karena Semut dan Merpati berhasil selamat sehingga nasibnya tidak malang.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Pemburu Gagal Beraksi',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Balas Budi Seekor Semut',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Semut dan Merpati yang Malang',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  {
    chapterOrder: 15,
    subchapter: 'Menilai Kesesuaian Ilustrasi Gambar dengan Informasi Teks',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/bindo_sembagi/bab15_tempat_sampah.png',
    readingPassage:
      'Jenis-Jenis Sampah dan Cara Membuangnya\n\nApakah kamu sudah membuang sampah pada tempatnya? Mengapa kita tidak boleh membuang sampah sembarangan? Sampah adalah barang atau benda yang dibuang karena tidak terpakai lagi.\n\nJenis-jenis sampah antara lain sampah organik (mudah terurai), anorganik (sulit terurai), dan B3 (berbahaya). Contoh sampah organik adalah daun kering, sisa makanan, buah-buahan, dan kotoran hewan. Contoh sampah anorganik adalah plastik, botol plastik, kaleng, dan kertas. Sedangkan contoh sampah B3 adalah baterai, lampu neon, pecahan kaca, dan aki.\n\nTempat sampah berbeda-beda sesuai jenis sampahnya. Warna hijau untuk sampah organik, kuning untuk anorganik, dan merah untuk sampah B3. Oleh karena itu kita harus memilah sampah sesuai jenisnya.\n\nBayangkan jika kita membuang sampah sembarangan. Saluran air akan tersumbat sehingga menyebabkan banjir. Selain itu sampah akan mencemari tanah serta air. Kualitas udara juga akan menurun. Sangat merugikan bukan? Yuk, kita biasakan sedari kecil membuang sampah pada tempatnya!',
    promptText:
      'Apa fungsi warna pada gambar tempat sampah tersebut? Klik pilihan Sesuai atau Tidak Sesuai untuk setiap pernyataan berdasarkan isi teks!',
    explanation:
      'Warna tempat sampah yang berbeda-beda berfungsi menunjukkan jenis-jenis sampah (hijau untuk organik, kuning untuk anorganik, merah untuk B3) serta memudahkan kita memilah sampah, bukan menggambarkan warna sampah yang dimasukkan.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Menunjukkan jenis-jenis sampah',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Menggambarkan warna sampah yang dimasukkan',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Memudahkan memilah sampah',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },

  // ============================================================================
  // BAB 16: RESPONS EMOSIONAL TERHADAP UNSUR TEKS FIKSI (PDF III.C · Hal. 66–70) — 3 Soal
  // ============================================================================
  {
    chapterOrder: 16,
    subchapter: 'Langkah Menyimpulkan Respons Emosional dalam Teks Fiksi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage:
      'Danau Toba\n\nDahulu kala, hiduplah seorang petani miskin bernama Toba. Saat memancing, ia menangkap seekor ikan mas bersisik emas yang aneh. Ajaibnya, ikan itu berubah menjadi seorang wanita cantik. Wanita itu adalah jelmaan putri dewa yang dikutuk. Ia berterima kasih kepada Toba karena telah membebaskannya. Ia bersedia menikah dengan Toba, dengan satu syarat. Toba tidak boleh memberitahu siapa pun tentang asal usulnya sebagai ikan.\n\nToba setuju dan mereka pun menikah. Mereka dikaruniai seorang putra bernama Samosir. Samosir tumbuh menjadi anak yang pemalas dan nakal. Suatu hari, Samosir dimarahi ibunya karena tidak mau mengantarkan makanan untuk ayahnya di ladang. Namun, Samosir akhirnya mengantar makanan. Karena lapar, ia memakan sebagian bekal tersebut.\n\nToba yang kelaparan menjadi sangat marah saat mengetahui hal itu. Tanpa sadar, ia melanggar janjinya dengan berkata kepada Samosir, "Dasar anak ikan!". Samosir yang sedih mengadu kepada ibunya. Sang ibu, yang telah mendengar kutukan itu, menangis dan menyuruh Samosir berlari ke atas bukit.\n\nSeketika, langit muram. Hujan turun sangat deras. Dari bekas pijakan kaki istri dan anak Toba, menyemburlah air yang sangat deras. Air menenggelamkan desa dan membentuk sebuah danau besar. Toba tenggelam dalam banjir itu. Danau itu kini dikenal sebagai Danau Toba. Pulau di tengahnya adalah Pulau Samosir.',
    promptText:
      'Jika kamu menjadi Toba, bagaimana perasaanmu setelah mengetahui akibat melanggar janji?',
    explanation:
      'Jika menjadi Toba, ia akan merasa menyesal karena sudah melanggar janji menyebut asal-usul Samosir sehingga membuat istrinya sedih dan menyebabkan desa tenggelam.',
    isPracticeQuestion: true,
    options: [
      { key: 'A', text: 'Aku akan menyesal atas kesalahan karena telah menyebabkan desa tenggelam.', isCorrect: true },
      { key: 'B', text: 'Aku merasa biasa saja, karena hal itu wajar dilakukan kepada anak yang nakal.', isCorrect: false },
      { key: 'C', text: 'Aku akan tetap marah kepada Toba yang telah memakan sebagian makananku.', isCorrect: false },
      { key: 'D', text: 'Aku akan merasa kesal pada keadaan yang mengharuskan aku melanggar janji.', isCorrect: false },
    ],
  },
  {
    chapterOrder: 16,
    subchapter: 'Langkah Menyimpulkan Respons Emosional dalam Teks Fiksi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Danau Toba\n\nDahulu kala, hiduplah seorang petani miskin bernama Toba. Saat memancing, ia menangkap seekor ikan mas bersisik emas yang aneh. Ajaibnya, ikan itu berubah menjadi seorang wanita cantik. Wanita itu adalah jelmaan putri dewa yang dikutuk. Ia berterima kasih kepada Toba karena telah membebaskannya. Ia bersedia menikah dengan Toba, dengan satu syarat. Toba tidak boleh memberitahu siapa pun tentang asal usulnya sebagai ikan.\n\nToba setuju dan mereka pun menikah. Mereka dikaruniai seorang putra bernama Samosir. Samosir tumbuh menjadi anak yang pemalas dan nakal. Suatu hari, Samosir dimarahi ibunya karena tidak mau mengantarkan makanan untuk ayahnya di ladang. Namun, Samosir akhirnya mengantar makanan. Karena lapar, ia memakan sebagian bekal tersebut.\n\nToba yang kelaparan menjadi sangat marah saat mengetahui hal itu. Tanpa sadar, ia melanggar janjinya dengan berkata kepada Samosir, "Dasar anak ikan!". Samosir yang sedih mengadu kepada ibunya. Sang ibu, yang telah mendengar kutukan itu, menangis dan menyuruh Samosir berlari ke atas bukit.\n\nSeketika, langit muram. Hujan turun sangat deras. Dari bekas pijakan kaki istri dan anak Toba, menyemburlah air yang sangat deras. Air menenggelamkan desa dan membentuk sebuah danau besar. Toba tenggelam dalam banjir itu. Danau itu kini dikenal sebagai Danau Toba. Pulau di tengahnya adalah Pulau Samosir.',
    promptText:
      'Bagaimana reaksi Ibu Samosir setelah mengetahui Toba melanggar janjinya? Tentukan Setuju atau Tidak Setuju untuk setiap pernyataan berikut berdasarkan teks!',
    explanation:
      'Pernyataan 1 salah karena bukan Ibu Samosir yang menyemburkan air, melainkan dari bekas pijakan kaki istri dan anak Toba menyemburlah air yang sangat deras. Pernyataan 2 dan 3 benar karena sesuai isi cerita, Ibu Samosir menangis mendengar kutukan dan menyuruh Samosir berlari ke atas bukit.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Ibu Samosir menyemburkan air dari bekas pijakan kakinya.',
        correctCategory: 'Tidak Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
      {
        itemText: 'Ibu Samosir menangis karena mendengar kutukan.',
        correctCategory: 'Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
      {
        itemText: 'Ibu Samosir menyuruh Samosir berlari ke atas bukit.',
        correctCategory: 'Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
    ],
  },
  {
    chapterOrder: 16,
    subchapter: 'Membedakan Respons Emosional Pembaca terhadap Tokoh Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage:
      'Bawang Merah dan Bawang Putih\n\nDahulu kala, hiduplah seorang gadis baik hati bernama Bawang Putih. Setelah ayahnya meninggal, ia tinggal bersama ibu tiri dan saudara tirinya. Saudara tirinya, Bawang Merah sangat pemalas. Bawang Putih selalu mengerjakan semua pekerjaan rumah. Sementara Bawang Merah hanya bersantai di kamar. Bawang putih hanya bisa pasrah. Ia khawatir ibunya akan marah apabila ia protes.\n\nSuatu hari, saat Bawang Putih mencuci pakaian di sungai, selendang kesayangan ibunya hanyut. Ia panik dan mencari selendang itu sampai ke hulu sungai. Wajahnya pucat pasi membayangkan selendang ibunya hilang. Akhirnya, ia bertemu seorang nenek tua di sebuah gubuk. Nenek itu mau mengembalikan selendang, asalkan Bawang Putih membantunya. Bawang Putih dengan senang hati membantu membersihkan gubuk nenek. Karena kebaikan hatinya, nenek memberikan hadiah sebuah labu kecil.\n\nBawang putih lantas membawa labu tersebut pulang ke rumah. Ibu tirinya menyambutnya dengan muka merah dan mata melotot. Ibu tirinya marah karena Bawang Putih pulang terlambat. Ia segera memberikan hadiah labu kecil tadi kepada ibu tirinya. Kemudian ibu tirinya membelah labu kecil itu. Ternyata, di dalamnya berisi perhiasan emas dan permata. Ibu tiri dan Bawang Merah kaget. Perlahan senyum mengembang dan wajah mereka sumringah melihat banyaknya perhiasan tersebut.\n\nSetelah membaca teks tersebut, tiga murid berpendapat sebagai berikut.\n• Tati: "Bawang Merah sungguh keterlaluan. Bisa-bisanya dia bersantai saat Bawang Putih mengerjakan semua pekerjaan rumah!"\n• Denis: "Bawang Merah memang tidak tahu diri!"\n• Danu: "Kasihan Bawang Putih. Seharusnya ibunya menasihati Bawang Merah!"',
    promptText:
      'Pendapat siapa yang tepat untuk menggambarkan kemarahan yang muncul setelah membaca teks tersebut? Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan teks!',
    explanation:
      'Tati menanggapi isi teks dengan amarah atas sifat malas Bawang Merah, demikian juga Denis yang sependapat dengan Tati. Sementara itu, pendapat Danu lebih menunjukkan sikap empati/kasihan kepada Bawang Putih.',
    isPracticeQuestion: true,
    categoryItems: [
      {
        itemText: 'Tati karena menunjukkan kemarahan pada Bawang Merah karena sifat malasnya.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Denis karena sependapat dengan apa yang disampaikan Tati.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Danu karena pendapatnya menunjukkan empati ke Bawang Putih.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
];
