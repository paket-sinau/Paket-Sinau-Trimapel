import type { SubjectKey } from '../types/domain';
import { db, newUuid } from './db';

export interface TkaSeedOptionDef {
  key: string;
  text: string;
  imageUrl?: string | null;
  isCorrect: boolean;
}

export interface TkaSeedCategoryItemDef {
  itemText: string;
  imageUrl?: string | null;
  correctCategory: string;
  availableCategories: string[];
}

export interface TkaSeedQuestionDef {
  subchapter: string;
  questionType: 'pg' | 'mcma' | 'kategorisasi';
  difficulty: 'mudah' | 'sedang' | 'sulit';
  scoringRule: 'exact' | 'partial';
  readingPassage?: string;
  promptText: string;
  imageUrl?: string | null;
  supportingTable?: { headers: string[]; rows: string[][] };
  explanation: string;
  options?: TkaSeedOptionDef[];
  categoryItems?: TkaSeedCategoryItemDef[];
}

export interface TkaSeedPackageDef {
  subject: SubjectKey;
  title: string;
  description: string;
  instructions: string;
  category: string;
  durationMinutes: number;
  questions: TkaSeedQuestionDef[];
}

// ============================================================================
// PAKET 1: TKA SD 2026 BAHASA INDONESIA (29 SOAL RESMI)
// ============================================================================

const PASSAGE_MANGROVE = `Indahnya Hutan-Hutan Mangrove di Indonesia

Hutan Mangrove di Kulon Progo, Yogyakarta adalah tempat yang menyuguhkan keindahan alam menyejukkan hati. Hutan ini terletak di dekat Pantai Congot, kawasan ini terbagi menjadi beberapa zona menarik seperti Pasir Mendit, Jembatan Api-Api, dan Pantai Kadilangu. Luasnya mencapai sekitar tiga kilometer persegi, dipenuhi pohon-pohon bakau dengan akar unik yang menjulur di atas air.

Begitu melangkah ke dalam area, pengunjung akan disambut oleh jembatan kayu dan suasana rindang yang membuat hati tenang. Banyak spot foto menarik seperti ayunan, gazebo, dan menara pandang. Tak heran jika tempat ini disebut sebagai "permata tersembunyi" di Kulon Progo.

Selain indah, hutan ini juga menjadi rumah bagi beragam satwa seperti burung kuntul, kepiting, udang, dan biawak kecil. Ada jalur kayu yang bisa dilewati sambil menikmati semilir angin pantai. Jika ingin lebih dekat dengan alam, pengunjung juga bisa naik perahu menyusuri rimbunnya hutan.

Hutan Mangrove Kulon Progo bukan hanya indah dipandang mata, tapi juga punya peran penting bagi lingkungan. Tempat ini ibarat "paru-paru kecil" pesisir yang menjaga alam tetap seimbang sekaligus menjadi lokasi belajar mencintai alam sejak dini.`;

const PASSAGE_BAKWAN = `Bakwan merupakan makanan unik yang banyak disukai. Bakwan muncul karena pengaruh dari berbagai budaya, seperti Cina, Jepang, bahkan Eropa (Portugis).

Awalnya, bakwan terbuat dari daging dan tepung yang digoreng. Di Jepang, sayur yang digoreng tepung disebut "tempura". Makanan tersebut bisa jadi ikut memengaruhi berkembangnya bakwan di Indonesia.

Kini, bakwan berisi aneka sayuran, seperti taoge, kol, dan wortel, yang dicampur dengan adonan tepung berbumbu rempah. Bisa juga ditambahkan isian udang, sosis, atau bakso.

Nama bakwan berbeda di tiap daerah. Jakarta, Yogyakarta, Manado, dan Lampung menyebutnya bakwan. Di banyak kota di Jawa Timur disebut ote-ote atau weci. Di Bandung disebut bala-bala. Sementara, di Semarang dan Pekalongan disebut badak.`;

const PASSAGE_SI_BIRU = `Salma, Alvin, dan Siva sedang menikmati waktu istirahat.
Salma : (memeluk botol minumnya) “Minum dulu, ah! Botolku ini hadiah dari Ibu waktu ulang tahun. Aku beri nama dia Si Biru.”
Alvin : “Hah? Botol aja dikasih nama? Aneh banget, Sal!”
Siva : “Ih, botol minum Salma lucu banget. Kamu tiap hari bawa Si Biru, ya?”
Salma : “Iya, dong. Si Biru sudah menemani aku setahun ini. Aku jadi nggak pernah beli minuman kemasan lagi!”
Alvin : “Ah, ribet. Aku sih, tinggal beli aja. Kalau sudah habis tinggal buang.” (mengejek Salma)
Salma : “Vin, tahu, nggak? Plastik yang kamu buang itu bisa jadi sampah lingkungan bertahun-tahun. Bisa mencemari tanah dan air juga, lho.”
Siva : “Benar, Vin. Aku juga sekarang bawa botol. Nih, gambar dinosaurus!”
Salma : “Kita nggak bisa terus tutup mata soal sampah plastik. Kita harus peduli. Mulai dari hal kecil, seperti bawa botol sendiri.”
Alvin : “Hmm, kalau aku punya botol keren, mungkin aku jadi ingin bawa botol.”
Salma : “Benar sekali. Kita bantu cari botol yang cocok buat kamu, deh.”
Alvin : “Oke, setuju! Aku mau botol warna oranye, biar beda dari yang lain!”
Siva : “Siap, nanti kita cari bersama, ya!”`;

const PASSAGE_METEOR = `Buku harianku,

Ayah akan mengajakku melihat hujan meteor. Meteor adalah batu atau debu antar-planet. Ketika meteor jatuh ke bumi, meteor terbakar karena gesekan lapisan udara bumi. Itu sebabnya, meteor terlihat seperti bintang jatuh atau bintang berpindah.

Aku berdoa supaya hari itu tidak hujan. Meteor tampak lebih jelas jika langit cerah. Jika aku beruntung, aku dapat melihat belasan meteor per jam.

Awalnya aku khawatir kalau bintang jatuh dapat menimpaku. Untunglah, ayah sudah menenangkanku. Hujan meteor tidak berbahaya, kok. Jangan takut, meteor ini akan habis terbakar di langit.

Duh, rasanya tidak sabar. Aku senang sekali menghabiskan waktu dengan ayah!`;

const PASSAGE_GIGA = `Giga si Segitiga mempunyai banyak ide. Dia senang menirukan bentuk. Dia sering mengajak teman-temannya bermain bersama.
Banyak bentuk yang bisa ditiru. Bentuk dan sudut yang sama membuat mereka selalu serasi. Contohnya pohon cemara, gunung, atap rumah, bendera, dan kipas angin.
Giga juga suka bermain dengan Pasukan Kotak. Banyak bentuk yang bisa ditirukan, seperti roket, ikan, dan menara.
Saat bermain dengan Heksagonal, dia menirukan bentuk bunga.
Bentuk mereka memang berbeda. Namun, mereka memiliki sudut-sudut yang pas.
Giga sedih Lingkaran tak mau bermain dengannya. Lingkaran takut pada sudut-sudut tajam milik Giga. Padahal, Giga bisa berhati-hati. Giga juga sudah membayangkan bentuk-bentuk yang bisa dibuat.`;

const PASSAGE_CAPGOMEH = `Adit dan Danu senang sekali hari ini karena Ibu dan Ayah akan mengajak mereka pergi melihat perayaan Cap Go Meh di Pulau Kemaro. Masyarakat Tionghoa di Kota Palembang merayakan Cap Go Meh, dan orangtuanya ingin mengenalkan perayaan tersebut kepada mereka.

Ini adalah kedua kalinya Adit dan Danu pergi ke Pulau Kemaro. Waktu itu, mereka naik kapal dari bawah jembatan Musi. Kali ini, mereka akan menyeberangi sungai Musi dengan berjalan kaki di atas jembatan ponton, yang dipasang khusus saat perayaan Imlek setiap tahunnya. Mereka berangkat setelah makan malam.

Malam itu, banyak orang berjalan kaki melewati jembatan ponton ke Pulau Kemaro. Semua orang memakai baju merah, termasuk keluarga Adit dan Danu. Di Pulau Kemaro, mereka menyaksikan pertunjukkan barongsai dan penerbangan lampion. Acaranya sangat meriah. Adit dan Danu senang bisa mengenal kebudayaan Tionghoa melalui perayaan Cap Go Meh.

Namun, ketika mereka tiba di Pulau Kemaro, mereka kecewa karena hujan deras turun. Pertunjukkan barongsai dan penerbangan lampion harus dibatalkan. Adit dan Danu merasa sedih karena tidak bisa melihat semua acara yang telah mereka nantikan. Meskipun begitu, mereka tetap berusaha menikmati perayaan Cap Go Meh dengan berkeliling pulau dan mencoba makanan khas Imlek. Mereka belajar bahwa tidak semua hal bisa berjalan sesuai rencana, dan yang terpenting adalah tetap bersyukur dan menjalani dengan baik apa yang ada.`;

const PASSAGE_KOTA = `Perubahan iklim, bencana alam, dan kesehatan manusia adalah masalah serius.
Untuk mengatasinya, pemerintah berupaya membangun kota berkelanjutan.
Kita perlu tahu ciri-ciri kota yang nyaman dan sehat.
Kota berkelanjutan memiliki transportasi publik ramah lingkungan dan murah.
Bus dan kereta tidak mencemari udara serta terjangkau.
Kendaraan pribadi juga harus ramah lingkungan, seperti mobil listrik.
Kota ini menyediakan jalur khusus untuk pejalan kaki dan pesepeda.
Listrik di kota berkelanjutan berasal dari tenaga surya.
Gedung-gedung dirancang hemat energi dan ramah lingkungan.
Penggunaan air pun dilakukan secara bijak dan efisien.
Fasilitas publik mudah diakses oleh semua orang.
Taman, perpustakaan, dan rumah sakit tersedia di berbagai lokasi.
Kota juga memiliki ruang terbuka hijau yang nyaman dan asri.
Kota berkelanjutan memperhatikan produksi makanan ramah lingkungan.
Pengelolaan sampah dilakukan dengan baik, termasuk daur ulang sampah.
Dengan semua ciri-ciri ini, kota menjadi sehat, nyaman, dan ramah lingkungan.
Mari jaga kota kita agar tetap berkelanjutan!`;

const PASSAGE_RUWATAN = `“Pokoknya Rara mau hp sebelum ruwatan!” Rengek Rara.
“Maaf, Nak! Ibu belum bisa membelikannya!” Terang Ibu.
“Jadi Rara tidak bisa ikut tradisi ruwatan?” tanyanya kesal.
Ibu sedih mendengar pertanyaan Rara.
Ayah yang tidak sengaja lewat, ikut mendengar.
“Rara! Kamu minta hp?” Tanya Ayah
“Iya!” Jawabnya
“Kata ketua adat, Rara boleh minta satu permintaan ke ayah ibu.” Terang Rara.
“Trus, permintaan Rara itu harus dipenuhi, baru Rara bisa ikut ruwatan, Yah!” Lanjut Rara.
Ayah mengangguk, dan perlahan menjelaskan keadaan mereka.
Ibunya seorang pedagang kecil dan ayah hanya penjaga vila.
Jadi cukup berat untuk membelikan hp.
Rara sadar, dirinya tidak kaya dan meminta maaf ke Ayah dan Ibu.
Akhirnya Rara hanya meminta dibelikan buku cerita di pasar.
Tibalah hari Ruwatan, saat rambut Rara akan dipotong.
Rara sudah bersiap dengan baju adat.
“Wuah, bagus bajunya!” Kata Rara takjup.
“Ayo, Nak! Kamu harus segera bergabung dengan teman lainnya!” Perintah Ibu.
“Mau kemana, Bu?” Tanya Rara
Ibu menjelaskan kalau Rara akan dibawa ke tempat ritual ruwatan.
Di sana Ketua adat akan memotong rambut gimbal Rara.
“Setelah rambut Rara dipotong, Rara ngapain, Bu?”
“Penyerahan permintaan dan larung rambut!” Jawab Ibu dan Rara menjadi bingung.
“Ibu dan ayah akan memberikan barang yang kamu minta kemarin.” Jawab Ibu
“Asik! Terima kasih, Bu!” ucap Rara.
“Tapi kamu harus tetap ikut acara larung rambut, ya, di sungai dekat desa!”
“Baik, Ibu!” Sambil memberikan jempol.

Daftar istilah:
HP = Handphone/ponsel/telepon genggam
Tradisi Ruwatan adalah tradisi mencukur rambut anak gimbal untuk melepaskan seseorang dari keburukan.`;

