export interface IpasSubchapterMaterialDef {
  subchapterTitle: string;
  illustrationUrl?: string | null;
  videoUrl?: string | null;
  explanation: string;
  keyPoints: string[];
  examples: string[];
  summary: string;
  keywords: string[];
}

export interface IpasChapterDef {
  orderIndex: number;
  title: string;
  subtitle: string;
  description: string;
  masteryTopicKey: string;
  legacyTopicKeys: string[];
  videoUrl: string;
  videoTitle: string;
  materials: IpasSubchapterMaterialDef[];
}

export const IPAS_SEMBAGI_CHAPTERS: IpasChapterDef[] = [
  // ============================================================================
  // BAB I: BENTUK DAN FUNGSI PANCAINDERA (PDF Hal. 4–11)
  // ============================================================================
  {
    orderIndex: 1,
    title: 'Bentuk dan Fungsi Pancaindera',
    subtitle: 'BAB I · Mata, Telinga, Hidung, Lidah, dan Kulit',
    description:
      'Memahami bentuk, fungsi bagian-bagian utama, serta berbagai gangguan kesehatan pada lima indera manusia (penglihatan, pendengaran, penciuman, pengecap, dan peraba).',
    masteryTopicKey: 'panca_indera',
    legacyTopicKeys: ['panca_indera'],
    videoUrl: 'https://www.youtube.com/watch?v=VITlFscIQ20',
    videoTitle: 'Sistem Organ Panca Indera Manusia IPA SD',
    materials: [
      {
        subchapterTitle: 'Indera Penglihatan (Mata)',
        illustrationUrl: '/assets/ipas_sembagi/bab1_mata.png',
        videoUrl: 'https://www.youtube.com/watch?v=VITlFscIQ20',
        explanation:
          'Panca indera adalah lima alat tubuh yang berfungsi menerima rangsangan dari lingkungan dan bekerja bersama memberikan informasi kepada otak. Mata adalah organ penglihatan yang menangkap cahaya lalu mengubahnya menjadi impuls saraf ke otak sehingga kita bisa melihat.\n\n**Fungsi Utama:** Menerima rangsangan berupa cahaya untuk melihat.\n\n| Bagian Mata | Ciri / Letak | Fungsi |\n| --- | --- | --- |\n| Kornea | Selaput bening di depan mata | Membiaskan (menerima/membelokkan) cahaya pertama kali yang masuk ke mata |\n| Aqueous Humor | Cairan di ruang depan mata | Menjaga tekanan bola mata dan memberi nutrisi |\n| Iris | Bagian berwarna pada mata | Mengatur besar kecilnya pupil (banyak sedikitnya cahaya masuk) |\n| Pupil | Lubang hitam di tengah iris | Jalan masuk cahaya ke mata |\n| Lensa Mata | Bagian bening cembung di belakang iris | Memfokuskan cahaya agar tepat jatuh pada retina |\n| Vitreous Humor | Cairan bening di belakang lensa | Menjaga bentuk bola mata agar tetap bulat |\n| Otot Siliaris | Otot di sekitar lensa | Mengubah kecembungan lensa saat melihat dekat atau jauh (daya akomodasi) |\n| Sklera | Lapisan luar berwarna putih | Melindungi bagian dalam mata |\n| Koroid | Lapisan tengah mengandung pembuluh darah | Memberi nutrisi dan oksigen untuk retina |\n| Retina | Lapisan dalam belakang mata | Menangkap cahaya dan mengubahnya menjadi sinyal saraf |\n| Bintik Kuning (Makula) | Bagian tengah retina dengan sel kerucut padat | Area penglihatan paling tajam |\n| Bintik Buta | Bagian tidak peka cahaya | Tempat keluarnya saraf optik dari mata ke otak |\n| Saraf Optik | Serabut saraf penghubung retina–otak | Menghantarkan sinyal gambar dari retina ke otak |',
        keyPoints: [
          'Gangguan mata — Miopi (Rabun Jauh): melihat jauh kabur karena cahaya jatuh di depan retina; dibantu kacamata lensa cekung (negatif).',
          'Gangguan mata — Hipermetropi (Rabun Dekat): melihat dekat kabur karena cahaya jatuh di belakang retina; dibantu kacamata lensa cembung (positif).',
          'Gangguan mata — Presbiopi (Mata Tua): kesulitan melihat dekat dan jauh akibat otot siliaris melemah seiring usia; dibantu lensa rangkap/bifokal.',
          'Gangguan mata lainnya: Astigmatisme (Silinder) akibat kelengkungan kornea/lensa tidak rata; Buta Warna (kelainan sel kerucut retina); Katarak (lensa mata keruh); Glaukoma (tekanan bola mata meningkat sehingga merusak saraf optik).',
        ],
        examples: [
          'Contoh Kartu Bagian Mata: (1) Lensa — memfokuskan cahaya agar bayangan jatuh tepat di retina; (2) Retina — menangkap bayangan lalu mengubahnya menjadi impuls saraf; (3) Saraf optik — meneruskan impuls saraf ke otak sehingga terbentuk penglihatan.',
          'Saat memasuki ruangan gelap, iris akan melebarkan pupil agar lebih banyak cahaya masuk ke mata.',
        ],
        summary:
          'Mata menerima cahaya melalui kornea, pupil, dan lensa hingga jatuh tepat pada retina lalu diteruskan saraf optik ke otak.',
        keywords: ['kornea', 'iris', 'pupil', 'lensa mata', 'retina', 'saraf optik', 'miopi', 'hipermetropi'],
      },
      {
        subchapterTitle: 'Indera Pendengaran (Telinga)',
        illustrationUrl: '/assets/ipas_sembagi/bab1_telinga.png',
        explanation:
          'Telinga memiliki dua peran penting, yaitu sebagai **indera pendengaran** (menerima rangsangan gelombang suara) dan **organ keseimbangan**. Telinga terbagi atas telinga luar, telinga tengah, dan telinga dalam.\n\n| Bagian Utama | Komponen Penyusun | Fungsi Utama |\n| --- | --- | --- |\n| Telinga Luar | Daun telinga (aurikula/pinna), Liang telinga (saluran suara), Kelenjar serumen (minyak/lilin) | Mengumpulkan gelombang suara, menyalurkan ke gendang telinga, serta menahan kotoran/bakteri agar tidak masuk |\n| Telinga Tengah | Gendang telinga (membran timpani), Tulang pendengaran (martil/maleus, landasan/inkus, sanggurdi/stapes), Saluran Eustachius | Gendang telinga bergetar menerima suara; 3 tulang pendengaran memperkuat & meneruskan getaran ke telinga dalam; Eustachius menyeimbangkan tekanan udara dengan tenggorokan |\n| Telinga Dalam | Koklea (rumah siput), Saluran setengah lingkaran (kanalis semisirkularis), Vestibula, Saraf pendengaran | Koklea mengubah getaran suara menjadi sinyal saraf; saluran setengah lingkaran & vestibula menjaga keseimbangan & posisi tubuh; saraf mengirim sinyal ke otak |',
        keyPoints: [
          'Gangguan Telinga Luar: Otitis Eksterna (infeksi liang telinga), Serumen Menumpuk (penyumbatan kotoran), dan Perikondritis (infeksi tulang rawan daun telinga).',
          'Gangguan Telinga Tengah: Otitis Media (infeksi/cairan di belakang gendang telinga), Gendang Telinga Pecah (Perforasi), Otosklerosis (tulang pendengaran kaku), dan Kolesteatoma (pertumbuhan jaringan kulit tidak normal).',
          'Gangguan Telinga Dalam & Pendengaran: Tinnitus (telinga berdenging), Penyakit Meniere (vertigo pusing berputar & penurunan pendengaran), Labirinitis (peradangan labirin), serta Tuli (konduktif, sensorineural, atau campuran).',
        ],
        examples: [
          'Contoh Soal: Ketika gelombang suara mencapai **gendang telinga**, bagian ini akan bergetar. Getaran tersebut kemudian menggerakkan ketiga tulang pendengaran (martil, landasan, sanggurdi).',
          'Saat naik pesawat atau berada di ketinggian, menelan ludah membuka saluran Eustachius agar tekanan udara telinga tengah kembali seimbang.',
        ],
        summary:
          'Gelombang bunyi ditangkap daun telinga, menggetarkan gendang telinga dan 3 tulang pendengaran, lalu diubah koklea menjadi sinyal saraf ke otak.',
        keywords: ['gendang telinga', 'martil', 'landasan', 'sanggurdi', 'koklea', 'eustachius', 'keseimbangan'],
      },
      {
        subchapterTitle: 'Indera Penciuman (Hidung)',
        illustrationUrl: '/assets/ipas_sembagi/bab1_hidung.png',
        explanation:
          'Hidung adalah indera penciuman yang berfungsi **mendeteksi bau melalui molekul zat kimia di udara**.\n\n| Bagian Utama | Fungsi |\n| --- | --- |\n| Reseptor Olfaktori | Sel khusus di rongga hidung untuk mendeteksi bau |\n| Saraf Olfaktori | Mengirim sinyal bau menuju otak |',
        keyPoints: [
          'Gangguan pada indera penciuman antara lain anosmia (hilangnya fungsi indera penciuman) dan alergi.',
        ],
        examples: [
          'Molekul bau makanan masuk bersama udara ke rongga hidung, merangsang reseptor olfaktori, lalu diteruskan oleh saraf olfaktori ke otak.',
        ],
        summary:
          'Hidung mengenali aroma dari molekul zat kimia di udara melalui reseptor olfaktori dan saraf olfaktori.',
        keywords: ['hidung', 'reseptor olfaktori', 'saraf olfaktori', 'anosmia'],
      },
      {
        subchapterTitle: 'Indera Pengecap (Lidah)',
        illustrationUrl: '/assets/ipas_sembagi/bab1_lidah.png',
        explanation:
          'Lidah merupakan indera pengecap yang berfungsi **mendeteksi rasa makanan atau minuman**. Lidah dapat mengenali lima rasa dasar, yaitu **manis, asam, asin, pahit, dan umami (gurih)**.\n\n| Bagian Utama | Fungsi |\n| --- | --- |\n| Papila Lidah | Tonjolan kecil pada permukaan lidah yang mengandung sel pengecap |\n| Saraf Pengecap | Menghubungkan sel pengecap pada lidah dengan otak |',
        keyPoints: [
          'Lima rasa utama yang dikenali lidah: manis, asam, asin, pahit, dan umami (gurih).',
          'Gangguan pada indera pengecap antara lain kehilangan rasa (ageusia) atau perubahan rasa (disgeusia).',
        ],
        examples: [
          'Papila lidah menangkap rangsangan rasa saat makanan larut oleh air liur lalu meneruskannya melalui saraf pengecap ke otak.',
        ],
        summary:
          'Lidah mendeteksi lima rasa dasar menggunakan papila lidah yang terhubung dengan saraf pengecap menuju otak.',
        keywords: ['lidah', 'papila', 'manis', 'umami', 'ageusia', 'disgeusia'],
      },
      {
        subchapterTitle: 'Indera Peraba (Kulit)',
        illustrationUrl: '/assets/ipas_sembagi/bab1_kulit.png',
        explanation:
          'Kulit adalah indera peraba yang berfungsi **menerima rangsangan berupa tekanan, suhu, sentuhan, dan rasa sakit** sekaligus melindungi tubuh dari lingkungan luar.\n\n| Bagian Utama | Fungsi |\n| --- | --- |\n| Reseptor Sentuhan | Terdapat di lapisan kulit untuk mendeteksi rangsangan fisik (panas, dingin, tekanan, nyeri) |\n| Lapisan Epidermis & Dermis | Melindungi tubuh dari lingkungan luar serta menunjang kerja saraf, kelenjar keringat, dan pembuluh darah |',
        keyPoints: [
          'Gangguan pada kulit meliputi luka bakar, kerusakan saraf, dan gangguan sensasi.',
        ],
        examples: [
          'Reseptor sentuhan di kulit langsung mendeteksi panas ketika jari menyentuh benda hangat sehingga tubuh segera bereaksi.',
        ],
        summary:
          'Kulit melindungi tubuh melalui lapisan epidermis dan dermis serta mendeteksi tekanan, suhu, sentuhan, dan nyeri melalui reseptor sentuhan.',
        keywords: ['kulit', 'reseptor sentuhan', 'epidermis', 'dermis', 'luka bakar'],
      },
    ],
  },

  // ============================================================================
  // BAB II: SIKLUS HIDUP MAKHLUK HIDUP DAN UPAYA PELESTARIANNYA (PDF Hal. 12–17)
  // ============================================================================
  {
    orderIndex: 2,
    title: 'Siklus Hidup Makhluk Hidup dan Upaya Pelestariannya',
    subtitle: 'BAB II · Daur Hidup Hewan & Bagian Tubuh Hewan',
    description:
      'Memahami tahapan daur hidup hewan (tanpa metamorfosis, metamorfosis sempurna, dan metamorfosis tidak sempurna) serta fungsi bagian-bagian tubuh hewan.',
    masteryTopicKey: 'siklus_hidup_makhluk_hidup',
    legacyTopicKeys: ['daur_hidup_hewan', 'bagian_tubuh_makhluk_hidup'],
    videoUrl: 'https://www.youtube.com/watch?v=RjhT6dsLcdI',
    videoTitle: 'Daur Hidup Hewan: Metamorfosis Sempurna, Tidak Sempurna & Tanpa Metamorfosis',
    materials: [
      {
        subchapterTitle: 'Daur Hidup Hewan (Tanpa Metamorfosis & Metamorfosis)',
        illustrationUrl: '/assets/ipas_sembagi/bab2_metamorfosis.png',
        videoUrl: 'https://www.youtube.com/watch?v=RjhT6dsLcdI',
        explanation:
          'Daur hidup adalah tahapan perubahan bentuk dan fungsi tubuh hewan sejak lahir/menetas hingga dewasa. Daur hidup hewan dibedakan menjadi dua kelompok besar:\n\n1. **Tanpa Metamorfosis** (bentuk hewan muda mirip dengan induknya): contoh **kucing, ayam, kerbau, sapi, dan burung**.\n   - Ayam dewasa bertelur → anak ayam menetas dari telur dan tumbuh → anak ayam tumbuh menjadi ayam dewasa.\n   - Kucing dewasa melahirkan anak kucing → anak kucing tumbuh menjadi kucing muda → kucing muda tumbuh menjadi kucing dewasa.\n\n2. **Melalui Metamorfosis**: terbagi menjadi **metamorfosis sempurna** dan **metamorfosis tidak sempurna**.\n\n| Jenis Metamorfosis | Ciri Utama | Contoh Hewan & Tahapannya |\n| --- | --- | --- |\n| Metamorfosis Sempurna | Perbedaan bentuk tubuh yang mencolok antara hewan baru dengan induknya melalui fase **kepompong/pupa** (Telur → Larva → Pupa → Dewasa) | **Kupu-kupu** (telur → ulat/larva → kepompong → kupu-kupu), **Nyamuk** (telur → jentik/larva → pupa → nyamuk), **Katak** (telur → berudu → berudu 2 kaki → berudu 4 kaki → katak muda → katak dewasa), **Lebah**, **Kumbang**, **Semut** |\n| Metamorfosis Tidak Sempurna | Adanya kemiripan bentuk tubuh antara hewan baru dengan induknya **tanpa melalui fase kepompong/pupa** (Telur → Nimfa → Dewasa) | **Belalang** (telur → nimfa → belalang dewasa), **Jangkrik** (telur → nimfa → jangkrik dewasa), **Capung** (telur → nimfa/di air → capung dewasa), **Kecoak/Lipas** (telur → nimfa → kecoa dewasa) |',
        keyPoints: [
          'Ciri metamorfosis sempurna: bentuk muda sangat berbeda dari induk dan mengalami masa kepompong (pupa), contoh: kupu-kupu, nyamuk, katak, lebah, kumbang, semut, lalat.',
          'Ciri metamorfosis tidak sempurna: bentuk muda (nimfa) mirip dengan induk dan tidak mengalami masa pupa, contoh: belalang, jangkrik, capung, kecoak.',
          'Nyamuk dan capung memiliki tahap larva/nimfa yang hidup di dalam air sebelum menjadi imago bersayap.',
        ],
        examples: [
          'TTS Daur Hidup Hewan: (1) Imago hewan yang dapat membawa beberapa penyakit → **lalat**; (2) Hewan perusak pohon kelapa yang bermetamorfosis sempurna → **kumbang**; (3) Hewan yang tahap larvanya (jentik) berada di dalam air → **nyamuk**.',
          'Perbandingan 4 serangga: ngengat, lalat, dan lebah mengalami **metamorfosis sempurna** (mengalami tahap pupa), sedangkan rayap/belalang mengalami **metamorfosis tidak sempurna**.',
        ],
        summary:
          'Daur hidup hewan terdiri atas tanpa metamorfosis, metamorfosis sempurna (melewati pupa/kepompong), dan metamorfosis tidak sempurna (melewati nimfa tanpa pupa).',
        keywords: ['daur hidup', 'metamorfosis sempurna', 'metamorfosis tidak sempurna', 'pupa', 'nimfa', 'larva'],
      },
      {
        subchapterTitle: 'Bagian Tubuh Hewan dan Manfaat Sumber Daya Alam',
        illustrationUrl: '/assets/ipas_sembagi/bab2_soal3_sda4.png',
        explanation:
          'Setiap bagian tubuh hewan memiliki bentuk dan fungsi tertentu untuk membantu kelangsungan hidupnya:\n\n| Bagian Tubuh Hewan | Fungsi |\n| --- | --- |\n| Mata | Untuk melihat lingkungan sekitar dan mencari mangsa |\n| Kaki | Untuk bergerak, berjalan, berlari, atau mencengkeram |\n| Sayap | Untuk terbang di udara |\n| Sirip | Untuk berenang dan mengatur arah gerak di air |\n| Ekor | Sebagai alat keseimbangan dan kemudi gerak |\n| Bulu | Sebagai penutup tubuh serta menjaga kehangatan |\n\nSelain fungsi tubuh hewan, pemanfaatan hewan dan tumbuhan sebagai sumber daya alam harus dilakukan secara bijaksana sesuai kegunaannya:\n- **Bambu**: bahan mebel, bangunan, dan kerajinan.\n- **Lidah buaya**: bahan obat-obatan dan kosmetik (bukan bahan baku nilon).\n- **Sapi**: sumber bahan pangan (daging/susu), bahan sandang (kulit), dan pupuk organik.\n- **Singkong**: bahan pangan dan bahan baku bioetanol (bukan biodiesel).\n- **Kelapa**: bahan baku minyak kelapa dan pembuatan sampo (bukan bahan sandang).\n- **Jahe**: bahan obat-obatan dan bumbu masak.\n- **Kambing**: sumber bahan pangan, bahan baku industri, dan bahan sandang (kulit/wol).',
        keyPoints: [
          'Kaki berfungsi untuk bergerak/berjalan, sayap untuk terbang, sirip untuk berenang, ekor sebagai alat keseimbangan, dan bulu sebagai penutup tubuh.',
          'Pemanfaatan sumber daya alam hayati harus tepat sesuai jenis bagian dan kandungannya.',
        ],
        examples: [
          'Contoh Soal Kartu SDA: Pasangan yang tepat adalah (I) Bambu → bangunan, mebel, kerajinan dan (III) Sapi → bahan pangan, pupuk, kerajinan; sedangkan lidah buaya bukan bahan baku nilon dan singkong merupakan bahan bioetanol (bukan biodiesel).',
          'Contoh Soal Tabel Manfaat: Kambing tepat dipasangkan sebagai sumber bahan pangan, bahan baku industri, dan bahan sandang.',
        ],
        summary:
          'Bagian tubuh hewan seperti mata, kaki, sayap, sirip, ekor, dan bulu memiliki fungsi khusus, dan pemanfaatan hewan maupun tumbuhan sebagai SDA harus sesuai kegunaannya.',
        keywords: ['bagian tubuh hewan', 'sirip', 'sayap', 'ekor', 'bulu', 'sumber daya alam'],
      },
    ],
  },

  // ============================================================================
  // BAB III: PELESTARIAN SUMBER DAYA ALAM (PDF Hal. 18–25)
  // ============================================================================
  {
    orderIndex: 3,
    title: 'Pelestarian Sumber Daya Alam',
    subtitle: 'BAB III · Upaya Pelestarian Alam & Dampak Aktivitas Manusia',
    description:
      'Mempelajari manfaat dan tujuh upaya pelestarian sumber daya alam (limbah, sampah 3R, penghijauan, penghematan SDA, tanah-air, pesisir, in situ & ex situ) serta dampak buruk aktivitas manusia.',
    masteryTopicKey: 'pelestarian_sumber_daya_alam',
    legacyTopicKeys: ['pelestarian_lingkungan', 'sumber_daya_alam'],
    videoUrl: 'https://www.youtube.com/watch?v=XOTpVZNVcRs',
    videoTitle: 'Sumber Daya Alam Terbarukan dan Tak Terbarukan IPAS SD',
    materials: [
      {
        subchapterTitle: 'Manfaat dan Cara Pelestarian Sumber Daya Alam',
        videoUrl: 'https://www.youtube.com/watch?v=i0Ql7bvy3XA',
        explanation:
          'Pelestarian lingkungan adalah upaya menjaga kelestarian alam agar tetap sehat dan dapat mendukung kehidupan generasi sekarang maupun mendatang.\n\n**Manfaat Pelestarian Lingkungan:**\n- Menjaga keanekaragaman hayati.\n- Mengurangi bencana alam seperti banjir dan longsor.\n- Meningkatkan kualitas udara dan air.\n- Menjaga keseimbangan ekosistem.\n- Mendukung kehidupan generasi mendatang.\n\n| Upaya Pelestarian | Langkah Nyata di Masyarakat |\n| --- | --- |\n| **a. Mengurangi Limbah** | Mengurangi penggunaan barang sekali pakai dan mendaur ulang limbah domestik maupun industri |\n| **b. Pengelolaan Sampah** | Memilah sampah organik dan anorganik, mendaur ulang menjadi kerajinan/kompos, serta tidak membuang sampah sembarangan |\n| **c. Penghijauan** | Menanam pohon di sekitar rumah, sekolah, atau ruang terbuka hijau serta mengikuti kegiatan reboisasi/penghijauan hutan |\n| **d. Menghemat Sumber Daya Alam** | Menggunakan tumbuhan, hewan, air, tanah, sinar matahari, dan bahan tambang secara bijaksana dan tidak berlebihan |\n| **e. Menjaga Kelestarian Tanah & Air** | Membuat terasering/sengkedan di lahan miring, menjaga daerah resapan air, membuat sumur resapan, rotasi tanaman, tidak membuang sampah/limbah ke sungai, mengolah limbah sebelum dibuang, dan mengurangi bahan kimia berbahaya |\n| **f. Melindungi Ekosistem Pantai & Laut** | Menanam dan melestarikan pohon mangrove/bakau untuk mencegah abrasi pantai, melindungi terumbu karang, tidak menangkap ikan dengan bom/racun/setrum, dan tidak membuang limbah ke laut |\n| **g. Keanekaragaman Hayati (In situ & Ex situ)** | **In situ** (di habitat asli: cagar alam, suaka margasatwa, taman nasional) dan **Ex situ** (di luar habitat asli: kebun binatang, kebun raya, penangkaran hewan) |',
        keyPoints: [
          'Pelestarian In situ dilakukan di habitat asli satwa/tumbuhan (cagar alam, suaka margasatwa, taman nasional), sedangkan Ex situ di luar habitat aslinya (kebun binatang, kebun raya, penangkaran).',
          'Untuk menjaga kelestarian tanah dan air pada lahan miring digunakan terasering (sengkedan) dan dibuat sumur resapan untuk menampung air hujan.',
          'Penanaman hutan bakau (mangrove) efektif mencegah abrasi di daerah pesisir pantai.',
        ],
        examples: [
          'Wisata Pantai: Jika sampah plastik dan kaleng meningkat di pantai, upaya tepat adalah menyediakan bak sampah berdasarkan jenisnya, memanfaatkannya menjadi kerajinan, serta mengumpulkan dan membawa sampah ke unit pengelola sampah (bukan menimbun atau membakar sampah plastik).',
          'Banjir akibat Sungai Tercemar Sampah: Pemicunya antara lain berkurangnya kesadaran masyarakat menjaga kebersihan lingkungan dan kebiasaan membuang sampah plastik langsung ke aliran sungai.',
        ],
        summary:
          'Kelestarian lingkungan dijaga melalui pengurangan limbah, pemilahan sampah, penghijauan, penghematan SDA, terasering, mangrove, serta konservasi in situ dan ex situ.',
        keywords: ['pelestarian', 'sumber daya alam', 'terasering', 'mangrove', 'in situ', 'ex situ', 'sampah'],
      },
      {
        subchapterTitle: 'Dampak Buruk Aktivitas Manusia terhadap Lingkungan',
        explanation:
          'Aktivitas manusia yang tidak bertanggung jawab dapat merusak keseimbangan ekosistem dan mengancam keselamatan makhluk hidup:\n\n| Aktivitas Manusia | Dampak Buruk yang Ditimbulkan |\n| --- | --- |\n| **a. Penebangan & Pembakaran Hutan** | Hilangnya tempat tinggal hewan dan tumbuhan (punah), berkurangnya produksi oksigen (O₂), serta meningkatnya risiko banjir dan tanah longsor |\n| **b. Pupuk & Pestisida Kimia Berlebihan** | Mematikan mikroorganisme penyubur tanah serta mencemari air sungai/danau akibat aliran sisa bahan kimia |\n| **c. Perburuan Liar & Penangkapan Merusak** | Punahnya hewan langka serta rusaknya terumbu karang dan ekosistem laut akibat bom, racun, atau pukat berbahaya |\n| **d. Pencemaran Air** | Mengganggu/mematikan kehidupan biota air, menurunkan kualitas air minum, dan menimbulkan bau tidak sedap serta penyakit |\n| **e. Pembangunan Pabrik / Industri** | Limbah beracun merusak tumbuhan/hewan dan air sumur, asap pabrik mencemari udara, serta emisi gas rumah kaca memicu pemanasan global dan perubahan iklim |\n| **f. Urbanisasi & Alih Fungsi Lahan** | Berkurangnya daerah resapan air, hilangnya habitat alami satwa, meningkatnya risiko banjir, dan meningkatnya suhu lingkungan perkotaan |\n| **g. Energi Tidak Ramah Lingkungan** | Pembakaran minyak bumi, batu bara, dan gas alam meningkatkan gas rumah kaca (terutama CO₂), memperkuat efek rumah kaca, dan mempercepat pemanasan global |\n| **h. Eksploitasi Tambang Berlebihan** | Lahan tandus kehilangan vegetasi, polusi debu penggalian mengganggu pernapasan, tanah tidak stabil rawan longsor, dan kesuburan tanah menurun |',
        keyPoints: [
          'Penebangan dan pembakaran hutan langsung mengurangi jumlah tumbuhan hijau penghasil oksigen (O₂) di bumi sekaligus menghilangkan resapan air.',
          'Penggunaan energi fosil (minyak bumi, batu bara, gas alam) melepaskan karbon dioksida (CO₂) yang memperkuat efek rumah kaca.',
        ],
        examples: [
          'Alih Fungsi Hutan Menjadi Pemukiman: Dampaknya antara lain rusaknya habitat berbagai jenis hewan dan tumbuhan, berkurangnya keanekaragaman hayati, serta meningkatnya emisi gas karbon.',
          'Menurunnya Produksi Oksigen Bumi: Disebabkan oleh penebangan dan pembakaran hutan karena berkurangnya tumbuhan hijau yang melakukan fotosintesis.',
        ],
        summary:
          'Penggundulan hutan, polusi industri, limbah, alih fungsi lahan, bahan bakar fosil, dan tambang berlebihan merusak habitat, mencemari air/udara, dan memicu pemanasan global.',
        keywords: ['penebangan hutan', 'oksigen', 'pencemaran air', 'alih fungsi lahan', 'gas rumah kaca', 'tambang'],
      },
    ],
  },

  // ============================================================================
  // BAB IV: PROSES PERUBAHAN WUJUD ZAT (PDF Hal. 26–29)
  // ============================================================================
  {
    orderIndex: 4,
    title: 'Proses Perubahan Wujud Zat',
    subtitle: 'BAB IV · Mencair, Membeku, Menguap, Mengembun, Menyublim & Mengkristal',
    description:
      'Memahami enam peristiwa perubahan wujud zat padat, cair, dan gas akibat menerima atau melepaskan kalor beserta contoh-contohnya dalam kehidupan sehari-hari.',
    masteryTopicKey: 'perubahan_wujud',
    legacyTopicKeys: ['perubahan_wujud'],
    videoUrl: 'https://www.youtube.com/watch?v=7Bz39tK5lTM',
    videoTitle: 'Perubahan Wujud Benda (Mencair, Membeku, Menguap, Menyublim) | SayaBisa',
    materials: [
      {
        subchapterTitle: 'Perubahan Wujud Benda Akibat Menerima atau Melepaskan Kalor',
        illustrationUrl: '/assets/ipas_sembagi/bab4_segitiga_wujud.png',
        videoUrl: 'https://www.youtube.com/watch?v=7Bz39tK5lTM',
        explanation:
          'Perubahan wujud benda adalah peristiwa berubahnya bentuk suatu benda dari satu wujud ke wujud lainnya akibat **menerima** atau **melepaskan kalor (panas)**.\n\n| Perubahan Wujud | Arah Perubahan | Kalor (Panas) | Contoh Peristiwa Sehari-hari |\n| --- | --- | --- | --- |\n| **1. Mencair** | Padat → Cair | **Menerima kalor** | Es batu dibiarkan di ruang terbuka menjadi air; mentega dipanaskan mencair; cokelat meleleh saat dipanaskan; memanaskan malam/lilin untuk membatik |\n| **2. Membeku** | Cair → Padat | **Melepaskan kalor** | Air dimasukkan ke freezer menjadi es; proses membuat gula merah/aren; cairan lilin dingin mengeras kembali; cokelat cair didinginkan menjadi padat |\n| **3. Menguap** | Cair → Gas | **Menerima kalor** | Air dipanaskan menjadi uap; air laut menguap karena panas matahari; pakaian basah kering saat dijemur; menyemprotkan parfum/pewangi pakaian |\n| **4. Mengembun** | Gas → Cair | **Melepaskan kalor** | Muncul titik air di luar gelas berisi es; titik embun pada daun pagi hari; muncul titik air pada tutup panci saat memasak; embun di kaca jendela saat dingin |\n| **5. Menyublim** | Padat → Gas | **Menerima kalor** | Kapur barus (kamper) mengecil dan habis di lemari; dry ice (es kering) mengeluarkan asap gas; pengharum ruangan padat lama-lama habis |\n| **6. Mengkristal (Menghablur)** | Gas → Padat | **Melepaskan kalor** | Pembentukan bunga es (frost) dalam freezer; jelaga/arang hitam dari asap lampu minyak/knalpot; belerang padat dari gas di kawah gunung berapi |',
        keyPoints: [
          'Perubahan wujud yang memerlukan/menerima kalor: Mencair, Menguap, dan Menyublim.',
          'Perubahan wujud yang melepaskan kalor: Membeku, Mengembun, dan Mengkristal (Menghablur).',
          'Ingat kebalikannya: Membeku ↔ Mencair, Mengembun ↔ Menguap, Mengkristal ↔ Menyublim.',
        ],
        examples: [
          'Pembuatan Gula Merah di Rembang: Nira cair yang mengeras dalam cetakan memanfaatkan proses **membeku** (cair → padat), sama seperti tetesan lilin panas pada kain saat membatik yang mengeras ketika mendingin.',
          'Titik-titik air pada bagian bawah tutup panci saat memasak air adalah contoh **mengembun** (gas/uap air → cair).',
          'Mengecilnya kamper di kamar mandi adalah contoh **menyublim** (padat → gas), dan mengeringnya keringat setelah berolahraga adalah contoh **menguap** (cair → gas).',
        ],
        summary:
          'Zat dapat berubah wujud melalui 6 proses: mencair, menguap, dan menyublim karena menerima kalor, serta membeku, mengembun, dan mengkristal karena melepaskan kalor.',
        keywords: ['mencair', 'membeku', 'menguap', 'mengembun', 'menyublim', 'mengkristal', 'kalor'],
      },
    ],
  },

  // ============================================================================
  // BAB V: ENERGI DAN PERUBAHANNYA (PDF Hal. 30–36)
  // ============================================================================
  {
    orderIndex: 5,
    title: 'Energi dan Perubahannya',
    subtitle: 'BAB V · Lima Macam Energi & Perubahan Energi Listrik dan Kimia',
    description:
      'Memahami pengertian energi, sumber energi, hukum kekekalan energi, 5 macam energi, serta berbagai bentuk perubahan energi listrik dan kimia pada alat sehari-hari.',
    masteryTopicKey: 'perubahan_energi',
    legacyTopicKeys: ['perubahan_energi'],
    videoUrl: 'https://www.youtube.com/watch?v=7sudvLOSOCs',
    videoTitle: 'Mengubah Bentuk Energi dalam Kehidupan Sehari-Hari IPAS SD',
    materials: [
      {
        subchapterTitle: 'Pengertian, Sumber Energi, dan Macam-Macam Energi',
        videoUrl: 'https://www.youtube.com/watch?v=7sudvLOSOCs',
        explanation:
          '**Energi** adalah kemampuan untuk melakukan usaha atau kerja. Benda yang menghasilkan energi disebut **sumber energi** (seperti matahari, makanan, angin, air, minyak bumi, batu bara, dan baterai).\n\nMenurut **Hukum Kekekalan Energi**, energi tidak dapat diciptakan maupun dimusnahkan, melainkan hanya dapat berubah dari satu bentuk ke bentuk lainnya.\n\n| Macam Energi | Pengertian | Contoh |\n| --- | --- | --- |\n| **1. Energi Kimia** | Energi yang tersimpan dalam ikatan kimia zat dan dilepaskan saat bereaksi | Makanan, baterai, aki, bahan bakar minyak, kayu bakar |\n| **2. Energi Panas (Kalor)** | Energi yang berpindah karena perbedaan suhu antara dua benda/sistem | Panas matahari, panas api kompor, panas setrika listrik |\n| **3. Energi Listrik** | Energi yang berasal dari aliran muatan listrik melalui rangkaian penghantar | Listrik PLN untuk lampu, kulkas, kipas angin, dan TV |\n| **4. Energi Bunyi (Suara)** | Energi yang dihasilkan oleh benda yang bergetar sehingga menghasilkan gelombang suara | Suara gitar dipetik, suara speaker, ketukan drum |\n| **5. Energi Cahaya** | Energi berupa gelombang cahaya yang merambat dari sumber terang sehingga benda terlihat | Sinar matahari, nyala lampu, sinar senter, cahaya lilin |',
        keyPoints: [
          'Hukum Kekekalan Energi: energi tidak dapat diciptakan atau dimusnahkan, hanya dapat berubah bentuk.',
          'Makanan, baterai, aki, dan bahan bakar menyimpan energi kimia.',
        ],
        examples: [
          'Makanan yang kita konsumsi menyimpan energi kimia yang diubah tubuh menjadi energi gerak dan energi panas.',
        ],
        summary:
          'Energi memiliki beragam bentuk (kimia, panas, listrik, bunyi, cahaya) yang dapat berubah satu sama lain sesuai hukum kekekalan energi.',
        keywords: ['energi', 'sumber energi', 'kekekalan energi', 'energi kimia', 'energi listrik', 'kalor'],
      },
      {
        subchapterTitle: 'Perubahan Energi Listrik dan Energi Kimia',
        illustrationUrl: '/assets/ipas_sembagi/bab5_soal1_bu_ani.png',
        explanation:
          'Dalam peralatan sehari-hari, energi listrik dan energi kimia sering berubah menjadi bentuk energi lain yang sangat bermanfaat:\n\n| Perubahan Energi | Peralatan / Penerapan dalam Kehidupan Sehari-hari |\n| --- | --- |\n| **Listrik → Gerak** | Kipas angin, mesin cuci, bor listrik, mixer, mesin jahit listrik, pompa air, blender |\n| **Listrik → Panas** | Setrika listrik, solder listrik, lem tembak (glue gun), oven listrik, rice cooker (penanak nasi), hair dryer, catokan rambut, pemanas air listrik (teko listrik) |\n| **Listrik → Cahaya** | Lampu pijar / lampu LED, termometer digital, jam digital |\n| **Listrik → Bunyi** | Speaker, headphone, radio listrik, bel listrik, alarm kebakaran, klakson mobil |\n| **Listrik → Kimia** | Pengisian daya baterai HP (charging) dan pengisian ulang aki kendaraan |\n| **Kimia → Listrik** | **Baterai kering** (seng & karbon pada senter/jam), **Aki / baterai timbal-asam** (kendaraan bermotor), **Baterai Lithium-Ion** (ponsel & laptop) |',
        keyPoints: [
          'Blender, kipas angin, mesin cuci, mixer, bor listrik, dan pompa air mengubah energi listrik → energi gerak.',
          'Setrika, solder, rice cooker, oven, teko listrik, dan hair dryer mengubah energi listrik → energi panas.',
          'Saat mengisi baterai HP (charging), energi listrik diubah kembali menjadi energi kimia; ketika baterai digunakan menyalakan HP/senter, energi kimia berubah menjadi energi listrik.',
        ],
        examples: [
          'Kartu Bu Ani 1 (Blender): Blender mengubah energi listrik → energi gerak. Peralatan dengan perubahan serupa adalah **kipas angin** dan **mesin cuci** (sedangkan rice cooker dan setrika menghasilkan energi panas).',
          'Kartu Bu Ani 2 (Setrika): Setrika mengubah energi listrik → energi panas. Peralatan dengan perubahan serupa adalah **solder** dan **teko listrik** (sedangkan kipas angin menghasilkan gerak dan blender menghasilkan gerak).',
        ],
        summary:
          'Energi listrik dapat diubah menjadi energi gerak, panas, cahaya, bunyi, dan kimia; sebaliknya baterai dan aki mengubah energi kimia menjadi listrik.',
        keywords: ['listrik ke gerak', 'listrik ke panas', 'listrik ke bunyi', 'kimia ke listrik', 'baterai', 'aki'],
      },
    ],
  },

  // ============================================================================
  // BAB VI: JENIS GAYA DAN PENGARUHNYA TERHADAP BENDA (PDF Hal. 37–44)
  // ============================================================================
  {
    orderIndex: 6,
    title: 'Jenis Gaya dan Pengaruhnya terhadap Benda',
    subtitle: 'BAB VI · 6 Macam Gaya & 5 Pengaruh Gaya terhadap Benda',
    description:
      'Memahami enam jenis gaya (gesek, pegas, magnet, listrik statis, gravitasi, otot), cara memperbesar dan memperkecil gaya gesek, serta lima pengaruh gaya terhadap benda.',
    masteryTopicKey: 'gaya_dan_gerak',
    legacyTopicKeys: ['gaya_dan_gerak', 'sifat_magnet'],
    videoUrl: 'https://www.youtube.com/watch?v=-whzxEfRcmQ',
    videoTitle: 'Pengaruh Gaya terhadap Gerak dan Bentuk Benda | SayaBisa',
    materials: [
      {
        subchapterTitle: 'Macam-Macam Gaya dalam Kehidupan Sehari-hari',
        illustrationUrl: '/assets/ipas_sembagi/bab6_gaya_pegas.png',
        videoUrl: 'https://www.youtube.com/watch?v=-whzxEfRcmQ',
        explanation:
          '**Gaya** merupakan tarikan atau dorongan yang dapat memengaruhi keadaan suatu benda.\n\n| Jenis Gaya | Pengertian & Ciri Khas | Contoh Penerapan |\n| --- | --- | --- |\n| **1. Gaya Gesek** | Terjadi bila dua permukaan benda saling bersentuhan. Makin besar gaya gesek, gerak benda makin lambat; makin kecil gaya gesek, gerak makin cepat | Batikan ban motor/mobil, alas sepatu, dan rem kendaraan (memperbesar gesekan); as roda sepeda diberi pelumas/bola baja (memperkecil gesekan) |\n| **2. Gaya Pegas** | Terjadi karena sifat elastis/lentur benda (ditarik meregang, dilepas kembali ke bentuk semula) | Per, karet gelang, ketapel, busur panah, trampolin, pegas pulpen, penjepit baju, suspensi sepeda, kasur pegas |\n| **3. Gaya Magnet** | Gaya tarik atau tolak yang ditimbulkan magnet terhadap benda besi/baja atau kutub magnet lain | Bel listrik, kompas, ujung gunting, pintu kulkas, dinamo sepeda, speaker |\n| **4. Gaya Listrik Statis** | Tarikan sementara akibat muatan listrik diam setelah penggosokan | Penggaris mika yang digosokkan ke rambut kering dapat menarik potongan kertas kecil |\n| **5. Gaya Tarik Bumi (Gravitasi)** | Gaya tarik bumi yang membuat benda jatuh ke bawah, memiliki berat, dan tetap menempel di permukaan bumi | Buah jatuh dari pohonnya, penerjun payung turun ke bumi |\n| **6. Gaya Otot** | Gaya yang timbul saat kita menggerakkan otot untuk beraktivitas | Menendang bola, menarik timba air di sumur, bermain jungkat-jungkit |',
        keyPoints: [
          '3 Cara Memperbesar Gaya Gesek: (1) membuat permukaan kasar, (2) memperluas bidang sentuh, (3) menambah beban pada benda.',
          '3 Cara Memperkecil Gaya Gesek: (1) memperhalus permukaan, (2) memberi pelumas (oli/gemuk), (3) memasang roda di antara dua permukaan.',
          'Permainan pancing mainan: tangan memegang gagang memakai gaya otot, sedangkan ujung kail yang menarik mulut ikan logam memakai gaya magnet.',
        ],
        examples: [
          'Alas sepatu olahraga dibuat bergerigi (kasar) untuk memperbesar gaya gesek agar tidak mudah terpeleset.',
          'Rantai sepeda diberi oli pelumas untuk memperkecil gaya gesek sehingga kayuhan lebih ringan.',
        ],
        summary:
          'Ada enam macam gaya utama: gesek, pegas, magnet, listrik statis, gravitasi bumi, dan otot.',
        keywords: ['gaya gesek', 'gaya pegas', 'gaya magnet', 'listrik statis', 'gravitasi', 'gaya otot'],
      },
      {
        subchapterTitle: 'Lima Pengaruh Gaya terhadap Benda',
        illustrationUrl: '/assets/ipas_sembagi/bab6_gaya_otot.png',
        explanation:
          'Gaya yang bekerja pada suatu benda dapat menimbulkan lima pengaruh utama:\n\n| Pengaruh Gaya | Penjelasan | Contoh dalam Kehidupan |\n| --- | --- | --- |\n| **a. Mengubah Bentuk Benda** | Tekanan, guntingan, atau remasan mengubah wujud/bentuk benda | Botol plastik diremas, membuat gerabah dari tanah liat, meremas kertas, menggunting kertas, bermain plastisin |\n| **b. Mengubah Arah Gerak Benda** | Dorongan atau pukulan membelokkan lintasan gerak benda | Memukul bola pingpong ke arah lawan, bermain badminton dan tenis |\n| **c. Membuat Benda Diam Menjadi Bergerak** | Benda yang awalnya diam mulai berpindah tempat karena ditarik/didorong | Menendang bola yang diam, menggeser meja, melempar batu |\n| **d. Membuat Benda Bergerak Menjadi Diam** | Gaya menahan laju benda hingga berhenti | Kiper menangkap bola yang melaju kencang, mengerem sepeda hingga berhenti |\n| **e. Mempercepat / Memperlambat Gerak** | Tambahan dorongan mempercepat laju; gaya hambat/rem memperlambat laju | Anak mendorong papan skate lebih keras (mempercepat); mengerem sepeda saat ada ayam melintas (memperlambat) |',
        keyPoints: [
          'Lima pengaruh gaya: mengubah bentuk, mengubah arah gerak, menggerakkan benda diam, menghentikan benda bergerak, serta mempercepat atau memperlambat gerak benda.',
        ],
        examples: [
          'Contoh Soal 4 Aktivitas Gaya: (1) Menggunting kertas menunjukkan gaya **mengubah bentuk benda**; (2) Kiper menangkap bola menghentikan benda bergerak; (3) Rem mendadak pada motor **mengubah kecepatan (memperlambat/menghentikan) gerak**; (4) Menendang bola diam menggerakkan dan mempercepat bola.',
        ],
        summary:
          'Gaya mampu mengubah bentuk, arah gerak, keadaan diam/bergerak, serta mempercepat maupun memperlambat gerak benda.',
        keywords: ['ubah bentuk', 'ubah arah', 'gerak benda', 'mempercepat', 'memperlambat'],
      },
    ],
  },

  // ============================================================================
  // BAB VII: SISTEM ORGAN TUBUH MANUSIA (PDF Hal. 45–80)
  // ============================================================================
  {
    orderIndex: 7,
    title: 'Sistem Organ Tubuh Manusia',
    subtitle: 'BAB VII · Rangka, Sendi, Otot, Pernapasan, Pencernaan, Peredaran Darah & Kesehatan',
    description:
      'Memahami struktur, mekanisme kerja, serta penyakit dan cara memelihara sistem gerak, pernapasan, pencernaan, dan peredaran darah pada tubuh manusia.',
    masteryTopicKey: 'sistem_organ_manusia',
    legacyTopicKeys: [
      'alat_gerak_rangka',
      'sendi',
      'otot',
      'sistem_pernapasan',
      'sistem_pencernaan',
      'peredaran_darah',
      'kesehatan_organ',
    ],
    videoUrl: 'https://www.youtube.com/watch?v=AKW3Zen8DD4',
    videoTitle: 'Sistem Organ Tubuh Manusia: Pernapasan & Organ Vital | SayaBisa',
    materials: [
      {
        subchapterTitle: 'Alat Gerak dan Fungsinya (Rangka Manusia)',
        illustrationUrl: '/assets/ipas_sembagi/bab7_rangka_lengkap.png',
        videoUrl: 'https://www.youtube.com/watch?v=TX4S2ly0AdE',
        explanation:
          'Tubuh manusia memiliki empat sistem organ utama: **Sistem Gerak** (tulang sebagai alat gerak pasif, otot sebagai alat gerak aktif, serta sendi), **Sistem Pernapasan** (hidung, faring, laring, trakea, bronkus, bronkiolus, paru-paru/alveolus), **Sistem Pencernaan** (mulut hingga anus beserta hati, pankreas, kantung empedu), dan **Sistem Peredaran Darah** (jantung, pembuluh darah, dan darah).\n\n**Fungsi Rangka:**\n- Memberi bentuk tubuh dan menegakkan/menopang tubuh.\n- Menentukan bentuk tubuh.\n- Tempat melekatnya otot rangka (lurik) dan daging.\n- Tempat pembentukan sel darah (merah, putih, keping darah) di sumsum tulang merah.\n- Tempat penyimpanan mineral (kalsium dan fosfat).\n- Melindungi organ vital: tengkorak melindungi otak & mata; tulang rusuk & dada melindungi jantung & paru-paru; panggul melindungi organ pencernaan bawah & reproduksi.\n\n**Bagian Rangka & Jenis Tulang:**\n- **Rangka Kepala (Tengkorak):** tulang dahi, ubun-ubun, hidung, kepala belakang, pelipis, baji, pipi, rahang atas, dan rahang bawah.\n- **Rangka Badan:** tulang leher, dada (hulu, badan, taju pedang), **rusuk (7 pasang sejati, 3 pasang palsu, 2 pasang melayang)**, selangka, belikat, tulang belakang, kemaluan, duduk, dan ekor.\n- **Rangka Anggota Gerak:** atas (lengan atas, pengumpil, hasta, pergelangan tangan, jari tangan) dan bawah (paha, tempurung lutut, kering, betis, pergelangan, telapak, dan jari kaki).\n- **Tulang Rawan (Kartilago):** lentur/elastis, banyak kolagen (daun telinga, ujung hidung, sambungan antartulang) vs **Tulang Keras (Osteon):** keras/kaku karena kalsium karbonat & fosfat (tulang paha, kering, tengkorak).',
        keyPoints: [
          'Tulang disebut alat gerak pasif, sedangkan otot disebut alat gerak aktif.',
          'Tulang rusuk terdiri dari 7 pasang rusuk sejati, 3 pasang rusuk palsu, dan 2 pasang rusuk melayang.',
        ],
        examples: [
          'Tulang tengkorak melindungi otak dan mata, sedangkan rangka dada (rusuk dan tulang dada) melindungi jantung serta paru-paru.',
        ],
        summary:
          'Rangka tersusun atas rangka kepala, badan, dan anggota gerak (tulang rawan dan keras) untuk menopang tubuh, melekatnya otot, membentuk sel darah, dan melindungi organ vital.',
        keywords: ['rangka', 'alat gerak pasif', 'tengkorak', 'tulang rusuk', 'kartilago', 'osteon'],
      },
      {
        subchapterTitle: 'Sendi dan Arah Geraknya',
        illustrationUrl: '/assets/ipas_sembagi/bab7_soal_sendi1.png',
        videoUrl: 'https://www.youtube.com/watch?v=QV2SOzEXrX0',
        explanation:
          '**Sendi** adalah bagian yang menghubungkan tulang dan membantu tubuh bergerak.\n- **Sendi Mati (Sinartrosis):** tidak dapat digerakkan sama sekali (hubungan antartulang tengkorak).\n- **Sendi Kaku (Amfiartrosis):** gerakan sangat terbatas (ruas tulang belakang & tulang rusuk dengan tulang dada).\n- **Sendi Gerak (Diartrosis):** dapat digerakkan secara leluasa, terdiri atas lima jenis:\n\n| Nama Sendi | Arah Gerak | Letak pada Tubuh |\n| --- | --- | --- |\n| **1. Sendi Engsel** | Satu arah (seperti engsel pintu) | Siku, lutut, ruas jari tangan dan kaki |\n| **2. Sendi Pelana** | Dua arah | Antara tulang telapak tangan dan pangkal ibu jari |\n| **3. Sendi Peluru** | Ke segala arah (memutar bebas) | Antara tulang lengan atas dan gelang bahu; antara tulang paha dan gelang panggul |\n| **4. Sendi Putar** | Berputar (satu tulang menjadi poros) | Tulang atlas (leher pertama) dengan tulang tengkorak; antara hasta dan pengumpil |\n| **5. Sendi Geser** | Menggeser antartulang | Ruas-ruas tulang belakang; pergelangan tangan dan pergelangan kaki |',
        keyPoints: [
          'Sendi engsel bergerak satu arah (siku, lutut, ruas jari), sendi pelana dua arah (pangkal ibu jari), sendi peluru ke segala arah (bahu, pangkal paha), sendi putar berputar/poros (leher/tulang atlas), dan sendi geser menggeser.',
        ],
        examples: [
          'Pada rangka tubuh: sendi pada pangkal paha/bahu merupakan **sendi peluru** (ke segala arah), lutut dan ruas jari adalah **sendi engsel** (satu arah), sedangkan sendi leher adalah **sendi putar** (berputar).',
          'Pergelangan tangan merupakan sendi gulung (kondiloid) / geser, bukan sendi putar.',
        ],
        summary:
          'Sendi dibedakan atas sinartrosis (mati), amfiartrosis (kaku), dan diartrosis (engsel, pelana, peluru, putar, geser).',
        keywords: ['sendi', 'engsel', 'pelana', 'peluru', 'putar', 'geser', 'diartrosis'],
      },
      {
        subchapterTitle: 'Otot dan Sifat Kerjanya',
        illustrationUrl: '/assets/ipas_sembagi/bab7_otot_jenis.png',
        videoUrl: 'https://www.youtube.com/watch?v=FEfrrUy2jMI',
        explanation:
          '**Otot** merupakan **alat gerak aktif** karena dapat berkontraksi (memendek dan menegang) serta berelaksasi (memanjang dan mengendur) untuk menarik tulang.\n\n| Ciri Pembeda | Otot Jantung | Otot Lurik (Rangka) | Otot Polos |\n| --- | --- | --- | --- |\n| **Letak** | Dinding jantung | Melekat pada tulang (rangka) | Organ dalam (lambung, usus, pembuluh darah, saluran napas) |\n| **Jumlah & Letak Inti** | Satu, di tengah sel | Banyak, di tepi sel | Satu, di tengah sel |\n| **Bentuk Sel** | Silindris bercabang | Silindris memanjang, tidak bercabang | Gelendong (ujung meruncing, tengah menggelembung) |\n| **Struktur** | Bergaris (lurik gelap-terang) | Bergaris (lurik gelap-terang) | Polos (tidak bergaris) |\n| **Tipe Kerja** | Tidak sadar (involunter) | Sadar atas kehendak kita (volunter) | Tidak sadar (involunter) |\n| **Ketahanan** | Tidak pernah lelah | Cepat lelah | Tidak mudah lelah |\n\n**Sifat Kerja Otot:**\n- **Antagonis (Berlawanan):** satu berkontraksi, lainnya berelaksasi. Contoh: otot bisep dan trisep lengan; saat lengan ditekuk bisep berkontraksi dan trisep berelaksasi.\n- **Sinergis (Searah):** dua otot bekerja bersamaan saling mendukung. Contoh: otot pronator teres & kuadratus menelungkupkan telapak tangan; otot antartulang rusuk saat bernapas.',
        keyPoints: [
          'Otot lurik melekat pada rangka (punggung, paha, lengan) dan bekerja secara sadar serta cepat lelah.',
          'Otot jantung hanya ada di dinding jantung (silindris bercabang, tidak sadar, tidak pernah lelah).',
          'Otot polos berbentuk gelendong dan bekerja tanpa sadar di organ dalam seperti lambung, usus, dan pembuluh darah.',
        ],
        examples: [
          'Saat menekuk siku, otot bisep lengan depan berkontraksi (memendek) dan otot trisep belakang berelaksasi secara antagonis.',
        ],
        summary:
          'Otot terdiri dari otot lurik (sadar, pada rangka), otot polos (tidak sadar, organ dalam), dan otot jantung (bercabang, tidak sadar), dengan cara kerja antagonis atau sinergis.',
        keywords: ['otot', 'otot lurik', 'otot polos', 'otot jantung', 'antagonis', 'sinergis'],
      },
      {
        subchapterTitle: 'Sistem Pernapasan Manusia dan Percobaan Botol-Balon',
        illustrationUrl: '/assets/ipas_sembagi/bab7_pernapasan.png',
        videoUrl: 'https://www.youtube.com/watch?v=AKW3Zen8DD4',
        explanation:
          'Pernapasan adalah proses menghirup udara kaya oksigen (O₂) untuk pembakaran sari makanan dalam sel tubuh dan mengeluarkan karbon dioksida (CO₂) serta uap air (H₂O).\n\n**Urutan Organ Pernapasan:**\n1. **Hidung:** menyaring udara dan kotoran oleh rambut hidung serta menyesuaikan suhu dan kelembapan udara oleh selaput lendir (mukus).\n2. **Faring (Tekak):** persimpangan saluran napas dan cerna; terdapat katup **epiglotis** yang menutup saluran napas saat menelan makanan.\n3. **Laring (Pangkal Tenggorokan):** terdapat pita suara penghasil bunyi.\n4. **Tenggorokan (Trakea):** memiliki bulu getar (**silia**) yang menyaring debu lolos dari hidung.\n5. **Bronkus:** percabangan trakea menuju paru-paru kanan dan kiri.\n6. **Bronkiolus:** percabangan halus dari bronkus menuju alveolus.\n7. **Paru-paru:** dibungkus selaput ganda **pleura** (paru-paru kanan 3 lobus/gelambir; kiri 2 lobus).\n8. **Alveolus:** gelembung halus tempat **pertukaran gas O₂ dan CO₂**.\n\n**Mekanisme Pernapasan:**\n- **Pernapasan Dada (Otot Antartulang Rusuk):** Inspirasi → otot rusuk berkontraksi → tulang rusuk terangkat → rongga dada membesar → tekanan paru-paru mengecil → udara masuk. Ekspirasi → otot berelaksasi → tulang rusuk turun → rongga dada mengecil → udara keluar.\n- **Pernapasan Perut (Otot Diafragma):** Inspirasi → diafragma berkontraksi (mendatar) → rongga dada membesar → udara masuk. Ekspirasi → diafragma berelaksasi (melengkung ke atas) → udara keluar.\n\n**Percobaan Botol-Balon:** Pipa = tenggorokan & bronkus; balon = paru-paru; membran karet bawah = diafragma. Ketika membran karet ditarik ke bawah, balon mengembang (inspirasi); ketika dilepas, balon mengempis (ekspirasi).',
        keyPoints: [
          'Penyaringan kotoran terjadi di hidung (rambut hidung) dan trakea (silia); penyesuaian suhu dan kelembapan oleh selaput lendir di hidung.',
          'Pertukaran oksigen (O₂) dan karbon dioksida (CO₂) berlangsung di alveolus paru-paru.',
          'Pada alat peraga botol-balon, tarikan karet bawah menurunkan tekanan di dalam botol sehingga udara masuk mengembangkan balon (meniru kontraksi diafragma).',
        ],
        examples: [
          'Contoh Soal Kartu 1-2-3: Saat otot antartulang rusuk berkontraksi sehingga tulang rusuk terangkat dan volume rongga dada membesar, peristiwa yang terjadi adalah **inspirasi pernapasan dada**.',
        ],
        summary:
          'Udara masuk melalui hidung, faring, laring, trakea, bronkus, bronkiolus, menuju alveolus untuk pertukaran O₂ dan CO₂ melalui mekanisme pernapasan dada dan perut.',
        keywords: ['pernapasan', 'hidung', 'trakea', 'epiglotis', 'alveolus', 'diafragma', 'inspirasi', 'ekspirasi'],
      },
      {
        subchapterTitle: 'Sistem Pencernaan pada Manusia',
        illustrationUrl: '/assets/ipas_sembagi/bab7_pencernaan.png',
        videoUrl: 'https://www.youtube.com/watch?v=xMrH3agbMYs',
        explanation:
          'Pencernaan mengubah makanan berukuran besar menjadi sari makanan larut agar dapat diserap darah. Proses ini meliputi **pencernaan mekanis** (tanpa enzim: kunyahan gigi, gerakan lidah, remasan otot lambung) dan **pencernaan kimiawi** (menggunakan enzim pencernaan).\n\n| Organ Pencernaan | Pencernaan Mekanis | Pencernaan Kimiawi / Peran Utama |\n| --- | --- | --- |\n| **Mulut** | Gigi seri (memotong), gigi taring (merobek/mengoyak), gigi geraham (mengunyah/melumat); lidah mengatur & mendorong makanan | Kelenjar ludah menghasilkan **enzim ptialin (amilase)**: mengubah amilum/tepung menjadi zat gula (glukosa/maltosa) |\n| **Kerongkongan (Esofagus)** | Gerak **peristaltik** (meremas dan mendorong makanan ke lambung) | — |\n| **Lambung** | Gerak meremas-remas otot dinding lambung | **Asam klorida (HCl)**: membunuh kuman & mengasamkan makanan; **Pepsin**: mengubah protein menjadi pepton; **Renin**: mengendapkan protein susu (kasein) |\n| **Usus Halus** (Duodenum, Jejunum, Ileum) | — | Duodenum mencerna dengan **cairan empedu** (mengemulsikan lemak) serta enzim pankreas: **Amilase** (zat tepung → gula), **Lipase** (lemak → asam lemak + gliserol), **Tripsin** (pepton → asam amino); Jejunum mencerna akhir; **Ileum (vili)** menyerap sari makanan |\n| **Usus Besar (Kolon)** | — | Menyerap kembali **air dan garam mineral** serta pembusukan sisa makanan dibantu bakteri ***Escherichia coli*** menjadi feses |\n| **Rektum & Anus** | — | Rektum menampung feses sementara sebelum dikeluarkan melalui anus |\n\n**Organ Pendukung:** **Hati** menawarkan racun, menyimpan cadangan glukosa, dan menghasilkan cairan empedu; **Pankreas** menghasilkan enzim pencernaan (amilase, lipase, tripsin) dan hormon pengatur gula darah (insulin).',
        keyPoints: [
          'Enzim lambung: HCl membunuh kuman, pepsin mengubah protein menjadi pepton, renin mengendapkan protein susu.',
          'Enzim pankreas di usus halus: amilase (amilum → gula), lipase (lemak → asam lemak & gliserol), tripsin (pepton → asam amino).',
          'Penyerapan sari makanan terjadi di usus halus (ileum), sedangkan penyerapan air, mineral, dan pembusukan oleh E. coli terjadi di usus besar.',
        ],
        examples: [
          'Contoh Soal Hati: Organ hati berperan **menawarkan racun dan menghasilkan cairan empedu** untuk membantu mencerna lemak di usus dua belas jari.',
        ],
        summary:
          'Makanan dicerna mekanis dan kimiawi dari mulut, kerongkongan, lambung, usus halus (serap sari makanan), hingga usus besar (serap air dan pembusukan) dibantu hati dan pankreas.',
        keywords: ['pencernaan', 'ptialin', 'peristaltik', 'pepsin', 'renin', 'usus halus', 'usus besar', 'hati'],
      },
      {
        subchapterTitle: 'Peredaran Darah pada Manusia',
        illustrationUrl: '/assets/ipas_sembagi/bab7_siklus_darah.png',
        videoUrl: 'https://www.youtube.com/watch?v=_vMIvibgEcg',
        explanation:
          'Sistem peredaran darah mengedarkan oksigen, sari makanan, dan hormon sekaligus mengangkut sisa metabolisme.\n- **Komponen Darah:** Sel darah merah (**eritrosit**, membawa O₂), sel darah putih (**leukosit**, melawan kuman), keping darah (**trombosit**, pembekuan darah), dan **plasma darah** (cairan pembawa nutrisi/sisa).\n- **Jantung (4 Ruang):** Serambi Kanan & Bilik Kanan (darah kaya CO₂), Serambi Kiri & Bilik Kiri (darah kaya O₂), dilengkapi katup agar darah mengalir searah.\n\n**Pembuluh Darah & Pengecualian Pulmonalis:**\n- **Arteri (Nadi):** mengalirkan darah kaya O₂ keluar dari jantung; arteri terbesar disebut **aorta**.\n- **Vena (Balik):** mengalirkan darah miskin O₂ (kaya CO₂) kembali ke jantung.\n- **Kapiler:** pembuluh halus setebal 1 lapis sel tempat pertukaran O₂, sari makanan, dan CO₂ dengan sel/alveolus.\n- **Pengecualian:** **Arteri pulmonalis** membawa darah kaya CO₂ dari bilik kanan ke paru-paru; **Vena pulmonalis** membawa darah kaya O₂ dari paru-paru ke serambi kiri.\n\n| Pembeda | Arteri (Pembuluh Nadi) | Vena (Pembuluh Balik) |\n| --- | --- | --- |\n| **Letak** | Agak ke dalam (tersembunyi) | Dekat permukaan kulit, agak kebiruan |\n| **Dinding** | Tebal, kuat, dan elastis | Tipis, lemah, dan tidak elastis |\n| **Aliran Darah** | Keluar dari jantung | Menuju jantung |\n| **Denyut** | Terasa kuat | Tidak terasa |\n| **Katup** | Satu katup dekat jantung | Banyak katup di sepanjang pembuluh |\n| **Jika Terluka** | Darah memancar | Darah tidak memancar (menetes) |\n\n**Siklus Peredaran Darah (nomor sesuai bagan PDF):**\n- **Peredaran Darah Besar:** Bilik kiri → aorta → seluruh tubuh → vena → serambi kanan.\n- **Peredaran Darah Kecil:** Bilik kanan → arteri pulmonalis → paru-paru → vena pulmonalis → serambi kiri.\n- **Peredaran Darah Bersih (kaya O₂):** Paru-paru → vena pulmonalis → serambi kiri → bilik kiri → aorta → seluruh tubuh.\n- **Peredaran Darah Kotor (kaya CO₂):** Seluruh tubuh → vena → serambi kanan → bilik kanan → arteri pulmonalis → paru-paru.',
        keyPoints: [
          'Arteri berdinding tebal, kuat, elastis, terasa denyutnya, dan darah memancar jika terluka; Vena berdinding tipis, memiliki banyak katup, dan aliran tidak memancar.',
          'Arteri pulmonalis membawa darah kotor (kaya CO₂) ke paru-paru, sedangkan vena pulmonalis membawa darah bersih (kaya O₂) kembali ke serambi kiri jantung.',
        ],
        examples: [
          'Bagan Dayu: Aorta mengalirkan darah kaya O₂ keluar jantung (dinding tebal, kuat, elastis, darah memancar bila luka), sedangkan vena mengalirkan darah kaya CO₂ menuju jantung.',
        ],
        summary:
          'Darah dipompa jantung melalui arteri, kapiler, dan vena dalam siklus peredaran darah besar (jantung–tubuh–jantung) dan kecil (jantung–paru-paru–jantung).',
        keywords: ['peredaran darah', 'jantung', 'arteri', 'vena', 'aorta', 'kapiler', 'pulmonalis'],
      },
      {
        subchapterTitle: 'Kesehatan Organ Tubuh Manusia dan Penanganannya',
        illustrationUrl: '/assets/ipas_sembagi/bab7_pembuluh_darah.png',
        videoUrl: 'https://www.youtube.com/watch?v=cSJ28lAdm_I',
        explanation:
          'Menjaga pola hidup bersih dan sehat mencegah berbagai gangguan pada keempat sistem organ tubuh manusia:\n\n| Sistem Organ | Penyakit / Gangguan Utama |\n| --- | --- |\n| **Sistem Gerak** | **Rakitis** (kekurangan vitamin D/kalsium, kaki X/O), **Skoliosis** (tulang belakang melengkung ke samping S/C), **Lordosis** (melengkung ke depan), **Kifosis** (membungkuk ke belakang), **Osteoporosis** (tulang keropos), **Rematik** (nyeri sendi), **Kram** (kontraksi otot mendadak), **Atrofi** (otot mengecil/melemah) |\n| **Sistem Pernapasan** | **Influenza** (virus flu), **ISPA** (infeksi saluran napas akut), **Asma** (penyempitan saluran napas/alergi), **Bronkitis** (radang bronkus), **TBC** (infeksi bakteri *Mycobacterium tuberculosis*), **Pneumonia** (radang alveolus berisi cairan/nanah), **Sinusitis** (radang rongga sinus), **Faringitis** (radang tenggorokan), **Emfisema** (kerusakan alveolus), **Kanker paru-paru**, **Sesak napas** |\n| **Sistem Pencernaan** | **Maag** (radang lambung, nyeri ulu hati karena makan tak teratur/pedas/asam), **Disentri** (infeksi bakteri/amuba, BAB berdarah/lendir), **Diare** (feses encer akibat kuman), **Sembelit/Konstipasi** (BAB keras akibat kurang serat & air serta menunda BAB), **Usus Buntu (Apendisitis)** (radang umbai cacing), **Wasir (Hemoroid)** (pembengkakan pembuluh darah anus karena kurang serat/duduk terlalu lama) |\n| **Sistem Peredaran Darah** | **Anemia** (kekurangan sel darah merah/Hb: pusing, lemah, pucat, jantung berdebar), **Leukemia** (kelebihan sel darah putih tak terkendali), **Hipertensi** (tekanan darah tinggi), **Hipotenis/Hipotensi** (tekanan darah rendah), **Serangan Jantung** (aliran darah ke jantung tersumbat), **Jantung Koroner** (plak kolesterol menyumbat pembuluh koroner; nyeri dada menjalar ke lengan kiri), **Stroke** (gangguan aliran darah ke otak), **Varises** (pelebaran vena kaki), **Hemofilia** (darah sukar membeku) |\n\n| Organ | Cara Memelihara Kesehatan |\n| --- | --- |\n| **Rangka & Otot** | Mengonsumsi vitamin D & kalsium (susu, ikan teri), sinar matahari pagi, posisi duduk tegak, pemanasan & peregangan sebelum/sesudah olahraga, tidak mengangkat beban melebihi kemampuan, istirahat cukup |\n| **Pernapasan** | Olahraga rutin (berenang, lari pagi), tidak merokok & menjauhi asap rokok/polusi, memakai masker di tempat berdebu, makan bergizi seimbang |\n| **Pencernaan** | Makan teratur dan tidak berlebihan, mencuci tangan sebelum makan, menjaga kebersihan alat makan, minum air putih minimal 8 gelas sehari, makan buah/sayur berserat, hindari makanan terlalu pedas/asam/berkafein |\n| **Peredaran Darah** | Menjaga berat badan ideal, tidur cukup, membatasi garam, lemak jenuh, kolesterol & gula berlebih, tidak duduk terlalu lama (lakukan peregangan agar terhindar varises & wasir), konsumsi zat besi (bayam, brokoli, hati ayam, daging merah, kacang-kacangan) & vitamin C untuk mencegah anemia, serta olahraga rutin minimal 30 menit sehari |',
        keyPoints: [
          'Kebutuhan minum air putih harian adalah 8 gelas (sekitar 2 liter) per hari — bukan 8 liter dan bukan 18 gelas.',
          'Untuk mencegah anemia, konsumsi makanan kaya zat besi dan vitamin B12 seperti bayam, brokoli, dan hati ayam.',
          'Keluhan nyeri dada kiri menjalar ke lengan kiri dan leher, sesak napas, serta keringat dingin merupakan gejala penyakit jantung koroner yang dicegah dengan tidur cukup, olahraga rutin, dan diet rendah lemak jenuh/garam.',
        ],
        examples: [
          'Poster Pencegahan Pencernaan: Sembelit dicegah dengan makanan tinggi serat, minum 8 gelas air putih sehari, dan tidak menunda BAB; Diare dicegah dengan mencuci tangan memakai sabun, menjaga kebersihan alat makan, dan mencuci sayur/buah dengan air mengalir.',
          'Kartu Pak Nawan: Pada gangguan pencernaan (GERD/maag/sembelit), makanan pedas/asam, soda, dan kafein harus dihindari; antibiotik tidak boleh dikonsumsi rutin tanpa resep dokter, sedangkan yoghurt/probiotik justru baik.',
        ],
        summary:
          'Setiap sistem organ memiliki gangguan khas yang dapat dicegah dengan kebersihan diri, pola makan teratur kaya serat dan zat besi, minum 8 gelas air putih, postur tubuh baik, serta olahraga rutin.',
        keywords: ['rakitis', 'skoliosis', 'asma', 'pneumonia', 'maag', 'sembelit', 'anemia', 'jantung koroner'],
      },
    ],
  },

  // ============================================================================
  // BAB VIII: HUBUNGAN ANTAR KOMPONEN BIOTIK & ABIOTIK DALAM EKOSISTEM (PDF Hal. 81–107)
  // ============================================================================
  {
    orderIndex: 8,
    title: 'Hubungan Antar Komponen Biotik dan Abiotik dalam Ekosistem',
    subtitle: 'BAB VIII · Rantai Makanan, Simbiosis, Adaptasi & Pelestarian Lingkungan',
    description:
      'Memahami peran organisme dalam rantai makanan, empat jenis simbiosis beserta contohnya, adaptasi makhluk hidup (morfologi, fisiologi, tingkah laku, ciri khusus), serta pelestarian lingkungan.',
    masteryTopicKey: 'ekosistem_biotik_abiotik',
    legacyTopicKeys: ['rantai_makanan', 'simbiosis', 'adaptasi', 'pelestarian_lingkungan'],
    videoUrl: 'https://www.youtube.com/watch?v=WUfBLnzFNK8',
    videoTitle: 'Rantai Makanan & Peran Organisme Ekosistem IPAS SD',
    materials: [
      {
        subchapterTitle: 'Rantai Makanan dan Keseimbangan Ekosistem',
        illustrationUrl: '/assets/ipas_sembagi/bab8_soal_sungai.png',
        videoUrl: 'https://www.youtube.com/watch?v=WUfBLnzFNK8',
        explanation:
          'Rantai makanan merupakan proses makan dan dimakan antarmakhluk hidup secara berurutan untuk mengalirkan energi dalam ekosistem.\n- **Produsen:** organisme autotrof yang membuat makanan sendiri lewat fotosintesis (tumbuhan hijau, alga/lumut, fitoplankton).\n- **Konsumen:** konsumen 1 (pemakan produsen/herbivora), konsumen 2, konsumen 3, hingga **konsumen puncak** (konsumen terakhir).\n- **Dekomposer (Pengurai):** mikroba/organisme pengurai sisa makhluk hidup mati (cacing, jamur, bakteri).\n\n| Ekosistem | Urutan Rantai Makanan |\n| --- | --- |\n| **Sawah** | Padi → Belalang → Katak → Ular → Elang → Bakteri |\n| **Kebun** | Jambu → Ulat → Burung Kutilang → Ular → Jamur |\n| **Kolam** | Ganggang → Ikan Lele → Ular → Pengurai |\n| **Sungai** | Lumut → Ikan Kecil → Ikan Gabus → Pelikan/Bangau → Pengurai |\n| **Laut** | Fitoplankton → Zooplankton → Ikan Kecil → Ikan Besar → Hiu → Bakteri |\n| **Hutan** | Rumput → Kelinci → Harimau → Pengurai |\n\n*Catatan:* Burung pemakan biji-bijian di sawah meliputi pipit, gereja, perkutut, love bird, merpati, dan kenari.',
        keyPoints: [
          'Jika dua makhluk hidup memakan jenis makanan yang sama (misal burung pipit dan tikus sama-sama memakan padi), terjadi kompetisi yang membuat padi cepat habis dan tikus ikut berkurang karena kelaparan.',
          'Jika populasi pemangsa masih mendapat mangsa alternatif (ular memakan burung pipit), maka populasi ular dan elang dapat meningkat.',
        ],
        examples: [
          'Ekosistem Sawah: Kawanan burung pipit datang dan bersaing dengan tikus memakan padi → padi cepat habis, populasi tikus menurun karena kelaparan, sedangkan ular sawah masih bisa memangsa burung pipit sehingga populasi ular dan **populasi burung elang meningkat**.',
          'Ekosistem Sungai: (1) Ganggang/lumut sebagai produsen → (2) Ikan kecil sebagai konsumen I → (5) Ikan gabus sebagai konsumen II → (6) Burung pelikan sebagai konsumen III/puncak.',
        ],
        summary:
          'Setiap rantai makanan berawal dari produsen, berlanjut ke konsumen tingkat I–puncak, dan diakhiri pengurai; perubahan satu populasi memengaruhi populasi lain dalam ekosistem.',
        keywords: ['rantai makanan', 'produsen', 'konsumen', 'dekomposer', 'ekosistem', 'kompetisi'],
      },
      {
        subchapterTitle: 'Simbiosis (Mutualisme, Parasitisme, Komensalisme, Amensalisme)',
        illustrationUrl: '/assets/ipas_sembagi/bab8_soal_simbiosis.png',
        videoUrl: 'https://www.youtube.com/watch?v=vxYcGHvNfA4',
        explanation:
          '**Simbiosis** adalah hubungan erat yang khas antara dua makhluk hidup yang hidup berdampingan. Simbiosis dibedakan menjadi empat jenis:\n\n| Jenis Simbiosis | Dampak | Contoh Lengkap Sesuai Materi |\n| --- | --- | --- |\n| **1. Mutualisme** | Keduanya untung (+, +) | (a) Lebah & bunga; (b) Kerbau & burung jalak; (c) Bakteri *E. coli* di usus besar manusia (membentuk vitamin K); (d) Kupu-kupu & bunga; (e) Bakteri *Rhizobium* & tanaman kacang (mengikat nitrogen/nitrat); (f) Kutu daun & semut; (g) **Flagellata & rayap** (menghasilkan enzim selulosa mencerna kayu); (h) **Kantong semar & kelelawar berbulu wol** (tempat bertengger & pasokan nitrogen dari kotoran); (i) **Udang pistol & ikan gobi** (penglihatan gobi & lubang pasir udang); (j) Ikan badut & anemon laut; (k) Burung plover & buaya |\n| **2. Parasitisme** | Satu untung, satu rugi (+, −) | (a) Pohon inang & benalu; (b) Pohon teh-tehan & tali putri; (c) Bunga rafflesia & pohon inang; (d) Cacing perut & usus manusia; (e) Jamur panu & kulit manusia; (f) Kucing & kutu |\n| **3. Komensalisme** | Satu untung, satu netral (+, 0) | (a) Sirih melekat di pohon; (b) Tanaman anggrek di inangnya; (c) Paku tanduk rusa di pohon besar; (d) Binahong merambat di pohon rambutan; (e) Kodok & tanaman berdaun lebar |\n| **4. Amensalisme** | Satu rugi, satu netral (−, 0) | (a) Jamur penisilin menghambat bakteri kudis; (b) Gulma & padi (zat alelopati); (c) Brokoli & kembang kol (residu penyebab layu pada kembang kol); (d) Pohon pinus & tumbuhan lain (senyawa alelopati) |',
        keyPoints: [
          'Pada komensalisme (anggrek, sirih, vanili, binahong, paku tanduk rusa), tumbuhan menumpang untuk menopang diri/cahaya matahari tanpa menyerap sari makanan inang.',
          'Sebaliknya pada parasitisme (benalu, tali putri, bunga rafflesia), parasit menyerap air atau nutrisi dari pohon inang sehingga merugikannya.',
        ],
        examples: [
          'Interaksi tumbuhan sirih melekat di tanaman lain dan vanili menempel pada pohon kelor sama-sama merupakan **simbiosis komensalisme** seperti anggrek menempel di pohon inangnya.',
          'Burung pemakan biji benalu membantu menyebarkan biji benalu sekaligus mendapat makanan merupakan contoh **mutualisme**.',
        ],
        summary:
          'Simbiosis dibagi menjadi mutualisme (+/+), parasitisme (+/−), komensalisme (+/0), dan amensalisme (−/0).',
        keywords: ['simbiosis', 'mutualisme', 'parasitisme', 'komensalisme', 'amensalisme', 'alelopati'],
      },
      {
        subchapterTitle: 'Adaptasi dan Ciri Khusus Hewan serta Tumbuhan',
        illustrationUrl: '/assets/ipas_sembagi/bab8_adaptasi_hewan.png',
        videoUrl: 'https://www.youtube.com/watch?v=nB7HNBsJNFc',
        explanation:
          '**Adaptasi** adalah penyesuaian diri makhluk hidup terhadap lingkungannya agar tidak punah, terbagi atas:\n1. **Adaptasi Morfologi:** penyesuaian bentuk/alat tubuh luar (paruh burung, kaki burung, tipe mulut serangga, bentuk daun tumbuhan).\n2. **Adaptasi Fisiologi:** penyesuaian fungsi organ dalam tubuh/enzim: (a) rayap punya enzim selulase; (b) kantong semar & venus punya enzim pencerna nitrogen serangga; (c) Rafflesia berbau busuk; (d) cacing tanah punya kelenjar kapur penetral keasaman makanan; (e) kotoran unta kering & urin pekat; (f) burung hantu berpenglihatan & pendengaran tajam malam hari.\n3. **Adaptasi Tingkah Laku:** tindakan kebiasaan seperti paus muncul ke permukaan mengambil oksigen, **kamuflase** (kupu-kupu, singa, belalang daun, ular kayu), **autotomi** (cicak, kadal, tokek), **mimikri** (cumi-cumi, bunglon, gurita, ikan sebelah), **menggulungkan tubuh** (luwing/kaki seribu, trenggiling, ulat gagak).\n\n| Kelompok / Hewan | Bentuk Penyesuaian & Ciri Khusus Utama |\n| --- | --- |\n| **Bentuk Paruh Burung** | Pipit (pendek kuat, biji); Elang (kuat tajam melengkung, daging); Bebek (seperti sudu pangkal bergerigi, di lumpur); Pelatuk (kuat agak panjang runcing, serangga); Pelikan (panjang berkantong, ikan); Kolibri (panjang runcing, nektar) |\n| **Bentuk Kaki Burung** | Pipit (bertengger); Elang (mencengkeram mangsa); Bebek (berselaput renang); Pelatuk (memanjat); Ayam (mengais makanan); Kakaktua (memanjat & memegang makanan) |\n| **Mulut Serangga** | Belalang (mengunyah); Kupu-kupu (mengisap); Lalat (menjilat); Nyamuk (menusuk & mengisap) |\n| **Hewan Khas Lainnya** | Kelelawar (**ekolokasi**); Cicak & Tokek (telapak kaki beralur perekat & autotomi); Unta (punuk lemak, bulu mata panjang); Beruang kutub (bulu tebal, lemak tebal, hibernasi); Trenggiling (sisik tebal & menggulung); Cumi-cumi & Gurita (tinta pekat & mimikri); Walang sangit & Sigung (bau menyengat); Landak (rambut berduri tajam); Kalajengking & Lebah (sengat berbisa); Kanguru (kantung pelindung anak) |\n\n**Adaptasi Tumbuhan:**\n- **Hidrofit** (air: teratai daun lebar tipis & batang berongga; eceng gondok tangkai daun menggelembung); **Xerofit** (kering: kaktus daun duri, batang tebal berair berlapis lilin, akar panjang); **Higrofit** (lembap: lumut, paku, talas berdaun tipis lebar banyak stomata/guttasi); **Halofit** (kadar garam tinggi: bakau/mangrove akar tunjang/napas); **Meranggas** saat kemarau (jati, mahoni, kapuk randu, kedondong); **Parasit akar** (anggrek akar gantung; taliputri akar isap).\n- **Perlindungan Tumbuhan:** Duri (mawar, salak, kaktus, durian), Getah lengket (karet, nangka, sawo, kamboja), Racun (kecubung, jarak, umbi gadung), Bulu/rambut halus gatal (bambu, tebu, jagung, terong), Aroma menyengat/rasa pahit (bangkai, pepaya, pare).',
        keyPoints: [
          'Belalang daun dan singa melindungi diri dengan kamuflase (menyamarkan tubuh sesuai warna lingkungan), sedangkan bunglon dan gurita mengubah warna kulit sesuai lingkungan (mimikri).',
          'Trenggiling memiliki sisik keras dan menggulung, landak memiliki duri tajam, sigung mengeluarkan bau khas, dan cicak/trenggiling/bunglon memiliki ciri perlindungan diri yang khas.',
        ],
        examples: [
          'Contoh Soal Adaptasi 1: Hewan P (belalang daun hijau) melindungi diri dengan cara penyamaran warna/bentuk (**kamuflase**) mirip dengan penyesuaian **gurita** dan **bunglon** pada pilihan gambar.',
          'Contoh Soal Edo: Hewan (i) memiliki lidah lengket dan (ii) trenggiling memiliki kulit bersisik/menggulung (bukan duri tajam maupun bau menyengat seperti sigung).',
        ],
        summary:
          'Makhluk hidup beradaptasi secara morfologi, fisiologi, dan tingkah laku untuk memperoleh makanan, menyesuaikan habitat (hidrofit, xerofit, higrofit, halofit), dan melindungi diri dari pemangsa.',
        keywords: ['adaptasi', 'morfologi', 'fisiologi', 'tingkah laku', 'hidrofit', 'xerofit', 'kamuflase', 'mimikri'],
      },
      {
        subchapterTitle: 'Pelestarian Lingkungan di Ekosistem Darat & Pesisir',
        illustrationUrl: '/assets/ipas_sembagi/bab8_soal_sungai_sampah.png',
        videoUrl: 'https://www.youtube.com/watch?v=i0Ql7bvy3XA',
        explanation:
          'Pelestarian lingkungan memadukan pencegahan pencemaran, pemulihan lahan rusak, dan perlindungan pesisir.\n- **Bekas Tambang / Lahan Rusak:** dipulihkan dengan **reklamasi lahan penambangan** dan menerapkan **ekowisata** ramah lingkungan (bukan memperdalam penggalian).\n- **Sampah Permukiman & Wisata:** dipilah berdasar jenisnya, sampah organik diolah menjadi **kompos**, sampah anorganik (plastik/kaleng) **didaur ulang**, dan disalurkan ke unit pengelola sampah.\n- **Abrasi Pantai:** dicegah melalui **(1) penanaman pohon bakau (mangrove)**, **(2) pelestarian terumbu karang**, dan **(5) pembuatan pemecah ombak gelombang air laut**.\n- **Sungai Tercemar Sampah & Limbah:** diatasi dengan **mengelola limbah rumah tangga** serta **membuat perangkap sampah dan membersihkannya secara berkala**.',
        keyPoints: [
          'Abrasi akibat faktor alam dan manusia di pesisir dicegah dengan menanam mangrove, melestarikan terumbu karang, dan membuat pemecah ombak.',
          'Pengelolaan sampah ramah lingkungan dilakukan dengan mengolah sampah organik menjadi kompos dan mendaur ulang sampah anorganik.',
        ],
        examples: [
          'Jika sungai penuh sampah dan limbah rumah tangga, tindakan paling tepat adalah **mengelola limbah rumah tangga** serta **membuat perangkap sampah dan membersihkannya secara berkala**.',
        ],
        summary:
          'Pelestarian ekosistem mencakup reklamasi lahan tambang, kompos & daur ulang sampah, penanaman mangrove & pemecah ombak di pantai, serta pengelolaan limbah sungai.',
        keywords: ['reklamasi', 'ekowisata', 'abrasi', 'mangrove', 'terumbu karang', 'kompos', 'daur ulang'],
      },
    ],
  },

  // ============================================================================
  // BAB IX: GELOMBANG BUNYI DAN CAHAYA (PDF Hal. 108–116)
  // ============================================================================
  {
    orderIndex: 9,
    title: 'Gelombang Bunyi dan Cahaya',
    subtitle: 'BAB IX · Lima Sifat Cahaya & Percobaan Tinggi-Rendah Nada Bunyi',
    description:
      'Memahami sifat-sifat cahaya (merambat lurus, menembus benda bening, dipantulkan, diuraikan, dibiaskan) serta sumber bunyi, medium perambatan, dan tinggi-rendah nada pada botol, gelas, kolintang, gong, dan gamelan.',
    masteryTopicKey: 'gelombang_bunyi_cahaya',
    legacyTopicKeys: ['sifat_cahaya', 'sifat_bunyi'],
    videoUrl: 'https://www.youtube.com/watch?v=mSi0QbJMuWc',
    videoTitle: 'Sifat-Sifat Cahaya dan Penerapannya IPAS SD',
    materials: [
      {
        subchapterTitle: 'Sifat-Sifat Cahaya',
        illustrationUrl: '/assets/ipas_sembagi/bab9_sifat_cahaya.png',
        videoUrl: 'https://www.youtube.com/watch?v=mSi0QbJMuWc',
        explanation:
          'Cahaya memungkinkan kita melihat warna dan benda di sekitar. Benda penghasil cahaya (matahari, lampu, senter, api) disebut **sumber cahaya**. Cahaya memiliki lima sifat utama:\n\n| Sifat Cahaya | Penjelasan | Contoh Peristiwa |\n| --- | --- | --- |\n| **a. Merambat Lurus** | Cahaya selalu merambat dalam garis lurus | Terbentuknya **bayangan** benda (misalnya bayangan pohon) ketika cahaya terhalang benda gelap; berkas sinar senter |\n| **b. Menembus Benda Bening** | Cahaya mampu melewati benda transparan | Berkas senter menembus gelas kaca atau piring kaca bening |\n| **c. Dapat Dipantulkan (Refleksi)** | Cahaya memantul saat mengenai permukaan halus dan rata seperti cermin (sudut datang = sudut pantul) | Bayangan apel atau tubuh kita tampak jelas di cermin datar |\n| **d. Dapat Diuraikan (Dispersi)** | Cahaya putih dapat terurai menjadi spektrum warna (pelangi) | Cahaya melewati prisma; gelembung air sabun tampak berwarna-warni seperti pelangi |\n| **e. Dapat Dibiaskan (Refraksi)** | Cahaya mengalami pembelokan arah ketika melewati dua medium berbeda kerapatan (udara ↔ air) | Pensil atau sedotan di dalam gelas berisi air terlihat patah/membengkok |\n',
        keyPoints: [
          'Munculnya bayangan pohon membuktikan cahaya merambat lurus (bukan dibiaskan).',
          'Pensil atau sedotan dalam gelas berisi air yang terlihat bengkok menunjukkan cahaya merambat lurus, menembus benda bening, dan dapat dibiaskan.',
        ],
        examples: [
          'Contoh Soal 3 Gambar Cahaya: Gambar 1 (bayangan apel di cermin) = dipantulkan (Benar); Gambar 2 (bayangan pohon) = merambat lurus bukan dibiaskan (Salah); Gambar 3 (berkas senter menembus piring bening) = merambat lurus & menembus benda bening (Benar).',
        ],
        summary:
          'Cahaya memiliki lima sifat: merambat lurus, menembus benda bening, dapat dipantulkan, dapat diuraikan, dan dapat dibiaskan.',
        keywords: ['cahaya', 'merambat lurus', 'benda bening', 'refleksi', 'dispersi', 'refraksi'],
      },
      {
        subchapterTitle: 'Percobaan Bunyi dan Tinggi-Rendah Nada Alat Musik',
        illustrationUrl: '/assets/ipas_sembagi/bab9_percobaan_bunyi.png',
        videoUrl: 'https://www.youtube.com/watch?v=Iz5dZWTqQgw',
        explanation:
          '**Bunyi** berasal dari getaran suatu benda yang merambat melalui **medium (zat perantara)** berupa benda padat, cair, atau gas (udara). Bunyi **tidak dapat merambat** di ruang hampa udara.\n\n| Percobaan / Alat Musik | Prinsip Getaran | Urutan Tinggi–Rendah Nada |\n| --- | --- | --- |\n| **1. Botol Berisi Air Ditiup** | Yang bergetar adalah **kolom udara** di dalam botol. Makin sedikit udara (banyak air), frekuensi getaran makin cepat | Air **paling banyak** (udara sedikit) → **Nada tertinggi**; Botol **paling kosong** (udara banyak) → **Nada terendah** |\n| **2. Botol / Gelas Berisi Air Dipukul** | Yang bergetar adalah **dinding botol/gelas dan air**. Massa air lebih banyak menahan getaran sehingga bergetar lambat | Botol/gelas **paling kosong** (sedikit air) → **Nada tertinggi**; Air **paling penuh** → **Nada terendah** |\n| **3. Kolintang & Gamelan (Bilah)** | Panjang bilah kayu/logam menentukan cepat lambatnya getaran | Bilah **paling pendek** bergetar paling cepat → **Nada tertinggi**; Bilah **paling panjang** bergetar lambat → **Nada terendah** |\n| **4. Gong** | Ukuran luas gong memengaruhi kecepatan getaran logam | Gong ukuran **kecil** bergetar cepat → **Nada tertinggi / nyaring**; Gong ukuran **besar** bergetar lambat → **Nada terendah / berat** |',
        keyPoints: [
          'Hati-hati membedakan botol ditiup vs botol/gelas dipukul: jika ditiup, air paling banyak bernada tertinggi; jika dipukul, botol/gelas paling kosong (air paling sedikit) bernada tertinggi.',
          'Pada alat musik berbilah (kolintang, gamelan), bilah yang lebih pendek menghasilkan nada lebih tinggi daripada bilah yang lebih panjang.',
        ],
        examples: [
          'Contoh Soal Gelas Dipukul: Empat gelas dengan volume air semakin banyak (4 paling sedikit/hampir kosong, 3, 1, 2 paling penuh) jika dipukul dari nada tertinggi ke terendah urutannya adalah **4 – 3 – 1 – 2**.',
          'Contoh Soal Gamelan (Bilah P–Q–R–S): Pada gamelan yang ditunjukkan, bilah Q lebih pendek dibandingkan bilah R dan S sehingga menghasilkan bunyi dengan **nada lebih tinggi** daripada bilah R dan S, sedangkan bilah R lebih panjang daripada bilah Q sehingga menghasilkan nada **lebih rendah** daripada bilah Q (bilah S bernada paling rendah).',
        ],
        summary:
          'Bunyi dihasilkan benda bergetar dan memerlukan medium; tinggi rendah nada berbanding terbalik dengan panjang kolom udara (ditiup), volume air (dipukul), ukuran gong, dan panjang bilah.',
        keywords: ['bunyi', 'getaran', 'medium', 'botol ditiup', 'botol dipukul', 'kolintang', 'gong', 'gamelan'],
      },
    ],
  },

  // ============================================================================
  // BAB X: PENGHEMATAN ENERGI & ENERGI ALTERNATIF (PDF Hal. 117–121)
  // ============================================================================
  {
    orderIndex: 10,
    title: 'Upaya Penghematan Energi dan Pemanfaatan Energi Alternatif',
    subtitle: 'BAB X · Tujuh Energi Alternatif & Mitigasi Perubahan Iklim',
    description:
      'Memahami manfaat, tujuh jenis energi alternatif ramah lingkungan (surya, angin, panas bumi, ombak/pasang surut, air, nuklir, biomassa), serta kekurangannya sebagai upaya mitigasi perubahan iklim.',
    masteryTopicKey: 'penghematan_energi_alternatif',
    legacyTopicKeys: ['energi_alternatif'],
    videoUrl: 'https://www.youtube.com/watch?v=bXuow13DlFk',
    videoTitle: 'Penggunaan Sumber Energi Alternatif Ramah Lingkungan SD',
    materials: [
      {
        subchapterTitle: 'Penggunaan Energi Alternatif dan Mitigasi Perubahan Iklim',
        illustrationUrl: '/assets/ipas_sembagi/bab10_energi_surya_angin.png',
        videoUrl: 'https://www.youtube.com/watch?v=bXuow13DlFk',
        explanation:
          '**Energi alternatif** adalah sumber energi yang dapat diperbarui dan ramah lingkungan sebagai pengganti energi fosil (minyak bumi, batu bara, gas alam).\n\n**Manfaat Energi Alternatif:**\n- Mengurangi ketergantungan pada energi fosil.\n- Menjaga kualitas lingkungan.\n- Mencegah kelangkaan energi.\n- Mengurangi polusi udara.\n- Menjaga kesehatan.\n\n| Jenis Energi Alternatif | Prinsip Kerja & Alat | Kebutuhan Alam / Sumber |\n| --- | --- | --- |\n| **1. Tenaga Surya** | Cahaya matahari diubah langsung menjadi listrik menggunakan **sel surya (panel surya)** | Paparan sinar matahari yang memadai/cerah |\n| **2. Tenaga Angin** | Angin memutar baling-baling untuk menggerakkan generator **aerogenerator** | Kecepatan angin yang cukup dan relatif konsisten |\n| **3. Tenaga Panas Bumi** | Uap dari aktivitas geologi kerak bumi disalurkan memutar turbin dan generator **geothermal** | Daerah aktivitas panas bumi vulkanik |\n| **4. Tenaga Ombak & Pasang Surut** | Aliran air naik-turun pasang surut laut memutar turbin dan generator secara terus-menerus | Wilayah pesisir dengan pasang surut/ombak stabil |\n| **5. Tenaga Air** | Aliran air disalurkan memutar **turbin/kincir** dan generator (PLTA / mikrohidro) | Aliran air sungai yang deras dan stabil |\n| **6. Tenaga Nuklir** | Batang uranium atau elemen radioaktif memanaskan air menghasilkan uap pemutar turbin generator | Uranium / elemen radioaktif terkendali |\n| **7. Biomassa** | Energi dari materi organik (limbah pertanian, sisa makanan, lignoselulosa) lewat pembakaran langsung, gasifikasi, atau fermentasi | **Biofuel** (tebu), **Biogas** (kotoran hewan untuk memasak/kendaraan), **Biodiesel** (biji jarak, kelapa, sawit), **Bioetanol** (singkong, kentang) |\n\n**Kekurangan Energi Alternatif:** Biaya instalasi awal yang masih tinggi serta teknologi yang belum sepenuhnya mampu menggantikan energi konvensional.',
        keyPoints: [
          'Menyesuaikan pembangkit listrik harus melihat kondisi geografis desa: sungai beraliran deras sepanjang tahun cocok untuk PLTA/mikrohidro, sedangkan wilayah cerah terik cocok untuk PLTS (panel surya).',
          'Olahan biomassa: biofuel dari tebu, biogas dari kotoran hewan, biodiesel dari biji jarak/kelapa/sawit, dan bioetanol dari singkong/kentang.',
        ],
        examples: [
          'Contoh Soal Desa Pak Edo: Desa berada di lembah dengan aliran sungai deras dan stabil sepanjang tahun sementara sinar matahari terhalang pegunungan → solusi paling tepat adalah **memanfaatkan aliran air untuk memutar turbin generator (PLTA / mikrohidro)**.',
          'Contoh Soal Infografis: Desa memiliki penyinaran matahari cerah sepanjang tahun serta sungai besar dengan aliran deras (angin lemah & panas bumi rendah) → energi alternatif paling potensial adalah **PLTS dan PLTA**.',
        ],
        summary:
          'Pemanfaatan tujuh sumber energi alternatif (surya, angin, panas bumi, ombak/pasang surut, air, nuklir, dan biomassa) mengurangi ketergantungan energi fosil dan menekan perubahan iklim sesuai potensi alam setempat.',
        keywords: ['energi alternatif', 'sel surya', 'aerogenerator', 'geothermal', 'PLTA', 'nuklir', 'biomassa'],
      },
    ],
  },

  // ============================================================================
  // BAB XI: SISTEM TATA SURYA (PDF Hal. 122–136)
  // ============================================================================
  {
    orderIndex: 11,
    title: 'Sistem Tata Surya',
    subtitle: 'BAB XI · Delapan Planet, Gerakan Bumi & Bulan, serta Gerhana',
    description:
      'Memahami susunan tata surya dan karakteristik delapan planet, rotasi serta revolusi Bumi dan Bulan beserta dampaknya, hingga proses dan jenis gerhana Matahari dan Bulan.',
    masteryTopicKey: 'tata_surya',
    legacyTopicKeys: ['tata_surya', 'gerakan_bumi_bulan', 'gerhana'],
    videoUrl: 'https://www.youtube.com/watch?v=wAr5DARC6rc',
    videoTitle: 'Planet-Planet dalam Sistem Tata Surya IPA SD | kejarcita',
    materials: [
      {
        subchapterTitle: 'Anggota Tata Surya dan Karakteristik Delapan Planet',
        illustrationUrl: '/assets/ipas_sembagi/bab11_tata_surya.png',
        videoUrl: 'https://www.youtube.com/watch?v=wAr5DARC6rc',
        explanation:
          '**Tata surya** terdiri atas Matahari sebagai pusat, delapan planet beserta satelitnya, serta benda langit seperti komet dan asteroid. Planet dikelompokkan menjadi **planet inferior** (dalam orbit Bumi: Merkurius, Venus) dan **planet superior** (luar orbit Bumi: Mars, Yupiter, Saturnus, Uranus, Neptunus), serta **planet terestrial** (kecil berbatu: Merkurius, Venus, Bumi, Mars) dan **planet jovian** (raksasa gas/es: Yupiter, Saturnus, Uranus, Neptunus).\n\nBagian-bagian tata surya dari dalam ke luar: **Matahari** → **Planet dalam** (Merkurius–Mars) → **Sabuk Asteroid** (antara Mars & Yupiter) → **Planet luar** (Yupiter–Neptunus) → **Sabuk Kuiper** → **Awan Oort**.\n\n| No | Nama Planet | Sebutan Khas | Atmosfer & Satelit | Jarak (jt km) & Diameter (km) | Ciri Rotasi / Revolusi |\n| --- | --- | --- | --- | --- | --- |\n| 1 | **Merkurius** | Planet terdekat | Atmosfer sangat tipis; **0 satelit** | 58 jt km · 4.900 km | Kala **revolusi tercepat** |\n| 2 | **Venus** | Planet terpanas, kembaran Bumi, bintang kejora/pagi/sore/timur/barat/fajar/senja | CO₂, sedikit N₂ & uap air; **0 satelit** | 108 jt km · 12.100 km | Rotasi lebih lama dari revolusi; **arah rotasi timur ke barat** (berlawanan jarum jam/planet lain) |\n| 3 | **Bumi** | Planet kaya oksigen & kehidupan | Banyak O₂, N₂, CO₂, uap air; **1 satelit (Bulan)** | 150 jt km · 12.750 km | Revolusi 365¼ hari (366 hari tahun kabisat); rotasi 1 hari (24 jam) |\n| 4 | **Mars** | Planet merah, si joko belek | Gas CO₂ dan N₂; **2 satelit (Phobos & Deimos)** | 228 jt km · 6.800 km | Termasuk planet terestrial / planet dalam |\n| 5 | **Jupiter** | Raja langit, si planet raksasa | Tebal hidrogen & helium; **16 satelit** (terbesar: Ganymede, Io, Europa, Callisto) | 778 jt km · 142.700 km | Kala **rotasi tercepat** |\n| 6 | **Saturnus** | Planet tercantik, planet bercincin | Tebal hidrogen, helium, sedikit metana & amonia; **~31 satelit** (terbesar: Titan) | 1.425 jt km · 120.000 km | Cincin es dan debu mencolok |\n| 7 | **Uranus** | Planet terdingin, planet menggelinding seperti bola | Hidrogen, helium, dan metana; **27 satelit** (Titania, Miranda, Ariel, Umbriel, Oberon) | 2.867 jt km · 50.800 km | **Arah rotasi timur ke barat** |\n| 8 | **Neptunus** | Si pembuat ulah (sering beredar keluar orbitnya) | Gas hidrogen dan helium; **11 satelit** (Triton, Nereid, Proteus) | 4.487 jt km · 48.600 km | Kala **revolusi terlama** |',
        keyPoints: [
          'Urutan orbit dari Matahari: Merkurius (1) – Venus (2) – Bumi (3) – Mars (4) – [Sabuk Asteroid] – Jupiter (5) – Saturnus (6) – Uranus (7) – Neptunus (8).',
          'Planet yang berotasi dari timur ke barat adalah Venus dan Uranus.',
          'Planet dengan kala revolusi tercepat adalah Merkurius, sedangkan kala revolusi terlama adalah Neptunus.',
        ],
        examples: [
          'Contoh Soal Orbit 1: Pada 4 lintasan dalam, planet nomor 2 (Venus) berotasi dari timur ke barat; sehingga orbit nomor 1, 3, dan 4 berturut-turut adalah **Merkurius, Bumi, dan Mars**.',
          'Contoh Soal Orbit 2: Dari gambar lintasan orbit bernomor 1–8 mengelilingi Matahari, planet dengan jarak revolusi terpanjang adalah **Neptunus** (ditunjukkan nomor 1 paling luar) dan planet kaya oksigen adalah **Bumi** (ditunjukkan nomor 6).',
        ],
        summary:
          'Tata surya berpusat pada Matahari dengan 8 planet berkarakteristik unik mulai dari Merkurius hingga Neptunus serta sabuk asteroid di antara Mars dan Jupiter.',
        keywords: ['tata surya', 'planet terestrial', 'jovian', 'sabuk asteroid', 'venus', 'jupiter', 'neptunus'],
      },
      {
        subchapterTitle: 'Gerakan Bumi dan Bulan beserta Dampaknya',
        illustrationUrl: '/assets/ipas_sembagi/bab11_rotasi_revolusi.png',
        videoUrl: 'https://www.youtube.com/watch?v=pmsBfYi-ahI',
        explanation:
          'Bumi berputar pada porosnya dari barat ke timur (**Rotasi Bumi**, kala 24 jam/1 hari) sekaligus beredar mengelilingi Matahari dengan sumbu miring 23,5° (**Revolusi Bumi**, kala 365¼ hari atau 366 hari pada tahun kabisat).\n\n| Dampak Rotasi Bumi | Dampak Revolusi Bumi |\n| --- | --- |\n| 1. Terjadinya siang dan malam | 1. Terjadinya pergantian musim |\n| 2. Gerak semu harian Matahari (terbit di timur, terbenam di barat) | 2. Gerak semu tahunan Matahari |\n| 3. Perbedaan waktu di berbagai belahan dunia (WIB, WITA, WIT) | 3. Perbedaan lamanya waktu siang dan malam di belahan bumi |\n| 4. Pembelokan arah angin dan arus laut | 4. Terlihatnya rasi bintang yang berbeda setiap bulan |\n| 5. Bentuk Bumi sedikit pepat di kutub & menggembung di khatulistiwa | 5. Dasar penanggalan kalender Masehi dan adanya tahun kabisat |\n\n**Gerakan Bulan:** Bulan melakukan tiga gerakan sekaligus: berotasi pada porosnya (~29,5 hari), berevolusi mengelilingi Bumi (~29,5 hari), dan bersama Bumi mengelilingi Matahari.\n\n| Dampak Gerakan Bulan | Penjelasan |\n| --- | --- |\n| **Pasang surut air laut** | Gaya tarik gravitasi Bulan menarik air laut di sisi yang menghadap/membelakangi Bulan |\n| **Wajah Bulan selalu tampak sama** | Karena waktu rotasi dan revolusi Bulan sama (29,5 hari) |\n| **Terjadinya fase-fase Bulan** | Perubahan kenampakan Bulan dari Bumi: Bulan baru, sabit, paruh, cembung, hingga purnama |\n| **Dasar kalender Hijriah/Komariah** | Perhitungan kalender Hijriah didasarkan pada kala revolusi Bulan mengelilingi Bumi |\n| **Gerhana Bulan & Gerhana Matahari** | Terjadi saat Matahari, Bumi, dan Bulan berada pada satu garis lurus |',
        keyPoints: [
          'Jangan tertukar: siang & malam, perbedaan waktu, dan gerak semu harian Matahari adalah dampak Rotasi Bumi; sedangkan pergantian musim, gerak semu tahunan, perbedaan lamanya siang & malam, dan rasi bintang adalah dampak Revolusi Bumi.',
          'Karena kala rotasi dan revolusi Bulan sama (29,5 hari), permukaan Bulan yang menghadap ke Bumi selalu bagian yang sama.',
        ],
        examples: [
          'Contoh Soal Rotasi Bumi: Gambar Bumi berputar pada porosnya dari barat ke timur menimbulkan **Matahari seolah berpindah dari timur ke barat** dan **terjadinya pergantian siang dan malam** (bukan belahan utara menghangat/selatan mendingin yang merupakan akibat revolusi).',
        ],
        summary:
          'Rotasi Bumi (24 jam) menimbulkan siang-malam, beda waktu, dan gerak semu harian; Revolusi Bumi (365¼ hari) memicu musim, beda lama siang-malam, rasi bintang, dan kalender Masehi; sedangkan gerakan Bulan memicu pasang surut, fase Bulan, dan kalender Hijriah.',
        keywords: ['rotasi bumi', 'revolusi bumi', 'kalender masehi', 'kalender hijriah', 'pasang surut', 'fase bulan'],
      },
      {
        subchapterTitle: 'Gerhana Matahari dan Gerhana Bulan',
        illustrationUrl: '/assets/ipas_sembagi/bab11_gerhana_lengkap.png',
        videoUrl: 'https://www.youtube.com/watch?v=BBPYy5-ix4Y',
        explanation:
          '**Gerhana** terjadi ketika cahaya Matahari terhalang benda langit lain sehingga menimbulkan **Umbra** (bayangan inti paling gelap) dan **Penumbra** (bayangan samar di sekitar umbra).\n\n| Jenis Gerhana | Posisi & Fase Bulan | Macam-Macam & Kondisi Terjadinya |\n| --- | --- | --- |\n| **1. Gerhana Matahari** | **Matahari – Bulan – Bumi** (Bulan di tengah menghalangi cahaya Matahari ke Bumi; fase **Bulan Baru**) | **Total:** Bumi di bayangan **umbra** Bulan (tertutup penuh); **Sebagian:** Bumi di **penumbra** Bulan; **Cincin:** Bumi di **perpanjangan umbra** Bulan (tampak cincin cahaya) |\n| **2. Gerhana Bulan** | **Matahari – Bumi – Bulan** (Bumi di tengah menghalangi cahaya Matahari ke Bulan; fase **Bulan Purnama**) | **Total (Blood Moon):** seluruh Bulan masuk **umbra** Bumi (merah karena pembiasan atmosfer); **Sebagian:** sebagian masuk umbra, sebagian penumbra; **Penumbra:** seluruh Bulan masuk **penumbra** Bumi (redup) |',
        keyPoints: [
          'Gerhana Matahari: posisi Matahari – Bulan – Bumi pada fase Bulan Baru.',
          'Gerhana Bulan: posisi Matahari – Bumi – Bulan pada fase Bulan Purnama.',
          'Wilayah umbra mengalami bayangan gelap penuh (total), sedangkan wilayah perpanjangan umbra mengalami gerhana matahari cincin.',
        ],
        examples: [
          'Contoh Soal 4 Gambar Gerhana: Gambar yang menunjukkan Bumi berada pada **umbra Bulan** adalah **Gerhana Matahari Total**, sedangkan wilayah Bumi pada **perpanjangan bayangan umbra** (dengan titik bayangan bertemu sebelum mencapai Bumi) adalah **Gerhana Matahari Cincin**.',
          'Contoh Soal Posisi Bulan 1–4: Posisi Bulan tepat di tengah bagian paling gelap (**bayangan umbra Bumi**) menunjukkan **Gerhana Bulan Total**.',
        ],
        summary:
          'Gerhana Matahari (total, sebagian, cincin) terjadi saat Bulan berada di antara Matahari dan Bumi, sedangkan Gerhana Bulan (total, sebagian, penumbra) terjadi saat Bumi berada di antara Matahari dan Bulan.',
        keywords: ['gerhana matahari', 'gerhana bulan', 'umbra', 'penumbra', 'bulan baru', 'bulan purnama'],
      },
    ],
  },
];
