-- ============================================================================
-- PAKET SINAU TRIMAPEL — LABORATORIUM MAYA TAHAP 5 GELOMBANG 0 (SUPABASE SQL)
-- ============================================================================
-- Berisi:
--   0. Guard skema (memastikan tabel inti & fungsi ps_api/ps_api_interactive ada)
--   1. 4 tabel generik dengan FK UUID + school_id NOT NULL di progres + RLS deny-by-default
--   2. Helper internal aman (validasi rentang keadaan A & B/E, anti-spoof school_id,
--      penilaian server-side, ringkasan progres per kelas/sekolah)
--   3. Sub-dispatcher public.ps_api_virtual_lab(...) (SECURITY DEFINER, revoke publik)
--   4. Revoke hak eksekusi langsung helper & sub-dispatcher
--   5. Definisi eksplisit public.ps_api(...) menambah 1 delegasi ps_api_virtual_lab
--      setelah ps_api_interactive dan sebelum 404 (rute lama tidak berubah)
--   6. Seed idempoten HANYA untuk 2 lab contoh (Matematika Bab 1 & IPAS Bab 4)
--      berdasarkan lookup bab asli — tidak mengubah materi/soal/video/checkpoint/lencana.
--   7. Query verifikasi read-only (di bagian komentar akhir).
--
-- Aman dijalankan ulang (idempoten). Tidak menghapus/mengubah data lama.
-- Tidak membuat nama/syarat lencana baru.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD SKEMA
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.chapters') is null
     or to_regclass('public.profiles') is null
     or to_regclass('public.schools') is null
     or to_regclass('public.classes') is null
     or to_regclass('public.user_roles') is null
     or to_regclass('public.school_memberships') is null then
    raise exception 'GUARD_FAILED: Tabel inti Paket Sinau belum lengkap di schema public.';
  end if;

  if to_regprocedure('public.ps_api(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api(text,text,jsonb,jsonb) belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_require(text[])') is null then
    raise exception 'GUARD_FAILED: Helper public.ps_require(text[]) belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api_interactive(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api_interactive belum ditemukan. Jalankan SQL Video Interaktif terlebih dahulu.';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. TABEL BARU + INDEKS + RLS DENY-BY-DEFAULT
-- ----------------------------------------------------------------------------

