import { db, newUuid } from './db';
import type { TkaSeedPackageDef, TkaSeedQuestionDef } from './tka2026Seed';

// ============================================================================
// PAKET 1: BAHASA INDONESIA LATIHAN TKA KABUPATEN SLEMAN PAKET 4 (30 SOAL)
// ============================================================================

const PASSAGE_BURUNG_MERAK = `Burung Merak Angkuh

Raka adalah seekor burung merak yang tinggal di sebuah hutan. Setiap pagi, ia berdiri tinggi dan berkata, “Lihat aku! Tak ada yang lebih pintar dari aku!”

Hewan-hewan lain memutar bola matanya ke atas, mereka lelah berdebat. Setiap kali mereka memberi saran, Raka menjawab dialah yang selalu benar.

Suatu hari, datang musim kemarau. Daun-daun mengering dan sungai mulai surut. Para hewan mulai mengatur air, berbagi minum, dan menanam cadangan buah. Tapi Raka berseru, “Tak perlu repot! Hujan pasti datang besok. Percayalah padaku!”

Minggu berlalu. Hujan tak datang. Sungai mengering. Buah habis. Banyak hewan kelaparan dan mulai mengeluh.

Saat mereka akhirnya menyalahkan Raka, ia tidak terima. “Itu bukan salahku! Kalian yang tak sabar! Aku hanya memberi pendapat!”

Ia marah, pergi ke hutan sendirian dan berbicara di bawah pohon.

“Aku benar ... kan? Aku tak salah ... kan?”

Raka berjalan jatuh ke dalam hutan yang lebat. Raka berhenti ketika sungai memantulkan bayangannya. Raka menatap dirinya, lalu berkata pelan : “Apa aku salah?”

Tapi tak ada jawaban. Hanya sosok dirinya sendiri yang diam.

Matahari terbit, Raka menunduk perlahan menutup ekornya. Raka merasa malu dan kecewa pada dirinya. Ia menyadari bahwa selama ini terlalu angkuh.

Sumber: https://www.lemon8-app.com/@madesrilestari04/7514496181880242689?region=id`;

const PASSAGE_SAMUDRA = `Penjaga Keseimbangan Samudra

Samudra merupakan wilayah perairan yang sangat luas. Wilayah ini menjadi tempat hidup berbagai makhluk hidup. Di dalamnya terdapat beragam hewan yang berperan penting dalam menjaga keseimbangan ekosistem. Hewan-hewan ini disebut sebagai penjaga keseimbangan samudra. Setiap jenis hewan memiliki tugasnya masing-masing dalam rantai makanan.

Salah satu contoh penjaga keseimbangan samudra adalah hiu. Hiu berperan sebagai predator puncak. Hiu mengatur jumlah populasi ikan lain agar tidak berlebihan. Selain itu, paus biru juga membantu menjaga keseimbangan. Paus biru memakan udang kecil dalam jumlah besar. Hal tersebut dilakukan agar populasi hewan kecil terkendali. Ada pula lumba-lumba yang berperan menjadi indikator kesehatan laut. Kehadirannya menandakan bahwa perairan tersebut bersih.

Jika salah satu hewan berkurang jumlahnya, keseimbangan laut dapat terganggu. Oleh karena itu, manusia harus menjaga kebersihan laut. Salah satu caranya dengan tidak melakukan penangkapan ikan secara berlebihan. Dengan menjaga kelestarian hewan laut, keseimbangan samudra terjaga.

Sumber: https://www.idntimes.com/science/discovery/bukan-monster-5-alasan-hiu-adalah-penjaga-lautan-sejati-c1c2-01-4s612-n4hvwz (dengan penyesuaian)`;

const PASSAGE_SAUDARA_BERBAGI = `Sesama Saudara Harus Berbagi

Suatu pagi Ibu Pip si tupai memanggil anak-anaknya. “Anak-anak, bagi kacang ini sama rata, ya.”

“Asyiiik,” girang Pip dan adik-adiknya.

“Ini ada sepuluh butir kacang. Untuk Titu dua butir, untuk Puti dua butir”.

“Ini sisanya untukku, aku kan paling besar.” ujar Pip.

Hal ini memicu tangis dan protes dari adik-adiknya.

Mendengar tangisan Puti, Ibu Pip keluar dan bertanya. Sambil terisak, Puti menceritakan keserakahan kakaknya. “Tak boleh begitu Pip, kamu tidak boleh serakah ,” tegur Ibu Pip.

“Tapi Buuu, aku kan lebih besar. Perutku juga lebih besar,” sanggah Pip.

Ibu Pip berpikir sejenak, “Baiklah, Pip. Kamu memang lebih besar. Kebutuhan makanmu juga lebih banyak.”

“Kalau begitu, Ibu saja yang membagi, ya? Ini, Ibu beri empat untukmu, Pip, karena kau lebih besar. Puti dan Titu kalian masing-masing mendapat tiga.”

Ibu menambahkan bahwa adil tidak harus selalu sama jumlahnya, melainkan sesuai kebutuhan.

“Kakakmu memiliki tugas yang lebih banyak dari kalian. Dia harus mencari makan. Apa kau mau bertukar tugas dengan Kak Pip?” tanya ibunya.

Puti dan Titu membayangkan tugas-tugas Pip. Lalu mereka kompak menggeleng.

“Nah, begitu. Jangan bertengkar hanya karena masalah sepele,” kata Ibu Pip.

“Iya, Bu,” jawab mereka kompak.

“Yuk, kita makan kacangnya bersama,” ajak Pip.

Ibu Pip tersenyum melihat anak-anaknya kembali rukun.

Sumber : https://www.ruangguru.com/blog/contoh-cerita-fabel (dengan penyesuaian)`;

const PASSAGE_SURAT_RENI = `Yogyakarta, 3 Maret 2026

Kepada ibu guru
Bu Dini
Jalan Sembada, No. 14 Sleman

Ibu Dini, apa kabar? Semoga Ibu selalu sehat. Tambah semangat mengajar ya, Bu! Tidak terasa Bu, saya sudah di jenjang SMP. Dua hari ini saya teringat masa-masa di SD. Ingatan yang paling saya rindukan ketika Ibu membimbing saya dan teman-teman. Surat ini kutulis sebagai ucapan terima kasih kepada Ibu. Ibu sangat sabar membimbing kami, walaupun kami kadang suka berisik di kelas.

Ibu selalu mengajarkan kami tentang indahnya nilai tolong-menolong dengan sesama. Kelas kita ada beberapa anak yang sulit dalam memahami pelajaran. Ibu menugaskan salah satu teman untuk membantunya. Kita dilarang merundung teman yang sedang mengalami kesulitan. Hal itu menyadarkan saya, hidup akan lebih indah jika saling membantu. Selain itu, kita diajarkan berbagi ilmu kepada teman.

Kata terakhir, maafkan saya dan teman-teman ya, Bu! Kita sering membuat Ibu pusing karena terlalu rame di kelas. Nasihat dan ilmu yang Ibu berikan akan selalu saya ingat. Terima kasih sudah menjadi guru yang baik bagi kami semua. Semoga kita bisa dipertemukan lagi di lain kesempatan.

Hormat saya,

Reni Amalia`;

const PASSAGE_GIZI_INTRO = `Sepiring Sajian Penuh Gizi

Pemenuhan gizi seimbang merupakan upaya penting untuk mewujudkan hidup sehat, aktif, dan produktif. Makanan idealnya terdiri dari berbagai nutrisi, seperti karbohidrat, lemak, serat, vitamin, dan mineral.

Sumber: https://kumparan.com/kumparanfood/infografik-sepiring-sajian-penuh-gizi-1548408312027852458/4/gallery/2`;

const PASSAGE_SIKAT_GIGI = `Yuk, Sikat Gigi

Hai … perkenalkan aku Hana. Aku suka bernyanyi. Aku menyanyikan lagu “Balonku”. Aku bernyanyi riang sambil bermain balon.
“Hana, pinjam balonnya, ya! Aku mau berlatih sulap balon,” kata Husen, kakaknya.
“Suaramu bagus Hana.”
“Iya, dong!” sahut Hana bangga.
“Bagaimana kalau besok kamu bernyanyi saat Kakak tampil di pesta ulang tahun Fariz?” usul Husen.
“Wah, tapi aku malu,” ucap Hana ragu.
“Kalau kamu mau ikut, kue ini buatmu, mau?” bujuk Husen.
“Wah, mau, sahut Hana cepat! Kuenya enak, Kak!”
“Setelah selesai makan. Ayo kita berlatih!” perintah Husen.
Mereka rajin berlatih. Husen akan menampilkan sulap balon dan Hana mengiringi dengan bernyanyi.
“Ini sudah jam sembilan, ayo semua tidur, ya!” perintah Bunda.
“Iya Bu, Hana juga sudah mengantuk!”
“Sebelum tidur, sikat gigi dulu, yuk!” ajak Husen.
“Mengapa kita harus sikat gigi sebelum tidur? Aku malas sikat gigi,” keluh Hana.
“Makanan manis seperti kue adalah kesukaan kuman gigi.” Kalau tidak sikat gigi, saat tidur, kuman-kuman akan memakan kue sekaligus gigimu. Gigimu akan sakit dan berlubang besar.”
“Ampun kuman! Hana mau sikat gigi!” teriak Hana.
Mereka berdua lalu menyikat gigi pelan-pelan hingga bersih.
Besoknya, pertunjukan sulap Husen berjalan sukses dengan diiringi nyanyian Hana. Teman-teman bersorak riang gembira di pesta ulang tahun Fariz.`;

const PASSAGE_TUMBUHAN = `Apakah teman-teman sudah mengenal bagian-bagian tumbuhan?

Sama halnya dengan manusia, tumbuhan juga memiliki bagian-bagian tertentu. Selain itu, bagian tersebut juga memiliki peran atau fungsi yang penting.

Daun memiliki fungsi yang penting dalam tumbuhan. Bagian ini berperan dalam proses terjadinya fotosintesis. Proses fotosintesis menghasilkan oksigen yang berguna untuk manusia.

Batang tanaman merupakan tempat tumbuhnya ranting. Fungsinya mengangkut air dan mineral dari akar ke daun.

Akar tanaman terletak di bagian bawah tanaman. Bagian ini biasanya terkubur di dalam media tanam atau tanah. Fungsi akar di antaranya untuk menopang tanaman serta menyerap air, zat hara dan mineral.

Bagian tumbuhan selanjutnya adalah bunga, bagian ini ditemukan proses penyerbukan antara putik dan benang sari.

Bagian terakhir adalah buah. Fungsinya melindungi biji dan menyimpan cadangan makanan.

Setiap bagian bekerja sama untuk mendukung pertumbuhan dan kelangsungan hidup tumbuhan. Jika salah satu bagian tidak berfungsi dengan baik maka tumbuhan bisa layu bahkan mati. Luar biasa bukan fungsi bagian-bagian tumbuhan? Oleh karena itu, sirami tumbuhan secara teratur sebagai salah satu cara melestarikan tumbuhan.

Sumber: https://bobo.grid.id/read/082923479/bagian-bagian-tumbuhan-beserta-fungsinya-mulai-dari-daun-hingga-bijinya?page=all`;

const PASSAGE_PUISI_KERENDAHAN_HATI = `Kerendahan Hati
Karya Taufik Ismail

Kalau engkau tak mampu menjadi beringin
Yang tegak di puncak bukit
Jadilah belukar, tetapi belukar yang baik,
Yang tumbuh di tepi danau

Kalau kamu tak sanggup menjadi belukar,
Jadilah saja rumput, tetapi rumput yang
Memperkuat tanggul pinggiran jalan
Kalau engkau tak mampu menjadi jalan raya
Jadilah saja jalan kecil,
Tetapi jalan setapak yang
Membawa orang ke mata air
Tidaklah semua menjadi kapten
Tentu harus ada awak kapalnya….
Bukan besar kecilnya tugas yang menjadikan tinggi
Rendahnya nilai dirimu
Jadilah saja dirimu….
Sebaik-baiknya dari dirimu sendiri`;

