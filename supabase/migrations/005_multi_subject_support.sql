-- Multi-subject support for Bahasa Indonesia, Matematika, and IPAS
-- Preserves all existing Bahasa Indonesia chapters and exam packages cleanly.

INSERT INTO public.subjects (id, code, name, description)
VALUES
  (gen_random_uuid(), 'MTK-SD', 'Matematika SD', 'Persiapan Tes Kemampuan Akademik (TKA) Matematika Sekolah Dasar'),
  (gen_random_uuid(), 'IPAS-SD', 'IPAS SD', 'Persiapan Tes Kemampuan Akademik (TKA) Ilmu Pengetahuan Alam dan Sosial (Literasi Sains) Sekolah Dasar')
ON CONFLICT (code) DO NOTHING;

ALTER TABLE public.chapters
  ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'
  CHECK (subject IN ('bahasa_indonesia', 'matematika', 'ipas'));

ALTER TABLE public.exam_packages
  ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'bahasa_indonesia'
  CHECK (subject IN ('bahasa_indonesia', 'matematika', 'ipas'));

CREATE INDEX IF NOT EXISTS idx_chapters_subject ON public.chapters(subject, order_index) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_exam_packages_subject ON public.exam_packages(subject, status) WHERE deleted_at IS NULL;
