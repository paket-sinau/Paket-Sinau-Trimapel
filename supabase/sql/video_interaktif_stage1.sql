-- ============================================================================
-- PAKET SINAU TRIMAPEL — VIDEO INTERAKTIF TAHAP 1 (BACKEND LENGKAP SUPABASE)
-- ============================================================================
-- Berisi:
--   1. Guard skema (memastikan tabel lama ada & tabel baru tidak bertipe salah)
--   2. 4 tabel baru dengan FK UUID + school_id NOT NULL di tabel progres + RLS deny-by-default
--   3. Helper internal aman (validation options, UUID, anti-spoof school_id, soal bank layak)
--   4. Sub-dispatcher public.ps_api_interactive(...) (SECURITY DEFINER, revoke execute publik)
--   5. Patch aman public.ps_api(...) menambah 1 delegasi sebelum 404 tanpa mengubah rute lama
--
-- Aman dijalankan ulang (idempoten). Tidak mengubah/menghapus tabel lama.
-- Tidak melakukan seeding ulang dan tidak menanam data contoh/palsu.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD SKEMA — Berhenti dengan pesan jelas bila prasyarat tidak cocok
-- ----------------------------------------------------------------------------
do $$
declare
  v_col_type text;
  v_nullable text;
begin
  -- Pastikan tabel inti yang dirujuk memang tersedia
  if to_regclass('public.chapters') is null
     or to_regclass('public.profiles') is null
     or to_regclass('public.schools') is null
     or to_regclass('public.classes') is null
     or to_regclass('public.user_roles') is null
     or to_regclass('public.school_memberships') is null
     or to_regclass('public.questions') is null
     or to_regclass('public.question_options') is null then
    raise exception 'GUARD_FAILED: Tabel inti Paket Sinau belum lengkap di schema public.';
  end if;

  if to_regprocedure('public.ps_api(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api(text,text,jsonb,jsonb) belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_require(text[])') is null then
    raise exception 'GUARD_FAILED: Helper public.ps_require(text[]) belum ditemukan.';
  end if;

  -- Jika tabel video_checkpoints sudah terlanjur dibuat dengan tipe lama (mis. chapter_id text), hentikan!
  if to_regclass('public.video_checkpoints') is not null then
    select data_type into v_col_type
    from information_schema.columns
    where table_schema = 'public' and table_name = 'video_checkpoints' and column_name = 'chapter_id';
    if v_col_type is distinct from 'uuid' then
      raise exception 'GUARD_FAILED: public.video_checkpoints.chapter_id bertipe %, seharusnya uuid. Perbaiki/hapus tabel kosong lama sebelum menjalankan SQL ini.', coalesce(v_col_type, 'TIDAK_ADA');
    end if;

    select data_type into v_col_type
    from information_schema.columns
    where table_schema = 'public' and table_name = 'video_checkpoints' and column_name = 'school_id';
    if v_col_type is distinct from 'uuid' then
      raise exception 'GUARD_FAILED: public.video_checkpoints.school_id bertipe %, seharusnya uuid.', coalesce(v_col_type, 'TIDAK_ADA');
    end if;
  end if;

  -- Guard student_checkpoint_progress: chapter_id/student_id/school_id wajib uuid & school_id NOT NULL
  if to_regclass('public.student_checkpoint_progress') is not null then
    select data_type, is_nullable into v_col_type, v_nullable
    from information_schema.columns
    where table_schema = 'public' and table_name = 'student_checkpoint_progress' and column_name = 'school_id';
    if v_col_type is distinct from 'uuid' or v_nullable is distinct from 'NO' then
      raise exception 'GUARD_FAILED: public.student_checkpoint_progress.school_id harus uuid NOT NULL (ditemukan: % / nullable=%).', coalesce(v_col_type, 'TIDAK_ADA'), coalesce(v_nullable, '?');
    end if;

    select data_type into v_col_type
    from information_schema.columns
    where table_schema = 'public' and table_name = 'student_checkpoint_progress' and column_name = 'chapter_id';
    if v_col_type is distinct from 'uuid' then
      raise exception 'GUARD_FAILED: public.student_checkpoint_progress.chapter_id harus uuid (ditemukan: %).', coalesce(v_col_type, 'TIDAK_ADA');
    end if;
  end if;

  -- Guard student_video_progress
  if to_regclass('public.student_video_progress') is not null then
    select data_type, is_nullable into v_col_type, v_nullable
    from information_schema.columns
    where table_schema = 'public' and table_name = 'student_video_progress' and column_name = 'school_id';
    if v_col_type is distinct from 'uuid' or v_nullable is distinct from 'NO' then
      raise exception 'GUARD_FAILED: public.student_video_progress.school_id harus uuid NOT NULL (ditemukan: % / nullable=%).', coalesce(v_col_type, 'TIDAK_ADA'), coalesce(v_nullable, '?');
    end if;
  end if;

  -- Guard student_quick_challenges
  if to_regclass('public.student_quick_challenges') is not null then
    select data_type, is_nullable into v_col_type, v_nullable
    from information_schema.columns
    where table_schema = 'public' and table_name = 'student_quick_challenges' and column_name = 'school_id';
    if v_col_type is distinct from 'uuid' or v_nullable is distinct from 'NO' then
      raise exception 'GUARD_FAILED: public.student_quick_challenges.school_id harus uuid NOT NULL (ditemukan: % / nullable=%).', coalesce(v_col_type, 'TIDAK_ADA'), coalesce(v_nullable, '?');
    end if;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. TABEL BARU + FOREIGN KEY UUID + INDEKS + RLS DENY-BY-DEFAULT
-- ----------------------------------------------------------------------------

