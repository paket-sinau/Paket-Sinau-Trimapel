import { db, newUuid } from './db';
import type { TkaSeedPackageDef, TkaSeedQuestionDef } from './tka2026Seed';

// ============================================================================
// PAKET ASESMEN TKA 1 - BAHASA INDONESIA SD/MI (25 SOAL)
// ============================================================================

const PASSAGE_KEJUJURAN = `Kejujuran di Pagi Hari

Pagi itu, udara terasa sangat dingin. Dika berjalan menyusuri trotoar menuju sekolahnya. Tiba-tiba, matanya tertuju pada sebuah benda berwarna cokelat di dekat bangku taman. Dika mendekat dan mengambilnya. Ternyata itu adalah sebuah dompet kulit yang tebal.

Dika membuka dompet itu perlahan. Jantungnya berdebar kencang melihat lembaran uang berwarna merah dan biru di dalamnya. Ada juga kartu identitas atas nama Pak Suryo. "Wah, uang ini pasti sangat penting bagi Pak Suryo," gumam Dika dalam hati. Tanpa ragu, Dika bergegas menuju pos satpam sekolah dan menyerahkan dompet tersebut kepada Pak Tarjo, satpam sekolah yang sedang berjaga.`;

const PASSAGE_SAYURAN = `Pentingnya Mengonsumsi Sayuran

Sayuran merupakan sumber vitamin dan mineral yang sangat dibutuhkan oleh tubuh manusia. Mengonsumsi sayuran secara rutin dapat memberikan banyak manfaat kesehatan. Berbagai jenis sayuran, seperti bayam, kangkung, dan wortel, mengandung zat besi yang baik untuk mencegah anemia.

Selain itu, sayuran juga kaya akan serat. Serat sangat berguna untuk melancarkan pencernaan. Jika kita kurang makan sayur, tubuh akan mudah terserang penyakit seperti sembelit. Oleh karena itu, Kementerian Kesehatan sangat menyarankan anak-anak usia sekolah untuk mengonsumsi minimal tiga porsi sayuran setiap harinya agar tubuh tumbuh kuat dan otak dapat berpikir dengan optimal.`;

const PASSAGE_BELALANG = `Belalang yang Malas

Di sebuah ladang yang luas, hiduplah sekelompok semut yang rajin. Setiap hari, mereka bergotong royong mengumpulkan biji-bijian. Mereka menyimpan makanan itu di dalam sarang bawah tanah untuk persiapan musim dingin. Di dekat sarang semut, tinggallah seekor belalang yang gemar bernyanyi dan bermain biola.

"Hai Semut, untuk apa kalian bersusah payah? Musim dingin masih lama. Mari bernyanyi bersamaku!" ejek Belalang. Semut tidak menghiraukan ejekan itu dan terus bekerja. Saat musim dingin tiba, salju turun dengan lebat menutupi ladang. Belalang kelaparan dan kedinginan karena tidak memiliki simpanan makanan. Ia pun menyesali kemalasannya.`;

const PASSAGE_SIKLUS_AIR = `Siklus Air di Bumi

Pernahkah kamu berpikir dari mana asalnya hujan? Hujan terjadi karena adanya proses siklus air. Proses ini dimulai dari pemanasan air laut, danau, dan sungai oleh sinar matahari. Air tersebut menguap ke udara dan berubah menjadi gas. Proses penguapan ini disebut evaporasi.

Uap air yang naik ke udara akan berkumpul membentuk awan. Ketika awan sudah sangat tebal dan tidak mampu lagi menampung titik-titik air, maka air akan jatuh ke bumi. Peristiwa jatuhnya air ke bumi inilah yang kita sebut sebagai presipitasi atau hujan. Air hujan akan kembali mengalir ke sungai dan laut, dan proses ini berulang terus-menerus.`;

const PASSAGE_RODA_DUA_NINA = `Roda Dua Nina

Sore itu, Nina menatap sepeda barunya dengan perasaan campur aduk. Ia sangat ingin bisa bersepeda seperti teman-temannya, tetapi ketakutan selalu menghantuinya. Kakaknya, Bima, menghampiri Nina. "Ayo, Nin! Kakak pegangi dari belakang. Kamu pasti bisa," bujuk Bima.

Dengan gemetar, Nina menaiki pedal. Sepedanya bergoyang ke kiri dan ke kanan. "Fokus ke depan, jangan lihat ke bawah!" teriak Bima. Tiba-tiba, roda depan membentur batu kecil. Keseimbangan Nina hilang, dan ia pun terjatuh ke rumput. Lututnya terasa perih. Air mata mulai menggenang di pelupuk matanya. Namun, melihat teman-temannya bersepeda riang di ujung jalan, Nina mengusap air matanya dan bangkit berdiri. Ia meraih stang sepedanya kembali.`;

