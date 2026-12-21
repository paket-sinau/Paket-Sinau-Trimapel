import { db, newUuid } from './db';
import type { TkaSeedPackageDef, TkaSeedQuestionDef } from './tka2026Seed';

// ============================================================================
// PAKET 1: BAHASA INDONESIA TRYOUT TKA PROVINSI DIY 2026 (30 SOAL)
// ============================================================================

const PASSAGE_CIBEUNYING = `Tragedi Longsor Cibeunying

Kamis, 13 November 2025, ketenangan malam di Cibeunying, Majenang, Cilacap, seketika sirna. Sekitar pukul 20.00 WIB, bencana tanah longsor besar terjadi. Warga sangat ketakutan. Terdengar suara gemuruh disusul bunyi patahan batang kayu, mirip suara pesawat terbang. Tiba-tiba material tanah bergerak cepat menerjang pemukiman.

Menurut Kepala Desa Cibeunying, sudah ada tanda pergerakan tanah berupa jalan amblas. Jalan ini berada di perbatasan Dusun Cibuyut dan Nagari. Selain itu, sudah muncul retakan tanah di area perbukitan Cibeunying. Retakan ini semakin melebar akibat hujan deras yang mengguyur sejak sore hari.

Jumat pagi, terlihat banyak kerusakan alam dan infrastruktur. Pepohonan tumbang berserakan. Lahan runtuh menutupi apa saja yang berada di bawah lereng. Sebanyak 16 rumah tertimbun material longsor.

Beberapa alat berat diterjunkan untuk mencari korban yang tertimbun. Selama proses pencarian, petugas menemukan banyak benda yang tertimbun. Pada titik pertama pencarian, terlihat benda roda dua dengan dua kaca spion. Tercium bau bensin yang menyengat akibat dari kebocoran tangki. Di titik lain, petugas juga menemukan hewan-hewan ternak. Akhirnya, satu-persatu korban ditemukan.`;

const PASSAGE_MAGGOT = `Laporan Hasil Pengamatan

Judul:
Pengelolaan Sampah Organik Menjadi Pupuk Menggunakan Maggot

Waktu Pengamatan:
Senin, 12 Januari 2026

Tempat Pengamatan:
Tempat Pengelolaan Sampah Terpadu (TPST)

Tujuan Pengamatan:
Mengetahui proses pengelolaan sampah organik menjadi pupuk organik menggunakan maggot.

Alat dan Bahan:
Bak pengolahan, sampah organik rumah tangga, maggot (larva lalat Black Soldier Fly), dan penutup bak.

Hasil Pengamatan:
Berdasarkan hasil pengamatan di TPST, sampah organik harus dipilah terlebih dahulu dari sampah anorganik. Sampah organik kemudian dimasukkan ke dalam bak pengolahan dan diberi maggot. Maggot memakan sampah dengan cepat sehingga jumlah sampah berkurang secara signifikan. Bau tidak sedap yang awalnya muncul lama-kelamaan berkurang. Sisa hasil penguraian berubah menjadi pupuk organik berwarna coklat kehitaman dan bertekstur remah. Pupuk ini meningkatkan kandungan nutrisi tanah humus sehingga tanaman menjadi subur. Proses ini dapat dikatakan “sekali mendayung, dua tiga pulau terlampaui”. Penggunaan maggot dapat mengurangi sampah sekaligus menghasilkan pupuk yang berguna.

Kesimpulan:
Pengelolaan sampah organik menggunakan maggot efektif, ramah lingkungan, serta bermanfaat bagi kehidupan.`;

const PASSAGE_PIDATO_MEMBACA = `Ciptakan Bangsa yang Kuat dengan Gemar Membaca

Teman-teman tentu pernah mendengar bahwa “Buku adalah Jendela Dunia”. Sebuah kalimat sarat makna yang seharusnya memotivasi kita untuk suka membaca buku. Namun, saat ini minat baca di Indonesia masih terbilang rendah. Banyak di antara kita yang lebih memilih berlama-lama bermain gim di gawai dibandingkan membaca buku. Beberapa jenis gawai yang populer untuk bermain gim yaitu laptop, smarphone, dan tablet.

Membaca buku memiliki banyak manfaat. Dengan membaca buku kita dapat meningkatkan wawasan. Membaca buku juga membantu kita lebih konsentrasi dan meningkatkan daya ingat. Selain itu dapat menjaga kesehatan mental karena terbukti meredakan kecemasan.

Banyak upaya yang bisa kita lakukan untuk membangun kebiasaan membaca buku. Pada permulaan, kita bisa memilih bacaan ringan yang menarik. Misalnya, komik, buku cerita, cerpen, atau majalah untuk dibaca. Tak perlu terlalu lama dulu. Kita bisa memulai dari sepuluh menit setiap hari. Pilih tempat yang tenang dan nyaman untuk membaca agar kita tak mudah jenuh. Lakukan kebiasaan ini dengan rutin setiap hari. Dengan begitu, perlahan kebiasaan gemar membaca akan terbentuk dalam diri kita.

Mari teman-teman kita wujudkan bangsa Indonesia yang kuat dengan gemar membaca. Generasi muda yang berwawasan luas menjadi ujung tombak majunya sebuah bangsa.
Sumber: Dari berbagai sumber`;

const PASSAGE_SURAT_VINA = `Yogyakarta, 22 Desember 2025
Untuk Ibu,
di Jakarta

Hai, Ibu! Bagaimana kabarnya? Vina, Dito, Nenek, dan Kakek di sini sehat dan bahagia. Aku harap Ibu di sana juga begitu. Oh, iya, kami mau mengucapkan Selamat Hari Ibu. Terima kasih sudah melahirkan kami. Pokoknya, Ibu adalah ibu terbaik di dunia.

Bu, setiap akhir pekan kami berempat berkebun, lho. Kakek mengajak kami menanam berbagai tanaman yang bisa dimanfaatkan. Nenek senang sekali karena banyak tanaman sayur yang dapat dipetik untuk dimasak. Kami sering diajak nenek memetik sawi, bayam, dan tomat. Nenek bisa naik pitam kalau ayam tetangga memakan sayuran yang kami tanam. Ibu tidak perlu khawatir. Kami di sini tidak mungkin kekurangan gizi dan kelaparan, he-he.

Ibu jadi ambil cuti saat ulang tahunku nanti, kan? Vina sangat ingin merayakan ulang tahun dengan makan bersama di restoran. Vina dan Dito juga kangen tidur dan bercanda di sofa kesayangan kita. Sekian dulu surat dari kami, Bu. Sampai jumpa pada hari ulang tahunku.

Salam kangen,
Vina dan Dito`;

const PASSAGE_SUPERFLU = `Mengapa Superflu Muncul? Apa Penyebabnya?

Superflu adalah penyakit yang lebih berbahaya daripada flu biasa. Penyakit ini terjadi karena virus flu berubah bentuk dengan cepat. Perubahan ini membuat virus menjadi lebih kuat dan sulit dilawan oleh tubuh manusia. Akibatnya, orang yang terkena superflu bisa mengalami sakit yang lebih parah dan membutuhkan waktu lebih lama untuk sembuh.

Superflu dapat muncul karena adanya interaksi antara manusia dan hewan ternak, seperti ayam dan babi. Virus flu yang awalnya hanya menyerang hewan dapat berpindah ke tubuh manusia. Ketika virus dari hewan bertemu dengan virus flu manusia, dapat terbentuk virus baru yang lebih berbahaya. Tubuh manusia belum memiliki kekebalan terhadap virus baru tersebut.

Lingkungan yang kotor juga dapat mempercepat penyebaran superflu. Virus mudah berkembang di tempat yang tidak bersih dan memiliki sirkulasi udara yang buruk. Oleh karena itu, kita perlu menjaga kebersihan diri dan lingkungan. Menjaga jarak dari hewan yang sakit juga penting agar kita terhindar dari superflu dan tetap sehat.

Sumber : Dari berbagai sumber (dengan penyesuaian)`;

const PASSAGE_CUCI_TANGAN = `Cara Mencuci Tangan yang Benar

Mencuci tangan adalah kegiatan penting yang harus dilakukan untuk menjaga kesehatan tubuh. Tangan sering menyentuh berbagai benda yang dapat menjadi tempat menempelnya kuman. Oleh karena itu, mencuci tangan dengan cara yang benar perlu dilakukan agar tubuh terhindar dari penyakit.

Langkah-langkah mencuci tangan yang benar sebagai berikut :
1) Basahi kedua tangan menggunakan air mengalir karena air mengalir akan membawa pergi kotoran secara efektif.
2) Setelah itu, tuangkan sabun secukupnya ke telapak tangan. Sabun bekerja dengan mengangkat kotoran dan kuman pada seluruh permukaan tangan.
3) Gosoklah kedua telapak tangan hingga berbusa, lalu gosok punggung tangan secara bergantian.
4) Gosoklah jari-jari bagian dalam. Kuman dan bakteri yang menempel di sela-sela jari dapat terangkat dan hilang.
5) Gosoklah telapak tangan dengan cara mengaitkan jari-jari tangan. Bagian tangan yang sering terlewat bisa ikut bersih.
6) Gosoklah ibu jari kanan dan kiri dengan cara memutar sehingga cuci tangan bersih maksimal.
7) Gosokkan ujung jari secara berputar pada telapak tangan di kedua tangan sehingga kuman di ujung jari dan kuku dapat terangkat.
8) Bilaslah tangan menggunakan air mengalir sampai tidak ada sisa sabun.

Mencuci tangan sebaiknya dilakukan sebelum makan, setelah buang air besar, dan setelah beraktivitas. Dengan mencuci tangan secara benar dan rutin, kita dapat mencegah penyebaran kuman dan penyakit.

Sumber: Dari berbagai sumber (dengan penyesuaian)`;

const PASSAGE_TARIAN = `Ragam Tarian di Indonesia

Indonesia kaya akan budaya di antaranya karya tari. Setiap daerah memiliki karya tari kreasi yang berbeda-beda. Apakah yang di maksud tari kreasi? Tari kreasi adalah tari yang gerakannya merupakan perkembangan dari gerak tari tradisional. Tari kreasi tidak memiliki aturan tertentu, baik gerak maupun aspek lainnya yang terdapat dalam tarian.

Ada tiga jenis tari kreasi yaitu tari kreasi daerah/tradisional, tari kreasi modern, dan tari kreasi kontemporer. Tari kreasi daerah/tradisional adalah tari yang mengalami perubahan dari tari tradisi, baik bentuk, gerak, ataupun aspek lainnya tetapi tetap dalam konteks ciri khas dari daerah tersebut. Tari kreasi modern adalah tari yang tidak memiliki aturan tertentu, baik dalam bentuk gerak ataupun aspek lainnya. Tari kontemporer adalah tarian yang dibuat berdasarkan isu yang beredar pada waktu tertentu.

Bentuk karya tari kreasi dapat berupa bentuk tari tunggal, tari berpasangan, dan tari kelompok. Tari tunggal adalah karya tari yang diperagakan oleh seorang penari. Tari berpasangan adalah karya tari yang diperagakan oleh dua orang penari. Adapun tari kelompok adalah karya tari yang diperagakan oleh lebih dari dua penari.

(Sumber : Menuju Masyarakat Sejahtera Buku Tematik Terpadu Kurikulum 2013 Kelas VI.2018.Jakarta: Pusat Kurikulum dan Perbukuan, Balitbang, Kemendikbud)`;

const PASSAGE_MUSANG = `Musang yang Penasaran

Hutan adalah tempat yang indah dan penuh kehidupan. Banyak hewan kecil tinggal di sana dan bermain bersama setiap hari. Suatu pagi, seekor musang bernama Tipo dan sahabatnya, Tipi, melihat seorang anak perempuan datang ke hutan. Anak itu bernama Lala. Lala adalah seorang anak perempuan yang suka menggambar. Kedatangan Lala membuat Tipo dan Tipi menjadi penasaran. Mereka ingin tahu apa yang akan dilakukan Lala kali ini.
“Hei, lihat, anak perempuan itu datang lagi,” kata Tipo kepada Tipi, saat mereka melihat Lala berjalan menuju hutan.
“Apa dia akan menggambar lagi?” tanya Tipi. Dia melompat di dahan yang berbunga-bunga.
“Sepertinya iya.”
“Sekarang dia akan menggambar siapa?”
“Aku tidak tahu. Mungkin dia akan menggambar capung lagi.”
“Atau laba-laba?”
“Atau kita?!”
“Ha? Kita?!” Tipi kaget.
“Lihat, dia mendekat!” kata Tipo.
“Ah, aku malu kalau dia menggambar aku. Aku pulang saja!”
“Kenapa?”
“Aku pulang!” Tipi mulai berlari menjauhi Tipo.
“Hei, Tipi!” seru Tipo. Ia mengejar Tipi.
“Gambarnya bagus! Aku ingin dia menggambar kita!” Hati Tipo berbunga-bunga membayangkan Lala akan menggambarnya.
“Tapi aku malu! Aku tidak mau!”

(Sumber : Bahasa Indonesia Bergerak Bersama.2024.Jakarta:Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi, dengan perubahan)`;