const BINDO_PAKET4_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Memahami Teks Fabel',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_BURUNG_MERAK,
    imageUrl: '/assets/tka_paket4_2026/bindo/q1_merak.png',
    promptText: 'Mengapa banyak hewan menyalahkan Raka?',
    explanation:
      'Dalam fabel tersebut, Raka berseru "Tak perlu repot! Hujan pasti datang besok. Percayalah padaku!" Ketika minggu berlalu dan hujan tak datang sehingga buah habis dan banyak hewan kelaparan, mereka menyalahkan Raka karena ia sebelumnya mengatakan hujan pasti akan datang.',
    options: [
      { key: 'A', text: 'Raka mengatakan hujan pasti akan datang.', isCorrect: true },
      { key: 'B', text: 'Raka menyarankan untuk menunggu hujan.', isCorrect: false },
      { key: 'C', text: 'Raka meminta buah-buahan mereka.', isCorrect: false },
      { key: 'D', text: 'Raka berjalan sendirian ke hutan.', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Makna Ungkapan Kontekstual',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_BURUNG_MERAK,
    imageUrl: '/assets/tka_paket4_2026/bindo/q1_merak.png',
    promptText: `“Hewan-hewan lain memutar bola matanya ke atas.”
Apa arti “memutar bola matanya ke atas” pada teks fabel tersebut?`,
    explanation:
      'Hewan-hewan lain merasa lelah berdebat karena setiap diberi saran Raka selalu merasa paling benar. Memutar bola mata ke atas menunjukkan ekspresi jengah atau tidak setuju dengan pendapat Raka.',
    options: [
      { key: 'A', text: 'Mereka sangat setuju dengan pendapat Raka.', isCorrect: false },
      { key: 'B', text: 'Mereka tidak setuju dengan pendapat Raka.', isCorrect: true },
      { key: 'C', text: 'Mereka marah dengan pendapat Raka.', isCorrect: false },
      { key: 'D', text: 'Mereka menyimak perkataan Raka.', isCorrect: false },
    ],
  },
  // Q3
  {
    subchapter: 'Relevansi Nilai Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_BURUNG_MERAK,
    imageUrl: '/assets/tka_paket4_2026/bindo/q1_merak.png',
    promptText: `Apa contoh peristiwa yang dapat ditemukan dalam kehidupan sehari-hari berdasarkan kejadian yang dialami Burung Merak pada cerita tersebut?
Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut!`,
    explanation:
      'Burung Merak (Raka) bersifat angkuh dan selalu merasa paling benar saat memberi pendapat, sehingga perilaku Tara yang selalu merasa benar adalah Sesuai. Sebaliknya, Raka tidak memaksa hewan lain menuruti keinginannya (hewan lain tetap menyiapkan cadangan air dan buah) dan Raka juga bukan sosok rendah hati (berkebalikan dengan Dini).',
    categoryItems: [
      {
        itemText: 'Tara selalu merasa benar saat menyampaikan pendapat.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Rudi sering memaksa kedua temannya untuk menuruti keinginannya.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Dini dikenal sebagai murid yang rendah hati.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Q4
  {
    subchapter: 'Informasi Tersurat Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SAMUDRA,
    promptText: `Apa saja contoh hewan yang berperan menjaga keseimbangan ekosistem samudra berdasarkan informasi tersebut?
Pilihlah jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Pada paragraf kedua dijelaskan bahwa penjaga keseimbangan samudra antara lain hiu, paus biru (memakan udang kecil agar populasinya terkendali), dan lumba-lumba (indikator kesehatan laut). Udang kecil adalah makanan paus biru, bukan penjaga keseimbangan.',
    options: [
      { key: 'A', text: 'paus biru', isCorrect: true },
      { key: 'B', text: 'udang kecil', isCorrect: false },
      { key: 'C', text: 'lumba-lumba', isCorrect: true },
    ],
  },
  // Q5
  {
    subchapter: 'Menyajikan Informasi dalam Bagan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAMUDRA,
    promptText: 'Bagan mana yang sesuai untuk menggambarkan informasi pada teks tersebut?',
    explanation:
      'Urutan informasi pada teks dimulai dari paragraf 1 (Samudra habitat berbagai makhluk hidup → Peran hewan laut sebagai penjaga keseimbangan), dilanjutkan paragraf 2 (Contoh hewan yang berperan penting dalam rantai makanan), dan ditutup paragraf 3 (Peran manusia untuk menjaga kelestarian laut). Bagan yang sesuai adalah B.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_paket4_2026/bindo/q5_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_paket4_2026/bindo/q5_optB.png', isCorrect: true },
      { key: 'C', text: '', imageUrl: '/assets/tka_paket4_2026/bindo/q5_optC.png', isCorrect: false },
      { key: 'D', text: '', imageUrl: '/assets/tka_paket4_2026/bindo/q5_optD.png', isCorrect: false },
    ],
  },
  // Q6
  {
    subchapter: 'Gagasan Utama Paragraf',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAMUDRA,
    promptText: 'Apa gagasan utama yang disampaikan pada paragraf ketiga teks tersebut?',
    explanation:
      'Paragraf ketiga membahas perlunya manusia menjaga kebersihan laut dan tidak menangkap ikan secara berlebihan agar kelestarian hewan laut dan keseimbangan ekosistem samudra tetap terjaga.',
    options: [
      { key: 'A', text: 'Cara menjaga keseimbangan ekosistem samudra.', isCorrect: true },
      { key: 'B', text: 'Hewan laut yang menjaga keseimbangan ekosistem.', isCorrect: false },
      { key: 'C', text: 'Tugas masing-masing hewan dalam rantai makanan.', isCorrect: false },
      { key: 'D', text: 'Peran lumba-lumba sebagai indikator kesehatan laut.', isCorrect: false },
    ],
  },
  // Q7
  {
    subchapter: 'Pemahaman Isi Fabel',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SAUDARA_BERBAGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q7_tupai.png',
    promptText: `Apa yang dijelaskan Ibu Tupai kepada anak-anaknya?
Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Ibu Pip menjelaskan bahwa adil tidak harus selalu sama jumlahnya melainkan sesuai kebutuhan, serta berpesan agar anak-anaknya jangan bertengkar hanya karena masalah sepele.',
    options: [
      { key: 'A', text: 'Jangan bertengkar karena masalah sepele.', isCorrect: true },
      { key: 'B', text: 'Adil tidak harus sama tapi sesuai kebutuhan.', isCorrect: true },
      { key: 'C', text: 'Berbagi makanan dengan adil dan jumlah yang sama banyak.', isCorrect: false },
    ],
  },
  // Q8
  {
    subchapter: 'Sebab Akibat dalam Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SAUDARA_BERBAGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q7_tupai.png',
    promptText: 'Apa kejadian yang membuat Puti dan Titu menangis?',
    explanation:
      'Pip memberi Titu 2 butir dan Puti 2 butir, sedangkan sisanya (6 butir) diambilnya sendiri. Pembagian yang tidak adil/tidak sama banyak oleh Pip tersebut memicu tangis dan protes adik-adiknya.',
    options: [
      { key: 'A', text: 'Pip membagi kacang tidak sama banyak.', isCorrect: true },
      { key: 'B', text: 'Keduanya bertengkar karena masalah sepele.', isCorrect: false },
      { key: 'C', text: 'Puti dan Titu membayangkan tugas-tugas Pip.', isCorrect: false },
      { key: 'D', text: 'Ibu memberi Pip kacang yang paling banyak.', isCorrect: false },
    ],
  },
  // Q9
  {
    subchapter: 'Tanggapan terhadap Akhir Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SAUDARA_BERBAGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q7_tupai.png',
    promptText: `Udin telah membaca cerita tersebut. Ia merasakan beberapa reaksi saat membacanya. Bagaimana reaksi Udin saat membaca akhir cerita tersebut?
Klik pada pilihan sesuai atau tidak sesuai untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Pada akhir cerita, Pip berubah menjadi mau berbagi dan mengajak makan kacang bersama, Puti dan Titu tidak marah lagi, dan Ibu Pip tersenyum melihat mereka kembali rukun. Maka reaksi ikut senang dan bersyukur adalah Sesuai, sedangkan kecewa karena Pip serakah adalah Tidak sesuai.',
    categoryItems: [
      {
        itemText: 'Ikut senang karena melihat keluarga Pip tetap rukun.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak sesuai'],
      },
      {
        itemText: 'Kecewa karena Pip jadi anak yang serakah.',
        correctCategory: 'Tidak sesuai',
        availableCategories: ['Sesuai', 'Tidak sesuai'],
      },
      {
        itemText: 'Bersyukur Puti dan Titu tidak marah lagi kepada Pip.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak sesuai'],
      },
    ],
  },
  // Q10
  {
    subchapter: 'Makna Kosakata',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SURAT_RENI,
    promptText: `Dalam teks, terdapat kalimat “Nasihat dan ilmu yang Ibu berikan akan selalu saya ingat.”
Makna kata nasihat dalam kalimat tersebut adalah ....`,
    explanation:
      'Menurut KBBI, nasihat berarti ajaran atau pelajaran baik; anjuran (petunjuk, peringatan, teguran) yang baik.',
    options: [
      { key: 'A', text: 'ajaran atau pelajaran baik', isCorrect: true },
      { key: 'B', text: 'pesan dari guru untuk murid', isCorrect: false },
      { key: 'C', text: 'pemberian barang yang berharga', isCorrect: false },
      { key: 'D', text: 'perintah untuk melakukan pekerjaan', isCorrect: false },
    ],
  },
  // Q11
  {
    subchapter: 'Ide Pendukung Teks Surat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SURAT_RENI,
    promptText: 'Surat membahas tentang indahnya nilai tolong-menolong dengan sesama. Manakah pernyataan yang mendukung ide utama tersebut?',
    explanation:
      'Pada paragraf kedua surat tertulis secara langsung bahwa Reni menyadari hidup akan lebih indah jika saling membantu serta berbagi ilmu kepada teman.',
    options: [
      { key: 'A', text: 'Berbagi ilmu hanya akan membuat kita tertinggal dalam pelajaran.', isCorrect: false },
      { key: 'B', text: 'Hidup terasa lebih indah jika saling membantu dan berbagi ilmu.', isCorrect: true },
      { key: 'C', text: 'Jauhi teman yang mengalami kesulitan agar tidak ikut merasa sulit.', isCorrect: false },
      { key: 'D', text: 'Murid yang mengalami kesulitan pelajaran adalah tanggung jawab Guru.', isCorrect: false },
    ],
  },
  // Q12
  {
    subchapter: 'Pesan dan Pelajaran Hidup',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SURAT_RENI,
    promptText: `Pengalaman Reni Amalia mengandung pelajaran hidup. Apa pelajaran penting yang dapat diambil dari suratnya?
Klik pada pilihan Benar atau Salah untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Sifat sabar Ibu Dini dan nilai saling menolong serta berbagi ilmu merupakan pelajaran penting dalam surat (Benar). Sebaliknya, membuat gaduh/berisik di kelas membuat Ibu pusing dan justru dimintakan maaf oleh Reni (Salah).',
    categoryItems: [
      {
        itemText: 'Kita harus memiliki sifat sabar seperti yang dilakukan Ibu Dini.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Siswa boleh gaduh di kelas asalkan bisa membantu teman yang kesulitan.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Hidup lebih indah dan bermakna jika saling menolong dan berbagi ilmu.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q13
  {
    subchapter: 'Memahami Teks Infografik Prosedur',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/bindo/q13_roket_air.png',
    promptText: 'Berdasarkan teks, benda yang umum digunakan dalam membuat kerajinan adalah ....',
    explanation:
      'Dari daftar alat dan bahan (stirofoam/karton, pisau cutter, lakban, penggaris, spidol, pentil ban, 2 botol air mineral, pompa), benda yang paling umum digunakan pada berbagai kegiatan membuat kerajinan adalah lakban (perekat).',
    options: [
      { key: 'A', text: 'botol', isCorrect: false },
      { key: 'B', text: 'pompa', isCorrect: false },
      { key: 'C', text: 'lakban', isCorrect: true },
      { key: 'D', text: 'pentil ban', isCorrect: false },
    ],
  },
  // Q14
  {
    subchapter: 'Menganalisis Langkah Prosedur',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/bindo/q13_roket_air.png',
    promptText: `Langkah terakhir mendukung tujuan utama teks karena ....
Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Langkah ke-7 berbunyi: "Carilah tempat terbuka yang aman, letakkan roket secara vertikal lalu pompa hingga roket meluncur!" Tempat terbuka yang aman mencegah roket membahayakan orang di sekitar serta memudahkan roket meluncur ke atas tanpa hambatan.',
    options: [
      { key: 'A', text: 'Membuat roket dapat meluncur tepat menuju target.', isCorrect: false },
      { key: 'B', text: 'Agar roket tidak membahayakan orang di sekitarnya.', isCorrect: true },
      { key: 'C', text: 'Memudahkan roket dapat meluncur tanpa hambatan.', isCorrect: true },
    ],
  },
  // Q15
  {
    subchapter: 'Hubungan Sebab-Akibat Prosedur',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/bindo/q13_roket_air.png',
    promptText: 'Mengapa pemasangan pentil ban harus dikencangkan?',
    explanation:
      'Pentil ban berfungsi sebagai lubang masuknya udara yang dipompa ke dalam botol. Jika tidak dikencangkan, udara bertekanan yang dipompakan akan bocor sehingga roket gagal meluncur.',
    options: [
      { key: 'A', text: 'supaya roket meluncur dengan lurus', isCorrect: false },
      { key: 'B', text: 'agar udara yang dipompa tidak bocor', isCorrect: true },
      { key: 'C', text: 'karena dapat membuat lebih stabil', isCorrect: false },
      { key: 'D', text: 'untuk mencegah kerusakan roket', isCorrect: false },
    ],
  },
  // Q16
  {
    subchapter: 'Memahami Infografik',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_GIZI_INTRO,
    imageUrl: '/assets/tka_paket4_2026/bindo/q16_gizi.png',
    promptText: 'Apa fungsi karbohidrat bagi tubuh?',
    explanation:
      'Pada bagian "Makanan pokok" infografik tertulis jelas: "Mengandung karbohidrat, sebagai sumber tenaga bagi tubuh."',
    options: [
      { key: 'A', text: 'sumber tenaga', isCorrect: true },
      { key: 'B', text: 'sumber zat pengatur', isCorrect: false },
      { key: 'C', text: 'sumber zat pembangun', isCorrect: false },
      { key: 'D', text: 'sebagai pelengkap untuk membuat tubuh kuat', isCorrect: false },
    ],
  },
  // Q17
  {
    subchapter: 'Verifikasi Informasi Infografik',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_GIZI_INTRO,
    imageUrl: '/assets/tka_paket4_2026/bindo/q16_gizi.png',
    promptText: `Manakah pernyataan yang sesuai dengan infografik tersebut?
Pilihlah jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Berdasarkan infografik: lauk pauk seperti ikan, tahu, dan tempe mengandung protein; susu mengandung vitamin dan mineral; sedangkan sayur-sayuran mengandung vitamin sebagai zat pengatur (bukan karbohidrat).',
    options: [
      { key: 'A', text: 'Ikan, tahu, dan tempe mengandung protein.', isCorrect: true },
      { key: 'B', text: 'Sayur-sayuran mengandung karbohidrat.', isCorrect: false },
      { key: 'C', text: 'Susu mengandung vitamin dan mineral.', isCorrect: true },
    ],
  },
  // Q18
  {
    subchapter: 'Menganalisis Sajian Visual Infografik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_GIZI_INTRO,
    imageUrl: '/assets/tka_paket4_2026/bindo/q16_gizi.png',
    promptText: `Mengapa kata “GIZI” pada judul infografik ukuran hurufnya paling besar?
Klik pilihan Benar atau Salah untuk setiap pernyataan berdasarkan infografik tersebut!`,
    explanation:
      'Penggunaan ukuran huruf terbesar pada kata "GIZI" bertujuan menekankan pokok utama sekaligus menonjolkan informasi penting yang sedang dibahas dalam infografik (Benar), bukan sekadar menyesuaikan selera pembaca (Salah).',
    categoryItems: [
      {
        itemText: 'Menekankan pokok utama yang ingin disampaikan dalam infografik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menonjolkan informasi penting yang sedang dibahas dalam infografik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menyesuaikan ukuran huruf yang mungkin akan disukai pembaca infografik.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q19
  {
    subchapter: 'Mengidentifikasi Tokoh Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SIKAT_GIGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q19_sikat_gigi.png',
    promptText: 'Siapakah tokoh yang pandai bermain sulap dalam cerita tersebut?',
    explanation:
      'Dalam cerita, Husen meminjam balon untuk berlatih sulap balon dan tampil dalam pertunjukan sulap di pesta ulang tahun Fariz.',
    options: [
      { key: 'A', text: 'Bunda', isCorrect: false },
      { key: 'B', text: 'Husen', isCorrect: true },
      { key: 'C', text: 'Hana', isCorrect: false },
      { key: 'D', text: 'Fariz', isCorrect: false },
    ],
  },
  // Q20
  {
    subchapter: 'Mengidentifikasi Peristiwa Tokoh',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SIKAT_GIGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q19_sikat_gigi.png',
    promptText: `Apa saja kegiatan yang dilakukan Hana dalam cerita tersebut?
Klik pada setiap jawaban benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Hana bernyanyi dengan suara bagus (merdu) mengiringi sulap Husen serta menyikat gigi pelan-pelan hingga bersih sebelum tidur. Yang bermain sulap adalah Husen, bukan Hana.',
    options: [
      { key: 'A', text: 'Bernyanyi dengan merdu.', isCorrect: true },
      { key: 'B', text: 'Sikat gigi sampai bersih.', isCorrect: true },
      { key: 'C', text: 'Bermain sulap di ulang tahun Fariz.', isCorrect: false },
    ],
  },
  // Q21
  {
    subchapter: 'Kesesuaian Pernyataan dengan Teks',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SIKAT_GIGI,
    imageUrl: '/assets/tka_paket4_2026/bindo/q19_sikat_gigi.png',
    promptText: `Dalam cerita, Hana bertanya kepada kakaknya, mengapa kita harus sikat gigi sebelum tidur?
Klik pilihan Sesuai atau Tidak Sesuai untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Husen menjelaskan bahwa jika tidak sikat gigi sebelum tidur, kuman-kuman akan memakan kue sekaligus gigi sehingga gigi sakit dan berlubang besar (pernyataan 1 dan 3 Sesuai). Yang membujuk Hana ikut pertunjukan sulap dengan kue adalah Husen, bukan Ibu (pernyataan 2 Tidak Sesuai).',
    categoryItems: [
      {
        itemText: 'Kalau tidak sikat gigi sebelum tidur, kuman-kuman akan memakan kue sekaligus gigimu.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Ibu membujuk Hana untuk ikut pertunjukan sulap bersama Husen.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Gigimu akan sakit dan berlubang besar.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Q22
  {
    subchapter: 'Informasi Teks Sains',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_TUMBUHAN,
    imageUrl: '/assets/tka_paket4_2026/bindo/q22_tumbuhan.png',
    promptText: 'Apa fungsi dari akar?',
    explanation:
      'Pada paragraf keempat teks dijelaskan: "Fungsi akar di antaranya untuk menopang tanaman serta menyerap air, zat hara dan mineral."',
    options: [
      { key: 'A', text: 'tempat berlangsungnya proses fotosintesis', isCorrect: false },
      { key: 'B', text: 'tempat proses penyerbukan', isCorrect: false },
      { key: 'C', text: 'menopang tanaman', isCorrect: true },
      { key: 'D', text: 'melindungi biji', isCorrect: false },
    ],
  },
  // Q23
  {
    subchapter: 'Analisis Hubungan Sebab Akibat',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_TUMBUHAN,
    imageUrl: '/assets/tka_paket4_2026/bindo/q22_tumbuhan.png',
    promptText: `Apa yang akan terjadi jika salah satu bagian tumbuhan tidak berfungsi dengan baik?
Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Pada paragraf terakhir disebutkan: "Jika salah satu bagian tidak berfungsi dengan baik maka tumbuhan bisa layu bahkan mati."',
    options: [
      { key: 'A', text: 'tumbuhan akan layu', isCorrect: true },
      { key: 'B', text: 'tumbuhan akan mati', isCorrect: true },
      { key: 'C', text: 'tumbuh dengan subur', isCorrect: false },
    ],
  },
  // Q24
  {
    subchapter: 'Fungsi Unsur Visual Gambar',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_TUMBUHAN,
    imageUrl: '/assets/tka_paket4_2026/bindo/q22_tumbuhan.png',
    promptText: `Apa fungsi tanda panah pada gambar teks tersebut?
Klik pada pilihan Benar atau Salah untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Tanda panah pada gambar hanya menunjuk nama bagian-bagian tumbuhan (BUNGA, DAUN, BUAH, BATANG, AKAR), tidak menjelaskan fungsi masing-masing maupun menyatakan bentuk semua tumbuhan sama.',
    categoryItems: [
      {
        itemText: 'Menunjukkan fungsi bagian-bagian tumbuhan',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menunjukkan bagian-bagian dari tumbuhan',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menggambarkan bentuk semua tumbuhan sama',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q25
  {
    subchapter: 'Memahami Isi Puisi',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_PUISI_KERENDAHAN_HATI,
    promptText: `Larik mana yang menunjukkan semangat dorongan positif?
Pilihlah jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Larik "Jadilah belukar, tetapi belukar yang baik" dan "Sebaik-baik dari dirimu sendiri" memberikan dorongan positif untuk tetap berbuat baik dan menjadi versi terbaik dari diri sendiri.',
    options: [
      { key: 'A', text: 'Jadilah belukar, tetapi belukar yang baik.', isCorrect: true },
      { key: 'B', text: 'Sebaik-baik dari dirimu sendiri', isCorrect: true },
      { key: 'C', text: 'Tidaklah semua menjadi kapten', isCorrect: false },
    ],
  },
  // Q26
  {
    subchapter: 'Makna Larik Puisi',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_PUISI_KERENDAHAN_HATI,
    promptText: `“Tidaklah semua menjadi kapten, tentu harus ada awak kapalnya”
Makna pada larik puisi tersebut adalah ....`,
    explanation:
      'Larik tersebut menggambarkan bahwa dalam masyarakat atau tim, setiap orang memiliki peran dan tugas yang berbeda-beda namun sama pentingnya untuk mencapai tujuan bersama.',
    options: [
      { key: 'A', text: 'Setiap orang memiliki peran yang berbeda dan sama pentingnya.', isCorrect: true },
      { key: 'B', text: 'Menggambarkan bahwa setiap orang ingin menjadi pemimpin.', isCorrect: false },
      { key: 'C', text: 'Menjelaskan bahwa kapten lebih hebat daripada awak kapal.', isCorrect: false },
      { key: 'D', text: 'Ungkapan rasa sedih saat semua orang ingin menjadi pemimpin.', isCorrect: false },
    ],
  },
  // Q27
  {
    subchapter: 'Amanat Puisi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_PUISI_KERENDAHAN_HATI,
    promptText: 'Pesan yang ingin disampaikan dalam puisi tersebut adalah?',
    explanation:
      'Puisi "Kerendahan Hati" menyampaikan pesan bahwa tinggi rendahnya nilai seseorang bukan ditentukan oleh besar kecilnya kedudukan/tugas, melainkan bagaimana kita melaksanakan tugas sekecil apa pun dengan sebaik-baiknya.',
    options: [
      { key: 'A', text: 'Percaya dengan diri sendiri dan tidak butuh orang lain', isCorrect: false },
      { key: 'B', text: 'Lakukan tugas sekecil apa pun dengan sebaik-baiknya.', isCorrect: true },
      { key: 'C', text: 'Pilihlah pekerjaan yang paling mudah dan tidak melelahkan.', isCorrect: false },
      { key: 'D', text: 'Tirulah kebiasaan orang sukses agar usahamu berhasil.', isCorrect: false },
    ],
  },
  // Q28
  {
    subchapter: 'Informasi Tersurat Infografik',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/bindo/q28_sampah.png',
    promptText: 'Apa kandungan yang terdapat pada asap pembakaran sampah?',
    explanation:
      'Pada poin "03. Pencemaran Udara" tertulis: "Pembakaran sampah, terutama plastik akan menghasilkan asap beracun yang mengandung dioksin dan furan..."',
    options: [
      { key: 'A', text: 'mikroorganisme', isCorrect: false },
      { key: 'B', text: 'mikro plastik', isCorrect: false },
      { key: 'C', text: 'dioksin', isCorrect: true },
      { key: 'D', text: 'erosi', isCorrect: false },
    ],
  },
  // Q29
  {
    subchapter: 'Kesesuaian Isi Infografik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/bindo/q28_sampah.png',
    promptText: `Mengapa membuang sampah sembarangan berbahaya?
Klik pada pilihan Benar atau Salah untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Sampah menyumbat aliran air hingga menyebabkan banjir (Benar) dan mikroplastik dapat masuk rantai makanan akuatik lalu dikonsumsi manusia (Benar). Furan berasal dari asap pembakaran sampah (Pencemaran Udara), bukan penyebab kerusakan terumbu karang di dasar laut (Salah).',
    categoryItems: [
      {
        itemText: 'Sampah yang dibuang sembarangan akan menyumbat aliran air yang berpotensi menyebabkan banjir.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Sampah yang menumpuk di dasar laut mengandung furan sehingga merusak terumbu karang.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Mikro plastik dapat masuk ke rantai makanan akuatik dan akhirnya dikonsumsi manusia.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q30
  {
    subchapter: 'Tujuan Penulisan Infografik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/bindo/q28_sampah.png',
    promptText: `Mengapa dijelaskan berbagai bahaya buang sampah sembarangan pada teks tersebut?
Klik pada pilihan Benar atau Salah untuk setiap pernyataan berdasarkan isi teks!`,
    explanation:
      'Infografik bertujuan menggugah kesadaran masyarakat tentang bahaya membuang sampah sembarangan dan dampaknya terhadap ekosistem serta kesehatan manusia (pernyataan 1 dan 2 Benar). Infografik tersebut tidak berisi informasi tentang cara menanggulangi bahayanya (pernyataan 3 Salah).',
    categoryItems: [
      {
        itemText: 'Menggugah kesadaran masyarakat agar mengubah kebiasaan tidak membuang sampah sembarangan.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Menunjukkan bahwa sampah yang dibuang sembarangan mencemari ekosistem sehingga berdampak pada kesehatan manusia.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Memberi informasi cara menanggulangi bahaya membuang sampah sembarangan.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
];

// ============================================================================
// PAKET 2: MATEMATIKA LATIHAN TKA KABUPATEN SLEMAN PAKET 4 (30 SOAL)
// ============================================================================

const MTK_PAKET4_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Pecahan Senilai',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/mtk/q1_pecahan.png',
    promptText: `Perhatikan gambar berikut!
Pecahan senilai, sesuai dengan daerah yang diarsir pada gambar tersebut adalah ....`,
    explanation:
      'Banyak kotak yang diarsir = 4 + 1 + 4 = 9 kotak dari total 15 kotak, sehingga pecahannya 9/15. Jika disederhanakan (dibagi 3/3) diperoleh 3/5.',
    options: [
      { key: 'A', text: '3/5', isCorrect: true },
      { key: 'B', text: '8/12', isCorrect: false },
      { key: 'C', text: '20/30', isCorrect: false },
      { key: 'D', text: '10/25', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Mengurutkan Berbagai Bentuk Pecahan',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Pak Danu memberikan tiga kartu pecahan kepada tiga siswa. Banu mendapat kartu bertuliskan 1 1/10, Karin 1,15, dan Salsa 21/20. Mereka diminta maju, dari kartu pecahan dengan nilai terbesar.
Berdasarkan ilustrasi tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Ubah ke bentuk desimal: Banu = 1 1/10 = 1,10; Karin = 1,15; Salsa = 21/20 = 1,05. Urutan dari nilai terbesar adalah Karin (1,15), Banu (1,10), lalu Salsa (1,05).',
    categoryItems: [
      {
        itemText: 'Kelompok Karin maju urutan pertama.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Kelompok Salsa maju setelah kelompok Banu.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Urutan maju adalah kelompok Salsa, Banu, Karin',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q3
  {
    subchapter: 'Persentase & Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/mtk/q3_koperasi.png',
    promptText: `Koperasi Garuda memiliki beberapa persediaan sembako di awal bulan Maret 2026. Dua minggu kemudian sebagian sembako tersebut terjual. Berikut adalah gambar yang menginformasikan banyak sembako yang sudah terjual.
Berapa persen penjualan telur selama dua minggu?`,
    explanation:
      'Pada gambar "Dua Minggu Kemudian" tertulis TELUR TERJUAL 7/20 bagian. Dalam bentuk persen: (7/20) × 100% = 35%.',
    options: [
      { key: 'A', text: '7%', isCorrect: false },
      { key: 'B', text: '35%', isCorrect: true },
      { key: 'C', text: '40%', isCorrect: false },
      { key: 'D', text: '65%', isCorrect: false },
    ],
  },
  // Q4
  {
    subchapter: 'Operasi Hitung Bilangan Cacah',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Bu Esti mempunyai 6 karung tepung terigu. Berat setiap karung adalah 25 kg. Sebanyak 24 kg digunakan untuk membuat kue. Selebihnya dijual kepada tiga pedagang sama berat.
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Total tepung mula-mula = 6 × 25 = 150 kg (Benar). Sisa setelah membuat kue = 150 − 24 = 126 kg (bukan 144 kg). Berat tepung per pedagang = 126 ÷ 3 = 42 kg (Benar).',
    options: [
      { key: 'A', text: 'Total tepung terigu mula-mula adalah 150 kg.', isCorrect: true },
      { key: 'B', text: 'Sisa tepung terigu setelah digunakan untuk membuat kue 144 kg.', isCorrect: false },
      { key: 'C', text: 'Berat tepung terigu yang diperoleh setiap pedagang adalah 42 kg.', isCorrect: true },
    ],
  },
  // Q5
  {
    subchapter: 'Operasi Hitung Soal Cerita Uang',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q5_alat_tulis.png',
    promptText: `Perhatikan gambar berikut!
Rina berbelanja alat tulis seharga Rp30.000,00. Ia membeli beberapa alat tulis sehingga tidak ada sisa uang.
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Harga satuan: buku tulis Rp4.500, bolpoin Rp3.000, pensil Rp2.500. Cek opsi: 4 buku + 4 bolpoin = 18.000 + 12.000 = Rp30.000 (Benar); 3 buku + 6 pensil = 13.500 + 15.000 = Rp28.500 (Salah); 5 bolpoin + 6 pensil = 15.000 + 15.000 = Rp30.000 (Benar).',
    options: [
      { key: 'A', text: 'Rani membeli 4 buku tulis dan 4 bolpoin', isCorrect: true },
      { key: 'B', text: 'Rani membeli 3 buku tulis dan 6 pensil', isCorrect: false },
      { key: 'C', text: 'Rani membeli 5 bolpoin dan 6 pensil', isCorrect: true },
    ],
  },
  // Q6
  {
    subchapter: 'Operasi Hitung Campuran Pecahan & Desimal',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 4 : 8/3 − 1,35 + 2,10 adalah ....',
    explanation:
      '4 : (8/3) = 4 × (3/8) = 12/8 = 1,5. Kemudian 1,5 − 1,35 + 2,10 = 0,15 + 2,10 = 2,25 = 9/4.',
    options: [
      { key: 'A', text: '3/4', isCorrect: false },
      { key: 'B', text: '4/5', isCorrect: false },
      { key: 'C', text: '5/4', isCorrect: false },
      { key: 'D', text: '9/4', isCorrect: true },
    ],
  },
  // Q7
  {
    subchapter: 'Operasi Pecahan & Rata-rata',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: `Bu Supri membeli jagung sebanyak 34 4/5 kg. Sebanyak 4,8 kg jagung untuk pakan burung. Selebihnya untuk pakan ayam selama 6 hari.
Berdasarkan ilustrasi tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Total jagung = 34 4/5 kg = 34,8 kg. Pakan burung = 4,8 kg. Sisa untuk pakan ayam = 34,8 − 4,8 = 30 kg (lebih banyak dari pakan burung, bukan 30,4 kg). Rata-rata pakan ayam per hari = 30 ÷ 6 = 5 kg.',
    categoryItems: [
      {
        itemText: 'Banyak jagung untuk pakan ayam lebih sedikit dari jagung untuk pakan burung.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Banyak jagung untuk pakan ayam sebanyak 30,4 kg.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Rata - rata pakan ayam setiap hari sebanyak 5 kg.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q8
  {
    subchapter: 'Pola Bilangan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Perhatikan deret bilangan berikut!
7, ..., ..., 28, 35, 42, ...

Berdasarkan deret bilangan tersebut, pilihlah jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Deret adalah kelipatan 7: 7, 14, 21, 28, 35, 42, 49, 56, 63, 70. Bilangan ke-2 = 14 (Benar), ke-8 = 56 (Benar), dan ke-10 = 70 (bukan 63).',
    options: [
      { key: 'A', text: 'Bilangan ke-2 adalah 14.', isCorrect: true },
      { key: 'B', text: 'Bilangan ke-8 adalah 56.', isCorrect: true },
      { key: 'C', text: 'Bilangan ke-10 adalah 63', isCorrect: false },
    ],
  },
  // Q9
  {
    subchapter: 'KPK dalam Kehidupan Sehari-hari',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    promptText: `Ayah melakukan perawatan tanaman melon. Ia melakukan penyiraman, pemupukan, dan penyemprotan pertama pada 12 Februari 2026. Penyemprotan dilakukan setiap 2 hari sekali, penyiraman 3 hari sekali, dan pemupukan 7 hari sekali.
Berdasarkan pernyataan tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'KPK dari 2, 3, dan 7 adalah 2 × 3 × 7 = 42 hari. Karena tahun 2026 bukan tahun kabisat (Februari = 28 hari), 42 hari setelah 12 Februari 2026 adalah 26 Maret 2026 (bukan 16 Maret 2026).',
    options: [
      { key: 'A', text: 'Ketiga kegiatan perawatan dilakukan bersamaan setiap 21 hari sekali.', isCorrect: false },
      { key: 'B', text: 'Ketiga kegiatan perawatan dilakukan bersamaan setiap 42 hari sekali.', isCorrect: true },
      { key: 'C', text: 'Ketiga kegiatan perawatan dilakukan bersamaan pada tanggal 16 Maret 2026.', isCorrect: false },
    ],
  },
  // Q10
  {
    subchapter: 'Aljabar Sederhana & Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: `Misal a = 4/5 − 1/2 dan b = 7/3 − 2
Maka a + 3b = ...`,
    explanation:
      'a = 4/5 − 1/2 = 8/10 − 5/10 = 3/10. b = 7/3 − 6/3 = 1/3. Maka a + 3b = 3/10 + 3(1/3) = 3/10 + 1 = 1 3/10.',
    options: [
      { key: 'A', text: '2/10', isCorrect: false },
      { key: 'B', text: '3/10', isCorrect: false },
      { key: 'C', text: '1 1/5', isCorrect: false },
      { key: 'D', text: '1 3/10', isCorrect: true },
    ],
  },
  // Q11
  {
    subchapter: 'Sifat Bangun Datar',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q11_pintu.png',
    promptText: `Dani mempunyai pintu dengan ukiran motif seperti pada gambar.
Dani mengidentifikasi sifat bangun yang terbentuk sesuai tanda pada gambar.
Berdasarkan pernyataan tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Bangun yang ditunjuk panah (garis merah) berbentuk trapesium sama kaki. Sifat trapesium sama kaki: memiliki sepasang sisi sejajar yang tidak sama panjang (Benar), memiliki dua pasang sudut sama besar (Benar), dan diagonalnya sama panjang namun tidak berpotongan tegak lurus (Salah).',
    categoryItems: [
      {
        itemText: 'Sepasang sisi sejajar tidak sama panjang',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Mempunyai dua pasang sudut sama besar',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Diagonalnya berpotongan tegak lurus.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q12
  {
    subchapter: 'Visualisasi Spasial Bangun Ruang',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q12_kardus.png',
    promptText: `Putri menyusun kardus warna - warni seperti gambar berikut.
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Menara paling tinggi terdiri atas 4 tumpukan kubus (merah muda di puncak). Visualisasi tampak dari depan hanya menampilkan tinggi 3 kotak sehingga salah. Visualisasi tampak dari atas dan tampak dari kiri menampilkan tinggi dan susunan warna yang sesuai.',
    options: [
      { key: 'A', text: 'Visualisasi bangun tampak dari depan', imageUrl: '/assets/tka_paket4_2026/mtk/q12_optA.png', isCorrect: false },
      { key: 'B', text: 'Visualisasi bangun tampak dari atas', imageUrl: '/assets/tka_paket4_2026/mtk/q12_optB.png', isCorrect: true },
      { key: 'C', text: 'Visualisasi bangun tampak dari kiri', imageUrl: '/assets/tka_paket4_2026/mtk/q12_optC.png', isCorrect: true },
    ],
  },
  // Q13
  {
    subchapter: 'Operasi Desimal Satuan Panjang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Bu Jihan memiliki 5,25 meter kain. Kain tersebut untuk membuat 4 buah celana. Tiap celana menghabiskan 1,75 meter kain. Karena belum cukup, Bu Sinta membeli kain sepanjang 3 meter. Kain yang belum digunakan adalah ... meter.',
    explanation:
      'Total kain yang dimiliki = 5,25 + 3 = 8,25 meter. Kain yang dipakai untuk 4 celana = 4 × 1,75 = 7 meter. Sisa kain yang belum digunakan = 8,25 − 7 = 1,25 meter.',
    options: [
      { key: 'A', text: '1,85', isCorrect: false },
      { key: 'B', text: '1,55', isCorrect: false },
      { key: 'C', text: '1,45', isCorrect: false },
      { key: 'D', text: '1,25', isCorrect: true },
    ],
  },
  // Q14
  {
    subchapter: 'Konversi Satuan Panjang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Pak Dani menyambung tiga buah tongkat. Tongkat itu disambung dengan cara dihimpitkan setiap ujungnya sepanjang 25 cm. Panjang tongkat pertama 2,05 m, tongkat kedua 20 dm dan tongkat ketiga 185 cm. Panjang ketiga tongkat setelah disambung adalah ... cm.',
    explanation:
      'Panjang tongkat dalam cm: 2,05 m = 205 cm, 20 dm = 200 cm, dan 185 cm. Total panjang = 205 + 200 + 185 = 590 cm. Ada 2 sambungan yang berhimpit masing-masing 25 cm (total himpitan = 2 × 25 = 50 cm). Panjang hasil sambungan = 590 − 50 = 540 cm.',
    options: [
      { key: 'A', text: '515', isCorrect: false },
      { key: 'B', text: '540', isCorrect: true },
      { key: 'C', text: '565', isCorrect: false },
      { key: 'D', text: '615', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Volume Kubus & Balok',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q15_dadu.png',
    promptText: `Nanda dan teman-temannya mengumpulkan dadu. Mereka menyusun dadu yang dimiliki seperti gambar berikut...
Berdasarkan ilustrasi tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Susunan A berbentuk balok berukuran 5 × 2 × 2 = 20 dadu. Susunan B berbentuk kubus berukuran 3 × 3 × 3 = 27 dadu. Jadi susunan B memang lebih banyak daripada susunan A.',
    categoryItems: [
      {
        itemText: 'Banyak dadu pada susunan B ada 27 buah.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Banyak dadu pada susunan A ada 20 buah.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Susunan dadu B lebih banyak daripada susunan dadu A.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q16
  {
    subchapter: 'Konversi Satuan Volume',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Pak Rafi memanen madu hasil ternak lebah sebanyak 2,7 liter. Ia menyimpan 450 ml untuk dikonsumsi. Selebihnya dimasukkan dalam 9 botol. Setiap botol berisi madu sama banyak. Banyak madu tiap botol ada ... ml.',
    explanation:
      '2,7 liter = 2.700 ml. Sisa madu yang dimasukkan botol = 2.700 − 450 = 2.250 ml. Isi tiap botol = 2.250 ÷ 9 = 250 ml.',
    options: [
      { key: 'A', text: '450', isCorrect: false },
      { key: 'B', text: '350', isCorrect: false },
      { key: 'C', text: '300', isCorrect: false },
      { key: 'D', text: '250', isCorrect: true },
    ],
  },
  // Q17
  {
    subchapter: 'Konversi Satuan Berat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Hasil dari 2 ton − 4,5 kuintal + 200 kg adalah ... kg.',
    explanation:
      '2 ton = 2.000 kg dan 4,5 kuintal = 450 kg. Maka 2.000 − 450 + 200 = 1.750 kg.',
    options: [
      { key: 'A', text: '1.350', isCorrect: false },
      { key: 'B', text: '1.550', isCorrect: false },
      { key: 'C', text: '1.800', isCorrect: false },
      { key: 'D', text: '1.750', isCorrect: true },
    ],
  },
  // Q18
  {
    subchapter: 'Perbandingan Satuan Berat',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q18_buah.png',
    promptText: `Lani menimbang beberapa jenis buah. Hasil timbangan seperti gambar berikut!
Berdasarkan ilustrasi tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Berat alpukat = 0,4 kg = 400 gram, sedangkan apel = 200 gram. Jadi 1 alpukat sama dengan 2 apel (Benar), alpukat lebih berat dari apel (pernyataan kedua Salah), dan berat alpukat 400 gram bukan 500 gram (Salah).',
    categoryItems: [
      {
        itemText: 'Berat 1 buah alpukat sama dengan 2 apel.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Apel lebih berat dari alpukat.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Berat alpukat adalah 500 gram.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q19
  {
    subchapter: 'Membaca Jarum Jam',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q19_jam.png',
    promptText: `Anisa merupakan salah satu murid kelas VI SD Sembada. Jadwal kegiatan kelas berdasarkan urutan waktu seperti berikut:
Berdasarkan gambar tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Jam 1 (Bel masuk sekolah) menunjukkan pukul 07.00 (Benar). Jam 2 (Bel istirahat pertama) menunjukkan pukul 09.15 (Benar). Jam 3 (Bel istirahat kedua) menunjukkan jarum panjang di angka 3 dan jarum pendek di angka 11 yaitu pukul 11.15, bukan 11.30 (Salah).',
    categoryItems: [
      {
        itemText: 'Bel tanda masuk pukul 07.00',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Istirahat pertama pukul 09.15.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Bel istirahat kedua pukul 11.30',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q20
  {
    subchapter: 'Menghitung Lama Waktu',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText:
      'Reni menonton sebuah film. Film dimulai pukul 19.30. Ia selesai menonton Ketika jarum jam menunjukkan pukul 21.10. Lama Reni menonton film adalah ....',
    explanation:
      'Dari 19.30 ke 20.30 adalah 1 jam, lalu dari 20.30 ke 21.10 adalah 40 menit. Lama menonton = 1 jam 40 menit.',
    options: [
      { key: 'A', text: '1 jam 40 menit', isCorrect: true },
      { key: 'B', text: '1 jam 50 menit', isCorrect: false },
      { key: 'C', text: '2 jam 20 menit', isCorrect: false },
      { key: 'D', text: '2 jam 40 menit', isCorrect: false },
    ],
  },
  // Q21
  {
    subchapter: 'Jarak, Waktu, dan Kecepatan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Jarak rumah Pak Hasan ke taman kota adalah 6 km. Pak Hasan berangkat dari rumah pukul 10.00 dengan mengendarai sepeda motor. Ia sampai di taman pukul 10.08. Kecepatan rata-rata Pak Hasan saat mengendarai sepeda motor adalah ....',
    explanation:
      'Waktu tempuh = 10.08 − 10.00 = 8 menit = 8/60 jam = 2/15 jam. Kecepatan = Jarak ÷ Waktu = 6 ÷ (2/15) = 6 × 15 ÷ 2 = 45 km/jam.',
    options: [
      { key: 'A', text: '48 km/jam', isCorrect: false },
      { key: 'B', text: '45 km/jam', isCorrect: true },
      { key: 'C', text: '36 km/jam', isCorrect: false },
      { key: 'D', text: '30 km/jam', isCorrect: false },
    ],
  },
  // Q22
  {
    subchapter: 'Keliling Persegi Panjang & Soal Cerita',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/mtk/q22_rth.png',
    promptText: `Perhatikan ilustrasi berikut!
RUANG TERBUKA HIJAU
Ruang Terbuka Hijau (RTH) merupakan area terbuka yang dapat dimanfaatkan oleh seluruh lapisan masyarakat. Salah satu fungsinya adalah sebagai sarana tempat berolahraga bagi warga. Berikut adalah salah satu denah ruang terbuka hijau.

Perhatikan lapangan sepak bola mini di ruang terbuka hijau. Lebar lapangan duapertiga dari panjangnya. Di sekeliling lapangan tersebut akan ditanam pohon perindang dengan jarak 2,5 meter dari tepi lapangan. Jarak tanam antar pohon 5 meter. Berapa banyak pohon perindang yang dibutuhkan?`,
    explanation:
      'Panjang lapangan = 60 m, lebar lapangan = 2/3 × 60 = 40 m. Karena ditanam berjarak 2,5 m di luar tepi lapangan pada tiap sisi, ukuran lintasan tanam pohon menjadi panjang = 60 + 2(2,5) = 65 m dan lebar = 40 + 2(2,5) = 45 m. Keliling = 2 × (65 + 45) = 220 m. Banyak pohon = 220 ÷ 5 = 44 pohon.',
    options: [
      { key: 'A', text: '36 pohon', isCorrect: false },
      { key: 'B', text: '40 pohon', isCorrect: false },
      { key: 'C', text: '44 pohon', isCorrect: true },
      { key: 'D', text: '56 pohon', isCorrect: false },
    ],
  },
  // Q23
  {
    subchapter: 'Keliling Bangun Datar Gabungan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q23_kolam.png',
    promptText: `Perhatikan ilutrasi berikut!
Taman Kota
Di pusat kota terdapat taman yang biasanya digunakan pengunjung untuk bersantai. Di dalam taman terdapat beberapa area yang bisa dinikmati pemandangannya. Sebuah kolam ikan berada di tengah taman. Berikut salah satu desain kolam ikan yang berada di tengah taman kota.

Untuk menambah keindahan kolam ikan, Arsitek menambah lampu tanam di sekeliling kolam. Dia sudah menyediakan 15 lampu. Jarak tanam antar lampu adalah 2 m.
Tentukan Benar atau Salah pernyataan berikut terkait kolam ikan!`,
    explanation:
      'Kolam berbentuk tanda tambah (+) memiliki 6 sisi dengan tanda (|) berukuran 1 m dan 6 sisi dengan tanda (||) berukuran 2 m. Keliling kolam = (6 × 1) + (6 × 2) = 6 + 12 = 18 m (Benar). Banyak lampu yang dibutuhkan = 18 ÷ 2 = 9 buah (bukan 10 buah -> Salah). Sisa lampu yang tidak dipasang = 15 − 9 = 6 buah (Benar).',
    categoryItems: [
      {
        itemText: 'Keliling kolam ikan adalah 18 m.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Banyak lampu yang dibutuhkan ada 10 buah.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Ada 6 buah lampu yang tidak dipasang.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q24
  {
    subchapter: 'Volume Kubus & Balok',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/mtk/q24_esteh.png',
    promptText: `Bu Yuni menjual es teh. Ia meletakkan es teh dalam wadah seperti gambar berikut
Wadah tersebut berisi es teh dengan ketinggian 20 cm. Sebanyak 13.000 cm³ es teh, telah terjual.
Banyak es teh yang belum terjual adalah ....`,
    explanation:
      'Wadah berbentuk kubus dengan panjang rusuk 30 cm, berisi es teh setinggi 20 cm. Volume es teh awal = 30 × 30 × 20 = 18.000 cm³. Setelah terjual 13.000 cm³, sisa es teh = 18.000 − 13.000 = 5.000 cm³.',
    options: [
      { key: 'A', text: '27.000 cm³', isCorrect: false },
      { key: 'B', text: '18.000 cm³', isCorrect: false },
      { key: 'C', text: '13.000 cm³', isCorrect: false },
      { key: 'D', text: '5.000 cm³', isCorrect: true },
    ],
  },
  // Q25
  {
    subchapter: 'Sudut pada Bangun Datar',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q25_layang.png',
    promptText: `Perhatikan gambar berikut!
Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Pada layang-layang ABCD, sumbu simetri BD membuat ∠BCD = ∠BAD = 120° (Benar). Jumlah sudut segi empat adalah 360°, sehingga ∠ABC = 360° − (120° + 120° + 40°) = 80° (Benar), bukan 70° (Salah).',
    categoryItems: [
      {
        itemText: 'Besar ∠ BCD adalah 120°',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Besar ∠ ABC adalah 80°',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Besar ∠ ABC adalah 70°',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q26
  {
    subchapter: 'Membaca Diagram Batang Ganda',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/mtk/q26_diagram.png',
    promptText: `Hasil pengukuran berat badan murid SD Harapan Bangsa adalah sebagai berikut
Tabel yang sesuai berdasarkan data tersebut adalah ....`,
    explanation:
      'Membaca tinggi batang pada grafik: 20-25 kg (L=7, P=9), 26-30 kg (L=16, P=11), 31-35 kg (L=14, P=19), 36-40 kg (L=12, P=8), 41-50 kg (L=10, P=6). Data ini tepat sesuai dengan tabel C.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q26_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q26_optB.png', isCorrect: false },
      { key: 'C', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q26_optC.png', isCorrect: true },
      { key: 'D', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q26_optD.png', isCorrect: false },
    ],
  },
  // Q27
  {
    subchapter: 'Menyajikan Data ke Diagram Batang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: `Daftar peserta ekstrakurikuler siswa kelas V SD Harapan sebagai berikut.
Voli, musik, batik, komputer, karate, karawitan, voli, karate, komputer, voli, karawitan, komputer, karate, batik, karawitan, komputer, voli, komputer, komputer, karate, musik, voli, batik, komputer

Diagram yang tepat berdasarkan data tersebut adalah ....`,
    explanation:
      'Frekuensi masing-masing ekstrakurikuler: Voli = 5, Batik = 3, Karate = 4, Musik = 2, Karawitan = 3, dan Komputer = 7. Diagram batang yang sesuai adalah C.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q27_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q27_optB.png', isCorrect: false },
      { key: 'C', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q27_optC.png', isCorrect: true },
      { key: 'D', text: '', imageUrl: '/assets/tka_paket4_2026/mtk/q27_optD.png', isCorrect: false },
    ],
  },
  // Q28
  {
    subchapter: 'Piktogram (Diagram Gambar)',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q28_minyak.png',
    promptText: `Data penjualan minyak goreng di Toko Makmur selama lima hari adalah sebagai berikut.
Berdasarkan hasil penjualan minyak goreng tersebut, pilihlah jawaban yang benar! Jawaban benar lebih dari satu..`,
    explanation:
      '1 botol utuh = 10 liter, 1 setengah botol = 5 liter. Penjualan: Senin = 45 L, Selasa = 80 L (terbanyak, Benar), Rabu = 65 L, Kamis = 50 L, Jumat = 35 L (paling sedikit 35 L bukan 25 L). Selisih Selasa dan Rabu = 80 − 65 = 15 liter (Benar).',
    options: [
      { key: 'A', text: 'Penjualan minyak goreng paling banyak tiap harinya ada 80 liter.', isCorrect: true },
      { key: 'B', text: 'Minyak goreng paling sedikit yang terjual tiap harinya ada 25 liter.', isCorrect: false },
      { key: 'C', text: 'Selisih Penjualan minyak goreng pada hari Selasa dengan Rabu 15 liter.', isCorrect: true },
    ],
  },
  // Q29
  {
    subchapter: 'Interpretasi Diagram Batang',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q29_buah.png',
    promptText: `SD Nusa Bangsa mengadakan makan buah bersama. Data buah yang dibawa murid sebagai berikut
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Banyak buah: Mangga = 15, Pir = 20, Apel = 25, Jeruk = 30, Jambu biji = 35. Urutan dari yang paling sedikit benar (15, 20, 25, 30, 35) dan jumlah apel (25) lebih sedikit dari jambu biji (35). Yang terbanyak adalah jambu biji, bukan jeruk.',
    options: [
      { key: 'A', text: 'Urutan buah dari yang paling sedikit adalah mangga, pir, apel, jeruk, dan jambu biji.', isCorrect: true },
      { key: 'B', text: 'Buah yang paling banyak dibawa murid adalah jeruk.', isCorrect: false },
      { key: 'C', text: 'Jumlah apel lebih sedikit daripada jambu biji.', isCorrect: true },
    ],
  },
  // Q30
  {
    subchapter: 'Analisis Perubahan Data Diagram Batang',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/mtk/q30_warna.png',
    promptText: `Guru kelas melakukan kegiatan survei untuk mengetahui warna kesukaan murid. Setiap murid diminta memilih satu warna yang paling disukainya. Hasil pendataan warna kesukaan murid sebagai berikut:
Pada hari pelaksanaan survei terdapat 3 murid yang tidak berangkat. Pada hari berikutnya, ketiga murid tersebut hadir. Mereka kemudian ikut mengisi survei warna kesukaan. Hasilnya, dua murid menyukai warna hijau dan satu murid menyukai warna putih.
Berdasarkan data tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Data awal: biru 14, merah 9, hijau 4, hitam 11, putih 9. Setelah ditambah 3 murid (2 hijau, 1 putih): hijau = 6 dan putih = 10. Hitam + hijau = 11 + 6 = 17 > 14 biru (Benar). Selisih biru dan hijau = 14 − 6 = 8 > 7 (Benar). Putih (10) lebih sedikit daripada hitam (11) (Salah).',
    categoryItems: [
      {
        itemText: 'Jumlah murid yang menyukai hitam digabung dengan hijau melebihi yang menyukai biru.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Selisih murid yang menyukai warna biru dengan hijau lebih dari tujuh.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Warna putih lebih banyak diminati dibandingkan warna hitam.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
];

// ============================================================================
// PAKET 3: IPAS / LITERASI SAINS LATIHAN TKA SLEMAN PAKET 4 (30 SOAL)
// ============================================================================

const IPAS_PAKET4_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Alat Indra Manusia (Mata)',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q1_mata.png',
    promptText: `Saat pelajaran IPAS berlangsung, pak guru menampilkan gambar sebagai berikut.
Setelah mencermati gambar tersebut, Edo diminta menyebutkan fungsi bagian yang ditunjuk huruf X.
Jawaban Edo yang tepat adalah ....`,
    explanation:
      'Huruf X menunjuk pupil mata, yaitu bagian berlubang di tengah iris yang berfungsi sebagai tempat masuknya cahaya serta mengatur banyak sedikitnya cahaya yang masuk ke mata.',
    options: [
      { key: 'A', text: 'memberikan warna pada mata dan mengontrol pupil', isCorrect: false },
      { key: 'B', text: 'menangkap cahaya dan mengubah cahaya menjadi sinyal listrik', isCorrect: false },
      { key: 'C', text: 'sebagai lubang masuknya cahaya dan mengatur banyak sedikitnya cahaya', isCorrect: true },
      { key: 'D', text: 'memfokuskan cahaya dan membiaskan cahaya agar jatuh tepat di retina', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Alat Indra Manusia (Telinga)',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q2_telinga.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan gambar tersebut, berikan tanda centang (√) di kolom benar atau salah pada pernyataan berikut!`,
    explanation:
      'P adalah daun telinga yang mengumpulkan dan mengarahkan bunyi (Benar). Q adalah koklea/rumah siput yang mengubah getaran bunyi menjadi impuls/sinyal listrik (Benar). R adalah saraf pendengaran yang berfungsi meneruskan sinyal ke otak, bukan menangkap getaran (Salah).',
    categoryItems: [
      {
        itemText: 'Bagian yang ditunjuk huruf Q merupakan koklea yang berfungsi untuk mengubah getaran menjadi sinyal listrik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Mengumpulkan dan mengarahkan bunyi agar masuk ke lubang telinga merupakan fungsi dari bagian yang ditunjuk huruf P.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Bagian yang ditunjuk huruf R merupakan saraf yang berfungsi untuk menangkap getaran.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q3
  {
    subchapter: 'Fungsi Pancaindra',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q3_wadah.png',
    promptText: `Ibu menyimpan gula, garam, dan kopi pada wadah sebagai berikut.
Suatu hari, Ibu meminta Lani mengambil sesendok gula dari wadah tersebut.
Agar dapat membedakan isi wadah tersebut, Lani memanfaatkan fungsi pancaindra miliknya.
Fungsi pancaindra yang dimaksud adalah ....`,
    explanation:
      'Indra penglihatan digunakan untuk membedakan warna gelap bubuk kopi dengan kristal putih gula/garam, sedangkan indra pengecap digunakan untuk membedakan rasa manis gula dari rasa asin garam.',
    options: [
      { key: 'A', text: 'pendengaran dan penglihatan', isCorrect: false },
      { key: 'B', text: 'peraba dan pendengaran', isCorrect: false },
      { key: 'C', text: 'penglihatan dan pengecap', isCorrect: true },
      { key: 'D', text: 'pengecap dan peraba', isCorrect: false },
    ],
  },
  // Q4
  {
    subchapter: 'Gangguan Penglihatan dan Lensa',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q4_mata_lensa.png',
    promptText: `Perhatikan gambar berikut!
Kedua gambar tersebut menunjukkan gangguan penglihatan yang dapat diatasi dengan bantuan lensa tambahan. Lensa yang tepat untuk mengatasi gangguan penglihatan gambar 1 dan 2 berturut-turut adalah ....`,
    explanation:
      'Gambar 1 menunjukkan bayangan jatuh di belakang retina (hipermetropi/rabun dekat) yang ditolong lensa cembung, sedangkan gambar 2 menunjukkan bayangan jatuh di depan retina (miopi/rabun jauh) yang ditolong lensa cekung. (Catatan: pada naskah asli pilihan A dan B tercetak sama "cembung dan cekung"; kunci jawaban merujuk pada opsi A).',
    options: [
      { key: 'A', text: 'cembung dan cekung', isCorrect: true },
      { key: 'B', text: 'cembung dan cekung', isCorrect: false },
      { key: 'C', text: 'ganda dan cekung', isCorrect: false },
      { key: 'D', text: 'silindris dan cembung', isCorrect: false },
    ],
  },
  // Q5
  {
    subchapter: 'Daur Hidup Hewan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: `Setiap hewan memiliki daur hidup yang berbeda, ada yang sempurna maupun tidak sempurna. Demikian juga laron, ia juga mengalami daur hidup.
Tentukan benar atau salah pada pernyataan berikut berdasarkan daur hidup laron!`,
    explanation:
      'Laron (rayap dewasa) mengalami metamorfosis tidak sempurna. Nyamuk, ngengat, katak, lalat, dan kupu-kupu mengalami metamorfosis sempurna sehingga berbeda dengan laron (Benar). Capung, kecoak, jangkrik, belalang, dan tungau tidak melewati tahap pupa/kepompong seperti laron (Benar). Kumbang, semut, dan lebah mengalami metamorfosis sempurna sehingga tidak sama dengan laron (Salah).',
    categoryItems: [
      {
        itemText: 'nyamuk, ngengat, katak, lalat, dan kupu-kupu memiliki daur hidup yang berbeda dengan laron',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'capung, kecoak, jangkrik, belalang, dan tungau memiliki kesamaan daur hidup dengan laron',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'rayap, kumbang, semut, dan lebah memiliki kesamaan daur hidup dengan laron',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q6
  {
    subchapter: 'Metamorfosis Hewan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Perhatikan daftar nama hewan berikut!
I. ikan
II. burung
III. ngengat
IV. kumbang
V. cicak
VI. semut

Pilihlah pernyataan yang sesuai dengan daur hidup hewan pada daftar tersebut!
Pilihlah jawaban yang benar dengan memberi tanda centang (√)!
Jawaban benar lebih dari satu.`,
    explanation:
      'Ikan (I), burung (II), dan cicak (V) berkembang biak tanpa mengalami metamorfosis. Ngengat (III), kumbang (IV), dan semut (VI) mengalami metamorfosis sempurna (telur–larva–pupa–imago).',
    options: [
      { key: 'A', text: 'hewan nomor II, IV, dan V mengalami metamorfosis', isCorrect: false },
      { key: 'B', text: 'hewan nomor I, II, dan V tanpa mengalami metamorfosis', isCorrect: true },
      { key: 'C', text: 'hewan nomor III, IV, dan VI mengalami metamorfosis sempurna', isCorrect: true },
    ],
  },
  // Q7
  {
    subchapter: 'Pelestarian Lingkungan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: `Manusia melakukan kegiatan-kegiatan untuk melestarikan lingkungan. Beberapa contohnya sebagai berikut:
I. menanam pohon di lahan gundul
II. menggunakan transportasi umum untuk bepergian
III. menanam tumbuhan mangrove di pesisir pantai
IV. membuang sampah pada tempatnya
V. membuat sengkedan di lereng pegunungan
VI. menggunakan pupuk anorganik dengan takaran yang tepat

Upaya manusia yang tepat untuk mencegah pengikisan tanah ditunjukkan nomor ....`,
    explanation:
      'Upaya mencegah pengikisan tanah (erosi dan abrasi) yaitu reboisasi lahan gundul (I), menanam mangrove penahan abrasi pantai (III), dan membuat sengkedan/terasering di lereng gunung (V).',
    options: [
      { key: 'A', text: 'I, III, dan V', isCorrect: true },
      { key: 'B', text: 'I, II, dan IV', isCorrect: false },
      { key: 'C', text: 'II, IV, dan VI', isCorrect: false },
      { key: 'D', text: 'III, V, dan VI', isCorrect: false },
    ],
  },
  // Q8
  {
    subchapter: 'Sumber Daya Alam Pangan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q8_swasembada.png',
    promptText: `Perhatikan poster berikut!
Sumber daya alam yang mendukung tercapainya program tersebut harus dikelola secara lebih baik dan optimal.
Pilihlah sumber daya alam yang dapat mendukung program sesuai poster tersebut!
Pilihlah jawaban yang benar dengan memberi tanda centang! Jawaban benar lebih dari satu.`,
    explanation:
      'Poster membahas Swasembada Pangan. Bahan pangan berasal dari peternakan/perikanan (daging, telur, ikan, keju, susu) serta hasil perkebunan/pertanian pangan (biji cokelat, kacang tanah, alpukat, kelapa). Randu adalah penghasil serat sandang (kapuk), bukan bahan pangan.',
    options: [
      { key: 'A', text: 'padi, randu, gandum, jagung, dan kentang', isCorrect: false },
      { key: 'B', text: 'daging, telur, ikan, keju, dan susu', isCorrect: true },
      { key: 'C', text: 'biji cokelat, kacang tanah, alpukat, dan kelapa', isCorrect: true },
    ],
  },
  // Q9
  {
    subchapter: 'Pengelolaan Sampah & Lingkungan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Permasalahan sampah masih belum teratasi dengan baik. Masih banyak orang yang membuang sampah sembarangan sehingga banyak dijumpai tumpukan sampah berserakan. Hal ini akan berdampak munculnya bau busuk dan banyak lalat.
Upaya apa saja yang dapat dilakukan untuk mencegah masalah tersebut?
Berilah tanda centang pada jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Penumpukan sampah berbau busuk dan lalat diatasi dengan pengolahan sampah berkelanjutan: mengolah sampah organik menjadi kompos dan mendaur ulang sampah anorganik.',
    options: [
      { key: 'A', text: 'Mengolah sampah organik untuk dijadikan kompos.', isCorrect: true },
      { key: 'B', text: 'Melakukan daur ulang sampah-sampah anorganik.', isCorrect: true },
      { key: 'C', text: 'Menambah jumlah bak penampungan sampah.', isCorrect: false },
    ],
  },
  // Q10
  {
    subchapter: 'Sistem Pernapasan Manusia',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Manusia bernapas untuk memenuhi kebutuhan oksigen. Pada saat menarik napas, volume rongga dada meningkat dan menyebabkan penurunan tekanan udara di paru-paru sehingga udara masuk. Peristiwa ini terjadi karena ....',
    explanation:
      'Saat menarik napas (inspirasi), otot antartulang rusuk berkontraksi sehingga tulang rusuk terangkat (atau otot diafragma berkontraksi dan mendatar, bukan melengkung ke bawah). Jadi jawaban yang tepat adalah B.',
    options: [
      { key: 'A', text: 'otot perut berelaksasi', isCorrect: false },
      { key: 'B', text: 'otot sekitar rusuk berkontraksi', isCorrect: true },
      { key: 'C', text: 'diafragma berkontraksi dan melengkung ke bawah', isCorrect: false },
      { key: 'D', text: 'diafragma berelaksasi dan melengkung ke atas', isCorrect: false },
    ],
  },
  // Q11
  {
    subchapter: 'Sistem Pencernaan Manusia',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q11_pencernaan.png',
    promptText: `Proses pencernaan makanan manusia terdiri atas pencernaan mekanik dan kimia. Proses tersebut melibatkan organ seperti ditunjukkan pada gambar berikut.
Tentukan benar atau salah pernyataan berikut tentang proses pencernaan yang terjadi pada organ yang ditunjuk!`,
    explanation:
      'Huruf K menunjuk kerongkongan yang melakukan gerak peristaltik mendorong makanan dari mulut ke lambung. Huruf L menunjuk usus halus tempat berlangsungnya pencernaan kimiawi oleh enzim lipase (mengubah lemak menjadi asam lemak) dan enzim pencernaan lainnya. Membunuh kuman bibit penyakit adalah fungsi asam klorida (HCl) di lambung.',
    categoryItems: [
      {
        itemText: '(K) Proses pencernaan secara mekanik dengan bantuan dinding kerongkongan, (L) Enzim tripsin memecah protein menjadi asam amino',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '(K) Gerak peristaltik mendorong makanan dari mulut ke lambung, (L) Enzim lipase mengubah lemak menjadi asam lemak',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '(K) Proses pencernaan secara mekanik dan kimia, (L) membunuh kuman bibit penyakit.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q12
  {
    subchapter: 'Sistem Peredaran Darah Manusia',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q12_peredaran.png',
    promptText: `Perhatikan skema sistem peredaran darah manusia pada gambar berikut!
Pilihlah penjelasan yang benar dan sesuai dengan skema aliran darah tersebut!
Jawablah dengan memberi tanda centang pada kotak yang tersedia! Jawaban benar lebih dari satu.`,
    explanation:
      'Nomor 1 = serambi kiri, 2 = bilik kiri, 3 = serambi kanan, 4 = bilik kanan, 5–6 = paru-paru, 7–8 = kapiler seluruh tubuh. Darah beroksigen mengalir 1 → 2 → 7 (Benar). Darah kaya CO₂ mengalir 8 → 3 → 4 melalui vena cava ke serambi kanan dan bilik kanan (Benar). Dari bilik kanan (4) darah menuju paru-paru melalui arteri pulmonalis, bukan vena pulmonalis (Salah).',
    options: [
      {
        key: 'A',
        text: '1 → 2 → 7 darah mengandung oksigen mengalir dari serambi kiri ke bilik kiri kemudian melalui aorta menuju ke seluruh tubuh',
        isCorrect: true,
      },
      {
        key: 'B',
        text: '8 → 3 → 4 darah kaya karbondioksida mengalir dari seluruh tubuh melalui vena cava menuju ke serambi kanan kemudian ke bilik kanan',
        isCorrect: true,
      },
      {
        key: 'C',
        text: '4 → 5 → 6 darah kotor mengalir dari serambi kanan melalui vena pulmonalis menuju ke serambi kiri kemudian ke bilik kiri',
        isCorrect: false,
      },
    ],
  },
  // Q13
  {
    subchapter: 'Kesehatan Organ Tubuh',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    supportingTable: {
      headers: ['No.', 'Gejala', 'Huruf', 'Upaya menjaga kesehatan'],
      rows: [
        [
          '1.',
          'Sesak napas, dada terasa berat, dan batuk berat.',
          'K',
          'Membatasi makanan berlemak, pedas, asam, cokelat, dan kafein',
        ],
        [
          '2.',
          'Naiknya asam lambung ke kerongkongan dan menyebabkan nyeri ulu hati.',
          'L',
          'Mengonsumsi makanan bergizi seimbang dan kaya zat besi',
        ],
        [
          '3.',
          'Sering merasa pusing, mudah lelah, dan wajah tampak pucat.',
          'M',
          'Menghindari pemicu seperti asap rokok, polusi, dan debu.',
        ],
        [
          '4.',
          'Meningkatnya frekuensi buang air kecil, sering merasa haus, dan apabila terluka lama sembuh',
          'N',
          'Mengurangi makanan yang mengandung glukosa.',
        ],
      ],
    },
    promptText: `Dita akan memasangkan gejala gangguan kesehatan dan upaya menjaganya seperti tabel berikut.
Manakah pasangan gejala dan upaya menjaga kesehatan yang tepat?
Tentukan benar atau salah untuk setiap pasangan berikut!`,
    explanation:
      'Gejala 1 (asma) dicegah dengan M (menghindari pemicu asap/debu); Gejala 2 (asam lambung/maag) dicegah dengan K (membatasi pedas/asam/berlemak); Gejala 3 (anemia) dicegah dengan L (makanan kaya zat besi); Gejala 4 (diabetes) dicegah dengan N (mengurangi glukosa). Jadi pasangan tepat adalah 1–M, 3–L, 2–K, dan 4–N.',
    categoryItems: [
      {
        itemText: '1 – N dan 2 – M',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '1 – M dan 3 – L',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '2 – K dan 4 – N',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q14
  {
    subchapter: 'Jenis Otot Manusia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q14_otot.png',
    promptText: `Perhatikan gambar berikut!
Bagian tubuh yang memiliki otot seperti gambar P dan Q secara berurutan adalah ....`,
    explanation:
      'Gambar P menunjukkan otot lurik (rangka) berbentuk silindris lurus tidak bercabang dengan banyak inti di tepi, misalnya pada betis. Gambar Q menunjukkan otot jantung berbentuk silindris bercabang, terdapat pada organ jantung.',
    options: [
      { key: 'A', text: 'usus dan rahang', isCorrect: false },
      { key: 'B', text: 'betis dan jantung', isCorrect: true },
      { key: 'C', text: 'jantung dan paru-paru', isCorrect: false },
      { key: 'D', text: 'lambung dan jantung', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Sistem Gerak (Sendi)',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q15_sendi.png',
    promptText: `Perhatikan gambar berikut!
Bagaimanakah gerakan masing-masing sendi yang ditunjuk?
Pilihlah jawaban yang benar! Jawaban yang benar lebih dari satu.`,
    explanation:
      'X adalah sendi geser pada tulang-tulang kaki (memungkinkan gerakan menggeser, bukan dua arah). Y adalah sendi engsel pada siku yang bergerak satu arah (Benar). Z adalah sendi peluru pada bahu yang bergerak bebas ke berbagai arah (Benar).',
    options: [
      { key: 'A', text: 'Sendi X memiliki gerakan dua arah', isCorrect: false },
      { key: 'B', text: 'Sendi Y memiliki gerakan satu arah', isCorrect: true },
      { key: 'C', text: 'Sendi Z memiliki gerakan berbagai arah', isCorrect: true },
    ],
  },
  // Q16
  {
    subchapter: 'Rantai Makanan & Keseimbangan Ekosistem',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText:
      'Padi, burung elang, tikus, dan ular sawah merupakan makhluk hidup yang ada di sawah. Makhluk hidup tersebut membentuk rantai makanan. Suatu hari, kawanan burung pipit datang ke ekosistem tersebut dalam jumlah yang banyak. Sehingga terjadi kompetisi antara burung pipit dan salah satu hewan.\nHal yang akan terjadi pada ekosistem tersebut adalah ....',
    explanation:
      'Burung pipit bersaing dengan tikus memakan padi sehingga populasi padi dan tikus menurun. Karena makanan ular sawah (tikus) berkurang, populasi ular sawah juga akan ikut menurun.',
    options: [
      { key: 'A', text: 'populasi padi meningkat', isCorrect: false },
      { key: 'B', text: 'populasi tikus meningkat', isCorrect: false },
      { key: 'C', text: 'populasi ular sawah menurun', isCorrect: true },
      { key: 'D', text: 'populasi burung elang meningkat', isCorrect: false },
    ],
  },
  // Q17
  {
    subchapter: 'Simbiosis Antar Makhluk Hidup',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Hutan merupakan tempat hidup dan interaksi berbagai makhluk hidup. Misalnya, ada tumbuhan anggrek yang menempel di pohon inangnya.
Interaksi manakah yang memiliki kesamaan dengan interaksi makhluk hidup pada ilustrasi tersebut?
Pilihlah jawaban yang benar dengan memberi tanda centang pada kotak yang tersedia! Jawaban benar lebih dari satu.`,
    explanation:
      'Anggrek menempel di pohon inang adalah simbiosis komensalisme (satu untung, inang tidak dirugikan). Tumbuhan sirih melekat pada tanaman lain dan tumbuhan vanili menempel pada pohon kelor juga termasuk komensalisme. Bunga raflesia bersifat parasit (merugikan inang).',
    options: [
      { key: 'A', text: 'Bunga raflesia yang menempel pada tanaman inangnya.', isCorrect: false },
      { key: 'B', text: 'Tumbuhan sirih yang melekat di tanaman lain.', isCorrect: true },
      { key: 'C', text: 'Tumbuhan vanili yang menempel pada pohon kelor.', isCorrect: true },
    ],
  },
  // Q18
  {
    subchapter: 'Adaptasi Hewan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q18_adaptasi_hewan.png',
    promptText: `Setiap makhluk hidup memiliki kemampuan adaptasi seperti beberapa hewan berikut.
Kelompok hewan yang memiliki kesamaan adaptasi ditunjukkan nomor ....`,
    explanation:
      'Kelompok I (cumi-cumi, bunglon, gurita) memiliki kemampuan mengubah warna tubuh / berkamuflase untuk mengelabui pemangsa. Kelompok III (sigung, celurut, walang sangit) memiliki kesamaan adaptasi berupa mengeluarkan bau menyengat/tidak sedap untuk melindungi diri.',
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: true },
      { key: 'C', text: 'II dan III', isCorrect: false },
      { key: 'D', text: 'III dan IV', isCorrect: false },
    ],
  },
  // Q19
  {
    subchapter: 'Adaptasi Tumbuhan dan Hewan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q19_pasangan_adaptasi.png',
    promptText: `Edo mengerjakan tugas memasangkan makhluk hidup dengan cara adaptasinya seperti gambar berikut.
Hasil tugas Edo yang tepat ditunjukkan nomor ....`,
    explanation:
      'Pasangan (i) salak dengan "memiliki duri tajam" tepat. Pasangan (ii) ekidna/landak semut dengan "memiliki lidah lengket" tepat. Kantung semar/venus flytrap tidak menggunakan bau feromon (iii salah), dan gajah tidak melindungi diri dengan bau khas (iv salah).',
    options: [
      { key: 'A', text: '(i) dan (ii)', isCorrect: true },
      { key: 'B', text: '(i) dan (iii)', isCorrect: false },
      { key: 'C', text: '(ii) dan (iv)', isCorrect: false },
      { key: 'D', text: '(iii) dan (iv)', isCorrect: false },
    ],
  },
  // Q20
  {
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q20_pentas_seni.png',
    promptText: `Murid kelas VI SD Sembada melaksanakan pentas seni. Panggung pentas seni semakin menarik dengan adanya pemanfaatan benda seperti gambar berikut.
Peristiwa perubahan wujud yang memiliki kesamaan dengan pemanfaatan benda pada gambar adalah ....`,
    explanation:
      'Efek kabut putih di panggung menggunakan es kering (dry ice) yang mengalami proses menyublim (perubahan padat menjadi gas). Peristiwa lain yang sama-sama menyublim adalah kapur barus diletakkan di lemari yang lama-lama mengecil.',
    options: [
      { key: 'A', text: 'pembentukan salju di awan', isCorrect: false },
      { key: 'B', text: 'membuat agar-agar pada berbagai cetakan', isCorrect: false },
      { key: 'C', text: 'menorehkan lilin pada kain', isCorrect: false },
      { key: 'D', text: 'kapur barus diletakkan di lemari lama-lama mengecil', isCorrect: true },
    ],
  },
  // Q21
  {
    subchapter: 'Skema Perubahan Wujud Benda',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q21_wujud_benda.png',
    promptText: `Barka melakukan percobaan dan mengamati perubahan wujud untuk mengerjakan soal sesuai pada bagan berikut.
Tentukan benar atau salah penjelasan tentang percobaan tersebut!
Jawablah dengan memberi tanda centang di kolom benar atau salah di masing-masing penjelasan berikut!`,
    explanation:
      'Panah 3 dari padat ke gas adalah menyublim (Benar). Panah 5 dari padat ke cair adalah mencair yang memerlukan/menyerap kalor (Benar). Panah 1 dari cair ke gas adalah menguap, sedangkan pembuatan gula aren merupakan proses membeku dari cair menjadi padat (Salah).',
    categoryItems: [
      {
        itemText: 'Perubahan wujud pada nomor 3 merupakan proses menyublim.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Proses perubahan wujud pada nomor 5 memerlukan kalor',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Contoh proses pada nomor 1, yaitu proses pembuatan gula aren',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q22
  {
    subchapter: 'Energi Alternatif',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q22_kincir.png',
    promptText: `Edo sedang asyik menonton liputan di televisi seperti terlihat pada gambar.
Energi alternatif yang dimanfaatkan adalah ....`,
    explanation:
      'Pada layar televisi terlihat pembangkit listrik tenaga bayu (kincir angin) di kawasan pesisir pantai. Energi alternatif yang dimanfaatkan adalah energi angin.',
    options: [
      { key: 'A', text: 'air', isCorrect: false },
      { key: 'B', text: 'angin', isCorrect: true },
      { key: 'C', text: 'nuklir', isCorrect: false },
      { key: 'D', text: 'matahari', isCorrect: false },
    ],
  },
  // Q23
  {
    subchapter: 'Perubahan Bentuk Energi',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q23_elektronik.png',
    promptText: `Pak Burhan pergi ke toko elektronik. Ia melihat beberapa alat elektronik seperti pada gambar berikut.
Peralatan manakah yang memiliki kesamaan perubahan bentuk energi ketika alat digunakan? Berilah tanda centang benar atau salah untuk setiap pernyataan berdasar gambar tersebut!`,
    explanation:
      'P (mesin cuci) dan T (blender) mengubah energi listrik menjadi energi gerak (Benar). Q (oven/pemanggang) dan S (setrika) mengubah energi listrik menjadi energi panas (Benar). R (televisi) mengubah energi listrik menjadi cahaya dan bunyi sehingga berbeda dengan Q (Salah).',
    categoryItems: [
      {
        itemText: 'P memiliki kesamaan perubahan energi dengan T',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Q memiliki kesamaan perubahan energi dengan S',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'R memiliki kesamaan perubahan energi dengan Q',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q24
  {
    subchapter: 'Jenis-jenis Gaya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q24_cukur.png',
    promptText: `Sebelum berangkat kerja, ayah mencukur jenggot menggunakan alat seperti pada gambar berikut.
Jenis gaya yang bekerja pada kegiatan tersebut adalah ....`,
    explanation:
      'Pisau cukur manual digerakkan menggunakan tenaga tangan (gaya otot) dan mata pisau bersentuhan langsung dengan jenggot/kulit wajah (gaya gesek).',
    options: [
      { key: 'A', text: 'otot dan gesek', isCorrect: true },
      { key: 'B', text: 'gesek dan listrik', isCorrect: false },
      { key: 'C', text: 'listrik dan magnet', isCorrect: false },
      { key: 'D', text: 'magnet dan otot', isCorrect: false },
    ],
  },
  // Q25
  {
    subchapter: 'Pengaruh Gaya terhadap Benda',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q25_sepeda.png',
    promptText: `Farhan dan Angga bermain sepeda di sekitar komplek rumah. Awalnya Angga berada di belakang Farhan, tetapi Angga mengayuh lebih kuat. Kegiatan mereka tampak seperti gambar berikut.
Pilihlah pasangan yang tepat antara peristiwa dan pengaruh gaya terhadap benda berdasarkan gambar!
Berilah tanda centang pada kotak jawaban! Jawaban benar lebih dari satu.`,
    explanation:
      'Mengayuh lebih kuat hingga mendahului menunjukkan gaya mengubah kecepatan benda (Benar). Sepeda rusak akibat benturan menunjukkan gaya mengubah bentuk benda (Benar). Sepeda menabrak pohon menyebabkan benda bergerak menjadi berhenti, bukan diam menjadi bergerak (Salah).',
    options: [
      {
        key: 'A',
        text: 'Angga mengayuh lebih kuat dan berhasil mendahului Farhan. → mengubah kecepatan benda',
        isCorrect: true,
      },
      {
        key: 'B',
        text: 'Sepeda Angga menabrak pohon. → mengubah benda diam menjadi bergerak',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Rusaknya bagian sepeda Angga. → mengubah bentuk benda',
        isCorrect: true,
      },
    ],
  },
  // Q26
  {
    subchapter: 'Sifat Bunyi pada Alat Musik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_paket4_2026/ipas/q26_angklung.png',
    promptText: `Perhatikan gambar berikut!
Angklung merupakan alat musik tradisional yang berasal dari Jawa Barat. Alat musik tersebut dimainkan dengan cara digoyangkan. Setiap angklung menghasilkan bunyi dengan nada yang berbeda-beda.
Berilah tanda centang pada kolom benar atau salah tentang pernyataan berikut sesuai gambar!`,
    explanation:
      'Semakin pendek dan kecil tabung bambu angklung, frekuensi getarannya semakin tinggi sehingga nada yang dihasilkan makin tinggi. Urutan panjang tabung dari besar ke kecil: 1 (terendah) → 2 → 3 (tertinggi).',
    categoryItems: [
      {
        itemText: 'Angklung 2 menghasilkan bunyi lebih tinggi daripada angklung 1 dan lebih rendah dari angklung 3',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Angklung 3 menghasilkan bunyi paling tinggi dibandingkan angklung 2 dan 1',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Angklung 1 menghasilkan bunyi lebih tinggi daripada angklung 2 dan lebih rendah daripada angklung 3',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q27
  {
    subchapter: 'Sifat-sifat Cahaya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q27_senter.png',
    promptText: `Saat mati listrik di malam hari, diperlukan sumber pencahayaan darurat seperti gambar berikut.
Sifat cahaya yang bekerja saat alat tersebut dinyalakan adalah ....`,
    explanation:
      'Cahaya dari lampu senter dipantulkan oleh reflektor (cermin cekung di dalam kepala senter) agar terarah ke depan dan menembus kaca bening bagian depan senter.',
    options: [
      { key: 'A', text: 'penguraian dan pemantulan oleh kaca', isCorrect: false },
      { key: 'B', text: 'merambat lurus dan penguraian cahaya oleh reflektor', isCorrect: false },
      { key: 'C', text: 'menembus benda bening dan pemantulan oleh udara', isCorrect: false },
      { key: 'D', text: 'pemantulan oleh reflektor dan menembus benda bening', isCorrect: true },
    ],
  },
  // Q28
  {
    subchapter: 'Tata Surya dan Ciri Planet',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q28_planet.png',
    promptText: `Bu Rini meminta muridnya menuliskan ciri-ciri salah satu planet. Hasil pekerjaan tersebut terlihat seperti berikut.
Nama murid yang menuliskan ciri-ciri planet dengan benar adalah ....`,
    explanation:
      'Ibnu benar mengenai Venus (berotasi dari timur ke barat dan kala rotasinya 243 hari lebih lama dari revolusinya 225 hari). Sofi benar mengenai Jupiter (planet terbesar dan kala rotasi paling cepat). Rista salah (revolusi terlama adalah Neptunus, bukan Saturnus) dan Dimas salah (planet terpanas adalah Venus, bukan Mars).',
    options: [
      { key: 'A', text: 'Rista dan Dimas', isCorrect: false },
      { key: 'B', text: 'Dimas dan Ibnu', isCorrect: false },
      { key: 'C', text: 'Rista dan Sofi', isCorrect: false },
      { key: 'D', text: 'Ibnu dan Sofi', isCorrect: true },
    ],
  },
  // Q29
  {
    subchapter: 'Akibat Rotasi dan Revolusi Bumi',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    supportingTable: {
      headers: ['No.', 'Rotasi', 'Revolusi'],
      rows: [
        [
          '1.',
          'Menjadi dasar perhitungan kalender Hijriah',
          'Permukaan bumi secara bergantian menghadap dan membelakangi matahari.',
        ],
        [
          '2.',
          'Matahari terbit di sebelah timur dan tenggelam di sebelah barat.',
          'Menjadi dasar perhitungan kalender Masehi.',
        ],
        [
          '3.',
          'Di Yogyakarta pukul 10.00 WIB, sedangkan di Papua pukul 12.00 WIT.',
          'Adanya perbedaan musim di daerah subtropis dan daerah tropis.',
        ],
      ],
    },
    promptText: `Perhatikan tabel akibat gerakan bumi berikut!
Manakah penjelasan yang benar tentang akibat dari rotasi dan revolusi bumi?
Pilihlah jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Nomor 2 (gerak semu harian matahari akibat rotasi dan kalender Masehi akibat revolusi) benar. Nomor 3 (perbedaan zona waktu akibat rotasi dan perbedaan musim akibat revolusi) benar. Nomor 1 salah karena kalender Hijriah didasarkan pada revolusi bulan dan pergantian siang-malam disebabkan rotasi bumi.',
    options: [
      { key: 'A', text: 'nomor 1', isCorrect: false },
      { key: 'B', text: 'nomor 2', isCorrect: true },
      { key: 'C', text: 'nomor 3', isCorrect: true },
    ],
  },
  // Q30
  {
    subchapter: 'Gerhana Bulan dan Matahari',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_paket4_2026/ipas/q30_gerhana.png',
    promptText: `Gerhana terjadi karena adanya pergerakan bumi, bulan, dan matahari yang saling berhubungan seperti tampak pada gambar berikut.
Pernyataan yang benar sesuai gambar tersebut adalah ....`,
    explanation:
      'Saat bulan berada di belakang bumi dalam bayangan bumi terjadi gerhana bulan: posisi 1 di luar bayangan (tidak gerhana), posisi 2 di penumbra (gerhana bulan penumbra), posisi 3 sebagian masuk umbra (gerhana bulan sebagian), dan posisi 4 di umbra penuh (gerhana bulan total).',
    options: [
      { key: 'A', text: 'Gerhana bulan total terjadi saat bulan berada di posisi nomor 1.', isCorrect: false },
      { key: 'B', text: 'Gerhana matahari total terjadi saat bulan berada di posisi nomor 2.', isCorrect: false },
      { key: 'C', text: 'Gerhana bulan sebagian terjadi saat bulan berada di posisi nomor 3.', isCorrect: true },
      { key: 'D', text: 'Gerhana matahari sebagian terjadi saat bulan berada di posisi nomor 4.', isCorrect: false },
    ],
  },
];

// ============================================================================
// EXPORT DEFINITIONS & IDEMPOTENT SEEDER
// ============================================================================

export const TKA_PAKET4_2026_PACKAGES: TkaSeedPackageDef[] = [
  {
    subject: 'bahasa_indonesia',
    title: 'Paket Latihan TKA SD 2026: Bahasa Indonesia Paket 4 (30 Soal)',
    description:
      'Paket soal Latihan Tes Kemampuan Akademik (TKA) Daerah SD/MI Kabupaten Sleman Tahun Ajaran 2025/2026 Paket 4 (P4) Bahasa Indonesia lengkap dengan bacaan, infografik, puisi, bagan, serta soal PG, MCMA, dan Kategorisasi.',
    instructions:
      'Bacalah setiap teks fabel, surat, infografik, dan puisi dengan saksama sebelum menjawab. Untuk soal MCMA dan Kategorisasi, periksa semua pernyataan dengan teliti.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: BINDO_PAKET4_QUESTIONS,
  },
  {
    subject: 'matematika',
    title: 'Paket Latihan TKA SD 2026: Matematika Paket 4 (30 Soal)',
    description:
      'Paket soal Latihan Tes Kemampuan Akademik (TKA) Daerah SD/MI Kabupaten Sleman Tahun Ajaran 2025/2026 Paket 4 (P4) Matematika lengkap dengan gambar, bangun datar & ruang, piktogram, dan diagram batang asli.',
    instructions:
      'Amati setiap gambar, piktogram, diagram batang, jam, dan denah secara cermat sebelum menghitung.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: MTK_PAKET4_QUESTIONS,
  },
  {
    subject: 'ipas',
    title: 'Paket Latihan TKA SD 2026: IPAS / Literasi Sains Paket 4 (30 Soal)',
    description:
      'Paket soal Latihan Tes Kemampuan Akademik (TKA) Daerah SD/MI Kabupaten Sleman Tahun Ajaran 2025/2026 Paket 4 (P4) Literasi Sains / IPAS meliputi indra, daur hidup, organ tubuh, ekosistem, perubahan wujud, energi, gaya, bunyi, cahaya, dan tata surya.',
    instructions:
      'Perhatikan setiap gambar organ, skema, tabel pengamatan, dan kartu ciri planet dengan teliti. Periksa kembali seluruh pilihan sebelum mengumpulkan jawaban.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: IPAS_PAKET4_QUESTIONS,
  },
];

export function seedTkaPaket4ExamPackages(): void {
  const alreadySeeded = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'tka_paket4_2026_seeded_v1'`)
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
    for (const pkg of TKA_PAKET4_2026_PACKAGES) {
      const existing = findPkg.get(pkg.title) as { id: string } | undefined;
      if (existing) {
        const countRow = countPkgQuestions.get(existing.id) as { cnt: number };
        if (countRow.cnt === pkg.questions.length) {
          continue;
        }
        clearPackageLinks.run(existing.id);
      }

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

      pkg.questions.forEach((q, qIdx) => {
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

        if (q.options) {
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

        if (q.categoryItems) {
          q.categoryItems.forEach((cat, catIdx) => {
            insertCategory.run(
              newUuid(),
              qId,
              cat.itemText,
              cat.imageUrl ?? null,
              cat.correctCategory,
              JSON.stringify(cat.availableCategories),
              catIdx + 1
            );
          });
        }

        insertPackageQuestion.run(newUuid(), packageId, qId, qIdx + 1);
      });
    }

    db.prepare(`INSERT OR IGNORE INTO app_settings (key, value) VALUES ('tka_paket4_2026_seeded_v1', 'true')`).run();
  });

  tx();
}
