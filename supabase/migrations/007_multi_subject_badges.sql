-- Migration 007: Multi-Subject Badges (20 Bahasa Indonesia + 20 Matematika + 20 IPAS = 60 Badges)

ALTER TABLE public.badges
  ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'
  CHECK (subject IN ('bahasa_indonesia', 'matematika', 'ipas'));

CREATE INDEX IF NOT EXISTS idx_badges_subject_order ON public.badges(subject, order_index);

-- 20 Lencana Matematika (21 - 40)
INSERT INTO public.badges (code, subject, order_index, name, description, criteria_text, color_theme, icon_name) VALUES
  ('mtk_perintis_angka', 'matematika', 21, 'Perintis Angka', 'Langkah awal petualangan seru berhitung dan bernalar!', 'Mulai mempelajari minimal 1 materi bab Matematika.', 'violet', 'MathAbacus'),
  ('mtk_penjelajah_logika', 'matematika', 22, 'Penjelajah Logika', 'Semakin terampil memecahkan berbagai tantangan angka.', 'Menyelesaikan minimal 3 bab pembelajaran Matematika.', 'indigo', 'MathCompass'),
  ('mtk_pakar_pecahan', 'matematika', 23, 'Pakar Pecahan', 'Jago membandingkan pecahan, desimal, dan persen senilai!', 'Menguasai minimal 2 bab pecahan dengan nilai >= 80.', 'purple', 'MathFraction'),
  ('mtk_kalkulator_kilat', 'matematika', 24, 'Kalkulator Kilat', 'Cepat dan teliti menyelesaikan operasi bilangan cacah dan pecahan.', 'Menguasai bab operasi hitung cacah atau pecahan (nilai >= 80).', 'amber', 'MathOperators'),
  ('mtk_detektif_kpk_fpb', 'matematika', 25, 'Detektif KPK & FPB', 'Pintar menemukan kelipatan persekutuan dan faktor bilangan.', 'Menguasai bab KPK dan FPB bilangan asli (nilai >= 80).', 'cyan', 'MathKeyGrid'),
  ('mtk_arsitek_datar', 'matematika', 26, 'Arsitek Bangun Datar', 'Mengenal sifat, keliling, dan luas berbagai bangun datar.', 'Menguasai bab bangun datar atau keliling & luas (nilai >= 80).', 'blue', 'MathPolygon'),
  ('mtk_insinyur_ruang', 'matematika', 27, 'Insinyur Ruang 3D', 'Hebat memvisualisasikan kubus, balok, dan volume ruang.', 'Menguasai bab visualisasi spasial atau volume bangun ruang (nilai >= 80).', 'teal', 'MathCube'),
  ('mtk_pengukur_andal', 'matematika', 28, 'Pengukur Andal', 'Teliti mengukur dan mengonversi satuan panjang, berat, dan volume.', 'Menguasai minimal 2 bab pengukuran atau konversi satuan (nilai >= 80).', 'emerald', 'MathScale'),
  ('mtk_kapten_kecepatan', 'matematika', 29, 'Kapten Kecepatan', 'Cermat menghitung waktu, jarak tempuh, dan laju kecepatan.', 'Menguasai bab waktu, konversi waktu, atau kecepatan (nilai >= 80).', 'orange', 'MathSpeed'),
  ('mtk_master_sudut', 'matematika', 30, 'Master Busur Sudut', 'Akurat membaca besar sudut dan menaksir ukuran benda.', 'Menguasai bab besar sudut atau penaksiran ukuran (nilai >= 80).', 'rose', 'MathProtractor'),
  ('mtk_analis_data', 'matematika', 31, 'Analis Diagram', 'Lihai membaca piktogram, tabel frekuensi, dan diagram batang.', 'Menguasai bab penyajian data atau interpretasi data (nilai >= 80).', 'sky', 'MathChart'),
  ('mtk_penakluk_tantangan', 'matematika', 32, 'Penakluk Soal HOTS', 'Tangguh menghadapi beragam soal penalaran Matematika.', 'Menyelesaikan minimal 8 bab Matematika dengan nilai >= 75.', 'violet', 'MathBrain'),
  ('mtk_latihan_50', 'matematika', 33, 'Pejuang 50 Soal MTK', 'Konsisten mengasah logika melalui puluhan soal hitungan.', 'Menyelesaikan total 50 soal latihan atau TKA Matematika.', 'yellow', 'MathTarget'),
  ('mtk_latihan_100', 'matematika', 34, 'Maraton 100 Soal MTK', 'Semangat pantang menyerah menuntaskan ratusan soal angka.', 'Menyelesaikan total 100 soal latihan atau TKA Matematika.', 'orange', 'MathRocket'),
  ('mtk_juara_90', 'matematika', 35, 'Juara Hitung 90+', 'Meraih skor gemilang dengan ketelitian berhitung yang tinggi.', 'Mendapatkan nilai >= 90 pada latihan bab atau TKA Matematika.', 'emerald', 'MathTrophy'),
  ('mtk_raja_tka', 'matematika', 36, 'Penantang TKA Matematika', 'Berani menuntaskan simulasi TKA Matematika dengan hasil baik.', 'Menyelesaikan minimal 1 paket Ujian TKA Matematika dengan nilai >= 75.', 'amber', 'MathCrown'),
  ('mtk_tekun_berlatih', 'matematika', 37, 'Tekun Berlatih MTK', 'Rajin berlatih sehingga penguasaan topik makin lengkap.', 'Menyelesaikan minimal 12 bab pembelajaran Matematika.', 'indigo', 'MathDiamond'),
  ('mtk_kolektor_angka', 'matematika', 38, 'Kolektor Lencana MTK', 'Mengumpulkan separuh dari seluruh lencana kehormatan Matematika.', 'Mengumpulkan minimal 10 lencana Matematika.', 'purple', 'MathShield'),
  ('mtk_profesor_cilik', 'matematika', 39, 'Profesor Matematika Cilik', 'Menuntaskan seluruh bab kurikulum Matematika SD dengan tuntas!', 'Menyelesaikan seluruh bab Matematika yang dipublikasikan.', 'blue', 'MathGradCap'),
  ('mtk_bintang_matematika', 'matematika', 40, 'Bintang Emas Matematika', 'Penghargaan tertinggi bagi teladan Matematika berprestasi!', 'Menyelesaikan seluruh bab & ujian TKA Matematika dengan rata-rata >= 90.', 'yellow', 'MathStarMedal'),

  -- 20 Lencana IPAS (41 - 60)
  ('ipas_ilmuwan_muda', 'ipas', 41, 'Ilmuwan Muda', 'Langkah pertama menyingkap rahasia alam dan sains!', 'Mulai mempelajari minimal 1 materi bab IPAS.', 'emerald', 'IpasFlask'),
  ('ipas_penjelajah_alam', 'ipas', 42, 'Penjelajah Alam', 'Rasa ingin tahu tinggi menjelajahi fenomena alam dan makhluk hidup.', 'Menyelesaikan minimal 3 bab pembelajaran IPAS.', 'teal', 'IpasBinoculars'),
  ('ipas_penjaga_ekosistem', 'ipas', 43, 'Penjaga Ekosistem', 'Memahami rantai makanan, simbiosis, adaptasi, dan pelestarian alam.', 'Menguasai minimal 2 bab ekologi & pelestarian lingkungan (nilai >= 80).', 'emerald', 'IpasLeaf'),
  ('ipas_ahli_botani_fauna', 'ipas', 44, 'Sahabat Flora & Fauna', 'Paham bagian tubuh, daur hidup, dan perkembangbiakan makhluk hidup.', 'Menguasai minimal 2 bab tumbuhan & hewan (nilai >= 80).', 'cyan', 'IpasButterfly'),
  ('ipas_dokter_kecil', 'ipas', 45, 'Dokter Kecil', 'Mengenal rangka, organ tubuh manusia, dan cara menjaga kesehatannya.', 'Menguasai minimal 2 bab organ tubuh manusia & kesehatan (nilai >= 80).', 'rose', 'IpasHeart'),
  ('ipas_alkemis_materi', 'ipas', 46, 'Peneliti Wujud Benda', 'Mengerti sifat bahan, perubahan wujud, dan pemuaian benda.', 'Menguasai minimal 2 bab sifat & perubahan wujud benda (nilai >= 80).', 'violet', 'IpasAtom'),
  ('ipas_penguasa_kalor', 'ipas', 47, 'Ahli Kalor & Panas', 'Paham perpindahan kalor serta benda konduktor dan isolator.', 'Menguasai bab perpindahan kalor atau konduktor & isolator (nilai >= 80).', 'orange', 'IpasFlameTherm'),
  ('ipas_pakar_gaya_magnet', 'ipas', 48, 'Pakar Gaya & Magnet', 'Menguasai pengaruh gaya terhadap gerak benda dan sifat magnet.', 'Menguasai bab gaya atau sifat magnet (nilai >= 80).', 'indigo', 'IpasMagnet'),
  ('ipas_insinyur_energi', 'ipas', 49, 'Insinyur Listrik & Energi', 'Memahami rangkaian listrik, perubahan energi, dan energi alternatif.', 'Menguasai minimal 2 bab energi atau rangkaian listrik (nilai >= 80).', 'amber', 'IpasBolt'),
  ('ipas_optik_akustik', 'ipas', 50, 'Maestro Cahaya & Bunyi', 'Menjelaskan sifat-sifat cahaya dan perambatan bunyi dengan tepat.', 'Menguasai bab sifat cahaya atau percobaan bunyi (nilai >= 80).', 'sky', 'IpasPrism'),
  ('ipas_penjaga_air_bumi', 'ipas', 51, 'Penjaga Siklus Air', 'Memahami siklus air dan pemanfaatan sumber daya alam bijaksana.', 'Menguasai bab siklus air atau sumber daya alam (nilai >= 80).', 'blue', 'IpasWater'),
  ('ipas_astronot_surya', 'ipas', 52, 'Astronot Tata Surya', 'Menjelajahi planet, gerhana, serta gerakan Bumi dan Bulan.', 'Menguasai minimal 2 bab tata surya & antariksa (nilai >= 80).', 'purple', 'IpasPlanet'),
  ('ipas_latihan_50', 'ipas', 53, 'Peneliti 50 Soal IPAS', 'Rajin menguji pengetahuan sains lewat puluhan soal pengamatan.', 'Menyelesaikan total 50 soal latihan atau TKA IPAS.', 'teal', 'IpasMicroscope'),
  ('ipas_latihan_100', 'ipas', 54, 'Eksperimen 100 Soal IPAS', 'Ketekunan luar biasa menaklukkan ratusan soal literasi sains.', 'Menyelesaikan total 100 soal latihan atau TKA IPAS.', 'orange', 'IpasRocket'),
  ('ipas_juara_90', 'ipas', 55, 'Juara Sains 90+', 'Mencetak nilai tinggi dengan pemahaman konsep alam yang akurat.', 'Mendapatkan nilai >= 90 pada latihan bab atau TKA IPAS.', 'emerald', 'IpasTrophy'),
  ('ipas_penantang_tka', 'ipas', 56, 'Penantang TKA IPAS', 'Siap menghadapi ujian literasi sains dengan hasil memuaskan.', 'Menyelesaikan minimal 1 paket Ujian TKA IPAS dengan nilai >= 75.', 'cyan', 'IpasCompass'),
  ('ipas_cendekia_sains', 'ipas', 57, 'Cendekia Sains', 'Terus memperdalam beragam topik biologi, fisika, dan kebumian.', 'Menyelesaikan minimal 15 bab pembelajaran IPAS.', 'indigo', 'IpasDna'),
  ('ipas_kolektor_sains', 'ipas', 58, 'Kolektor Lencana IPAS', 'Mengumpulkan separuh dari seluruh lencana sains IPAS.', 'Mengumpulkan minimal 10 lencana IPAS.', 'purple', 'IpasShield'),
  ('ipas_profesor_alam', 'ipas', 59, 'Profesor IPAS Cilik', 'Menuntaskan seluruh bab kurikulum IPAS SD dengan gemilang!', 'Menyelesaikan seluruh bab IPAS yang dipublikasikan.', 'blue', 'IpasGradCap'),
  ('ipas_bintang_sains', 'ipas', 60, 'Bintang Sains Utama', 'Penghargaan tertinggi bagi teladan literasi sains & IPAS!', 'Menyelesaikan seluruh bab & ujian TKA IPAS dengan rata-rata >= 90.', 'yellow', 'IpasStarMedal')
ON CONFLICT (code) DO NOTHING;