export const BINDO_ASESMEN_1_QUESTIONS: TkaSeedQuestionDef[] = [
  // Soal 1 - 5: Kejujuran di Pagi Hari
  {
    subchapter: 'Pemahaman Tekstual - Kosakata',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KEJUJURAN,
    promptText:
      "Makna kata 'menggenang' pada kalimat 'Air mata mulai menggenang di pelupuk matanya' yang paling tepat adalah...",
    explanation:
      'Menggenang memiliki arti terhenti mengalir atau berkumpul di suatu tempat (seperti air yang tertahan di mata).',
    options: [
      { key: 'A', text: 'Mengalir dengan deras', isCorrect: false },
      { key: 'B', text: 'Berkumpul dan tidak mengalir', isCorrect: true },
      { key: 'C', text: 'Jatuh berderai-derai', isCorrect: false },
      { key: 'D', text: 'Kering dan tidak ada air', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Informasi Tersurat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KEJUJURAN,
    promptText: 'Siapakah yang ditemui Dika untuk menyerahkan dompet yang ia temukan?',
    explanation:
      'Berdasarkan kalimat terakhir di paragraf 2, Dika menyerahkan dompet tersebut kepada Pak Tarjo, satpam sekolah.',
    options: [
      { key: 'A', text: 'Pak Suryo', isCorrect: false },
      { key: 'B', text: 'Kepala Sekolah', isCorrect: false },
      { key: 'C', text: 'Pak Tarjo', isCorrect: true },
      { key: 'D', text: 'Polisi', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Watak Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KEJUJURAN,
    promptText: 'Berdasarkan teks, kesimpulan yang tepat mengenai watak Dika adalah...',
    explanation:
      'Dika menyerahkan dompet tebal berisi uang yang bukan miliknya kepada pihak berwenang (satpam), ini mencerminkan sikap jujur dan bertanggung jawab.',
    options: [
      { key: 'A', text: 'Cerdik dan cepat tanggap', isCorrect: false },
      { key: 'B', text: 'Jujur dan bertanggung jawab', isCorrect: true },
      { key: 'C', text: 'Pintar dan berani', isCorrect: false },
      { key: 'D', text: 'Suka mencari perhatian', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Amanat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KEJUJURAN,
    promptText: 'Pesan moral (amanat) utama yang ingin disampaikan pengarang melalui teks tersebut adalah...',
    explanation:
      'Amanat cerita adalah kita harus bertindak jujur dengan mengembalikan barang milik orang lain yang kita temukan, seperti tindakan Dika.',
    options: [
      { key: 'A', text: 'Jangan pergi ke sekolah sendirian di pagi hari.', isCorrect: false },
      { key: 'B', text: 'Sebaiknya kita menyimpan barang berharga di dalam tas.', isCorrect: false },
      { key: 'C', text: 'Barang yang ditemukan di jalan adalah rezeki kita.', isCorrect: false },
      { key: 'D', text: 'Kita harus mengembalikan barang yang bukan milik kita.', isCorrect: true },
    ],
  },
  {
    subchapter: 'Evaluasi - Kesesuaian Nilai',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_KEJUJURAN,
    promptText:
      'Tentukan Benar atau Salah pernyataan berikut berdasarkan kesesuaiannya dengan kejadian pada teks!',
    explanation:
      '1. Dika berniat menggunakan uang (Salah, Dika menyerahkannya ke satpam). 2. Tindakan Dika patut dicontoh (Benar). 3. Tokoh satpam menjalankan perannya menerima laporan (Benar).',
    categoryItems: [
      {
        itemText: 'Dika berniat menggunakan sebagian uang tersebut untuk jajan karena ia menemukannya di jalan.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Tindakan Dika merupakan contoh penerapan nilai sila Pancasila di lingkungan sekolah.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Pak Tarjo adalah orang yang tepat bagi Dika untuk melaporkan penemuannya di area sekolah.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },

  // Soal 6 - 10: Pentingnya Mengonsumsi Sayuran
  {
    subchapter: 'Pemahaman Inferensial - Ide Pokok',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAYURAN,
    promptText: 'Ide pokok paragraf pertama pada teks tersebut adalah...',
    explanation:
      "Kalimat utama paragraf 1 terletak di awal: 'Sayuran merupakan sumber vitamin dan mineral yang sangat dibutuhkan oleh tubuh manusia'.",
    options: [
      { key: 'A', text: 'Bayam dan kangkung baik untuk mencegah penyakit anemia.', isCorrect: false },
      { key: 'B', text: 'Sayuran sangat bermanfaat untuk menjaga pencernaan.', isCorrect: false },
      { key: 'C', text: 'Sayuran adalah sumber vitamin dan mineral yang dibutuhkan tubuh.', isCorrect: true },
      { key: 'D', text: 'Anak-anak sekolah wajib makan tiga porsi sayuran.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Akibat',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SAYURAN,
    promptText:
      'Berdasarkan teks, apa yang akan terjadi jika seorang anak kurang mengonsumsi sayuran? (Jawaban lebih dari satu)',
    explanation:
      'Paragraf 2 menyatakan bahwa serat dalam sayuran melancarkan pencernaan. Jika kurang, akan mudah terserang sembelit. Opsi B dan C benar.',
    options: [
      { key: 'A', text: 'Tubuhnya akan kelebihan zat besi.', isCorrect: false },
      { key: 'B', text: 'Sistem pencernaannya menjadi tidak lancar.', isCorrect: true },
      { key: 'C', text: 'Mudah terserang penyakit sembelit.', isCorrect: true },
      { key: 'D', text: 'Otaknya akan langsung berhenti berpikir.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Kosakata Khusus',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAYURAN,
    promptText: "Kata 'optimal' pada akhir paragraf kedua memiliki makna yang paling dekat dengan...",
    explanation: 'Optimal berarti mencapai kondisi yang paling baik atau tertinggi/maksimal.',
    options: [
      { key: 'A', text: 'Cepat', isCorrect: false },
      { key: 'B', text: 'Terbaik/Maksimal', isCorrect: true },
      { key: 'C', text: 'Lama', isCorrect: false },
      { key: 'D', text: 'Seadanya', isCorrect: false },
    ],
  },
  {
    subchapter: 'Evaluasi - Relevansi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAYURAN,
    promptText:
      'Rani adalah siswa kelas 5 SD. Ia selalu menolak jika ibunya memasak sayur bayam. Berdasarkan teks, nasihat terbaik apa yang bisa diberikan kepada Rani?',
    explanation:
      'Teks menyatakan sayur (termasuk bayam) penting untuk melancarkan pencernaan dan membuat tubuh kuat.',
    options: [
      { key: 'A', text: 'Rani boleh tidak makan bayam asalkan banyak minum susu kemasan.', isCorrect: false },
      { key: 'B', text: 'Rani sebaiknya makan bayam agar pencernaannya lancar dan tubuhnya kuat.', isCorrect: true },
      { key: 'C', text: 'Rani harus makan bayam agar ia bisa berlari dengan sangat cepat.', isCorrect: false },
      { key: 'D', text: 'Bayam tidak wajib dimakan, yang penting Rani makan nasi yang banyak.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Identifikasi Informasi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SAYURAN,
    promptText:
      'Berdasarkan teks informasi tersebut, tentukan Benar atau Salah pernyataan-pernyataan di bawah ini!',
    explanation:
      '1. Serat melancarkan pencernaan (Sesuai paragraf 2). 2. Kemenkes menyarankan 5 porsi (Salah, teks menyebut 3 porsi). 3. Bayam mengandung zat besi (Sesuai paragraf 1).',
    categoryItems: [
      {
        itemText: 'Kandungan serat pada sayuran memiliki peran penting dalam melancarkan sistem pencernaan manusia.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Kementerian Kesehatan menyarankan anak usia sekolah untuk makan minimal lima porsi sayuran sehari.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Zat besi yang terkandung di dalam bayam dan wortel bermanfaat untuk mencegah penyakit anemia.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },

  // Soal 11 - 15: Belalang yang Malas
  {
    subchapter: 'Pemahaman Inferensial - Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_BELALANG,
    promptText: 'Perbedaan utama sifat antara Semut dan Belalang dalam cerita tersebut adalah...',
    explanation:
      'Teks jelas menggambarkan Semut bekerja keras menyiapkan makanan, sedangkan Belalang malas dan hanya bernyanyi tanpa persiapan.',
    options: [
      { key: 'A', text: 'Semut suka bermain, Belalang suka bekerja.', isCorrect: false },
      { key: 'B', text: 'Semut pemalas, Belalang rajin bernyanyi.', isCorrect: false },
      { key: 'C', text: 'Semut pekerja keras, Belalang tidak memikirkan masa depan.', isCorrect: true },
      { key: 'D', text: 'Semut serakah, Belalang suka berbagi makanan.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Informasi Tersurat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_BELALANG,
    promptText: 'Apa alasan semut mengumpulkan biji-bijian setiap hari?',
    explanation:
      "Kalimat ke-3 paragraf 1: 'Mereka menyimpan makanan itu di dalam sarang bawah tanah untuk persiapan musim dingin.'",
    options: [
      { key: 'A', text: 'Untuk dijual kepada serangga lain di ladang.', isCorrect: false },
      { key: 'B', text: 'Sebagai persiapan menghadapi musim dingin yang akan datang.', isCorrect: true },
      { key: 'C', text: 'Untuk membangun sarang bawah tanah yang lebih besar.', isCorrect: false },
      { key: 'D', text: 'Karena mereka tidak menyukai suara nyanyian belalang.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Evaluasi - Respons Emosional',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_BELALANG,
    promptText:
      'Pelajaran berharga (nilai moral) apa saja yang bisa kita teladani dari cerita fabel tersebut? (Jawaban lebih dari satu)',
    explanation:
      'Cerita mengajarkan pentingnya kerja keras/persiapan (opsi A) dan dampak buruk kemalasan (opsi C).',
    options: [
      { key: 'A', text: 'Kita harus rajin menabung dan mempersiapkan masa depan.', isCorrect: true },
      { key: 'B', text: 'Bermain dan bersenang-senang lebih penting daripada bekerja.', isCorrect: false },
      { key: 'C', text: 'Kemalasan hanya akan membawa penyesalan dan kesulitan di kemudian hari.', isCorrect: true },
      { key: 'D', text: 'Mengejek orang yang sedang berusaha adalah hal yang wajar.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Latar',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_BELALANG,
    promptText: 'Kapan peristiwa Belalang merasa kelaparan dan kedinginan terjadi?',
    explanation:
      "Paragraf 2 menyatakan: 'Saat musim dingin tiba, salju turun... Belalang kelaparan dan kedinginan'.",
    options: [
      { key: 'A', text: 'Saat musim gugur tiba.', isCorrect: false },
      { key: 'B', text: 'Ketika semut sedang mengumpulkan makanan.', isCorrect: false },
      { key: 'C', text: 'Pada saat salju lebat turun di musim dingin.', isCorrect: true },
      { key: 'D', text: 'Ketika belalang sedang asyik bermain biola.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Kesimpulan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_BELALANG,
    promptText: 'Berdasarkan akhir cerita, tentukan Benar atau Salah kesimpulan berikut!',
    explanation:
      '1. Semut aman karena punya persiapan (Benar). 2. Belalang menolong semut (Salah). 3. Belalang sadar kesalahannya (Benar, teks menyebut ia menyesali kemalasannya).',
    categoryItems: [
      {
        itemText: 'Kelangsungan hidup semut di musim dingin terjamin karena persiapan mereka yang matang.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Belalang akhirnya membantu semut mengumpulkan sisa-sisa makanan di tengah salju.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Belalang menyadari bahwa keputusannya untuk hanya bermain-main adalah sebuah kesalahan.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },

  // Soal 16 - 20: Siklus Air di Bumi
  {
    subchapter: 'Pemahaman Tekstual - Menyusun Bagan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SIKLUS_AIR,
    promptText: 'Urutan tahapan siklus air yang benar berdasarkan teks di atas adalah...',
    explanation:
      'Teks menjelaskan: Pemanasan -> Menguap (Evaporasi) -> Kumpul jadi Awan -> Jatuh sebagai Hujan (Presipitasi).',
    options: [
      { key: 'A', text: 'Evaporasi -> Hujan -> Presipitasi -> Awan', isCorrect: false },
      { key: 'B', text: 'Pemanasan laut -> Awan -> Evaporasi -> Hujan', isCorrect: false },
      { key: 'C', text: 'Evaporasi -> Pembentukan Awan -> Presipitasi', isCorrect: true },
      { key: 'D', text: 'Presipitasi -> Evaporasi -> Pembentukan Awan', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Kosakata Terminologi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SIKLUS_AIR,
    promptText: "Istilah 'evaporasi' dalam teks informasi tersebut memiliki arti...",
    explanation:
      "Paragraf 1 kalimat terakhir: 'Air tersebut menguap ke udara dan berubah menjadi gas. Proses penguapan ini disebut evaporasi.'",
    options: [
      { key: 'A', text: 'Peristiwa jatuhnya titik-titik air dari awan ke bumi.', isCorrect: false },
      { key: 'B', text: 'Proses penguapan air dari bumi ke udara karena panas matahari.', isCorrect: true },
      { key: 'C', text: 'Berkumpulnya titik-titik air membentuk awan tebal di langit.', isCorrect: false },
      { key: 'D', text: 'Aliran air hujan dari daratan menuju ke lautan luas.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Sebab Akibat',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SIKLUS_AIR,
    promptText:
      'Pernyataan mana saja yang menjelaskan PENYEBAB terjadinya presipitasi? (Pilih lebih dari satu)',
    explanation:
      "Paragraf 2: 'Ketika awan sudah sangat tebal (opsi B) dan tidak mampu lagi menampung titik-titik air (opsi C), maka air akan jatuh ke bumi.'",
    options: [
      { key: 'A', text: 'Sinar matahari yang bersinar tidak terlalu terik.', isCorrect: false },
      { key: 'B', text: 'Awan sudah sangat tebal di udara.', isCorrect: true },
      { key: 'C', text: 'Awan tidak lagi mampu menampung titik-titik air.', isCorrect: true },
      { key: 'D', text: 'Air laut berubah menjadi bongkahan es.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Evaluasi - Relevansi Fakta',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SIKLUS_AIR,
    promptText:
      'Berdasarkan teks, dapat disimpulkan bahwa volume air di bumi secara keseluruhan adalah...',
    explanation:
      "Paragraf 2 menyatakan 'proses ini berulang terus-menerus', yang mengimplikasikan volume air bersirkulasi dan cenderung tetap.",
    options: [
      { key: 'A', text: 'Selalu berkurang setiap kali hujan turun ke daratan.', isCorrect: false },
      { key: 'B', text: 'Terus bertambah karena es di kutub utara mencair.', isCorrect: false },
      { key: 'C', text: 'Cenderung tetap karena air mengalami siklus yang berulang-ulang.', isCorrect: true },
      { key: 'D', text: 'Cepat habis jika musim kemarau panjang terjadi.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Tekstual - Identifikasi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SIKLUS_AIR,
    promptText: 'Tentukan Benar atau Salah pernyataan berikut sesuai dengan teks bacaan!',
    explanation:
      '1. Sumber uap dari sungai/laut (Benar). 2. Gas berubah jadi presipitasi (Salah, gas membentuk awan, awan jadi presipitasi). 3. Siklus berulang (Benar).',
    categoryItems: [
      {
        itemText: 'Air yang berada di sungai dan danau turut berkontribusi dalam proses evaporasi.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gas uap air di udara akan langsung berubah menjadi presipitasi tanpa membentuk awan.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Siklus air merupakan proses alam yang terjadi secara terus-menerus tanpa henti.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },

  // Soal 21 - 25: Roda Dua Nina
  {
    subchapter: 'Pemahaman Tekstual - Mengidentifikasi Objek/Peristiwa',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RODA_DUA_NINA,
    promptText: 'Apa yang menyebabkan Nina terjatuh dari sepedanya?',
    explanation:
      "Paragraf 2: 'Tiba-tiba, roda depan membentur batu kecil. Keseimbangan Nina hilang...'",
    options: [
      { key: 'A', text: 'Kakaknya tiba-tiba melepaskan pegangan dari belakang.', isCorrect: false },
      { key: 'B', text: 'Roda depan sepedanya menabrak sebuah batu kecil.', isCorrect: true },
      { key: 'C', text: 'Nina tidak sengaja mengerem sepedanya dengan mendadak.', isCorrect: false },
      { key: 'D', text: 'Nina melihat ke arah teman-temannya yang sedang bermain.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Perubahan Karakter',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RODA_DUA_NINA,
    promptText: 'Bagaimana perubahan perasaan Nina dari awal hingga akhir cerita?',
    explanation:
      "Awalnya Nina ketakutan/gemetar. Di akhir, meski jatuh dan menangis, ia 'mengusap air matanya dan bangkit berdiri... meraih stang sepedanya kembali' (pantang menyerah).",
    options: [
      { key: 'A', text: 'Takut menjadi sedih.', isCorrect: false },
      { key: 'B', text: 'Semangat menjadi marah.', isCorrect: false },
      { key: 'C', text: 'Ragu-ragu/takut menjadi pantang menyerah.', isCorrect: true },
      { key: 'D', text: 'Berani menjadi putus asa.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Evaluasi - Apresiasi Teks',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_RODA_DUA_NINA,
    promptText:
      'Tindakan Bima (Kakak Nina) dalam cerita tersebut menunjukkan sikap yang... (Pilih lebih dari satu)',
    explanation:
      "Bima membujuk (memotivasi) dan memberi arahan ('Fokus ke depan...').",
    options: [
      { key: 'A', text: 'Sangat protektif dan melarang adiknya bermain.', isCorrect: false },
      { key: 'B', text: 'Memberikan motivasi agar adiknya berani mencoba.', isCorrect: true },
      { key: 'C', text: 'Mengajari dengan memberikan arahan yang jelas.', isCorrect: true },
      { key: 'D', text: 'Suka memaksa adiknya melakukan hal berbahaya.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Pemahaman Inferensial - Makna Kalimat',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RODA_DUA_NINA,
    promptText: "Maksud kalimat 'Air mata mulai menggenang di pelupuk matanya' adalah...",
    explanation:
      'Menggenang di pelupuk mata adalah ungkapan kiasan yang berarti air mata sudah terkumpul dan hampir menetes (hampir menangis).',
    options: [
      { key: 'A', text: 'Nina sedang mencuci wajahnya dengan air bersih.', isCorrect: false },
      { key: 'B', text: 'Nina hampir menangis karena menahan rasa sakit.', isCorrect: true },
      { key: 'C', text: 'Mata Nina kemasukan debu yang berterbangan.', isCorrect: false },
      { key: 'D', text: 'Nina menangis tersedu-sedu dengan suara keras.', isCorrect: false },
    ],
  },
  {
    subchapter: 'Evaluasi - Pengalaman Pribadi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_RODA_DUA_NINA,
    promptText:
      'Berdasarkan pengalaman belajar hal baru seperti Nina, tentukan Benar atau Salah nilai kehidupan berikut!',
    explanation:
      '1. Kegagalan berarti harus berhenti (Salah). 2. Dukungan keluarga penting (Benar). 3. Bangkit dari jatuh adalah kunci (Benar).',
    categoryItems: [
      {
        itemText: 'Kegagalan pertama adalah tanda bahwa kita tidak berbakat dan harus berhenti mencoba.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Dukungan dan semangat dari anggota keluarga sangat membantu dalam menumbuhkan rasa percaya diri.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Kemauan untuk bangkit setelah terjatuh adalah kunci keberhasilan menguasai suatu keterampilan.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
];

export const TKA_ASESMEN_1_PACKAGE: TkaSeedPackageDef = {
  subject: 'bahasa_indonesia',
  title: 'Paket Asesmen TKA 1: Bahasa Indonesia SD/MI (25 Soal)',
  description:
    'Naskah Asesmen Literasi Membaca TKA Bahasa Indonesia SD/MI (Paket Asesmen TKA 1) berisi 25 soal tipe wacana Teks Informasi & Teks Fiksi (PG, MCMA, dan Benar/Salah) lengkap dengan pembahasan.',
  instructions:
    'Bacalah setiap teks fiksi dan teks informasi dengan cermat sebelum menjawab. Untuk soal MCMA pilih lebih dari satu jawaban yang tepat, dan untuk soal tabel tentukan Benar atau Salah pada setiap pernyataan.',
  category: 'Simulasi TKA',
  durationMinutes: 75,
  questions: BINDO_ASESMEN_1_QUESTIONS,
};

export function seedTkaAsesmen1ExamPackage(): void {
  const alreadySeeded = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'tka_asesmen_1_seeded_v1'`)
    .get();
  if (alreadySeeded) return;

  const findPkg = db.prepare(
    `SELECT id FROM exam_packages WHERE title = ? AND deleted_at IS NULL LIMIT 1`
  );
  const countPkgQuestions = db.prepare(
    `SELECT COUNT(*) AS cnt FROM exam_package_questions WHERE package_id = ?`
  );
  const findSubjectChapter = db.prepare(
    `SELECT id FROM chapters WHERE subject = ? AND deleted_at IS NULL ORDER BY order_index ASC LIMIT 1`
  );
  const insertPackage = db.prepare(
    `INSERT INTO exam_packages
      (id, subject, title, description, instructions, category, duration_minutes, status, randomize_questions, randomize_options, allow_review_after_submit, access_mode, max_attempts, is_global)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif', 0, 0, 1, 'gratis', NULL, 1)`
  );
  const clearPackageLinks = db.prepare(`DELETE FROM exam_package_questions WHERE package_id = ?`);
  const insertQuestion = db.prepare(
    `INSERT INTO questions
      (id, chapter_id, subchapter, question_type, difficulty, prompt_text, reading_passage, image_url, supporting_table, scoring_rule, explanation, is_practice_question, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`
  );
  const insertOption = db.prepare(
    `INSERT INTO question_options (id, question_id, option_key, option_text, image_url, is_correct, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertCategory = db.prepare(
    `INSERT INTO question_categories (id, question_id, item_text, image_url, correct_category, available_categories, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertPackageQuestion = db.prepare(
    `INSERT INTO exam_package_questions (id, package_id, question_id, order_index, weight)
     VALUES (?, ?, ?, ?, 1.0)`
  );

  const tx = db.transaction(() => {
    const pkg = TKA_ASESMEN_1_PACKAGE;
    const existing = findPkg.get(pkg.title) as { id: string } | undefined;
    let shouldSeedQuestions = true;
    if (existing) {
      const countRow = countPkgQuestions.get(existing.id) as { cnt: number };
      if (countRow.cnt === pkg.questions.length) {
        shouldSeedQuestions = false;
      } else {
        clearPackageLinks.run(existing.id);
      }
    }

    if (shouldSeedQuestions) {
      const chapterRow = findSubjectChapter.get(pkg.subject) as { id: string } | undefined;
      const chapterId = chapterRow?.id ?? null;
      const packageId = existing?.id ?? newUuid();

      if (!existing) {
        insertPackage.run(
          packageId,
          pkg.subject,
          pkg.title,
          pkg.description,
          pkg.instructions,
          pkg.category,
          pkg.durationMinutes
        );
      }

      pkg.questions.forEach((q: TkaSeedQuestionDef, qIdx: number) => {
        const qId = newUuid();
        insertQuestion.run(
          qId,
          chapterId,
          q.subchapter,
          q.questionType,
          q.difficulty,
          q.promptText,
          q.readingPassage ?? null,
          q.imageUrl ?? null,
          q.supportingTable ? JSON.stringify(q.supportingTable) : null,
          q.scoringRule,
          q.explanation
        );

        if (q.options && q.options.length > 0) {
          q.options.forEach((opt, optIdx) => {
            insertOption.run(
              newUuid(),
              qId,
              opt.key,
              opt.text,
              opt.imageUrl ?? null,
              opt.isCorrect ? 1 : 0,
              optIdx + 1
            );
          });
        }

        if (q.categoryItems && q.categoryItems.length > 0) {
          q.categoryItems.forEach((item, itemIdx) => {
            insertCategory.run(
              newUuid(),
              qId,
              item.itemText,
              item.imageUrl ?? null,
              item.correctCategory,
              JSON.stringify(item.availableCategories),
              itemIdx + 1
            );
          });
        }

        insertPackageQuestion.run(newUuid(), packageId, qId, qIdx + 1);
      });
    }

    db.prepare(`INSERT OR IGNORE INTO app_settings (key, value) VALUES ('tka_asesmen_1_seeded_v1', 'true')`).run();
  });

  tx();
}