-- 1a. Checkpoint di dalam video YouTube bab
--     school_id NULL  = global pusat (hanya dikelola Admin Master)
--     school_id UUID  = khusus sekolah (dikelola Guru sekolah itu atau Admin Master)
create table if not exists public.video_checkpoints (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  school_id uuid null references public.schools(id) on delete cascade,
  timestamp_seconds integer not null check (timestamp_seconds >= 0),
  prompt text not null check (length(trim(prompt)) > 0),
  options jsonb not null check (
    jsonb_typeof(options) = 'array'
    and jsonb_array_length(options) between 2 and 5
  ),
  correct_option_key text not null check (length(trim(correct_option_key)) > 0),
  explanation text not null check (length(trim(explanation)) > 0),
  is_active boolean not null default true,
  created_by uuid null references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Unik per bab + cakupan sekolah + detik untuk checkpoint aktif
create unique index if not exists idx_video_checkpoints_unique_active_ts
  on public.video_checkpoints (
    chapter_id,
    coalesce(school_id, '00000000-0000-0000-0000-000000000000'::uuid),
    timestamp_seconds
  )
  where is_active = true;

create index if not exists idx_video_checkpoints_chapter_school
  on public.video_checkpoints (chapter_id, school_id, is_active, timestamp_seconds);

-- 1b. Progres jawaban checkpoint per siswa (school_id NOT NULL, selalu dari server)
create table if not exists public.student_checkpoint_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  checkpoint_id uuid not null references public.video_checkpoints(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  status text not null check (status in ('unanswered', 'correct', 'wrong', 'skipped')),
  attempts_count integer not null default 0 check (attempts_count >= 0),
  wrong_attempts_count integer not null default 0 check (wrong_attempts_count >= 0),
  last_selected_option_key text null,
  updated_at timestamptz not null default now(),
  unique (student_id, checkpoint_id)
);

create index if not exists idx_student_cp_progress_student_chapter
  on public.student_checkpoint_progress (student_id, chapter_id);

create index if not exists idx_student_cp_progress_school_chapter
  on public.student_checkpoint_progress (school_id, chapter_id);

-- 1c. Posisi terakhir tonton & preferensi siswa per bab (school_id NOT NULL)
create table if not exists public.student_video_progress (
  student_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  duration_seconds integer null check (duration_seconds is null or duration_seconds >= 0),
  completed boolean not null default false,
  focus_mode boolean null,
  sound_enabled boolean null,
  reduce_motion boolean null,
  updated_at timestamptz not null default now(),
  primary key (student_id, chapter_id)
);

create index if not exists idx_student_video_progress_school_chapter
  on public.student_video_progress (school_id, chapter_id);

-- 1d. Sesi Tantangan 60 Detik (3 soal pg latihan acak dari bab, dinilai server)
create table if not exists public.student_quick_challenges (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  question_ids jsonb not null check (
    jsonb_typeof(question_ids) = 'array'
    and jsonb_array_length(question_ids) between 1 and 10
  ),
  answers jsonb null,
  correct_count integer null check (correct_count is null or correct_count >= 0),
  total_questions integer not null default 3 check (total_questions >= 1),
  unanswered_count integer null check (unanswered_count is null or unanswered_count >= 0),
  elapsed_seconds integer null check (elapsed_seconds is null or elapsed_seconds >= 0),
  timed_out boolean not null default false,
  status text not null default 'started' check (status in ('started', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz null
);

create index if not exists idx_student_quick_challenges_student_chapter
  on public.student_quick_challenges (student_id, chapter_id, status, completed_at desc);

create index if not exists idx_student_quick_challenges_school_chapter
  on public.student_quick_challenges (school_id, chapter_id, status);

-- Aktifkan RLS ketat deny-by-default tanpa policy langsung untuk anon/authenticated
alter table public.video_checkpoints enable row level security;
alter table public.student_checkpoint_progress enable row level security;
alter table public.student_video_progress enable row level security;
alter table public.student_quick_challenges enable row level security;

revoke all on table public.video_checkpoints from public, anon, authenticated;
revoke all on table public.student_checkpoint_progress from public, anon, authenticated;
revoke all on table public.student_video_progress from public, anon, authenticated;
revoke all on table public.student_quick_challenges from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. HELPER INTERNAL (TIDAK BOLEH DIEKSEKUSI LANGSUNG OLEH KLIEN)
-- ----------------------------------------------------------------------------

-- 2a. Raise error sesuai kontrak PS<status>|<pesan> atau PS<status>|<CODE>|<pesan>
create or replace function public.ps_iv_raise(
  p_status integer,
  p_message text,
  p_code text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_code is not null and length(trim(p_code)) > 0 then
    raise exception 'PS%|%|%', p_status, upper(trim(p_code)), p_message;
  end if;

  if to_regprocedure('public.ps_err(integer,text)') is not null then
    begin
      perform public.ps_err(p_status, p_message);
    exception
      when raise_exception then
        raise;
    end;
  end if;

  raise exception 'PS%|%', p_status, p_message;
end;
$$;

-- 2b. Parser UUID aman
create or replace function public.ps_iv_parse_uuid(
  p_raw text,
  p_label text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_clean text := trim(coalesce(p_raw, ''));
begin
  if v_clean !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    perform public.ps_iv_raise(400, format('ID %s tidak valid.', p_label), 'INVALID_UUID');
  end if;
  return v_clean::uuid;
end;
$$;

-- 2c. Ambil school_id pengguna aktif dari server (tidak pernah dari klien)
create or replace function public.ps_iv_caller_school_id(p_user_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select sm.school_id
  from public.school_memberships sm
  where sm.user_id = p_user_id
  order by sm.school_id
  limit 1;
$$;

-- 2d. Tolak 403 bila guru/siswa mengirim schoolId/school_id berbeda di query atau body
create or replace function public.ps_iv_reject_school_spoof(
  p_caller_school_id uuid,
  p_query jsonb,
  p_body jsonb
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cand text;
begin
  for v_cand in
    select unnest(array[
      nullif(trim(coalesce(p_query->>'schoolId', '')), ''),
      nullif(trim(coalesce(p_query->>'school_id', '')), ''),
      nullif(trim(coalesce(p_body->>'schoolId', '')), ''),
      nullif(trim(coalesce(p_body->>'school_id', '')), '')
    ])
  loop
    if v_cand is not null then
      if p_caller_school_id is null or lower(v_cand) <> lower(p_caller_school_id::text) then
        perform public.ps_iv_raise(403, 'Akses lintas sekolah ditolak.', 'CROSS_SCHOOL_FORBIDDEN');
      end if;
    end if;
  end loop;
end;
$$;

-- 2e. Validasi ketat bentuk options JSONB: [{ key: string, label: string }]
--     - Array 2..5 objek
--     - key tidak kosong (maks 10 char), unik (case-insensitive, dinormalisasi UPPER)
--     - label tidak kosong
--     - correct_option_key wajib cocok tepat satu key
create or replace function public.ps_iv_validate_options(
  p_options jsonb,
  p_correct_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_elem jsonb;
  v_key text;
  v_label text;
  v_seen text[] := array[]::text[];
  v_clean jsonb := '[]'::jsonb;
  v_norm_correct text := upper(trim(coalesce(p_correct_key, '')));
  v_match_count integer := 0;
begin
  if p_options is null or jsonb_typeof(p_options) <> 'array' then
    perform public.ps_iv_raise(400, 'Pilihan jawaban harus berupa daftar (array) opsi.');
  end if;

  if jsonb_array_length(p_options) < 2 or jsonb_array_length(p_options) > 5 then
    perform public.ps_iv_raise(400, 'Jumlah pilihan jawaban harus antara 2 sampai 5 opsi.');
  end if;

  for v_elem in select jsonb_array_elements(p_options)
  loop
    if jsonb_typeof(v_elem) <> 'object' then
      perform public.ps_iv_raise(400, 'Setiap pilihan jawaban harus berupa objek { key, label }.');
    end if;

    v_key := upper(trim(coalesce(v_elem->>'key', '')));
    v_label := trim(coalesce(v_elem->>'label', ''));

    if v_key = '' or length(v_key) > 10 then
      perform public.ps_iv_raise(400, 'Kode setiap pilihan jawaban (key) wajib diisi (maks. 10 karakter).');
    end if;

    if v_label = '' then
      perform public.ps_iv_raise(400, format('Teks pilihan jawaban untuk opsi %s tidak boleh kosong.', v_key));
    end if;

    if v_key = any(v_seen) then
      perform public.ps_iv_raise(400, format('Kode pilihan jawaban %s tidak boleh ganda.', v_key));
    end if;

    v_seen := array_append(v_seen, v_key);
    if v_key = v_norm_correct then
      v_match_count := v_match_count + 1;
    end if;

    v_clean := v_clean || jsonb_build_array(jsonb_build_object('key', v_key, 'label', v_label));
  end loop;

  if v_norm_correct = '' or v_match_count <> 1 then
    perform public.ps_iv_raise(400, 'Pilih tepat satu kunci jawaban yang cocok dengan kode opsi yang tersedia.');
  end if;

  return v_clean;
end;
$$;

-- 2f. Cek bab ada, tidak terhapus, dan opsional wajib terbit
create or replace function public.ps_iv_load_chapter(
  p_chapter_id uuid,
  p_require_published boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row jsonb;
begin
  select to_jsonb(ch) into v_row
  from public.chapters ch
  where ch.id = p_chapter_id
    and coalesce((to_jsonb(ch)->>'is_deleted')::boolean, false) = false
    and (to_jsonb(ch)->>'deleted_at') is null
  limit 1;

  if v_row is null then
    perform public.ps_iv_raise(404, 'Bab pembelajaran tidak ditemukan.');
  end if;

  if p_require_published and coalesce((v_row->>'is_published')::boolean, false) = false then
    perform public.ps_iv_raise(404, 'Bab pembelajaran belum dipublikasikan.');
  end if;

  return v_row;
end;
$$;

-- 2g. Daftar ID soal latihan bank bab yang layak untuk Tantangan 60 Detik.
--     Sumber tunggal untuk activeBankQuestionCount, canStartQuickChallenge, dan start!
--     Syarat: chapter_id sama, is_active = true, tidak terhapus,
--             is_practice_question = true, question_type = 'pg',
--             minimal 2 opsi, dan TEPAT 1 opsi benar.
create or replace function public.ps_iv_eligible_question_ids(p_chapter_id uuid)
returns table(question_id uuid)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select q.id
  from public.questions q
  join public.question_options qo on qo.question_id = q.id
  where q.chapter_id = p_chapter_id
    and coalesce(q.is_active, false) = true
    and coalesce(q.is_practice_question, false) = true
    and lower(coalesce(q.question_type, '')) = 'pg'
    and coalesce((to_jsonb(q)->>'is_deleted')::boolean, false) = false
    and (to_jsonb(q)->>'deleted_at') is null
  group by q.id
  having count(*) >= 2
     and count(*) filter (where coalesce(qo.is_correct, false) = true) = 1;
$$;

-- 2h. Format soal untuk Tantangan 60 Detik (tanpa kunci/pembahasan saat start)
create or replace function public.ps_iv_question_dto(
  p_question_id uuid,
  p_include_answer boolean
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_include_answer then
      jsonb_build_object(
        'questionId', q.id,
        'prompt', coalesce(q.prompt_text, ''),
        'imageUrl', q.image_url,
        'options', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'key', upper(trim(qo.option_key)),
              'label', coalesce(qo.option_text, '')
            )
            order by coalesce(qo.order_index, 0), upper(trim(qo.option_key))
          )
          from public.question_options qo
          where qo.question_id = q.id
        ), '[]'::jsonb),
        'correctOptionKey', (
          select upper(trim(qo.option_key))
          from public.question_options qo
          where qo.question_id = q.id and coalesce(qo.is_correct, false) = true
          order by coalesce(qo.order_index, 0), upper(trim(qo.option_key))
          limit 1
        ),
        'explanation', coalesce(q.explanation, 'Pelajari kembali materi pada bab ini untuk memperkuat pemahamanmu.')
      )
    else
      jsonb_build_object(
        'id', q.id,
        'prompt', coalesce(q.prompt_text, ''),
        'imageUrl', q.image_url,
        'options', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'key', upper(trim(qo.option_key)),
              'label', coalesce(qo.option_text, '')
            )
            order by coalesce(qo.order_index, 0), upper(trim(qo.option_key))
          )
          from public.question_options qo
          where qo.question_id = q.id
        ), '[]'::jsonb)
      )
  end
  from public.questions q
  where q.id = p_question_id;
$$;

-- 2i. Formatter DTO checkpoint terkelola (Admin & Guru)
create or replace function public.ps_iv_managed_cp_json(p_cp public.video_checkpoints)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', p_cp.id,
    'chapterId', p_cp.chapter_id,
    'schoolId', p_cp.school_id,
    'timestampSeconds', p_cp.timestamp_seconds,
    'prompt', p_cp.prompt,
    'options', p_cp.options,
    'correctOptionKey', p_cp.correct_option_key,
    'explanation', p_cp.explanation,
    'isActive', p_cp.is_active,
    'createdAt', p_cp.created_at,
    'updatedAt', p_cp.updated_at
  );
$$;

-- 2j. Ringkasan belajar video interaktif tanpa peringkat (Admin & Guru)
create or replace function public.ps_iv_build_summary(
  p_chapter_id uuid,
  p_school_id uuid,
  p_class_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total_active_cp integer := 0;
  v_most_missed jsonb := null;
  v_students jsonb := '[]'::jsonb;
  v_total_students integer := 0;
  v_completed_video integer := 0;
begin
  -- Hitung checkpoint aktif yang berlaku (Guru: global + sekolah dengan aturan sekolah mengalahkan global)
  if p_school_id is not null then
    select count(*) into v_total_active_cp
    from (
      select distinct on (vc.timestamp_seconds) vc.id
      from public.video_checkpoints vc
      where vc.chapter_id = p_chapter_id
        and vc.is_active = true
        and (vc.school_id is null or vc.school_id = p_school_id)
      order by vc.timestamp_seconds asc,
               case when vc.school_id is not null then 0 else 1 end asc,
               vc.updated_at desc
    ) dedup;
  else
    -- Admin Master: acuan checkpoint global pusat pada bab ini
    select count(*) into v_total_active_cp
    from public.video_checkpoints vc
    where vc.chapter_id = p_chapter_id
      and vc.is_active = true
      and vc.school_id is null;
  end if;

  -- Checkpoint paling sering salah (Guru: hanya dari progres siswa sekolahnya)
  select jsonb_build_object(
    'checkpointId', vc.id,
    'timestampSeconds', vc.timestamp_seconds,
    'prompt', vc.prompt,
    'wrongAttemptsCount', sum(scp.wrong_attempts_count)::integer
  )
  into v_most_missed
  from public.student_checkpoint_progress scp
  join public.video_checkpoints vc on vc.id = scp.checkpoint_id
  where scp.chapter_id = p_chapter_id
    and scp.wrong_attempts_count > 0
    and (p_school_id is null or scp.school_id = p_school_id)
  group by vc.id, vc.timestamp_seconds, vc.prompt
  order by sum(scp.wrong_attempts_count) desc, vc.timestamp_seconds asc
  limit 1;

  -- Daftar siswa terurut nama (tanpa peringkat / leaderboard)
  with scoped_students as (
    select distinct
      p.id as student_id,
      coalesce(p.full_name, p.username, 'Peserta Didik') as student_name,
      cls.name as class_name,
      coalesce(
        nullif(to_jsonb(p)->>'class_id', ''),
        nullif(to_jsonb(sm)->>'class_id', '')
      )::uuid as resolved_class_id
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.id and ur.role = 'peserta_didik'
    join public.school_memberships sm on sm.user_id = p.id
    left join public.classes cls on cls.id = coalesce(
      nullif(to_jsonb(p)->>'class_id', ''),
      nullif(to_jsonb(sm)->>'class_id', '')
    )::uuid
    where (p_school_id is null or sm.school_id = p_school_id)
      and (
        p_class_id is null
        or coalesce(
          nullif(to_jsonb(p)->>'class_id', ''),
          nullif(to_jsonb(sm)->>'class_id', '')
        )::uuid = p_class_id
      )
  ),
  student_stats as (
    select
      ss.student_id,
      ss.student_name,
      ss.class_name,
      coalesce(svp.completed, false) as video_completed,
      coalesce(svp.last_position_seconds, 0) as last_position_seconds,
      coalesce((
        select count(*)::integer
        from public.student_checkpoint_progress scp
        join public.video_checkpoints vc on vc.id = scp.checkpoint_id and vc.is_active = true
        where scp.student_id = ss.student_id
          and scp.chapter_id = p_chapter_id
          and scp.status = 'correct'
          and (p_school_id is null or scp.school_id = p_school_id)
      ), 0) as checkpoints_mastered,
      qc.correct_count as latest_challenge_correct,
      qc.total_questions as latest_challenge_total,
      qc.completed_at as latest_challenge_at
    from scoped_students ss
    left join public.student_video_progress svp
      on svp.student_id = ss.student_id
     and svp.chapter_id = p_chapter_id
     and (p_school_id is null or svp.school_id = p_school_id)
    left join lateral (
      select sqc.correct_count, sqc.total_questions, sqc.completed_at
      from public.student_quick_challenges sqc
      where sqc.student_id = ss.student_id
        and sqc.chapter_id = p_chapter_id
        and sqc.status = 'completed'
        and (p_school_id is null or sqc.school_id = p_school_id)
      order by sqc.completed_at desc nulls last
      limit 1
    ) qc on true
  )
  select
    count(*)::integer,
    count(*) filter (where video_completed)::integer,
    coalesce(jsonb_agg(
      jsonb_build_object(
        'studentId', student_id,
        'studentName', student_name,
        'className', class_name,
        'videoCompleted', video_completed,
        'lastPositionSeconds', last_position_seconds,
        'checkpointsMastered', checkpoints_mastered,
        'checkpointsTotal', v_total_active_cp,
        'latestChallengeCorrect', latest_challenge_correct,
        'latestChallengeTotal', latest_challenge_total,
        'latestChallengeAt', latest_challenge_at
      )
      order by lower(student_name) asc, student_id asc
    ), '[]'::jsonb)
  into v_total_students, v_completed_video, v_students
  from student_stats;

  return jsonb_build_object(
    'available', true,
    'chapterId', p_chapter_id,
    'totalStudents', v_total_students,
    'studentsCompletedVideo', v_completed_video,
    'totalActiveCheckpoints', v_total_active_cp,
    'mostMissedCheckpoint', v_most_missed,
    'students', v_students
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. SUB-DISPATCHER UTAMA: public.ps_api_interactive(...)
-- ----------------------------------------------------------------------------
create or replace function public.ps_api_interactive(
  p_method text,
  p_path text,
  p_query jsonb default '{}'::jsonb,
  p_body jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_method text := upper(trim(coalesce(p_method, '')));
  v_path text := regexp_replace(trim(coalesce(p_path, '')), '/+$', '');
  v_query jsonb := coalesce(p_query, '{}'::jsonb);
  v_body jsonb := coalesce(p_body, '{}'::jsonb);
  v_match text[];

  v_uid uuid;
  v_school_id uuid;
  v_chapter_id uuid;
  v_chapter jsonb;
  v_cp_id uuid;
  v_cp public.video_checkpoints;
  v_session_id uuid;
  v_session public.student_quick_challenges;
  v_class_id uuid;
  v_class_school_id uuid;

  v_checkpoints_json jsonb;
  v_progress_map jsonb;
  v_video_progress_json jsonb;
  v_bank_count integer;

  v_selected_key text;
  v_is_correct boolean;
  v_attempts integer;
  v_opt_exists boolean;

  v_last_pos integer;
  v_dur integer;
  v_req_completed boolean;
  v_final_completed boolean;
  v_existing_completed boolean;
  v_focus_mode boolean;
  v_sound_enabled boolean;
  v_reduce_motion boolean;

  v_qids jsonb;
  v_questions_json jsonb;
  v_answers_input jsonb;
  v_real_elapsed integer;
  v_timed_out boolean;
  v_grace_seconds constant integer := 5; -- toleransi jaringan 5 detik (total batas 65 detik)
  v_limit_seconds constant integer := 60;
  v_qid_text text;
  v_qid uuid;
  v_q_review jsonb;
  v_correct_key text;
  v_picked_key text;
  v_q_is_correct boolean;
  v_q_is_unanswered boolean;
  v_correct_count integer := 0;
  v_unanswered_count integer := 0;
  v_total_q integer := 0;
  v_review_arr jsonb := '[]'::jsonb;
  v_stars integer;
  v_stored_answers jsonb := '[]'::jsonb;

  v_ts integer;
  v_prompt text;
  v_explanation text;
  v_is_active boolean;
  v_clean_options jsonb;
  v_correct_opt text;
  v_saved_cp public.video_checkpoints;
begin
  if v_path = '' then
    v_path := '/';
  end if;

  -- ==========================================================================
  -- A. RUTE SISWA (peserta_didik)
  -- ==========================================================================

  -- A1. GET /student/chapters/:id/interactive
  v_match := regexp_match(v_path, '^/student/chapters/([^/]+)/interactive$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, true);

    -- Ambil checkpoint aktif (global + sekolah).
    -- Aturan tabrakan detik: checkpoint KHUSUS SEKOLAH mengalahkan GLOBAL di detik yang sama.
    -- TIDAK PERNAH memuat correctOptionKey atau explanation.
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', d.id,
        'chapterId', d.chapter_id,
        'schoolId', d.school_id,
        'timestampSeconds', d.timestamp_seconds,
        'prompt', d.prompt,
        'options', d.options,
        'isActive', d.is_active
      )
      order by d.timestamp_seconds asc
    ), '[]'::jsonb)
    into v_checkpoints_json
    from (
      select distinct on (vc.timestamp_seconds) vc.*
      from public.video_checkpoints vc
      where vc.chapter_id = v_chapter_id
        and vc.is_active = true
        and (vc.school_id is null or vc.school_id = v_school_id)
      order by vc.timestamp_seconds asc,
               case when vc.school_id is not null then 0 else 1 end asc,
               vc.updated_at desc
    ) d;

    -- Progres siswa sendiri.
    -- KEAMANAN: correctOptionKey & explanation HANYA dikembalikan jika status = 'correct'.
    select coalesce(jsonb_object_agg(
      scp.checkpoint_id::text,
      jsonb_build_object(
        'checkpointId', scp.checkpoint_id,
        'status', scp.status,
        'attemptsCount', scp.attempts_count,
        'lastSelectedOptionKey', scp.last_selected_option_key,
        'correctOptionKey', case when scp.status = 'correct' then vc.correct_option_key else null end,
        'explanation', case when scp.status = 'correct' then vc.explanation else null end,
        'updatedAt', scp.updated_at
      )
    ), '{}'::jsonb)
    into v_progress_map
    from public.student_checkpoint_progress scp
    join public.video_checkpoints vc on vc.id = scp.checkpoint_id
    where scp.student_id = v_uid
      and scp.chapter_id = v_chapter_id;

    -- Progres menonton video siswa
    select jsonb_build_object(
      'chapterId', svp.chapter_id,
      'lastPositionSeconds', svp.last_position_seconds,
      'durationSeconds', svp.duration_seconds,
      'completed', svp.completed,
      'focusMode', svp.focus_mode,
      'soundEnabled', svp.sound_enabled,
      'reduceMotion', svp.reduce_motion,
      'updatedAt', svp.updated_at
    )
    into v_video_progress_json
    from public.student_video_progress svp
    where svp.student_id = v_uid
      and svp.chapter_id = v_chapter_id;

    -- Hitung soal bank latihan yang layak memakai helper tunggal
    select count(*)::integer into v_bank_count
    from public.ps_iv_eligible_question_ids(v_chapter_id);

    return jsonb_build_object(
      'available', true,
      'chapterId', v_chapter_id,
      'checkpoints', v_checkpoints_json,
      'progressByCheckpointId', v_progress_map,
      'videoProgress', v_video_progress_json,
      'activeBankQuestionCount', v_bank_count,
      'canStartQuickChallenge', (v_bank_count >= 3)
    );
  end if;

  -- A2. POST /student/video-checkpoints/:id/submit
  v_match := regexp_match(v_path, '^/student/video-checkpoints/([^/]+)/submit$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');
    select * into v_cp
    from public.video_checkpoints
    where id = v_cp_id
      and is_active = true
      and (school_id is null or school_id = v_school_id)
    limit 1;

    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan atau sudah tidak aktif.');
    end if;

    perform public.ps_iv_load_chapter(v_cp.chapter_id, true);

    v_selected_key := upper(trim(coalesce(v_body->>'selectedOptionKey', '')));
    if v_selected_key = '' then
      perform public.ps_iv_raise(400, 'Pilih salah satu opsi jawaban terlebih dahulu.');
    end if;

    -- Tolak 400 bila key opsi tidak ada di checkpoint (jangan dihitung salah)
    select exists (
      select 1
      from jsonb_array_elements(v_cp.options) opt
      where upper(trim(coalesce(opt->>'key', ''))) = v_selected_key
    ) into v_opt_exists;

    if not v_opt_exists then
      perform public.ps_iv_raise(400, 'Pilihan jawaban tidak ditemukan pada checkpoint ini.', 'INVALID_OPTION');
    end if;

    v_is_correct := (v_selected_key = upper(trim(v_cp.correct_option_key)));

    insert into public.student_checkpoint_progress (
      student_id, school_id, checkpoint_id, chapter_id,
      status, attempts_count, wrong_attempts_count, last_selected_option_key, updated_at
    )
    values (
      v_uid, v_school_id, v_cp.id, v_cp.chapter_id,
      case when v_is_correct then 'correct' else 'wrong' end,
      1,
      case when v_is_correct then 0 else 1 end,
      v_selected_key,
      now()
    )
    on conflict (student_id, checkpoint_id) do update
      set school_id = excluded.school_id,
          status = case when v_is_correct then 'correct' else 'wrong' end,
          attempts_count = student_checkpoint_progress.attempts_count + 1,
          wrong_attempts_count = student_checkpoint_progress.wrong_attempts_count + (case when v_is_correct then 0 else 1 end),
          last_selected_option_key = excluded.last_selected_option_key,
          updated_at = now()
    returning attempts_count into v_attempts;

    return jsonb_build_object(
      'checkpointId', v_cp.id,
      'isCorrect', v_is_correct,
      'correctOptionKey', upper(trim(v_cp.correct_option_key)),
      'explanation', v_cp.explanation,
      'status', case when v_is_correct then 'correct' else 'wrong' end,
      'attemptsCount', v_attempts,
      'newlyUnlockedBadges', '[]'::jsonb
    );
  end if;

  -- A3. POST /student/video-checkpoints/:id/skip
  v_match := regexp_match(v_path, '^/student/video-checkpoints/([^/]+)/skip$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');
    select * into v_cp
    from public.video_checkpoints
    where id = v_cp_id
      and is_active = true
      and (school_id is null or school_id = v_school_id)
    limit 1;

    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan atau sudah tidak aktif.');
    end if;

    perform public.ps_iv_load_chapter(v_cp.chapter_id, true);

    insert into public.student_checkpoint_progress (
      student_id, school_id, checkpoint_id, chapter_id,
      status, attempts_count, wrong_attempts_count, updated_at
    )
    values (
      v_uid, v_school_id, v_cp.id, v_cp.chapter_id,
      'skipped', 0, 0, now()
    )
    on conflict (student_id, checkpoint_id) do update
      set school_id = excluded.school_id,
          status = case
            when student_checkpoint_progress.status in ('correct', 'wrong')
              then student_checkpoint_progress.status
            else 'skipped'
          end,
          updated_at = now();

    return jsonb_build_object('success', true, 'checkpointId', v_cp.id);
  end if;

  -- A4. POST /student/chapters/:id/video-progress
  v_match := regexp_match(v_path, '^/student/chapters/([^/]+)/video-progress$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, true);

    -- Validasi angka posisi & durasi tidak negatif & batas wajar (24 jam = 86400 detik)
    declare
      v_raw_pos numeric;
      v_raw_dur numeric;
    begin
      begin
        v_raw_pos := coalesce((v_body->>'lastPositionSeconds')::numeric, 0);
      exception when others then
        perform public.ps_iv_raise(400, 'Posisi waktu video tidak valid.');
      end;
      if v_raw_pos < 0 or v_raw_pos > 86400 then
        perform public.ps_iv_raise(400, 'Posisi waktu video harus antara 0 sampai 86400 detik.');
      end if;
      v_last_pos := floor(v_raw_pos)::integer;

      if v_body ? 'durationSeconds' and jsonb_typeof(v_body->'durationSeconds') <> 'null' then
        begin
          v_raw_dur := (v_body->>'durationSeconds')::numeric;
        exception when others then
          perform public.ps_iv_raise(400, 'Durasi video tidak valid.');
        end;
        if v_raw_dur < 0 or v_raw_dur > 86400 then
          perform public.ps_iv_raise(400, 'Durasi video harus antara 0 sampai 86400 detik.');
        end if;
        v_dur := floor(v_raw_dur)::integer;
      else
        v_dur := null;
      end if;
    end;

    v_req_completed := case
      when jsonb_typeof(v_body->'completed') = 'boolean' then (v_body->>'completed')::boolean
      else false
    end;
    v_focus_mode := case
      when jsonb_typeof(v_body->'focusMode') = 'boolean' then (v_body->>'focusMode')::boolean
      else null
    end;
    v_sound_enabled := case
      when jsonb_typeof(v_body->'soundEnabled') = 'boolean' then (v_body->>'soundEnabled')::boolean
      else null
    end;
    v_reduce_motion := case
      when jsonb_typeof(v_body->'reduceMotion') = 'boolean' then (v_body->>'reduceMotion')::boolean
      else null
    end;

    select completed into v_existing_completed
    from public.student_video_progress
    where student_id = v_uid and chapter_id = v_chapter_id;

    -- Jangan percaya completed=true mentah dari klien di detik 0; cek ambang tonton >= 85%
    v_final_completed := coalesce(v_existing_completed, false)
      or (
        v_dur is not null and v_dur >= 10 and (
          v_last_pos >= floor(v_dur * 0.90)::integer
          or (v_req_completed and v_last_pos >= floor(v_dur * 0.85)::integer)
        )
      );

    insert into public.student_video_progress (
      student_id, school_id, chapter_id,
      last_position_seconds, duration_seconds, completed,
      focus_mode, sound_enabled, reduce_motion, updated_at
    )
    values (
      v_uid, v_school_id, v_chapter_id,
      v_last_pos, v_dur, v_final_completed,
      v_focus_mode, v_sound_enabled, v_reduce_motion, now()
    )
    on conflict (student_id, chapter_id) do update
      set school_id = excluded.school_id,
          last_position_seconds = excluded.last_position_seconds,
          duration_seconds = coalesce(excluded.duration_seconds, student_video_progress.duration_seconds),
          completed = (student_video_progress.completed or excluded.completed),
          focus_mode = coalesce(excluded.focus_mode, student_video_progress.focus_mode),
          sound_enabled = coalesce(excluded.sound_enabled, student_video_progress.sound_enabled),
          reduce_motion = coalesce(excluded.reduce_motion, student_video_progress.reduce_motion),
          updated_at = now();

    return jsonb_build_object(
      'success', true,
      'chapterId', v_chapter_id,
      'completed', v_final_completed,
      'lastPositionSeconds', v_last_pos
    );
  end if;

  -- A5. POST /student/chapters/:id/quick-challenge/start
  v_match := regexp_match(v_path, '^/student/chapters/([^/]+)/quick-challenge/start$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, true);

    select jsonb_agg(picked.question_id)
    into v_qids
    from (
      select eq.question_id
      from public.ps_iv_eligible_question_ids(v_chapter_id) eq
      order by random()
      limit 3
    ) picked;

    if v_qids is null or jsonb_array_length(v_qids) < 3 then
      perform public.ps_iv_raise(400, 'Belum cukup soal latihan aktif untuk memulai Tantangan 60 Detik di bab ini.');
    end if;

    insert into public.student_quick_challenges (
      student_id, school_id, chapter_id,
      question_ids, total_questions, status, created_at
    )
    values (
      v_uid, v_school_id, v_chapter_id,
      v_qids, jsonb_array_length(v_qids), 'started', now()
    )
    returning * into v_session;

    select coalesce(jsonb_agg(public.ps_iv_question_dto(qid::uuid, false) order by ord), '[]'::jsonb)
    into v_questions_json
    from jsonb_array_elements_text(v_session.question_ids) with ordinality as t(qid, ord);

    return jsonb_build_object(
      'sessionId', v_session.id,
      'chapterId', v_session.chapter_id,
      'durationSeconds', v_limit_seconds,
      'questions', v_questions_json
    );
  end if;

  -- A6. POST /student/quick-challenges/:sessionId/submit
  v_match := regexp_match(v_path, '^/student/quick-challenges/([^/]+)/submit$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_session_id := public.ps_iv_parse_uuid(v_match[1], 'sesi tantangan');

    -- Penguncian baris FOR UPDATE mencegah dua submit bersamaan menilai ganda
    select * into v_session
    from public.student_quick_challenges
    where id = v_session_id
    for update;

    if not found then
      perform public.ps_iv_raise(404, 'Sesi Tantangan 60 Detik tidak ditemukan.');
    end if;

    if v_session.student_id <> v_uid then
      perform public.ps_iv_raise(403, 'Akses ditolak untuk sesi tantangan siswa lain.');
    end if;

    if v_session.status <> 'started' then
      perform public.ps_iv_raise(409, 'Tantangan ini sudah pernah dikumpulkan. Mulai sesi baru jika ingin mencoba lagi.', 'ALREADY_SUBMITTED');
    end if;

    -- Waktu ditegakkan server (abaikan elapsedSeconds dan timedOut dari klien!)
    v_real_elapsed := greatest(0, floor(extract(epoch from (now() - v_session.created_at)))::integer);
    v_timed_out := (v_real_elapsed > (v_limit_seconds + v_grace_seconds));

    v_answers_input := case
      when jsonb_typeof(v_body->'answers') = 'array' then v_body->'answers'
      else '[]'::jsonb
    end;

    for v_qid_text in
      select jsonb_array_elements_text(v_session.question_ids)
    loop
      v_qid := v_qid_text::uuid;
      v_total_q := v_total_q + 1;
      v_q_review := public.ps_iv_question_dto(v_qid, true);
      v_correct_key := upper(trim(coalesce(v_q_review->>'correctOptionKey', '')));

      -- Jika lewat batas 60s + 5s toleransi jaringan, anggap semua belum terjawab saat waktu habis
      if v_timed_out then
        v_picked_key := null;
      else
        select nullif(upper(trim(coalesce(ans->>'selectedOptionKey', ''))), '')
        into v_picked_key
        from jsonb_array_elements(v_answers_input) ans
        where ans->>'questionId' = v_qid_text
        limit 1;
      end if;

      v_q_is_unanswered := (v_picked_key is null);
      v_q_is_correct := (not v_q_is_unanswered and v_correct_key <> '' and v_picked_key = v_correct_key);

      if v_q_is_unanswered then
        v_unanswered_count := v_unanswered_count + 1;
      elsif v_q_is_correct then
        v_correct_count := v_correct_count + 1;
      end if;

      v_stored_answers := v_stored_answers || jsonb_build_array(
        jsonb_build_object(
          'questionId', v_qid,
          'selectedOptionKey', v_picked_key,
          'isCorrect', v_q_is_correct
        )
      );

      v_review_arr := v_review_arr || jsonb_build_array(
        jsonb_build_object(
          'questionId', v_qid,
          'prompt', coalesce(v_q_review->>'prompt', ''),
          'options', coalesce(v_q_review->'options', '[]'::jsonb),
          'selectedOptionKey', v_picked_key,
          'correctOptionKey', v_correct_key,
          'isCorrect', v_q_is_correct,
          'isUnanswered', v_q_is_unanswered,
          'explanation', coalesce(v_q_review->>'explanation', '')
        )
      );
    end loop;

    v_stars := case
      when v_total_q > 0 and v_correct_count = v_total_q then 3
      when v_total_q > 0 and (v_correct_count::numeric / v_total_q::numeric) >= 0.6 then 2
      else 1
    end;

    update public.student_quick_challenges
    set school_id = v_school_id,
        answers = v_stored_answers,
        correct_count = v_correct_count,
        total_questions = v_total_q,
        unanswered_count = v_unanswered_count,
        elapsed_seconds = least(v_limit_seconds, v_real_elapsed),
        timed_out = v_timed_out,
        status = 'completed',
        completed_at = now()
    where id = v_session.id;

    return jsonb_build_object(
      'sessionId', v_session.id,
      'correctCount', v_correct_count,
      'totalQuestions', v_total_q,
      'unansweredCount', v_unanswered_count,
      'stars', v_stars,
      'review', v_review_arr,
      'newlyUnlockedBadges', '[]'::jsonb
    );
  end if;

  -- ==========================================================================
  -- B. RUTE ADMIN MASTER (admin_master) — checkpoint global (school_id = NULL)
  -- ==========================================================================

  -- B1. GET /admin/chapters/:id/video-checkpoints
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/video-checkpoints$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    v_chapter := public.ps_iv_load_chapter(v_chapter_id, false);

    select coalesce(jsonb_agg(public.ps_iv_managed_cp_json(vc) order by vc.timestamp_seconds asc, vc.created_at asc), '[]'::jsonb)
    into v_checkpoints_json
    from public.video_checkpoints vc
    where vc.chapter_id = v_chapter_id;

    return jsonb_build_object(
      'checkpoints', v_checkpoints_json,
      'videoUrl', v_chapter->>'video_url',
      'videoTitle', v_chapter->>'video_title'
    );
  end if;

  -- B2. POST /admin/chapters/:id/video-checkpoints
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/video-checkpoints$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_uid := auth.uid();
    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, false);

    begin
      v_ts := floor((v_body->>'timestampSeconds')::numeric)::integer;
    exception when others then
      perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) wajib berupa angka bulat minimal 0.');
    end;
    if v_ts is null or v_ts < 0 then
      perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) tidak boleh negatif.');
    end if;

    v_prompt := trim(coalesce(v_body->>'prompt', ''));
    if v_prompt = '' then
      perform public.ps_iv_raise(400, 'Pertanyaan checkpoint wajib diisi.');
    end if;

    v_explanation := trim(coalesce(v_body->>'explanation', ''));
    if v_explanation = '' then
      perform public.ps_iv_raise(400, 'Pembahasan singkat wajib diisi.');
    end if;

    v_correct_opt := upper(trim(coalesce(v_body->>'correctOptionKey', '')));
    v_clean_options := public.ps_iv_validate_options(v_body->'options', v_correct_opt);
    v_is_active := case when jsonb_typeof(v_body->'isActive') = 'boolean' then (v_body->>'isActive')::boolean else true end;

    begin
      insert into public.video_checkpoints (
        chapter_id, school_id, timestamp_seconds, prompt, options,
        correct_option_key, explanation, is_active, created_by, created_at, updated_at
      )
      values (
        v_chapter_id, null, v_ts, v_prompt, v_clean_options,
        v_correct_opt, v_explanation, v_is_active, v_uid, now(), now()
      )
      returning * into v_saved_cp;
    exception when unique_violation then
      perform public.ps_iv_raise(400, 'Sudah ada checkpoint aktif di detik yang sama pada bab ini.', 'DUPLICATE_TIMESTAMP');
    end;

    return jsonb_build_object('checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- B3. PATCH /admin/video-checkpoints/:id
  v_match := regexp_match(v_path, '^/admin/video-checkpoints/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');

    select * into v_cp from public.video_checkpoints where id = v_cp_id limit 1;
    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan.');
    end if;

    if v_body ? 'timestampSeconds' then
      begin
        v_ts := floor((v_body->>'timestampSeconds')::numeric)::integer;
      exception when others then
        perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) wajib berupa angka bulat minimal 0.');
      end;
      if v_ts is null or v_ts < 0 then
        perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) tidak boleh negatif.');
      end if;
    else
      v_ts := v_cp.timestamp_seconds;
    end if;

    v_prompt := case when v_body ? 'prompt' then trim(coalesce(v_body->>'prompt', '')) else v_cp.prompt end;
    if v_prompt = '' then
      perform public.ps_iv_raise(400, 'Pertanyaan checkpoint wajib diisi.');
    end if;

    v_explanation := case when v_body ? 'explanation' then trim(coalesce(v_body->>'explanation', '')) else v_cp.explanation end;
    if v_explanation = '' then
      perform public.ps_iv_raise(400, 'Pembahasan singkat wajib diisi.');
    end if;

    v_correct_opt := case
      when v_body ? 'correctOptionKey' then upper(trim(coalesce(v_body->>'correctOptionKey', '')))
      else upper(trim(v_cp.correct_option_key))
    end;
    v_clean_options := public.ps_iv_validate_options(
      case when v_body ? 'options' then v_body->'options' else v_cp.options end,
      v_correct_opt
    );
    v_is_active := case
      when v_body ? 'isActive' and jsonb_typeof(v_body->'isActive') = 'boolean' then (v_body->>'isActive')::boolean
      else v_cp.is_active
    end;

    begin
      update public.video_checkpoints
      set timestamp_seconds = v_ts,
          prompt = v_prompt,
          options = v_clean_options,
          correct_option_key = v_correct_opt,
          explanation = v_explanation,
          is_active = v_is_active,
          updated_at = now()
      where id = v_cp_id
      returning * into v_saved_cp;
    exception when unique_violation then
      perform public.ps_iv_raise(400, 'Sudah ada checkpoint aktif di detik yang sama pada bab ini.', 'DUPLICATE_TIMESTAMP');
    end;

    return jsonb_build_object('checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- B4. DELETE /admin/video-checkpoints/:id (soft delete -> nonaktifkan)
  v_match := regexp_match(v_path, '^/admin/video-checkpoints/([^/]+)$');
  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');

    update public.video_checkpoints
    set is_active = false, updated_at = now()
    where id = v_cp_id
    returning * into v_saved_cp;

    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan.');
    end if;

    return jsonb_build_object('success', true, 'checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- B5. GET /admin/chapters/:id/interactive-summary
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/interactive-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, false);

    if nullif(trim(coalesce(v_query->>'classId', '')), '') is not null and lower(trim(v_query->>'classId')) <> 'all' then
      v_class_id := public.ps_iv_parse_uuid(v_query->>'classId', 'kelas');
      if not exists (select 1 from public.classes c where c.id = v_class_id) then
        perform public.ps_iv_raise(404, 'Kelas tidak ditemukan.');
      end if;
    else
      v_class_id := null;
    end if;

    return public.ps_iv_build_summary(v_chapter_id, null, v_class_id);
  end if;

  -- ==========================================================================
  -- C. RUTE GURU (guru) — isolasi ketat school_id dari server
  -- ==========================================================================

  -- C1. GET /teacher/chapters/:id/video-checkpoints (melihat global + sekolahnya)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/video-checkpoints$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    v_chapter := public.ps_iv_load_chapter(v_chapter_id, false);

    select coalesce(jsonb_agg(public.ps_iv_managed_cp_json(vc) order by vc.timestamp_seconds asc, case when vc.school_id is not null then 0 else 1 end asc), '[]'::jsonb)
    into v_checkpoints_json
    from public.video_checkpoints vc
    where vc.chapter_id = v_chapter_id
      and (vc.school_id is null or vc.school_id = v_school_id);

    return jsonb_build_object(
      'checkpoints', v_checkpoints_json,
      'videoUrl', v_chapter->>'video_url',
      'videoTitle', v_chapter->>'video_title'
    );
  end if;

  -- C2. POST /teacher/chapters/:id/video-checkpoints (school_id dipaksa dari server)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/video-checkpoints$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, false);

    begin
      v_ts := floor((v_body->>'timestampSeconds')::numeric)::integer;
    exception when others then
      perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) wajib berupa angka bulat minimal 0.');
    end;
    if v_ts is null or v_ts < 0 then
      perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) tidak boleh negatif.');
    end if;

    v_prompt := trim(coalesce(v_body->>'prompt', ''));
    if v_prompt = '' then
      perform public.ps_iv_raise(400, 'Pertanyaan checkpoint wajib diisi.');
    end if;

    v_explanation := trim(coalesce(v_body->>'explanation', ''));
    if v_explanation = '' then
      perform public.ps_iv_raise(400, 'Pembahasan singkat wajib diisi.');
    end if;

    v_correct_opt := upper(trim(coalesce(v_body->>'correctOptionKey', '')));
    v_clean_options := public.ps_iv_validate_options(v_body->'options', v_correct_opt);
    v_is_active := case when jsonb_typeof(v_body->'isActive') = 'boolean' then (v_body->>'isActive')::boolean else true end;

    begin
      insert into public.video_checkpoints (
        chapter_id, school_id, timestamp_seconds, prompt, options,
        correct_option_key, explanation, is_active, created_by, created_at, updated_at
      )
      values (
        v_chapter_id, v_school_id, v_ts, v_prompt, v_clean_options,
        v_correct_opt, v_explanation, v_is_active, v_uid, now(), now()
      )
      returning * into v_saved_cp;
    exception when unique_violation then
      perform public.ps_iv_raise(400, 'Sekolah Anda sudah memiliki checkpoint aktif di detik yang sama pada bab ini.', 'DUPLICATE_TIMESTAMP');
    end;

    return jsonb_build_object('checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- C3. PATCH /teacher/video-checkpoints/:id (tolak global & sekolah lain -> 403)
  v_match := regexp_match(v_path, '^/teacher/video-checkpoints/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');
    select * into v_cp from public.video_checkpoints where id = v_cp_id limit 1;
    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan.');
    end if;

    if v_cp.school_id is null or v_cp.school_id <> v_school_id then
      perform public.ps_iv_raise(403, 'Guru hanya dapat mengubah checkpoint milik sekolahnya sendiri.', 'CROSS_SCHOOL_FORBIDDEN');
    end if;

    if v_body ? 'timestampSeconds' then
      begin
        v_ts := floor((v_body->>'timestampSeconds')::numeric)::integer;
      exception when others then
        perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) wajib berupa angka bulat minimal 0.');
      end;
      if v_ts is null or v_ts < 0 then
        perform public.ps_iv_raise(400, 'Waktu checkpoint (detik) tidak boleh negatif.');
      end if;
    else
      v_ts := v_cp.timestamp_seconds;
    end if;

    v_prompt := case when v_body ? 'prompt' then trim(coalesce(v_body->>'prompt', '')) else v_cp.prompt end;
    if v_prompt = '' then
      perform public.ps_iv_raise(400, 'Pertanyaan checkpoint wajib diisi.');
    end if;

    v_explanation := case when v_body ? 'explanation' then trim(coalesce(v_body->>'explanation', '')) else v_cp.explanation end;
    if v_explanation = '' then
      perform public.ps_iv_raise(400, 'Pembahasan singkat wajib diisi.');
    end if;

    v_correct_opt := case
      when v_body ? 'correctOptionKey' then upper(trim(coalesce(v_body->>'correctOptionKey', '')))
      else upper(trim(v_cp.correct_option_key))
    end;
    v_clean_options := public.ps_iv_validate_options(
      case when v_body ? 'options' then v_body->'options' else v_cp.options end,
      v_correct_opt
    );
    v_is_active := case
      when v_body ? 'isActive' and jsonb_typeof(v_body->'isActive') = 'boolean' then (v_body->>'isActive')::boolean
      else v_cp.is_active
    end;

    begin
      update public.video_checkpoints
      set timestamp_seconds = v_ts,
          prompt = v_prompt,
          options = v_clean_options,
          correct_option_key = v_correct_opt,
          explanation = v_explanation,
          is_active = v_is_active,
          updated_at = now()
      where id = v_cp_id and school_id = v_school_id
      returning * into v_saved_cp;
    exception when unique_violation then
      perform public.ps_iv_raise(400, 'Sekolah Anda sudah memiliki checkpoint aktif di detik yang sama pada bab ini.', 'DUPLICATE_TIMESTAMP');
    end;

    return jsonb_build_object('checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- C4. DELETE /teacher/video-checkpoints/:id (soft delete hanya sekolah sendiri)
  v_match := regexp_match(v_path, '^/teacher/video-checkpoints/([^/]+)$');
  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_cp_id := public.ps_iv_parse_uuid(v_match[1], 'checkpoint');
    select * into v_cp from public.video_checkpoints where id = v_cp_id limit 1;
    if not found then
      perform public.ps_iv_raise(404, 'Checkpoint tidak ditemukan.');
    end if;

    if v_cp.school_id is null or v_cp.school_id <> v_school_id then
      perform public.ps_iv_raise(403, 'Guru hanya dapat menonaktifkan checkpoint milik sekolahnya sendiri.', 'CROSS_SCHOOL_FORBIDDEN');
    end if;

    update public.video_checkpoints
    set is_active = false, updated_at = now()
    where id = v_cp_id and school_id = v_school_id
    returning * into v_saved_cp;

    return jsonb_build_object('success', true, 'checkpoint', public.ps_iv_managed_cp_json(v_saved_cp));
  end if;

  -- C5. GET /teacher/chapters/:id/interactive-summary (hanya siswa sekolah guru)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/interactive-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_iv_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_iv_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_iv_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_iv_parse_uuid(v_match[1], 'bab');
    perform public.ps_iv_load_chapter(v_chapter_id, false);

    if nullif(trim(coalesce(v_query->>'classId', '')), '') is not null and lower(trim(v_query->>'classId')) <> 'all' then
      v_class_id := public.ps_iv_parse_uuid(v_query->>'classId', 'kelas');
      select c.school_id into v_class_school_id
      from public.classes c
      where c.id = v_class_id;

      if not found then
        perform public.ps_iv_raise(404, 'Kelas tidak ditemukan.');
      end if;
      if v_class_school_id <> v_school_id then
        perform public.ps_iv_raise(403, 'Kelas tersebut bukan milik sekolah Anda.', 'CROSS_SCHOOL_FORBIDDEN');
      end if;
    else
      v_class_id := null;
    end if;

    return public.ps_iv_build_summary(v_chapter_id, v_school_id, v_class_id);
  end if;

  -- Bukan path interaktif -> kembalikan NULL agar 404 lama tetap berlaku
  return null;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. HAK EKSEKUSI KETAT: sub-dispatcher & helper TIDAK boleh dipanggil langsung klien
-- ----------------------------------------------------------------------------
revoke all on function public.ps_iv_raise(integer, text, text) from public, anon, authenticated;
revoke all on function public.ps_iv_parse_uuid(text, text) from public, anon, authenticated;
revoke all on function public.ps_iv_caller_school_id(uuid) from public, anon, authenticated;
revoke all on function public.ps_iv_reject_school_spoof(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ps_iv_validate_options(jsonb, text) from public, anon, authenticated;
revoke all on function public.ps_iv_load_chapter(uuid, boolean) from public, anon, authenticated;
revoke all on function public.ps_iv_eligible_question_ids(uuid) from public, anon, authenticated;
revoke all on function public.ps_iv_question_dto(uuid, boolean) from public, anon, authenticated;
revoke all on function public.ps_iv_managed_cp_json(public.video_checkpoints) from public, anon, authenticated;
revoke all on function public.ps_iv_build_summary(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.ps_api_interactive(text, text, jsonb, jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. DEFINISI LENGKAP public.ps_api(...) — delegasi eksplisit berurutan:
--    ps_api_auth -> ps_api_admin -> ps_api_teacher -> ps_api_student
--    -> ps_api_interactive -> 404
-- ----------------------------------------------------------------------------
create or replace function public.ps_api(
  p_method text,
  p_path text,
  p_query jsonb default '{}'::jsonb,
  p_body jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_method text := upper(trim(coalesce(p_method, 'GET')));
  v_path text := trim(coalesce(p_path, ''));
  v_query jsonb := coalesce(p_query, '{}'::jsonb);
  v_body jsonb := coalesce(p_body, '{}'::jsonb);
  v_res jsonb;
begin
  -- Normalisasi path (tanpa prefix /api dan tanpa trailing slash)
  v_path := regexp_replace(v_path, '^/api(?=/|$)', '');
  v_path := regexp_replace(v_path, '/+$', '');
  if v_path = '' then
    v_path := '/';
  end if;
  if left(v_path, 1) <> '/' then
    v_path := '/' || v_path;
  end if;

  v_res := public.ps_api_auth(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_admin(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_teacher(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_student(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_interactive(v_method, v_path, coalesce(p_query, '{}'::jsonb), coalesce(p_body, '{}'::jsonb));
  if v_res is not null then
    return v_res;
  end if;

  perform public.ps_err(404, 'Endpoint tidak ditemukan.');
  return null;
end;
$$;

-- Pertahankan grant pintu masuk tunggal public.ps_api
revoke all on function public.ps_api(text, text, jsonb, jsonb) from public;
grant execute on function public.ps_api(text, text, jsonb, jsonb) to anon, authenticated;

commit;