const PASSAGE_DANAU_TOBA = `Danau Toba

Dahulu kala, hiduplah seorang petani miskin bernama Toba. Saat memancing, ia menangkap seekor ikan mas bersisik emas yang aneh. Ajaibnya, ikan itu berubah menjadi seorang wanita cantik. Wanita itu adalah jelmaan putri dewa yang dikutuk. Ia berterima kasih kepada Toba karena telah membebaskannya. Ia bersedia menikah dengan Toba, dengan satu syarat. Toba tidak boleh memberitahu siapa pun tentang asal usulnya sebagai ikan.

Toba setuju dan mereka pun menikah. Mereka dikaruniai seorang putra bernama Samosir. Samosir tumbuh menjadi anak yang pemalas dan nakal. Suatu hari, Samosir dimarahi ibunya karena tidak mau mengantarkan makanan untuk ayahnya di ladang. Namun, Samosir akhirnya mengantar makanan. Karena lapar, ia memakan sebagian bekal tersebut.

Toba yang kelaparan menjadi sangat marah saat mengetahui hal itu. Tanpa sadar, ia melanggar janjinya dengan berkata kepada Samosir, "Dasar anak ikan!". Samosir yang sedih mengadu kepada ibunya. Sang ibu, yang telah mendengar kutukan itu, menangis dan menyuruh Samosir berlari ke atas bukit.

Seketika, langit muram. Hujan turun sangat deras. Dari bekas pijakan kaki istri dan anak Toba, menyemburlah air yang sangat deras. Air menenggelamkan desa dan membentuk sebuah danau besar. Toba tenggelam dalam banjir itu. Danau itu kini dikenal sebagai Danau Toba. Pulau di tengahnya adalah Pulau Samosir.

Sumber: https://tinyurl.com/yfntph2a (dengan penyesuaian)`;

const PASSAGE_RUMAH_WORTEL = `Rumah Wortel

Elis adalah seekor kelinci. Ia sangat menyukai wortel. Suatu hari, Ayah membuat selada, tetapi wortelnya hanya sedikit. Elis kecewa. Kini, wortel sedang langka. Ibu sudah berusaha mencarinya. Elis juga mencari di mana-mana, tetapi tetap tidak menemukan wortel. Elis pun berpikir untuk menanam wortel sendiri di rumah.

Elis menanam sisa bonggol wortel. Ia rajin menyiram dan merawat tanaman itu setiap hari. Tanamannya tumbuh subur hingga berbunga. Saat tanaman dicabut, tidak ada umbi wortel yang bisa dipanen. Elis tidak menyerah. Ia mengumpulkan biji wortel dari sela-sela bunga, menjemur, lalu menanamnya. Namun, burung-burung memakan biji tersebut. Elis kemudian melindunginya dengan jaring, tetapi tikus tanah justru merusak akarnya.

Meski sedih, Elis tetap berusaha. Suatu saat, Elis melihat pemulung barang bekas lewat. Ia pun punya ide untuk menanam wortel di dalam pot dari barang bekas. Elis meletakkan pot-pot di lantai dalam rumah. Namun, ada masalah baru. Rumah Elis jadi penuh sesak. Tanaman juga tidak terkena sinar matahari. Akhirnya, Elis menggantung pot-pot di luar rumah. Tanaman wortel Elis tumbuh subur. Rumah Elis tampak unik dengan pot-pot yang menggantung. Berakit-rakit ke hulu, berenang-renang ke tepian. Saat panen wortel tiba, hasilnya pun melimpah. Elis merasa bangga karena tidak menyerah pada keadaan.

Sumber bacaan dan gambar: https://buku.kemendikdasmen.go.id/katalog/rumah-wortel karya Helga K. dengan penyesuaian.`;

