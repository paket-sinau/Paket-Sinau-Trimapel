-- Migration 003: Seed 20 Lencana Prestasi Si INDO, Subject Bahasa Indonesia, and Default Settings

INSERT INTO public.subjects (code, name, description)
VALUES ('BINDO-SD', 'Bahasa Indonesia SD', 'Persiapan Tes Kemampuan Akademik (TKA) Bahasa Indonesia Sekolah Dasar')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.badges (code, order_index, name, description, criteria_text, color_theme, icon_name) VALUES
  ('sahabat_kata', 1, 'Sahabat Kata', 'Langkah pertama petualangan literasi Bahasa Indonesia!', 'Mulai mempelajari minimal 1 materi bab.', 'blue', 'BookOpen'),
  ('penjelajah_literasi', 2, 'Penjelajah Literasi', 'Semakin mahir membaca berbagai jenis bacaan.', 'Menyelesaikan minimal 3 bab pembelajaran.', 'cyan', 'Compass'),
  ('kutu_buku', 3, 'Kutu Buku', 'Rajin membaca dan menyelesaikan banyak bab pelajaran.', 'Menyelesaikan minimal 5 bab pembelajaran.', 'indigo', 'Library'),
  ('raja_ide_pokok', 4, 'Raja Ide Pokok', 'Pintar menemukan gagasan utama dalam setiap paragraf.', 'Menguasai bab bertema ide pokok (nilai >= 80).', 'amber', 'Crown'),
  ('detektif_bacaan', 5, 'Detektif Bacaan', 'Jeli menemukan informasi tersurat di dalam teks.', 'Menguasai materi informasi tersurat (nilai >= 80).', 'emerald', 'Search'),
  ('pemburu_makna', 6, 'Pemburu Makna', 'Cermat memahami arti kata sesuai konteks kalimat.', 'Menguasai materi makna kata (nilai >= 80).', 'orange', 'Sparkles'),
  ('ahli_kosakata', 7, 'Ahli Kosakata', 'Menguasai perbendaharaan kata baku dan tidak baku.', 'Menguasai materi kosakata (nilai >= 80).', 'violet', 'Languages'),
  ('penakluk_teks', 8, 'Penakluk Teks', 'Tangguh menyelesaikan latihan pemahaman teks panjang.', 'Menyelesaikan latihan teks dengan nilai >= 75.', 'blue', 'FileText'),
  ('jago_menyimpulkan', 9, 'Jago Menyimpulkan', 'Mampu merangkum isi bacaan menjadi kesimpulan tepat.', 'Menguasai materi menyimpulkan isi teks (nilai >= 80).', 'teal', 'Lightbulb'),
  ('maestro_kalimat', 10, 'Maestro Kalimat', 'Paham menyusun kalimat efektif dan pola S-P-O-K.', 'Menguasai materi struktur kalimat (nilai >= 80).', 'purple', 'PenTool'),
  ('penjaga_ejaan', 11, 'Penjaga Ejaan', 'Teliti menggunakan huruf kapital, tanda baca, dan EYD.', 'Menguasai materi ejaan dan tanda baca (nilai >= 80).', 'rose', 'CheckCircle2'),
  ('pahlawan_paragraf', 12, 'Pahlawan Paragraf', 'Memahami kohesi dan pengembangan paragraf yang padu.', 'Menguasai materi pengembangan paragraf (nilai >= 80).', 'sky', 'AlignLeft'),
  ('pemikir_kritis', 13, 'Pemikir Kritis', 'Unggul dalam menjawab soal penalaran tingkat tinggi.', 'Menyelesaikan latihan/ujian penalaran dengan nilai >= 80.', 'amber', 'Brain'),
  ('bintang_latihan', 14, 'Bintang Latihan', 'Konsisten mengasah kemampuan melalui puluhan soal.', 'Menyelesaikan total 50 soal latihan atau ujian.', 'yellow', 'Star'),
  ('pejuang_literasi', 15, 'Pejuang Literasi', 'Dedikasi luar biasa dalam menyelesaikan ratusan soal.', 'Menyelesaikan total 100 soal latihan atau ujian.', 'orange', 'Flame'),
  ('sang_juara', 16, 'Sang Juara', 'Meraih prestasi puncak dengan ketelitian tinggi.', 'Mendapatkan nilai 90 atau lebih pada latihan atau ujian.', 'emerald', 'Trophy'),
  ('konsisten_belajar', 17, 'Konsisten Belajar', 'Belajar teratur setiap hari untuk hasil maksimal.', 'Aktif belajar selama 7 hari.', 'indigo', 'CalendarCheck'),
  ('kolektor_prestasi', 18, 'Kolektor Prestasi', 'Mengumpulkan separuh dari seluruh lencana kehormatan.', 'Mengumpulkan minimal 10 lencana prestasi.', 'purple', 'Award'),
  ('master_bahasa', 19, 'Master Bahasa', 'Menuntaskan seluruh bab kurikulum Si INDO.', 'Menyelesaikan seluruh bab yang dipublikasikan (min. 1 bab).', 'blue', 'GraduationCap'),
  ('bintang_si_indo', 20, 'Bintang Si INDO', 'Penghargaan tertinggi bagi teladan literasi Si INDO!', 'Menyelesaikan seluruh target bab & ujian TKA dengan rata-rata >= 90.', 'yellow', 'Medal')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.app_settings (key, value) VALUES
  ('platform_name', '"PAKET SINAU"'::jsonb),
  ('tagline', '"Belajar dengan Semangat, Raih Masa Depan yang Hebat!"'::jsonb),
  ('daily_motivations', '["Setiap langkah belajar adalah bekal menuju keberhasilan. Teruslah berusaha, berani mencoba, dan jangan mudah menyerah. Kuasai Bahasa Indonesia, Matematika, dan IPAS dengan penuh semangat. Percayalah, setiap usaha yang kamu lakukan hari ini akan membawamu semakin dekat dengan cita-cita. Kamu pasti bisa menjadi generasi hebat!"]'::jsonb)
ON CONFLICT (key) DO NOTHING;
