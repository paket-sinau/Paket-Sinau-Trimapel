-- Tambahan dukungan gambar pada item kategorisasi dan indeks paket TKA 2026
ALTER TABLE public.question_categories
  ADD COLUMN IF NOT EXISTS image_url TEXT;
