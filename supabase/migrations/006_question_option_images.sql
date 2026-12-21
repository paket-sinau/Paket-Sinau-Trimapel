-- Support image attachments on individual multiple-choice / MCMA answer options
ALTER TABLE public.question_options
  ADD COLUMN IF NOT EXISTS image_url TEXT;