-- 1a. Registry lab per bab (1 bab maksimal 1 lab aktif)
create table if not exists public.virtual_labs (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null unique references public.chapters(id) on delete cascade,
  subject text not null check (subject in ('matematika', 'ipas')),
  sim_key text not null unique check (length(trim(sim_key)) > 0),
  family text not null check (family in ('A','B','C','D','E','F','G','H','B/E')),
  title text not null check (length(trim(title)) > 0),
  short_goal text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_virtual_labs_subject_active
  on public.virtual_labs (subject, is_active);

-- 1b. Tugas lab generik (JSON initial_state / expected_state supaya keluarga C-H
--     berikutnya tidak memerlukan tabel baru).
--     school_id NULL  = global pusat (Admin Master)
--     school_id UUID  = khusus sekolah (Guru sekolah itu / Admin Master)
create table if not exists public.virtual_lab_tasks (
  id uuid primary key default gen_random_uuid(),
  lab_id uuid not null references public.virtual_labs(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  school_id uuid null references public.schools(id) on delete cascade,
  order_index integer not null default 1 check (order_index >= 1),
  title text not null check (length(trim(title)) > 0),
  instruction text not null check (length(trim(instruction)) > 0),
  family text not null check (family in ('A','B','C','D','E','F','G','H','B/E')),
  initial_state jsonb not null default '{}'::jsonb,
  choices jsonb not null default '[]'::jsonb check (jsonb_typeof(choices) = 'array'),
  expected_state jsonb not null default '{}'::jsonb,
  hint text null,
  explanation text not null check (length(trim(explanation)) > 0),
  is_active boolean not null default true,
  created_by uuid null references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_virtual_lab_tasks_unique_active_order
  on public.virtual_lab_tasks (
    lab_id,
    coalesce(school_id, '00000000-0000-0000-0000-000000000000'::uuid),
    order_index
  )
  where is_active = true;

create index if not exists idx_virtual_lab_tasks_chapter_school
  on public.virtual_lab_tasks (chapter_id, school_id, is_active, order_index);

-- 1c. Progres per tugas per siswa (school_id NOT NULL, selalu dari server)
create table if not exists public.student_lab_task_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  lab_id uuid not null references public.virtual_labs(id) on delete cascade,
  task_id uuid not null references public.virtual_lab_tasks(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  status text not null check (status in ('not_started', 'wrong', 'correct')),
  attempts_count integer not null default 0 check (attempts_count >= 0),
  last_submitted_state jsonb null,
  completed_at timestamptz null,
  updated_at timestamptz not null default now(),
  unique (student_id, task_id)
);

create index if not exists idx_student_lab_task_prog_student_chapter
  on public.student_lab_task_progress (student_id, chapter_id);

create index if not exists idx_student_lab_task_prog_school_chapter
  on public.student_lab_task_progress (school_id, chapter_id);

-- 1d. Ringkasan ketuntasan lab per siswa per bab
create table if not exists public.student_lab_completion (
  student_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  lab_id uuid not null references public.virtual_labs(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  completed_tasks_count integer not null default 0 check (completed_tasks_count >= 0),
  total_tasks_count integer not null default 0 check (total_tasks_count >= 0),
  is_completed boolean not null default false,
  completed_at timestamptz null,
  updated_at timestamptz not null default now(),
  primary key (student_id, lab_id)
);

create index if not exists idx_student_lab_completion_school_chapter
  on public.student_lab_completion (school_id, chapter_id);

-- RLS Deny-by-default: klien TIDAK boleh membaca/menulis tabel langsung.
-- Semua akses wajib melalui RPC public.ps_api(...).
alter table public.virtual_labs enable row level security;
alter table public.virtual_lab_tasks enable row level security;
alter table public.student_lab_task_progress enable row level security;
alter table public.student_lab_completion enable row level security;

revoke all on table public.virtual_labs from public, anon, authenticated;
revoke all on table public.virtual_lab_tasks from public, anon, authenticated;
revoke all on table public.student_lab_task_progress from public, anon, authenticated;
revoke all on table public.student_lab_completion from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. HELPER INTERNAL AMAN
-- ----------------------------------------------------------------------------

create or replace function public.ps_vl_raise(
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
  if to_regprocedure('public.ps_err(integer,text)') is not null and p_code is null then
    perform public.ps_err(p_status, p_message);
  end if;
  raise exception 'PS%|%|%', p_status, coalesce(p_code, ''), p_message;
end;
$$;

create or replace function public.ps_vl_parse_uuid(
  p_raw text,
  p_label text default 'ID'
)
returns uuid
language plpgsql
immutable
as $$
declare
  v_trim text := trim(coalesce(p_raw, ''));
begin
  if v_trim !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    perform public.ps_vl_raise(400, format('%s tidak valid.', p_label));
  end if;
  return v_trim::uuid;
end;
$$;

create or replace function public.ps_vl_caller_school_id(p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_school_id uuid;
begin
  select sm.school_id into v_school_id
  from public.school_memberships sm
  where sm.user_id = p_user_id
  limit 1;

  if v_school_id is null then
    perform public.ps_vl_raise(403, 'Akun Anda belum terdaftar pada sekolah mana pun.');
  end if;
  return v_school_id;
end;
$$;

create or replace function public.ps_vl_reject_school_spoof(
  p_caller_school_id uuid,
  p_query jsonb,
  p_body jsonb
)
returns void
language plpgsql
immutable
as $$
declare
  v_raw text;
begin
  v_raw := coalesce(
    nullif(trim(coalesce(p_body->>'schoolId', '')), ''),
    nullif(trim(coalesce(p_body->>'school_id', '')), ''),
    nullif(trim(coalesce(p_query->>'schoolId', '')), ''),
    nullif(trim(coalesce(p_query->>'school_id', '')), '')
  );
  if v_raw is not null and v_raw <> p_caller_school_id::text then
    perform public.ps_vl_raise(403, 'Anda tidak diizinkan mengakses data sekolah lain.');
  end if;
end;
$$;

-- Bersihkan pilihan supaya hanya {key, label} dan bebas flag isCorrect
create or replace function public.ps_vl_sanitize_choices(p_choices jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  v_item jsonb;
  v_key text;
  v_label text;
  v_out jsonb := '[]'::jsonb;
begin
  if p_choices is null or jsonb_typeof(p_choices) <> 'array' then
    return '[]'::jsonb;
  end if;

  for v_item in select value from jsonb_array_elements(p_choices) loop
    v_key := trim(coalesce(v_item->>'key', ''));
    v_label := trim(coalesce(v_item->>'label', ''));
    if v_key <> '' and v_label <> '' then
      v_out := v_out || jsonb_build_array(jsonb_build_object('key', v_key, 'label', v_label));
    end if;
  end loop;

  return v_out;
end;
$$;

-- Validasi ketat bentuk & rentang keadaan simulasi + penilaian di server
create or replace function public.ps_vl_validate_and_grade(
  p_family text,
  p_submitted jsonb,
  p_expected jsonb
)
returns jsonb
language plpgsql
immutable
as $$
declare
  v_parts integer;
  v_shaded integer;
  v_has_cut boolean;
  v_combined boolean;
  v_exp_parts integer;
  v_exp_shaded integer;
  v_req_cut boolean;
  v_req_combined boolean;

  v_temp integer;
  v_phase text;
  v_card text;
  v_cond_obs boolean;
  v_days integer;
  v_choice text;
  v_exp_card text;
  v_exp_phase text;
  v_min_temp integer;
  v_max_temp integer;
  v_req_cond boolean;
  v_exp_choice text;

  v_is_correct boolean := false;
  v_feedback text := 'Belum tepat. Yuk coba atur kembali simulasi dan periksa lagi.';
begin
  if p_submitted is null or jsonb_typeof(p_submitted) <> 'object' then
    perform public.ps_vl_raise(400, 'Format keadaan laboratorium tidak valid.');
  end if;

  if p_family = 'A' then
    -- Validasi rentang Family A (Lab Pecahan)
    begin
      v_parts := (p_submitted->>'parts')::integer;
      v_shaded := (p_submitted->>'shadedCount')::integer;
    exception when others then
      perform public.ps_vl_raise(400, 'Nilai potongan atau arsiran pecahan tidak valid.');
    end;

    if v_parts is null or v_parts not in (2, 4, 6, 8) then
      perform public.ps_vl_raise(400, 'Jumlah potongan pecahan harus 2, 4, 6, atau 8.');
    end if;

    if v_shaded is null or v_shaded < 0 or v_shaded > v_parts then
      perform public.ps_vl_raise(400, 'Jumlah bagian terarsir berada di luar rentang batang pecahan.');
    end if;

    v_has_cut := coalesce((p_submitted->>'hasCut')::boolean, false);
    v_combined := coalesce((p_submitted->>'combinedMode')::boolean, false);

    v_exp_parts := (p_expected->>'parts')::integer;
    v_exp_shaded := (p_expected->>'shadedCount')::integer;
    v_req_cut := coalesce((p_expected->>'requireCut')::boolean, false);
    v_req_combined := coalesce((p_expected->>'requireCombined')::boolean, false);

    v_is_correct := (v_parts = v_exp_parts)
      and (v_shaded = v_exp_shaded)
      and ((not v_req_cut) or v_has_cut)
      and ((not v_req_combined) or v_combined);

    if v_is_correct then
      v_feedback := 'Tepat sekali! Susunan pecahanmu sudah sesuai.';
    elsif v_req_combined and not v_combined and v_parts = v_exp_parts and v_shaded = v_exp_shaded then
      v_feedback := 'Pecahannya hampir benar. Pastikan kamu menekan tombol Gabungkan untuk menyederhanakan potongan.';
    else
      v_feedback := 'Belum tepat. Coba perhatikan jumlah potongan dan banyaknya bagian yang kamu arsir.';
    end if;

    return jsonb_build_object(
      'isCorrect', v_is_correct,
      'feedback', v_feedback,
      'cleanState', jsonb_build_object(
        'family', 'A',
        'parts', v_parts,
        'shadedCount', v_shaded,
        'shadedIndices', case
          when jsonb_typeof(p_submitted->'shadedIndices') = 'array' then p_submitted->'shadedIndices'
          else '[]'::jsonb
        end,
        'combinedMode', v_combined,
        'hasCut', v_has_cut
      )
    );

  elsif p_family = 'B/E' then
    -- Validasi rentang Family B/E (Lab Perubahan Wujud Zat)
    begin
      v_temp := (p_submitted->>'temperatureC')::integer;
      v_days := coalesce((p_submitted->>'sublimationDays')::integer, 0);
    exception when others then
      perform public.ps_vl_raise(400, 'Nilai suhu atau waktu pengamatan tidak valid.');
    end;

    if v_temp is null or v_temp < -10 or v_temp > 120 then
      perform public.ps_vl_raise(400, 'Suhu berada di luar rentang simulasi (-10°C sampai 120°C).');
    end if;

    if v_days < 0 or v_days > 14 then
      perform public.ps_vl_raise(400, 'Hari pengamatan kapur barus berada di luar rentang (0-14 hari).');
    end if;

    v_phase := lower(trim(coalesce(p_submitted->>'phase', '')));
    if v_phase not in ('padat', 'cair', 'gas') then
      perform public.ps_vl_raise(400, 'Wujud zat tidak dikenal.');
    end if;

    v_card := lower(trim(coalesce(p_submitted->>'eventCard', '')));
    if v_card not in ('es_air', 'tutup_dingin', 'kapur_barus') then
      perform public.ps_vl_raise(400, 'Kartu kejadian tidak dikenal.');
    end if;

    v_cond_obs := coalesce((p_submitted->>'condensationObserved')::boolean, false);
    v_choice := nullif(trim(coalesce(p_submitted->>'selectedChoiceKey', '')), '');

    -- Turunkan wujud di server agar tidak bisa dipalsukan klien untuk es_air / tutup_dingin
    if v_card <> 'kapur_barus' then
      v_phase := case
        when v_temp <= 0 then 'padat'
        when v_temp >= 100 then 'gas'
        else 'cair'
      end;
    end if;

    v_exp_card := nullif(lower(trim(coalesce(p_expected->>'requiredEventCard', ''))), '');
    v_exp_phase := nullif(lower(trim(coalesce(p_expected->>'requiredPhase', ''))), '');
    v_min_temp := nullif(p_expected->>'minTempC', '')::integer;
    v_max_temp := nullif(p_expected->>'maxTempC', '')::integer;
    v_req_cond := coalesce((p_expected->>'requireCondensation')::boolean, false);
    v_exp_choice := nullif(trim(coalesce(p_expected->>'requiredEventKey', '')), '');

    v_is_correct := true;
    if v_exp_card is not null and v_card <> v_exp_card then
      v_is_correct := false;
    end if;
    if v_exp_phase is not null and v_phase <> v_exp_phase then
      v_is_correct := false;
    end if;
    if v_min_temp is not null and v_temp < v_min_temp then
      v_is_correct := false;
    end if;
    if v_max_temp is not null and v_temp > v_max_temp then
      v_is_correct := false;
    end if;
    if v_req_cond and not v_cond_obs then
      v_is_correct := false;
    end if;
    if v_exp_choice is not null and coalesce(v_choice, '') <> v_exp_choice then
      v_is_correct := false;
    end if;

    if v_is_correct then
      v_feedback := 'Hebat! Pengamatan dan pilihanmu sudah tepat.';
    elsif v_exp_choice is not null and v_choice is null then
      v_feedback := 'Simulasinya sudah dicoba! Jangan lupa pilih nama peristiwa atau penjelasan di bawah wadah.';
    else
      v_feedback := 'Belum tepat. Coba amati lagi perubahan wujud di wadah lalu periksa pilihanmu.';
    end if;

    return jsonb_build_object(
      'isCorrect', v_is_correct,
      'feedback', v_feedback,
      'cleanState', jsonb_build_object(
        'family', 'B/E',
        'temperatureC', v_temp,
        'phase', v_phase,
        'eventCard', v_card,
        'heatedOrCooled', coalesce((p_submitted->>'heatedOrCooled')::boolean, false),
        'condensationObserved', v_cond_obs,
        'sublimationDays', v_days,
        'selectedChoiceKey', v_choice
      )
    );
  end if;

  -- Fallback generik untuk keluarga C-H di gelombang berikutnya
  v_is_correct := (p_submitted = p_expected);
  return jsonb_build_object(
    'isCorrect', v_is_correct,
    'feedback', case when v_is_correct then 'Tepat sekali!' else 'Belum tepat, yuk coba lagi.' end,
    'cleanState', p_submitted
  );
end;
$$;

-- Hitung ulang jumlah tugas selesai & status tuntas lab siswa (school override menang)
create or replace function public.ps_vl_recompute_completion(
  p_student_id uuid,
  p_school_id uuid,
  p_lab_id uuid,
  p_chapter_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total integer := 0;
  v_done integer := 0;
  v_completed boolean := false;
  v_completed_at timestamptz := null;
  v_existing_at timestamptz := null;
begin
  with active_tasks as (
    select distinct on (t.order_index) t.id
    from public.virtual_lab_tasks t
    where t.lab_id = p_lab_id
      and t.is_active = true
      and (t.school_id is null or t.school_id = p_school_id)
    order by t.order_index asc, (t.school_id is not null) desc, t.updated_at desc
  )
  select
    count(*)::integer,
    count(*) filter (
      where exists (
        select 1 from public.student_lab_task_progress p
        where p.student_id = p_student_id
          and p.task_id = active_tasks.id
          and p.status = 'correct'
      )
    )::integer
  into v_total, v_done
  from active_tasks;

  v_completed := (v_total > 0 and v_done >= v_total);

  select completed_at into v_existing_at
  from public.student_lab_completion
  where student_id = p_student_id and lab_id = p_lab_id;

  if v_completed then
    v_completed_at := coalesce(v_existing_at, now());
  end if;

  insert into public.student_lab_completion (
    student_id, school_id, lab_id, chapter_id,
    completed_tasks_count, total_tasks_count, is_completed, completed_at, updated_at
  )
  values (
    p_student_id, p_school_id, p_lab_id, p_chapter_id,
    v_done, v_total, v_completed, v_completed_at, now()
  )
  on conflict (student_id, lab_id) do update set
    school_id = excluded.school_id,
    completed_tasks_count = excluded.completed_tasks_count,
    total_tasks_count = excluded.total_tasks_count,
    is_completed = excluded.is_completed,
    completed_at = excluded.completed_at,
    updated_at = now();

  return jsonb_build_object(
    'completedTasksCount', v_done,
    'totalTasksCount', v_total,
    'labCompleted', v_completed,
    'labCompletedAt', v_completed_at
  );
end;
$$;

-- Serializer task untuk panel kelola (Admin Master / Guru) — termasuk expectedState
create or replace function public.ps_vl_managed_task_json(p_row public.virtual_lab_tasks)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', p_row.id,
    'labId', p_row.lab_id,
    'chapterId', p_row.chapter_id,
    'schoolId', p_row.school_id,
    'orderIndex', p_row.order_index,
    'title', p_row.title,
    'instruction', p_row.instruction,
    'family', p_row.family,
    'initialState', p_row.initial_state,
    'choices', p_row.choices,
    'expectedState', p_row.expected_state,
    'hint', p_row.hint,
    'explanation', p_row.explanation,
    'isActive', p_row.is_active,
    'createdAt', p_row.created_at,
    'updatedAt', p_row.updated_at
  );
$$;

-- Ringkasan progres lab per bab untuk Admin Master (semua sekolah) atau Guru (sekolahnya)
create or replace function public.ps_vl_build_summary(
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
  v_lab public.virtual_labs%rowtype;
  v_total_tasks integer := 0;
  v_students jsonb := '[]'::jsonb;
  v_total_students integer := 0;
  v_completed_students integer := 0;
begin
  select * into v_lab
  from public.virtual_labs
  where chapter_id = p_chapter_id and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object(
      'available', true,
      'chapterId', p_chapter_id,
      'simKey', null,
      'labTitle', null,
      'totalStudents', 0,
      'studentsCompletedLab', 0,
      'totalActiveTasks', 0,
      'students', '[]'::jsonb
    );
  end if;

  select count(distinct t.order_index)::integer into v_total_tasks
  from public.virtual_lab_tasks t
  where t.lab_id = v_lab.id
    and t.is_active = true
    and (p_school_id is null or t.school_id is null or t.school_id = p_school_id);

  with scoped_students as (
    select distinct on (p.id)
      p.id as student_id,
      coalesce(nullif(trim(p.full_name), ''), p.username) as student_name,
      coalesce(
        nullif(to_jsonb(p)->>'class_id', ''),
        nullif(to_jsonb(sm)->>'class_id', '')
      )::uuid as resolved_class_id
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.id and ur.role = 'peserta_didik'
    join public.school_memberships sm on sm.user_id = p.id
    where coalesce(p.is_active, true) = true
      and (p_school_id is null or sm.school_id = p_school_id)
      and (
        p_class_id is null
        or coalesce(
          nullif(to_jsonb(p)->>'class_id', ''),
          nullif(to_jsonb(sm)->>'class_id', '')
        )::uuid = p_class_id
      )
    order by p.id
  ),
  rows_agg as (
    select
      ss.student_id,
      ss.student_name,
      c.name as class_name,
      coalesce(lc.completed_tasks_count, 0) as completed_tasks_count,
      coalesce(nullif(lc.total_tasks_count, 0), v_total_tasks) as total_tasks_count,
      coalesce((
        select sum(tp.attempts_count)::integer
        from public.student_lab_task_progress tp
        where tp.student_id = ss.student_id and tp.lab_id = v_lab.id
      ), 0) as total_attempts_count,
      coalesce(lc.is_completed, false) as lab_completed,
      lc.completed_at as lab_completed_at
    from scoped_students ss
    left join public.classes c on c.id = ss.resolved_class_id
    left join public.student_lab_completion lc
      on lc.student_id = ss.student_id and lc.lab_id = v_lab.id
    order by ss.student_name asc
  )
  select
    count(*)::integer,
    count(*) filter (where lab_completed)::integer,
    coalesce(jsonb_agg(jsonb_build_object(
      'studentId', student_id,
      'studentName', student_name,
      'className', class_name,
      'completedTasksCount', completed_tasks_count,
      'totalTasksCount', total_tasks_count,
      'totalAttemptsCount', total_attempts_count,
      'labCompleted', lab_completed,
      'labCompletedAt', lab_completed_at
    )), '[]'::jsonb)
  into v_total_students, v_completed_students, v_students
  from rows_agg;

  return jsonb_build_object(
    'available', true,
    'chapterId', p_chapter_id,
    'simKey', v_lab.sim_key,
    'labTitle', v_lab.title,
    'totalStudents', v_total_students,
    'studentsCompletedLab', v_completed_students,
    'totalActiveTasks', v_total_tasks,
    'students', v_students
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. SUB-DISPATCHER public.ps_api_virtual_lab(...)
-- ----------------------------------------------------------------------------
create or replace function public.ps_api_virtual_lab(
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
  v_match text[];
  v_uid uuid;
  v_school_id uuid;
  v_chapter_id uuid;
  v_task_id uuid;
  v_class_id uuid;
  v_lab public.virtual_labs%rowtype;
  v_task public.virtual_lab_tasks%rowtype;
  v_tasks jsonb := '[]'::jsonb;
  v_progress_map jsonb := '{}'::jsonb;
  v_grade jsonb;
  v_is_correct boolean;
  v_attempts integer;
  v_status text;
  v_completed_at timestamptz;
  v_comp jsonb;
  v_clean_choices jsonb;
  v_order_idx integer;
  v_title text;
  v_instruction text;
  v_family text;
  v_hint text;
  v_explanation text;
  v_is_active boolean;
begin
  v_uid := auth.uid();

  -- A1. GET /student/chapters/:id/lab
  --     ANTI-BOCOR: TIDAK PERNAH mengirim expected_state, hint, atau explanation sebelum benar!
  v_match := regexp_match(v_path, '^/student/chapters/([^/]+)/lab$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    select * into v_lab
    from public.virtual_labs
    where chapter_id = v_chapter_id and is_active = true
    limit 1;

    if not found then
      return jsonb_build_object(
        'available', false,
        'reason', 'not_registered',
        'chapterId', v_chapter_id,
        'lab', null,
        'tasks', '[]'::jsonb,
        'progressByTaskId', '{}'::jsonb,
        'completedTasksCount', 0,
        'totalTasksCount', 0,
        'labCompleted', false,
        'labCompletedAt', null
      );
    end if;

    with visible_tasks as (
      select distinct on (t.order_index) t.*
      from public.virtual_lab_tasks t
      where t.lab_id = v_lab.id
        and t.is_active = true
        and (t.school_id is null or t.school_id = v_school_id)
      order by t.order_index asc, (t.school_id is not null) desc, t.updated_at desc
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', vt.id,
      'labId', vt.lab_id,
      'orderIndex', vt.order_index,
      'title', vt.title,
      'instruction', vt.instruction,
      'family', vt.family,
      'initialState', vt.initial_state,
      'choices', public.ps_vl_sanitize_choices(vt.choices),
      'isActive', vt.is_active
    ) order by vt.order_index asc), '[]'::jsonb)
    into v_tasks
    from visible_tasks vt;

    with visible_tasks as (
      select distinct on (t.order_index) t.id, t.explanation
      from public.virtual_lab_tasks t
      where t.lab_id = v_lab.id
        and t.is_active = true
        and (t.school_id is null or t.school_id = v_school_id)
      order by t.order_index asc, (t.school_id is not null) desc, t.updated_at desc
    )
    select coalesce(jsonb_object_agg(
      p.task_id::text,
      jsonb_build_object(
        'taskId', p.task_id,
        'status', p.status,
        'attemptsCount', p.attempts_count,
        'lastSubmittedState', p.last_submitted_state,
        'completedAt', case when p.status = 'correct' then p.completed_at else null end,
        'explanation', case when p.status = 'correct' then vt.explanation else null end,
        'updatedAt', p.updated_at
      )
    ), '{}'::jsonb)
    into v_progress_map
    from public.student_lab_task_progress p
    join visible_tasks vt on vt.id = p.task_id
    where p.student_id = v_uid and p.lab_id = v_lab.id;

    v_comp := public.ps_vl_recompute_completion(v_uid, v_school_id, v_lab.id, v_chapter_id);

    return jsonb_build_object(
      'available', true,
      'chapterId', v_chapter_id,
      'lab', jsonb_build_object(
        'id', v_lab.id,
        'chapterId', v_lab.chapter_id,
        'subject', v_lab.subject,
        'simKey', v_lab.sim_key,
        'family', v_lab.family,
        'title', v_lab.title,
        'shortGoal', v_lab.short_goal,
        'isActive', v_lab.is_active
      ),
      'tasks', v_tasks,
      'progressByTaskId', v_progress_map,
      'completedTasksCount', coalesce((v_comp->>'completedTasksCount')::integer, 0),
      'totalTasksCount', coalesce((v_comp->>'totalTasksCount')::integer, 0),
      'labCompleted', coalesce((v_comp->>'labCompleted')::boolean, false),
      'labCompletedAt', v_comp->'labCompletedAt'
    );
  end if;

  -- A2. POST /student/lab-tasks/:taskId/submit
  --     Penilaian 100% di server. Kunci tidak dikirim sebelum benar.
  v_match := regexp_match(v_path, '^/student/lab-tasks/([^/]+)/submit$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_task_id := public.ps_vl_parse_uuid(v_match[1], 'ID tugas lab');

    select * into v_task
    from public.virtual_lab_tasks
    where id = v_task_id
      and is_active = true
      and (school_id is null or school_id = v_school_id)
    limit 1;

    if not found then
      perform public.ps_vl_raise(404, 'Tugas laboratorium tidak ditemukan.');
    end if;

    v_grade := public.ps_vl_validate_and_grade(
      v_task.family,
      coalesce(v_body->'state', '{}'::jsonb),
      v_task.expected_state
    );
    v_is_correct := coalesce((v_grade->>'isCorrect')::boolean, false);
    v_status := case when v_is_correct then 'correct' else 'wrong' end;

    insert into public.student_lab_task_progress (
      student_id, school_id, lab_id, task_id, chapter_id,
      status, attempts_count, last_submitted_state, completed_at, updated_at
    )
    values (
      v_uid, v_school_id, v_task.lab_id, v_task.id, v_task.chapter_id,
      v_status, 1, v_grade->'cleanState',
      case when v_is_correct then now() else null end,
      now()
    )
    on conflict (student_id, task_id) do update set
      school_id = excluded.school_id,
      -- Jangan menurunkan status jika siswa sebelumnya sudah benar
      status = case
        when public.student_lab_task_progress.status = 'correct' then 'correct'
        else excluded.status
      end,
      attempts_count = public.student_lab_task_progress.attempts_count + 1,
      last_submitted_state = excluded.last_submitted_state,
      completed_at = case
        when public.student_lab_task_progress.status = 'correct' then public.student_lab_task_progress.completed_at
        when excluded.status = 'correct' then now()
        else null
      end,
      updated_at = now()
    returning attempts_count, completed_at into v_attempts, v_completed_at;

    v_comp := public.ps_vl_recompute_completion(v_uid, v_school_id, v_task.lab_id, v_task.chapter_id);

    -- Catatan lencana: sengaja mengembalikan [] karena belum ada lencana khusus lab
    -- di tabel public.badges yang terverifikasi; tidak mengarang nama/syarat lencana baru.
    return jsonb_build_object(
      'taskId', v_task.id,
      'isCorrect', v_is_correct,
      'status', v_status,
      'attemptsCount', v_attempts,
      'feedback', v_grade->>'feedback',
      'hint', case when v_is_correct then null else v_task.hint end,
      'explanation', case when v_is_correct then v_task.explanation else null end,
      'completedAt', case when v_is_correct then v_completed_at else null end,
      'completedTasksCount', coalesce((v_comp->>'completedTasksCount')::integer, 0),
      'totalTasksCount', coalesce((v_comp->>'totalTasksCount')::integer, 0),
      'labCompleted', coalesce((v_comp->>'labCompleted')::boolean, false),
      'labCompletedAt', v_comp->'labCompletedAt',
      'newlyUnlockedBadges', '[]'::jsonb
    );
  end if;

  -- B1. GET /admin/chapters/:id/lab-tasks
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/lab-tasks$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    select * into v_lab from public.virtual_labs where chapter_id = v_chapter_id limit 1;
    if not found then
      return jsonb_build_object('lab', null, 'tasks', '[]'::jsonb);
    end if;

    select coalesce(jsonb_agg(public.ps_vl_managed_task_json(t) order by t.order_index asc, t.created_at asc), '[]'::jsonb)
    into v_tasks
    from public.virtual_lab_tasks t
    where t.chapter_id = v_chapter_id;

    return jsonb_build_object(
      'lab', jsonb_build_object(
        'id', v_lab.id,
        'chapterId', v_lab.chapter_id,
        'simKey', v_lab.sim_key,
        'family', v_lab.family,
        'title', v_lab.title,
        'shortGoal', v_lab.short_goal,
        'isActive', v_lab.is_active
      ),
      'tasks', v_tasks
    );
  end if;

  -- B2. POST /admin/chapters/:id/lab-tasks (tugas global pusat)
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/lab-tasks$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    select * into v_lab from public.virtual_labs where chapter_id = v_chapter_id limit 1;
    if not found then
      perform public.ps_vl_raise(404, 'Laboratorium belum terdaftar untuk bab ini.');
    end if;

    v_order_idx := greatest(1, coalesce((v_body->>'orderIndex')::integer, 1));
    v_title := trim(coalesce(v_body->>'title', ''));
    v_instruction := trim(coalesce(v_body->>'instruction', ''));
    v_family := trim(coalesce(v_body->>'family', v_lab.family));
    v_hint := nullif(trim(coalesce(v_body->>'hint', '')), '');
    v_explanation := trim(coalesce(v_body->>'explanation', ''));
    v_is_active := coalesce((v_body->>'isActive')::boolean, true);
    v_clean_choices := public.ps_vl_sanitize_choices(v_body->'choices');

    if v_title = '' or v_instruction = '' or v_explanation = '' then
      perform public.ps_vl_raise(400, 'Judul, instruksi, dan pembahasan wajib diisi.');
    end if;

    insert into public.virtual_lab_tasks (
      lab_id, chapter_id, school_id, order_index, title, instruction, family,
      initial_state, choices, expected_state, hint, explanation, is_active, created_by
    )
    values (
      v_lab.id, v_chapter_id, null, v_order_idx, v_title, v_instruction, v_family,
      coalesce(v_body->'initialState', '{}'::jsonb),
      v_clean_choices,
      coalesce(v_body->'expectedState', '{}'::jsonb),
      v_hint, v_explanation, v_is_active, v_uid
    )
    returning * into v_task;

    return jsonb_build_object('task', public.ps_vl_managed_task_json(v_task));
  end if;

  -- B3. PATCH /admin/lab-tasks/:taskId
  v_match := regexp_match(v_path, '^/admin/lab-tasks/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_task_id := public.ps_vl_parse_uuid(v_match[1], 'ID tugas lab');

    select * into v_task from public.virtual_lab_tasks where id = v_task_id limit 1;
    if not found then
      perform public.ps_vl_raise(404, 'Tugas laboratorium tidak ditemukan.');
    end if;

    update public.virtual_lab_tasks set
      order_index = case when v_body ? 'orderIndex' then greatest(1, (v_body->>'orderIndex')::integer) else order_index end,
      title = case when v_body ? 'title' then trim(v_body->>'title') else title end,
      instruction = case when v_body ? 'instruction' then trim(v_body->>'instruction') else instruction end,
      family = case when v_body ? 'family' then trim(v_body->>'family') else family end,
      initial_state = case when v_body ? 'initialState' then coalesce(v_body->'initialState', '{}'::jsonb) else initial_state end,
      choices = case when v_body ? 'choices' then public.ps_vl_sanitize_choices(v_body->'choices') else choices end,
      expected_state = case when v_body ? 'expectedState' then coalesce(v_body->'expectedState', '{}'::jsonb) else expected_state end,
      hint = case when v_body ? 'hint' then nullif(trim(coalesce(v_body->>'hint', '')), '') else hint end,
      explanation = case when v_body ? 'explanation' then trim(v_body->>'explanation') else explanation end,
      is_active = case when v_body ? 'isActive' then coalesce((v_body->>'isActive')::boolean, true) else is_active end,
      updated_at = now()
    where id = v_task_id
    returning * into v_task;

    return jsonb_build_object('task', public.ps_vl_managed_task_json(v_task));
  end if;

  -- B4. DELETE /admin/lab-tasks/:taskId (nonaktifkan)
  v_match := regexp_match(v_path, '^/admin/lab-tasks/([^/]+)$');
  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_task_id := public.ps_vl_parse_uuid(v_match[1], 'ID tugas lab');

    update public.virtual_lab_tasks
    set is_active = false, updated_at = now()
    where id = v_task_id;

    return jsonb_build_object('ok', true);
  end if;

  -- B5. GET /admin/chapters/:id/lab-summary
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/lab-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');
    if nullif(trim(coalesce(v_query->>'classId', '')), '') is not null then
      v_class_id := public.ps_vl_parse_uuid(v_query->>'classId', 'ID kelas');
    else
      v_class_id := null;
    end if;
    return public.ps_vl_build_summary(v_chapter_id, null, v_class_id);
  end if;

  -- C1. GET /teacher/chapters/:id/lab-tasks (melihat global + sekolahnya)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/lab-tasks$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    select * into v_lab from public.virtual_labs where chapter_id = v_chapter_id limit 1;
    if not found then
      return jsonb_build_object('lab', null, 'tasks', '[]'::jsonb);
    end if;

    select coalesce(jsonb_agg(public.ps_vl_managed_task_json(t) order by t.order_index asc, (t.school_id is not null) desc), '[]'::jsonb)
    into v_tasks
    from public.virtual_lab_tasks t
    where t.chapter_id = v_chapter_id
      and (t.school_id is null or t.school_id = v_school_id);

    return jsonb_build_object(
      'lab', jsonb_build_object(
        'id', v_lab.id,
        'chapterId', v_lab.chapter_id,
        'simKey', v_lab.sim_key,
        'family', v_lab.family,
        'title', v_lab.title,
        'shortGoal', v_lab.short_goal,
        'isActive', v_lab.is_active
      ),
      'tasks', v_tasks
    );
  end if;

  -- C2. POST /teacher/chapters/:id/lab-tasks (school_id dipaksa dari server)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/lab-tasks$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    select * into v_lab from public.virtual_labs where chapter_id = v_chapter_id limit 1;
    if not found then
      perform public.ps_vl_raise(404, 'Laboratorium belum terdaftar untuk bab ini.');
    end if;

    v_order_idx := greatest(1, coalesce((v_body->>'orderIndex')::integer, 1));
    v_title := trim(coalesce(v_body->>'title', ''));
    v_instruction := trim(coalesce(v_body->>'instruction', ''));
    v_family := trim(coalesce(v_body->>'family', v_lab.family));
    v_hint := nullif(trim(coalesce(v_body->>'hint', '')), '');
    v_explanation := trim(coalesce(v_body->>'explanation', ''));
    v_is_active := coalesce((v_body->>'isActive')::boolean, true);
    v_clean_choices := public.ps_vl_sanitize_choices(v_body->'choices');

    if v_title = '' or v_instruction = '' or v_explanation = '' then
      perform public.ps_vl_raise(400, 'Judul, instruksi, dan pembahasan wajib diisi.');
    end if;

    insert into public.virtual_lab_tasks (
      lab_id, chapter_id, school_id, order_index, title, instruction, family,
      initial_state, choices, expected_state, hint, explanation, is_active, created_by
    )
    values (
      v_lab.id, v_chapter_id, v_school_id, v_order_idx, v_title, v_instruction, v_family,
      coalesce(v_body->'initialState', '{}'::jsonb),
      v_clean_choices,
      coalesce(v_body->'expectedState', '{}'::jsonb),
      v_hint, v_explanation, v_is_active, v_uid
    )
    returning * into v_task;

    return jsonb_build_object('task', public.ps_vl_managed_task_json(v_task));
  end if;

  -- C3. PATCH /teacher/lab-tasks/:taskId (hanya milik sekolahnya)
  v_match := regexp_match(v_path, '^/teacher/lab-tasks/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_task_id := public.ps_vl_parse_uuid(v_match[1], 'ID tugas lab');

    select * into v_task from public.virtual_lab_tasks where id = v_task_id limit 1;
    if not found then
      perform public.ps_vl_raise(404, 'Tugas laboratorium tidak ditemukan.');
    end if;
    if v_task.school_id is distinct from v_school_id then
      perform public.ps_vl_raise(403, 'Guru hanya dapat mengubah tugas khusus sekolahnya sendiri.');
    end if;

    update public.virtual_lab_tasks set
      order_index = case when v_body ? 'orderIndex' then greatest(1, (v_body->>'orderIndex')::integer) else order_index end,
      title = case when v_body ? 'title' then trim(v_body->>'title') else title end,
      instruction = case when v_body ? 'instruction' then trim(v_body->>'instruction') else instruction end,
      family = case when v_body ? 'family' then trim(v_body->>'family') else family end,
      initial_state = case when v_body ? 'initialState' then coalesce(v_body->'initialState', '{}'::jsonb) else initial_state end,
      choices = case when v_body ? 'choices' then public.ps_vl_sanitize_choices(v_body->'choices') else choices end,
      expected_state = case when v_body ? 'expectedState' then coalesce(v_body->'expectedState', '{}'::jsonb) else expected_state end,
      hint = case when v_body ? 'hint' then nullif(trim(coalesce(v_body->>'hint', '')), '') else hint end,
      explanation = case when v_body ? 'explanation' then trim(v_body->>'explanation') else explanation end,
      is_active = case when v_body ? 'isActive' then coalesce((v_body->>'isActive')::boolean, true) else is_active end,
      updated_at = now()
    where id = v_task_id and school_id = v_school_id
    returning * into v_task;

    return jsonb_build_object('task', public.ps_vl_managed_task_json(v_task));
  end if;

  -- C4. DELETE /teacher/lab-tasks/:taskId (hanya milik sekolahnya)
  v_match := regexp_match(v_path, '^/teacher/lab-tasks/([^/]+)$');
  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_task_id := public.ps_vl_parse_uuid(v_match[1], 'ID tugas lab');

    select * into v_task from public.virtual_lab_tasks where id = v_task_id limit 1;
    if not found then
      perform public.ps_vl_raise(404, 'Tugas laboratorium tidak ditemukan.');
    end if;
    if v_task.school_id is distinct from v_school_id then
      perform public.ps_vl_raise(403, 'Guru hanya dapat menonaktifkan tugas khusus sekolahnya sendiri.');
    end if;

    update public.virtual_lab_tasks
    set is_active = false, updated_at = now()
    where id = v_task_id and school_id = v_school_id;

    return jsonb_build_object('ok', true);
  end if;

  -- C5. GET /teacher/chapters/:id/lab-summary (hanya siswa sekolahnya)
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/lab-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_school_id := public.ps_vl_caller_school_id(v_uid);
    perform public.ps_vl_reject_school_spoof(v_school_id, v_query, v_body);
    v_chapter_id := public.ps_vl_parse_uuid(v_match[1], 'ID bab');

    if nullif(trim(coalesce(v_query->>'classId', '')), '') is not null then
      v_class_id := public.ps_vl_parse_uuid(v_query->>'classId', 'ID kelas');
      if not exists (
        select 1 from public.classes c where c.id = v_class_id and c.school_id = v_school_id
      ) then
        perform public.ps_vl_raise(403, 'Kelas tersebut tidak berada di sekolah Anda.');
      end if;
    else
      v_class_id := null;
    end if;

    return public.ps_vl_build_summary(v_chapter_id, v_school_id, v_class_id);
  end if;

  return null;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. HAK EKSEKUSI KETAT: helper & sub-dispatcher TIDAK boleh dipanggil langsung
-- ----------------------------------------------------------------------------
revoke all on function public.ps_vl_raise(integer, text, text) from public, anon, authenticated;
revoke all on function public.ps_vl_parse_uuid(text, text) from public, anon, authenticated;
revoke all on function public.ps_vl_caller_school_id(uuid) from public, anon, authenticated;
revoke all on function public.ps_vl_reject_school_spoof(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ps_vl_sanitize_choices(jsonb) from public, anon, authenticated;
revoke all on function public.ps_vl_validate_and_grade(text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ps_vl_recompute_completion(uuid, uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.ps_vl_managed_task_json(public.virtual_lab_tasks) from public, anon, authenticated;
revoke all on function public.ps_vl_build_summary(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.ps_api_virtual_lab(text, text, jsonb, jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. DEFINISI LENGKAP public.ps_api(...) — delegasi eksplisit berurutan:
--    ps_api_auth -> ps_api_admin -> ps_api_teacher -> ps_api_student
--    -> ps_api_interactive -> ps_api_virtual_lab -> 404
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

  v_res := public.ps_api_interactive(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_virtual_lab(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  perform public.ps_err(404, 'Endpoint tidak ditemukan.');
  return null;
end;
$$;

revoke all on function public.ps_api(text, text, jsonb, jsonb) from public;
grant execute on function public.ps_api(text, text, jsonb, jsonb) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. SEED IDEMPOTEN HANYA 2 LAB CONTOH (MTK BAB 1 & IPAS BAB 4)
--    Mencari chapter_id asli berdasarkan judul/urutan bab.
--    Tidak menyentuh materi, soal, video, checkpoint, atau lencana.
-- ----------------------------------------------------------------------------
do $$
declare
  v_mtk_ch_id uuid;
  v_ipas_ch_id uuid;
  v_lab_id uuid;
begin
  -- Cari Matematika Bab 1 Pecahan Senilai
  select ch.id into v_mtk_ch_id
  from public.chapters ch
  where lower(ch.title) like '%pecahan senilai%'
     or (ch.order_index = 1 and exists (
          select 1 from public.subjects s
          where s.id = ch.subject_id
            and lower(coalesce(to_jsonb(s)->>'key', to_jsonb(s)->>'code', to_jsonb(s)->>'name', '')) like '%matematika%'
        ))
  order by (lower(ch.title) like '%pecahan senilai%') desc, ch.order_index asc
  limit 1;

  if v_mtk_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (
      v_mtk_ch_id,
      'matematika',
      'mtk_bab1_pecahan_senilai',
      'A',
      'Lab Pecahan Senilai',
      'Potong, arsir, dan gabungkan batang untuk memahami pecahan yang nilainya sama.',
      true
    )
    on conflict (sim_key) do nothing;

    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab1_pecahan_senilai';

    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_mtk_ch_id, null, 1,
        'Potong 1/2 menjadi 4 bagian',
        'Arsir 1/2 batang pecahan, lalu potong menjadi 4 bagian sama besar. Pecahan terarsir sekarang berapa?',
        'A',
        '{"family":"A","parts":2,"shadedCount":0,"shadedIndices":[],"combinedMode":false,"hasCut":false}'::jsonb,
        '[]'::jsonb,
        '{"family":"A","parts":4,"shadedCount":2,"requireCut":true}'::jsonb,
        'Mulai dari 2 bagian, arsir setengahnya, lalu pilih tombol 4 bagian.',
        'Ketika batang 1/2 dipotong menjadi 4 bagian sama besar, bagian yang terarsir terbagi menjadi 2 potongan, jadi nilainya sama dengan 2/4.',
        true
      ) on conflict do nothing;

      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_mtk_ch_id, null, 2,
        'Buat pecahan senilai 2/3',
        'Atur batang menjadi 6 bagian sama besar, lalu arsir supaya nilainya sama dengan 2/3.',
        'A',
        '{"family":"A","parts":2,"shadedCount":0,"shadedIndices":[],"combinedMode":false,"hasCut":false}'::jsonb,
        '[]'::jsonb,
        '{"family":"A","parts":6,"shadedCount":4}'::jsonb,
        'Pembilang dan penyebut 2/3 sama-sama dikali 2 untuk mendapat penyebut 6.',
        'Karena 2/3 dikali 2/2 menjadi 4/6, mengarsir 4 dari 6 bagian memiliki besar yang sama persis dengan 2/3.',
        true
      ) on conflict do nothing;

      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_mtk_ch_id, null, 3,
        'Sederhanakan 6/8',
        'Batang sedang menunjukkan 6/8. Tekan tombol Gabungkan supaya potongan menjadi pecahan yang lebih sederhana.',
        'A',
        '{"family":"A","parts":8,"shadedCount":6,"shadedIndices":[0,1,2,3,4,5],"combinedMode":false,"hasCut":false}'::jsonb,
        '[]'::jsonb,
        '{"family":"A","parts":4,"shadedCount":3,"requireCombined":true}'::jsonb,
        'Coba gunakan tombol Gabungkan di bawah batang agar pasangan potongan menyatu.',
        'Dengan menggabungkan setiap 2 bagian dari 8 bagian, kita membagi pembilang dan penyebut dengan 2: 6/8 menjadi 3/4.',
        true
      ) on conflict do nothing;
    end if;
  else
    raise notice 'NOTICE: Bab Matematika Bab 1 (Pecahan Senilai) tidak ditemukan otomatis. Silakan periksa chapter_id lalu masukkan manual.';
  end if;

  -- Cari IPAS Bab 4 Proses Perubahan Wujud Zat
  select ch.id into v_ipas_ch_id
  from public.chapters ch
  where lower(ch.title) like '%perubahan wujud%'
     or (ch.order_index = 4 and exists (
          select 1 from public.subjects s
          where s.id = ch.subject_id
            and lower(coalesce(to_jsonb(s)->>'key', to_jsonb(s)->>'code', to_jsonb(s)->>'name', '')) like '%ipa%'
        ))
  order by (lower(ch.title) like '%perubahan wujud%') desc, ch.order_index asc
  limit 1;

  if v_ipas_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (
      v_ipas_ch_id,
      'ipas',
      'ipas_bab4_perubahan_wujud',
      'B/E',
      'Lab Perubahan Wujud Zat',
      'Ubah suhu dan amati es, air, uap, serta kapur barus berubah wujud.',
      true
    )
    on conflict (sim_key) do nothing;

    select id into v_lab_id from public.virtual_labs where sim_key = 'ipas_bab4_perubahan_wujud';

    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_ipas_ch_id, null, 1,
        'Panaskan es sampai mencair',
        'Panaskan es batu di dalam wadah sampai berubah menjadi air cair, lalu pilih nama peristiwanya.',
        'B/E',
        '{"family":"B/E","temperatureC":-5,"phase":"padat","eventCard":"es_air","heatedOrCooled":false,"condensationObserved":false,"sublimationDays":0,"selectedChoiceKey":null}'::jsonb,
        '[{"key":"mencair","label":"Mencair"},{"key":"membeku","label":"Membeku"},{"key":"menguap","label":"Menguap"},{"key":"mengembun","label":"Mengembun"}]'::jsonb,
        '{"family":"B/E","requiredEventCard":"es_air","requiredPhase":"cair","minTempC":1,"maxTempC":99,"requiredEventKey":"mencair"}'::jsonb,
        'Geser suhu ke atas 0°C sampai es berubah menjadi air, lalu pilih nama peristiwa dari padat ke cair.',
        'Es (padat) yang dipanaskan di atas 0°C berubah menjadi air (cair). Peristiwa perubahan wujud dari padat menjadi cair disebut mencair.',
        true
      ) on conflict do nothing;

      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_ipas_ch_id, null, 2,
        'Dinginkan uap pada tutup dingin',
        'Pada kartu Tutup Dingin, dinginkan uap panas sampai muncul titik-titik air di tutup, lalu pilih nama peristiwanya.',
        'B/E',
        '{"family":"B/E","temperatureC":105,"phase":"gas","eventCard":"tutup_dingin","heatedOrCooled":false,"condensationObserved":false,"sublimationDays":0,"selectedChoiceKey":null}'::jsonb,
        '[{"key":"menguap","label":"Menguap"},{"key":"mengembun","label":"Mengembun"},{"key":"membeku","label":"Membeku"},{"key":"menyublim","label":"Menyublim"}]'::jsonb,
        '{"family":"B/E","requiredEventCard":"tutup_dingin","requireCondensation":true,"maxTempC":99,"requiredEventKey":"mengembun"}'::jsonb,
        'Tekan tombol Dinginkan sampai suhu turun di bawah 100°C dan titik air terlihat di tutup dingin.',
        'Saat uap air (gas) menyentuh permukaan dingin dan suhunya turun, uap berubah menjadi titik air (cair). Peristiwa ini disebut mengembun.',
        true
      ) on conflict do nothing;

      insert into public.virtual_lab_tasks (
        lab_id, chapter_id, school_id, order_index, title, instruction, family,
        initial_state, choices, expected_state, hint, explanation, is_active
      ) values (
        v_lab_id, v_ipas_ch_id, null, 3,
        'Kapur barus habis tanpa meleleh',
        'Amati kartu Kapur Barus dengan menggeser waktu didiamkan, lalu pilih penjelasan yang paling tepat mengapa kapur barus lama-lama habis tanpa menjadi cairan.',
        'B/E',
        '{"family":"B/E","temperatureC":25,"phase":"padat","eventCard":"kapur_barus","heatedOrCooled":false,"condensationObserved":false,"sublimationDays":0,"selectedChoiceKey":null}'::jsonb,
        '[{"key":"mencair_dulu","label":"Kapur barus meleleh dulu menjadi air lalu menghilang"},{"key":"padat_ke_gas","label":"Kapur barus berubah langsung dari padat menjadi gas (menyublim)"},{"key":"mengembun_udara","label":"Uap di udara berubah menjadi kapur barus padat"},{"key":"membeku_di_cawan","label":"Kapur barus membeku karena suhu kamar sangat dingin"}]'::jsonb,
        '{"family":"B/E","requiredEventCard":"kapur_barus","requiredEventKey":"padat_ke_gas"}'::jsonb,
        'Perhatikan bahwa tidak ada air atau lelehan di cawan meskipun kapur barus makin kecil.',
        'Kapur barus mengalami menyublim, yaitu perubahan wujud langsung dari zat padat menjadi gas tanpa melewati wujud cair.',
        true
      ) on conflict do nothing;
    end if;
  else
    raise notice 'NOTICE: Bab IPAS Bab 4 (Proses Perubahan Wujud Zat) tidak ditemukan otomatis. Silakan periksa chapter_id lalu masukkan manual.';
  end if;
end $$;

commit;

-- ============================================================================
-- 7. QUERY VERIFIKASI (Jalankan terpisah di SQL Editor sesudah commit)
-- ============================================================================
/*
-- A. Cek 4 tabel baru & status RLS aktif
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('virtual_labs', 'virtual_lab_tasks', 'student_lab_task_progress', 'student_lab_completion')
order by relname;

-- B. Cek lab & jumlah tugas contoh yang berhasil terdaftar
select vl.sim_key, vl.subject, vl.family, ch.order_index as bab, ch.title as judul_bab,
       count(t.id) filter (where t.is_active) as jumlah_tugas_aktif
from public.virtual_labs vl
join public.chapters ch on ch.id = vl.chapter_id
left join public.virtual_lab_tasks t on t.lab_id = vl.id
group by vl.sim_key, vl.subject, vl.family, ch.order_index, ch.title
order by vl.subject, ch.order_index;

-- C. Cek fungsi sub-dispatcher TIDAK bisa dipanggil langsung oleh anon/authenticated
select routine_name, grantee, privilege_type
from information_schema.role_routine_grants
where routine_schema = 'public'
  and routine_name in ('ps_api', 'ps_api_virtual_lab', 'ps_vl_validate_and_grade')
order by routine_name, grantee;

-- D. Cek apakah sudah ada lencana terkait laboratorium di tabel badges yang sudah ada
select id, code, name, criteria_text
from public.badges
where lower(coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(criteria_text, ''))
      ~ '(lab|laboratorium|percobaan|eksperimen|simulasi)';
*/