const PASSAGE_ARUL = `Nilai Arul selalu bagus sejak dulu. Padahal, dia tidak pernah belajar. Tapi, nilai Arul mulai menurun.
Dewi : “Arul, belajar bareng, yuk! Bareng Reno dan Erni.”
Arul : “Enggak mau, ah! Aku malas.”
Dewi : “Ya, sudah. Aku belajar bareng dulu, ya.”
Arul : “Belajar saja sana. Paling nilainya lebih bagus aku.”
Arul : “Mending aku main bola.”
Arul kembali bermain. Dia mengambil sepatunya. Dia berlari ke lapangan sambil membawa bola. Dia menendang bola ke gawang yang kosong.

Keesokan hari setelah ujian, Arul kaget saat melihat nilainya.
Arul : “Kok nilaiku jelek banget?”
Reno : “Emang apa yang kamu pelajari, Rul?”
Arul : “Buat apa aku belajar? Nilaiku loh selalu bagus.”
Erni : “Ya, enggak bisa begitu, Arul. Pelajaran kita kan semakin susah.”
Dewi : “Iya, kita sudah harus rajin belajar.”
Arul : “Dulu aku tidak belajar. Nilaiku juga selalu bagus, 'kan?”
Reno : “Iya. Itu 'kan dulu. Lihat nilaimu sekarang. Semakin lama semakin jelek, 'kan?”
Arul hanya bisa memandangi nilainya.
Dewi : “Kamu harus belajar kalau mau nilai bagus.”
Erni : “Iya. Berakit-rakit ke hulu, berenang-renang kemudian. Bersakit-sakit dahulu, bersenang-senang kemudian.”
Dewi : “Betul. Harus berusaha kalau mau berhasil.”
Arul : “Apa itu?”
Reno : “Peribahasa, Rul. Ayo belajar bareng biar sama-sama tahu.”
Arul pun mengangguk.`;

const PASSAGE_YUNUS = `Sudah bertahun-tahun Yunus bekerja sebagai nelayan. Setiap hari ia mengarungi laut dan melempar jala. Asal tidak badai, Yunus pasti melaut.
Hal ini sangat berbeda dengan Kamal. Padahal keduanya sama-sama mencari hidup di laut. Tapi, Kamal sering bermalas-malasan.
Suatu hari, Kamal datang ke rumah Yunus.
”Yunus, bolehkah aku minta ikan?” kata Kamal.
”Lho, kamu tidak dapat ikan?” tanya Yunus. ”Padahal lagi musim ikan, lho.”
”Ah, itu. Aku kemarin tidak melaut. Aku sibuk memperbaiki perahuku yang rusak.”
Merasa kasihan, Yunus memberikan beberapa ikan. Yunus juga mengingatkan Kamal untuk segera melaut.
Beberapa hari berlalu, Kamal masih belum melaut. Alasan Kamal seluas lautan. Tidak ada habisnya. Mulai dari ombak, perahu, sampai anak.
Semuanya dijadikan alasan oleh Kamal. Yunus sampai kesal.
Saat Kamal datang untuk meminta ikan lagi.
”Kamal, ayo melaut. Ikut aku kalau perahumu masih rusak,” tegas Yunus.
”Waduh, belum bisa,” tolak Kamal.
”Ikut saja. Aku kesal melihatmu bermalas-malasan setiap hari,” kata Yunus.
”Orang kampung juga malas denganmu,” kata Yunus. ”Setiap hari hanya tiduran, lalu meminta ikan pada tetangga.”
Kamal hanya terdiam. Kamal memang sudah semakin susah meminta ikan. Dengan berat, Kamal melawan rasa malasnya. Ia ikut Yunus melaut. Setiap hari, Kamal ikut dengan Yunus.
Sekarang Kamal sudah melaut setiap hari. Kamal bahkan melaut dengan perahunya sendiri.`;

const PASSAGE_LIANNE = `Halo! Namaku Lianne. Aku suka sekali menggambar. Ini teman-temanku. Ada Albert, Giffari, dan Amber. Kami sedang bermain bersama.
Suatu hari, Albert memenangi lomba matematika. Sebagai temannya, aku sangat bangga kepadanya! Namun, saat aku pulang, Mama berkata, “Coba saja kamu pintar seperti Albert! Dia pintar matematika! Dia pasti rajin belajar!”
Aku tidak boleh mengecewakan Mama. Aku harus bisa seperti Albert. Namun, hasil belajarku semalam suntuk tetap saja tidak berhasil.
Saat aku jalan bersama Mama, aku bertemu Giffari. Dia sedang bermain basket. Keren sekali. “Coba saja kamu pandai bermain basket seperti Giffari!” seru Mama.
Aku berlatih basket. Susah sekali ternyata. Aku tidak bisa.
Saat pulang, aku melihat Amber sedang bernyanyi. Wah, merdu sekali! “Coba saja kamu pandai bernyanyi seperti Amber! Lihat! Bagus sekali, bukan?” seru Mama.
Aku mencoba menyanyi, “Bukan begitu!!! Nada kamu salah!!!” teriak Amber.
Uuuh! Aku kesal sekali. Lebih baik aku menggambar saja. Sebaiknya, aku melatih kemampuanku menggambarku di luar. Bertemu dengan orang-orang. Berkeliling tempat berbeda. Mencari ide menarik. Menyenangkan sekali!
Wah, ada lomba menggambar! Aku pun mengirimkan gambarku. Beberapa hari kemudian, tiba-tiba Mama memberitahuku. Katanya, aku menang lomba menggambar! Mama bangga sekali denganku. Mama sadar bahwa setiap anak memiliki kelebihan masing-masing. Aku senang akhirnya Mama menerima bakatku apa adanya.`;