const BINDO_PROVINSI_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Informasi Tersurat Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_CIBEUNYING,
    promptText: 'Objek apa yang ditemukan di titik pertama pencarian?',
    explanation:
      'Pada paragraf keempat disebutkan bahwa di titik pertama pencarian terlihat benda roda dua dengan dua kaca spion dan bau bensin, yang merujuk pada sepeda motor.',
    options: [
      { key: 'A', text: 'mobil', isCorrect: false },
      { key: 'B', text: 'sepeda', isCorrect: false },
      { key: 'C', text: 'angkong', isCorrect: false },
      { key: 'D', text: 'sepeda motor', isCorrect: true },
    ],
  },
  // Q2
  {
    subchapter: 'Perubahan Latar Teks',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_CIBEUNYING,
    promptText: 'Manakah perubahan latar pada teks tersebut?',
    explanation:
      'Latar waktu berubah dari Kamis malam pukul 20.00 WIB menjadi Jumat pagi, dan suasana berubah dari ketenangan malam menjadi warga sangat ketakutan dan mencekam.',
    options: [
      { key: 'A', text: 'Malam hari menjadi pagi hari.', isCorrect: true },
      { key: 'B', text: 'Jalan amblas menjadi tanah retak.', isCorrect: false },
      { key: 'C', text: 'Suasana tenang menjadi mencekam.', isCorrect: true },
    ],
  },
  // Q3
  {
    subchapter: 'Evaluasi Pendapat Tokoh',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    readingPassage: PASSAGE_CIBEUNYING,
    promptText: `Perhatikan tanggapan Fany dan Nafisa setelah membaca teks tersebut!
Fany : “Sebenarnya tanda-tanda akan terjadi bencana sudah ada. Masyarakat sekitar bisa mengantisipasinya dengan menyelamatkan benda-benda yang berharga. Dengan begitu, kerusakan-kerusakan dapat berkurang.”
Nafisa : “Bencana alam tidak dapat diprediksi kapan datangnya. Jadi, sudah pasti akan banyak kerusakan di mana-mana. Masyarakat hanya bisa berserah diri.”

Mengapa pendapat Fany lebih sesuai berdasarkan cerita tersebut daripada pendapat Nafisa?`,
    explanation:
      'Dalam teks sudah dijelaskan adanya tanda awal berupa jalan amblas dan retakan tanah, sehingga sikap siaga bencana sesuai pendapat Fany dapat mengurangi dampak buruk.',
    options: [
      { key: 'A', text: 'Nafisa menyadari bahwa masyarakat hanya bisa pasrah apabila terjadi bencana alam.', isCorrect: false },
      { key: 'B', text: 'Fany memahami bahwa dengan sikap siaga bencana, dapat mengurangi dampak buruk bencana alam.', isCorrect: true },
      { key: 'C', text: 'Fany mengetahui bahwa dengan menyelamatkan benda berharga, tidak terjadi kerugian akibat bencana.', isCorrect: false },
      { key: 'D', text: 'Nafisa meyakini bahwa bencana alam pasti menimbulkan kerusakan sehingga masyarakat harus menerimanya.', isCorrect: false },
    ],
  },
  // Q4
  {
    subchapter: 'Kosakata Khusus',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MAGGOT,
    promptText: 'Manakah yang merupakan kosakata khusus di bidang pertanian?',
    explanation:
      'Pupuk organik dan tanah humus merupakan kosakata khusus yang lazim digunakan dalam bidang pertanian untuk menyuburkan tanaman.',
    options: [
      { key: 'A', text: 'sampah anorganik', isCorrect: false },
      { key: 'B', text: 'pupuk organik', isCorrect: true },
      { key: 'C', text: 'tanah humus', isCorrect: true },
    ],
  },
  // Q5
  {
    subchapter: 'Makna Ungkapan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_MAGGOT,
    promptText: 'Apa makna ungkapan yang bercetak tebal dalam teks laporan tersebut? (“sekali mendayung, dua tiga pulau terlampaui”)',
    explanation:
      'Ungkapan "sekali mendayung, dua tiga pulau terlampaui" berarti melakukan satu kegiatan yang sekaligus memberikan beberapa hasil atau banyak manfaat.',
    options: [
      { key: 'A', text: 'melakukan kegiatan dengan tenaga yang sangat besar', isCorrect: false },
      { key: 'B', text: 'melakukan satu kegiatan yang memberi banyak manfaat', isCorrect: true },
      { key: 'C', text: 'melakukan kegiatan di beberapa tempat secara bersamaan', isCorrect: false },
      { key: 'D', text: 'melakukan kegiatan secara berulang-ulang dalam waktu lama', isCorrect: false },
    ],
  },
  // Q6
  {
    subchapter: 'Kesesuaian Pernyataan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MAGGOT,
    promptText: 'Manakah pernyataan berikut yang sesuai dengan teks tersebut? Tentukan benar atau salah untuk setiap pernyataan berikut!',
    explanation:
      'Pengolahan dengan maggot mengurangi sampah sekaligus menghasilkan pupuk organik dan mengurangi bau tidak sedap (lingkungan mengalami perubahan).',
    categoryItems: [
      {
        itemText: 'Pengelolaan sampah menggunakan maggot dapat mengurangi jumlah sampah sekaligus menghasilkan pupuk organik.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Selama proses pengolahan, kondisi lingkungan di sekitar tempat pengelolaan tidak mengalami perubahan yang berarti.',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'Pemanfaatan maggot membuat sampah organik memiliki nilai guna bagi lingkungan.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q7
  {
    subchapter: 'Kosakata Umum',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_PIDATO_MEMBACA,
    promptText: 'Berdasarkan teks pidato tersebut, manakah yang merupakan kosakata umum?',
    explanation:
      'Kata "buku" (mencakup komik, buku cerita, cerpen, majalah) dan "gawai" (mencakup laptop, smartphone, tablet) merupakan kosakata umum (hipernim).',
    options: [
      { key: 'A', text: 'buku', isCorrect: true },
      { key: 'B', text: 'komik', isCorrect: false },
      { key: 'C', text: 'gawai', isCorrect: true },
    ],
  },
  // Q8
  {
    subchapter: 'Makna Ungkapan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_PIDATO_MEMBACA,
    promptText: 'Apa makna ungkapan yang dicetak tebal pada teks pidato tersebut? (“ujung tombak”)',
    explanation:
      'Ungkapan "ujung tombak" bermakna pihak atau kelompok yang berada di barisan depan dan berperan sebagai penggerak utama.',
    options: [
      { key: 'A', text: 'pemimpin hebat yang bekerja keras di balik layar tanpa terlihat', isCorrect: false },
      { key: 'B', text: 'seseorang yang memimpin sebuah kelompok agar bisa bekerja sama', isCorrect: false },
      { key: 'C', text: 'kelompok yang berada di baris depan dan menjadi penggerak utama', isCorrect: true },
      { key: 'D', text: 'kelompok terdepan yang bekerja sama untuk mendapatkan keuntungan', isCorrect: false },
    ],
  },
  // Q9
  {
    subchapter: 'Kesesuaian Informasi',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_PIDATO_MEMBACA,
    promptText: `Yema : “Rendahnya minat baca disebabkan oleh generasi muda yang menguasai teknologi seperti gawai.”
Alea : “Jika minat baca generasi muda meningkat maka bangsa Indonesia akan menjadi bangsa yang maju.”

Perhatikan pernyataan Yema dan Alea berikut!
Dari kedua pernyataan tersebut, manakah yang sesuai dengan informasi dalam teks?`,
    explanation:
      'Paragraf terakhir pidato menegaskan bahwa generasi muda yang gemar membaca dan berwawasan luas menjadi ujung tombak majunya sebuah bangsa, sesuai pernyataan Alea.',
    options: [
      { key: 'A', text: 'pernyataanYema karena mencari informasi melalui gawai akan lebih cepat', isCorrect: false },
      { key: 'B', text: 'pernyataan Alea karena generasi muda berwawasan luas dan menguasai teknologi', isCorrect: false },
      { key: 'C', text: 'pernyataan Yema karena dengan gawai, informasi dapat diperoleh tanpa membaca buku', isCorrect: false },
      { key: 'D', text: 'peryataan Alea karena generasi muda yang berwawasan luas dapat memajukan bangsa', isCorrect: true },
    ],
  },
  // Q10
  {
    subchapter: 'Makna Ungkapan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SURAT_VINA,
    promptText: 'Apa makna ungkapan yang dicetak tebal pada teks surat tersebut? (“naik pitam”)',
    explanation:
      'Ungkapan "naik pitam" berarti sangat marah atau tersulut amarah.',
    options: [
      { key: 'A', text: 'cuek', isCorrect: false },
      { key: 'B', text: 'marah', isCorrect: true },
      { key: 'C', text: 'kecewa', isCorrect: false },
      { key: 'D', text: 'khawatir', isCorrect: false },
    ],
  },
  // Q11
  {
    subchapter: 'Peristiwa dalam Teks',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SURAT_VINA,
    promptText: 'Apa peristiwa yang terjadi berdasarkan isi teks surat tersebut?',
    explanation:
      'Keluarga Vina (Vina, Dito, Kakek, dan Nenek) berkebun bersama setiap akhir pekan dan memetik sayuran hasil kebun seperti sawi, bayam, dan tomat untuk dimasak.',
    options: [
      { key: 'A', text: 'Ayam tetangga sering masuk ke rumah nenek untuk mencari makan.', isCorrect: false },
      { key: 'B', text: 'Keluarga Vina bekerja sama dalam berkebun dan memanen hasilnya.', isCorrect: true },
      { key: 'C', text: 'Keluarga Vina sering mengonsumsi sayur hasil panen kebun mereka.', isCorrect: true },
    ],
  },
  // Q12
  {
    subchapter: 'Relevansi Teks',
    questionType: 'kategorisasi',
    difficulty: 'sulit',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SURAT_VINA,
    promptText: 'Apa contoh peristiwa dalam kehidupan sehari-hari yang relevan dengan teks surat tersebut? Tentukan sesuai atau tidak sesuai untuk setiap pernyataan berikut!',
    explanation:
      'Vina tinggal bersama kakek-nenek di Yogyakarta karena ibunya di Jakarta, mereka menanam tanaman bermanfaat di rumah, dan dalam suratnya Vina serta Dito merasa bahagia (bukan sedih).',
    categoryItems: [
      {
        itemText: 'Cika tinggal bersama paman karena ayah dan ibunya bekerja di luar kota.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Budi dan kakeknya menanam lidah buaya untuk persediaan obat luka bakar ringan.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Janu merasa sedih karena orang tuanya pergi ke luar negeri.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Q13
  {
    subchapter: 'Ringkasan Teks',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SUPERFLU,
    imageUrl: '/assets/tka_provinsi_2026/bindo/superflu.png',
    promptText: 'Manakah ringkasan yang tepat berdasarkan teks tersebut?',
    explanation:
      'Pilihan C merangkum seluruh gagasan penting ketiga paragraf secara akurat: virus hasil mutasi dengan gejala berat, interaksi manusia-hewan membentuk virus baru, dan pencegahan melalui hidup bersih serta menjaga jarak aman.',
    options: [
      {
        key: 'A',
        text: 'Sistem imun akan sulit mendeteksi superflu karena karakteristik virusnya yang kuat. Kombinasi virus flu hewan dan manusia sangat membahayakan kesehatan masyarakat. Lingkungan yang bersih membantu menjaga ketahanan tubuh dalam menghadapi wabah.',
        isCorrect: false,
      },
      {
        key: 'B',
        text: 'Gejala superflu lebih berat dan membutuhkan waktu penyembuhan yang lama. Virus ini berpindah dari hewan ke manusia lalu bergabung menjadi jenis baru. Lingkungan kotor dengan sanitasi buruk dapat mempercepat mutasi virus mematikan.',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Superflu adalah virus hasil mutasi dengan gejala yang berat. Interaksi antara manusia dan hewan ternak menciptakan jenis virus baru. Sehingga penerapan hidup bersih dan menjaga jarak aman dapat mencegah virus ini.',
        isCorrect: true,
      },
      {
        key: 'D',
        text: 'Mutasi genetik yang cepat membuat penyakit ini mematikan dan sulit disembuhkan. Virus babi berpindah ke manusia dan menciptakan jenis antibodi baru. Sirkulasi udara juga harus dijaga agar virus tidak mudah berkembang biak.',
        isCorrect: false,
      },
    ],
  },
  // Q14
  {
    subchapter: 'Perubahan dalam Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_SUPERFLU,
    imageUrl: '/assets/tka_provinsi_2026/bindo/superflu.png',
    promptText: 'Perubahan apa yang terjadi pada teks bacaan tersebut?',
    explanation:
      'Paragraf pertama menyatakan bahwa virus flu berubah bentuk dengan cepat sehingga menjadi lebih kuat dan sulit dilawan tubuh manusia.',
    options: [
      { key: 'A', text: 'Virus bermutasi cepat sehingga menjadi lebih kuat dan sulit dikenali imun.', isCorrect: true },
      { key: 'B', text: 'Virus berpindah ke hewan ternak sehingga sistem imun hewan menjadi lemah.', isCorrect: false },
      { key: 'C', text: 'Virus berubah warna karena sanitasi buruk dan sirkulasi udara yang tidak terjaga.', isCorrect: false },
      { key: 'D', text: 'Virus berubah menjadi antibodi baru untuk membantu manusia melawan gejala flu.', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Tanggapan & Solusi Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_SUPERFLU,
    imageUrl: '/assets/tka_provinsi_2026/bindo/superflu.png',
    promptText: 'Apa yang sebaiknya kamu lakukan jika di sekitarmu ada yang terjangkit virus seperti teks tersebut?',
    explanation:
      'Berdasarkan paragraf ketiga teks, langkah pencegahannya ialah menjaga kebersihan diri dan lingkungan serta menjaga jarak aman dari hewan sakit.',
    options: [
      { key: 'A', text: 'Segera beri vaksin pada unggas agar virus tidak bermutasi dalam hewan.', isCorrect: false },
      { key: 'B', text: 'Terapkan hidup bersih dan jaga sanitasi agar virus tidak berkembang biak.', isCorrect: true },
      { key: 'C', text: 'Jaga jarak aman dengan hewan sakit guna memutus rantai penyebaran virus.', isCorrect: true },
    ],
  },
  // Q16
  {
    subchapter: 'Informasi Sesuai Teks',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_CUCI_TANGAN,
    imageUrl: '/assets/tka_provinsi_2026/bindo/cuci_tangan.png',
    promptText: 'Manakah informasi yang sesuai berdasarkan teks tersebut?',
    explanation:
      'Langkah 4 menjelaskan menggosok sela-sela jari untuk mengangkat kuman, dan langkah 7 menjelaskan menggosok ujung jari agar kuman di ujung jari dan kuku terangkat.',
    options: [
      { key: 'A', text: 'Sabun berfungsi membunuh semua kuman sehingga langkah menggosok tangan tidak terlalu penting.', isCorrect: false },
      { key: 'B', text: 'Menggosok sela-sela jari diperlukan karena bagian tersebut sering menjadi tempat kuman.', isCorrect: true },
      { key: 'C', text: 'Membersihkan ujung jari dan kuku membantu mengurangi kuman yang sulit terlihat.', isCorrect: true },
    ],
  },
  // Q17
  {
    subchapter: 'Amanat Teks',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_CUCI_TANGAN,
    imageUrl: '/assets/tka_provinsi_2026/bindo/cuci_tangan.png',
    promptText: 'Amanat apa yang kamu dapatkan berdasarkan teks tersebut?',
    explanation:
      'Teks mengajak kita mencuci tangan dengan delapan langkah yang benar secara rutin untuk mencegah penyebaran kuman dan penyakit.',
    options: [
      { key: 'A', text: 'Kita hendaknya mencuci tangan menggunakan sabun hanya saat beraktivitas berat.', isCorrect: false },
      { key: 'B', text: 'Kita seharusnya mencuci tangan hanya jika tangan terlihat kotor agar tidak boros air.', isCorrect: false },
      { key: 'C', text: 'Kita perlu mencuci tangan sesekali saja selama tangan tidak menyentuh benda kotor.', isCorrect: false },
      { key: 'D', text: 'Kita sebaiknya mencuci tangan dengan langkah yang benar untuk mencegah penyakit.', isCorrect: true },
    ],
  },
  // Q18
  {
    subchapter: 'Kesesuaian Peristiwa',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_CUCI_TANGAN,
    imageUrl: '/assets/tka_provinsi_2026/bindo/cuci_tangan.png',
    promptText: `Peristiwa manakah yang sesuai dengan teks tersebut?
Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut!`,
    explanation:
      'Membilas hingga bersih (langkah 8) dan membasahi tangan serta memakai sabun (langkah 1–2) sesuai petunjuk, sedangkan melewatkan menggosok sela jari melanggar langkah 4.',
    categoryItems: [
      {
        itemText: 'Selesai cuci tangan, Rafa membilas dengan air mengalir hingga tidak ada sisa sabun.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Sebelum makan, Doni melewatkan langkah menggosok sela-sela jari karena ia merasa bagian itu sudah bersih.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Setelah bermain di halaman, Siti membasahi kedua tangannya dengan air mengalir dan sabun secukupnya.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Q19
  {
    subchapter: 'Informasi Tersurat',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_TARIAN,
    promptText: 'Informasi apa yang sesuai dengan teks tersebut?',
    explanation:
      'Pada teks disebutkan tari kontemporer dibuat berdasarkan isu waktu tertentu dan tari kelompok diperagakan lebih dari dua penari, sedangkan tari kreasi daerah justru mengalami perubahan dari tari tradisi.',
    options: [
      { key: 'A', text: 'Tari kreasi daerah/tradisional tidak mengalami perubahan dari tari tradisi, baik bentuk, gerak, ataupun aspek lainnya.', isCorrect: false },
      { key: 'B', text: 'Tari kontemporer dibuat berdasarkan isu yang beredar pada waktu tertentu.', isCorrect: true },
      { key: 'C', text: 'Tari kelompok diperagakan oleh lebih dari dua penari.', isCorrect: true },
    ],
  },
  // Q20
  {
    subchapter: 'Bagan Alur Informasi',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    readingPassage: PASSAGE_TARIAN,
    promptText: 'Manakah bagan alur yang paling sesuai untuk menggambarkan informasi sesuai teks?',
    explanation:
      'Paragraf 1 membahas pengertian tari kreasi, paragraf 2 membahas jenis tari kreasi, dan paragraf 3 membahas bentuk karya tari kreasi.',
    options: [
      { key: 'A', text: 'Pengertian tari kreasi → Jenis tari kreasi → Contoh tari kreasi', isCorrect: false },
      { key: 'B', text: 'Pengertian tari kreasi → Bentuk karya tari kreasi → Jenis tari kreasi', isCorrect: false },
      { key: 'C', text: 'Pengertian tari kreasi → Jenis tari kreasi → Bentuk karya tari kreasi', isCorrect: true },
      { key: 'D', text: 'Pengertian tari kreasi → Bentuk karya tari kreasi → Contoh tari kreasi', isCorrect: false },
    ],
  },
  // Q21
  {
    subchapter: 'Ide Pokok Paragraf',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_TARIAN,
    promptText: 'Apa ide pokok paragraf kedua dalam teks di atas?',
    explanation:
      'Kalimat utama paragraf kedua terletak di awal paragraf: "Ada tiga jenis tari kreasi yaitu tari kreasi daerah/tradisional, tari kreasi modern, dan tari kreasi kontemporer."',
    options: [
      { key: 'A', text: 'Ada tiga jenis tari kreasi yaitu tari kreasi tradisional, tari kreasi modern, dan tari kreasi kontemporer.', isCorrect: true },
      { key: 'B', text: 'Indonesia kaya akan budaya di antaranya karya tari.', isCorrect: false },
      { key: 'C', text: 'Bentuk karya tari kreasi.', isCorrect: false },
      { key: 'D', text: 'Jenis - jenis tari kreasi.', isCorrect: false },
    ],
  },
  // Q22
  {
    subchapter: 'Alasan Peristiwa Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MUSANG,
    promptText: `Mengapa Tipi berlari menjauhi Tipo?
Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut!`,
    explanation:
      'Tipi berkata dirinya malu kalau Lala menggambar dirinya dan ingin pulang saja, bukan karena takut ditangkap Lala.',
    categoryItems: [
      {
        itemText: 'Tipi merasa malu jika dirinya dijadikan objek gambar oleh Lala.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Tipi merasa takut akan ditangkap oleh Lala.',
        correctCategory: 'Tidak Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
      {
        itemText: 'Tipi ingin pulang.',
        correctCategory: 'Sesuai',
        availableCategories: ['Sesuai', 'Tidak Sesuai'],
      },
    ],
  },
  // Q23
  {
    subchapter: 'Amanat Cerita',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_MUSANG,
    promptText: 'Apa amanat dari cerita “Musang yang Penasaran” tersebut?',
    explanation:
      'Sikap Tipo yang percaya diri menjadi teladan bahwa kita perlu percaya diri dan tidak malu menjadi diri sendiri.',
    options: [
      { key: 'A', text: 'Rasa malu membuat kita tidak perlu berinteraksi dengan orang lain.', isCorrect: false },
      { key: 'B', text: 'Kita harus selalu menghindari manusia yang datang ke hutan.', isCorrect: false },
      { key: 'C', text: 'Hewan sebaiknya bersembunyi saat ada manusia datang.', isCorrect: false },
      { key: 'D', text: 'Kita perlu percaya diri dan tidak malu menjadi diri sendiri.', isCorrect: true },
    ],
  },
  // Q24
  {
    subchapter: 'Suasana Hati Tokoh',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_MUSANG,
    promptText: `Berdasarkan teks bacaan tersebut, bagaimanakah suasana hati yang dialami oleh Tipo?
Tentukan Benar atau Salah!`,
    explanation:
      'Tipo merasa percaya diri dan hatinya berbunga-bunga membayangkan Lala akan menggambar mereka, tidak merasa takut.',
    categoryItems: [
      { itemText: 'Takut', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Percaya diri', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Berbunga-bunga', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q25
  {
    subchapter: 'Reaksi Tokoh',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_DANAU_TOBA,
    promptText: `Bagaimana reaksi Ibu Samosir setelah mengetahui Toba melanggar janjinya?
Tentukan Setuju atau Tidak Setuju untuk setiap pernyataan berikut berdasarkan teks!`,
    explanation:
      'Ibu Samosir menangis mendengar kutukan dan menyuruh Samosir berlari ke atas bukit. Air menyembur dari bekas pijakan kaki istri dan anak Toba secara alami saat bencana terjadi, bukan disemburkan langsung oleh Ibu Samosir.',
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
  // Q26
  {
    subchapter: 'Ikhtisar Cerita',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    readingPassage: PASSAGE_DANAU_TOBA,
    promptText: 'Apa ikhtisar cerita tersebut?',
    explanation:
      'Pilihan C menyajikan rangkaian peristiwa inti cerita secara lengkap dan runtut: syarat pernikahan Toba, sikap Samosir yang memakan bekal, Toba marah dan melanggar janji, Samosir mengadu, hingga terjadinya Danau Toba serta Pulau Samosir.',
    options: [
      {
        key: 'A',
        text: 'Toba seorang petani miskin yang menikahi wanita cantik, putri dewa yang berwujud ikan mas karena dikutuk. Mereka memiliki anak bernama Samosir yang pemalas dan berbuat nakal. Suatu hari, Samosir mengadu kepada ibunya tentang perkataan ayahnya. Ayahnya mengatakan bahwa Samosir adalah anak ikan. Seketika turun hujan deras dan menyemburlah air dari bekas pijakan kaki lalu terbentuk Danau Toba dan Pulau Samosir.',
        isCorrect: false,
      },
      {
        key: 'B',
        text: 'Toba petani miskin menikahi wanita cantik putri dewa yang berwujud ikan mas karena dikutuk. Mereka memiliki anak bernama Samosir yang pemalas dan berbuat nakal. Samosir awalnya tidak mau mengantar makanan. Suatu hari, Samosir mengadu kepada ibunya. Ibunya menyuruh Samosir lari ke atas bukit. Hujan deras turun dan menyemburlah air dari bekas pijakan kaki istri dan anak lalu terbentuk Danau Toba dan Pulau Samosir.',
        isCorrect: false,
      },
      {
        key: 'C',
        text: 'Toba si petani miskin menikahi wanita cantik jelmaan putri dewa yang dikutuk menjadi ikan mas dengan syarat tidak melanggar janji. Mereka memiliki anak bernama Samosir yang malas dan nakal. Suatu hari, Toba marah karena makanannya sebagian dimakan anaknya. Toba pun melanggar janji. Samosir mengadu kepada ibunya. Seketika hujan deras turun, desa tenggelam, dan terbentuklah Danau Toba serta Pulau Samosir.',
        isCorrect: true,
      },
      {
        key: 'D',
        text: 'Seorang petani miskin bernama Toba menikahi wanita cantik yang berwujud ikan mas karena dikutuk. Wanita itu adalah putri dewa. Mereka memiliki anak yang pemalas dan berbuat nakal. Suatu hari, Samosir mengantar makanan kepada ayahnya. Ayahnya mengatakan Samosir adalah anak ikan lalu seketika langit muram, turun hujan yang deras dan menyemburlah air dari kaki istri Toba lalu terbentuk Danau Toba dan Pulau Samosir.',
        isCorrect: false,
      },
    ],
  },
  // Q27
  {
    subchapter: 'Empati & Penyesalan Tokoh',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_DANAU_TOBA,
    promptText: 'Jika kamu menjadi Toba, bagaimana perasaanmu setelah mengetahui akibat melanggar janji?',
    explanation:
      'Melanggar janji yang berakibat tenggelamnya desa menimbulkan rasa penyesalan yang mendalam.',
    options: [
      { key: 'A', text: 'Aku akan menyesal atas kesalahan karena telah menyebabkan desa tenggelam.', isCorrect: true },
      { key: 'B', text: 'Aku merasa biasa saja, karena hal itu wajar dilakukan kepada anak yang nakal.', isCorrect: false },
      { key: 'C', text: 'Aku akan tetap marah kepada Toba yang telah memakan sebagian makananku.', isCorrect: false },
      { key: 'D', text: 'Aku akan merasa kesal pada keadaan yang mengharuskan aku melanggar janji.', isCorrect: false },
    ],
  },
  // Q28
  {
    subchapter: 'Identifikasi Masalah Cerita',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    readingPassage: PASSAGE_RUMAH_WORTEL,
    imageUrl: '/assets/tka_provinsi_2026/bindo/rumah_wortel.png',
    promptText: `Apa saja masalah yang dialami Elis saat menanam wortel?
Tentukan Setuju atau Tidak Setuju untuk setiap pernyataan berikut berdasarkan teks!`,
    explanation:
      'Masalah yang dihadapi Elis antara lain burung memakan biji wortel dan tikus tanah merusak akar, sedangkan pot yang tidak terkena matahari adalah saat diletakkan di lantai dalam rumah, bukan pot gantung di luar rumah.',
    categoryItems: [
      { itemText: 'Burung-burung memakan biji wortel.', correctCategory: 'Setuju', availableCategories: ['Setuju', 'Tidak Setuju'] },
      { itemText: 'Tikus tanah merusak akar wortel.', correctCategory: 'Setuju', availableCategories: ['Setuju', 'Tidak Setuju'] },
      { itemText: 'Pot gantung tidak terkena sinar matahari.', correctCategory: 'Tidak Setuju', availableCategories: ['Setuju', 'Tidak Setuju'] },
    ],
  },
  // Q29
  {
    subchapter: 'Nilai Keteladanan Tokoh',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    readingPassage: PASSAGE_RUMAH_WORTEL,
    imageUrl: '/assets/tka_provinsi_2026/bindo/rumah_wortel.png',
    promptText: 'Apa nilai keteladanan dari tokoh Elis?',
    explanation:
      'Elis tetap pantang menyerah meski gagal berkali-kali, rajin menyiram dan merawat tanaman, serta kreatif memanfaatkan pot dari barang bekas.',
    options: [
      { key: 'A', text: 'Elis memiliki sikap pantang menyerah.', isCorrect: true },
      { key: 'B', text: 'Elis selalu mengandalkan ayah dan ibunya.', isCorrect: false },
      { key: 'C', text: 'Elis rajin dan kreatif dalam mewujudkan tujuan.', isCorrect: true },
    ],
  },
  // Q30
  {
    subchapter: 'Makna Peribahasa',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    readingPassage: PASSAGE_RUMAH_WORTEL,
    imageUrl: '/assets/tka_provinsi_2026/bindo/rumah_wortel.png',
    promptText: 'Apa makna peribahasa yang bercetak tebal pada teks? (“Berakit-rakit ke hulu, berenang-renang ke tepian.”)',
    explanation:
      'Peribahasa "Berakit-rakit ke hulu, berenang-renang ke tepian" bermakna bahwa kesuksesan atau kebahagiaan di kemudian hari dapat diraih melalui kerja keras dan ketekunan menghadapi kesulitan.',
    options: [
      { key: 'A', text: 'Bersakit-sakit selalu akan mengubah keadaan menjadi impian nyata meskipun tanpa perjuangan.', isCorrect: false },
      { key: 'B', text: 'Bersenang-senang dan menunggu keadaan membaik adalah kunci keberhasilan dalam kehidupan.', isCorrect: false },
      { key: 'C', text: 'Tujuan akan selalu tercapai dengan mengandalkan angan-angan agar kelak bisa bersenang-senang.', isCorrect: false },
      { key: 'D', text: 'Kesuksesan dapat dicapai dengan rela berjuang dan bekerja keras dalam mengatasi kesulitan.', isCorrect: true },
    ],
  },
];

// ============================================================================
// PAKET 2: MATEMATIKA TPM 3 TAHUN PELAJARAN 2025/2026 PAKET 1 (30 SOAL)
// ============================================================================

const MTK_PROVINSI_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Pecahan Senilai',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q1_pecahan.png',
    promptText: 'Perhatikan gambar berikut!\nPecahan senilai dari bagian yang diarsir pada gambar tersebut adalah ....',
    explanation:
      'Terdapat 6 segitiga kecil yang diarsir dari keseluruhan 16 segitiga sama besar sehingga bernilai 6/16.',
    options: [
      { key: 'A', text: '6/16', isCorrect: true },
      { key: 'B', text: '6/10', isCorrect: false },
      { key: 'C', text: '5/8', isCorrect: false },
      { key: 'D', text: '10/6', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Mengurutkan Pecahan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    supportingTable: {
      headers: ['No', 'Nama Ibu', 'Berat Badan Bayi'],
      rows: [
        ['1', 'Soraya', '2,8 kg'],
        ['2', 'Husna', '3 3/10 kg'],
        ['3', 'Lusi', '13/4 kg'],
      ],
    },
    promptText: `Data kelahiran di Puskesmas Bugar pada 2 Februari 2026 sebagai berikut:
Data tersebut diurutkan dari yang berat bayi teringan.
Berdasarkan data tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Soraya = 2,80 kg; Lusi = 13/4 = 3,25 kg; Husna = 3 3/10 = 3,30 kg. Urutan dari teringan adalah Soraya, Lusi, dan Husna.',
    categoryItems: [
      { itemText: 'Urutan pertama adalah bayi milik Ibu Lusi.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Bayi Ibu Husna paling berat dibandingkan bayi lainnya.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      {
        itemText: 'Urutan bayi dari berat badan paling ringan adalah bayi milik Ibu Soraya, Ibu Lusi, dan Ibu Husna.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q3
  {
    subchapter: 'Pecahan Sederhana',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: 'Bentuk pecahan sederhana dari 0,6 adalah ....',
    explanation: '0,6 = 6/10, disederhanakan dengan membagi pembilang dan penyebut dengan 2 menjadi 3/5.',
    options: [
      { key: 'A', text: '17/25', isCorrect: false },
      { key: 'B', text: '4/6', isCorrect: false },
      { key: 'C', text: '13/20', isCorrect: false },
      { key: 'D', text: '3/5', isCorrect: true },
    ],
  },
  // Q4
  {
    subchapter: 'Aritmetika Sosial',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: `Bu Devi membeli 10 pcs pensil dengan harga Rp25.000,00 dan 8 pcs pulpen dengan harga Rp40.000,00. Masing-masing alat tulis dijual kembali dengan keuntungan Rp500,00/pcs.

Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Harga beli pensil = Rp2.500/pcs sehingga dijual Rp3.000/pcs. Harga beli pulpen = Rp5.000/pcs sehingga dijual Rp5.500/pcs. Total keuntungan = (10 + 8) × Rp500 = Rp9.000,00.',
    options: [
      { key: 'A', text: 'Pensil dijual dengan harga Rp2.500,00 per pcs.', isCorrect: false },
      { key: 'B', text: 'Pulpen dijual dengan harga Rp5.500,00 per pcs.', isCorrect: true },
      { key: 'C', text: 'Pensil dan pulpen terjual habis dan Bu Devi mendapat keuntungan Rp9.000,00.', isCorrect: true },
    ],
  },
  // Q5
  {
    subchapter: 'Operasi Hitung Bilangan Cacah',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q5_alat_tulis.png',
    promptText: `Mita berbelanja beberapa alat tulis di koperasi sekolah. Daftar harga alat tulis di koperasi sekolah seperti pada gambar.
Mita membeli 1 set krayon dan 4 eksemplar buku tulis. Mita membawa uang tiga lembar sepuluh ribuan dan dua lembar lima ribuan.
Uang kembalian yang diterima Mita adalah ....`,
    explanation:
      'Total belanja = Rp12.500 + (4 × Rp4.500) = Rp12.500 + Rp18.000 = Rp30.500. Uang Mita = (3 × Rp10.000) + (2 × Rp5.000) = Rp40.000. Kembalian = Rp40.000 − Rp30.500 = Rp9.500,00.',
    options: [
      { key: 'A', text: 'Rp30.500,00', isCorrect: false },
      { key: 'B', text: 'Rp23.000,00', isCorrect: false },
      { key: 'C', text: 'Rp9.500,00', isCorrect: true },
      { key: 'D', text: 'Rp4.500,00', isCorrect: false },
    ],
  },
  // Q6
  {
    subchapter: 'Operasi Hitung Campuran Pecahan & Desimal',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: 'Hasil dari 8 − 1/4 + 0,05 × 6 adalah ....',
    explanation: 'Perkalian didahulukan: 0,05 × 6 = 0,30. Kemudian 8 − 0,25 + 0,30 = 8,05.',
    options: [
      { key: 'A', text: '5,80', isCorrect: false },
      { key: 'B', text: '7,45', isCorrect: false },
      { key: 'C', text: '8,05', isCorrect: true },
      { key: 'D', text: '8,50', isCorrect: false },
    ],
  },
  // Q7
  {
    subchapter: 'Operasi Hitung Pecahan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: `Bu Ani mempunyai persediaan 3/4 kg tepung terigu. Ia membeli 1/2 kg tepung terigu. Tepung tersebut digunakan untuk membuat 2 loyang kue masing-masing 3/8 kg. Sisa tepung kemudian disimpan ke dua toples sama banyak. Setiap toples berisi ... kg tepung terigu.`,
    explanation: 'Persediaan = 3/4 + 1/2 = 5/4 kg. Terpakai = 2 × 3/8 = 3/4 kg. Sisa = 5/4 − 3/4 = 1/2 kg. Dibagi 2 toples menjadi (1/2) : 2 = 1/4 kg.',
    options: [
      { key: 'A', text: '1/4', isCorrect: true },
      { key: 'B', text: '1/2', isCorrect: false },
      { key: 'C', text: '5/8', isCorrect: false },
      { key: 'D', text: '7/16', isCorrect: false },
    ],
  },
  // Q8
  {
    subchapter: 'Pola Bilangan & Bangun',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q8_pola_f.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Banyak lingkaran biru pada Pola ke-n = 4n (Pola 5 = 20, Pola 7 = 28; jumlah = 48). Banyak jajar genjang merah pada Pola ke-n = 3n (Pola 5 = 15, Pola 7 = 21; selisih jajar genjang Pola 7 dan Pola 5 = 6).',
    options: [
      { key: 'A', text: 'Banyak lingkaran pada pola ke-5 dan pola ke-7 ada 48 buah.', isCorrect: true },
      { key: 'B', text: 'Selisih antara jajar genjang pada pola ke-5 dan lingkaran pada pola ke-7 adalah 9 buah.', isCorrect: false },
      { key: 'C', text: 'Selisih jajar genjang pada pola 5 dan pola ke-7 adalah 6 buah.', isCorrect: true },
    ],
  },
  // Q9
  {
    subchapter: 'KPK dalam Kehidupan Sehari-hari',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    supportingTable: {
      headers: ['No', 'Distributor', 'Keterangan'],
      rows: [
        ['1.', 'Bahan makanan pokok', 'Pengiriman setiap 6 hari sekali'],
        ['2.', 'Air mineral', 'Pengiriman setiap 7 hari sekali'],
        ['3.', 'Obat-obatan', 'Pengiriman setiap 12 hari sekali'],
      ],
    },
    promptText: `Toko Maju menerima kiriman barang dari beberapa distributor. Jadwal pengiriman barang sebagai berikut:
Toko tersebut menerima kiriman ketiga jenis barang bersamaan pertama kali tanggal 15 Januari 2026. Toko tersebut menerima kiriman ketiga jenis barang bersamaan kedua kali tanggal ....`,
    explanation:
      'KPK dari 6, 7, dan 12 adalah 84 hari. Tahun 2026 bukan tahun kabisat (Februari = 28 hari): 15 Jan + 84 hari = 9 April 2026.',
    options: [
      { key: 'A', text: '10 April 2026', isCorrect: false },
      { key: 'B', text: '9 April 2026', isCorrect: true },
      { key: 'C', text: '8 April 2026', isCorrect: false },
      { key: 'D', text: '7 April 2026', isCorrect: false },
    ],
  },
  // Q10
  {
    subchapter: 'Sifat Bangun Datar',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q10_jajar_genjang.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan gambar tersebut, tentukan benar atau salah sifat-sifat bangun datar pada pernyataan berikut!`,
    explanation:
      'Bangun tersebut adalah jajar genjang: memiliki dua pasang sisi sejajar yang tidak sama panjang, kedua diagonal berpotongan tidak tegak lurus, serta sudut yang berhadapan sama besar.',
    categoryItems: [
      { itemText: 'Memiliki dua pasang sisi sejajar tidak sama panjang.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Kedua diagonal saling berpotongan tidak tegak lurus.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Sudut yang berhadapan tidak sama besar.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q11
  {
    subchapter: 'Ciri Bangun Datar',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q11_puzzle_kereta.png',
    promptText: `Indra sedang bermain puzzle bangun datar berbentuk kereta seperti pada gambar.
Bangun datar terakhir yang dipasang Indra memiliki sifat-sifat sebagai berikut: memiliki empat sisi dan empat sudut, memiliki dua diagonal yang saling berpotongan dan sama panjang, jumlah sudut yang berdekatan diantara dua sisi sejajar adalah 180°, dan memiliki sepasang sisi berhadapan yang sejajar. Berdasarkan ilustrasi tersebut, bangun datar yang dimaksud adalah .... (Pilih semua jawaban yang benar!)`,
    explanation:
      'Ciri-ciri tersebut adalah sifat trapesium sama kaki. Pada gambar puzzle kereta, bangun nomor 1, 3, 4, dan 15 berbentuk trapesium sama kaki, sedangkan nomor 5 adalah persegi panjang.',
    options: [
      { key: 'A', text: 'Bangun nomor 3, 4, dan 5', isCorrect: false },
      { key: 'B', text: 'Bangun nomor 1, 3, dan 4', isCorrect: true },
      { key: 'C', text: 'Bangun nomor 1, 3, dan 15', isCorrect: true },
    ],
  },
  // Q12
  {
    subchapter: 'Visualisasi Spasial Kubus',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q12_kubus.png',
    promptText: `Amin menumpuk kubus-kubus kecil seperti pada gambar berikut:
Tumpukan kubus divisualisasikan dari depan dan samping kanan tampak seperti gambar ....`,
    explanation:
      'Jika dilihat dari arah depan, ketinggian kolom dari kiri ke kanan adalah 4, 3, 2, 4, dan 5 kubus. Jika dilihat dari samping kanan (baris depan ke belakang), ketinggian maksimum berturut-turut 2, 2, 3, dan 5 kubus, sehingga sesuai dengan gambar B.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q12_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q12_optB.png', isCorrect: true },
      { key: 'C', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q12_optC.png', isCorrect: false },
      { key: 'D', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q12_optD.png', isCorrect: false },
    ],
  },
  // Q13
  {
    subchapter: 'Pengukuran Panjang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q13_penggaris.png',
    promptText: 'Perhatikan gambar berikut!\nPanjang bolpoin tersebut ... cm.',
    explanation: 'Ujung kiri bolpoin sejajar dengan angka 1,5 cm dan ujung kanannya sejajar dengan angka 15,5 cm, sehingga panjangnya 15,5 − 1,5 = 14,0 cm.',
    options: [
      { key: 'A', text: '15,5', isCorrect: false },
      { key: 'B', text: '15,0', isCorrect: false },
      { key: 'C', text: '14,5', isCorrect: false },
      { key: 'D', text: '14,0', isCorrect: true },
    ],
  },
  // Q14
  {
    subchapter: 'Konversi Satuan Panjang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q14_tongkat.png',
    promptText: `Setiap regu pramuka mendapat tugas menyambung dua tongkat untuk dijadikan tiang bendera. Hasilnya penyambungan seperti pada gambar berikut.
Tinggi tiang bendera adalah ... m.`,
    explanation: 'Tinggi total = 160 cm + 165 cm − 2 dm (20 cm) = 305 cm = 3,05 m.',
    options: [
      { key: 'A', text: '3,25', isCorrect: false },
      { key: 'B', text: '3,15', isCorrect: false },
      { key: 'C', text: '3,05', isCorrect: true },
      { key: 'D', text: '2,95', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Volume Bangun Ruang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q15_kardus.png',
    promptText: `Perhatikan gambar berikut!
Kotak souvenir berbentuk kubus dimasukkan ke dalam kardus besar seperti pada gambar. Jumlah maksimal kotak souvenir yang dapat masuk ke dalam kardus besar ada ... buah.`,
    explanation: 'Jumlah maksimal = (60 : 15) × (60 : 15) × (30 : 15) = 4 × 4 × 2 = 32 buah.',
    options: [
      { key: 'A', text: '480', isCorrect: false },
      { key: 'B', text: '64', isCorrect: false },
      { key: 'C', text: '32', isCorrect: true },
      { key: 'D', text: '16', isCorrect: false },
    ],
  },
  // Q16
  {
    subchapter: 'Satuan Volume',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q16_kecap.png',
    promptText: `Pak Umar seorang penjual bakso memiliki persediaan kecap dalam sebuah jeriken. Kecap tersebut dituang ke dalam beberapa botol dengan berbagai ukuran. Persediaan kecap dan ukuran botol sebagaimana gambar.
Setiap botol diisi kecap sesuai kapasitas. Berdasarkan ilustrasi tersebut, tentukan benar atau salah untuk setiap pernyataan berikut!`,
    explanation:
      'Persediaan kecap = 5 liter = 5.000 ml. (10 × 250) + (5 × 500) = 5.000 ml (pas); (8 × 250) + (5 × 500) = 4.500 ml (tidak habis); (6 × 250) + (8 × 500) = 5.500 ml (melebihi persediaan).',
    categoryItems: [
      { itemText: 'Pak Umar dapat mengemas kecap ke dalam 10 botol A dan 5 botol B.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Pak Umar dapat mengemas kecap ke dalam 8 botol A dan 5 botol B.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Pak Umar dapat mengemas kecap ke dalam 6 botol A dan 8 botol B.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q17
  {
    subchapter: 'Pengukuran Berat',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q17_telur.png',
    promptText: 'Perhatikan gambar berikut ini!\nBerat telur pada gambar tersebut ... gram.',
    explanation:
      'Anak timbangan yang berada di atas timbangan adalah yang lubangnya kosong pada kotak penyimpan: 200 g + 0,5 kg (500 g) + 1 kg (1.000 g) = 1.700 gram.',
    options: [
      { key: 'A', text: '1.700', isCorrect: true },
      { key: 'B', text: '1.520', isCorrect: false },
      { key: 'C', text: '1.250', isCorrect: false },
      { key: 'D', text: '800', isCorrect: false },
    ],
  },
  // Q18
  {
    subchapter: 'Konversi Satuan Berat',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q18_bingkisan.png',
    promptText: `Pak Nugroho membuat bingkisan hari raya untuk dijual di tokonya. Bingkisan tersebut diisi terdiri dari berbagai berikut:
Barang-barang tersebut dimasukkan ke dalam tas dengan isi maksimal 3 kg.
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Beras = 1.000 g, Telur = 700 g, Gula = 1.000 g, Biskuit = 650 g, Tepung = 500 g, Kopi = 350 g, Wafer = 300 g. Pilihan A = 2.850 g (≤ 3.000 g), Pilihan B = 3.000 g (≤ 3.000 g), sedangkan Pilihan C = 3.150 g (> 3.000 g).',
    options: [
      { key: 'A', text: 'Isi bingkisan Pak Nugroho terdiri dari beras, telur, tepung, kopi, dan wafer.', isCorrect: true },
      { key: 'B', text: 'Isi bingkisan Pak Nugroho terdiri dari beras, gula pasir, biskuit kaleng, dan kopi.', isCorrect: true },
      { key: 'C', text: 'Isi bingkisan Pak Nugroho terdiri dari telur, gula pasir, biskuit kaleng, tepung, dan wafer.', isCorrect: false },
    ],
  },
  // Q19
  {
    subchapter: 'Pengukuran Waktu',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q19_jam.png',
    promptText: 'Perhatikan gambar berikut!\nGambar tersebut menunjukkan pukul ....',
    explanation: 'Jarum pendek menunjuk sedikit melewati angka 7 dan jarum panjang menunjuk tepat ke angka 3 (15 menit), sehingga pukul 07.15.',
    options: [
      { key: 'A', text: '03.07', isCorrect: false },
      { key: 'B', text: '03.35', isCorrect: false },
      { key: 'C', text: '07.03', isCorrect: false },
      { key: 'D', text: '07.15', isCorrect: true },
    ],
  },
  // Q20
  {
    subchapter: 'Konversi & Operasi Waktu',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: `Dirga dan Hendra mengikuti lomba lari jarak jauh. Lomba lari dimulai pukul 06.00.00 WIB. Dirga tiba di garis finis dengan catatan waktu 1 jam 21 menit 15 detik. Hendra tiba di garis finis pada pukul 07.30.10 WIB.

Selisih catatan waktu yang ditorehkan Dirga dan Hendra adalah ... detik.`,
    explanation:
      'Waktu Dirga = 1 jam 21 menit 15 detik = 4.875 detik. Waktu Hendra = 07.30.10 − 06.00.00 = 1 jam 30 menit 10 detik = 5.410 detik. Selisih = 5.410 − 4.875 = 535 detik.',
    options: [
      { key: 'A', text: '485', isCorrect: false },
      { key: 'B', text: '535', isCorrect: true },
      { key: 'C', text: '545', isCorrect: false },
      { key: 'D', text: '595', isCorrect: false },
    ],
  },
  // Q21
  {
    subchapter: 'Keliling Bangun Datar Gabungan',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q21_kebun.png',
    promptText: 'Bu Hana memiliki kebun cabai dengan bentuk dan ukuran seperti pada gambar.\nKeliling kebun cabai Bu Hana adalah ....',
    explanation:
      'Keliling kebun = jumlah sisi horizontal (27 × 2 = 54 m) + jumlah sisi vertikal (18 × 2 + 6 × 2 = 48 m) = 102 m.',
    options: [
      { key: 'A', text: '102 m', isCorrect: true },
      { key: 'B', text: '90 m', isCorrect: false },
      { key: 'C', text: '87 m', isCorrect: false },
      { key: 'D', text: '84 m', isCorrect: false },
    ],
  },
  // Q22
  {
    subchapter: 'Jarak, Kecepatan, dan Waktu',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q22_jarak.png',
    promptText: `Perhatikan gambar berikut!
Farid berangkat sekolah dengan berjalan kaki dengan kecepatan rata-rata 3 km/jam. Farid berangkat sekolah pukul 06.25. Alfa berangkat sekolah bersepeda dengan kecepatan rata-rata 6 km/jam. Alfa dan Farid tiba di sekolah dengan waktu yang sama. Alfa berangkat dari rumah pukul ....`,
    explanation:
      'Waktu tempuh Farid = 0,5 km / 3 km/jam = 1/6 jam = 10 menit, sehingga tiba pukul 06.35. Waktu tempuh Alfa = 1,5 km / 6 km/jam = 1/4 jam = 15 menit, sehingga berangkat pukul 06.35 − 15 menit = 06.20.',
    options: [
      { key: 'A', text: '06.10', isCorrect: false },
      { key: 'B', text: '06.20', isCorrect: true },
      { key: 'C', text: '06.40', isCorrect: false },
      { key: 'D', text: '06.50', isCorrect: false },
    ],
  },
  // Q23
  {
    subchapter: 'Luas Bangun Datar',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q23_kolam.png',
    promptText: 'Pak Anto mempunyai lahan dengan bentuk dan ukuran sebagaimana gambar.\nLuas lahan Pak Anto adalah ....',
    explanation:
      'Setiap kolam berbentuk persegi dengan luas 81 m², sehingga panjang sisinya √81 = 9 m. Panjang lahan = 2 + 9 + 4 + 9 + 2 = 26 m dan lebar lahan = 2 + 9 + 2 = 13 m. Luas = 26 × 13 = 338 m².',
    options: [
      { key: 'A', text: '221 m²', isCorrect: false },
      { key: 'B', text: '264 m²', isCorrect: false },
      { key: 'C', text: '338 m²', isCorrect: true },
      { key: 'D', text: '390 m²', isCorrect: false },
    ],
  },
  // Q24
  {
    subchapter: 'Volume Balok & Kubus',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q24_rubik.png',
    promptText: `Pak Doni adalah seorang pedagang mainan. Salah satu jenis mainan adalah rubik. Setiap rubik dimasukkan ke dalam kardus kecil berbentuk kubus dengan ukuran yang sama. Kardus rubik tersebut dimasukkan ke dalam kardus besar berbentuk balok sehingga kardus besar dapat ditutup rapat. Ukuran kardus sebagaimana gambar.
Volume kardus besar adalah ....`,
    explanation:
      'Rusuk kardus kecil = ³√512 = 8 cm. Panjang kardus besar memuat 10 kubus = 10 × 8 = 80 cm, lebar = 32 cm, tinggi = 4 kubus + 2 cm = 34 cm. Volume = 80 × 32 × 34 = 87.040 cm³.',
    options: [
      { key: 'A', text: '15.360 cm³', isCorrect: false },
      { key: 'B', text: '76.800 cm³', isCorrect: false },
      { key: 'C', text: '81.920 cm³', isCorrect: false },
      { key: 'D', text: '87.040 cm³', isCorrect: true },
    ],
  },
  // Q25
  {
    subchapter: 'Besar Sudut',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q25_sudut.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan gambar tersebut, pernyataan yang sesuai adalah ....`,
    explanation:
      'Pada segitiga LOM: ∠LOM = 180° − 70° − 50° = 60°. Karena garis NM lurus, ∠NOL = 180° − 60° = 120° (bukan 140°). Pada trapesium siku-siku KLON, ∠KLO = 360° − 90° − 90° − 120° = 60° = ∠LOM.',
    options: [
      { key: 'A', text: 'Besar sudut LOM adalah 60°.', isCorrect: true },
      { key: 'B', text: 'Besar sudut NOL adalah 140°.', isCorrect: false },
      { key: 'C', text: 'Besar sudut KLO sama dengan LOM.', isCorrect: true },
    ],
  },
  // Q26
  {
    subchapter: 'Membaca Diagram Batang',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q26_diagram.png',
    promptText: `Data murid SD Jaya Persada Tahun Pelajaran 2025/2026 sebagai berikut :
Tabel yang sesuai dengan diagram di atas adalah ....`,
    explanation:
      'Tinggi batang pada diagram berturut-turut: Kelas I = 24, Kelas II = 28, Kelas III = 23, Kelas IV = 26, Kelas V = 27, dan Kelas VI = 26, sesuai dengan tabel C.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q26_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q26_optB.png', isCorrect: false },
      { key: 'C', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q26_optC.png', isCorrect: true },
      { key: 'D', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q26_optD.png', isCorrect: false },
    ],
  },
  // Q27
  {
    subchapter: 'Penyajian Data Diagram Batang',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    promptText: `Berikut ini data hasil penilaian Matematika kelas VI SD Ceria Bangsa:
78, 76, 90, 86, 78, 90, 82, 90, 86, 94, 86, 82, 86, 82
90, 86, 92, 90, 82, 78, 94, 92, 86, 92, 90, 82, 78, dan 86.

Diagram batang yang sesuai dengan data tersebut adalah ....`,
    explanation:
      'Frekuensi masing-masing nilai: 76 = 1, 78 = 4, 82 = 5, 86 = 7, 90 = 6, 92 = 3, dan 94 = 2. Diagram batang yang tepat adalah D.',
    options: [
      { key: 'A', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q27_optA.png', isCorrect: false },
      { key: 'B', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q27_optB.png', isCorrect: false },
      { key: 'C', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q27_optC.png', isCorrect: false },
      { key: 'D', text: '', imageUrl: '/assets/tka_provinsi_2026/mtk/q27_optD.png', isCorrect: true },
    ],
  },
  // Q28
  {
    subchapter: 'Interpretasi Data Diagram Batang',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q28_nilai.png',
    promptText: `Data nilai ujian matematika kelas VI SD Nusantara sebagai berikut :
Berdasarkan ilustrasi tersebut, pilihlah pernyataan yang benar! Pernyataan benar lebih dari satu.`,
    explanation:
      'Nilai tertinggi adalah 100 (bukan 90). Total murid = 4 + 5 + 6 + 7 + 5 + 2 = 29 anak. Banyak murid yang mendapat nilai 80 dan 95 sama-sama 5 anak.',
    options: [
      { key: 'A', text: 'Nilai ujian matematika tertinggi adalah 90.', isCorrect: false },
      { key: 'B', text: 'Murid kelas VI SD Nusantara ada 29 anak.', isCorrect: true },
      { key: 'C', text: 'Jumlah murid yang memperoleh nilai 80 dan 95 sama banyak.', isCorrect: true },
    ],
  },
  // Q29
  {
    subchapter: 'Piktogram (Diagram Gambar)',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q29_piktogram.png',
    promptText: `Berikut ini data buku terjual di Toko Cerdas dalam sebulan:
Berdasarkan ilustrasi tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
    explanation:
      'Minggu I = 5×30 + 2×10 = 170 buku; Minggu II = 7×30 = 210 buku (terbanyak); Minggu III = 6×30 + 2×10 = 200 buku; Minggu IV = 6×30 + 1×10 = 190 buku (20 buku lebih banyak dari Minggu I).',
    categoryItems: [
      { itemText: 'Buku paling banyak terjual terjadi pada minggu ke-III.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      {
        itemText: 'Buku yang terjual pada minggu ke-I 20 buku kurang dari minggu ke-IV.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      { itemText: 'Buku yang terjual pada minggu ke II sebanyak 210 buku.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q30
  {
    subchapter: 'Analisis Diagram Batang',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/mtk/q30_gula.png',
    promptText: `Bu Ida memiliki persediaan gula pasir di toko sebanyak 300 kg. Dalam enam hari hasil penjualan gula pasir di Toko Bu Ida seperti berikut:
Berdasarkan diagram di atas, pernyataan yang benar adalah ....
(Jawaban benar lebih dari satu)`,
    explanation:
      'Penjualan harian: Senin 34 kg, Selasa 40 kg, Rabu 42 kg, Kamis 32 kg, Jumat 50 kg, Sabtu 36 kg. Selisih Rabu dan Sabtu = 42 − 36 = 6 kg. Total Senin–Sabtu = 234 kg (bukan 243 kg). Sisa Minggu = 300 − 234 = 66 kg.',
    options: [
      { key: 'A', text: 'Selisih hasil penjualan gula pasir hari Rabu dan Sabtu adalah 6 kg.', isCorrect: true },
      { key: 'B', text: 'Penjualan gula pasir dari hari Senin sampai Sabtu ada 243 kg.', isCorrect: false },
      { key: 'C', text: 'Persediaan gula pasir di Toko Bu Ida pada hari Minggu ada 66 kg.', isCorrect: true },
    ],
  },
];

// ============================================================================
// PAKET 3: NASKAH SOAL TKAD IPAS 2026 PAKET 3 (30 SOAL)
// ============================================================================

const IPAS_PROVINSI_QUESTIONS: TkaSeedQuestionDef[] = [
  // Q1
  {
    subchapter: 'Pancaindra Manusia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q1_rangkaian.png',
    promptText: `Andi belajar membuat rangkaian listrik paralel. Seperti tampak pada gambar berikut!
Saat merangkai percobaan, Andi harus berhati-hati dalam membedakan warna kabel. Apabila terjadi kesalahan saat merangkai, akan terjadi arus pendek dan menimbulkan aroma menyengat. Indra yang peka terhadap rangsang aroma tersebut adalah ....`,
    explanation: 'Hidung merupakan indra penciuman (pembau) yang peka terhadap rangsang aroma atau bau.',
    options: [
      { key: 'A', text: 'telinga', isCorrect: false },
      { key: 'B', text: 'hidung', isCorrect: true },
      { key: 'C', text: 'mata', isCorrect: false },
      { key: 'D', text: 'kulit', isCorrect: false },
    ],
  },
  // Q2
  {
    subchapter: 'Bagian dan Fungsi Telinga',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q2_telinga.png',
    promptText: `Telinga merupakan satu dari kelima pancaindra yang dimiliki manusia. Telinga terdiri dari telinga luar, tengah, dan dalam yang memiliki fungsi masing-masing. Struktur telinga tampak seperti pada gambar berikut!
Fungsi bagian telinga yang ditunjuk huruf X adalah ....`,
    explanation:
      'Huruf X menunjuk rumah siput (koklea) di telinga dalam yang berfungsi mengubah getaran/gelombang suara menjadi sinyal listrik untuk dikirim ke otak.',
    options: [
      { key: 'A', text: 'mengubah gelombang suara menjadi sinyal listrik', isCorrect: true },
      { key: 'B', text: 'menjaga tubuh tetap seimbang saat bergerak', isCorrect: false },
      { key: 'C', text: 'meneruskan getaran ke tulang pendengaran', isCorrect: false },
      { key: 'D', text: 'melindungi telinga dari debu dan kotoran', isCorrect: false },
    ],
  },
  // Q3
  {
    subchapter: 'Bagian dan Fungsi Mata',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q3_kartu_mata.png',
    promptText: `Perhatikan kartu berikut!
Manakah pernyataan-pernyataan berikut yang benar?
Pilih semua jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Kartu 1 menunjuk lensa mata yang berfungsi memfokuskan bayangan jatuh tepat di retina. Kartu 2 menunjuk otot siliaris yang mengatur daya akomodasi lensa mata.',
    options: [
      { key: 'A', text: 'Penjelasan pada kartu nomor 2 salah karena merupakan fungsi sklera.', isCorrect: false },
      { key: 'B', text: 'Penjelasan pada kartu nomor 2 sudah tepat karena sudah sesuai dengan fungsi otot siliaris.', isCorrect: true },
      { key: 'C', text: 'Penjelasan pada kartu nomor 1 sudah tepat karena sudah sesuai dengan fungsi lensa mata.', isCorrect: true },
    ],
  },
  // Q4
  {
    subchapter: 'Menjaga Kesehatan Mata',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q4_snellen.png',
    promptText: `Perhatikan kartu berikut!
Bagaimana upaya yang dapat dilakukan agar kita tetap dapat lolos tes tersebut (kondisi mata kategori normal)?`,
    explanation:
      'Menjaga kesehatan penglihatan jarak jauh (mencegah rabun jauh) dapat dilakukan dengan mencukupi kebutuhan vitamin A serta menerapkan kebiasaan membaca yang benar (posisi duduk tegak dan pencahayaan cukup).',
    options: [
      { key: 'A', text: 'Membaca buku dengan posisi telentang.', isCorrect: false },
      { key: 'B', text: 'Menggunakan kacamata dengan lensa positif.', isCorrect: false },
      { key: 'C', text: 'Mencukupi kebutuhan vitamin A melalui makanan.', isCorrect: true },
      { key: 'D', text: 'Menggunakan lampu berwarna biru saat membaca.', isCorrect: false },
    ],
  },
  // Q5
  {
    subchapter: 'Metamorfosis Hewan',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q5_hewan.png',
    promptText: `Perhatikan gambar berikut!
Berdasarkan daur hidup dari beberapa hewan tersebut, tentukan benar atau salah untuk setiap pernyataan berikut!`,
    explanation:
      'P (nyamuk) dan Q (lebah) mengalami metamorfosis sempurna (telur–larva–pupa–imago). R (rayap/laron bersayap) dan S (jangkrik) mengalami metamorfosis tidak sempurna (telur–nimfa–imago).',
    categoryItems: [
      { itemText: 'Hewan yang ditunjuk huruf Q dan S mengalami tahapan metamorfosis tidak sempurna.', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Hewan yang mengalami metamorfosis sempurna ditunjukkan huruf P dan Q.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Hewan yang mengalami metamorfosis tidak sempurna adalah huruf R dan S.', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q6
  {
    subchapter: 'Tahap Pupa pada Metamorfosis',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q6_metamorfosis.png',
    promptText: `Perhatikan gambar berikut!
Pernyataan yang benar tentang tahap metamorfosis beberapa hewan seperti pada gambar adalah ....`,
    explanation:
      'P (kecoak) dan Q (kutu daun) mengalami metamorfosis tidak sempurna sehingga tidak melewati tahap pupa, sedangkan R (ngengat) mengalami metamorfosis sempurna yang melewati tahap pupa.',
    options: [
      { key: 'A', text: 'Hewan P tidak mengalami tahap pupa, hewan Q dan R mengalami tahap pupa', isCorrect: false },
      { key: 'B', text: 'Hewan P dan Q tidak mengalami tahap pupa, hewan R mengalami tahap pupa', isCorrect: true },
      { key: 'C', text: 'Hewan P dan Q mengalami tahap pupa, hewan R tidak mengalami tahap pupa', isCorrect: false },
      { key: 'D', text: 'Hewan P mengalami tahap pupa, hewan Q dan R tidak mengalami tahap pupa', isCorrect: false },
    ],
  },
  // Q7
  {
    subchapter: 'Sumber Daya Alam Daerah',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q7_gerabah.png',
    promptText: `Perhatikan gambar berikut!
Kasongan merupakan sentra kerajinan gerabah yang paling terkenal di Bangunjiwo, dan juga menjadi aset berharga di Yogyakarta. Sumber daya alam yang digunakan sebagai bahan baku untuk membuat peralatan seperti tampak pada gambar tersebut adalah ....`,
    explanation: 'Gerabah (tembikar) dibuat menggunakan bahan baku tanah liat (lempung) yang dibentuk dan dibakar.',
    options: [
      { key: 'A', text: 'pasir', isCorrect: false },
      { key: 'B', text: 'batu kali', isCorrect: false },
      { key: 'C', text: 'tanah liat', isCorrect: true },
      { key: 'D', text: 'batu kapur', isCorrect: false },
    ],
  },
  // Q8
  {
    subchapter: 'Manfaat Sumber Daya Alam',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q8_tabel_sda.png',
    promptText: `Perhatikan tabel berikut!
Pasangan yang tepat antara sumber daya alam dan manfaatnya ditunjukkan oleh nomor ....`,
    explanation:
      'Nomor 3 (kambing/domba) tepat karena daging dan susunya sebagai bahan pangan, kulitnya sebagai bahan baku industri, serta wol/kulitnya sebagai bahan sandang.',
    options: [
      { key: 'A', text: '1', isCorrect: false },
      { key: 'B', text: '2', isCorrect: false },
      { key: 'C', text: '3', isCorrect: true },
      { key: 'D', text: '4', isCorrect: false },
    ],
  },
  // Q9
  {
    subchapter: 'Pelestarian Lingkungan',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q9_tambang.png',
    promptText: `Perhatikan kegiatan seperti gambar berikut!
Pemerintah maupun masyarakat dapat melakukan upaya untuk mengatasi kerusakan akibat kegiatan tersebut.
Tentukan benar atau salah untuk setiap pernyataan berikut berdasar kondisi seperti pada gambar tersebut!`,
    explanation:
      'Kerusakan akibat penambangan dapat diatasi melalui reklamasi lahan dan pengembangan ekowisata berkelanjutan daripada penambangan ilegal.',
    categoryItems: [
      { itemText: 'menggali dasar sungai lebih dalam lagi', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'melakukan program reklamasi lahan penambangan', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'menerapkan ekowisata daripada penambangan ilegal', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q10
  {
    subchapter: 'Organ Pernapasan Manusia',
    questionType: 'mcma',
    difficulty: 'sulit',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q10_pernapasan.png',
    promptText: `Siswa kelas VI SD Tunas Sejahtera sedang mempelajari organ pernapasan pada manusia. Guru menjelaskan materi tersebut dengan menggunakan kartu seperti terlihat pada gambar.
Pilihlah proses pernapasan yang terjadi dari setiap organ pernapasan yang ditunjukkan pada kartu bergambar tersebut. Pilihlah semua jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Kartu 1 (alveolus) tempat pertukaran oksigen dengan karbon dioksida serta pengikatan O₂ oleh hemoglobin darah; Kartu 2 (hidung/saluran atas) tempat penyaringan partikel padat dari udara pernapasan.',
    options: [
      { key: 'A', text: 'pengikatan oksigen oleh hemoglobin darah terjadi pada kartu 1', isCorrect: true },
      { key: 'B', text: 'penyaringan partikel padat dari udara pernapasan terjadi pada kartu 2', isCorrect: true },
      { key: 'C', text: 'penyaluran udara menuju ke paru-paru kanan dan kiri terjadi pada kartu 3', isCorrect: false },
    ],
  },
  // Q11
  {
    subchapter: 'Menjaga Kesehatan Organ Pencernaan',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q11_kartu.png',
    supportingTable: {
      headers: ['Nama Murid', 'Tanggapan', 'Keterangan yang seharusnya'],
      rows: [
        ['Abi', 'Terdapat kesalahan pada kartu (a) di nomor (2)', 'Minum cukup air minimal 18 gelas setiap hari.'],
        ['Hara', 'Terdapat kesalahan pada kartu (a) nomor (3)', 'Konsumsi rutin minuman mengandung antibiotik.'],
        ['Adzka', 'Terdapat kesalahan pada kartu (b) nomor (1)', 'Hindari makanan terlalu pedas dan asam.'],
        ['Arka', 'Terdapat kesalahan pada kartu (c) nomor (3)', 'Hindari minuman mengandung soda dan kafein.'],
      ],
    },
    promptText: `Pak Nawan membuat beberapa kartu upaya menjaga kesehatan organ tubuh. Selanjutnya, kartu tersebut dibagikan kepada murid di kelas. Kartu tampak seperti gambar berikut.
Terdapat beberapa kesalahan dari kartu (a), (b), dan (c) tersebut. Murid diminta untuk memberi tanggapan. Jawaban dari murid antara lain:
Murid yang memberi keterangan dengan tepat berdasarkan tabel tersebut adalah ....`,
    explanation:
      'Pada kartu (b) maag/gangguan lambung, seharusnya menghindari makanan terlalu pedas dan asam (tanggapan Adzka benar). Pada kartu (c) GERD, seharusnya menghindari soda dan kafein bukan elektrolit (tanggapan Arka benar).',
    options: [
      { key: 'A', text: 'Abi dan Hara', isCorrect: false },
      { key: 'B', text: 'Abi dan Adzka', isCorrect: false },
      { key: 'C', text: 'Hara dan Arka', isCorrect: false },
      { key: 'D', text: 'Adzka dan Arka', isCorrect: true },
    ],
  },
  // Q12
  {
    subchapter: 'Sistem Peredaran Darah',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q12_peredaran_darah.png',
    promptText: `Perhatikan gambar sistem peredaran darah berikut!
Darah yang mengandung oksigen (O₂) sangat penting untuk metabolisme sel, menghasilkan energi, mendukung sistem kekebalan tubuh, dan memperbaiki sel-sel yang rusak. Tanpa oksigen (O₂), organ tubuh tidak dapat berfungsi dengan normal.
Bagian yang memiliki sifat darah seperti uraian tersebut ditunjukkan nomor ....`,
    explanation:
      'Bagian (I) adalah bilik kiri jantung dan (II) adalah aorta/pembuluh nadi menuju seluruh tubuh yang keduanya mengalirkan darah kaya oksigen (O₂). Sedangkan (III) bilik kanan dan (IV) vena cava mengalirkan darah kaya CO₂.',
    options: [
      { key: 'A', text: '(I) dan (II)', isCorrect: true },
      { key: 'B', text: '(I) dan (III)', isCorrect: false },
      { key: 'C', text: '(II) dan (IV)', isCorrect: false },
      { key: 'D', text: '(III) dan (IV)', isCorrect: false },
    ],
  },
  // Q13
  {
    subchapter: 'Kesehatan Sistem Peredaran Darah',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q13_jantung.png',
    promptText: `Pak Budi (50 tahun) sering mengeluhkan rasa nyeri dada sebelah kiri yang menjalar ke lengan kiri dan leher, mual, pusing dan sesak napas saat beraktivitas ringan, serta sering mengalami keringat dingin meskipun berada di ruangan sejuk.
Tentukan benar atau salah pernyataan tentang upaya pencegahan dan penanganan gaya hidup yang benar berdasar kondisi pak Budi tersebut!`,
    explanation:
      'Menjaga kesehatan jantung dilakukan dengan istirahat cukup, olahraga teratur seperti jalan cepat/bersepeda, dan makanan bergizi tinggi serat serta rendah garam.',
    categoryItems: [
      { itemText: 'mengurangi waktu tidur untuk meningkatkan produktivitas harian', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'melakukan olahraga seperti jalan cepat atau bersepeda secara teratur', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'mengonsumsi makanan bergizi seimbang, tinggi serat, dan rendah garam', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q14
  {
    subchapter: 'Jenis-Jenis Otot Manusia',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    promptText: `Bagian organ tubuh manusia ada yang tersusun dari otot dengan ciri-ciri selnya bercabang, inti sel di bagian tepinya, kerjanya tidak sadar.
Bagian tubuh yang memiliki otot dengan ciri-ciri tersebut adalah ....`,
    explanation: 'Otot yang memiliki serabut bercabang dan bekerja secara tidak sadar (otonom) adalah otot jantung yang menyusun organ jantung.',
    options: [
      { key: 'A', text: 'lambung', isCorrect: false },
      { key: 'B', text: 'difragma', isCorrect: false },
      { key: 'C', text: 'jantung', isCorrect: true },
      { key: 'D', text: 'paru-paru', isCorrect: false },
    ],
  },
  // Q15
  {
    subchapter: 'Sendi dan Arah Gerak',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q15_rangka.png',
    promptText: `Perhatikan gambar berikut!
Tentukan jenis dan arah gerak sendi yang ditunjukkan oleh gambar tersebut!
Jawaban benar lebih dari satu.`,
    explanation:
      'Bagian L (bahu) dan M (panggul) adalah sendi peluru yang bergerak ke segala arah. Bagian N (ruas jari) dan O (lutut) adalah sendi engsel yang bergerak satu arah. Bagian K adalah leher (sendi putar), namun L bukan sendi putar.',
    options: [
      { key: 'A', text: 'Bagian K dan L sendi putar, bergerak memutar', isCorrect: false },
      { key: 'B', text: 'Bagian L dan M sendi peluru, bergerak ke segala arah', isCorrect: true },
      { key: 'C', text: 'Bagian N dan O sendi engsel, bergerak satu arah', isCorrect: true },
    ],
  },
  // Q16
  {
    subchapter: 'Rantai Makanan Ekosistem Sungai',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q16_ekosistem_sungai.png',
    promptText: `Dito mengamati beberapa makhluk hidup yang terdapat di sungai seperti pada gambar berikut:
Makhluk hidup tersebut berinteraksi membentuk rantai makanan. Setiap makhluk hidup memiliki peran masing-masing dalam rantai makanan tersebut.
Rantai makanan yang terbentuk dalam ekosistem tersebut adalah ....`,
    explanation: 'Tumbuhan air (1) sebagai produsen dimakan ikan kecil (2), lalu dimakan ikan gabus (5), dan dimakan burung bangau (6).',
    options: [
      { key: 'A', text: '(1) → (2) → (3) → (4)', isCorrect: false },
      { key: 'B', text: '(1) → (2) → (5) → (6)', isCorrect: true },
      { key: 'C', text: '(1) → (3) → (4) → (5)', isCorrect: false },
      { key: 'D', text: '(1) → (5) → (4) → (6)', isCorrect: false },
    ],
  },
  // Q17
  {
    subchapter: 'Simbiosis Makhluk Hidup',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q17_simbiosis.png',
    promptText: `Perhatikan beberapa gambar interaksi makhluk hidup berikut!
Berdasarkan gambar ketiga contoh simbiosis tersebut, tentukan benar atau salah untuk setiap pernyataan berikut!`,
    explanation:
      'K (burung pemakan biji benalu) = mutualisme; L (anggrek pada pohon) = komensalisme; M (Rafflesia pada inang) = parasitisme karena merugikan inangnya.',
    categoryItems: [
      {
        itemText: 'K mutualisme, burung memakan biji benalu dan benalu dibantu penyebarannya.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'L komensalisme, anggrek mendapat tempat hidup dan mudah mendapat cahaya matahari dan pohon inang tidak mendapat keuntungan maupun kerugian.',
        correctCategory: 'Benar',
        availableCategories: ['Benar', 'Salah'],
      },
      {
        itemText: 'M komensalisme, Raflesia mendapat tempat hidup dan pohon inang tidak mendapat keuntungan maupun kerugian',
        correctCategory: 'Salah',
        availableCategories: ['Benar', 'Salah'],
      },
    ],
  },
  // Q18
  {
    subchapter: 'Adaptasi Hewan Melindungi Diri',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q18_adaptasi.png',
    promptText: `Perhatikan gambar beberapa hewan berikut!
Hewan yang memiliki kesamaan cara adaptasi dalam melindungi diri dari pemangsa dengan hewan bertanda P ditunjukkan nomor ....`,
    explanation:
      'Hewan P (belalang daun) melindungi diri dengan kamuflase/menyamarkan warna dan bentuk menyerupai lingkungan, sama seperti gurita (II) dan bunglon (IV).',
    options: [
      { key: 'A', text: 'I dan II', isCorrect: false },
      { key: 'B', text: 'I dan III', isCorrect: false },
      { key: 'C', text: 'II dan III', isCorrect: false },
      { key: 'D', text: 'II dan IV', isCorrect: true },
    ],
  },
  // Q19
  {
    subchapter: 'Ciri Khusus Adaptasi Hewan',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q19_hewan_adaptasi.png',
    promptText: `Hewan melakukan adaptasi untuk bertahan hidup, mencari makan dan melindungi diri. Beberapa contoh hewan tersebut seperti gambar berikut.
Tentukan pernyataan yang benar tentang adaptasi hewan pada gambar tersebut!
Jawaban benar lebih dari satu.`,
    explanation:
      'Bunglon (1) beradaptasi dengan mimikri (mengubah warna kulit, bukan autotomi). Penguin (2) memiliki bulu lebat untuk menjaga suhu tubuh, dan katak (3) memiliki kaki berselaput untuk berenang.',
    options: [
      { key: 'A', text: 'hewan seperti gambar 1 memiliki kemampuan autotomi untuk mengelabui musuh.', isCorrect: false },
      { key: 'B', text: 'hewan seperti gambar 2 memiliki bulu yang lebat untuk menjaga suhu tubuh.', isCorrect: true },
      { key: 'C', text: 'hewan seperti gambar 3 memiliki kaki berselaput dan kuat untuk berenang.', isCorrect: true },
    ],
  },
  // Q20
  {
    subchapter: 'Perubahan Wujud Benda',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q20_tabel_wujud.png',
    promptText: `Perhatikan gambar dan tabel berikut!
Penjelasan yang tepat berdasarkan gambar dan tabel tersebut pengamatan tersebut adalah....`,
    explanation:
      'Gambar (2) dan (3) sama-sama menunjukkan perubahan wujud dari benda padat menjadi benda cair akibat menerima panas, yaitu peristiwa mencair.',
    options: [
      { key: 'A', text: 'gambar (1) dan (4) menunjukkan peristiwa penguapan, yaitu perubahan wujud dari cair menjadi gas.', isCorrect: false },
      { key: 'B', text: 'gambar (1) dan (3) menunjukkan peristiwa mencair, yaitu perubahan wujud dari padat menjadi cair.', isCorrect: false },
      { key: 'C', text: 'gambar (2) dan (3) menunjukkan peristiwa mencair, yaitu perubahan wujud dari padat menjadi cair.', isCorrect: true },
      { key: 'D', text: 'gambar (2) dan (4) menunjukkan peristiwa penyubliman, yaitu perubahan wujud dari padat menjadi gas.', isCorrect: false },
    ],
  },
  // Q21
  {
    subchapter: 'Skema Perubahan Wujud Zat',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q21_perubahan_wujud.png',
    promptText: 'Siti mengerjakan soal sebagai berikut\nJawaban Siti yang tepat adalah ....',
    explanation:
      'K menunjukkan perubahan cair → padat yaitu membeku (iii); L menunjukkan perubahan padat → cair yaitu mencair (ii); dan M menunjukkan perubahan cair → gas yaitu menguap (i).',
    options: [
      { key: 'A', text: '(iii), (iv) dan (v)', isCorrect: false },
      { key: 'B', text: '(iii), (ii), dan (i)', isCorrect: true },
      { key: 'C', text: '(ii), (iii), dan (i)', isCorrect: false },
      { key: 'D', text: '(i), (iv), dan (vi)', isCorrect: false },
    ],
  },
  // Q22
  {
    subchapter: 'Energi Alternatif',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q22_plta_desa.png',
    promptText: `Perhatikan gambar berikut.
Pak Edo bekerja sebagai insinyur sipil. Ia bertugas untuk merancang pemanfaatan sumber energi alternatif sesuai dengan kondisi desa pada gambar.
Pemanfaatan energi alternatif yang sesuai dengan kondisi desa adalah ....`,
    explanation:
      'Desa memiliki sungai dengan aliran deras dan stabil sepanjang tahun sementara sinar matahari terhalang pegunungan, sehingga paling tepat memanfaatkan pembangkit listrik tenaga air (aliran air memutar turbin generator).',
    options: [
      { key: 'A', text: 'memanfaatkan panas bumi untuk menggerakkan generator yang menghasilkan listrik', isCorrect: false },
      { key: 'B', text: 'memasang genset berbahan bakar bensin di setiap rumah untuk menghasilkan listrik', isCorrect: false },
      { key: 'C', text: 'memasang sel surya di atap rumah warga untuk mengubah panas matahari menjadi listrik', isCorrect: false },
      { key: 'D', text: 'memanfaatkan aliran air untuk memutar turbin yang terhubung dengan generator listrik.', isCorrect: true },
    ],
  },
  // Q23
  {
    subchapter: 'Perubahan Bentuk Energi',
    questionType: 'kategorisasi',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q23_alat_listrik.png',
    promptText: `Perhatikan beberapa alat elektronik yang sering digunakan manusia seperti pada gambar berikut:
Berdasarkan perubahan bentuk energi yang terjadi saat alat tersebut digunakan, tentukan benar atau salah untuk setiap pernyataan berikut!`,
    explanation:
      'Solder (I) mengubah listrik menjadi panas; kipas angin (II) mengubah listrik menjadi gerak; dispenser (III) mengubah listrik menjadi panas (serta dingin), bukan gerak.',
    categoryItems: [
      { itemText: 'gambar (I) mengalami perubahan energi listrik menjadi panas', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'perubahan energi pada alat no (II) dan (III) dari energi listrik menjadi gerak', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'perubahan energi (I) dan (III) mengubah energi listrik menjadi panas', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q24
  {
    subchapter: 'Gaya Tarikan dan Dorongan',
    questionType: 'pg',
    difficulty: 'mudah',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q24_tabel_gaya.png',
    promptText: `Beberapa siswa sedang berdikusi materi gaya. Gaya merupakan tarikan dan dorongan. Berikut adalah hasil diskusi siswa yang mengelompokkan tarikan dan dorongan dalam gaya.
Pasangan yang tepat antara kegiatan dan jenis gaya ditunjukkan oleh nomor ....`,
    explanation:
      'Nomor 2 (memukul paku) merupakan dorongan dan nomor 3 (memancing) merupakan tarikan, sedangkan nomor 4 (menarik koper) seharusnya tarikan dan nomor 1 tidak menampilkan gambar kegiatan.',
    options: [
      { key: 'A', text: '1 dan 2', isCorrect: false },
      { key: 'B', text: '1 dan 3', isCorrect: false },
      { key: 'C', text: '2 dan 3', isCorrect: true },
      { key: 'D', text: '3 dan 4', isCorrect: false },
    ],
  },
  // Q25
  {
    subchapter: 'Pengaruh Gaya terhadap Benda',
    questionType: 'mcma',
    difficulty: 'sedang',
    scoringRule: 'partial',
    promptText: `Siswa kelas VI sedang bermain kasti. Bintang melempar bola ke Toni, kemudian Toni memukul bola tersebut. Bola melambung dan ditangkap oleh Ilham. Kemudian Ilham melempar bola dan tepat mengenai badan Bintang.
Tentukan pengaruh gaya terhadap benda dari peristiwa tersebut! Pilih semua jawaban yang benar! Jawaban benar lebih dari satu.`,
    explanation:
      'Toni memukul bola sehingga mengubah arah gerak bola, dan Ilham menangkap bola bergerak hingga diam lalu melemparnya kembali (diam menjadi bergerak). Bola kasti tidak mengalami perubahan bentuk permanen saat dilempar Bintang.',
    options: [
      { key: 'A', text: 'Bintang mengubah bentuk benda secara permanen', isCorrect: false },
      { key: 'B', text: 'Toni mengubah arah gerak benda', isCorrect: true },
      { key: 'C', text: 'Ilham membuat benda bergerak menjadi diam dan sebaliknya', isCorrect: true },
    ],
  },
  // Q26
  {
    subchapter: 'Sifat Bunyi & Tinggi Rendah Nada',
    questionType: 'pg',
    difficulty: 'sulit',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q26_alat_musik.png',
    promptText: `Perhatikan gambar alat musik berikut!
Andra memainkan alat musik seperti gambar. Ia membunyikan setiap bilah secara bergantian dengan alat dan cara memukul yang sama.
Pernyataan yang benar tentang bunyi yang dihasilkan adalah ....`,
    explanation:
      'Semakin panjang bilah alat musik, semakin rendah frekuensi bunyi (nada lebih rendah). Bilah berurutan dari terpendek (A) hingga terpanjang (E), sehingga bunyi bilah C lebih rendah daripada bilah A dan B.',
    options: [
      { key: 'A', text: 'bunyi yang dihasilkan bilah B lebih tinggi daripada bilah A dan E', isCorrect: false },
      { key: 'B', text: 'bunyi yang dihasilkan bilah E lebih tinggi daripada bilah A dan C', isCorrect: false },
      { key: 'C', text: 'bunyi yang dihasilkan bilah A lebih rendah daripada bilah B dan D', isCorrect: false },
      { key: 'D', text: 'bunyi yang dihasilkan bilah C lebih rendah daripada bilah A dan B', isCorrect: true },
    ],
  },
  // Q27
  {
    subchapter: 'Sifat Cahaya',
    questionType: 'kategorisasi',
    difficulty: 'sedang',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q27_prisma.png',
    promptText: `Archio melakukan percobaan dispersi cahaya seperti tampak pada gambar.
Berdasarkan sifat cahaya, tentukan benar atau salah untuk setiap pernyataan berikut!`,
    explanation:
      'Cahaya merambat lurus menembus prisma kaca bening lalu dibiaskan dan diuraikan (dispersi) menjadi berbagai spektrum warna, bukan dipantulkan.',
    categoryItems: [
      { itemText: 'Cahaya masuk merambat lurus dan menembus benda bening', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Cahaya menembus benda bening dan diuraikan', correctCategory: 'Benar', availableCategories: ['Benar', 'Salah'] },
      { itemText: 'Pantulan terjadi ketika cahaya menembus kristal kaca', correctCategory: 'Salah', availableCategories: ['Benar', 'Salah'] },
    ],
  },
  // Q28
  {
    subchapter: 'Tata Surya & Planet',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q28_tata_surya.png',
    promptText: `Perhatikan gambar lintasan planet tata surya berikut ini!
Nama planet yang ditunjuk huruf Q dan S adalah ...`,
    explanation:
      'Sabuk asteroid berada di antara orbit Mars dan Jupiter. Lintasan di dalam sabuk asteroid adalah Mars lalu di dalamnya lagi Bumi (Q). Di luar sabuk asteroid adalah Jupiter lalu di luarnya Saturnus (S).',
    options: [
      { key: 'A', text: 'Neptunus dan Saturnus', isCorrect: false },
      { key: 'B', text: 'Mars dan Venus', isCorrect: false },
      { key: 'C', text: 'Bumi dan Saturnus', isCorrect: true },
      { key: 'D', text: 'Venus dan Mars', isCorrect: false },
    ],
  },
  // Q29
  {
    subchapter: 'Akibat Rotasi Bumi',
    questionType: 'mcma',
    difficulty: 'mudah',
    scoringRule: 'partial',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q29_rotasi_bumi.png',
    promptText: `Bumi melakukan dua gerakan secara bersamaan yaitu bumi berputar pada porosnya sambil mengelilingi matahari. Gerakan-gerakan bumi tersebut akan membawa dampak dalam kehidupan manusia.
Salah satu gerakan bumi tampak pada gambar berikut!
Pilihlah penjelasan yang benar tentang akibat dari gerakan bumi seperti pada gambar tersebut! pilihan jawaban bisa lebih dari satu.`,
    explanation:
      'Gambar menunjukkan rotasi bumi (berputar pada porosnya), yang mengakibatkan pergantian siang dan malam (bagian menghadap matahari terang, membelakangi gelap) serta gerak semu harian matahari terbit dari timur dan tenggelam di barat.',
    options: [
      { key: 'A', text: 'Adanya perbedaan rasi bintang yang tampak pada malam hari', isCorrect: false },
      { key: 'B', text: 'Permukaan bumi yang menghadap matahari mengalami terang, sedangkan yang membelakangi mengalami gelap', isCorrect: true },
      { key: 'C', text: 'Matahari seolah-olah terbit dari timur dan tenggelam di barat.', isCorrect: true },
    ],
  },
  // Q30
  {
    subchapter: 'Gerhana Matahari dan Bulan',
    questionType: 'pg',
    difficulty: 'sedang',
    scoringRule: 'exact',
    imageUrl: '/assets/tka_provinsi_2026/ipas/q30_gerhana.png',
    promptText: `Perhatikan gambar posisi matahari, bumi dan bulan berikut!
Peristiwa gerhana matahari total ditunjukkan oleh gambar nomor ....`,
    explanation:
      'Gerhana matahari total terjadi saat Matahari–Bulan–Bumi berada pada satu garis lurus dan kerucut bayangan inti (umbra) Bulan jatuh tepat mengenai permukaan Bumi, seperti pada gambar (2).',
    options: [
      { key: 'A', text: '(1)', isCorrect: false },
      { key: 'B', text: '(2)', isCorrect: true },
      { key: 'C', text: '(3)', isCorrect: false },
      { key: 'D', text: '(4)', isCorrect: false },
    ],
  },
];

export const TKA_PROVINSI_2026_PACKAGES: TkaSeedPackageDef[] = [
  {
    subject: 'bahasa_indonesia',
    title: 'Paket TKAD Provinsi 2026: Bahasa Indonesia (30 Soal)',
    description:
      'Paket soal Tryout TKA Provinsi Daerah Istimewa Yogyakarta Bahasa Indonesia Paket 1 lengkap dengan seluruh bacaan, ilustrasi, serta tipe soal PG, MCMA, dan Kategorisasi.',
    instructions:
      'Bacalah setiap teks bacaan dan perhatikan ilustrasi dengan saksama sebelum memilih jawaban. Soal MCMA memiliki lebih dari satu jawaban benar.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: BINDO_PROVINSI_QUESTIONS,
  },
  {
    subject: 'matematika',
    title: 'Paket TPM Matematika SD 2025/2026: Paket 1 (30 Soal)',
    description:
      'Paket soal TPM 3 Matematika Tahun Pelajaran 2025/2026 Paket 1 mencakup pecahan, pola bilangan, KPK, bangun datar & ruang, pengukuran, dan pengolahan data lengkap dengan diagram asli.',
    instructions:
      'Amati setiap gambar, tabel, diagram batang, piktogram, dan neraca secara cermat sebelum menghitung.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: MTK_PROVINSI_QUESTIONS,
  },
  {
    subject: 'ipas',
    title: 'Paket TKAD IPAS SD 2026: Paket 3 (30 Soal)',
    description:
      'Naskah soal TKAD IPAS 2026 Paket 3 meliputi pancaindra, daur hidup, organ tubuh, ekosistem, perubahan wujud, energi, gaya, bunyi, cahaya, dan tata surya.',
    instructions:
      'Perhatikan setiap gambar, kartu belajar, dan tabel pengamatan dengan seksama. Untuk soal MCMA dan Kategorisasi, periksa semua pernyataan sebelum mengumpulkan jawaban.',
    category: 'Simulasi TKA',
    durationMinutes: 75,
    questions: IPAS_PROVINSI_QUESTIONS,
  },
];

export function seedTkaProvinsi2026ExamPackages(): void {
  const alreadySeeded = db
    .prepare(`SELECT value FROM app_settings WHERE key = 'tka_provinsi_2026_seeded_v1'`)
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
    for (const pkg of TKA_PROVINSI_2026_PACKAGES) {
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

    db.prepare(`INSERT OR IGNORE INTO app_settings (key, value) VALUES ('tka_provinsi_2026_seeded_v1', 'true')`).run();
  });

  tx();
}
