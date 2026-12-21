export interface BindoSubchapterMaterialDef {
  subchapterTitle: string;
  illustrationUrl?: string | null;
  videoUrl?: string | null;
  explanation: string;
  keyPoints: string[];
  examples: string[];
  summary: string;
  keywords: string[];
}

export interface BindoChapterDef {
  orderIndex: number;
  title: string;
  subtitle: string;
  description: string;
  masteryTopicKey: string;
  legacyOrderIndex: number | null;
  videoUrl: string;
  videoTitle: string;
  materials: BindoSubchapterMaterialDef[];
}

export const BINDO_SEMBAGI_CHAPTERS: BindoChapterDef[] = [
  // ============================================================================
  // BAB 1: KOSAKATA UMUM DAN KOSAKATA KHUSUS (PDF I.A.1–2 · Hal. 3–7)
  // ============================================================================
  {
    orderIndex: 1,
    title: 'Kosakata Umum dan Kosakata Khusus dalam Berbagai Bidang',
    subtitle: 'I.A Pemahaman Tekstual · Hipernim & Hiponim',
    description:
      'Mengidentifikasi penggunaan kosakata umum (hipernim) yang bermakna luas dan kosakata khusus (hiponim) yang bermakna sempit dalam berbagai bidang bacaan.',
    masteryTopicKey: 'kosakata',
    legacyOrderIndex: 1,
    videoUrl: 'https://www.youtube.com/watch?v=IP0A6IuvaTM',
    videoTitle: 'Materi TKA SD: Mengidentifikasi Kosakata Umum, Khusus & Istilah',
    materials: [
      {
        subchapterTitle: 'Kosakata Umum (Hipernim) dan Kosakata Khusus (Hiponim)',
        videoUrl: 'https://www.youtube.com/watch?v=IP0A6IuvaTM',
        explanation:
          'Dalam membaca teks informasi maupun fiksi, kita sering menjumpai kata yang cakupannya luas dan kata yang cakupannya sempit atau spesifik.\n\n1. **Kosakata Umum (Hipernim)** merupakan kata yang memiliki makna lebih luas dan meliputi makna dari beberapa kata yang lebih khusus.\n2. **Kosakata Khusus (Hiponim)** merupakan kata-kata yang memiliki makna lebih sempit dan terliput dalam makna dari satu kata yang lebih umum.\n\n**Contoh hubungan hipernim dan hiponim:**\n\n| No | Kosakata Umum | Kosakata Khusus |\n| --- | --- | --- |\n| 1 | bunga | anggrek, melati, mawar, kenanga, dahlia, alamanda |\n| 2 | pakaian | kemeja, kaos, jas, gaun, celana |\n| 3 | kendaraan | sepeda, motor, mobil, kereta api, pesawat, kapal laut |',
        keyPoints: [
          'Kosakata umum (hipernim) memiliki cakupan makna luas, contohnya: hewan, bunga, pakaian, kendaraan, energi, elektronik, aktivitas, tanaman, aroma.',
          'Kosakata khusus (hiponim) memiliki cakupan makna lebih sempit dan spesifik di bawah kata umum, contohnya: kucing, anjing, dan kambing (hiponim dari hewan).',
          'Satu kata umum bisa memiliki banyak kata khusus dari kelompok yang sama.',
        ],
        examples: [
          '**Hewan** adalah kata umum/hipernim dari **kucing**, **anjing**, dan **kambing**.',
          'Pada teks *Menghemat Energi Listrik*: **energi** (kata umum dari energi listrik, energi kinetik, energi panas) dan **elektronik** (kata umum dari televisi, radio, komputer, ponsel), sedangkan **televisi** termasuk kata khusus.',
          'Pada teks *Lingkungan Pedesaan yang Asri*: **aroma** adalah kata umum (hiponimnya misalnya aroma tanah basah), sedangkan **biru** (hiponim dari warna), **pipit** (hiponim dari burung), dan **pucuk** (bagian daun/tumbuhan) adalah kata khusus.',
          'Pada teks *Hemat Air*: **aktivitas** (kata umum dari minum, mencuci, dan mandi) dan **tanaman** (kata umum dari tanaman sayuran) adalah kata umum, sedangkan **mencuci** adalah kata khusus.',
          'Pada teks *Biro Perjalanan*: **liburan** merupakan kata umum, sedangkan **aman**, **ekowisata**, **tiket**, dan **pemandu** termasuk kata khusus dalam konteks bacaan.',
        ],
        summary:
          'Kosakata umum (hipernim) melingkupi beberapa kata khusus (hiponim) yang maknanya lebih sempit dan terperinci.',
        keywords: ['kosakata umum', 'kosakata khusus', 'hipernim', 'hiponim'],
      },
    ],
  },

  // ============================================================================
  // BAB 2: MAKNA KATA DAN ISTILAH (PDF I.A.3 · Hal. 8–11)
  // ============================================================================
  {
    orderIndex: 2,
    title: 'Menentukan Makna Kata dan Istilah',
    subtitle: 'I.A Pemahaman Tekstual · Makna Kata, Istilah Bidang & Metode Analisis',
    description:
      'Memahami pengertian makna kata dan istilah di berbagai bidang (kependudukan, perdagangan, lingkungan, kesehatan) serta 7 metode menentukan makna kata.',
    masteryTopicKey: 'makna_kata',
    legacyOrderIndex: 14,
    videoUrl: 'https://www.youtube.com/watch?v=k96WVEeHe8w',
    videoTitle: 'Materi TKA SD: Makna Kata & Istilah dalam Teks',
    materials: [
      {
        subchapterTitle: 'Pengertian Makna Kata dan Istilah dalam Bidang Tertentu',
        videoUrl: 'https://www.youtube.com/watch?v=k96WVEeHe8w',
        explanation:
          '**Makna Kata:** Kata merupakan bahasa yang diucapkan atau ditulis serta perwujudan kesatuan perasaan dan pikiran.\n\n**Contoh makna kata:**\n- **cekungan** = daerah aliran sungai atau danau.\n- **akting** = seni berperan di atas pentas, televisi, atau film.\n\n**Istilah:** Istilah merupakan kata atau gabungan kata yang dapat cermat mengungkapkan makna, konsep, proses, keadaan, atau sifat yang khas dalam bidang tertentu.\n\n| Bidang Tertentu | Contoh Istilah |\n| --- | --- |\n| Kependudukan | mortalitas, imigrasi, emigrasi, transmigrasi, urbanisasi |\n| Perdagangan | ekspor, impor, rabat, kurs, laba, rugi |\n| Lingkungan | abrasi, erosi, reboisasi |\n| Kesehatan | infus, transfusi, kemoterapi, diagnosis, terapi, resep, tensimeter, resipien |',
        keyPoints: [
          'Kata dapat bermakna umum maupun khusus sesuai kalimat yang menggunakannya.',
          'Istilah selalu merujuk secara cermat pada konsep, proses, keadaan, atau sifat khas di suatu bidang ilmu atau kegiatan.',
          'Contoh istilah lingkungan dan pertanian modern: deforestasi (penebangan hutan secara luas) dan hidroponik (cara bercocok tanam tanpa media tanah menggunakan air berisi zat hara).',
          'Contoh istilah kesehatan tulang: kalsium (unsur mineral penting untuk tulang, lambang Ca) dan osteoporosis (keadaan tulang menjadi keropos dan lapuk).',
        ],
        examples: [
          'Pada teks **hidroponik**: sesuai KBBI, *hidroponik* adalah cara bercocok tanam tanpa menggunakan tanah, biasanya dikerjakan dalam kamar kaca dengan menggunakan medium air yang berisi zat hara.',
          'Pada teks **deforestasi**: *deforestasi* berarti penebangan hutan yang menyebabkan rusaknya habitat flora dan fauna.',
          'Pada teks **kesehatan tulang**: *kalsium* dan *osteoporosis* termasuk istilah kesehatan tulang, sedangkan *investasi* termasuk istilah di bidang keuangan/ekonomi.',
        ],
        summary:
          'Makna kata dan istilah di bidang kependudukan, perdagangan, lingkungan, maupun kesehatan dapat dipahami secara tepat melalui definisi KBBI dan bidang konteksnya.',
        keywords: ['makna kata', 'istilah', 'KBBI', 'hidroponik', 'deforestasi', 'osteoporosis'],
      },
      {
        subchapterTitle: 'Tujuh Metode Menentukan Makna Kata dalam Teks',
        explanation:
          'Menentukan makna kata merupakan keterampilan penting dalam pemahaman bahasa. Ada tujuh metode untuk menentukan makna kata:\n\n- **Konteks Kalimat:** Makna sebuah kata sering kali dapat dipahami melalui konteks kalimat di mana kata tersebut digunakan. Perhatikan kata-kata di sekitarnya untuk mendapatkan gambaran yang lebih jelas.\n- **Menggunakan Kamus:** Kamus merupakan sumber informasi yang sangat berguna untuk mendapatkan definisi, sinonim, dan contoh penggunaan kata yang sedang dipelajari.\n- **Akar Kata:** Pemahaman akar kata bisa membantu dalam menafsirkan makna suatu kata berdasarkan asal-usul katanya.\n- **Prefiks dan Sufiks:** Prefiks (awalan) dan sufiks (akhiran) dapat memberikan petunjuk tambahan tentang perubahan makna suatu kata.\n- **Menghubungkan dengan Pengalaman Pribadi:** Menghubungkan kata dengan situasi atau konteks yang sudah dikenal dapat membantu memahami maknanya.\n- **Menggunakan Kosakata Kontekstual:** Berfokus pada penggunaan kata dalam konteks tertentu (ilmiah, teknis, atau sosial) membantu memahami makna secara lebih spesifik.\n- **Memperhatikan Nuansa:** Beberapa kata memiliki nuansa atau makna konotatif yang dapat memengaruhi pemahaman sesuai konteks emosional atau sosial di sekitarnya.',
        keyPoints: [
          'Tujuh metode menentukan makna kata: konteks kalimat, menggunakan kamus, akar kata, prefiks dan sufiks, pengalaman pribadi, kosakata kontekstual, serta memperhatikan nuansa.',
          'Jika ragu pada istilah teknis, selalu cocokkan petunjuk kalimat di sekitar kata tersebut.',
        ],
        examples: [
          'Pada kalimat tentang menanam sayuran dengan air kaya nutrisi tanpa tanah, konteks kalimat langsung menunjukkan arti kata **hidroponik**.',
        ],
        summary:
          'Memadukan konteks kalimat, kamus (KBBI), akar kata, imbuhan, dan nuansa kalimat membantu menafsirkan makna kata secara akurat.',
        keywords: ['konteks kalimat', 'kamus', 'akar kata', 'prefiks', 'sufiks', 'nuansa'],
      },
    ],
  },

  // ============================================================================
  // BAB 3: MENGIDENTIFIKASI OBJEK DALAM TEKS FIKSI DAN NONFIKSI (PDF I.B.1–2 · Hal. 12–14)
  // ============================================================================
  {
    orderIndex: 3,
    title: 'Mengidentifikasi Objek dalam Teks Fiksi dan Nonfiksi',
    subtitle: 'I.B Pemahaman Tekstual · Kosakata Fiksi & Nonfiksi',
    description:
      'Mengidentifikasi objek berdasarkan ciri kosakata dalam teks fiksi (bahasa konotatif, majas, pancaindra) dan teks nonfiksi (bahasa denotatif, baku, data pendukung).',
    masteryTopicKey: 'teks',
    legacyOrderIndex: 2,
    videoUrl: 'https://www.youtube.com/watch?v=9nYWJ5ntHC8',
    videoTitle: 'Bahasa Indonesia SD: Mengidentifikasi Objek Teks Fiksi dan Nonfiksi',
    materials: [
      {
        subchapterTitle: 'Mengidentifikasi Objek dalam Teks Fiksi',
        videoUrl: 'https://www.youtube.com/watch?v=9nYWJ5ntHC8',
        explanation:
          '**Teks fiksi** adalah teks yang bersumber dari imajinasi atau rekaan penulis, seperti cerpen, novel, fabel, atau dongeng.\n\n**Karakteristik Kosakata:** Bersifat imajinatif, menggunakan kata-kata kiasan (figuratif), konotatif (bukan makna sebenarnya), dan penuh emosi atau deskripsi suasana. Teks fiksi menggunakan kosakata kreatif untuk membangun suasana, karakter, dan latar sehingga objek tidak hanya dijelaskan apa adanya.\n\n**Ciri-ciri kata yang digunakan dalam teks fiksi untuk menggambarkan objek:**\n- **Menggunakan bahasa konotatif:** Kata-kata sering memiliki makna kiasan atau tidak sebenarnya sehingga memerlukan interpretasi untuk memahami objek yang digambarkan.\n- **Mengandung majas:** Sering menggunakan majas, seperti metafora atau personifikasi, untuk mendeskripsikan objek secara lebih hidup dan imajinatif.\n- **Penggunaan indra:** Menggunakan kata-kata yang memancing pancaindra (penglihatan, pendengaran, penciuman, dan perabaan) agar pembaca dapat membayangkan objek yang dideskripsikan.',
        keyPoints: [
          'Teks fiksi bersumber dari imajinasi/rekaan penulis (cerpen, novel, fabel, dongeng).',
          'Ciri kata penggambaran objek dalam teks fiksi: bahasa konotatif, mengandung majas, dan melibatkan pancaindra.',
        ],
        examples: [
          '**"Tawanya pecah seperti lonceng yang berdentang di tengah malam."** → Mendeskripsikan objek **suara tawa** yang nyaring dan menggema (indra pendengaran).',
          '**"Rambutnya yang keemasan berkilau diterpa cahaya matahari."** → Mendeskripsikan objek **rambut** secara visual berwarna keemasan dan berkilau (indra penglihatan).',
        ],
        summary:
          'Objek dalam teks fiksi digambarkan secara hidup menggunakan bahasa konotatif, majas, dan ungkapan pancaindra.',
        keywords: ['teks fiksi', 'konotatif', 'majas', 'pancaindra', 'objek'],
      },
      {
        subchapterTitle: 'Mengidentifikasi Objek dalam Teks Nonfiksi',
        explanation:
          '**Teks nonfiksi** disusun berdasarkan fakta dan bersifat informatif, sehingga kata yang digunakan cenderung bersifat apa adanya dan **denotatif** (makna sebenarnya). Identifikasi objek dilakukan dengan mencari informasi khusus yang dijelaskan penulis.\n\n**Ciri-ciri kata teks nonfiksi untuk menggambarkan objek:**\n- **Menggunakan bahasa denotatif:** Kata-kata dipakai sesuai makna aslinya tanpa ditambahi atau dilebih-lebihkan.\n- **Bersifat formal dan baku:** Menggunakan bahasa baku sesuai standar yang ditentukan.\n- **Menggunakan data pendukung:** Sering dilengkapi tabel, diagram, atau bagan.\n\n**Cara Mengidentifikasi Objek dalam Teks Nonfiksi:**\n- **Membaca Intensif:** Bacalah keseluruhan teks secara cermat dari awal hingga akhir.\n- **Menemukan Ide Pokok:** Perhatikan gagasan utama di setiap paragraf karena ide pokok selalu merujuk pada objek yang dibahas.\n- **Mencatat Kata Kunci:** Perhatikan kata benda (*noun*) atau istilah teknis yang sering diulang-ulang dalam teks.',
        keyPoints: [
          'Teks nonfiksi bersifat faktual, informatif, memakai bahasa denotatif, formal/baku, serta sering disertai tabel, diagram, atau bagan.',
          'Langkah mengidentifikasi objek: membaca intensif, menemukan ide pokok tiap paragraf, dan mencatat kata kunci benda/istilah teknis yang berulang.',
          'Untuk soal ciri fisik objek, bedakan ciri yang tampak langsung (seperti warna kelopak dan duri tajam) dari ciri non-fisik (seperti aroma atau kegunaan).',
        ],
        examples: [
          '**Contoh Jerapah:** "Jerapah merupakan hewan mamalia tertinggi di dunia. Hewan ini memiliki leher yang sangat panjang dan kaki yang tinggi. Tubuhnya dihiasi oleh pola motif totol-totol yang unik..." → Paragraf tersebut menunjukkan deskripsi faktual tentang objek **jerapah**.',
          '**Contoh Bunga Mawar:** Pada kalimat *"Kelopaknya berwarna merah ketika mekar. Batangnya memiliki duri yang tajam, sedangkan aromanya harum dan menenangkan"*, ciri fisik bunga mawar adalah **kelopaknya berwarna merah ketika mekar** dan **batangnya memiliki duri yang tajam**.',
        ],
        summary:
          'Teks nonfiksi menjelaskan objek secara faktual dengan bahasa denotatif dan baku yang dapat diidentifikasi lewat membaca intensif, ide pokok, dan kata kunci.',
        keywords: ['teks nonfiksi', 'denotatif', 'baku', 'kata kunci', 'ciri fisik'],
      },
    ],
  },

  // ============================================================================
  // BAB 4: MENYUSUN INFORMASI DALAM IKHTISAR DAN BAGAN (PDF I.B.3 · Hal. 15–19)
  // ============================================================================
  {
    orderIndex: 4,
    title: 'Menyusun Kembali Informasi Teks dalam Bentuk Ikhtisar dan Bagan',
    subtitle: 'I.B Pemahaman Tekstual · Ringkasan & Bagan Alur Proses',
    description:
      'Menyusun ringkasan (ikhtisar) yang mengikat seluruh ide penting paragraf serta menyajikan urutan informasi teks ke dalam bagan visual.',
    masteryTopicKey: 'menyimpulkan',
    legacyOrderIndex: 3,
    videoUrl: 'https://www.youtube.com/watch?v=cYd-dyyGMtA',
    videoTitle: 'Materi TKA SD: Menyusun Informasi dalam Bentuk Ikhtisar & Bagan',
    materials: [
      {
        subchapterTitle: 'Menyusun Ringkasan / Ikhtisar Bacaan',
        videoUrl: 'https://www.youtube.com/watch?v=cYd-dyyGMtA',
        explanation:
          '**Ringkasan (ikhtisar)** adalah sebuah paragraf yang telah diringkas menjadi singkat namun tetap memiliki ide pokok atau kalimat utama serta mencakup seluruh poin penting dari pembahasan teks sebelum diringkas.\n\n**Langkah-langkah membuat ringkasan (Asyhari Dwi Rukmana, *Buku Ajar Bahasa Indonesia*, 2022):**\n- **Membaca teks dengan cermat.**\n- **Garis bawahi atau catat bagian penting.**\n- **Tulis ulang gagasan utama yang didapat menggunakan bahasa sendiri.**\n- **Susun struktur untuk membuat pokok bacaan.**\n\n**Tujuan ringkasan:** Menghemat waktu baca bagi pembaca agar dapat memahami seluruh bagian penting tanpa harus membaca naskah aslinya yang panjang.',
        keyPoints: [
          'Ikhtisar yang tepat harus mencakup seluruh poin/gagasan penting dari setiap kalimat dalam paragraf, bukan hanya mengutip satu kalimat penjelas saja.',
          'Langkah menyusun ringkasan: baca cermat, catat bagian penting, tulis ulang dengan bahasa sendiri, lalu susun struktur pokok bacaan.',
        ],
        examples: [
          '**Bunga Matahari:** Kalimat lengkap yang merangkum seluruh isi paragraf adalah *"Bunga matahari unik, mekar mengikuti matahari, dan bijinya bermanfaat."* (bukan hanya satu kalimat tunggal).',
          '**Gajah:** Ringkasan yang paling lengkap memuat seluruh kata kunci paragraf yaitu *"Gajah mamalia terbesar yang hidup berkelompok, berbelalai, dan beringatan kuat."* (sedangkan kalimat yang hanya menyebut sebagian ciri belum menjadi ikhtisar utuh).',
          '**Makanan Bergizi:** Ikhtisar menyeluruh dari paragraf pola makan sehat adalah *"Makanan bergizi penting untuk meningkatkan kesehatan dan daya tahan tubuh."*',
        ],
        summary:
          'Ikhtisar merangkum keseluruhan isi bacaan secara singkat dengan mengikat semua ide dan kata kunci penting dalam teks.',
        keywords: ['ringkasan', 'ikhtisar', 'pokok bacaan', 'kata kunci'],
      },
      {
        subchapterTitle: 'Menyajikan Informasi Teks dalam Bentuk Bagan',
        illustrationUrl: '/assets/bindo_sembagi/bab4_tomat_optA.png',
        explanation:
          '**Bagan** digunakan untuk menyajikan informasi menggunakan gambar, kotak, atau garis agar pembaca mudah memahami keterkaitan dan urutan langkah dalam teks.\n\n**Cara membuat bagan:**\n- **Tuliskan ide pokok atau judul teks.**\n- **Cari poin penting atau subtopik yang mendukung topik utama dari teks.**\n- **Hubungkan topik utama dengan subtopik menggunakan garis atau panah secara berurutan.**',
        keyPoints: [
          'Bagan menyajikan informasi secara visual melalui kotak dan garis/panah.',
          'Saat memilih bagan dari teks prosedur/proses, periksa urutan langkah dari awal hingga hasil akhir kata demi kata agar tidak tertukar.',
        ],
        examples: [
          '**Budidaya Tomat (lihat bagan tangga di atas):** Urutan alur yang runtut sesuai teks adalah: **Menyiapkan media tanam → Menanam bibit tomat → Menyiram tanam → Memberi pupuk → Memangkas batang liar → Tanaman tumbuh subur dan lebat**.',
        ],
        summary:
          'Bagan membantu menyusun poin-poin penting atau langkah proses dalam teks secara visual, urut, dan mudah dibaca.',
        keywords: ['bagan', 'diagram alur', 'subtopik', 'urutan langkah'],
      },
    ],
  },

  // ============================================================================
  // BAB 5: MENGIDENTIFIKASI ALUR DAN BAGAN DALAM TEKS CERITA (PDF I.B.4 · Hal. 19–21)
  // ============================================================================
  {
    orderIndex: 5,
    title: 'Mengidentifikasi Informasi dan Alur dalam Teks Cerita',
    subtitle: 'I.B Pemahaman Tekstual · Alur Cerita (Plot) & Bagan Cerita',
    description:
      'Memahami alur cerita (maju, mundur, dan campuran) serta menyusun rangkaian peristiwa teks cerita ke dalam bentuk bagan alur.',
    masteryTopicKey: 'informasi_tersurat',
    legacyOrderIndex: null,
    videoUrl: 'https://www.youtube.com/watch?v=nK52CbubGlQ',
    videoTitle: 'Materi TKA SD: Alur & Unsur Kejadian dalam Teks Cerita',
    materials: [
      {
        subchapterTitle: 'Alur Cerita (Plot) dan Jenis-Jenisnya',
        videoUrl: 'https://www.youtube.com/watch?v=nK52CbubGlQ',
        explanation:
          '**Alur cerita (plot)** adalah rangkaian atau urutan peristiwa yang membentuk jalannya suatu cerita dari awal hingga akhir.\n\n**Jenis-Jenis Alur Cerita berdasarkan urutan waktu peristiwanya:**\n- **Alur Maju (Progresif):** Peristiwa disajikan secara berurutan dari awal (masa lalu) menuju akhir cerita secara kronologis.\n- **Alur Mundur (Regresif / Kilas Balik / Flashback):** Cerita dimulai dari masa kini atau akhir, lalu menceritakan kembali kejadian di masa lalu.\n- **Alur Campuran:** Perjalanan cerita maju, tetapi sesekali menyelipkan kilas balik (*flashback*) ke masa lalu, lalu kembali maju lagi.',
        keyPoints: [
          'Tiga jenis alur cerita: alur maju (progresif), alur mundur (regresif/kilas balik), dan alur campuran.',
          'Alur maju bergerak urut secara kronologis dari awal pengenalan tokoh sampai penyelesaian.',
        ],
        examples: [
          'Cerita *Kisah Si Kucing dan Tikus Kecil* memakai **alur maju**: mulai dari pengenalan Jaka yang sombong, lalu terjebak di lubang, ditolong tikus, menyesal, hingga bersahabat.',
        ],
        summary:
          'Alur cerita adalah rangkaian peristiwa dari awal sampai akhir yang terbagi atas alur maju, alur mundur, dan alur campuran.',
        keywords: ['alur cerita', 'plot', 'alur maju', 'alur mundur', 'alur campuran'],
      },
      {
        subchapterTitle: 'Memetakan Peristiwa Cerita ke dalam Bagan Alur',
        explanation:
          '**Bagan** dalam teks cerita adalah gambar atau grafis yang merangkum, menyajikan, dan menjelaskan alur informasi secara visual agar lebih mudah dipahami. Bacaan yang panjang diringkas menjadi kotak-kotak, garis, atau panah sehingga pembaca dapat langsung melihat inti urutannya.\n\n**Tahapan bagan alur cerita yang runtut:**\n1. **Pengenalan:** Memperkenalkan tokoh dan sifat awalnya.\n2. **Munculnya Konflik:** Masalah yang menimpa tokoh.\n3. **Puncak Konflik (Klimaks):** Titik balik emosional atau kejadian penting.\n4. **Penyelesaian:** Perubahan sikap atau keadaan akhir tokoh.',
        keyPoints: [
          'Bagan alur cerita meringkas kejadian panjang ke dalam urutan kotak dan panah dari pengenalan hingga penyelesaian.',
          'Periksa urutan peristiwa yang sebenarnya di dalam teks agar tahap klimaks dan penyelesaian tidak tertukar.',
        ],
        examples: [
          '**Bagan Alur Kisah Si Kucing dan Tikus Kecil:** Jaka sombong dan suka mengejek → Jaka terjebak dan ditolong tikus → Jaka merasa menyesal → Jaka berubah ramah dan bersahabat dengan tikus.',
        ],
        summary:
          'Bagan alur cerita memetakan peristiwa secara runtut mulai dari pengenalan, munculnya konflik, klimaks, hingga penyelesaian.',
        keywords: ['bagan alur', 'pengenalan', 'konflik', 'klimaks', 'penyelesaian'],
      },
    ],
  },

  // ============================================================================
  // BAB 6: MENYIMPULKAN IDE POKOK PARAGRAF (PDF II.A.1 · Hal. 22–23)
  // ============================================================================
  {
    orderIndex: 6,
    title: 'Menyimpulkan Ide Pokok atau Fokus Utama Teks',
    subtitle: 'II.A Pemahaman Inferensial · Gagasan Utama, Deduktif, Induktif & Campuran',
    description:
      'Menyimpulkan ide pokok (gagasan utama, pokok pikiran, pikiran utama) melalui kata-kata kunci pada kalimat utama di awal, akhir, atau awal-akhir paragraf.',
    masteryTopicKey: 'ide_pokok',
    legacyOrderIndex: 6,
    videoUrl: 'https://www.youtube.com/watch?v=a84wnsgFI3U',
    videoTitle: 'Bahasa Indonesia SD: Menentukan Ide Pokok Paragraf',
    materials: [
      {
        subchapterTitle: 'Letak Kalimat Utama dan Cara Menyimpulkan Ide Pokok',
        videoUrl: 'https://www.youtube.com/watch?v=a84wnsgFI3U',
        explanation:
          '**Ide pokok** adalah masalah atau fokus utama yang mendasari suatu teks. Ide pokok juga dikenal dengan sebutan **gagasan utama**, **pokok pikiran**, atau **pikiran utama**.\n\nIde pokok dapat ditemukan dalam **kata-kata kunci pada kalimat utama**. Berdasarkan letak kalimat utamanya, paragraf dibagi menjadi:\n\n| Jenis Paragraf | Letak Kalimat Utama |\n| --- | --- |\n| Deduktif | Di awal paragraf |\n| Induktif | Di akhir paragraf (sering ditandai kata simpulan seperti *Itulah*, *Jadi*, atau *Oleh karena itu*) |\n| Deduktif-Induktif | Di awal dan akhir paragraf |',
        keyPoints: [
          'Ide pokok disebut juga gagasan utama, pokok pikiran, atau pikiran utama.',
          'Ide pokok diambil dari kata-kata kunci pada kalimat utama (bisa di awal/deduktif, akhir/induktif, atau awal-akhir/deduktif-induktif).',
          'Jangan terkecoh oleh kalimat penjelas yang hanya menyebut satu contoh atau rincian bagian.',
        ],
        examples: [
          '**Paragraf Induktif (Karang Gigi):** *"Membersihkan karang gigi dapat mencegah penyakit gusi... menghilangkan bau mulut... membuat gigi tampak lebih cerah. Itulah, manfaat membersihkan karang gigi bagi kesehatan gigi dan mulut."* → Ide pokoknya: **manfaat membersihkan karang gigi bagi kesehatan gigi dan mulut**.',
          '**Paragraf Deduktif (Bunga Lengkap):** Kalimat pertama *"Bunga lengkap mempunyai kelopak dan mahkota, benang sari, serta putik yang memiliki fungsi"* diikuti rincian fungsi masing-masing → Ide pokoknya: **fungsi bagian-bagian bunga lengkap**.',
        ],
        summary:
          'Ide pokok merupakan inti permasalahan teks yang diringkas dari kata-kata kunci kalimat utama baik di awal, akhir, maupun awal-akhir paragraf.',
        keywords: ['ide pokok', 'gagasan utama', 'kalimat utama', 'deduktif', 'induktif'],
      },
    ],
  },

  // ============================================================================
  // BAB 7: MENYIMPULKAN GAGASAN PENDUKUNG (PDF II.A.2 · Hal. 23–26)
  // ============================================================================
  {
    orderIndex: 7,
    title: 'Menyimpulkan Gagasan Pendukung dalam Teks',
    subtitle: 'II.A Pemahaman Inferensial · Rincian, Konjungsi & Kalimat Penjelas',
    description:
      'Memahami pengertian, ciri-ciri khusus, serta langkah menyimpulkan gagasan pendukung yang memperjelas gagasan utama dalam paragraf.',
    masteryTopicKey: 'paragraf',
    legacyOrderIndex: 7,
    videoUrl: 'https://www.youtube.com/watch?v=F1ZByBCF8VA',
    videoTitle: 'Bahasa Indonesia SD: Gagasan Pokok dan Gagasan Pendukung',
    materials: [
      {
        subchapterTitle: 'Ciri-Ciri dan Cara Menentukan Gagasan Pendukung',
        videoUrl: 'https://www.youtube.com/watch?v=F1ZByBCF8VA',
        explanation:
          '**Gagasan pendukung** adalah informasi detail, argumen, atau bukti yang berfungsi memperkuat, menjelaskan, dan merinci gagasan utama dalam sebuah paragraf. Gagasan ini dapat berupa contoh, data, pernyataan, atau penjelasan yang tidak bisa berdiri sendiri melainkan harus melekat pada gagasan pokok untuk membentuk paragraf yang utuh dan mudah dipahami.\n\n**Ciri-Ciri Gagasan Pendukung:**\n- **Sifat khusus dan rinci:** Berbeda dengan gagasan pokok yang bersifat umum, gagasan pendukung menyajikan detail yang spesifik.\n- **Berupa contoh, data, atau uraian:** Mengembangkan gagasan pokok melalui contoh konkret, fakta, statistik, atau uraian lainnya.\n- **Tidak bisa berdiri sendiri:** Kalimat gagasan pendukung tidak memiliki makna utuh jika dipisahkan dari gagasan pokoknya.\n- **Jumlah lebih dari satu:** Dalam satu paragraf biasanya terdapat beberapa kalimat yang menjadi gagasan pendukung untuk memperjelas gagasan utama.\n- **Membutuhkan konjungsi:** Sering menggunakan kata-kata penghubung atau konjungsi (seperti *selain itu*, *selanjutnya*, *tak lama kemudian*) untuk menyambungkan antargagasan.\n\n**Cara menentukan gagasan pendukung:**\n1. Menemukan kalimat penjelas.\n2. Mencari kata kunci pada kalimat penjelas.\n3. Menuliskan kembali menjadi lebih ringkas.',
        keyPoints: [
          'Gagasan pendukung bersifat khusus/rinci, berupa contoh/data/uraian, tidak berdiri sendiri, berjumlah lebih dari satu, dan sering memakai konjungsi.',
          'Bedakan dengan cermat antara kalimat topik umum (ide pokok) dan kalimat-kalimat penjelas yang merincinya (gagasan pendukung).',
        ],
        examples: [
          '**Paragraf Menabung:** *"Beberapa manfaat menabung"* adalah ide pokok, sedangkan **membangun kebiasaan hemat dan disiplin diri** serta **mempersiapkan kebutuhan masa depan** adalah gagasan pendukung.',
          '**Paragraf Kupu-Kupu:** *"Kupu-kupu mengalami metamorfosis sempurna"* adalah gagasan pokok, sedangkan **kupu-kupu bertelur** dan **ulat berubah bentuk menjadi kepompong** adalah gagasan pendukungnya.',
        ],
        summary:
          'Gagasan pendukung menjelaskan gagasan utama secara rinci melalui beberapa kalimat penjelas yang saling terhubung dengan konjungsi.',
        keywords: ['gagasan pendukung', 'kalimat penjelas', 'konjungsi', 'rincian'],
      },
    ],
  },

  // ============================================================================
  // BAB 8: SIFAT TOKOH, PERUBAHAN WATAK & RELEVANSI CERITA (PDF Hal. 26–33)
  // ============================================================================
  {
    orderIndex: 8,
    title: 'Menyimpulkan Sifat Tokoh, Perubahan Watak, dan Relevansi Cerita',
    subtitle: 'II.A Pemahaman Inferensial · Watak Tokoh, Karakter Dinamis & Relevansi',
    description:
      'Memahami cara pengarang menggambarkan watak tokoh, langkah menemukan perubahan sifat tokoh, menilai relevansi cerita, serta menyimpulkan sifat tokoh dari petunjuk cerita.',
    masteryTopicKey: 'teks',
    legacyOrderIndex: 10,
    videoUrl: 'https://www.youtube.com/watch?v=is3I-kcAYjo',
    videoTitle: 'Bahasa Indonesia SD: Sifat, Karakter & Perubahan Watak Tokoh',
    materials: [
      {
        subchapterTitle: 'Sifat Tokoh dan Perubahannya dalam Cerita',
        videoUrl: 'https://www.youtube.com/watch?v=is3I-kcAYjo',
        explanation:
          '**Sifat atau watak tokoh** adalah karakter yang dimiliki seorang tokoh yang menentukan cara tokoh berpikir, bersikap, berbicara, dan merespons masalah.\n\n**Cara pengarang menggambarkan sifat tokoh:**\n- **Secara Langsung:** Pengarang langsung menyebutkan sifat tokoh melalui teks cerita (contoh: *"Jaka adalah kucing yang sombong"*).\n- **Secara Tidak Langsung (Dramatik):** Sifat digambarkan melalui dialog, pikiran, dan perbuatan tokoh.\n\n**Perubahan Sifat Tokoh (Karakter Dinamis):** Terjadi ketika sifat tokoh bergeser (misalnya dari sifat buruk menjadi sifat baik) akibat mengalami peristiwa penting atau konflik besar.\n\n**Langkah-Langkah Menemukan Perubahan Sifat Tokoh:**\n- **Identifikasi sifat tokoh di awal cerita** melalui perilaku, ucapan, atau tanggapannya.\n- **Temukan peristiwa penting/konflik (titik balik)** yang menimpa tokoh dan perhatikan reaksinya.\n- **Amati reaksi dan perasaan tokoh** setelah melewati masalah tersebut.\n- **Bandingkan sifat awal dengan sifat di akhir cerita** pada bagian penyelesaian.',
        keyPoints: [
          'Penggambaran watak terbagi atas cara langsung (disebutkan penulis) dan tidak langsung/dramatik (lewat dialog, pikiran, dan perbuatan).',
          'Perubahan watak diketahui dengan membandingkan sifat awal tokoh dan sifat akhir setelah mengalami konflik/titik balik.',
        ],
        examples: [
          'Pada cerita **Kisah Si Kucing dan Tikus Kecil**: Di awal cerita Jaka bersikap **sombong** dan suka mengejek. Setelah terjebak di lubang dan ditolong oleh tikus kecil, Jaka menyesal lalu berubah menjadi **ramah dan suka menolong**.',
        ],
        summary:
          'Perubahan sifat tokoh tampak dengan membandingkan perilaku tokoh sebelum dan sesudah mengalami peristiwa titik balik.',
        keywords: ['sifat tokoh', 'watak', 'dramatik', 'perubahan sifat', 'titik balik'],
      },
      {
        subchapterTitle: 'Menilai Relevansi Peristiwa Cerita dengan Kehidupan Sehari-hari',
        explanation:
          '**Menilai relevansi peristiwa dalam teks dengan kehidupan sehari-hari** adalah kemampuan pembaca untuk menemukan dan menilai sejauh mana kejadian yang diceritakan dalam teks dapat ditemui dan diterapkan dalam kehidupan nyata.\n\n**Langkah-Langkah Menilai Relevansi Peristiwa:**\n- **Pahami Peristiwa dalam Teks:** Baca teks dengan cermat lalu identifikasi peristiwa, masalah tokoh, atau isu yang dibahas.\n- **Temukan Inti/Pesan Utama:** Tentukan nilai moral, pesan, atau dampak dari peristiwa tersebut (misalnya kejujuran, kerja keras, atau gotong royong).\n- **Bandingkan dengan Kehidupan Nyata:** Renungkan apakah situasi seperti itu terjadi di lingkungan keluarga, sekolah, atau masyarakat, lalu simpulkan relevansinya.',
        keyPoints: [
          'Relevansi peristiwa mengajak pembaca mengambil sikap positif nyata dari pengalaman tokoh cerita.',
          'Pilih tindakan yang mencerminkan kerendahan hati, menghargai kelebihan orang lain, dan mau memperbaiki kesalahan.',
        ],
        examples: [
          'Dari pengalaman Jaka yang sadar bahwa Tikus Kecil punya kelebihan gigi tajam untuk memotong tali, Sela dapat belajar **menyadari setiap orang memiliki kelebihan masing-masing** serta **menyesali dan memperbaiki perbuatan buruk**, bukan memilih-milih teman berdasarkan kekuatan saja.',
        ],
        summary:
          'Menilai relevansi cerita membantu menghubungkan nilai moral peristiwa tokoh dengan sikap bijak di kehidupan sehari-hari.',
        keywords: ['relevansi peristiwa', 'kehidupan nyata', 'nilai moral'],
      },
      {
        subchapterTitle: 'Menyimpulkan Sifat atau Karakter Tokoh beserta Petunjuknya',
        explanation:
          'Sifat tokoh tidak selalu disebutkan secara langsung. Pembaca perlu menyimpulkannya melalui tindakan, ucapan, pikiran, dan sikap tokoh.\n\n| Sifat Tokoh | Petunjuk dalam Cerita |\n| --- | --- |\n| Jujur | Berkata sesuai kenyataan |\n| Disiplin | Mematuhi aturan dan waktu |\n| Tanggung jawab | Menyelesaikan tugas yang diberikan |\n| Peduli | Memperhatikan kesulitan orang lain |\n| Rendah hati | Tidak menyombongkan keberhasilan |\n| Pantang menyerah | Terus berusaha menghadapi kesulitan |\n| Bijaksana | Mempertimbangkan sesuatu sebelum bertindak |\n| Kerja keras | Bersungguh-sungguh mencapai tujuan |\n\n**Cara menyimpulkan karakter tokoh:**\n1. Temukan tokoh yang ditanyakan.\n2. Perhatikan tindakan dan perkataannya.\n3. Cari bukti yang menunjukkan sifat tokoh.\n4. Hubungkan bukti dengan sifat yang sesuai.',
        keyPoints: [
          'Delapan sifat tokoh utama dan petunjuknya: jujur, disiplin, tanggung jawab, peduli, rendah hati, pantang menyerah, bijaksana, dan kerja keras.',
          'Selalu hubungkan simpulan watak tokoh dengan bukti tindakan atau dialog di dalam cerita.',
        ],
        examples: [
          '**Kancil dan Burung Pipit yang Terluka:** Kancil mencari daun lebar untuk meneduhkan Burung Pipit lalu bekerja sama dengan Kura-Kura membawanya ke rumah Tupai → Keduanya **memiliki kepedulian dan mau bekerja sama**.',
          '**Semut dan Belalang yang Kelaparan:** Semut **rajin** mengumpulkan biji-bijian dan **suka menolong** saat membagi makanannya di musim hujan, sedangkan Belalang bersikap **santai dan kurang mempersiapkan diri**.',
        ],
        summary:
          'Karakter tokoh disimpulkan dari bukti ucapan, tindakan, dan sikap tokoh yang dicocokkan dengan ciri sifat terpuji maupun kurang baik.',
        keywords: ['karakter tokoh', 'petunjuk sifat', 'peduli', 'kerja keras', 'tanggung jawab'],
      },
    ],
  },

  // ============================================================================
  // BAB 9: INFERENSI & MENYIMPULKAN NILAI-NILAI DALAM TEKS/PUISI (PDF II.A.6 · Hal. 33–38)
  // ============================================================================
  {
    orderIndex: 9,
    title: 'Menyusun Inferensi dan Menyimpulkan Nilai-Nilai dalam Teks dan Puisi',
    subtitle: 'II.A Pemahaman Inferensial · Tersurat vs Tersirat & Nilai Puisi',
    description:
      'Membedakan informasi tersurat dan tersirat, menyusun kesimpulan inferensial berdasarkan bukti teks, serta mengidentifikasi enam jenis nilai kehidupan dalam puisi.',
    masteryTopicKey: 'menyimpulkan',
    legacyOrderIndex: 12,
    videoUrl: 'https://www.youtube.com/watch?v=2jPpK-IoeIA',
    videoTitle: 'Pembahasan TKA SD: Menyimpulkan Inferensi dan Nilai-Nilai dalam Teks',
    materials: [
      {
        subchapterTitle: 'Menyusun Inferensi dan Membedakan Informasi Tersurat–Tersirat',
        videoUrl: 'https://www.youtube.com/watch?v=2jPpK-IoeIA',
        explanation:
          '**Inferensi** adalah kesimpulan yang diperoleh berdasarkan petunjuk atau informasi dalam teks. Karena informasi tersebut terkadang tidak disampaikan secara langsung, pembaca harus menghubungkan beberapa informasi untuk menemukan maknanya.\n\n| Informasi Tersurat | Informasi Tersirat |\n| --- | --- |\n| Tertulis langsung dalam teks | Tidak ditulis secara langsung |\n| Mudah ditemukan dengan membaca | Perlu dipikirkan dan disimpulkan |\n| Contoh: Budi membawa payung. | Contoh: Budi memperkirakan akan turun hujan. |\n\n**Cara menyusun inferensi:**\n- Baca teks dengan cermat.\n- Temukan informasi penting.\n- Hubungkan beberapa informasi.\n- Gunakan pengetahuan yang sesuai.\n- Buat kesimpulan yang didukung teks (**ingat:** kesimpulan harus berdasarkan bukti dalam teks, bukan sekadar pendapat pribadi).',
        keyPoints: [
          'Informasi tersurat tertulis langsung di dalam bacaan, sedangkan informasi tersirat harus disimpulkan dari petunjuk dan hubungan antarkalimat.',
          'Simpulan inferensial wajib berlandaskan bukti dalam teks, bukan pendapat pribadi tanpa dasar.',
        ],
        examples: [
          '**Puisi "Hujan di Tanah Kering":** Bait 1 menggambarkan tanah retak basah dan daun merekah (keindahan alam), Bait 2 menggambarkan petani tersenyum memandang sawah → Simpulan: hujan membawa **keindahan bagi alam dan kebahagiaan bagi petani**.',
          '**Puisi "Pagi di Desa":** Petani melangkah membawa cangkul bersiap bekerja dan anak-anak berjalan menuju sekolah → Simpulan: pagi menghadirkan **kesibukan warga dalam bekerja dan belajar**.',
        ],
        summary:
          'Inferensi menggabungkan beberapa informasi penting di dalam teks atau puisi untuk menarik simpulan yang didukung bukti bacaan.',
        keywords: ['inferensi', 'informasi tersurat', 'informasi tersirat', 'simpulan puisi'],
      },
      {
        subchapterTitle: 'Menyimpulkan Jenis-Jenis Nilai dalam Puisi',
        explanation:
          '**Nilai dalam puisi** adalah ajaran, pesan, atau prinsip kehidupan yang disampaikan penyair kepada pembaca secara langsung maupun tersirat melalui kata-kata kiasan, gambaran suasana, dan peristiwa.\n\n| Jenis Nilai | Pengertian | Contoh Isi atau Pesan Puisi |\n| --- | --- | --- |\n| Nilai moral | Berkaitan dengan baik dan buruknya perilaku | Kejujuran dan tanggung jawab |\n| Nilai sosial | Berkaitan dengan hubungan antarmanusia | Tolong-menolong dan persahabatan |\n| Nilai agama | Berkaitan dengan keimanan dan hubungan dengan Tuhan | Bersyukur dan berdoa |\n| Nilai budaya | Berkaitan dengan adat dan tradisi masyarakat | Melestarikan budaya daerah |\n| Nilai pendidikan | Berkaitan dengan pembelajaran dan semangat menuntut ilmu | Rajin belajar dan menghargai guru |\n| Nilai lingkungan/ekologis | Berkaitan dengan kepedulian terhadap alam | Menjaga pohon dan kebersihan lingkungan |\n\n**Cara menyimpulkan nilai dalam puisi:**\n1. Baca puisi secara utuh dan pahami tema serta suasananya.\n2. Temukan kata atau larik penting yang menggambarkan sikap, tindakan, atau keadaan.\n3. Pahami pesan penyair atau pelajaran kehidupan yang ingin disampaikan.\n4. Cocokkan pesan puisi dengan jenis nilai kehidupan yang sesuai (**perlu diingat:** satu puisi dapat mengandung lebih dari satu nilai).',
        keyPoints: [
          'Enam jenis nilai dalam puisi: nilai moral, nilai sosial, nilai agama, nilai budaya, nilai pendidikan, dan nilai lingkungan/ekologis.',
          'Satu puisi dapat mengandung lebih dari satu nilai kehidupan; pilih nilai yang paling menonjol sesuai larik puisi.',
        ],
        examples: [
          '**Puisi Ibu:** *"Ibu bangun sebelum mentari / Menyiapkan bekal setiap hari / Tangannya lelah tak pernah mengeluh..."* → Mengandung nilai **kasih sayang, pengorbanan, dan tanggung jawab seorang ibu**.',
          '**Puisi "Sahabat di Kala Hujan":** *"Kubuka payung, kubagi tempat... Tak perlu hadiah untuk berbagi"* → Menunjukkan kepedulian terhadap sesama (**nilai sosial**).',
          '**Puisi "Sungai di Kampungku":** *"Kini sampah memenuhi sungai... Rawat sungai sepanjang masa"* → Mengajak menjaga kebersihan alam (**nilai lingkungan**).',
        ],
        summary:
          'Nilai dalam puisi—baik moral, sosial, agama, budaya, pendidikan, maupun lingkungan—disimpulkan dari tema, larik penting, dan pesan penyair.',
        keywords: ['nilai puisi', 'nilai moral', 'nilai sosial', 'nilai lingkungan', 'nilai agama'],
      },
    ],
  },

  // ============================================================================
  // BAB 10: MENYIMPULKAN SUBSTANSI & RELEVANSI ISI TEKS (PDF II.A.7–8 · Hal. 38–42)
  // ============================================================================
  {
    orderIndex: 10,
    title: 'Menyimpulkan Substansi dan Relevansi Isi dalam Teks',
    subtitle: 'II.A Pemahaman Inferensial · Inti Keseluruhan & Kepaduan Fakta',
    description:
      'Merangkai gagasan utama setiap paragraf menjadi simpulan substansi teks yang menyeluruh serta menilai relevansi hubungan sebab-akibat antardata.',
    masteryTopicKey: 'menyimpulkan',
    legacyOrderIndex: 8,
    videoUrl: 'https://www.youtube.com/watch?v=i9iiKjDJnFo',
    videoTitle: 'Bahasa Indonesia SD: Menyimpulkan Substansi dan Relevansi Isi Teks',
    materials: [
      {
        subchapterTitle: 'Menyimpulkan Isi atau Substansi dalam Teks',
        videoUrl: 'https://www.youtube.com/watch?v=i9iiKjDJnFo',
        explanation:
          '**Menyimpulkan isi atau substansi teks** bertujuan menentukan inti informasi keseluruhan bacaan secara ringkas, menyeluruh, logis, dan tidak menyimpang dari informasi asli.\n\n**Langkah-langkah menyimpulkan isi teks:**\n- **Baca teks secara menyeluruh:** Pahami topik utama dan alur pembahasan.\n- **Tentukan gagasan utama tiap paragraf:** Identifikasi kalimat utama pada setiap paragraf.\n- **Rangkai ide pokok:** Hubungkan gagasan-gagasan utama tersebut menjadi satu pernyataan yang utuh dan padu.',
        keyPoints: [
          'Kesimpulan substansi mewakili seluruh isi teks dari paragraf awal hingga akhir, bukan satu bagian sempit saja.',
          'Hindari pilihan yang terlalu sempit atau bertentangan dengan konteks keseluruhan teks.',
        ],
        examples: [
          '**Bencana Kebakaran Hutan dan Lahan:** Teks memuat dampak karhutla (kesehatan dan pendidikan), penyebab (ulah manusia membuka lahan dibakar), serta solusi (kesadaran, penegakan hukum, dan kerja sama). Maka hal yang perlu dilakukan untuk mencegah dampak buruknya adalah **meningkatkan kesadaran dan kerja sama masyarakat**.',
        ],
        summary:
          'Substansi teks disimpulkan dengan merangkai gagasan utama tiap paragraf menjadi satu pernyataan padu yang logis dan menyeluruh.',
        keywords: ['substansi teks', 'kesimpulan isi', 'gagasan utama'],
      },
      {
        subchapterTitle: 'Menyusun Kesimpulan untuk Menentukan Relevansi Isi dalam Teks',
        explanation:
          '**Menyusun kesimpulan untuk menentukan relevansi isi teks** adalah proses menghubungkan informasi-informasi penting dalam bacaan untuk menilai sejauh mana isi teks tersebut saling berkaitan, logis, dan sesuai dengan topik.\n\nRelevansi isi menunjukkan bahwa setiap paragraf dan rincian informasi saling mendukung ide utama serta mencerminkan hubungan erat antara masalah, fakta pendukung, dan dampak.\n\n**Langkah menentukan relevansi isi teks:**\n- **Menentukan gagasan utama setiap paragraf:** Pahami inti pesan dari paragraf awal hingga akhir.\n- **Menyeleksi informasi pendukung:** Uji apakah detail fakta, contoh, atau alasan pada teks benar-benar mendukung topik utama.\n- **Menghubungkan secara logis:** Perhatikan hubungan antarkalimat untuk melihat apakah kesimpulan memiliki sebab-akibat yang logis.\n- **Menilai kesesuaian dengan konteks:** Pastikan kesimpulan mencakup seluruh fakta penting tanpa memasukkan pendapat pribadi di luar bacaan.',
        keyPoints: [
          'Relevansi isi menilai apakah rincian fakta, contoh, dan dampak antarparagraf mendukung topik utama secara logis.',
          'Kesimpulan yang relevan mencakup keseluruhan masalah, manfaat, dan dampak yang tertera di teks tanpa menambah opini di luar teks.',
        ],
        examples: [
          '**Pentingnya Memilah Sampah Sekolah:** Paragraf 1–3 menjelaskan pengolahan sampah menjadi kompos/daur ulang untuk mengurangi limbah, pencegahan sumber penyakit dari tumpukan sampah, dan terciptanya suasana belajar nyaman → Kesimpulan yang relevan: memilah sampah penting diterapkan di sekolah **karena kegiatan tersebut dapat mencegah penyakit, mengurangi limbah, dan membuat belajar nyaman**.',
        ],
        summary:
          'Kesimpulan relevan tercapai saat gagasan utama, fakta pendukung, dan hubungan sebab-akibat antarparagraf terhubung logis sesuai konteks bacaan.',
        keywords: ['relevansi isi', 'sebab akibat', 'fakta pendukung'],
      },
    ],
  },

  // ============================================================================
  // BAB 11: UNSUR INTRINSIK, PERASAAN & SIFAT TOKOH (PDF II.A.9–10 · Hal. 42–45)
  // ============================================================================
  {
    orderIndex: 11,
    title: 'Menyimpulkan Unsur Intrinsik serta Perasaan dan Sifat Tokoh',
    subtitle: 'II.A Pemahaman Inferensial · Unsur Intrinsik, Emosi & Watak',
    description:
      'Merangkai unsur intrinsik cerita (tokoh, latar, konflik/alur, amanat) serta menyimpulkan perasaan sementara dan sifat dasar tokoh dari ucapan dan tindakan.',
    masteryTopicKey: 'menyimpulkan',
    legacyOrderIndex: 11,
    videoUrl: 'https://www.youtube.com/watch?v=2s1-IrOk7ZU',
    videoTitle: 'Pembahasan TKA SD: Unsur Intrinsik, Amanat & Perasaan Tokoh',
    materials: [
      {
        subchapterTitle: 'Menyusun Kesimpulan Berdasarkan Unsur Intrinsik dalam Teks',
        videoUrl: 'https://www.youtube.com/watch?v=2s1-IrOk7ZU',
        explanation:
          '**Menyusun kesimpulan berdasarkan unsur intrinsik** adalah proses merangkai fakta-fakta penting dalam cerita menjadi satu pernyataan utuh yang menggambarkan inti seluruh cerita.\n\n**Unsur intrinsik untuk menyusun kesimpulan:**\n- **Tokoh dan penokohan:** Pelaku utama dan karakter sifat yang memicu terjadinya peristiwa dalam cerita.\n- **Latar:** Waktu, tempat, dan suasana yang memengaruhi jalan cerita.\n- **Konflik dan alur:** Masalah utama yang dialami tokoh beserta jalannya penyelesaian masalah tersebut.\n- **Amanat:** Pesan moral atau pelajaran hidup yang ingin disampaikan penulis melalui akhir cerita.\n\n**Langkah-langkah menyusun kesimpulan unsur intrinsik:**\n1. Identifikasi tokoh utama dan masalahnya.\n2. Perhatikan cara tokoh menghadapi masalah serta dampak akhir keputusan yang diambil.\n3. Hubungkan sebab munculnya konflik dengan penyelesaian yang dilakukan tokoh.\n4. Tuliskan satu atau dua kalimat ringkas yang memuat gabungan tokoh, tindakan, dan pelajaran dari cerita.',
        keyPoints: [
          'Empat unsur intrinsik pembentuk simpulan cerita: tokoh dan penokohan, latar, konflik dan alur, serta amanat.',
          'Menghubungkan sebab munculnya konflik dengan penyelesaian akhir tokoh mengungkap pesan cerita secara utuh.',
        ],
        examples: [
          '**Pelajaran Berharga untuk Rani:** Rani lupa mengunci pagar depan rumah sehingga ayam tetangga masuk dan merusak pot bunga mawar kesayangannya. Peristiwa rusaknya pot bunga akibat kelalaiannya mendorong Rani berubah menjadi anak yang lebih bertanggung jawab.',
        ],
        summary:
          'Kesimpulan cerita diperoleh dengan mengaitkan tokoh, latar, sebab konflik, penyelesaian, dan amanat menjadi gagasan yang utuh.',
        keywords: ['unsur intrinsik', 'tokoh', 'latar', 'konflik', 'amanat'],
      },
      {
        subchapterTitle: 'Menyimpulkan Perasaan dan Sifat Tokoh dalam Teks',
        explanation:
          'Menyimpulkan perasaan dan sifat tokoh ialah memahami emosi serta karakter pelaku berdasarkan petunjuk langsung maupun tidak langsung pada bacaan.\n\n- **Perasaan tokoh** adalah kondisi emosi sementara akibat suatu peristiwa atau situasi tertentu (contoh: senang, sedih, kecewa, bangga, takut, cemas, atau marah).\n- **Sifat atau watak** adalah ciri kepribadian dasar yang melekat pada tokoh dan memengaruhi tindakannya secara konsisten (contoh: jujur, penolong, ramah, sombong, ceroboh, disiplin, atau serakah).\n\n**Cara menentukan perasaan tokoh:**\n- **Perhatikan tindakan tokoh,** misalnya menundukkan kepala dan meneteskan air mata menunjukkan perasaan sedih.\n- **Perhatikan ucapan atau dialog** yang disampaikan tokoh saat menghadapi situasi.\n- **Hubungkan peristiwa yang menimpa tokoh** dengan emosi wajar yang timbul dari kejadian tersebut.',
        keyPoints: [
          'Perasaan bersifat sementara akibat suatu peristiwa, sedangkan sifat/watak merupakan kepribadian dasar yang konsisten.',
          'Tindakan fisik, dialog, dan konteks peristiwa menjadi kunci membaca perasaan tokoh.',
        ],
        examples: [
          '**Kebaikan Kiku si Kura-Kura:** Saat kantong buah beri milik Tupi terjatuh ke dasar sungai, Tupi menundukkan kepala sambil menangis **sedih** dan merasa sangat **panik** karena tidak bisa berenang mengambil buahnya. Kiku menunjukkan sifat penolong.',
        ],
        summary:
          'Perasaan sementara tokoh dikenali dari ekspresi tindakan, dialog, dan peristiwanya, sementara watak terlihat dari pola perilaku yang konsisten.',
        keywords: ['perasaan tokoh', 'emosi', 'watak', 'tindakan tokoh'],
      },
    ],
  },

  // ============================================================================
  // BAB 12: MENYIMPULKAN PERUBAHAN OBJEK, KARAKTER, PERBEDAAN & LATAR (PDF II.B · Hal. 46–52)
  // ============================================================================
  {
    orderIndex: 12,
    title: 'Menyimpulkan Perubahan Objek, Karakter, Perbedaan Informasi, dan Latar',
    subtitle: 'II.B Pemahaman Inferensial · Teks Fiksi & Nonfiksi',
    description:
      'Menganalisis dan menyimpulkan perubahan kondisi objek, pergeseran watak tokoh, perbedaan atau kontras informasi antarteks, serta perubahan latar tempat, waktu, dan suasana.',
    masteryTopicKey: 'teks',
    legacyOrderIndex: 13,
    videoUrl: 'https://www.youtube.com/watch?v=KPUd9NHA3hw',
    videoTitle: 'Materi TKA SD: Menilai Perubahan Objek, Karakter, Informasi & Latar',
    materials: [
      {
        subchapterTitle: 'Menyimpulkan Perubahan Objek dalam Teks',
        videoUrl: 'https://www.youtube.com/watch?v=KPUd9NHA3hw',
        explanation:
          '**Menyimpulkan perubahan objek** adalah kemampuan memahami bagaimana suatu benda, barang, atau objek fisik mengalami perubahan kondisi, bentuk, fungsi, maupun status dari awal cerita/teks hingga akhir.\n\n**Cara menyimpulkan perubahan objek:**\n- Mengidentifikasi kondisi awal objek saat pertama kali disebutkan dalam teks.\n- Mencari informasi mengenai peristiwa atau tindakan yang memengaruhi objek tersebut.\n- Menarik kesimpulan tentang wujud atau kondisi akhir objek setelah mengalami perubahan.',
        keyPoints: [
          'Selalu bandingkan kondisi awal objek, peristiwa/tindakan yang mengubahnya, dan kondisi akhir objek.',
        ],
        examples: [
          '**Meja Kayu Jati Pak Guru:** Awalnya meja tampak **usang, berdebu, kayunya rapuh, dan warnanya memudar**. Setelah diperbaiki tukang kayu (diperkuat, diampelas, dicat ulang cokelat tua, dan diberi pelapis anti-rayap), meja berubah menjadi **tampak seperti baru, kuat, dan mengilap**.',
        ],
        summary:
          'Perubahan objek disimpulkan dengan membandingkan keadaan awal benda, proses perubahannya, dan wujud akhirnya.',
        keywords: ['perubahan objek', 'kondisi awal', 'kondisi akhir'],
      },
      {
        subchapterTitle: 'Menyimpulkan Perubahan Karakter atau Watak Tokoh',
        explanation:
          '**Menyimpulkan perubahan karakter** adalah proses menganalisis pergeseran sifat, perilaku, kepribadian, atau sudut pandang seorang tokoh seiring berjalannya alur cerita atau peristiwa yang dialaminya.\n\n**Cara menyimpulkan perubahan karakter:**\n- Mencatat sifat atau watak awal tokoh (misalnya egois, ceroboh, pemalu, atau tertutup).\n- Memperhatikan konflik atau pengalaman hidup penting yang dialami tokoh (titik balik).\n- Melihat bagaimana sifat tokoh berkembang di akhir cerita (misalnya menjadi lebih bijaksana, peduli, atau pemberani) akibat peristiwa yang dilaluinya.',
        keyPoints: [
          'Perhatikan perubahan drastis sifat tokoh sebelum dan sesudah mengalami titik balik.',
        ],
        examples: [
          '**Cerita Dika:** Di awal, Dika dikenal **egois dan sombong** (tidak mau meminjamkan alat tulis dan membanggakan nilai). Saat Dika sakit seminggu, teman-teman yang dulu diabaikannya justru datang membawakan catatan dan buah tangan. Di akhir cerita, Dika berubah menjadi **ramah serta suka menolong**.',
        ],
        summary:
          'Perubahan karakter ditelusuri dari watak awal tokoh, titik balik yang dialami, hingga sifat baru di akhir cerita.',
        keywords: ['perubahan karakter', 'watak awal', 'titik balik', 'watak akhir'],
      },
      {
        subchapterTitle: 'Menyimpulkan Perbedaan Informasi dan Perubahan Latar dalam Teks',
        explanation:
          '**Menyimpulkan Perbedaan Informasi dalam Teks:** Kemampuan membandingkan dua atau lebih informasi yang disajikan dalam teks untuk menemukan letak perbedaan, kontras, atau pertentangan data/fakta.\n\n**Cara menyimpulkan perbedaan informasi:**\n- Membaca dan mencermati informasi bagian demi bagian.\n- Membandingkan kondisi, waktu, tempat, atau data pada awal teks/Teks 1 dengan informasi bagian berikutnya/Teks 2.\n- Menyimpulkan poin krusial yang membedakan informasi tersebut secara jelas dan objektif.\n\n**Menyimpulkan Perubahan Latar dalam Teks:** Memahami perpindahan atau perubahan unsur latar, meliputi **latar tempat** (lokasi kejadian), **latar waktu** (kapan peristiwa terjadi), maupun **latar suasana** (kondisi psikologis atau situasi dalam teks).\n\n**Cara menyimpulkan perubahan latar:**\n- Mengidentifikasi keterangan tempat, waktu, atau suasana pada awal bagian cerita.\n- Menemukan kata penghubung atau kalimat penanda perpindahan (misalnya pergeseran waktu dari pagi ke sore/malam, atau kepindahan tempat).\n- Menyimpulkan bagaimana perubahan latar memengaruhi jalan cerita atau kondisi karakter di dalamnya.',
        keyPoints: [
          'Saat membandingkan dua teks, sejajarkan aspek yang sama (misalnya pengelola makanan, asal dapur, dan jenis wadah yang digunakan).',
          'Perubahan latar meliputi perubahan tempat, waktu, dan suasana dari awal ke akhir teks.',
        ],
        examples: [
          '**Perbedaan Teks 1 vs Teks 2 Program Makan Siang:** Teks 1 (SD Merdeka) memakai **katering terpusat dari dapur utama kota dengan wadah plastik sekali pakai**, sedangkan Teks 2 (SD Harapan Bangsa) memberdayakan **kantin lokal/ibu PKK dengan piring dan gelas kaca reusable ramah lingkungan**.',
          '**Perubahan Latar Upacara:** Awalnya **pagi hari yang cerah dengan suasana riang dan khidmat** saat upacara bendera, lalu menjelang **sore hari berubah menjadi sepi, tegang, dan mencekam** akibat hujan deras dan angin kencang.',
        ],
        summary:
          'Membandingkan dua bagian teks mengungkap perbedaan fakta secara objektif, sementara mencermati keterangan waktu, tempat, dan situasi mengungkap perubahan latar.',
        keywords: ['perbedaan informasi', 'kontras teks', 'perubahan latar', 'latar waktu', 'latar suasana'],
      },
    ],
  },

  // ============================================================================
  // BAB 13: UNGKAPAN, PERIBAHASA, DAN MAJAS (PDF II.C · Hal. 52–56)
  // ============================================================================
  {
    orderIndex: 13,
    title: 'Ungkapan, Peribahasa, dan Jenis-Jenis Majas',
    subtitle: 'II.C Pemahaman Inferensial · Makna Kias & Gaya Bahasa',
    description:
      'Memahami makna khusus ungkapan, nasihat dalam peribahasa menurut KBBI, serta ciri dan contoh majas metafora, personifikasi, hiperbola, dan asosiasi.',
    masteryTopicKey: 'kalimat',
    legacyOrderIndex: 18,
    videoUrl: 'https://www.youtube.com/watch?v=wbcrO9P7YeM',
    videoTitle: 'Bahasa Indonesia SD: Ungkapan, Peribahasa, dan Jenis-Jenis Majas',
    materials: [
      {
        subchapterTitle: 'Ungkapan dan Peribahasa beserta Contohnya',
        videoUrl: 'https://www.youtube.com/watch?v=wbcrO9P7YeM',
        explanation:
          '**Ungkapan (KBBI):** Kelompok kata atau gabungan kata yang menyatakan makna khusus (makna unsur-unsurnya sering kali menjadi kabur), yaitu makna di luar makna aslinya.\n\n| Contoh Ungkapan | Makna Khusus |\n| --- | --- |\n| Angkat tangan | Menyerah |\n| Buah tangan | Oleh-oleh |\n| Kepala dingin | Tenang |\n| Rendah hati | Tidak sombong |\n| Meja hijau | Pengadilan |\n| Tutup mata | Berpura-pura tidak tahu masalah yang terjadi |\n| Besar kepala | Sombong, angkuh, jemawa, congkak |\n\n**Peribahasa (KBBI):** Kelompok kata atau kalimat yang memiliki makna tertentu berisikan kalimat ringkas tentang perbandingan, nasihat, dan tingkah laku manusia yang sering diselipkan untuk menasihati, membandingkan, atau menyindir seseorang.\n\n| Contoh Peribahasa | Makna |\n| --- | --- |\n| Ada udang di balik batu | Ada maksud tersembunyi |\n| Bagai air dengan minyak | Dua hal yang tidak bisa dipersatukan |\n| Dikasih hati minta jantung | Orang yang tidak tahu berterima kasih |\n| Gali lubang tutup lubang | Berhutang untuk membayar hutang yang lain |\n| Kacang lupa kulitnya | Seseorang yang lupa akan asal-usulnya |\n| Kecil-kecil cabai rawit | Terlihat kecil tetapi pemberani, cerdik, atau membahayakan |',
        keyPoints: [
          'Ungkapan adalah gabungan kata bermakna khusus di luar arti kata penyusunnya.',
          'Peribahasa adalah kalimat ringkas berisi perbandingan, nasihat, atau aturan tingkah laku.',
        ],
        examples: [
          'Dalam dialog Boni dan Lani: *"Kamu kan ketua kelas, tolong tutup mata saja buat kejadian kali ini."* → Makna ungkapan **tutup mata** adalah **berpura-pura tidak tahu masalah yang terjadi**.',
          'Pada kalimat *"Memang, Siti besar kepala"* → Makna yang menggambarkan watak Siti adalah **congkak** dan **jemawa** (sombong dan angkuh).',
        ],
        summary:
          'Ungkapan dan peribahasa mengandung makna khusus dan nasihat kehidupan yang perlu dipahami sesuai konteks kalimat atau dialog.',
        keywords: ['ungkapan', 'peribahasa', 'tutup mata', 'besar kepala', 'KBBI'],
      },
      {
        subchapterTitle: 'Empat Jenis Majas: Metafora, Personifikasi, Hiperbola, dan Asosiasi',
        explanation:
          '1. **Majas Metafora:** Pemakaian kata atau kelompok kata bukan dengan arti sebenarnya, melainkan sebagai lukisan berdasarkan persamaan atau perbandingan secara langsung **tanpa menggunakan kata "seperti" atau "bagai"**.\n   - Pemuda adalah *tulang punggung* negara. (*tulang punggung* = seseorang yang menjadi pokok kekuatan)\n   - *Tikus kantor* masih berkeliaran bebas di negeri ini. (*tikus kantor* = koruptor)\n   - Si *jago merah* melahap habis puluhan rumah di dalam desa itu. (*jago merah* = api)\n   - *Dewi malam* telah menyinarkan seberkas cahaya dari balik awan. (*dewi malam* = bulan)\n\n2. **Majas Personifikasi:** Perumpamaan benda mati seolah-olah hidup sebagai orang atau manusia.\n   - Salju turun menyelimuti hampir seisi kota.\n   - Matahari tersenyum pagi ini.\n   - Angin puting beliung itu menyapu bersih kota-kota yang dilaluinya.\n\n3. **Majas Hiperbola:** Ungkapan kiasan yang dibesar-besarkan (berlebih-lebihan) untuk menekankan suatu hal dan memperoleh efek tertentu.\n   - Aku sudah menunggu seribu tahun untuk bertemu denganmu.\n   - Tas itu berat sekali, rasanya seperti membawa sejuta ton batu.\n   - Air matanya mengalir seperti sungai yang tak pernah berhenti.\n   - Suaranya begitu keras, seolah-olah bisa mengguncang bumi.\n   - Suaranya menggelegar membelah angkasa.\n   - Tubuhnya tinggal kulit yang membalut tulang.\n   - Para pahlawan berjuang hingga titik darah penghabisan.\n\n4. **Majas Asosiasi:** Majas yang menghubungkan dua hal yang berbeda berdasarkan hubungan atau kesamaan antara keduanya untuk menciptakan gambaran yang lebih kuat.\n   - Melihat wajahmu, aku teringat musim semi. (menghubungkan wajah seseorang dengan musim semi yang indah)\n   - Suara pianonya seperti air terjun. (menghubungkan suara piano dengan air terjun yang indah dan dinamis)',
        keyPoints: [
          'Metafora: perbandingan langsung tanpa kata seperti/bagai.',
          'Personifikasi: benda mati berperilaku seperti manusia.',
          'Hiperbola: ungkapan yang dilebih-lebihkan untuk penekanan.',
          'Asosiasi: menghubungkan dua hal berbeda berdasarkan kesamaan sifat/kesan (sering memakai kata seperti atau mengingatkan pada sesuatu).',
        ],
        examples: [
          'Metafora: *jago merah* (api), *dewi malam* (bulan), *tikus kantor* (koruptor), *tulang punggung* (penopang utama).',
          'Personifikasi: *Matahari tersenyum pagi ini*; Hiperbola: *Menunggu seribu tahun*; Asosiasi: *Suara pianonya seperti air terjun*.',
        ],
        summary:
          'Empat majas utama—metafora, personifikasi, hiperbola, dan asosiasi—memperindah kalimat melalui perbandingan, sifat manusia pada benda mati, penekanan berlebih, dan kesamaan kesan.',
        keywords: ['majas', 'metafora', 'personifikasi', 'hiperbola', 'asosiasi'],
      },
    ],
  },

  // ============================================================================
  // BAB 14: MENILAI RELEVANSI PERISTIWA & REFLEKSI KEHIDUPAN (PDF III.A · Hal. 57–62)
  // ============================================================================
  {
    orderIndex: 14,
    title: 'Menilai Relevansi Peristiwa dengan Kehidupan Sehari-Hari',
    subtitle: 'III.A Evaluasi dan Apresiasi · Refleksi Peristiwa, Keteladanan & Pengetahuan Baru',
    description:
      'Merefleksikan kejadian dalam teks, nilai keteladanan tokoh, pengetahuan baru, dan peristiwa kreatif dalam bacaan ke dalam perilaku nyata sehari-hari.',
    masteryTopicKey: 'penalaran',
    legacyOrderIndex: 21,
    videoUrl: 'https://www.youtube.com/watch?v=aCkVVeQktrI',
    videoTitle: 'Materi TKA SD: Menilai Relevansi dan Refleksi Peristiwa Sehari-hari',
    materials: [
      {
        subchapterTitle: 'Merefleksi Peristiwa dan Nilai Keteladanan dalam Teks',
        videoUrl: 'https://www.youtube.com/watch?v=aCkVVeQktrI',
        explanation:
          '**Relevansi peristiwa** adalah keterkaitan kejadian pada cerita dengan pengalaman dalam kehidupan sehari-hari. Sebuah teks dianggap relevan jika pembaca merasakan hubungan dengan tokoh atau kejadian sehingga dapat mengambil pelajaran.\n\n**1. Merefleksi peristiwa/kejadian dalam teks:** Refleksi adalah kegiatan berpikir kembali atau merenungkan peristiwa yang dibaca lalu menarik makna untuk diterapkan sehari-hari.\n- **Tujuan refleksi teks:** (a) Memahami pesan moral atau amanat lebih mendalam; (b) Menyadari tindakan tokoh yang patut ditiru atau dihindari; (c) Menghubungkan cerita fiksi maupun nonfiksi dengan kenyataan yang pernah dialami.\n- **Langkah refleksi:** Baca dan pahami isi teks dengan teliti → Temukan masalah utama atau peristiwa penting tokoh → Ambil nilai positifnya untuk memperbaiki sikap atau kebiasaan sehari-hari.\n\n**2. Merefleksikan nilai-nilai keteladanan dalam teks:** Nilai keteladanan adalah sikap atau perilaku baik dari tokoh (cerita, biografi, atau dongeng) yang patut ditiru.\n- **Cara menemukan:** Baca keseluruhan teks secara saksama, perhatikan tindakan/ucapan/cara menghadapi masalah, dan catat sifat positif tokoh (jujur, kerja keras, peduli sesama, berani).\n- **Cara menerapkan:** Hubungkan sifat baik tokoh dengan diri sendiri lalu praktikkan di rumah, sekolah, atau masyarakat.',
        keyPoints: [
          'Refleksi berarti menerapkan nilai baik atau pelajaran dari bacaan menjadi tindakan nyata di rumah, sekolah, atau masyarakat.',
          'Sekadar menceritakan ulang atau mencatat isi teks belum termasuk perubahan tindakan nyata (refleksi).',
        ],
        examples: [
          '**Refleksi Peristiwa (Dimas):** Setelah membaca kisah tolong-menolong, Dimas ikut membantu kakek pemulung mendorong gerobak di tanjakan → Mencerminkan sikap **menolong orang lain yang sedang mengalami kesulitan**.',
          '**Refleksi Keteladanan (Ki Hajar Dewantara):** Meski menghadapi kesulitan dan pengasingan, Ki Hajar Dewantara tetap mendirikan Taman Siswa → Refleksi teladan bagi siswa: **tekun belajar meskipun fasilitas terbatas** dan **mengingatkan teman yang berbuat tidak adil**.',
        ],
        summary:
          'Refleksi peristiwa dan keteladanan mengubah pelajaran dari kisah tokoh maupun biografi menjadi sikap dan tindakan terpuji di dunia nyata.',
        keywords: ['relevansi peristiwa', 'refleksi teks', 'keteladanan tokoh', 'Ki Hajar Dewantara'],
      },
      {
        subchapterTitle: 'Merefleksi Pengetahuan Baru dan Peristiwa Serupa Sehari-Hari',
        explanation:
          '**3. Merefleksi pengetahuan baru dari teks:** Proses menghubungkan informasi atau hal baru dari teks bacaan dengan pengalaman, perasaan, dan situasi nyata. Tujuannya agar ilmu tidak sekadar menjadi hafalan, melainkan mengubah perilaku menjadi lebih baik dan membantu mengambil keputusan bijak.\n- *Contoh:* Setelah membaca teks tentang mengurangi sampah plastik, seorang siswa membawa botol minum sendiri ke sekolah agar tidak membeli air kemasan plastik.\n\n**4. Merefleksikan contoh peristiwa sehari-hari berdasarkan kejadian tokoh:** Menghubungkan pengalaman atau kejadian yang dialami tokoh dalam buku/cerita dengan peristiwa nyata guna mengambil amanat yang dapat diterapkan.\n- **Cara refleksi:** (a) Pahami masalah tokoh dan cara ia menyelesaikannya; (b) Pikirkan apa yang sebaiknya kita lakukan jika menghadapi situasi serupa di dunia nyata.',
        keyPoints: [
          'Refleksi pengetahuan baru ditunjukkan oleh perubahan kebiasaan nyata, bukan sekadar menceritakan ulang isi artikel.',
          'Contoh refleksi peristiwa tokoh mencari kesamaan tindakan kreatif atau pemecahan masalah dalam kehidupan sehari-hari.',
        ],
        examples: [
          '**Pengetahuan Baru (Andi & Manfaat Sarapan Pagi):** Setelah membaca artikel tentang sarapan, tindakan refleksi nyata Andi adalah **mulai bangun lebih pagi agar memiliki waktu sarapan** dan **selalu makan setangkup roti setiap pagi sebelum sekolah agar fokus belajar**.',
          '**Peristiwa Serupa (Heru dan Juju):** Heru dan Juju berkreasi membuat mobil-mobilan dari botol bekas karena harga mainan terlalu mahal → Peristiwa serupa dalam kehidupan sehari-hari: **Sinta membuat bunga dari plastik kantong belanja** dan **Safa menyambung dua tongkat untuk memetik buah mangga**.',
        ],
        summary:
          'Merefleksi pengetahuan baru dan peristiwa tokoh berarti mewujudkan informasi bacaan menjadi kebiasaan baik dan kreativitas pemecahan masalah sehari-hari.',
        keywords: ['pengetahuan baru', 'perubahan perilaku', 'kreativitas', 'refleksi'],
      },
    ],
  },

  // ============================================================================
  // BAB 15: MENILAI KESESUAIAN ANTARUNSUR DAN ANTARINFORMASI (PDF III.B · Hal. 62–66)
  // ============================================================================
  {
    orderIndex: 15,
    title: 'Menilai Kesesuaian Antarunsur dan Antarinformasi dalam Teks',
    subtitle: 'III.B Evaluasi dan Apresiasi · Kesesuaian Judul, Ilustrasi & Isi Teks',
    description:
      'Mencermati kesesuaian antara bagian-bagian teks seperti judul dan ilustrasi dengan keseluruhan informasi isi teks.',
    masteryTopicKey: 'penalaran',
    legacyOrderIndex: 22,
    videoUrl: 'https://www.youtube.com/watch?v=Zm08XoDASw4',
    videoTitle: 'Materi TKA SD: Menilai Kesesuaian Antarunsur dan Informasi Teks',
    materials: [
      {
        subchapterTitle: 'Menilai Kesesuaian Judul dengan Isi Teks',
        videoUrl: 'https://www.youtube.com/watch?v=Zm08XoDASw4',
        explanation:
          '**Menilai kesesuaian antarunsur atau antarinformasi dalam teks** berarti mencermati apakah bagian-bagian teks—seperti **judul** atau **ilustrasi**—sudah sesuai dengan isi teks.\n\n**Langkah-langkah menilai kesesuaian:**\n1. Pahami dulu isi teksnya dengan membaca seluruh kalimat dalam teks secara cermat.\n2. Tentukan inti isi teks serta tokoh dan peristiwa utamanya.\n3. Periksa dan tentukan kesesuaian antara judul atau ilustrasi yang ditawarkan dengan keseluruhan isi teks.',
        keyPoints: [
          'Judul yang sesuai harus mencerminkan tokoh utama dan inti peristiwa keseluruhan bacaan, tidak bertentangan dengan nasib akhir tokoh.',
          'Judul tidak boleh diambil dari tokoh sampingan jika bukan pusat peristiwa.',
        ],
        examples: [
          '**Fabel Semut, Merpati, dan Pemburu:** Merpati menyelamatkan Semut yang hanyut dengan daun, lalu keesokan harinya Semut menggigit kaki Pemburu sehingga Merpati selamat.\n  - Judul *"Balas Budi Seekor Semut"* → **Sesuai** (inti cerita adalah balas budi Semut kepada Merpati).\n  - Judul *"Pemburu Gagal Beraksi"* → **Tidak Sesuai** (tokoh utama adalah Semut dan Merpati, bukan Pemburu).\n  - Judul *"Semut dan Merpati yang Malang"* → **Tidak Sesuai** (keduanya berhasil selamat, jadi nasibnya tidak malang).',
        ],
        summary:
          'Kesesuaian judul dinilai dengan mencocokkan tokoh utama dan alur keseluruhan peristiwa di dalam teks.',
        keywords: ['kesesuaian antarunsur', 'judul teks', 'isi teks'],
      },
      {
        subchapterTitle: 'Menilai Kesesuaian Ilustrasi Gambar dengan Informasi Teks',
        illustrationUrl: '/assets/bindo_sembagi/bab15_tempat_sampah.png',
        explanation:
          'Selain judul, teks informasi sering dilengkapi **gambar atau ilustrasi**. Pembaca perlu membandingkan detail pada gambar (seperti warna, label, atau simbol) dengan penjelasan tertulis di dalam teks.\n\nPada teks **Jenis-Jenis Sampah dan Cara Membuangnya** (lihat gambar tiga tempat sampah di atas), warna tempat sampah dibuat berbeda sesuai jenis sampahnya:\n- **Hijau** = Sampah organik (mudah terurai: daun kering, sisa makanan, buah-buahan, kotoran hewan).\n- **Kuning** = Sampah anorganik (sulit terurai: plastik, botol plastik, kaleng, kertas).\n- **Merah** = Sampah B3 (berbahaya: baterai, lampu neon, pecahan kaca, aki).',
        keyPoints: [
          'Perhatikan label, warna, dan keterangan pada gambar lalu bandingkan langsung dengan kalimat penjelasan dalam teks.',
          'Warna tempat sampah pada ilustrasi berfungsi menunjukkan jenis-jenis sampah dan memudahkan memilah sampah, bukan menggambarkan warna fisik sampah yang dimasukkan.',
        ],
        examples: [
          '**Fungsi warna tempat sampah pada gambar:**\n  - *Menunjukkan jenis-jenis sampah* → **Sesuai**\n  - *Menggambarkan warna sampah yang dimasukkan* → **Tidak Sesuai**\n  - *Memudahkan memilah sampah* → **Sesuai**',
        ],
        summary:
          'Kesesuaian ilustrasi dan teks diperiksa dengan mencocokkan simbol, warna, dan label pada gambar terhadap fakta tertulis di bacaan.',
        keywords: ['kesesuaian ilustrasi', 'tempat sampah', 'organik', 'anorganik', 'B3'],
      },
    ],
  },

  // ============================================================================
  // BAB 16: MENYIMPULKAN RESPONS EMOSIONAL TERHADAP UNSUR TEKS FIKSI (PDF III.C · Hal. 66–70)
  // ============================================================================
  {
    orderIndex: 16,
    title: 'Menyimpulkan Respons Emosional Terhadap Unsur Teks Fiksi',
    subtitle: 'III.C Evaluasi dan Apresiasi · Perasaan Tokoh, Reaksi & Empati Pembaca',
    description:
      'Menganalisis dan menyimpulkan perasaan tokoh maupun respons emosional pembaca (menyesal, sedih, marah, empati) berdasarkan peristiwa dalam cerita fiksi.',
    masteryTopicKey: 'teks',
    legacyOrderIndex: 23,
    videoUrl: 'https://www.youtube.com/watch?v=WMT4NBBQjb0',
    videoTitle: 'Materi TKA SD: Menyimpulkan Respons Emosional dalam Teks Fiksi',
    materials: [
      {
        subchapterTitle: 'Langkah Menyimpulkan Respons Emosional dalam Teks Fiksi',
        videoUrl: 'https://www.youtube.com/watch?v=WMT4NBBQjb0',
        explanation:
          '**Menyimpulkan respons emosional** adalah kemampuan menganalisis dan menyimpulkan perasaan tokoh atau pembaca setelah membaca atau mengalami kejadian dalam cerita. Pembaca dapat memahami perasaan tokoh setelah mengidentifikasi unsur-unsur penyebabnya serta memperkirakan kejadian lanjutan yang berkaitan dengan isi cerita.\n\n**Langkah menyimpulkan respons emosional terhadap teks fiksi:**\n1. Membaca teks fiksi dengan saksama.\n2. Memahami peristiwa utama yang dialami tokoh.\n3. Menentukan perasaan tokoh berdasarkan unsur-unsur teks fiksi.\n4. Memperkirakan kejadian apabila teks berlanjut.',
        keyPoints: [
          'Empat langkah menyimpulkan respons emosional: baca saksama, pahami peristiwa utama, tentukan perasaan tokoh, dan perkirakan kelanjutannya.',
          'Bedakan dengan cermat subjek pelaku peristiwa dalam cerita agar tidak salah menyetujui pernyataan yang keliru.',
        ],
        examples: [
          '**Kisah Danau Toba:** Toba melanggar janjinya kepada istrinya dengan membentak Samosir ("Dasar anak ikan!") sehingga desa tenggelam.\n  - Jika memosisikan diri sebagai Toba setelah mengetahui akibatnya: **Aku akan menyesal atas kesalahan karena telah menyebabkan desa tenggelam**.\n  - Reaksi Ibu Samosir setelah Toba melanggar janji: **menangis karena mendengar kutukan** (Setuju) dan **menyuruh Samosir berlari ke atas bukit** (Setuju). Sedangkan pernyataan *"Ibu Samosir menyemburkan air dari bekas pijakan kakinya"* adalah **Tidak Setuju**, karena dalam teks tertulis *"dari bekas pijakan kaki istri dan anak Toba, menyemburlah air yang sangat deras"*.',
        ],
        summary:
          'Respons emosional tokoh disimpulkan dengan mencermati peristiwa utama, janji/konflik cerita, dan tindakan akibat emosi tersebut.',
        keywords: ['respons emosional', 'teks fiksi', 'perasaan tokoh', 'Danau Toba'],
      },
      {
        subchapterTitle: 'Membedakan Respons Emosional Pembaca terhadap Tokoh Cerita',
        explanation:
          'Selain perasaan tokoh di dalam cerita, soal TKA sering menyajikan beberapa tanggapan pembaca terhadap perilaku tokoh dalam sebuah dongeng atau cerpen. Pembaca perlu membedakan jenis emosi yang muncul pada setiap tanggapan, misalnya antara **kemarahan/kekesalan** terhadap tokoh antagonis dan **empati/kasihan** terhadap tokoh protagonis.',
        keyPoints: [
          'Ungkapan seperti "sungguh keterlaluan" dan "tidak tahu diri" menunjukkan respons kemarahan.',
          'Ungkapan seperti "kasihan..." dan saran yang membela tokoh yang tertindas menunjukkan respons empati.',
        ],
        examples: [
          '**Bawang Merah dan Bawang Putih (Tanggapan 3 Murid):**\n  - **Tati:** *"Bawang Merah sungguh keterlaluan. Bisa-bisanya dia bersantai saat Bawang Putih mengerjakan semua pekerjaan rumah!"* → Menunjukkan **kemarahan**.\n  - **Denis:** *"Bawang Merah memang tidak tahu diri!"* → Sependapat dengan Tati (sama-sama menunjukkan **kemarahan**).\n  - **Danu:** *"Kasihan Bawang Putih. Seharusnya ibunya menasihati Bawang Merah!"* → Menunjukkan sikap **empati** kepada Bawang Putih (bukan kemarahan seperti Tati dan Denis).',
        ],
        summary:
          'Memperhatikan pilihan kata pada tanggapan pembaca membantu membedakan respons emosional berupa kemarahan dari respons berupa empati.',
        keywords: ['tanggapan pembaca', 'kemarahan', 'empati', 'Bawang Merah dan Bawang Putih'],
      },
    ],
  },
];