const BINDO_2026_QUESTIONS: TkaSeedQuestionDef[] = [
  // Indikator (1) - Q1
  {
    subchapter: 'Bagan Informasi Teks',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_MANGROVE,
    promptText: 'Bagan manakah yang sesuai untuk menggambarkan hutan mangrove pada teks?',
    explanation:
      'Bagan B tepat karena memuat letak Dekat Pantai Congot, pembagian zona Jembatan Api-Api, serta satwa Udang sesuai isi teks.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_2026/bindo/q1_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_2026/bindo/q1_optB.png', isCorrect: true },
      { key: 'C', text: '', imageUrl: '/assets/tka_2026/bindo/q1_optC.png', isCorrect: false },
      { key: 'D', text: '', imageUrl: '/assets/tka_2026/bindo/q1_optD.png', isCorrect: false },
    ],
  },
  // Indikator (2) - Q2
  {
    subchapter: 'Makna Istilah & Ungkapan',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MANGROVE,
    promptText: 'Apa maksud istilah “permata tersembunyi” dalam teks?',
    explanation:
      'Istilah "permata tersembunyi" menggambarkan tempat yang indah dan memiliki banyak spot menarik, tetapi masih jarang diketahui orang.',
    options: [
      { key: 'A', text: 'Letak yang tidak mudah dijangkau, tetapi ramai dikunjungi.', isCorrect: false },
      { key: 'B', text: 'Tempat yang indah, tetapi belum dikenal banyak orang.', isCorrect: true },
      { key: 'C', text: 'Lokasi yang jarang diketahui, tetapi memiliki banyak spot menarik.', isCorrect: true },
    ],
  },
  // Indikator (3) - Q3
  {
    subchapter: 'Evaluasi Kesesuaian Judul',
    questionType: 'kategorisasi',
    difficulty: 'sulit',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MANGROVE,
    promptText: `Amara : “Menurutku, judul Indahnya Hutan-Hutan Mangrove di Indonesia kurang tepat. Teksnya hanya fokus membahas hutan mangrove di Kulon Progo, bukan seluruh Indonesia.”
Bima : “Setuju. Kalau mau pakai judul itu, isi teks seharusnya membahas beberapa hutan mangrove di daerah lain juga. Bukan satu tempat saja.”
Jena : “Tapi, judul itu menurutku masih cocok, kok. Soalnya, Hutan Kulon Progo juga bagian dari hutan-hutan mangrove di Indonesia. Jadi, tetap mewakili.”

Pendapat siapa yang tepat dalam menggambarkan kesesuaian judul dengan isi teks tersebut?`,
    explanation:
      'Teks hanya membahas satu kawasan, yaitu Hutan Mangrove Kulon Progo, sehingga kritik Amara dan Bima bahwa judul terlalu luas adalah tepat.',
    categoryItems: [
      {
        itemText: 'Amara karena isi teks hanya fokus membahas Hutan Mangrove Kulon Progo.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Bima karena judul lebih cocok jika membahas beberapa hutan mangrove lain juga.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Jena karena Hutan Kulon Progo dapat mewakili seluruh hutan mangrove di Indonesia.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Indikator (4) - Q4
  {
    subchapter: 'Informasi Tersurat & Tersirat',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_BAKWAN,
    imageUrl: '/assets/tka_2026/bindo/q4_bakwan.png',
    promptText: 'Mengapa bakwan dikatakan sebagai makanan yang unik?',
    explanation:
      'Dalam teks dijelaskan bahwa bakwan unik karena muncul dari pengaruh budaya negara lain dan memiliki sebutan berbeda di tiap daerah.',
    options: [
      { key: 'A', text: 'Memiliki isi yang sama dengan makanan Jepang.', isCorrect: false },
      { key: 'B', text: 'Perkembangannya dipengaruhi budaya negara lain.', isCorrect: true },
      { key: 'C', text: 'Ditemukan di berbagai daerah dengan sebutan berbeda.', isCorrect: true },
    ],
  },
  // Indikator (5) - Q5
  {
    subchapter: 'Perbandingan Informasi Teks',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_BAKWAN,
    imageUrl: '/assets/tka_2026/bindo/q4_bakwan.png',
    promptText: 'Apa perbedaan bakwan sebelum dan sesudah terpengaruh budaya Jepang?',
    explanation:
      'Awalnya bakwan hanya terbuat dari daging dan tepung, sedangkan kini berisi aneka sayuran serta dapat ditambahkan udang, sosis, atau bakso.',
    categoryItems: [
      {
        itemText: 'Berisi aneka sayuran.',
        correctCategory: 'Sesudah',
        availableCategories: ['Sebelum', 'Sesudah'],
      },
      {
        itemText: 'Isi hanya daging.',
        correctCategory: 'Sebelum',
        availableCategories: ['Sebelum', 'Sesudah'],
      },
      {
        itemText: 'Isinya ditambahkan udang',
        correctCategory: 'Sesudah',
        availableCategories: ['Sebelum', 'Sesudah'],
      },
    ],
  },
  // Indikator (6) - Q6
  {
    subchapter: 'Nilai Moral Cerita',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SI_BIRU,
    promptText: 'Nilai moral apa saja yang diperoleh dari cerita tersebut?',
    explanation:
      'Dialog Salma, Siva, dan Alvin menekankan pentingnya kepedulian terhadap lingkungan dimulai dari hal kecil seperti membawa botol minum sendiri.',
    options: [
      { key: 'A', text: 'Bebas memilih gaya hidup.', isCorrect: false },
      { key: 'B', text: 'Peduli lingkungan itu penting.', isCorrect: true },
      { key: 'C', text: 'Hal kecil bisa jadi langkah baik.', isCorrect: true },
    ],
  },
  // Indikator (7) - Q7
  {
    subchapter: 'Makna Ungkapan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SI_BIRU,
    promptText: 'Makna ungkapan tutup mata berdasarkan dialog yang diucapkan Salma dalam wacana tersebut adalah ....',
    explanation:
      'Ungkapan "tutup mata" pada kalimat Salma berarti tidak peduli atau mengabaikan masalah sampah plastik di sekitar.',
    options: [
      { key: 'A', text: 'mengabaikan masalah sampah di sekitar', isCorrect: true },
      { key: 'B', text: 'melupakan berbagai isu lingkungan', isCorrect: false },
      { key: 'C', text: 'menumpuk plastik-plastik sisa pakai', isCorrect: false },
      { key: 'D', text: 'meningkatkan kasus pencemaran tanah', isCorrect: false },
    ],
  },
  // Indikator (8) - Q8
  {
    subchapter: 'Penerapan Nilai Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SI_BIRU,
    promptText: `Rania telah membaca cerita Si Biru Kesayangan. Ia tersadar untuk memulai aksi peduli lingkungan seperti Alvin.
Apa yang sebaiknya Rania lakukan untuk memulai aksinya berdasarkan cerita tersebut?`,
    explanation:
      'Aksi peduli lingkungan sesuai cerita adalah menggunakan botol minum isi ulang setiap hari dan mengajak teman mengurangi minuman kemasan.',
    categoryItems: [
      {
        itemText: 'Menggunakan botol minum isi ulang setiap hari.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Membeli botol minum isi ulang untuk teman-temannya.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Mengajak teman-teman membatasi pembelian minuman kemasan.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Indikator (9) - Q9
  {
    subchapter: 'Informasi Tersurat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_METEOR,
    imageUrl: '/assets/tka_2026/bindo/q9_meteor.png',
    promptText: 'Mengapa hujan meteor tidak berbahaya?',
    explanation:
      'Dalam paragraf keempat dijelaskan bahwa hujan meteor tidak berbahaya karena meteor akan habis terbakar di langit.',
    options: [
      { key: 'A', text: 'Meteor dapat berpindah.', isCorrect: false },
      { key: 'B', text: 'Hanya muncul saat langit cerah.', isCorrect: false },
      { key: 'C', text: 'Hanya muncul saat hujan.', isCorrect: false },
      { key: 'D', text: 'Akan habis terbakar di langit.', isCorrect: true },
    ],
  },
  // Indikator (10) - Q10
  {
    subchapter: 'Pemahaman Isi Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_METEOR,
    imageUrl: '/assets/tka_2026/bindo/q9_meteor.png',
    promptText: 'Berdasarkan cerita di atas, hal apa saja yang dapat membuat tokoh "Aku" senang?',
    explanation:
      'Tokoh Aku berdoa agar langit cerah supaya meteor terlihat jelas dan merasa sangat senang menghabiskan waktu menonton hujan meteor bersama ayahnya.',
    options: [
      { key: 'A', text: 'Menonton hujan meteor dengan ayahnya.', isCorrect: true },
      { key: 'B', text: 'Menulis buku harian sambil melihat meteor.', isCorrect: false },
      { key: 'C', text: 'Langit cerah ketika menonton hujan meteor.', isCorrect: true },
    ],
  },
  // Indikator (11) - Q11
  {
    subchapter: 'Informasi Tersurat Teks Fiksi',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_GIGA,
    imageUrl: '/assets/tka_2026/bindo/q11_giga_all.png',
    promptText: 'Bentuk apa yang bisa ditiru Giga saat bermain dengan Heksagonal?',
    explanation:
      'Pada kalimat keempat tertulis jelas: "Saat bermain dengan Heksagonal, dia menirukan bentuk bunga."',
    options: [
      { key: 'A', text: 'Bunga.', isCorrect: true },
      { key: 'B', text: 'Pohon cemara.', isCorrect: false },
      { key: 'C', text: 'Gunung.', isCorrect: false },
      { key: 'D', text: 'Atap rumah.', isCorrect: false },
    ],
  },
  // Indikator (12) - Q12
  {
    subchapter: 'Detail Teks Fiksi',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_GIGA,
    imageUrl: '/assets/tka_2026/bindo/q11_giga_all.png',
    promptText: 'Apa yang dibuat Giga saat bermain bersama pasukan kotak?',
    explanation:
      'Bersama Pasukan Kotak, Giga menirukan bentuk roket, ikan, dan menara (sedangkan bendera dibuat saat bersama sesama segitiga).',
    options: [
      { key: 'A', text: 'Roket.', isCorrect: true },
      { key: 'B', text: 'Menara.', isCorrect: true },
      { key: 'C', text: 'Bendera.', isCorrect: false },
    ],
  },
  // Indikator (13) - Q13
  {
    subchapter: 'Detail Peristiwa Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_CAPGOMEH,
    imageUrl: '/assets/tka_2026/bindo/q13_capgomeh.png',
    promptText: 'Bagaimana cara Keluarga Adit dan Danu pergi ke Pulau Kemaro saat pertama kalinya?',
    explanation:
      'Pada paragraf kedua dijelaskan bahwa pada kunjungan pertama kali mereka naik kapal dari bawah jembatan Musi.',
    options: [
      { key: 'A', text: 'Menyeberangi jembatan ponton dengan mobil.', isCorrect: false },
      { key: 'B', text: 'Melewati jembatan ponton dengan berjalan kaki.', isCorrect: false },
      { key: 'C', text: 'Menggunakan kapal dari bawah jembatan Musi.', isCorrect: true },
      { key: 'D', text: 'Melewati jembatan Musi dengan berjalan kaki.', isCorrect: false },
    ],
  },
  // Indikator (14) - Q14
  {
    subchapter: 'Sebab Akibat dalam Cerita',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_CAPGOMEH,
    imageUrl: '/assets/tka_2026/bindo/q13_capgomeh.png',
    promptText: 'Apa peristiwa yang membuat Danu dan Adit berpikir bahwa bersyukur adalah hal yang penting di dalam hidup mereka?',
    explanation:
      'Meski pertunjukan barongsai dan penerbangan lampion dibatalkan karena hujan deras, mereka tetap menikmati perayaan dengan berkeliling pulau dan mencicipi makanan khas Imlek.',
    options: [
      { key: 'A', text: 'Pertunjukan barongsai ditiadakan sehingga mereka memilih berkeliling pulau.', isCorrect: true },
      { key: 'B', text: 'Keluarga Danu berjalan kaki melewati jembatan Ponton meskipun hujan turun.', isCorrect: false },
      { key: 'C', text: 'Penerbangan lampion dihilangkan, mereka memilih makan makanan khas imlek.', isCorrect: true },
    ],
  },
  // Indikator (15) - Q15
  {
    subchapter: 'Refleksi Sikap Tokoh',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_CAPGOMEH,
    imageUrl: '/assets/tka_2026/bindo/q13_capgomeh.png',
    promptText: 'Berdasarkan cerita, apa yang akan kamu lakukan jika rencana berlibur ke pantai batal akibat hujan?',
    explanation:
      'Cerita mengajarkan untuk tetap bersyukur, berlapang dada, dan menikmati alternatif kegiatan yang ada meski rencana tidak berjalan mulus.',
    options: [
      {
        key: 'A',
        text: 'Berlapang dada dan memilih untuk menyusun rencana menyenangkan lain di rumah.',
        isCorrect: true,
      },
      {
        key: 'B',
        text: 'Merasa sedih sehingga memilih untuk melihat hujan dari jendela berharap hujan segera reda.',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Bersikap biasa-biasa saja dan memilih untuk berdiam diri di rumah tanpa aktivitas apapun.',
        isCorrect: false,
      },
      {
        key: 'D',
        text: 'Memilih untuk melanjutkan tidur sembari berharap hujan bisa reda ketika sudah bangun nantinya.',
        isCorrect: false,
      },
    ],
  },
  // Indikator (16) - Q16
  {
    subchapter: 'Fokus Utama Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KOTA,
    imageUrl: '/assets/tka_2026/bindo/q16_kota.png',
    promptText: 'Apa yang menjadi fokus utama dalam teks tersebut?',
    explanation:
      'Teks membahas upaya membangun kota berkelanjutan beserta ciri-cirinya untuk mengatasi masalah lingkungan dan menciptakan kota sehat di masa depan.',
    options: [
      { key: 'A', text: 'Manfaat menggunakan kendaraan tenaga listrik.', isCorrect: false },
      { key: 'B', text: 'Pentingnya kota berkelanjutan untuk masa depan.', isCorrect: true },
      { key: 'C', text: 'Fasilitas publik yang tersedia di kota berkelanjutan.', isCorrect: false },
      { key: 'D', text: 'Cara pengolahan sampah di kota berkelanjutan.', isCorrect: false },
    ],
  },
  // Indikator (17) - Q17
  {
    subchapter: 'Hubungan Sebab Akibat',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_KOTA,
    imageUrl: '/assets/tka_2026/bindo/q16_kota.png',
    promptText: 'Hasil apa yang diharapkan dari sistem pengolahan sampah yang baik?',
    explanation:
      'Pengelolaan sampah dan daur ulang yang baik menjadikan lingkungan kota tetap bersih, sehat, dan nyaman.',
    options: [
      { key: 'A', text: 'Kota menjadi bersih.', isCorrect: true },
      { key: 'B', text: 'Air menjadi melimpah.', isCorrect: false },
      { key: 'C', text: 'Udara menjadi sejuk.', isCorrect: false },
      { key: 'D', text: 'Waktu menjadi efisien.', isCorrect: false },
    ],
  },
  // Indikator (18) - Q18
  {
    subchapter: 'Kesesuaian Ilustrasi dan Teks',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_KOTA,
    imageUrl: '/assets/tka_2026/bindo/q16_kota.png',
    promptText: 'Berdasarkan isi teks, mengapa ciri-ciri kota berkelanjutan belum nampak dalam gambar?',
    explanation:
      'Pada gambar tampak jalan raya dipenuhi mobil biasa dan gedung bertingkat tanpa ruang terbuka hijau ataupun kendaraan ramah lingkungan bertenaga listrik.',
    options: [
      { key: 'A', text: 'Tidak ada gambar ruang terbuka hijau seperti taman dan lapangan.', isCorrect: true },
      { key: 'B', text: 'Tidak ada gambar alat transportasi ramah lingkungan bertenaga listrik.', isCorrect: true },
      { key: 'C', text: 'Tidak ada gambar manusia yang sedang melakukan aktivitas di jalan.', isCorrect: false },
    ],
  },
  // Indikator (19) - Q19
  {
    subchapter: 'Tokoh dalam Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RUWATAN,
    imageUrl: '/assets/tka_2026/bindo/q19_ruwatan.png',
    promptText: 'Siapa yang memotong rambut Rara saat ruwatan?',
    explanation:
      'Pada teks disebutkan: "Di sana Ketua adat akan memotong rambut gimbal Rara."',
    options: [
      { key: 'A', text: 'Ketua adat', isCorrect: true },
      { key: 'B', text: 'Ibu Rara', isCorrect: false },
      { key: 'C', text: 'Ayah Rara', isCorrect: false },
      { key: 'D', text: 'Tukang cukur', isCorrect: false },
    ],
  },
  // Indikator (20) - Q20
  {
    subchapter: 'Perasaan & Watak Tokoh',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RUWATAN,
    imageUrl: '/assets/tka_2026/bindo/q19_ruwatan.png',
    promptText: 'Bagaimana perasaan Rara setelah mendengar penjelasan Ayah?',
    explanation:
      'Setelah Ayah menjelaskan keadaan ekonomi mereka dengan lembut, Rara sadar, meminta maaf, dan ikhlas mengganti permintaannya menjadi buku cerita.',
    options: [
      { key: 'A', text: 'Lega.', isCorrect: false },
      { key: 'B', text: 'Puas.', isCorrect: false },
      { key: 'C', text: 'Ceria.', isCorrect: false },
      { key: 'D', text: 'Ikhlas.', isCorrect: true },
    ],
  },
  // Indikator (21) - Q21
  {
    subchapter: 'Keteladanan Cerita',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_RUWATAN,
    imageUrl: '/assets/tka_2026/bindo/q19_ruwatan.png',
    promptText: `Sebelumnya kamu suka memaksa minta barang yang kamu inginkan kepada orang tua.
Setelah membaca cerita tersebut, apa yang sebaiknya kamu lakukan jika suatu hari kamu ingin punya barang baru?`,
    explanation:
      'Cerita mengajarkan agar anak mempertimbangkan kebutuhan barang terlebih dahulu dan memahami kemampuan keuangan orang tua tanpa memaksa.',
    options: [
      { key: 'A', text: 'Bertanya kepada ayah dan ibu apakah punya uang atau tidak.', isCorrect: true },
      { key: 'B', text: 'Meminta ayah dan ibu langsung membelikan barang itu.', isCorrect: false },
      { key: 'C', text: 'Memikirkan apakah barang itu perlu atau tidak dimiliki saat ini.', isCorrect: true },
    ],
  },
  // Indikator (22) - Q22
  {
    subchapter: 'Makna Peribahasa',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_ARUL,
    imageUrl: '/assets/tka_2026/bindo/q22_arul.png',
    promptText: `Dalam cerita tersebut, Erni mengatakan “bersakit-sakit dahulu, bersenang-senang kemudian”.
Apa maksud Erni saat mengatakan itu?`,
    explanation:
      'Peribahasa itu digunakan untuk menegaskan bahwa Arul harus mau bersungguh-sungguh belajar terlebih dahulu bila ingin nilai ujiannya kembali bagus.',
    options: [
      { key: 'A', text: 'Menginformasikan kepada Arul bahwa ia harus lebih giat dan semangat lagi dalam belajar.', isCorrect: false },
      { key: 'B', text: 'Memperjelas ucapan Erni bahwa Arul bisa mendapatkan nilai bagus kalau belajar bersama.', isCorrect: false },
      { key: 'C', text: 'Menasihati Arul bahwa ia bisa mendapatkan nilai yang bagus kalau dia tidak sombong.', isCorrect: false },
      { key: 'D', text: 'Memberitahukan kepada Arul bahwa ia harus mau belajar kalau ingin nilai ujiannya bagus lagi.', isCorrect: true },
    ],
  },
  // Indikator (23) - Q23
  {
    subchapter: 'Perubahan Sikap Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_ARUL,
    imageUrl: '/assets/tka_2026/bindo/q22_arul.png',
    promptText: 'Bagaimana perubahan sikap Arul setelah menyadari nilainya jelek?',
    explanation:
      'Setelah dinasihati Dewi, Erni, dan diajak Reno belajar bareng, Arul pun mengangguk tanda bersedia belajar bersama teman-temannya.',
    options: [
      { key: 'A', text: 'Arul menjadi lebih giat untuk belajar sendiri di rumah.', isCorrect: false },
      { key: 'B', text: 'Arul berjanji belajar lebih giat kepada teman-temannya.', isCorrect: false },
      { key: 'C', text: 'Arul akhirnya mau belajar bersama teman-temannya.', isCorrect: true },
      { key: 'D', text: 'Arul merasa akan lebih mudah dalam ujian jika dia belajar.', isCorrect: false },
    ],
  },
  // Indikator (24) - Q24
  {
    subchapter: 'Solusi Masalah Berdasarkan Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_ARUL,
    imageUrl: '/assets/tka_2026/bindo/q22_arul.png',
    promptText: `Setelah membaca cerita tersebut, Riza merasa bahwa dirinya memiliki kesamaan dengan Arul yang sama-sama nilainya semakin memburuk.
Apa yang bisa dilakukan Riza agar nilainya bisa bagus berdasarkan pengalaman cerita Arul?`,
    explanation:
      'Solusi agar nilai membaik adalah rajin belajar bersama teman serta aktif bertanya saat materi dirasa sulit, bukan terus bermain dan malas belajar.',
    categoryItems: [
      {
        itemText: 'Belajar kelompok bersama teman-teman agar ada yang mengajari materi sulit.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Meyakini kemampuan diri dan tetap menjalankan hobi bermain sepak bola di lapangan.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Bertanya ketika guru menjelaskan pelajaran agar lebih yakin menjawab pertanyaan saat ujian.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Indikator (26) - Q25
  {
    subchapter: 'Perubahan Watak Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_YUNUS,
    imageUrl: '/assets/tka_2026/bindo/q25_yunus.png',
    promptText: 'Bagaimana sikap Kamal setelah ia mendapat teguran dan dipaksa ikut melaut dengan Yunus?',
    explanation:
      'Setelah ditegur Yunus, Kamal melawan rasa malasnya hingga akhirnya terbiasa melaut setiap hari bahkan dengan perahunya sendiri.',
    options: [
      { key: 'A', text: 'Tersadar untuk rajin melaut setiap hari.', isCorrect: true },
      { key: 'B', text: 'Bersemangat melaut bersama para warga.', isCorrect: false },
      { key: 'C', text: 'Tergerak untuk serius memperbaiki kapal.', isCorrect: false },
      { key: 'D', text: 'Berusaha keras membuktikan pada warga.', isCorrect: false },
    ],
  },
  // Indikator (27) - Q26
  {
    subchapter: 'Menilai Pendapat atas Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sulit',
    scoringRule: 'partial',
    readingPassage: PASSAGE_YUNUS,
    imageUrl: '/assets/tka_2026/bindo/q25_yunus.png',
    promptText: `Setelah membaca cerita, Johan, Simon, dan Maria berpendapat sebagai berikut.
Simon : “Aku kagum dengan sikap Yunus yang tetap mau menemani Kamal.”
Johan : “Iya, tapi Yunus terlalu sabar dengan perilaku Kamal. Itu menjengkelkan.”
Maria : “Aku pun geregetan karena Kamal memang pantas ditegur dengan keras.”
Pendapat siapa yang paling sesuai dengan bagian akhir cerita tersebut?`,
    explanation:
      'Di bagian akhir cerita, Yunus kesal lalu menegur keras Kamal namun tetap mengajaknya melaut setiap hari sampai Kamal terbiasa melaut sendiri. Pendapat Simon dan Maria sesuai.',
    categoryItems: [
      {
        itemText: 'Johan karena Yunus memang terlalu baik hati pada Kamal dan tetangga.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Simon karena Yunus mau menemani Kamal sampai terbiasa melaut sendiri.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Maria karena Yunus menegur keras ketika perilaku Kamal sudah kelewatan.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Indikator (28) - Q27
  {
    subchapter: 'Unsur Intrinsik Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_LIANNE,
    imageUrl: '/assets/tka_2026/bindo/q28_lianne.png',
    promptText: 'Siapa yang sangat suka menggambar?',
    explanation:
      'Pada kalimat pembuka cerita tertulis: "Halo! Namaku Lianne. Aku suka sekali menggambar."',
    options: [
      { key: 'A', text: 'Albert.', isCorrect: false },
      { key: 'B', text: 'Giffari.', isCorrect: false },
      { key: 'C', text: 'Lianne.', isCorrect: true },
      { key: 'D', text: 'Amber.', isCorrect: false },
    ],
  },
  // Indikator (29) - Q28
  {
    subchapter: 'Watak Tokoh Cerita',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_LIANNE,
    imageUrl: '/assets/tka_2026/bindo/q28_lianne.png',
    promptText: 'Bagaimana sifat yang ditunjukkan Lianne pada cerita tersebut?',
    explanation:
      'Walau sempat berkecil hati saat dibanding-bandingkan, Lianne pantang menyerah melatih bakat menggambarnya hingga memenangkan lomba.',
    options: [
      { key: 'A', text: 'Rajin belajar, dibuktikan dengan ia yang berprestasi pada pelajaran matematika.', isCorrect: false },
      { key: 'B', text: 'Gemar olah raga, dibuktikan dengan ia yang rajin berlatih olah raga basket.', isCorrect: false },
      { key: 'C', text: 'Pantang menyerah, dibuktikan dengan ia yang terus giat mengasah bakatnya.', isCorrect: true },
      { key: 'D', text: 'Lapang dada, dibuktikan dengan ia yang dapat menerima kekurangan dirinya.', isCorrect: false },
    ],
  },
  // Indikator (30) - Q29
  {
    subchapter: 'Empati Terhadap Tokoh',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_LIANNE,
    imageUrl: '/assets/tka_2026/bindo/q28_lianne.png',
    promptText: `Dinda selesai membaca cerita "Mama, Aku Bukan Dia". Dinda juga tidak suka dibanding-bandingkan dengan orang lain. Ia yakin, setiap orang memiliki keunggulan yang berbeda-beda.
Apa kemungkinan yang dirasakan oleh Dinda ketika Lianne selalu dibanding-bandingkan dengan teman-temannya oleh Mamanya?`,
    explanation:
      'Dibanding-bandingkan membuat anak merasa sedih karena keunikannya tidak diakui serta kecewa karena tidak dapat menjadi diri sendiri.',
    categoryItems: [
      {
        itemText: 'Sedih, karena Lianne selalu tidak diakui keunikannya oleh mamanya.',
        correctCategory: 'Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
      {
        itemText: 'Marah, karena teman-temannya selalu lebih unggul darinya.',
        correctCategory: 'Tidak Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
      {
        itemText: 'Kecewa, karena ia tidak bisa menjadi dirinya sendiri di depan mamanya.',
        correctCategory: 'Setuju',
        availableCategories: ['Setuju', 'Tidak Setuju'],
      },
    ],
  },
];

// ============================================================================
// PAKET 2: TKA SD 2026 MATEMATIKA (30 SOAL RESMI)
// ============================================================================

const MTK_PASSAGE_BERAS = `Pemerintah suatu desa membuat program untuk memenuhi kebutuhan pokok warganya.
Pemerintah desa tersebut akan memberikan bantuan berupa beras kepada warga setempat.
Bantuan ini diberikan untuk keluarga kurang mampu.
Sebelum dibagikan, beras tersebut dimasukkan ke dalam karung-karung dengan ukuran yang sama.
Pemerintah desa hanya dapat menggunakan salah satu jenis karung berikut.`;

const MTK_PASSAGE_KESET = `Desa Makmur salah satu desa yang terkenal dengan pembuat kerajinan dari kain perca. Kain perca adalah kain sisa yang sudah tidak digunakan. Hal ini disebabkan di Desa Makmur terdapat industri konveksi (perusahaan pakaian). Kain-kain sisa produksi tersebut dimanfaatkan oleh warga Desa Makmur untuk membuat kerajinan. Salah satu produk yang dihasilkan adalah keset. Keset buatan warga Desa Makmur sudah terjual di berbagai daerah di Indonesia.
Keset yang diproduksi terdapat tiga jenis. Berikut adalah bentuk, panjang, dan berat masing-masing jenis keset produksi Desa Makmur.`;

const MTK_2026_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Pecahan & Bagian Utuh',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q1_potongan.png',
    promptText: `Bangun datar berikut merupakan potongan yang terlihat mewakili bagian dari suatu objek utuh.
Manakah dari gambar berikut ini yang merupakan gambar objek utuh tersebut?`,
    explanation:
      'Potongan adalah 1/6 persegi panjang sama besar. Gambar 1 dan Gambar 3 tersusun dari 6 bagian sama besar yang kongruen dengan potongan 1/6, sedangkan Gambar 2 tidak sama besar.',
    categoryItems: [
      {
        itemText: 'Gambar 1',
        imageUrl: '/assets/tka_2026/mtk/q1_cat1.png',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gambar 2',
        imageUrl: '/assets/tka_2026/mtk/q1_cat2.png',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gambar 3',
        imageUrl: '/assets/tka_2026/mtk/q1_cat3.png',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q2
  {
    subchapter: 'Perbandingan Pecahan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q2_listrik.png',
    promptText: `Tahukah kamu dari mana listrik berasal? Listrik berasal dari pembangkit listrik. Di Indonesia terdapat berbagai macam pembangkit listrik. Pembangkit listrik tersebut telah menghasilkan tenaga listrik sebanyak 40.000 megawatt. Berikut kapasitas listrik yang dihasilkan dari setiap pembangkit listrik

Jenis pembangkit listrik yang menghasilkan listrik terbesar adalah ....`,
    explanation:
      'PLTU menghasilkan 1/2 (50% = 20.000 MW), lebih besar dibanding PLTA (1/10 = 10%), PLTGU (1/5 = 20%), maupun PLTG (3/20 = 15%).',
    options: [
      { key: 'A', text: 'PLTA', isCorrect: false },
      { key: 'B', text: 'PLTG', isCorrect: false },
      { key: 'C', text: 'PLTU', isCorrect: true },
      { key: 'D', text: 'PLTGU', isCorrect: false },
    ],
  },
  // Q3
  {
    subchapter: 'Faktor & Pembagian Bilangan Cacah',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: `${MTK_PASSAGE_BERAS}

Pada bulan Januari 2024, terdapat 150 karung beras yang akan dibagikan ke beberapa keluarga kurang mampu.
Masing-masing keluarga tersebut akan memperoleh beras dengan jumlah yang sama.
Pemerintah akan membagikan beras dengan jumlah yang sama ke setiap keluarga kurang mampu.
Setiap keluarga dapat menerima lebih dari satu karung beras.`,
    imageUrl: '/assets/tka_2026/mtk/q3_karung.png',
    promptText: 'Berapa banyak keluarga kurang mampu yang mungkin akan menerima beras pada bulan Januari 2024?',
    explanation:
      '150 karung habis dibagi 30 keluarga (5 karung/keluarga) dan habis dibagi 25 keluarga (6 karung/keluarga), namun tidak habis dibagi 20.',
    options: [
      { key: 'A', text: '30', isCorrect: true },
      { key: 'B', text: '25', isCorrect: true },
      { key: 'C', text: '20', isCorrect: false },
    ],
  },
  // Q4
  {
    subchapter: 'Operasi Hitung Bilangan Cacah',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: `${MTK_PASSAGE_BERAS}

Pada bulan Juli 2024, pemerintah hanya memiliki persediaan beras sebanyak 1.500 kg.
Sebagian beras tersebut akan dibagikan kepada 450 keluarga kurang mampu.
Keseluruhan beras akan dikemas dalam ukuran karung jenis B.
Pemerintah berencana membagikan satu karung beras untuk masing-masing keluarga kurang mampu.`,
    imageUrl: '/assets/tka_2026/mtk/q3_karung.png',
    promptText: 'Setelah semua keluarga kurang mampu memperoleh bantuan beras, berapa karung beras yang tersisa?',
    explanation:
      'Karung jenis B berisi 3 kg. Total kemasan = 1.500 ÷ 3 = 500 karung. Sisa karung = 500 − 450 = 50 karung.',
    options: [
      { key: 'A', text: '500 karung.', isCorrect: false },
      { key: 'B', text: '300 karung.', isCorrect: false },
      { key: 'C', text: '150 karung.', isCorrect: false },
      { key: 'D', text: '50 karung.', isCorrect: true },
    ],
  },
  // Q5
  {
    subchapter: 'Operasi Hitung Campuran',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q5_kentang.png',
    promptText: `Sebuah pabrik home industry memproduksi keripik kentang.
Kentang mentah disimpan dalam karung sebagai berikut.
Dari satu karung kentang telah dibuat sejumlah keripik dan masih tersisa 4 kg.
Setiap 1 kg kentang dapat dibuat menjadi 6 bungkus keripik.
Keripik yang sudah jadi dimasukkan ke dalam kardus.
Setiap kardus dapat memuat 12 bungkus keripik.
Perhitungan yang tepat untuk menentukan banyak kardus yang dibutuhkan untuk mengemas keripik kentang adalah ....`,
    explanation:
      'Satu karung kentang beratnya 100 kg. Kentang terpakai = (100 − 4) kg. Jumlah bungkus = (100 − 4) × 6. Jumlah kardus = (100 − 4) × 6 ÷ 12.',
    options: [
      { key: 'A', text: '(100 − 4) x 6 : 12', isCorrect: true },
      { key: 'B', text: '(100 − 4) : 6 x 12', isCorrect: false },
      { key: 'C', text: '(100 + 4) x 6 : 12', isCorrect: false },
      { key: 'D', text: '(100 + 4) : 6 x 12', isCorrect: false },
    ],
  },
  // Q6
  {
    subchapter: 'Operasi Hitung Pecahan & Campuran',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 3/25 × 3 7/6 + 135 : 15 adalah ....',
    explanation:
      '3/25 × 3 7/6 = 3/25 × 25/6 = 1/2. Sementara 135 ÷ 15 = 9. Jadi hasil akhirnya 1/2 + 9 = 9 1/2.',
    options: [
      { key: 'A', text: '2 1/2', isCorrect: false },
      { key: 'B', text: '9 1/30', isCorrect: false },
      { key: 'C', text: '9 1/2', isCorrect: true },
      { key: 'D', text: '32/225', isCorrect: false },
    ],
  },
  // Q7
  {
    subchapter: 'Pola Bilangan & Logika Operasi',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q7_flowchart.png',
    promptText: `Sebuah program memiliki proses berpikir sebagai berikut:
Tentukan Benar atau Salah pada setiap pernyataan berikut berdasarkan program tersebut!`,
    explanation:
      'Alur program: bilangan n ditambah 5; jika kelipatan 6 dibagi 3, jika bukan dikurangi 5, lalu langkah terakhir selalu dikalikan 2. Hasil akhir pasti genap (input ganjil tidak menghasilkan ganjil), input 0 menghasilkan (0 + 5 − 5) × 2 = 0, dan input genap selalu menghasilkan kelipatan dua.',
    categoryItems: [
      {
        itemText: 'Jika bilangan yang dimasukkan adalah bilangan ganjil, maka hasil akhir juga bilangan ganjil.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Hasil akhir adalah nol jika bilangan yang dimasukkan adalah bilangan 0.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Jika bilangan yang dimasukkan adalah bilangan genap, maka hasil akhir adalah bilangan kelipatan dua.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q8
  {
    subchapter: 'Operasi Hitung Penjumlahan & Pengurangan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q8_magnet.png',
    promptText: `Tahukah kamu bahwa tidak semua benda dapat ditarik magnet?

Feromagnetik adalah benda yang mudah ditarik magnet.
Paramagnetik adalah benda yang lemah ditarik magnet.
Diamagnetik adalah benda yang sulit ditarik magnet.
Di dalam suatu wadah, terdapat 25 benda yang berbeda jenisnya. Satu persatu benda tersebut akan dicoba didekati magnet. Ternyata 12 diantaranya termasuk feromagnetik dan 7 lainnya termasuk paramagnetik. Sisanya adalah benda diamagnetik. Setelah itu, benda tersebut ditambah sehingga menjadi 9 benda diamagnetik.
Berapakah benda diamagnetik yang baru ditambahkan?`,
    explanation:
      'Jumlah diamagnetik awal = 25 − 12 − 7 = 6 benda. Agar menjadi 9 benda diamagnetik, tambahan yang dimasukkan adalah 9 − 6 = 3 benda.',
    options: [
      { key: 'A', text: '3 benda.', isCorrect: true },
      { key: 'B', text: '5 benda.', isCorrect: false },
      { key: 'C', text: '9 benda.', isCorrect: false },
      { key: 'D', text: '15 benda.', isCorrect: false },
    ],
  },
  // Q9
  {
    subchapter: 'Operasi Hitung Bilangan Cacah',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q9_kincir.png',
    promptText: `Listrik saat ini menjadi kebutuhan utama bagi kehidupan masyarakat. Salah satu cara yang biasa digunakan untuk mendapat akses listrik adalah dengan menggunakan pembangkit listrik tenaga air.
Di suatu desa, terdapat tiga buah kincir air yang sedang digunakan untuk memenuhi kebutuhan listrik di desa tersebut, yaitu kincir A, B, dan C. Besar daya listrik yang dihasilkan oleh masing-masing kincir setiap harinya dapat dilihat pada gambar berikut.

Listrik yang dihasilkan akan disimpan di dalam baterai penyimpan sebelum nantinya digunakan. Ketiga kincir tersebut coba digunakan selama dua hari. Setelah itu, daya listrik dan sisa daya yang digunakan oleh warga desa dicatat. Sisa daya listrik dari kincir A 42 watt, kincir B 13 watt, dan kincir C 30 watt.
Berdasarkan penggunaan daya listrik masyarakat, daya listrik dari kincir mana saja yang telah digunakan warga desa lebih dari 150 watt?`,
    explanation:
      'Selama 2 hari: Kincir A terpakai (94×2) − 42 = 146 watt (< 150); Kincir B terpakai (82×2) − 13 = 151 watt (> 150); Kincir C terpakai (96×2) − 30 = 162 watt (> 150).',
    options: [
      { key: 'A', text: 'Kincir A', isCorrect: false },
      { key: 'B', text: 'Kincir B', isCorrect: true },
      { key: 'C', text: 'Kincir C', isCorrect: true },
    ],
  },
  // Q10
  {
    subchapter: 'Perbandingan & Rasio',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q10_salmon.png',
    promptText: `Ikan salmon merupakan salah satu ikan yang memiliki banyak kandungan bergizi.
Berikut ini informasi terkait manfaat mengonsumsi ikan salmon.

Jika dalam satu sajian ikan salmon terdapat 80 gram protein, berapa porsi salmon yang disajikan dalam sajian tersebut?`,
    explanation:
      'Setiap 1 porsi salmon (100 gram) mengandung 20 gram protein. Untuk 80 gram protein dibutuhkan 80 ÷ 20 = 4 porsi.',
    options: [
      { key: 'A', text: '8 porsi.', isCorrect: false },
      { key: 'B', text: '6 porsi', isCorrect: false },
      { key: 'C', text: '4 porsi.', isCorrect: true },
      { key: 'D', text: '2 porsi.', isCorrect: false },
    ],
  },
  // Q11
  {
    subchapter: 'Perbandingan Senilai',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: `Keju adalah salah satu produk olahan susu yang memiliki kandungan protein yang tinggi.
Keju dibuat melalui proses koagulasi atau pengentalan susu sapi segar yang bertujuan untuk memindahkan zat-zat padat dalam susu.
Proses selanjutnya adalah flokulasi atau penggumpalan protein dalam susu serta 90% lemak susu.
Proses pembuatan keju sederhana dapat dilakukan sendiri dengan menggunakan bahan-bahan sebagai berikut.
Penggunaan cuka akan membantu mengendapkan protein sehingga terbentuk gumpalan.
Sementara itu, penambahan garam bertujuan untuk menurunkan kadar air sekaligus sebagai pengawet.
Berikut merupakan proses pembuatan keju sederhana dari susu segar.`,
    imageUrl: '/assets/tka_2026/mtk/q11_keju.png',
    promptText: `Setelah dihitung, ternyata setiap satu resep pembuatan keju dibutuhkan garam sebanyak 4 gr.
Seseorang akan membuat keju sebanyak 5 kali resep awal. Persediaan bahan yang dimiliki orang tersebut adalah 2.000 ml susu sapi segar, 140 ml cuka, dan 16 gr garam.
Apakah bahan yang tersedia cukup?`,
    explanation:
      'Kebutuhan 5× resep: susu 400×5 = 2.000 ml (pas, tidak perlu tambahan), cuka 20×5 = 100 ml (persediaan 140 ml, jadi berlebih 40 ml bukan kurang), dan garam 4×5 = 20 gr (Benar).',
    categoryItems: [
      {
        itemText: 'Seharusnya disediakan garam sebanyak 20 gr.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Terdapat kekurangan cuka sebanyak 40 ml.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Tidak perlu tambahan susu sapi segar.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q12
  {
    subchapter: 'KPK dalam Kehidupan Sehari-hari',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: `Laundry Koin

Laundry koin adalah tempat mencuci pakaian yang sangat mudah digunakan. Di sini, kita tidak perlu mencuci baju sendiri di rumah. Kita hanya perlu membawa baju kotor ke laundry koin. Di tempat ini, ada mesin cuci besar yang bisa digunakan oleh siapa saja.
Linda dan Vidya mencuci baju kotor mereka di tempat laundry koin yang sama. Mereka memiliki jadwal berbeda untuk pergi ke laundry koin. Akan tetapi, keduanya memiliki jam kedatangan yang sama yaitu sekitar pukul 16.00. Perhatikan gambar berikut ini.`,
    imageUrl: '/assets/tka_2026/mtk/q12_laundry.png',
    promptText: 'Pada tanggal 10 Agustus 2024, Linda dan Vidya bertemu di tempat laundry tersebut. Kapankah mereka akan bertemu kembali?',
    explanation:
      'Linda mencuci tiap 8 hari sekali dan Vidya tiap 6 hari sekali. KPK(8, 6) = 24 hari. Mereka bertemu lagi pada 10 Agustus + 24 hari = 3 September 2024, lalu 27 September 2024, dan 21 Oktober 2024.',
    options: [
      { key: 'A', text: '3 September 2024', isCorrect: true },
      { key: 'B', text: '27 September 2024', isCorrect: true },
      { key: 'C', text: '21 October 2024', isCorrect: true },
    ],
  },
  // Q13
  {
    subchapter: 'Sifat Bangun Datar',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q13_huruf_e.png',
    promptText: `Perajin kayu sedang membuat hiasan dinding berbentuk huruf berikut.
Bentuk huruf tersebut dianggap menjadi satu bidang datar.
Bagaimanakah ciri-ciri hiasan dinding tersebut?`,
    explanation:
      'Bangun datar berbentuk huruf E tersebut memiliki 12 sisi dan 12 titik sudut (8 sudut dalam 90° siku-siku dan 4 sudut refleks 270°, bukan 10 sudut siku-siku).',
    categoryItems: [
      {
        itemText: 'Memiliki 12 sisi.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Terdapat 12 titik sudut.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Terdapat 10 sudut siku-siku.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q14
  {
    subchapter: 'Komposisi Segi Banyak',
    questionType: 'kategorisasi',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q14_segibanyak.png',
    promptText: `Gambar berikut memperlihatkan sebuah segi banyak yang dibentuk dari gabungan beberapa bangun datar tanpa beririsan.
Berikut ini adalah pernyataan banyak segitiga dan segiempat yang menyusun segi banyak tersebut.`,
    explanation:
      'Segi banyak tersebut dapat dipartisi tanpa beririsan menjadi 3 segitiga dan 1 persegi panjang, maupun 4 segitiga dan 1 trapesium, tetapi tidak dapat disusun tepat menjadi 5 segitiga dan 1 layang-layang.',
    categoryItems: [
      {
        itemText: '3 segitiga dan 1 persegi panjang.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '4 segitiga dan 1 trapesium.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '5 segitiga dan 1 layang-layang.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q15
  {
    subchapter: 'Bangun Ruang & Visualisasi Kubus',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q15_kubus.png',
    promptText: `Gambar berikut memperlihatkan susunan kubus berukuran sama.
Berdasarkan gambar tersebut, jumlah semua kubus yang mungkin adalah ....`,
    explanation:
      'Penghitungan tiap tumpukan kubus dari depan ke belakang dan atas ke bawah menunjukkan total seluruh kubus penyusun yang mungkin adalah 15 buah.',
    options: [
      { key: 'A', text: '12', isCorrect: false },
      { key: 'B', text: '13', isCorrect: false },
      { key: 'C', text: '14', isCorrect: false },
      { key: 'D', text: '15', isCorrect: true },
    ],
  },
  // Q16
  {
    subchapter: 'Estimasi Satuan Panjang',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: 'Berikut ini, manakah yang menunjukkan hasil pengukuran yang paling tepat dan masuk akal?',
    explanation:
      'Tinggi tiang bendera sekitar 8 meter dan lebar buku tulis sekitar 20 cm masuk akal, sedangkan jarak rumah ke sekolah 30 milimeter (3 cm) tidak masuk akal.',
    options: [
      { key: 'A', text: 'Tinggi tiang bendera di sekolah adalah 8 meter.', isCorrect: true },
      { key: 'B', text: 'Jarak rumah Budi ke sekolah adalah 30 milimeter.', isCorrect: false },
      { key: 'C', text: 'Lebar buku tulis ini sekitar 20 centimeter.', isCorrect: true },
    ],
  },
  // Q17
  {
    subchapter: 'Pengukuran Volume',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: `Sepulang sekolah, Dewi dan temannya bermain air warna-warni yang dimasukkan dalam botol. Ukuran dan bentuk botol yang digunakan sama.
Botol A diisi air berwarna merah sebanyak 450 ml, botol B diisi air berwarna hijau sebanyak 530 ml, botol C diisi air berwarna kuning sebanyak 540 ml dan botol D diisi air berwarna biru sebanyak 470 ml.
Manakah gambar yang tepat menunjukkan tinggi permukaan air berwarna di setiap botol?`,
    explanation:
      'Urutan tinggi permukaan air dari paling rendah ke paling tinggi adalah A (450 ml) < D (470 ml) < B (530 ml) < C (540 ml), sesuai Gambar B.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_2026/mtk/q17_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_2026/mtk/q17_optB.png', isCorrect: true },
      { key: 'C', text: '', imageUrl: '/assets/tka_2026/mtk/q17_optC.png', isCorrect: false },
      { key: 'D', text: '', imageUrl: '/assets/tka_2026/mtk/q17_optD.png', isCorrect: false },
    ],
  },
  // Q18
  {
    subchapter: 'Pengukuran Berat & Kesetimbangan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q18_bahan.png',
    promptText: `Bu Halimah berjualan jajanan cireng isi ayam suwir pedas. Bahan-bahan yang ia gunakan untuk membuat cireng adalah sebagai berikut.
Bagaimana hubungan berat bahan-bahan tersebut jika ditimbang menggunakan neraca?`,
    explanation:
      'Neraca 1 setimbang karena Bawang Putih 250 g = Cabai 250 g (Benar). Neraca 2 seharusnya miring ke Ayam 1.500 g bukan Tepung Terigu 500 g (Salah). Neraca 3 miring ke Tepung Tapioka 1.250 g dibanding Terigu 500 g (Benar).',
    categoryItems: [
      {
        itemText: 'Neraca 1',
        imageUrl: '/assets/tka_2026/mtk/q18_cat1.png',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Neraca 2',
        imageUrl: '/assets/tka_2026/mtk/q18_cat2.png',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Neraca 3',
        imageUrl: '/assets/tka_2026/mtk/q18_cat3.png',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q19
  {
    subchapter: 'Pengukuran Waktu',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q19_jam.png',
    promptText: `Bu Nina memasak beberapa jenis makanan untuk keluarganya yang akan berkunjung dari luar kota. Waktu memulai dan selesai masak ditunjukkan seperti pada gambar jam berikut ini.
Berapa lama Bu Nina memasak makanan tersebut?`,
    explanation:
      'Mulai pukul 08.15 dan selesai pukul 10.25. Lama waktu = 10.25 − 08.15 = 2 jam 10 menit.',
    options: [
      { key: 'A', text: '2 jam 10 menit.', isCorrect: true },
      { key: 'B', text: '2 jam 40 menit.', isCorrect: false },
      { key: 'C', text: '3 jam 10 menit.', isCorrect: false },
      { key: 'D', text: '3 jam 40 menit.', isCorrect: false },
    ],
  },
  // Q20
  {
    subchapter: 'Keliling Bangun Datar',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q20_keliling.png',
    promptText: `Gambar berikut menunjukkan sketsa bangun datar beserta ukurannya.
Keliling bangun tersebut adalah ....`,
    explanation:
      'Jumlah seluruh sisi tepi luar bangun: 12 + 10 + 10 + 4 + 4 + 20 = 60 cm.',
    options: [
      { key: 'A', text: '46 cm', isCorrect: false },
      { key: 'B', text: '50 cm', isCorrect: false },
      { key: 'C', text: '56 cm', isCorrect: false },
      { key: 'D', text: '60 cm', isCorrect: true },
    ],
  },
  // Q21
  {
    subchapter: 'Luas Segi Banyak',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q21_luas.png',
    promptText: `Segi banyak tersebut tersusun dari beberapa segitiga yang berukuran sama.
Gambar berikut ini memperlihatkan kenampakan bangun segi banyak tersebut.
Berapakah luas segi banyak tersebut?`,
    explanation:
      'Luas 1 segitiga kecil = 1/2 × 8 × 4 = 16 cm². Segi banyak tersusun dari 11 segitiga sama besar, sehingga luas total = 11 × 16 = 176 cm².',
    options: [
      { key: 'A', text: '176 cm².', isCorrect: true },
      { key: 'B', text: '160 cm².', isCorrect: false },
      { key: 'C', text: '144 cm².', isCorrect: false },
      { key: 'D', text: '128 cm².', isCorrect: false },
    ],
  },
  // Q22
  {
    subchapter: 'Luas Persegi Panjang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q22_lukisan.png',
    promptText: `Jimmi merupakan anak yang sangat menyukai lukisan. Suatu hari, ia diajak orangtuanya untuk melihat pameran lukisan yang sedang diadakan di kotanya. Jimmi sangat tertarik pada suatu dinding yang terpajang 5 lukisan bertema binatang seperti pada gambar.
Jimmi ingin membeli lukisan untuk dipajang di rumahnya. Ia menyediakan tempat di kamarnya dengan luas 4.800 cm².
Lukisan manakah yang bisa dipajang Jimmi?`,
    explanation:
      'Lukisan C memiliki luas 80×40 = 3.200 cm² dan Lukisan D memiliki luas 40×40 = 1.600 cm², total luasnya tepat 4.800 cm².',
    options: [
      { key: 'A', text: 'Lukisan A dan Lukisan B', isCorrect: false },
      { key: 'B', text: 'Lukisan C dan Lukisan D', isCorrect: true },
      { key: 'C', text: 'Lukisan E dan A', isCorrect: false },
      { key: 'D', text: 'Lukisan B dan Lukisan D', isCorrect: false },
    ],
  },
  // Q23
  {
    subchapter: 'Unsur Sudut Bangun Datar',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: MTK_PASSAGE_KESET,
    imageUrl: '/assets/tka_2026/mtk/q23_keset.png',
    promptText: 'Suatu hari, terdapat pesanan keset jenis 2 yang diberi hiasan pada setiap sudutnya. Berapa banyak hiasan yang ada pada satu keset tersebut?',
    explanation:
      'Keset jenis 2 berbentuk segiempat (persegi panjang) yang memiliki 4 sudut, sehingga hiasan yang terpasang berjumlah 4.',
    options: [
      { key: 'A', text: '2 hiasan', isCorrect: false },
      { key: 'B', text: '4 hiasan', isCorrect: true },
      { key: 'C', text: '5 hiasan', isCorrect: false },
      { key: 'D', text: '6 hiasan', isCorrect: false },
    ],
  },
  // Q24
  {
    subchapter: 'Konversi Satuan Berat & Optimasi',
    questionType: 'kategorisasi',
    difficulty: 'sulit',
    scoringRule: 'partial',
    readingPassage: MTK_PASSAGE_KESET,
    imageUrl: '/assets/tka_2026/mtk/q23_keset.png',
    promptText: `Keset-keset ini akan dikirim ke berbagai daerah di Indonesia. Keset dikemas dalam sebuah kardus. Di dalam satu kardus, ada dua jenis keset yang berbeda. Banyak keset pada setiap kardus akan dimaksimalkan namun total berat tidak boleh melebihi 10 kg.
Berapa banyak keset yang sebaiknya dimasukkan ke dalam kardus?`,
    explanation:
      'Kapasitas maksimal 10 kg = 10.000 gram. Dengan memilih keset paling ringan (800 g dan 1.200 g), jumlah maksimum dari dua jenis keset yang muat adalah 11×800 + 1×1.200 = 10.000 g = 12 buah keset.',
    categoryItems: [
      {
        itemText: '12 buah keset.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '7 buah keset.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: '6 buah keset.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q25
  {
    subchapter: 'Jenis & Estimasi Besar Sudut',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/mtk/q25_gunting.png',
    promptText: `Dua buah gunting terbuka sehingga masing-masing membentuk sudut seperti tampak pada gambar berikut.
Berapa sudut yang mungkin dibentuk oleh gunting B?`,
    explanation:
      'Gunting B membuka sudut lancip lebih lebar daripada sudut 40° pada gunting A tetapi kurang dari 90°, sehingga ukuran yang mungkin adalah 51° dan 63°.',
    options: [
      { key: 'A', text: '29°.', isCorrect: false },
      { key: 'B', text: '51°.', isCorrect: true },
      { key: 'C', text: '63°.', isCorrect: true },
    ],
  },
  // Q26
  {
    subchapter: 'Diagram Batang & Gabungan Data',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q26_cabang.png',
    promptText: `Pengusaha UMKM sedang merintis usaha roti. Ada dua cabang yang telah dibuka yakni cabang Jakarta dan Tangerang. Berikut ini data produksi roti dari dua cabang tersebut:
Sumbu x menyatakan bulan produksi, sedangkan sumbu y menyatakan jumlah roti yang diproduksi.
Berdasarkan informasi yang diberikan, manakah gabungan produksi roti yang tepat dari dua cabang tersebut?`,
    explanation:
      'Gabungan produksi Jakarta + Tangerang: Januari 600+400=1.000, Februari 1.000+500=1.500, Maret 1.500+750=2.250, April 2.000+1.200=3.200, Mei 2.500+1.500=4.000, tepat digambarkan oleh Diagram C.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_2026/mtk/q26_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_2026/mtk/q26_optB.png', isCorrect: false },
      { key: 'C', text: '', imageUrl: '/assets/tka_2026/mtk/q26_optC.png', isCorrect: true },
      { key: 'D', text: '', imageUrl: '/assets/tka_2026/mtk/q26_optD.png', isCorrect: false },
    ],
  },
  // Q27
  {
    subchapter: 'Membaca Diagram Batang Ganda',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: `Tahukah kamu apa itu Screen Time? Screen Time adalah waktu yang dihabiskan untuk menonton TV, menggunakan komputer atau laptop, bermain game, handphone, dan sejenisnya. Screen Time secara berlebihan memberikan dampak yang tidak baik, seperti mata minus atau rabun jauh. Oleh karena itu, Kementrian Kesehatan memberikan batas Screen Time anak. Batas screen time Siska yang berusia 16 tahun yaitu 2 jam pada hari sekolah dan 2,5 jam pada hari libur.
Pemantauan lebih lanjut dilakukan oleh sekolah dengan meminta laporan screen time Siska setiap hari. Berikut laporan yang Siska berikan kepada sekolah.`,
    imageUrl: '/assets/tka_2026/mtk/q27_screentime.png',
    promptText: 'Siska sudah melewati batas screen time yang diperbolehkan. Ia disarankan untuk mengurangi screen time agar tidak timbul dampak yang buruk. Tentukanlah pengurangan waktu total screen time yang dapat dilakukan oleh Siska pada hari sekolah!',
    explanation:
      'Total screen time Siska pada hari sekolah = 1 + 0,5 + 1 + 2,5 + 2 = 7 jam. Karena batas maksimal adalah 2 jam, ia harus mengurangi minimal 7 − 2 = 5 jam (bisa 5 jam atau 6 jam).',
    options: [
      { key: 'A', text: '6 jam', isCorrect: true },
      { key: 'B', text: '5 jam', isCorrect: true },
      { key: 'C', text: '4 jam', isCorrect: false },
    ],
  },
  // Q28
  {
    subchapter: 'Membaca Piktogram',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q28_kantin.png',
    promptText: `Pak Fajar adalah pengurus kantin sekolah yang menjual beraneka macam makanan dan minuman. Pak Fajar selalu mendata jumlah menu yang terjual setiap hari. Berikut adalah penjualan di kantin untuk hari ini (Kamis).
Berapa banyak murid yang membeli telur gulung?`,
    explanation:
      'Berdasarkan piktogram penjualan hari Kamis pada gambar, banyaknya pembeli telur gulung adalah 23 murid.',
    options: [
      { key: 'A', text: '22', isCorrect: false },
      { key: 'B', text: '23', isCorrect: true },
      { key: 'C', text: '24', isCorrect: false },
      { key: 'D', text: '25', isCorrect: false },
    ],
  },
  // Q29
  {
    subchapter: 'Interpretasi Data Grafik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: `Tahukah kalian, ternyata panas bumi yang dihasilkan oleh gunung berapi bisa menjadi pembangkit listrik, loh.
Penelitian menunjukkan bahwa beberapa gunung berapi bisa menghasilkan daya listrik sebesar 1.000 Megawatt (Mw). Wow, banyak sekali kan!
Padahal 50 Mw saja sudah cukup untuk 50.000 rumah. Indonesia sebenarnya bisa menjadi pemimpin dunia di bidang ini, karena banyak gunung berapi yang masih aktif. Indonesia bisa memanfaatkan panasnya magma dan uap yang keluar sebagai sumber penghasil listrik. Berikut ini adalah data gunung berapi yang masih aktif di beberapa negara dari tahun 1960 sampai tahun 2023.`,
    imageUrl: '/assets/tka_2026/mtk/q29_gunung.png',
    promptText: 'Peneliti mengatakan bahwa dengan jumlah gunung berapi yang ada di Tonga, negara tersebut dapat menghasilkan paling sedikit 450 Mw listrik. Bila setiap gunung api aktif diasumsikan dapat menghasilkan setidaknya energi listrik yang sama, maka berapakah besar energi listrik yang dihasilkan oleh negara lainnya?',
    explanation:
      'Tonga memiliki 9 gunung api aktif -> minimal 450 ÷ 9 = 50 Mw/gunung. Rusia memiliki 27 gunung (27×50 = 1.350 Mw -> Benar), Vanuatu 9 gunung (9×50 = 450 Mw -> Benar), dan Papua Nugini 12 gunung (12×50 = 600 Mw, bukan 550 Mw -> Salah).',
    categoryItems: [
      {
        itemText: 'Gunung berapi di Rusia dapat menghasilkan paling sedikit 1.350 Mw listrik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gunung berapi di Vanuatu dapat menghasilkan paling sedikit 450 Mw listrik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Gunung berapi di Papua Nugini dapat menghasilkan paling sedikit 550 Mw listrik.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q30
  {
    subchapter: 'Penyajian Data Tabel & Grafik',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/mtk/q30_karyawisata.png',
    promptText: `Karya Wisata

SD Pelita mengadakan kegiatan karya wisata ke Monumen Nasional (Monas). Siswa akan berangkat dari sekolah menuju ke Monas menggunakan bus. Pak Amir sebagai guru mendata jumlah siswa kelas 6 yang mengikuti kegiatan karya wisata tersebut. Berikut data yang didapatkan Pak Amir.
Seluruh siswa kelas 6 akan menempati 1 bus yang dapat menampung paling banyak 72 orang siswa. Diketahui tidak ada kursi tersisa di bus tersebut. Berapa banyak siswa kelas 6C yang mengikuti kegiatan karya wisata?`,
    explanation:
      'Jumlah kapasitas bus penuh = 72 siswa. Jika 6A = 25 siswa dan 6B = 24 siswa, maka siswa kelas 6C = 72 − 25 − 24 = 23 siswa.',
    options: [
      { key: 'A', text: '22 siswa.', isCorrect: false },
      { key: 'B', text: '23 siswa.', isCorrect: true },
      { key: 'C', text: '24 siswa.', isCorrect: false },
      { key: 'D', text: '25 siswa.', isCorrect: false },
    ],
  },
];

// ============================================================================
// PAKET 3: TKA SD 2026 IPAS / LITERASI SAINS (30 SOAL RESMI)
// ============================================================================

const IPAS_2026_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Alat Indra Manusia: Mata',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q1_mata.png',
    promptText: `Saat pelajaran IPAS berlangsung, pak guru menampilkan gambar sebagai berikut.
Setelah mencermati gambar tersebut, Edo diminta menyebutkan fungsi bagian yang ditunjuk huruf X.
Jawaban Edo yang tepat adalah ....`,
    explanation:
      'Huruf X menunjuk ke pupil mata yang berfungsi sebagai celah/lubang masuknya cahaya dan mengatur banyak sedikitnya cahaya yang masuk ke mata.',
    options: [
      { key: 'A', text: 'memberikan warna pada mata dan mengontrol pupil', isCorrect: false },
      { key: 'B', text: 'menangkap cahaya dan mengubah cahaya menjadi sinyal listrik', isCorrect: false },
      { key: 'C', text: 'sebagai lubang masuknya cahaya dan mengatur banyak sedikitnya cahaya', isCorrect: true },
      { key: 'D', text: 'memfokuskan cahaya dan membiaskan cahaya agar jatuh tepat di retina', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Alat Indra Manusia: Telinga',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/ipas/q2_telinga.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan gambar tersebut, berikan tanda centang (√) di kolom benar atau salah pada pernyataan berikut!`,
    explanation:
      'P adalah daun telinga (mengumpulkan dan mengarahkan bunyi), Q adalah rumah siput/koklea (mengubah getaran menjadi sinyal listrik), sedangkan R adalah saluran eustachius yang menyeimbangkan tekanan udara, bukan saraf penangkap getaran.',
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
    imageUrl: '/assets/tka_2026/ipas/q3_wadah.png',
    promptText: `Ibu menyimpan gula, garam, dan kopi pada wadah sebagai berikut.
Suatu hari, Ibu meminta Lani mengambil sesendok gula dari wadah tersebut.
Agar dapat membedakan isi wadah tersebut, Lani memanfaatkan fungsi pancaindra miliknya.
Fungsi pancaindra yang dimaksud adalah ....`,
    explanation:
      'Gula dan garam sama-sama berwarna putih sehingga perlu dibedakan rasanya dengan indra pengecap, sedangkan kopi berwarna hitam pekat dibedakan dengan penglihatan.',
    options: [
      { key: 'A', text: 'pendengaran dan penglihatan', isCorrect: false },
      { key: 'B', text: 'peraba dan pendengaran', isCorrect: false },
      { key: 'C', text: 'penglihatan dan pengecap', isCorrect: true },
      { key: 'D', text: 'pengecap dan peraba', isCorrect: false },
    ],
  },
  // Q4
  {
    subchapter: 'Gangguan Penglihatan & Lensa',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q4_cacat_mata.png',
    promptText: `Perhatikan gambar berikut!
Kedua gambar tersebut menunjukkan gangguan penglihatan yang dapat diatasi dengan bantuan lensa tambahan. Lensa yang tepat untuk mengatasi gangguan penglihatan gambar 1 dan 2 berturut-turut adalah ....`,
    explanation:
      'Gambar 1 menunjukkan bayangan jatuh di belakang retina (hipermetropi/rabun dekat -> lensa cembung). Gambar 2 menunjukkan bayangan jatuh di depan retina (miopi/rabun jauh -> lensa cekung).',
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
      'Laron (rayap) mengalami metamorfosis tidak sempurna. Nyamuk, ngengat, katak, lalat, dan kupu-kupu bermetamorfosis sempurna (berbeda dengan laron), sedangkan capung, kecoak, jangkrik, belalang, dan tungau sama-sama bermetamorfosis tidak sempurna.',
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
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: `Perhatikan daftar nama hewan berikut!
I. ikan
II. burung
III. ngengat
IV. kumbang
V. cicak
VI. semut

Pilihlah pernyataan yang sesuai dengan daur hidup hewan pada daftar tersebut!`,
    explanation:
      'Ikan (I), burung (II), dan cicak (V) berkembang biak tanpa mengalami metamorfosis, sedangkan ngengat (III), kumbang (IV), dan semut (VI) mengalami metamorfosis sempurna.',
    options: [
      { key: 'A', text: 'hewan nomor II, IV, dan V mengalami metamorfosis', isCorrect: false },
      { key: 'B', text: 'hewan nomor I, II, dan V tanpa mengalami metamorfosis', isCorrect: true },
      { key: 'C', text: 'hewan nomor III, IV, dan VI mengalami metamorfosis sempurna', isCorrect: true },
    ],
  },
  // Q7
  {
    subchapter: 'Pelestarian Lingkungan & Erosi Tanah',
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
      'Pengikisan tanah (erosi & abrasi) dicegah dengan reboisasi/menanam pohon di lahan gundul (I), menanam mangrove di pesisir (III), dan membuat sengkedan/terasering di lereng (V).',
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
    imageUrl: '/assets/tka_2026/ipas/q8_swasembada.png',
    promptText: `Perhatikan poster berikut!
Sumber daya alam yang mendukung tercapainya program tersebut harus dikelola secara lebih baik dan optimal.
Pilihlah sumber daya alam yang dapat mendukung program sesuai poster tersebut!`,
    explanation:
      'Poster bertema swasembada pangan. Daging, telur, ikan, keju, susu, biji cokelat, kacang tanah, alpukat, dan kelapa merupakan bahan pangan, sedangkan randu adalah bahan sandang.',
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
Upaya apa saja yang dapat dilakukan untuk mencegah masalah tersebut?`,
    explanation:
      'Mengurangi timbulan sampah dilakukan dengan mengolah sampah organik menjadi kompos dan mendaur ulang sampah anorganik.',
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
      'Inspirasi pernapasan dada terjadi ketika otot antartulang rusuk berkontraksi sehingga tulang rusuk terangkat dan volume rongga dada membesar (diafragma berkontraksi menjadi datar, bukan melengkung ke bawah).',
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
    imageUrl: '/assets/tka_2026/ipas/q11_pencernaan.png',
    promptText: `Proses pencernaan makanan manusia terdiri atas pencernaan mekanik dan kimia. Proses tersebut melibatkan organ seperti ditunjukkan pada gambar berikut.
Tentukan benar atau salah pernyataan berikut tentang proses pencernaan yang terjadi pada organ yang ditunjuk!`,
    explanation:
      'Organ K adalah kerongkongan (gerak peristaltik mendorong makanan secara mekanik ke lambung, tanpa enzim/membunuh kuman) dan L adalah usus halus (tempat enzim tripsin dan lipase bekerja).',
    categoryItems: [
      {
        itemText:
          '(K) Proses pencernaan secara mekanik dengan bantuan dinding kerongkongan, (L) Enzim tripsin memecah protein menjadi asam amino',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText:
          '(K) Gerak peristaltik mendorong makanan dari mulut ke lambung, (L) Enzim lipase mengubah lemak menjadi asam lemak',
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
    imageUrl: '/assets/tka_2026/ipas/q12_peredaran_darah.png',
    promptText: `Perhatikan skema sistem peredaran darah manusia pada gambar berikut!
Pilihlah penjelasan yang benar dan sesuai dengan skema aliran darah tersebut!`,
    explanation:
      'Aliran 1→2→7 membawa darah kaya O₂ dari serambi kiri ke bilik kiri lalu ke seluruh tubuh melalui aorta. Aliran 8→3→4 membawa darah kaya CO₂ dari seluruh tubuh lewat vena cava ke serambi kanan lalu bilik kanan.',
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
    subchapter: 'Gangguan Kesehatan & Pencegahannya',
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
      '1 (asma) berpasangan dengan M; 2 (maag/asam lambung) berpasangan dengan K; 3 (anemia) berpasangan dengan L; 4 (diabetes) berpasangan dengan N.',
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
    imageUrl: '/assets/tka_2026/ipas/q14_otot.png',
    promptText: `Perhatikan gambar berikut!
Bagian tubuh yang memiliki otot seperti gambar P dan Q secara berurutan adalah ....`,
    explanation:
      'Gambar P adalah otot lurik (lurus beraturan, terdapat pada alat gerak seperti betis), sedangkan gambar Q adalah otot jantung (bercabang dan berlurik, terdapat pada jantung).',
    options: [
      { key: 'A', text: 'usus dan rahang', isCorrect: false },
      { key: 'B', text: 'betis dan jantung', isCorrect: true },
      { key: 'C', text: 'jantung dan paru-paru', isCorrect: false },
      { key: 'D', text: 'lambung dan jantung', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Sendi dan Arah Gerak',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/ipas/q15_sendi.png',
    promptText: `Perhatikan gambar berikut!
Bagaimanakah gerakan masing-masing sendi yang ditunjuk?
Pilihlah jawaban yang benar! Jawaban yang benar lebih dari satu.`,
    explanation:
      'Sendi X menunjuk tulang pergelangan kaki (sendi geser, bukan dua arah). Sendi Y adalah sendi engsel pada siku yang bergerak satu arah. Sendi Z adalah sendi peluru pada bahu yang bergerak ke berbagai arah.',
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
    promptText: `Padi, burung elang, tikus, dan ular sawah merupakan makhluk hidup yang ada di sawah. Makhluk hidup tersebut membentuk rantai makanan. Suatu hari, kawanan burung pipit datang ke ekosistem tersebut dalam jumlah yang banyak. Sehingga terjadi kompetisi antara burung pipit dan salah satu hewan.
Hal yang akan terjadi pada ekosistem tersebut adalah ....`,
    explanation:
      'Burung pipit bersaing dengan tikus memakan padi. Jumlah padi berkurang dan populasi tikus menurun sehingga makanan ular sawah berkurang dan populasi ular sawah menurun.',
    options: [
      { key: 'A', text: 'populasi padi meningkat', isCorrect: false },
      { key: 'B', text: 'populasi tikus meningkat', isCorrect: false },
      { key: 'C', text: 'populasi ular sawah menurun', isCorrect: true },
      { key: 'D', text: 'populasi burung elang meningkat', isCorrect: false },
    ],
  },
  // Q17
  {
    subchapter: 'Simbiosis Antarmakhluk Hidup',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    promptText: `Hutan merupakan tempat hidup dan interaksi berbagai makhluk hidup. Misalnya, ada tumbuhan anggrek yang menempel di pohon inangnya.
Interaksi manakah yang memiliki kesamaan dengan interaksi makhluk hidup pada ilustrasi tersebut?`,
    explanation:
      'Anggrek dengan pohon inangnya membentuk simbiosis komensalisme, sama seperti tumbuhan sirih dan vanili yang menempel pada pohon inang tanpa merugikannya.',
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
    imageUrl: '/assets/tka_2026/ipas/q18_adaptasi_hewan.png',
    promptText: `Setiap makhluk hidup memiliki kemampuan adaptasi seperti beberapa hewan berikut.
Kelompok hewan yang memiliki kesamaan adaptasi ditunjukkan nomor ....`,
    explanation:
      'Kelompok I (cumi-cumi, bunglon, gurita) memiliki kesamaan adaptasi mengubah warna/kamuflase untuk mengelabui musuh, dan Kelompok III (sigung, celurut, walang sangit) sama-sama beradaptasi dengan mengeluarkan bau menyengat.',
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: true },
      { key: 'C', text: 'II dan III', isCorrect: false },
      { key: 'D', text: 'III dan IV', isCorrect: false },
    ],
  },
  // Q19
  {
    subchapter: 'Cara Adaptasi Makhluk Hidup',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q19_jodoh_adaptasi.png',
    promptText: `Edo mengerjakan tugas memasangkan makhluk hidup dengan cara adaptasinya seperti gambar berikut.
Hasil tugas Edo yang tepat ditunjukkan nomor ....`,
    explanation:
      'Pasangan (i) salak dengan memiliki duri tajam dan (ii) ekidna/trenggiling dengan memiliki lidah lengket sudah tepat.',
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
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q20_panggung.png',
    promptText: `Murid kelas VI SD Sembada melaksanakan pentas seni. Panggung pentas seni semakin menarik dengan adanya pemanfaatan benda seperti gambar berikut.
Peristiwa perubahan wujud yang memiliki kesamaan dengan pemanfaatan benda pada gambar adalah ....`,
    explanation:
      'Asap panggung berasal dari es kering (dry ice) yang menyublim dari padat menjadi gas, sama seperti kapur barus yang lama-lama mengecil di lemari.',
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
    imageUrl: '/assets/tka_2026/ipas/q21_wujud_benda.png',
    promptText: `Barka melakukan percobaan dan mengamati perubahan wujud untuk mengerjakan soal sesuai pada bagan berikut.
Tentukan benar atau salah penjelasan tentang percobaan tersebut!`,
    explanation:
      'Nomor 3 (padat → gas) adalah menyublim (Benar). Nomor 5 (padat → cair) adalah mencair yang memerlukan kalor (Benar). Nomor 1 (gas → cair) adalah mengembun, sedangkan pembuatan gula aren membeku dari cair ke padat (Salah).',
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
    imageUrl: '/assets/tka_2026/ipas/q22_kincir_angin.png',
    promptText: `Edo sedang asyik menonton liputan di televisi seperti terlihat pada gambar.
Energi alternatif yang dimanfaatkan adalah ....`,
    explanation:
      'Pada layar televisi terlihat kincir pembangkit listrik tenaga bayu yang memanfaatkan energi alternatif angin.',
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
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/ipas/q23_elektronik.png',
    promptText: `Pak Burhan pergi ke toko elektronik. Ia melihat beberapa alat elektronik seperti pada gambar berikut.
Peralatan manakah yang memiliki kesamaan perubahan bentuk energi ketika alat digunakan? Berilah tanda centang benar atau salah untuk setiap pernyataan berdasar gambar tersebut!`,
    explanation:
      'P (mesin cuci) dan T (blender) sama-sama mengubah listrik menjadi gerak. Q (microwave/oven) dan S (setrika) sama-sama mengubah listrik menjadi panas. R (televisi) mengubah listrik menjadi cahaya dan bunyi.',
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
    subchapter: 'Macam-macam Gaya',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q24_cukur.png',
    promptText: `Sebelum berangkat kerja, ayah mencukur jenggot menggunakan alat seperti pada gambar berikut.
Jenis gaya yang bekerja pada kegiatan tersebut adalah ....`,
    explanation:
      'Saat mencukur memakai pisau cukur manual, tangan mengerahkan gaya otot dan terjadi gaya gesek antara mata pisau dengan jenggot/kulit.',
    options: [
      { key: 'A', text: 'otot dan gesek', isCorrect: true },
      { key: 'B', text: 'gesek dan listrik', isCorrect: false },
      { key: 'C', text: 'listrik dan magnet', isCorrect: false },
      { key: 'D', text: 'magnet dan otot', isCorrect: false },
    ],
  },
  // Q25
  {
    subchapter: 'Pengaruh Gaya Terhadap Benda',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/ipas/q25_sepeda.png',
    promptText: `Farhan dan Angga bermain sepeda di sekitar komplek rumah. Awalnya Angga berada di belakang Farhan, tetapi Angga mengayuh lebih kuat. Kegiatan mereka tampak seperti gambar berikut.
Pilihlah pasangan yang tepat antara peristiwa dan pengaruh gaya terhadap benda berdasarkan gambar!`,
    explanation:
      'Mengayuh lebih kuat mempercepat laju sepeda (mengubah kecepatan benda), dan benturan yang merusak bagian sepeda menunjukkan gaya mengubah bentuk benda.',
    options: [
      { key: 'A', text: 'Angga mengayuh lebih kuat dan berhasil mendahului Farhan. → mengubah kecepatan benda', isCorrect: true },
      { key: 'B', text: 'Sepeda Angga menabrak pohon. → mengubah benda diam menjadi bergerak', isCorrect: false },
      { key: 'C', text: 'Rusaknya bagian sepeda Angga. → mengubah bentuk benda', isCorrect: true },
    ],
  },
  // Q26
  {
    subchapter: 'Sifat Bunyi & Alat Musik',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_2026/ipas/q26_angklung.png',
    promptText: `Perhatikan gambar berikut!
Angklung merupakan alat musik tradisional yang berasal dari Jawa Barat. Alat musik tersebut dimainkan dengan cara digoyangkan. Setiap angklung menghasilkan bunyi dengan nada yang berbeda-beda.
Berilah tanda centang pada kolom benar atau salah tentang pernyataan berikut sesuai gambar!`,
    explanation:
      'Semakin pendek tabung bambu angklung, semakin tinggi nada yang dihasilkan. Tabung 1 paling panjang (nada terendah), tabung 2 sedang, dan tabung 3 paling pendek (nada tertinggi).',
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
    imageUrl: '/assets/tka_2026/ipas/q27_senter.png',
    promptText: `Saat mati listrik di malam hari, diperlukan sumber pencahayaan darurat seperti gambar berikut.
Sifat cahaya yang bekerja saat alat tersebut dinyalakan adalah ....`,
    explanation:
      'Cahaya lampu senter dipantulkan oleh reflektor mengilap di belakang bohlam lalu menembus kaca bening penutup senter.',
    options: [
      { key: 'A', text: 'penguraian dan pemantulan oleh kaca', isCorrect: false },
      { key: 'B', text: 'merambat lurus dan penguraian cahaya oleh reflektor', isCorrect: false },
      { key: 'C', text: 'menembus benda bening dan pemantulan oleh udara', isCorrect: false },
      { key: 'D', text: 'pemantulan oleh reflektor dan menembus benda bening', isCorrect: true },
    ],
  },
  // Q28
  {
    subchapter: 'Sistem Tata Surya & Planet',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_2026/ipas/q28_planet.png',
    promptText: `Bu Rini meminta muridnya menuliskan ciri-ciri salah satu planet. Hasil pekerjaan tersebut terlihat seperti berikut.
Nama murid yang menuliskan ciri-ciri planet dengan benar adalah ....`,
    explanation:
      'Ibnu (Venus berotasi dari timur ke barat serta kala rotasinya lebih lama dari revolusi) dan Sofi (Jupiter adalah planet terbesar dengan rotasi paling cepat) menuliskan ciri yang tepat.',
    options: [
      { key: 'A', text: 'Rista dan Dimas', isCorrect: false },
      { key: 'B', text: 'Dimas dan Ibnu', isCorrect: false },
      { key: 'C', text: 'Rista dan Sofi', isCorrect: false },
      { key: 'D', text: 'Ibnu dan Sofi', isCorrect: true },
    ],
  },
  // Q29
  {
    subchapter: 'Rotasi dan Revolusi Bumi',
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
Manakah penjelasan yang benar tentang akibat dari rotasi dan revolusi bumi?`,
    explanation:
      'Baris 2 benar (gerak semu harian matahari akibat rotasi, kalender Masehi akibat revolusi) dan baris 3 benar (perbedaan waktu akibat rotasi, perbedaan musim akibat revolusi).',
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
    imageUrl: '/assets/tka_2026/ipas/q30_gerhana.png',
    promptText: `Gerhana terjadi karena adanya pergerakan bumi, bulan, dan matahari yang saling berhubungan seperti tampak pada gambar berikut.
Pernyataan yang benar sesuai gambar tersebut adalah ....`,
    explanation:
      'Bumi berada di antara Matahari dan Bulan sehingga peristiwa yang terjadi adalah gerhana bulan. Pada posisi 3 bulan sebagian masuk ke bayangan umbra Bumi sehingga terjadi gerhana bulan sebagian.',
    options: [
      { key: 'A', text: 'Gerhana bulan total terjadi saat bulan berada di posisi nomor 1.', isCorrect: false },
      { key: 'B', text: 'Gerhana matahari total terjadi saat bulan berada di posisi nomor 2.', isCorrect: false },
      { key: 'C', text: 'Gerhana bulan sebagian terjadi saat bulan berada di posisi nomor 3.', isCorrect: true },
      { key: 'D', text: 'Gerhana matahari sebagian terjadi saat bulan berada di posisi nomor 4.', isCorrect: false },
    ],
  },
];

export const TKA_2026_PACKAGES: TkaSeedPackageDef[] = [
  {
    subject: 'bahasa_indonesia',
    title: 'Paket TKA SD 2026: Bahasa Indonesia (29 Soal Resmi)',
    description:
      'Paket soal simulasi TKA Bahasa Indonesia SD 2026 lengkap dengan teks bacaan sastra dan informasi, ilustrasi, serta tipe soal PG, MCMA, dan Kategorisasi.',
    instructions:
      'Bacalah setiap teks bacaan dan perhatikan bagan atau ilustrasi dengan teliti sebelum memilih jawaban. Soal MCMA memiliki lebih dari satu jawaban benar.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: BINDO_2026_QUESTIONS,
  },
  {
    subject: 'matematika',
    title: 'Paket TKA SD 2026: Matematika (30 Soal Resmi)',
    description:
      'Paket soal simulasi TKA Matematika SD 2026 mencakup bilangan pecahan, operasi hitung, geometri, pengukuran, dan pengolahan data lengkap dengan diagram asli.',
    instructions:
      'Amati setiap gambar, grafik, neraca, dan diagram secara cermat sebelum menghitung. Kerjakan seluruh soal dengan teliti sesuai waktu yang tersedia.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: MTK_2026_QUESTIONS,
  },
  {
    subject: 'ipas',
    title: 'Paket TKA SD 2026: IPAS / Literasi Sains (30 Soal Resmi)',
    description:
      'Paket soal simulasi TKA IPAS SD 2026 meliputi makhluk hidup, sistem organ, ekosistem, energi dan perubahan wujud, gaya, cahaya, bunyi, serta tata surya.',
    instructions:
      'Perhatikan setiap gambar percobaan, poster, dan tabel pengamatan dengan seksama. Untuk soal MCMA dan Kategorisasi, periksa semua pernyataan sebelum mengirim jawaban.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: IPAS_2026_QUESTIONS,
  },
];

export function seedTka2026ExamPackages(): void {
  const alreadySeeded = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'tka_2026_seeded_v1'`)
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
    for (const pkg of TKA_2026_PACKAGES) {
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

    db.prepare(`INSERT OR IGNORE INTO app_settings (key, value) VALUES ('tka_2026_seeded_v1', 'true')`).run();
  });

  tx();
}
