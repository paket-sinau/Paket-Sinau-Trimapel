export interface MathSubchapterMaterialDef {
  subchapterTitle: string;
  illustrationUrl?: string | null;
  videoUrl?: string | null;
  explanation: string;
  keyPoints: string[];
  examples: string[];
  summary: string;
  keywords: string[];
}

export interface MathChapterDef {
  orderIndex: number;
  title: string;
  subtitle: string;
  description: string;
  masteryTopicKey: string;
  videoUrl: string;
  videoTitle: string;
  materials: MathSubchapterMaterialDef[];
}

export const MATH_SEMBAGI_CHAPTERS: MathChapterDef[] = [
  // ============================================================================
  // BAB I — ELEMEN 1: BILANGAN (BILANGAN RASIONAL) — Materi 1–6
  // ============================================================================
  {
    orderIndex: 1,
    title: 'Pecahan Senilai Menggunakan Gambar dan Simbol Matematika',
    subtitle: 'BAB I · Materi 1 · Pembilang, Penyebut & Pecahan Senilai',
    description:
      'Memahami bagian-bagian pecahan (pembilang dan penyebut) serta menentukan pecahan senilai menggunakan gambar bagian benda dan simbol matematika melalui perkalian maupun pembagian.',
    masteryTopicKey: 'pecahan_senilai',
    videoUrl: 'https://www.youtube.com/watch?v=IgoKEbzvJjA',
    videoTitle: 'Pecahan Senilai Kelas 4–6 SD | Nita Cahyo',
    materials: [
      {
        subchapterTitle: 'Mengenal Bagian-Bagian Pecahan',
        illustrationUrl: '/assets/math_sembagi/bab1_bagian_pecahan.png',
        videoUrl: 'https://www.youtube.com/watch?v=IgoKEbzvJjA',
        explanation:
          'Bilangan pecahan adalah suatu bagian dari bilangan yang terbagi menjadi beberapa bagian yang sama besar. Pecahan ditulis dalam bentuk **a/b** dengan syarat **b ≠ 0**.\n\n| Bagian Pecahan | Letak | Arti |\n| --- | --- | --- |\n| Pembilang (a) | Di atas garis pecahan | Menunjukkan banyaknya bagian yang dipilih, diarsir, atau diambil |\n| Penyebut (b) | Di bawah garis pecahan | Menunjukkan seluruh bagian sama besar dari satu benda utuh |',
        keyPoints: [
          'Setiap potongan benda utuh harus dibagi sama besar agar dapat dinyatakan sebagai pecahan.',
          'Pembilang berada di bagian atas, sedangkan penyebut berada di bagian bawah dan tidak boleh bernilai nol.',
          'Contoh pada gambar lingkaran yang dibagi 12 bagian sama besar dengan 4 bagian berwarna biru: nilainya 4/12.',
        ],
        examples: [
          'Sebuah piza dipotong menjadi 8 bagian sama besar. Jika 2 potong diambil, bagian yang diambil ditulis 2/8.',
          'Sebuah persegi panjang dibagi menjadi 6 petak sama besar. Satu petak mewakili 1/6 dari keseluruhan bangun.',
        ],
        summary:
          'Pecahan a/b terdiri dari pembilang (a) sebagai bagian yang diamati dan penyebut (b) sebagai jumlah seluruh bagian yang sama besar.',
        keywords: ['pecahan', 'pembilang', 'penyebut', 'bagian sama besar'],
      },
      {
        subchapterTitle: 'Menentukan Pecahan Senilai dengan Gambar, Perkalian, dan Pembagian',
        illustrationUrl: '/assets/math_sembagi/bab1_senilai_pizza.png',
        videoUrl: 'https://www.youtube.com/watch?v=IgoKEbzvJjA',
        explanation:
          'Pecahan senilai adalah dua atau lebih pecahan yang memiliki nilai sama besar walaupun angka pembilang dan penyebutnya berbeda.\n\n| Cara Menentukan | Aturan Matematis | Contoh |\n| --- | --- | --- |\n| Perkalian | Kalikan pembilang dan penyebut dengan bilangan asli yang sama (n ≠ 0) | 1/2 = (1 × 2)/(2 × 2) = 2/4 = 3/6 |\n| Pembagian | Bagi pembilang dan penyebut dengan bilangan yang sama (faktor persekutuan) | 14/49 = (14 ÷ 7)/(49 ÷ 7) = 2/7 |\n| Gambar | Bandingkan luas bagian yang diarsir terhadap seluruh benda utuh | 2/4 lingkaran sama besar dengan 1/2 lingkaran |',
        keyPoints: [
          'Mengalikan pembilang dan penyebut dengan bilangan yang sama tidak mengubah nilai pecahan.',
          'Membagi pembilang dan penyebut dengan bilangan yang sama digunakan untuk menyederhanakan pecahan.',
          'Pada pita atau bangun datar, dua pecahan bernilai sama jika daerah yang ditunjukkan menutupi porsi yang sama.',
        ],
        examples: [
          'Bagian biru 4/12 disederhanakan dengan membagi 4: (4 ÷ 4)/(12 ÷ 4) = 1/3. Jadi 4/12 senilai dengan 1/3.',
          'Pecahan 3/4 senilai dengan 6/8, 9/12, dan 12/16 (dikalikan 2, 3, dan 4).',
          'Bu Aminah memotong kue menjadi 12 bagian sama besar. Sepertiga bagian diberikan kepada tetangga (4 potong = 1/3). Sisa 8 potong dibagi setengah ke kotak makan (4 potong) dan disajikan 4 potong (4/12 = 1/3).',
        ],
        summary:
          'Pecahan senilai dapat ditentukan dengan membandingkan gambar serta mengalikan atau membagi pembilang dan penyebut dengan bilangan sama bukan nol.',
        keywords: ['pecahan senilai', 'perkalian pecahan', 'pembagian pecahan', 'penyederhanaan'],
      },
    ],
  },
  {
    orderIndex: 2,
    title: 'Perbandingan dan Pengurutan Bilangan Pecahan',
    subtitle: 'BAB I · Materi 2 · Membandingkan & Mengurutkan Pecahan',
    description:
      'Menyederhanakan pecahan hingga paling sederhana, membandingkan dua pecahan menggunakan tanda <, >, atau =, serta mengurutkan berbagai bentuk pecahan dari terkecil maupun terbesar.',
    masteryTopicKey: 'perbandingan_pecahan',
    videoUrl: 'https://www.youtube.com/watch?v=BaYD52HibZ8',
    videoTitle: 'Membandingkan dan Mengurutkan Pecahan | Matematika SD',
    materials: [
      {
        subchapterTitle: 'Menyederhanakan dan Membandingkan Dua Pecahan',
        illustrationUrl: '/assets/math_sembagi/bab2_pembangkit.png',
        videoUrl: 'https://www.youtube.com/watch?v=BaYD52HibZ8',
        explanation:
          'Sebelum membandingkan pecahan, kenali dulu apakah penyebutnya sama atau berbeda.\n\n| Kondisi Pecahan | Cara Membandingkan | Contoh |\n| --- | --- | --- |\n| Penyebut sama | Bandingkan langsung pembilangnya | 5/8 > 3/8 karena 5 > 3 |\n| Pembilang sama | Penyebut lebih kecil nilainya lebih besar | 1/4 > 1/8 |\n| Penyebut berbeda | Samakan penyebut dengan KPK atau gunakan perkalian silang | 2/3 vs 3/4 → (2 × 4) = 8 < (3 × 3) = 9, jadi 2/3 < 3/4 |',
        keyPoints: [
          'Menyederhanakan pecahan dilakukan dengan membagi pembilang dan penyebut menggunakan FPB hingga tidak dapat dibagi lagi.',
          'Gunakan simbol < (kurang dari), > (lebih dari), dan = (sama dengan).',
          'Perkalian silang cepat: a/b dibanding c/d cukup bandingkan (a × d) dengan (b × c).',
        ],
        examples: [
          'Bentuk paling sederhana dari 16/28: bagi pembilang dan penyebut dengan FPB(16, 28) = 4 → 4/7.',
          'Pembangkit listrik menghasilkan kontribusi: PLTU 1/2 = 0,50 (50%), PLTA 0,075 (7,5%), PLTG 5% (0,05). Urutan kontribusi dari terbesar: PLTU, PLTA, PLTG.',
        ],
        summary:
          'Penyebut sama dibandingkan pembilangnya; penyebut berbeda disamakan dahulu dengan KPK atau diubah ke desimal/persen.',
        keywords: ['membandingkan pecahan', 'tanda perbandingan', 'perkalian silang', 'KPK', 'FPB'],
      },
      {
        subchapterTitle: 'Mengurutkan Berbagai Bentuk Pecahan',
        videoUrl: 'https://www.youtube.com/watch?v=BaYD52HibZ8',
        explanation:
          'Saat mengurutkan campuran pecahan biasa, pecahan campuran, desimal, dan persen, ubah semua bilangan ke satu bentuk yang sama (biasanya desimal dua atau tiga angka di belakang koma atau persen) agar tidak keliru.',
        keyPoints: [
          'Pastikan arah urutan yang diminta soal: dari yang terkecil ke terbesar atau dari yang terbesar ke terkecil.',
          'Setelah mengurutkan dalam bentuk desimal, tulis kembali hasilnya sesuai nama atau bentuk pecahan awal pada soal.',
          'Beri angka nol di belakang desimal agar jumlah angka di belakang koma sama saat dibandingkan (misalnya 0,7 ditulis 0,70).',
        ],
        examples: [
          'Urutan jarak lari Adi (4/5 = 0,80 km), Beni (7/10 = 0,70 km), dan Candra (9/20 = 0,45 km) dari yang terjauh adalah Adi, Beni, Candra.',
          'Berat bahan kue: tepung tapioka 1 4/5 kg (1,800 kg), gula pasir 15/8 kg (1,875 kg), tepung beras 1,700 kg, susu bubuk 6/4 kg (1,500 kg), margarin 1 3/8 kg (1,375 kg). Urutan dari terberat: gula pasir, tepung tapioka, tepung beras, susu bubuk, margarin.',
        ],
        summary:
          'Ubah semua pecahan ke satu bentuk yang seragam (desimal/persen/penyebut sama) untuk mengurutkan secara tepat.',
        keywords: ['mengurutkan pecahan', 'desimal', 'persen', 'urutan naik', 'urutan turun'],
      },
    ],
  },
  {
    orderIndex: 3,
    title: 'Relasi Berbagai Bentuk Pecahan (Pecahan Sederhana, Desimal, Persen)',
    subtitle: 'BAB I · Materi 3 · Konversi Pecahan, Desimal & Persen',
    description:
      'Mengubah pecahan biasa dan campuran ke bentuk desimal maupun persen serta sebaliknya untuk memecahkan masalah sehari-hari seperti takaran bahan dan potongan harga (diskon).',
    masteryTopicKey: 'relasi_pecahan',
    videoUrl: 'https://www.youtube.com/watch?v=KkvcjxSXZ2I',
    videoTitle: 'Mengubah Pecahan Biasa ke Bentuk Desimal dan Persen | Matematika Hebat',
    materials: [
      {
        subchapterTitle: 'Mengubah Pecahan Biasa, Campuran, Desimal, dan Persen',
        videoUrl: 'https://www.youtube.com/watch?v=KkvcjxSXZ2I',
        explanation:
          'Satu nilai pecahan dapat ditulis sebagai pecahan biasa/campuran, bilangan desimal (persepuluhan, perseratusan, perseribuan), maupun persen (perseratus, %).\n\n| Pecahan Biasa | Desimal | Persen |\n| --- | --- | --- |\n| 1/2 | 0,50 | 50% |\n| 1/4 | 0,25 | 25% |\n| 3/4 | 0,75 | 75% |\n| 1/5 | 0,20 | 20% |\n| 3/5 | 0,60 | 60% |\n| 3/20 | 0,15 | 15% |\n| 3/8 | 0,375 | 37,5% |\n| 7/8 | 0,875 | 87,5% |',
        keyPoints: [
          'Pecahan ke desimal: ubah penyebut menjadi 10, 100, atau 1.000, atau bagi pembilang dengan penyebut (porogapit).',
          'Desimal ke pecahan biasa: 1 angka di belakang koma per 10, 2 angka per 100, 3 angka per 1.000, lalu sederhanakan.',
          'Pecahan ke persen: kalikan dengan 100% atau ubah penyebut menjadi 100.',
          'Persen ke pecahan biasa: tulis sebagai a/100 lalu bagi pembilang dan penyebut dengan FPB-nya.',
        ],
        examples: [
          '7/8 = (7 × 125)/(8 × 125) = 875/1.000 = 0,875 = 87,5%.',
          '9/36 = 1/4 = 25/100 = 25%.',
          '0,65 = 65/100 = 13/20 = 65%.',
        ],
        summary:
          'Pecahan biasa, campuran, desimal, dan persen saling setara dan dapat dikonversi dengan basis 10, 100, atau 1.000.',
        keywords: ['konversi pecahan', 'pecahan desimal', 'persen', 'nilai tempat'],
      },
      {
        subchapterTitle: 'Penerapan Relasi Pecahan dalam Masalah Sehari-hari',
        videoUrl: 'https://www.youtube.com/watch?v=KkvcjxSXZ2I',
        explanation:
          'Bentuk persen dan desimal sangat sering muncul pada label diskon belanja, komposisi gizi, pembagian lahan, serta laporan persentase di kehidupan sehari-hari.',
        keyPoints: [
          'Diskon 20% artinya potongan sebesar 20/100 = 1/5 dari harga awal; harga yang dibayar adalah 80% dari harga awal.',
          '100% menyatakan satu bagian penuh (seluruhnya). Jika 25% sudah terpakai, maka tersisa 75% atau 3/4 bagian.',
        ],
        examples: [
          'Diskon 15% setara dengan 15/100 = 3/20 atau 0,15.',
          'Lahan seluas 1 1/4 ha (1,25 ha): 20% = 0,20 bagian ditanami kedelai (0,20 × 1,25 = 0,25 ha).',
        ],
        summary:
          'Menguasai pasangan umum pecahan–desimal–persen memudahkan penyelesaian soal diskon, perbandingan hasil, dan pembagian bagian.',
        keywords: ['diskon', 'persentase', 'masalah sehari-hari', 'pecahan setara'],
      },
    ],
  },
  {
    orderIndex: 4,
    title: 'Operasi Penjumlahan, Pengurangan, Perkalian, dan Pembagian Bilangan Cacah',
    subtitle: 'BAB I · Materi 4 · Garis Bilangan & Prioritas Operasi Hitung',
    description:
      'Memahami bilangan cacah pada garis bilangan serta menyelesaikan operasi hitung campuran (+, −, ×, ÷), diagram alir, dan soal cerita kontekstual dengan urutan prioritas yang benar.',
    masteryTopicKey: 'operasi_cacah',
    videoUrl: 'https://www.youtube.com/watch?v=3OpwtcOQAXc',
    videoTitle: 'Operasi Hitung Campuran Bilangan Cacah SD | I-Math Tutorial',
    materials: [
      {
        subchapterTitle: 'Mengenal Bilangan Cacah dan Prioritas Operasi Hitung',
        illustrationUrl: '/assets/math_sembagi/bab4_garis_cacah.png',
        videoUrl: 'https://www.youtube.com/watch?v=3OpwtcOQAXc',
        explanation:
          'Bilangan cacah adalah himpunan bilangan bulat yang tidak negatif, dimulai dari angka 0: {0, 1, 2, 3, 4, 5, ...}. Dalam operasi hitung campuran, urutan pengerjaan wajib mengikuti aturan prioritas.\n\n| Tingkatan | Operasi | Aturan Pengerjaan |\n| --- | --- | --- |\n| 1 (Tertinggi) | Tanda Kurung ( ) | Dikerjakan paling dahulu |\n| 2 | Perkalian (×) dan Pembagian (÷) | Setara, kerjakan urut dari kiri ke kanan |\n| 3 | Penjumlahan (+) dan Pengurangan (−) | Setara, kerjakan urut dari kiri ke kanan |',
        keyPoints: [
          'Bilangan cacah dimulai dari 0 dan tidak memuat bilangan negatif.',
          'Penjumlahan dan pengurangan bersusun harus meluruskan nilai tempat (satuan, puluhan, ratusan, ribuan).',
          'Perkalian dan pembagian selalu dikerjakan sebelum penjumlahan dan pengurangan, kecuali ada tanda kurung.',
        ],
        examples: [
          '12.679 + 1.337 − 3.948 + 19.256 = 14.016 − 3.948 + 19.256 = 10.068 + 19.256 = 29.324.',
          '24.318 − 4.856 + 19.543 − 32.074 = 19.462 + 19.543 − 32.074 = 39.005 − 32.074 = 6.931.',
        ],
        summary:
          'Gunakan urutan prioritas: kurung → kali/bagi (kiri ke kanan) → tambah/kurang (kiri ke kanan).',
        keywords: ['bilangan cacah', 'garis bilangan', 'operasi hitung campuran', 'prioritas'],
      },
      {
        subchapterTitle: 'Penerapan Operasi Hitung dan Diagram Alir (Flowchart)',
        illustrationUrl: '/assets/math_sembagi/bab4_flowchart.png',
        videoUrl: 'https://www.youtube.com/watch?v=3OpwtcOQAXc',
        explanation:
          'Pada soal cerita maupun diagram alir (flowchart), ikuti setiap instruksi langkah demi langkah dari mulai hingga selesai. Perhatikan syarat percabangan (Ya/Tidak) dengan teliti sebelum melanjutkan ke kotak berikutnya.',
        keyPoints: [
          'Tuliskan kalimat matematika dari soal cerita secara runtut (apa yang diketahui, apa yang ditambah/dikurang/dikalikan/dibagi).',
          'Pada soal belanja, hitung total belanja terlebih dahulu baru kurangkan dari uang yang dibayarkan untuk memperoleh uang kembalian.',
        ],
        examples: [
          'Pak Arjuna membeli 1 sepatu (Rp160.000), 1 tas (Rp128.000), dan 3 kaos (@ Rp35.000 = Rp105.000). Total belanja = Rp160.000 + Rp128.000 + Rp105.000 = Rp393.000. Jika membayar 4 lembar Rp100.000 (Rp400.000), uang kembalian = Rp7.000.',
          'Persediaan pakan 4.120 kg ditambah 45 karung × 60 kg = 4.120 + 2.700 = 6.820 kg.',
        ],
        summary:
          'Baca setiap langkah soal cerita atau diagram alir secara berurutan dan periksa kembali hasil penjumlahan, pengurangan, perkalian, serta pembagiannya.',
        keywords: ['soal cerita', 'flowchart', 'kembalian', 'belanja', 'perkalian', 'pembagian'],
      },
    ],
  },
  {
    orderIndex: 5,
    title: 'Operasi Hitung Bilangan Pecahan dengan Bilangan Asli',
    subtitle: 'BAB I · Materi 5 · Penjumlahan, Pengurangan, Perkalian & Pembagian Pecahan',
    description:
      'Menyelesaikan penjumlahan, pengurangan, perkalian, dan pembagian berbagai bentuk pecahan (biasa, campuran, desimal, persen) dengan bilangan asli maupun antarpecahan.',
    masteryTopicKey: 'operasi_pecahan',
    videoUrl: 'https://www.youtube.com/watch?v=HJsXexni6kU',
    videoTitle: 'Operasi Perkalian & Pembagian Bilangan Asli dengan Pecahan | Matematika Hebat',
    materials: [
      {
        subchapterTitle: 'Aturan Operasi Hitung Pecahan',
        illustrationUrl: '/assets/math_sembagi/bab5_susu_segar.png',
        videoUrl: 'https://www.youtube.com/watch?v=HJsXexni6kU',
        explanation:
          'Setiap bilangan asli n dapat ditulis dalam bentuk pecahan **n/1**. Saat melakukan operasi hitung pecahan, gunakan aturan sesuai jenis operasinya.\n\n| Operasi | Rumus Umum | Catatan Penting |\n| --- | --- | --- |\n| Penjumlahan / Pengurangan | a/c ± b/c = (a ± b)/c | Samakan penyebut dengan KPK jika penyebut berbeda |\n| Perkalian | a/b × c/d = (a × c)/(b × d) | Ubah pecahan campuran menjadi pecahan biasa dahulu |\n| Pembagian | a/b ÷ c/d = a/b × d/c | Ubah menjadi perkalian dengan kebalikan pecahan pembagi |',
        keyPoints: [
          'Pada penjumlahan/pengurangan desimal, luruskan tanda koma.',
          'Pada perkalian/pembagian campuran berbagai bentuk pecahan, ubah semuanya menjadi pecahan biasa agar mudah disederhanakan silang.',
          'Membagi suatu bilangan dengan 1/2 sama artinya dengan mengalikan bilangan tersebut dengan 2.',
        ],
        examples: [
          '1,2 ÷ 8% × 1/6 = (12/10 ÷ 8/100) × 1/6 = (6/5 × 100/8) × 1/6 = 15 × 1/6 = 2 1/2.',
          '50 + 12 ÷ 8% = 50 + (12 × 100/8) = 50 + 150 = 200.',
          'Susu segar dikemas ke dalam botol berukuran 1/2 liter atau 1/4 liter. Setiap 6 liter susu yang dikemas ke botol 1/2 liter menghasilkan 6 ÷ 1/2 = 6 × 2 = 12 botol.',
        ],
        summary:
          'Samakan penyebut untuk tambah/kurang, kalikan pembilang dan penyebut untuk kali, serta balik pecahan pembagi untuk bagi.',
        keywords: ['operasi pecahan', 'pecahan campuran', 'bilangan asli', 'kebalikan'],
      },
      {
        subchapterTitle: 'Menyelesaikan Soal Cerita Pecahan Bertahap',
        videoUrl: 'https://www.youtube.com/watch?v=HJsXexni6kU',
        explanation:
          'Dalam soal cerita bertahap, selalu bedakan antara **bagian yang diambil dari keseluruhan** dan **bagian yang diambil dari sisanya**. Hitung langkah demi langkah hingga satuan yang ditanyakan.',
        keyPoints: [
          'Kata kunci "dari" pada pecahan biasanya berarti operasi perkalian (contoh: 3/4 dari 40 kg = 3/4 × 40 = 30 kg).',
          'Kata kunci "dikemas menjadi kantong masing-masing ..." berarti operasi pembagian (sisa ÷ ukuran tiap kantong).',
        ],
        examples: [
          'Siti memiliki 40 kg tepung terigu. Sebanyak 3/4 bagian digunakan membuat kue (3/4 × 40 = 30 kg), sehingga tersisa 40 − 30 = 10 kg. Jika sisa tepung dikemas dalam kantong berisi 2 1/2 kg (5/2 kg), banyak kantong = 10 ÷ 5/2 = 10 × 2/5 = 4 kantong.',
          '12 ÷ 0,25 × 1/6 = (12 ÷ 1/4) × 1/6 = 48 × 1/6 = 8.',
        ],
        summary:
          'Identifikasi dulu jumlah terpakai, hitung sisa dengan teliti, lalu bagi sisa dengan ukuran setiap kemasan.',
        keywords: ['soal cerita pecahan', 'sisa', 'kemasan', 'pembagian pecahan'],
      },
    ],
  },
  {
    orderIndex: 6,
    title: 'Kelipatan, Faktor, KPK, dan FPB Bilangan Asli',
    subtitle: 'BAB I · Materi 6 · Kelipatan Persekutuan, Faktorisasi Prima & Soal Cerita',
    description:
      'Menentukan kelipatan, faktor, bilangan prima, KPK, dan FPB menggunakan kelipatan persekutuan, faktorisasi prima, atau tabel petak sawah serta menerapkannya dalam soal cerita.',
    masteryTopicKey: 'kpk_fpb',
    videoUrl: 'https://www.youtube.com/watch?v=5gO1fO9U3po',
    videoTitle: 'Menentukan KPK dan FPB dengan Faktorisasi Prima | Matematika Spekta',
    materials: [
      {
        subchapterTitle: 'Kelipatan, Faktor, dan Cara Menentukan KPK & FPB',
        illustrationUrl: '/assets/math_sembagi/bab6_kelipatan_persekutuan.png',
        videoUrl: 'https://www.youtube.com/watch?v=5gO1fO9U3po',
        explanation:
          'Kelipatan adalah hasil perkalian suatu bilangan dengan bilangan asli (1, 2, 3, ...). Faktor adalah bilangan yang dapat membagi habis suatu bilangan tanpa sisa. Bilangan prima adalah bilangan lebih dari 1 yang hanya memiliki dua faktor, yaitu 1 dan dirinya sendiri (2, 3, 5, 7, 11, 13, ...).\n\n| Konsep | Definisi | Aturan Faktorisasi Prima | Contoh (28, 42, 56) |\n| --- | --- | --- | --- |\n| KPK | Kelipatan Persekutuan Terkecil | Ambil semua faktor prima; jika sama pilih pangkat terbesar | 2³ × 3 × 7 = 168 |\n| FPB | Faktor Persekutuan Terbesar | Ambil hanya faktor prima yang sama dengan pangkat terkecil | 2 × 7 = 14 |',
        keyPoints: [
          'Pada metode tabel petak sawah (sengkedan), bagi semua bilangan dengan bilangan prima secara berurutan sampai baris akhir bernilai 1.',
          'FPB diperoleh dari perkalian pembagi yang berhasil membagi habis semua bilangan sekaligus.',
          'KPK diperoleh dari perkalian seluruh pembagi prima yang digunakan.',
        ],
        examples: [
          'Kelipatan 2 = 2, 4, 6, 8, 10, 12, ... dan kelipatan 3 = 3, 6, 9, 12, ... sehingga kelipatan persekutuannya 6, 12, 18, ... dan KPK(2, 3) = 6.',
          'Faktorisasi prima: 24 = 2³ × 3 dan 36 = 2² × 3². Maka KPK = 2³ × 3² = 72 dan FPB = 2² × 3 = 12.',
        ],
        summary:
          'KPK mengambil semua faktor prima dengan pangkat tertinggi, sedangkan FPB mengambil faktor prima yang sama dengan pangkat terendah.',
        keywords: ['kelipatan', 'faktor', 'bilangan prima', 'KPK', 'FPB', 'petak sawah'],
      },
      {
        subchapterTitle: 'Ciri Soal Cerita KPK dan FPB',
        illustrationUrl: '/assets/math_sembagi/bab6_kursus_melodi.png',
        videoUrl: 'https://www.youtube.com/watch?v=5gO1fO9U3po',
        explanation:
          'Bedakan kata kunci soal cerita agar tepat memilih KPK atau FPB.\n\n| Jenis | Kata Kunci Soal Cerita | Contoh Konteks |\n| --- | --- | --- |\n| KPK | setiap ... sekali, bersama-sama, serentak, bertemu lagi, kembali menyala | Jadwal les piano & gitar, lampu berkedip, tanggal bertemu lagi |\n| FPB | sama banyak, sebanyak-banyaknya, masing-masing, dibagi rata, paling banyak | Membagi bingkisan, paket sembako, jumlah kelompok terbanyak |',
        keyPoints: [
          'Pada soal tanggal/kalender, perhatikan jumlah hari setiap bulan (Jan 31, Feb 28 atau 29 pada tahun kabisat, Mar 31, Apr 30, Mei 31, Jun 30, Jul 31, Agu 31, Sep 30, Okt 31, Nov 30, Des 31).',
          'Pada soal pembagian paket (FPB), isi masing-masing barang per paket = jumlah barang ÷ FPB.',
        ],
        examples: [
          'Kelas piano setiap 3 hari sekali dan kelas gitar setiap 4 hari sekali. KPK(3, 4) = 12 hari, jadi jadwal keduanya bersamaan kembali setiap 12 hari sekali.',
          'Bingkisan terdiri dari 36 buku, 72 pensil, dan 48 penghapus. FPB(36, 72, 48) = 12 paket terbanyak. Setiap paket berisi 3 buku, 6 pensil, dan 4 penghapus.',
        ],
        summary:
          'KPK dipakai untuk jadwal berulang yang bertemu bersama; FPB dipakai untuk membagi beberapa jenis benda sama rata ke wadah terbanyak.',
        keywords: ['soal cerita KPK', 'soal cerita FPB', 'tahun kabisat', 'jadwal bersama'],
      },
    ],
  },

  // ============================================================================
  // BAB II — ELEMEN 2: GEOMETRI DAN PENGUKURAN — Materi 7–21
  // ============================================================================
  {
    orderIndex: 7,
    title: 'Bentuk Bangun Datar',
    subtitle: 'BAB II · Materi 7 · Segi Banyak, Segitiga & Sifat Segi Empat',
    description:
      'Mengenal pengertian segi banyak (beraturan dan tidak beraturan), pengelompokan segitiga berdasarkan sisi dan sudut, serta sifat-sifat delapan bangun datar segi empat.',
    masteryTopicKey: 'bangun_datar',
    videoUrl: 'https://www.youtube.com/watch?v=c-mfCyR_MJI',
    videoTitle: 'Sifat-Sifat Bangun Datar SD | Matematika Hebat',
    materials: [
      {
        subchapterTitle: 'Segi Banyak dan Pengelompokan Segitiga',
        illustrationUrl: '/assets/math_sembagi/bab7_pengertian_segi_banyak.png',
        videoUrl: 'https://www.youtube.com/watch?v=c-mfCyR_MJI',
        explanation:
          'Segi banyak (poligon) adalah bangun datar tertutup yang seluruh sisinya berupa ruas garis lurus. Bangun yang memiliki sisi lengkung (seperti lingkaran) bukan segi banyak.\n\n| Dasar Pengelompokan | Jenis Segitiga | Ciri Utama |\n| --- | --- | --- |\n| Panjang Sisi | Sama sisi | Ketiga sisi sama panjang, ketiga sudut 60° |\n| Panjang Sisi | Sama kaki | Dua sisi sama panjang, dua sudut alas sama besar |\n| Panjang Sisi | Sembarang | Ketiga sisi berbeda panjang |\n| Besar Sudut | Lancip | Ketiga sudutnya kurang dari 90° |\n| Besar Sudut | Siku-siku | Salah satu sudutnya tepat 90° |\n| Besar Sudut | Tumpul | Salah satu sudutnya lebih dari 90° |',
        keyPoints: [
          'Segi banyak beraturan memiliki semua sisi sama panjang dan semua sudut sama besar (contoh: segitiga sama sisi, persegi, segi lima beraturan).',
          'Segi banyak tidak beraturan memiliki panjang sisi atau besar sudut yang tidak sama (contoh: persegi panjang, trapesium, segitiga siku-siku).',
          'Jumlah ketiga sudut dalam setiap segitiga selalu 180°.',
        ],
        examples: [
          'Rambu lalu lintas berbentuk segitiga sama sisi dan lantai keramik persegi termasuk segi banyak beraturan.',
          'Jam dinding bundar bukan segi banyak karena sisinya melengkung.',
        ],
        summary:
          'Segi banyak dibentuk oleh garis lurus tertutup; segitiga dikelompokkan berdasarkan panjang sisi dan besar sudutnya.',
        keywords: ['segi banyak', 'segitiga sama sisi', 'sama kaki', 'siku-siku', 'tumpul', 'lancip'],
      },
      {
        subchapterTitle: 'Sifat-Sifat Bangun Segi Empat (Persegi, Persegi Panjang, Jajargenjang, Belah Ketupat, Layang-Layang, Trapesium)',
        illustrationUrl: '/assets/math_sembagi/bab7_segiempat_1.png',
        videoUrl: 'https://www.youtube.com/watch?v=c-mfCyR_MJI',
        explanation:
          'Perhatikan perbedaan sisi sejajar, sisi sama panjang, perpotongan diagonal, serta jumlah simetri lipat dan simetri putar pada setiap bangun segi empat.\n\n| Bangun Segi Empat | Sisi Sejajar | Sisi Sama Panjang | Diagonal Tegak Lurus | Simetri Lipat | Simetri Putar |\n| --- | --- | --- | --- | --- | --- |\n| Persegi | 2 pasang | 4 sisi sama | Ya (sama panjang) | 4 | 4 |\n| Persegi Panjang | 2 pasang | 2 pasang berhadapan | Tidak (sama panjang) | 2 | 2 |\n| Jajargenjang | 2 pasang | 2 pasang berhadapan | Tidak | 0 | 2 |\n| Belah Ketupat | 2 pasang | 4 sisi sama | Ya (tidak sama panjang) | 2 | 2 |\n| Layang-layang | Tidak ada | 2 pasang berdekatan | Ya | 1 | 1 |\n| Trapesium Sama Kaki | 1 pasang | 1 pasang kaki miring | Tidak (sama panjang) | 1 | 1 |\n| Trapesium Siku-siku | 1 pasang | Tidak ada | Tidak | 0 | 1 |\n| Trapesium Sembarang | 1 pasang | Tidak ada | Tidak | 0 | 1 |',
        keyPoints: [
          'Persegi dan belah ketupat sama-sama memiliki 4 sisi sama panjang dan diagonal tegak lurus; bedanya, keempat sudut persegi adalah 90°, sedangkan sudut belah ketupat terdiri dari sepasang sudut lancip dan sepasang sudut tumpul.',
          'Trapesium siku-siku memiliki tepat dua sudut siku-siku (90°).',
          'Jumlah keempat sudut dalam setiap bangun segi empat selalu 360°.',
        ],
        examples: [
          'Papan tulis kelas yang keempat sudutnya siku-siku dan dua pasang sisi berhadapan sama panjang berbentuk persegi panjang.',
          'Layang-layang memiliki dua pasang sisi berdekatan sama panjang, diagonal berpotongan tegak lurus, dan hanya 1 simetri lipat.',
        ],
        summary:
          'Kenali ciri pembeda setiap segi empat dari kesejajaran sisi, panjang sisi, sudut siku-siku, sifat diagonal, serta simetrinya.',
        keywords: ['persegi', 'persegi panjang', 'jajargenjang', 'belah ketupat', 'layang-layang', 'trapesium'],
      },
    ],
  },
  {
    orderIndex: 8,
    title: 'Konstruksi Bangun Ruang dan Visualisasi Spasial',
    subtitle: 'BAB II · Materi 8 · Kubus Satuan, Proyeksi & Jaring-Jaring',
    description:
      'Mengonstruksi dan mengurai susunan kubus satuan, menentukan tampilan bangun ruang dari arah depan, samping/kanan, dan atas, serta mengenali jaring-jaring dan sisi dadu.',
    masteryTopicKey: 'visualisasi_spasial',
    videoUrl: 'https://www.youtube.com/watch?v=SsLbrHWY7Jw',
    videoTitle: 'Mengonstruksi, Mengurai & Visualisasi Spasial Kubus dan Balok',
    materials: [
      {
        subchapterTitle: 'Mengonstruksi, Mengurai, dan Proyeksi Tiga Arah',
        illustrationUrl: '/assets/math_sembagi/bab8_proyeksi_warna.png',
        videoUrl: 'https://www.youtube.com/watch?v=SsLbrHWY7Jw',
        explanation:
          'Visualisasi spasial adalah kemampuan membayangkan bentuk benda tiga dimensi (kubus dan balok) ketika disusun, diurai, diputar, atau diamati dari sudut pandang berbeda.\n\n| Arah Pandang | Bagian yang Diamati | Cara Menentukan |\n| --- | --- | --- |\n| Tampak Depan | Lebar (kiri–kanan) dan tinggi | Ambil kolom tertinggi pada setiap lajur depan |\n| Tampak Kanan/Samping | Kedalaman (depan–belakang) dan tinggi | Ambil tumpukan tertinggi pada setiap baris samping |\n| Tampak Atas | Posisi alas (baris × kolom) | Tandai setiap petak yang terisi bila dilihat tegak lurus dari atas |',
        keyPoints: [
          'Hitung kubus satuan per lapisan (bawah, tengah, atas) agar kubus yang tersembunyi di belakang tidak terlewat.',
          'Jika kubus kecil berusuk r dimasukkan ke kardus balok (p × l × t), kapasitas = (p ÷ r) × (l ÷ r) × (t ÷ r).',
        ],
        examples: [
          'Kardus 40 cm × 20 cm × 30 cm diisi kotak kayu kubus rusuk 10 cm: kapasitas = 4 × 2 × 3 = 24 kotak (8 kotak per lapis, 3 tumpukan). Jika sudah terisi 8 kotak, masih diperlukan 16 kotak lagi.',
          'Balok transparan berukuran 5 × 3 × 3 memuat 45 kubus satuan; jika baru terisi 9 kubus satuan, masih kurang 36 kubus satuan.',
        ],
        summary:
          'Amati susunan 3D lapis demi lapis dan petakan proyeksi tertinggi dari arah depan, samping, dan atas.',
        keywords: ['kubus satuan', 'tampak depan', 'tampak kanan', 'tampak atas', 'proyeksi'],
      },
      {
        subchapterTitle: 'Jaring-Jaring Kubus dan Pola Sisi Berhadapan',
        illustrationUrl: '/assets/math_sembagi/bab8_konstruksi_kubus.png',
        videoUrl: 'https://www.youtube.com/watch?v=SsLbrHWY7Jw',
        explanation:
          'Jaring-jaring kubus adalah rangkaian 6 buah persegi yang jika dilipat membentuk bangun kubus tertutup tanpa tumpang tindih. Saat melipat jaring-jaring, dua sisi yang terpisah oleh satu persegi lurus selalu menjadi sisi yang saling berhadapan.',
        keyPoints: [
          'Pastikan orientasi gambar atau titik pada tiap sisi tetap searah saat jaring-jaring dilipat.',
          'Pada dadu standar, jumlah titik pada dua sisi berhadapan selalu 7 (1 dengan 6, 2 dengan 5, 3 dengan 4).',
        ],
        examples: [
          'Mengidentifikasi jaring-jaring kubus bergambar hewan: sisi yang terlihat bertemu di satu titik sudut harus berdampingan dan menghadap arah yang benar ketika dilipat.',
        ],
        summary:
          'Gunakan aturan lipatan sisi bersebelahan dan berhadapan untuk memeriksa kebenaran jaring-jaring maupun posisi sisi dadu.',
        keywords: ['jaring-jaring kubus', 'sisi berhadapan', 'dadu', 'visualisasi ruang'],
      },
    ],
  },
  {
    orderIndex: 9,
    title: 'Panjang Benda Menggunakan Satuan Baku',
    subtitle: 'BAB II · Materi 9 · Membaca Skala Penggaris & Meteran',
    description:
      'Mengenal alat ukur panjang baku (penggaris, meteran) dan membaca hasil pengukuran secara akurat, termasuk pengukuran yang tidak dimulai dari angka nol.',
    masteryTopicKey: 'satuan_panjang_dasar',
    videoUrl: 'https://www.youtube.com/watch?v=7Pnx-PEKAZ8',
    videoTitle: 'Pengukuran Panjang Benda dengan Satuan Baku SD',
    materials: [
      {
        subchapterTitle: 'Mengukur Panjang Benda dengan Tepat',
        illustrationUrl: '/assets/math_sembagi/bab9_penghapus.png',
        videoUrl: 'https://www.youtube.com/watch?v=7Pnx-PEKAZ8',
        explanation:
          'Alat ukur panjang baku meliputi penggaris/mistar (cm, mm), meteran pita (jahit), meteran gulung/rol (bangunan), jangka sorong, dan mikrometer sekrup.\n\n**Rumus Pengukuran Tidak Mulai dari Angka 0:**\nPanjang benda = Angka ujung akhir − Angka pangkal awal.',
        keyPoints: [
          'Pengukuran yang tepat dimulai tepat dari garis angka 0 pada penggaris.',
          'Jika pangkal benda diletakkan bukan di angka 0, jangan membaca angka akhirnya saja — kurangkan angka akhir dengan angka awal!',
          'Satuan yang umum tertera pada penggaris sekolah adalah sentimeter (cm) dengan garis-garis kecil milimeter (mm); 1 cm = 10 mm.',
        ],
        examples: [
          'Telepon genggam diletakkan dari angka 1 sampai angka 9 pada penggaris → panjangnya = 9 − 1 = 8 cm.',
          'Cutter diletakkan dari angka 2 sampai angka 18 → panjangnya = 18 − 2 = 16 cm.',
          'Bolpoin diletakkan dari angka 2 sampai angka 17 → panjangnya = 17 − 2 = 15 cm.',
        ],
        summary:
          'Selalu periksa angka pangkal dan ujung benda pada skala penggaris, lalu hitung selisihnya jika tidak dimulai dari 0.',
        keywords: ['penggaris', 'satuan baku', 'panjang benda', 'sentimeter', 'milimeter'],
      },
    ],
  },
  {
    orderIndex: 10,
    title: 'Hubungan Antar-Satuan Baku Panjang (mm, cm, dm, m, dam, hm, km)',
    subtitle: 'BAB II · Materi 10 · Tangga Konversi Panjang & Operasi Hitung',
    description:
      'Mengonversi satuan panjang antar-tingkatan tangga (km hingga mm) serta menyelesaikan operasi hitung dan soal cerita jarak maupun penyambungan benda.',
    masteryTopicKey: 'konversi_panjang',
    videoUrl: 'https://www.youtube.com/watch?v=Gc9reeLwvQo',
    videoTitle: 'Konversi & Operasi Hitung Satuan Panjang (km–mm)',
    materials: [
      {
        subchapterTitle: 'Tangga Satuan Panjang dan Aturan Konversi',
        illustrationUrl: '/assets/math_sembagi/bab10_tangga_panjang.png',
        videoUrl: 'https://www.youtube.com/watch?v=Gc9reeLwvQo',
        explanation:
          'Urutan tangga satuan panjang dari tertinggi ke terendah adalah **km → hm → dam → m → dm → cm → mm**.\n\n| Arah Tangga | Aturan | Contoh |\n| --- | --- | --- |\n| Turun 1 tingkat | Kalikan 10 (× 10) | 1 m = 10 dm = 100 cm = 1.000 mm |\n| Naik 1 tingkat | Bagi 10 (÷ 10) | 1.500 m = 1,5 km |\n| Sambungan benda | Dikurangi panjang himpitan | L total = L₁ + L₂ − panjang himpitan |',
        keyPoints: [
          'Setiap operasi penjumlahan atau pengurangan panjang wajib menyamakan satuannya terlebih dahulu sesuai pertanyaan.',
          'Jika dua tongkat disambung dengan cara dihimpitkan, panjang gabungan berkurang sebesar panjang bagian yang berhimpit.',
          'Jika tiga tongkat disambung, terdapat 2 sambungan (2 kali pengurangan panjang himpitan).',
        ],
        examples: [
          'Jarak 1,7 km = 1.700 m. Jika bagian rute sudah diketahui dalam m atau dam, ubah semua ke meter lalu kurangkan dari 1.700 m.',
          'Tongkat A = 237 cm, Tongkat B = 21,6 dm (216 cm), total panjang gabungan = 4,6 m (460 cm), dan masing-masing 2 sambungan dihimpit 120 mm (12 cm). Total himpitan = 24 cm. Maka panjang Tongkat C = 460 + 24 − 237 − 216 = 31 cm.',
        ],
        summary:
          'Turun tangga dikali 10 per tingkat, naik tangga dibagi 10 per tingkat; samakan satuan sebelum menghitung.',
        keywords: ['tangga panjang', 'konversi panjang', 'kilometer', 'meter', 'himpitan'],
      },
    ],
  },
  {
    orderIndex: 11,
    title: 'Volume Benda Menggunakan Satuan Baku',
    subtitle: 'BAB II · Materi 11 · Alat Ukur Volume & Perbandingan Tinggi Cairan',
    description:
      'Mengenal alat ukur volume baku (gelas ukur, labu erlenmeyer, pipet, buret), membaca skala cairan, serta membandingkan volume cairan pada wadah yang berukuran sama.',
    masteryTopicKey: 'satuan_volume_dasar',
    videoUrl: 'https://www.youtube.com/watch?v=eoBcqunp6Fw',
    videoTitle: 'Pengukuran Volume Satuan Baku (Liter dan Mililiter)',
    materials: [
      {
        subchapterTitle: 'Alat Ukur Volume dan Membaca Skala Cairan',
        illustrationUrl: '/assets/math_sembagi/bab11_alat_ukur.png',
        videoUrl: 'https://www.youtube.com/watch?v=eoBcqunp6Fw',
        explanation:
          'Volume (isi) menyatakan seberapa banyak ruang yang ditempati suatu zat cair atau benda. Alat ukur volume baku antara lain **gelas ukur, labu erlenmeyer, pipet, dan buret kimia**.\n\n| Jenis Wadah | Hubungan Volume & Tinggi Cairan |\n| --- | --- |\n| Wadah identik (bentuk & ukuran sama) | Volume lebih besar menghasilkan permukaan cairan lebih tinggi |\n| Gelas ukur berskala | Baca angka tepat pada garis permukaan datar cairan (sejajar mata) |',
        keyPoints: [
          'Satuan baku volume cair yang umum dipakai adalah liter (l) dan mililiter (ml).',
          'Pada beberapa botol berukuran sama, urutan volume dari terkecil ke terbesar sama dengan urutan tinggi permukaan cairan dari terendah ke tertinggi.',
        ],
        examples: [
          'Empat botol sama besar berisi madu: A = 325 ml, B = 200 ml, C = 450 ml, D = 275 ml. Urutan tinggi permukaan dari paling rendah ke paling tinggi adalah B, D, A, C.',
        ],
        summary:
          'Gunakan alat ukur baku untuk membaca volume cairan; pada wadah identik, semakin besar volume maka semakin tinggi permukaan cairannya.',
        keywords: ['volume', 'gelas ukur', 'liter', 'mililiter', 'tinggi cairan'],
      },
    ],
  },
  {
    orderIndex: 12,
    title: 'Hubungan Antar-Satuan Baku Volume (ml, cl, dl, l, dal, hl, kl)',
    subtitle: 'BAB II · Materi 12 · Tangga Konversi Liter & Kesetaraan dm³/cm³',
    description:
      'Mengonversi satuan volume berbasis liter (kl sampai ml) serta mengenal kesetaraan liter dengan desimeter kubik (dm³), mililiter dengan sentimeter kubik (cm³/cc), dan menerapkannya dalam soal cerita.',
    masteryTopicKey: 'konversi_volume',
    videoUrl: 'https://www.youtube.com/watch?v=9D9fBa6DZT0',
    videoTitle: 'Cara Mengubah Satuan Volume Berbasis Liter | Matematika Spekta',
    materials: [
      {
        subchapterTitle: 'Tangga Satuan Volume dan Kesetaraan Penting',
        illustrationUrl: '/assets/math_sembagi/bab12_tangga_volume.png',
        videoUrl: 'https://www.youtube.com/watch?v=9D9fBa6DZT0',
        explanation:
          'Urutan tangga satuan volume berbasis liter: **kl → hl → dal → l → dl → cl → ml**.\n\n| Arah / Kesetaraan | Aturan Konversi | Contoh |\n| --- | --- | --- |\n| Turun 1 tingkat | Kalikan 10 (× 10) | 1,5 l = 15 dl = 150 cl = 1.500 ml |\n| Naik 1 tingkat | Bagi 10 (÷ 10) | 330 ml = 33 cl; 180 ml = 18 cl |\n| Kesetaraan kubik | 1 l = 1 dm³; 1 ml = 1 cm³ = 1 cc | 1.000 ml = 1.000 cm³ = 1 l |',
        keyPoints: [
          'Untuk satuan liter (kl–ml), setiap turun satu tingkat dikali 10 dan naik satu tingkat dibagi 10.',
          'Samakan satuan ke ml atau liter sebelum menjumlahkan, mengurangkan, atau membagi isi botol ke gelas.',
        ],
        examples: [
          'Sendok ≈ 5 ml, cangkir kopi ≈ 180 ml (18 cl), kaleng cola ≈ 330 ml (33 cl), gayung ≈ 1 l, ember ≈ 8 l.',
          'Satu botol berisi 1,5 liter (1.500 ml) dituangkan ke gelas berukuran 250 ml → diperoleh 1.500 ÷ 250 = 6 gelas.',
          'Ibu membeli 3 botol × 1,5 liter (4.500 ml) dan 6 botol × 330 ml (1.980 ml = 1,98 liter). Total air = 6.480 ml. Jika tersisa 640 ml, air yang dituang ke wadah = 6.480 − 640 = 5.840 ml.',
        ],
        summary:
          'Turun 1 tangga volume liter dikali 10, naik 1 tangga dibagi 10, serta ingat 1 liter = 1.000 ml = 1 dm³.',
        keywords: ['tangga volume', 'liter', 'mililiter', 'sentiliter', 'konversi volume'],
      },
    ],
  },
  {
    orderIndex: 13,
    title: 'Berat Benda Menggunakan Satuan Baku',
    subtitle: 'BAB II · Materi 13 · Jenis Timbangan & Keseimbangan Neraca',
    description:
      'Mengenal macam-macam alat ukur berat baku (neraca dua lengan, neraca ohaus, timbangan digital, pegas, badan, duduk) serta menyelesaikan masalah keseimbangan timbangan.',
    masteryTopicKey: 'satuan_berat_dasar',
    videoUrl: 'https://www.youtube.com/watch?v=I4wxofAzzXQ',
    videoTitle: 'Mengukur Berat Benda Menggunakan Timbangan Satuan Baku',
    materials: [
      {
        subchapterTitle: 'Macam-Macam Alat Ukur Berat dan Neraca',
        illustrationUrl: '/assets/math_sembagi/bab13_alat_ukur_berat.png',
        videoUrl: 'https://www.youtube.com/watch?v=I4wxofAzzXQ',
        explanation:
          'Setiap jenis timbangan dirancang untuk benda dan ketelitian berbeda.\n\n| Jenis Timbangan | Kegunaan Utama |\n| --- | --- |\n| Neraca Dua Lengan | Mengukur benda ringan seperti emas dan obat dengan anak timbangan |\n| Neraca Ohaus | Mengukur massa benda di laboratorium secara teliti |\n| Timbangan Digital | Menimbang bahan kue/makanan dan menampilkan angka otomatis |\n| Timbangan Pegas (Gantung) | Menimbang benda digantung seperti karung atau buah |\n| Timbangan Badan | Mengukur berat badan manusia |\n| Timbangan Duduk (Pasar) | Menimbang hasil panen, beras, dan buah dengan anak timbangan |',
        keyPoints: [
          'Timbangan seimbang (datar) berarti jumlah berat di sisi kiri sama dengan jumlah berat di sisi kanan.',
          'Jika satu lengan neraca turun lebih rendah, maka beban di sisi tersebut lebih berat.',
          'Jika dua benda berbeda diletakkan bersama anak timbangan, berat benda dapat dicari dengan mengurangkan anak timbangan yang sama.',
        ],
        examples: [
          'Semangka seimbang dengan anak timbangan 1 kg + 500 g → berat semangka = 1.500 g (1,5 kg).',
          'Neraca Ruri: buku + 250 g (beban kotak) berada di kiri; di kanan terdapat A (200 g) + B (500 g) + buah naga. Bandingkan sisi kiri dan kanan sesuai posisi lengan timbangan.',
        ],
        summary:
          'Pilih timbangan sesuai benda yang diukur dan gunakan prinsip kesetimbangan (kiri = kanan) untuk menghitung massa yang belum diketahui.',
        keywords: ['timbangan', 'neraca', 'anak timbangan', 'berat baku', 'keseimbangan'],
      },
    ],
  },
  {
    orderIndex: 14,
    title: 'Hubungan Antar-Satuan Baku Berat (mg, cg, dg, g, dag, hg, kg)',
    subtitle: 'BAB II · Materi 14 · Tangga Berat, Ton, Kuintal & Ons',
    description:
      'Mengonversi satuan berat baku pada tangga kg–mg beserta satuan besar seperti ton, kuintal, ons (hg), dan pon dalam menyelesaikan soal cerita.',
    masteryTopicKey: 'konversi_berat',
    videoUrl: 'https://www.youtube.com/watch?v=WApyljqTkpg',
    videoTitle: 'Konversi Satuan Berat: Ton, Kuintal, Ons & Kg | Matematika Spekta',
    materials: [
      {
        subchapterTitle: 'Tangga Satuan Berat dan Kesetaraan Satuan Besar',
        illustrationUrl: '/assets/math_sembagi/bab14_tangga_berat.png',
        videoUrl: 'https://www.youtube.com/watch?v=WApyljqTkpg',
        explanation:
          'Urutan tangga satuan berat: **kg → hg (ons) → dag → g → dg → cg → mg**. Setiap turun satu tingkat dikali 10, dan setiap naik satu tingkat dibagi 10.\n\n| Kesetaraan Satuan Besar | Nilai Setara |\n| --- | --- |\n| 1 ton | 1.000 kg = 10 kuintal |\n| 1 kuintal | 100 kg |\n| 1 kg | 10 hg (ons) = 1.000 gram |\n| 1 ons (1 hg) | 100 gram |\n| 1 pon | 0,5 kg = 5 ons = 500 gram |',
        keyPoints: [
          'Selalu samakan semua bahan ke satu satuan (misalnya gram atau kg) sebelum menjumlahkan atau mengurangkan.',
          'Hati-hati membedakan kg ke g (× 1.000) dan hg/ons ke g (× 100).',
        ],
        examples: [
          'Bahan jamu Sari: kunyit 2 kg 500 g = 2.500 g, asam jawa 1 kg 750 g = 1.750 g, gula merah 750 g. Total berat bahan = 2.500 + 1.750 + 750 = 5.000 g = 5 kg.',
          '2 ton + 3 kuintal + 50 kg = 2.000 + 300 + 50 = 2.350 kg.',
        ],
        summary:
          'Gunakan tangga kg–mg (× 10 / ÷ 10 per tingkat) dan hafalkan 1 ton = 1.000 kg, 1 kuintal = 100 kg, 1 ons = 100 g.',
        keywords: ['tangga berat', 'ton', 'kuintal', 'ons', 'kilogram', 'gram'],
      },
    ],
  },
  {
    orderIndex: 15,
    title: 'Waktu',
    subtitle: 'BAB II · Materi 15 · Jam Analog, Jam Digital & Stopwatch',
    description:
      'Mengenal alat ukur waktu (jam analog, jam digital, stopwatch), membaca jarum jam/menit/detik serta format waktu 12 jam dan 24 jam.',
    masteryTopicKey: 'pengukuran_waktu',
    videoUrl: 'https://www.youtube.com/watch?v=E5M8OomPgKI',
    videoTitle: 'Membaca Jarum Jam, Menit & Detik pada Jam Analog',
    materials: [
      {
        subchapterTitle: 'Membaca Jam Analog dan Jam Digital',
        illustrationUrl: '/assets/math_sembagi/bab15_alat_waktu.png',
        videoUrl: 'https://www.youtube.com/watch?v=E5M8OomPgKI',
        explanation:
          'Alat ukur waktu meliputi **jam analog** (menggunakan jarum jam, menit, detik), **jam digital** (menampilkan angka langsung), dan **stopwatch** (mengukur durasi singkat secara akurat).\n\n| Bagian Jam Analog | Arti / Nilai |\n| --- | --- |\n| Jarum pendek | Menunjukkan jam |\n| Jarum panjang | Menunjukkan menit (1 jarak angka = 5 menit) |\n| Jarum tipis/merah | Menunjukkan detik (1 jarak angka = 5 detik) |\n| Format 24 jam | Siang–malam = jam + 12 (contoh: 14.30 = 02.30 siang) |',
        keyPoints: [
          'Pada jam digital berformat JJ:MM (seperti 10:58), dua angka depan menunjukkan jam (10) dan dua angka belakang menunjukkan menit (58).',
          'Satu putaran penuh jarum menit (60 menit) menggerakkan jarum jam sejauh 1 angka.',
        ],
        examples: [
          'Jam digital menunjukkan 10:58 artinya pukul 10 lebih 58 menit (2 menit menuju pukul 11.00).',
          'Jarum pendek di antara 8 dan 9 serta jarum panjang di angka 3 menunjukkan pukul 08.15.',
        ],
        summary:
          'Baca jam analog dari jarum pendek (jam) dan jarum panjang (menit × 5); baca jam digital dari pasangan angka jam:menit.',
        keywords: ['jam analog', 'jam digital', 'stopwatch', 'format 24 jam', 'jarum jam'],
      },
    ],
  },
  {
    orderIndex: 16,
    title: 'Hubungan Antar-Satuan Waktu (Detik, Menit, Jam, Hari, Pekan, Bulan, Tahun)',
    subtitle: 'BAB II · Materi 16 · Konversi Waktu & Durasi Kegiatan',
    description:
      'Mengonversi satuan waktu mulai dari detik hingga tahun serta menghitung lama waktu (durasi) suatu kegiatan dengan pengurangan maupun penjumlahan bersusun waktu.',
    masteryTopicKey: 'konversi_waktu',
    videoUrl: 'https://www.youtube.com/watch?v=Q3zKXzD6ikw',
    videoTitle: 'Konversi Satuan Waktu (Detik, Menit, Jam) & Contoh Soal',
    materials: [
      {
        subchapterTitle: 'Konversi Satuan Waktu dan Menghitung Durasi',
        illustrationUrl: '/assets/math_sembagi/bab16_jam_bulusi.png',
        videoUrl: 'https://www.youtube.com/watch?v=Q3zKXzD6ikw',
        explanation:
          'Konversi waktu menggunakan kelipatan **60** (jam–menit–detik), **24** (hari–jam), **7** (pekan–hari), dan satuan kalender.\n\n| Satuan | Kesetaraan |\n| --- | --- |\n| 1 menit | 60 detik |\n| 1 jam | 60 menit = 3.600 detik |\n| 1 hari | 24 jam |\n| 1 minggu / pekan | 7 hari |\n| 1 bulan | 30 hari (rata-rata; Feb 28/29 hari) |\n| 1 tahun | 12 bulan = 52 minggu = 365 hari (kabisat 366 hari) |\n| 1 lustrum / windu / dasawarsa / abad | 5 / 8 / 10 / 100 tahun |',
        keyPoints: [
          'Durasi kegiatan = Waktu selesai − Waktu mulai.',
          'Saat meminjam 1 jam dalam pengurangan waktu bersusun, tambahkan 60 menit (bukan 100 menit).',
          'Saat penjumlahan menghasilkan ≥ 60 menit, kurangi 60 dan tambahkan 1 jam.',
        ],
        examples: [
          'Bu Lusi mulai memasak pukul 08.15 dan selesai pukul 10.25. Lama memasak = 10.25 − 08.15 = 2 jam 10 menit.',
          '2 jam 35 menit = (2 × 60) + 35 = 155 menit.',
        ],
        summary:
          'Gunakan basis 60 saat meminjam atau menyimpan jam–menit–detik agar perhitungan durasi selalu akurat.',
        keywords: ['konversi waktu', 'durasi', 'detik', 'menit', 'jam', 'windu', 'abad'],
      },
    ],
  },
  {
    orderIndex: 17,
    title: 'Laju Perubahan (Kecepatan)',
    subtitle: 'BAB II · Materi 17 · Hubungan Jarak, Kecepatan & Waktu (JKW)',
    description:
      'Memahami rumus segitiga JKW (Jarak, Kecepatan, Waktu), mengonversi satuan kecepatan (km/jam ↔ m/detik), serta menyelesaikan soal waktu tempuh dan berpapasan.',
    masteryTopicKey: 'kecepatan',
    videoUrl: 'https://www.youtube.com/watch?v=L_cxPIwFRQc',
    videoTitle: 'Menghitung Kecepatan, Jarak, dan Waktu SD',
    materials: [
      {
        subchapterTitle: 'Rumus Segitiga JKW dan Satuan Kecepatan',
        illustrationUrl: '/assets/math_sembagi/bab17_segitiga_jkw.png',
        videoUrl: 'https://www.youtube.com/watch?v=L_cxPIwFRQc',
        explanation:
          'Kecepatan menyatakan seberapa jauh jarak yang ditempuh dalam setiap satuan waktu. Gunakan segitiga ajaib **JKW** (Jarak di atas; Kecepatan dan Waktu di bawah).\n\n| Besaran yang Dicari | Rumus | Satuan Umum |\n| --- | --- | --- |\n| Jarak (J) | J = K × W | km atau m |\n| Kecepatan (K) | K = J ÷ W | km/jam atau m/detik |\n| Waktu (W) | W = J ÷ K | jam, menit, atau detik |',
        keyPoints: [
          'Pastikan satuan jarak dan waktu selaras (misalnya jika K dalam km/jam, ubah J ke km dan W ke jam).',
          'Waktu tiba = Waktu berangkat + Lama perjalanan (+ waktu istirahat jika ada).',
          'Untuk dua kendaraan saling berpapasan yang berangkat bersamaan: Waktu berpapasan = Jarak total ÷ (K₁ + K₂).',
        ],
        examples: [
          'Jarak 120 km ditempuh dalam 2 jam → Kecepatan = 120 ÷ 2 = 60 km/jam.',
          'Rumah Alfa ke sekolah 1,5 km dan sekolah ke rumah Farid 0,5 km (total jarak = 2 km). Jika kecepatan berbeda, hitung waktu masing-masing dengan W = J ÷ K lalu bandingkan waktu tiba.',
        ],
        summary:
          'Ingat segitiga JKW: J = K × W, K = J ÷ W, dan W = J ÷ K dengan satuan jarak dan waktu yang selalu serasi.',
        keywords: ['kecepatan', 'jarak', 'waktu', 'JKW', 'berpapasan'],
      },
    ],
  },
  {
    orderIndex: 18,
    title: 'Keliling dan Luas Bangun Datar (Segitiga, Segiempat, Segi Banyak, dan Lingkaran)',
    subtitle: 'BAB II · Materi 18 · Rumus Keliling, Luas & Bangun Gabungan',
    description:
      'Menguasai rumus keliling dan luas segitiga, persegi, persegi panjang, jajargenjang, belah ketupat, layang-layang, trapesium, lingkaran, serta bangun datar gabungan dan segi banyak.',
    masteryTopicKey: 'keliling_luas',
    videoUrl: 'https://www.youtube.com/watch?v=dn1GYXR6b5E',
    videoTitle: 'Keliling dan Luas Bangun Datar SD | CordovaTV',
    materials: [
      {
        subchapterTitle: 'Rumus Keliling dan Luas Segitiga, Persegi, Persegi Panjang, Jajargenjang & Belah Ketupat',
        illustrationUrl: '/assets/math_sembagi/bab18_rumus_1_5.png',
        videoUrl: 'https://www.youtube.com/watch?v=dn1GYXR6b5E',
        explanation:
          'Keliling (K) adalah jumlah panjang seluruh sisi terluar suatu bangun datar. Luas (L) adalah ukuran daerah yang tertutup di dalam bangun datar tersebut.\n\n| No | Bangun Datar | Rumus Keliling (K) | Rumus Luas (L) |\n| --- | --- | --- | --- |\n| 1 | Segitiga | K = a + b + c | L = 1/2 × a × t |\n| 2 | Persegi | K = 4 × s | L = s × s = s² |\n| 3 | Persegi Panjang | K = 2 × (p + l) | L = p × l |\n| 4 | Jajargenjang | K = 2 × (a + b) | L = a × t |\n| 5 | Belah Ketupat | K = 4 × s | L = 1/2 × d₁ × d₂ |',
        keyPoints: [
          'Tinggi (t) pada segitiga dan jajargenjang selalu tegak lurus (90°) terhadap alas (a).',
          'Satuan keliling berupa satuan panjang (cm, m), sedangkan satuan luas berupa satuan persegi (cm², m²).',
        ],
        examples: [
          'Lukisan A (10 × 100 cm = 1.000 cm²), B (100 × 90 cm = 9.000 cm²), C (50 × 90 cm = 4.500 cm²), D (30 × 30 cm = 900 cm²). Pada dinding 5.500 cm², pasangan yang muat adalah A dan C (5.500 cm²) atau C dan D (5.400 cm²).',
        ],
        summary:
          'Keliling menjumlahkan semua sisi tepi bangun; luas menghitung daerah bagian dalam menggunakan rumus masing-masing bangun.',
        keywords: ['keliling', 'luas', 'segitiga', 'persegi', 'jajargenjang', 'belah ketupat'],
      },
      {
        subchapterTitle: 'Rumus Layang-Layang, Trapesium, Lingkaran, dan Bangun Gabungan',
        illustrationUrl: '/assets/math_sembagi/bab18_rumus_6_8.png',
        videoUrl: 'https://www.youtube.com/watch?v=dn1GYXR6b5E',
        explanation:
          'Berikut rumus keliling dan luas untuk layang-layang, trapesium, dan **lingkaran**.\n\n| No | Bangun Datar | Rumus Keliling (K) | Rumus Luas (L) |\n| --- | --- | --- | --- |\n| 6 | Layang-layang | K = 2 × (a + b) | L = 1/2 × d₁ × d₂ |\n| 7 | Trapesium | K = a + b + c + d | L = 1/2 × (a + b) × t (a, b sejajar) |\n| 8 | Lingkaran | K = 2 × π × r atau K = π × d | L = π × r² atau L = 1/4 × π × d² |',
        keyPoints: [
          'Gunakan π = 22/7 jika jari-jari (r) atau diameter (d) kelipatan 7; gunakan π = 3,14 jika bukan kelipatan 7.',
          'Diameter lingkaran d = 2 × r (jari-jari r = d ÷ 2).',
          'Pada bangun datar gabungan, keliling hanya menjumlahkan **sisi luar** saja (sisi berhimpit di dalam tidak dihitung).',
        ],
        examples: [
          'Kebun trapesium sama kaki: sisi sejajar 20 m dan 32 m, tinggi 8 m, sisi miring 8 + 2 = 10 m. Keliling = 20 + 32 + 10 + 10 = 72 m. Biaya pagar Rp35.000/m = 72 × Rp35.000 = Rp2.520.000.',
          'Gabungan persegi panjang (20 × 14 cm) dan setengah lingkaran (d = 14 cm, r = 7 cm): Luas = (20 × 14) + (1/2 × 22/7 × 7 × 7) = 280 + 77 = 357 cm².',
          'Segi banyak pada petak terdiri dari 10 segitiga sama luas (18 cm² tiap segitiga): luas keseluruhan = 180 cm², luas tidak diarsir (9 segitiga) = 162 cm².',
        ],
        summary:
          'Pada lingkaran gunakan π = 22/7 atau 3,14; pada bangun gabungan pisahkan bagian untuk luas dan hitung sisi terluar saja untuk keliling.',
        keywords: ['layang-layang', 'trapesium', 'lingkaran', 'pi', 'jari-jari', 'diameter', 'bangun gabungan'],
      },
    ],
  },
  {
    orderIndex: 19,
    title: 'Volume Bangun Ruang (Kubus, Balok, dan Gabungannya)',
    subtitle: 'BAB II · Materi 19 · Rumus Volume & Kapasitas Wadah',
    description:
      'Menghitung volume kubus, balok, serta bangun ruang gabungan, termasuk konversi cm³ atau dm³ ke liter dalam permasalahan pengemasan dan pengisian air.',
    masteryTopicKey: 'volume_bangun_ruang',
    videoUrl: 'https://www.youtube.com/watch?v=XcbKp8rHoDE',
    videoTitle: 'Menghitung Volume Kubus, Balok & Bangun Ruang Gabungan SD',
    materials: [
      {
        subchapterTitle: 'Volume Kubus dan Balok',
        illustrationUrl: '/assets/math_sembagi/bab19_kubus_balok.png',
        videoUrl: 'https://www.youtube.com/watch?v=XcbKp8rHoDE',
        explanation:
          'Volume bangun ruang menyatakan banyaknya kubus satuan yang dapat mengisi penuh ruang di dalam bangun tersebut.\n\n| Bangun Ruang | Unsur | Rumus Volume (V) |\n| --- | --- | --- |\n| Kubus | Rusuk (r) sama panjang | V = r × r × r = r³ |\n| Balok | Panjang (p), lebar (l), tinggi (t) | V = p × l × t |',
        keyPoints: [
          'Satuan volume adalah kubik (cm³, dm³, m³). Ingat: **1 dm³ = 1 liter** dan **1 cm³ = 1 ml**.',
          'Jika panjang rusuk kubus dicari dari volume, gunakan akar pangkat tiga (misalnya ∛216 = 6 cm karena 6 × 6 × 6 = 216).',
          'Untuk menghitung berapa kubus kecil yang muat dalam kardus balok, bagi masing-masing ukuran p, l, dan t dengan rusuk kubus (bulatkan ke bawah) lalu kalikan!',
        ],
        examples: [
          'Wadah balok 12 dm × 4 dm × 8 dm memiliki volume penuh = 384 dm³ (384 liter). Jika sudah terisi 150 liter, air yang perlu ditambahkan = 384 − 150 = 234 liter.',
          'Kardus rubik kecil bervolume 216 cm³ memiliki rusuk 6 cm. Di dalam kardus besar 48 × 30 × 37 cm: panjang muat 48÷6 = 8, lebar muat 30÷6 = 5, tinggi muat 37÷6 = 6 (sisa 1 cm) → total = 8 × 5 × 6 = 240 kotak rubik.',
        ],
        summary:
          'Volume kubus = r³ dan volume balok = p × l × t; perhatikan pembulatan ke bawah pada susunan kotak di dalam kardus.',
        keywords: ['volume kubus', 'volume balok', 'akar pangkat tiga', 'liter', 'dm³'],
      },
      {
        subchapterTitle: 'Volume Bangun Ruang Gabungan',
        illustrationUrl: '/assets/math_sembagi/bab19_gabungan.png',
        videoUrl: 'https://www.youtube.com/watch?v=XcbKp8rHoDE',
        explanation:
          'Untuk menghitung volume bangun ruang gabungan, bagi bangun tersebut menjadi beberapa kubus atau balok terpisah, hitung volume masing-masing bangun, lalu jumlahkan seluruhnya.',
        keyPoints: [
          'Teliti menentukan ukuran sisi yang tidak tertulis dengan membandingkan sisi sejajar yang sudah diketahui.',
          'Volume gabungan = V₁ + V₂ (+ V₃ jika ada tiga bangun).',
        ],
        examples: [
          'Dua bangun kubus berhimpitan masing-masing rusuk 12 cm dan 6 cm: V total = (12³) + (6³) = 1.728 + 216 = 1.944 cm³.',
        ],
        summary:
          'Pecah bangun gabungan menjadi bangun-bangun sederhana (kubus/balok) lalu jumlahkan volumenya.',
        keywords: ['bangun ruang gabungan', 'kubus', 'balok', 'volume total'],
      },
    ],
  },
  {
    orderIndex: 20,
    title: 'Besar Sudut',
    subtitle: 'BAB II · Materi 20 · Jenis Sudut & Hubungan Sudut Bangun Datar',
    description:
      'Mengenal jenis-jenis sudut, membaca busur derajat, menghitung sudut bertolak belakang, serta menentukan besar sudut yang belum diketahui pada segitiga dan segi empat.',
    masteryTopicKey: 'besar_sudut',
    videoUrl: 'https://www.youtube.com/watch?v=-SoT6A65IQ4',
    videoTitle: 'Pengukuran Besar Sudut pada Bangun Datar | SayaBisa',
    materials: [
      {
        subchapterTitle: 'Jenis Sudut dan Sudut Bertolak Belakang',
        illustrationUrl: '/assets/math_sembagi/bab20_gunting.png',
        videoUrl: 'https://www.youtube.com/watch?v=-SoT6A65IQ4',
        explanation:
          'Sudut terbentuk dari dua sinar garis yang bertemu pada satu titik sudut, diukur dalam satuan **derajat (°)** menggunakan busur derajat.\n\n| Jenis Sudut | Besar Sudut | Contoh |\n| --- | --- | --- |\n| Lancip | Antara 0° dan 90° | 30°, 45°, 75° |\n| Siku-siku | Tepat 90° | Pojok buku, sudut persegi |\n| Tumpul | Antara 90° dan 180° | 110°, 135° |\n| Lurus | Tepat 180° | Garis lurus mendatar |\n| Refleks | Antara 180° dan 360° | Sudut luar besar |',
        keyPoints: [
          'Dua sudut yang saling bertolak belakang (seperti pada gunting terbuka) memiliki besar yang **sama**.',
          'Dua sudut yang berpelurus (membentuk garis lurus) berjumlah **180°**.',
          'Dua sudut yang berpenyiku (membentuk siku-siku) berjumlah **90°**.',
        ],
        examples: [
          'Pada gambar gunting terbuka, sudut bawah 35° bertolak belakang dengan sudut atas, sehingga sudut atas juga 35°.',
          'Pada stapler terbuka dengan sudut bawah 15° dan membentuk sudut lurus terhadap garis mendatar, sudut pelurusnya = 180° − 15° = 165°.',
        ],
        summary:
          'Ingat sifat kunci sudut: siku-siku = 90°, lurus = 180°, sudut bertolak belakang sama besar.',
        keywords: ['besar sudut', 'sudut lancip', 'siku-siku', 'tumpul', 'berpelurus', 'bertolak belakang'],
      },
      {
        subchapterTitle: 'Menentukan Sudut pada Segitiga dan Segi Empat',
        illustrationUrl: '/assets/math_sembagi/bab20_trapesium_rian.png',
        videoUrl: 'https://www.youtube.com/watch?v=-SoT6A65IQ4',
        explanation:
          'Sifat jumlah sudut pada bangun datar memudahkan kita mencari sudut yang belum diketahui tanpa busur derajat.\n\n| Bangun Datar | Aturan Sudut |\n| --- | --- |\n| Segitiga | Jumlah ketiga sudut = 180° |\n| Segi Empat (umum) | Jumlah keempat sudut = 360° |\n| Jajargenjang & Belah Ketupat | Sudut berhadapan sama besar; dua sudut berdekatan berjumlah 180° |\n| Trapesium Sama Kaki | Sepasang sudut alas sama besar; sudut sepihak antara sisi sejajar berjumlah 180° |',
        keyPoints: [
          'Pada segitiga sama kaki, kedua sudut di kaki yang sama memiliki besar yang sama.',
          'Pada perpotongan diagonal belah ketupat dan layang-layang, sudut di pusat selalu 90° (siku-siku).',
        ],
        examples: [
          'Jajargenjang dengan salah satu sudut 115° memiliki sudut di sebelahnya = 180° − 115° = 65° dan sudut berhadapannya = 115°.',
          'Trapesium sama kaki Rian memiliki tinggi tegak lurus (90°) dari titik D ke AB dan sudut kecil di D sebesar 25°. Maka sudut A = 180° − 90° − 25° = 65°, sudut B = 65°, serta sudut C = D = 180° − 65° = 115°.',
        ],
        summary:
          'Gunakan jumlah sudut segitiga (180°) dan segi empat (360°) serta sifat sudut berdekatan = 180° untuk menghitung sudut yang dicari.',
        keywords: ['sudut segitiga', 'sudut segi empat', 'jajargenjang', 'trapesium', 'belah ketupat'],
      },
    ],
  },
  {
    orderIndex: 21,
    title: 'Penaksiran Ukuran',
    subtitle: 'BAB II · Materi 21 · Pembulatan ke Satuan Terdekat & Taksiran',
    description:
      'Membulatkan ukuran panjang, berat, dan volume ke satuan, puluhan, atau ratusan terdekat serta melakukan penaksiran hasil pengukuran dalam kehidupan sehari-hari.',
    masteryTopicKey: 'penaksiran',
    videoUrl: 'https://www.youtube.com/watch?v=nRAv3boSDio',
    videoTitle: 'Pembulatan dan Penaksiran Ukuran Matematika SD | kejarcita',
    materials: [
      {
        subchapterTitle: 'Aturan Pembulatan dan Penaksiran Ukuran Benda',
        illustrationUrl: '/assets/math_sembagi/bab21_timbangan_siti.png',
        videoUrl: 'https://www.youtube.com/watch?v=nRAv3boSDio',
        explanation:
          'Penaksiran ukuran digunakan untuk memperkirakan hasil pengukuran atau perhitungan secara cepat dan mendekati nilai sebenarnya.\n\n| Jenis Taksiran | Aturan | Contoh |\n| --- | --- | --- |\n| Pembulatan ke satuan terdekat | Lihat angka persepuluhan: < 5 bulatkan ke bawah, ≥ 5 bulatkan ke atas | 2,4 kg → 2 kg; 2,7 kg → 3 kg |\n| Pembulatan ke puluhan terdekat | Lihat angka satuan: 0–4 turun, 5–9 naik | 43 cm → 40 cm; 48 cm → 50 cm |\n| Pembulatan ke ratusan terdekat | Lihat angka puluhan: < 50 turun, ≥ 50 naik | 320 ml → 300 ml; 370 ml → 400 ml |',
        keyPoints: [
          'Saat menaksir berat buah di timbangan analog, perhatikan posisi jarum terhadap angka skala terdekat.',
          'Penaksiran uang atau total belanja dilakukan dengan membulatkan tiap harga ke ribuan atau puluhan ribu terdekat sebelum menjumlahkan.',
          'Untuk barang yang harus "cukup" (seperti tali/kain/wadah), periksa apakah taksiran bawah atau taksiran atas yang lebih aman.',
        ],
        examples: [
          'Siti menimbang tomat dan jarum timbangan menunjuk tepat di antara angka 2 dan 3 kg, sedikit melewati 2,5 kg → taksiran terdekat adalah 3 kg.',
          'Taksiran total berat apel 2,8 kg (≈ 3 kg), jeruk 1,2 kg (≈ 1 kg), dan anggur 0,9 kg (≈ 1 kg) ≈ 5 kg.',
        ],
        summary:
          'Aturan pembulatan: angka 0–4 dibulatkan ke bawah dan angka 5–9 dibulatkan ke atas sesuai nilai tempat yang diminta.',
        keywords: ['penaksiran', 'pembulatan', 'satuan terdekat', 'timbangan', 'perkiraan'],
      },
    ],
  },

  // ============================================================================
  // BAB III — ELEMEN 3: DATA (PENYAJIAN DAN PENGGUNAAN DATA) — Materi 22–23
  // ============================================================================
  {
    orderIndex: 22,
    title: 'Penyajian Data (Diagram Gambar / Piktogram, Tabel Frekuensi, Diagram Batang, dan Diagram Garis)',
    subtitle: 'BAB III · Materi 22 · Piktogram, Tabel, Batang & Diagram Garis',
    description:
      'Menyajikan data ke dalam diagram gambar (piktogram), tabel frekuensi, diagram batang, dan diagram garis dengan judul, skala, sumbu X/Y, serta keterangan simbol yang tepat.',
    masteryTopicKey: 'penyajian_data',
    videoUrl: 'https://www.youtube.com/watch?v=M4JS2GQkAUQ',
    videoTitle: 'Cara Membuat & Membaca Penyajian Data: Tabel, Piktogram & Diagram Batang',
    materials: [
      {
        subchapterTitle: 'Piktogram, Tabel Frekuensi, dan Diagram Batang',
        videoUrl: 'https://www.youtube.com/watch?v=M4JS2GQkAUQ',
        explanation:
          'Data dapat disajikan dalam berbagai bentuk visual agar ringkas, rapi, dan mudah dibaca.\n\n| Bentuk Penyajian | Ciri Utama | Hal Penting yang Harus Ada |\n| --- | --- | --- |\n| Diagram Gambar (Piktogram) | Menggunakan simbol gambar untuk mewakili jumlah tertentu | Keterangan nilai 1 simbol (misalnya 1 apel = 50 buah; setengah apel = 25 buah) |\n| Tabel Frekuensi | Mengelompokkan nilai/kategori beserta banyak kemunculan (frekuensi) | Judul kolom kategori, turus (opsional), dan frekuensi |\n| Diagram Batang | Menggunakan persegi panjang (batang) tegak atau mendatar | Judul, label sumbu X & Y, skala merata, lebar batang sama |',
        keyPoints: [
          'Pada piktogram, jika satu gambar penuh mewakili 50 buah, maka setengah gambar mewakili 25 buah.',
          'Saat menyusun tabel frekuensi dari data acak, hitung dan coret data satu per satu agar jumlah total frekuensi sama dengan banyak data awal.',
          'Jarak antar-batang dan skala angka pada diagram batang harus konsisten.',
        ],
        examples: [
          'Pak Toni memanen 325 buah apel. Dengan simbol 1 apel utuh = 50 buah dan 1/2 apel = 25 buah, data disajikan sebagai 6 apel utuh (300) + 1/2 apel (25) = 325 buah.',
        ],
        summary:
          'Piktogram memakai simbol berskala, tabel frekuensi mencatat jumlah tiap kategori, dan diagram batang menampilkan tinggi batang sebanding nilainya.',
        keywords: ['piktogram', 'diagram gambar', 'tabel frekuensi', 'diagram batang'],
      },
      {
        subchapterTitle: 'Penyajian Data dalam Bentuk Diagram Garis',
        illustrationUrl: '/assets/math_sembagi/bab22_diagram_garis_perpus.png',
        videoUrl: 'https://www.youtube.com/watch?v=M4JS2GQkAUQ',
        explanation:
          'Diagram garis adalah cara menyajikan data berupa titik-titik yang dihubungkan dengan garis lurus. Diagram garis digunakan untuk menunjukkan **perubahan suatu data dari waktu ke waktu** (seperti jumlah pengunjung per hari, suhu udara, penjualan bulanan, atau pertumbuhan tanaman).\n\n| Bagian Diagram Garis | Fungsi |\n| --- | --- |\n| Judul diagram | Menjelaskan informasi yang disajikan |\n| Sumbu X (mendatar) | Menunjukkan waktu atau kategori (hari, bulan, tahun) |\n| Sumbu Y (tegak) | Menunjukkan jumlah atau nilai data |\n| Titik data | Menunjukkan nilai tepat suatu data pada waktu tertentu |\n| Garis | Menghubungkan titik-titik data sehingga tren terlihat |',
        keyPoints: [
          'Garis miring ke kanan atas menandakan data **naik** (meningkat).',
          'Garis miring ke kanan bawah menandakan data **turun** (menurun).',
          'Garis mendatar lurus menandakan data **tetap** (tidak berubah).',
        ],
        examples: [
          'Jumlah pengunjung perpustakaan: Senin 20, Selasa 30 (naik), Rabu 25 (turun), Kamis 40 (naik tertinggi), Jumat 35 (turun).',
          'Bentuk perubahan garis dapat berupa naik, turun, atau tetap sesuai urutan nilai antarperiode.',
        ],
        summary:
          'Diagram garis menghubungkan titik data pada sumbu X (waktu) dan sumbu Y (nilai) untuk melihat pola naik, turun, atau tetap.',
        keywords: ['diagram garis', 'sumbu X', 'sumbu Y', 'titik data', 'tren naik turun'],
      },
    ],
  },
  {
    orderIndex: 23,
    title: 'Pengambilan Informasi dan Penggunaan Data',
    subtitle: 'BAB III · Materi 23 · Membaca, Menafsirkan & Memecahkan Masalah Data',
    description:
      'Membaca dan menafsirkan informasi dari piktogram, tabel frekuensi, diagram batang, serta diagram garis untuk menghitung jumlah total, selisih, nilai tertinggi/terendah, rata-rata, dan kesimpulan.',
    masteryTopicKey: 'interpretasi_data',
    videoUrl: 'https://www.youtube.com/watch?v=XAgLrRr1nvI',
    videoTitle: 'Membaca, Menafsirkan, dan Menggunakan Data Diagram',
    materials: [
      {
        subchapterTitle: 'Membaca Piktogram, Tabel, Diagram Batang, dan Diagram Garis',
        illustrationUrl: '/assets/math_sembagi/bab23_piktogram_buku.png',
        videoUrl: 'https://www.youtube.com/watch?v=XAgLrRr1nvI',
        explanation:
          'Untuk mengambil informasi secara akurat dari setiap sajian data, selalu periksa **judul, satuan, skala sumbu Y, dan keterangan simbol (legenda)** sebelum menghitung.\n\n| Jenis Pertanyaan | Cara Menghitung |\n| --- | --- |\n| Nilai tertinggi / terendah | Cari batang tertinggi/terendah, titik tertinggi/terendah, atau baris terbanyak/tersedikit |\n| Jumlah keseluruhan (total) | Jumlahkan semua nilai data (pada piktogram kalikan banyak simbol × nilai 1 simbol) |\n| Selisih dua data | Kurangkan nilai yang lebih besar dengan nilai yang lebih kecil |\n| Kenaikan / penurunan terbesar | Cari selisih antarperiode berurutan yang paling besar pada diagram garis |',
        keyPoints: [
          'Pada piktogram berskala ganda (misal buku besar = 30, buku kecil = 10), hitung nilai masing-masing simbol lalu jumlahkan.',
          'Jika jumlah total diketahui tetapi satu batang hilang (misal kelas 6C), kurangkan total siswa dengan jumlah batang yang ada.',
          'Pada diagram batang ganda atau garis ganda, perhatikan warna legenda agar tidak tertukar antar-kelompok.',
        ],
        examples: [
          'Piktogram buku (1 buku = 2 buah): Budi 3 simbol = 6 buku, Rika 2 simbol = 4 buku, Leo 4 simbol = 8 buku, Khusna 3 simbol = 6 buku.',
          'Penjualan buku Toko Cerdas (1 simbol besar = 30 buku, 1 simbol kecil = 10 buku): Minggu I = 170, Minggu II = 210, Minggu III = 200, Minggu IV = 190.',
          'Nilai Bahasa Indonesia SD Sembada (60:8, 70:6, 75:10, 80:4, 85:2, 90:1, 95:3, 100:1): total siswa = 8+6+10+4+2+1+3+1 = 35 siswa.',
        ],
        summary:
          'Selalu baca legenda, satuan, dan skala sebelum menjawab pertanyaan total, selisih, perbandingan, maupun tren perubahan data.',
        keywords: ['interpretasi data', 'selisih', 'total data', 'legenda', 'diagram ganda', 'nilai tertinggi'],
      },
      {
        subchapterTitle: 'Menyimpulkan dan Menggunakan Data untuk Pengambilan Keputusan',
        illustrationUrl: '/assets/math_sembagi/bab23_dua_kelas_garis.png',
        videoUrl: 'https://www.youtube.com/watch?v=XAgLrRr1nvI',
        explanation:
          'Selain membaca angka secara langsung (tersurat), data digunakan untuk membandingkan dua kelompok, menemukan pola perubahan, serta mengevaluasi pernyataan benar atau salah berdasarkan fakta angka pada diagram.',
        keyPoints: [
          'Pastikan setiap kesimpulan didukung oleh angka nyata pada tabel atau diagram.',
          'Pada diagram garis pertumbuhan tanaman atau jumlah buku dua kelas, bandingkan ketinggian titik setiap bulan untuk melihat kapan satu garis melampaui garis lainnya.',
        ],
        examples: [
          'Pertumbuhan kacang hijau: minggu ke-2 = 8 cm, minggu ke-3 = 12 cm, minggu ke-4 = 15 cm. Pertambahan dari minggu ke-3 ke ke-4 adalah 15 − 12 = 3 cm.',
          'Screen time Siska hari sekolah (TV 1 + Komputer 0,5 + Laptop 1 + Game 2,5 + HP 2 = 7 jam). Untuk memenuhi batas aman maksimal 2 jam, ia perlu mengurangi minimal 5 jam.',
        ],
        summary:
          'Gunakan data untuk membandingkan kategori, mengevaluasi batas target, dan menarik kesimpulan logis yang sesuai dengan bukti angka.',
        keywords: ['penggunaan data', 'kesimpulan data', 'perbandingan', 'evaluasi pernyataan'],
      },
    ],
  },
];
