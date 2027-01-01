-- ============================================================================
-- PAKET SINAU TRIMAPEL — KOMIK INTERAKTIF BAHASA INDONESIA (TAHAP 6 / FONDASI)
-- ============================================================================
-- Cakupan:
--   1. Lima tabel baru (RLS deny-by-default, revoke akses langsung publik):
--        - public.interactive_comics
--        - public.comic_panels
--        - public.comic_interactions
--        - public.student_comic_progress
--        - public.student_comic_interaction_progress
--   2. Fungsi helper internal + sub-dispatcher public.ps_api_comic(...)
--      (SECURITY DEFINER, revoke execute dari public, anon, authenticated).
--   3. Definisi lengkap public.ps_api(...) TANPA regexp patch:
--      ps_api_auth -> ps_api_admin -> ps_api_teacher -> ps_api_student
--      -> ps_api_interactive -> ps_api_virtual_lab -> ps_api_comic -> 404.
--   4. Seed idempoten HANYA contoh Bahasa Indonesia Bab 1:
--      comic_key = 'bindo_bab1_komik_kosakata' (8 panel, 3 titik interaktif).
--      Pencarian chapter_id WAJIB menyaring is_published = true dan berhenti
--      dengan pesan jelas bila jumlah bab terbit yang cocok bukan tepat 1.
--   5. Tidak ada DROP TABLE, DELETE FROM, TRUNCATE, ataupun lencana baru.
--   6. Tidak mengubah data bab, soal, video, checkpoint, lab, akun, atau nilai.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD PRASYARAT
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.chapters') is null
     or to_regclass('public.subjects') is null
     or to_regclass('public.profiles') is null
     or to_regclass('public.school_memberships') is null
     or to_regclass('public.user_roles') is null then
    raise exception 'GUARD_FAILED: Tabel inti (chapters/subjects/profiles/school_memberships/user_roles) belum lengkap.';
  end if;

  if to_regprocedure('public.ps_require(text[])') is null then
    raise exception 'GUARD_FAILED: Helper public.ps_require(text[]) belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api_interactive(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Sub-dispatcher public.ps_api_interactive belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api_virtual_lab(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Sub-dispatcher public.ps_api_virtual_lab belum ditemukan.';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. TABEL BARU (RLS DENY-BY-DEFAULT; AKSES HANYA MELALUI RPC)
-- ----------------------------------------------------------------------------
create table if not exists public.interactive_comics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  school_id uuid null references public.schools(id) on delete cascade,
  comic_key text not null unique,
  title text not null,
  summary text not null default '',
  is_active boolean not null default true,
  created_by uuid null references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_interactive_comics_chapter_school
  on public.interactive_comics (chapter_id, school_id, is_active);

create table if not exists public.comic_panels (
  id uuid primary key default gen_random_uuid(),
  comic_id uuid not null references public.interactive_comics(id) on delete cascade,
  order_index integer not null check (order_index >= 1 and order_index <= 20),
  scene_key text not null,
  title text not null default '',
  narration text null,
  closing_narration text null,
  sound_text text null,
  dialogue jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (comic_id, order_index)
);

create index if not exists idx_comic_panels_comic_order
  on public.comic_panels (comic_id, order_index, is_active);

create table if not exists public.comic_interactions (
  id uuid primary key default gen_random_uuid(),
  comic_id uuid not null references public.interactive_comics(id) on delete cascade,
  after_panel_order integer not null check (after_panel_order >= 1 and after_panel_order <= 20),
  order_index integer not null check (order_index >= 1 and order_index <= 10),
  interaction_type text not null default 'single_choice'
    check (interaction_type in ('single_choice')),
  prompt_character text not null default 'sasa'
    check (prompt_character in ('sasa', 'dika', 'kiko', 'pedagang', 'dokter')),
  prompt_expression text not null default 'berpikir'
    check (prompt_expression in ('senang', 'bingung', 'kaget', 'berpikir', 'bangga')),
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_option_key text not null,
  hint text not null default '',
  explanation text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (comic_id, order_index)
);

create index if not exists idx_comic_interactions_comic_order
  on public.comic_interactions (comic_id, after_panel_order, order_index, is_active);

create table if not exists public.student_comic_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  comic_id uuid not null references public.interactive_comics(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  last_panel_order integer not null default 1 check (last_panel_order >= 1),
  max_panel_order integer not null default 1 check (max_panel_order >= 1),
  completed boolean not null default false,
  completed_at timestamptz null,
  updated_at timestamptz not null default now(),
  unique (student_id, comic_id)
);

create index if not exists idx_student_comic_progress_school_comic
  on public.student_comic_progress (school_id, comic_id, student_id);

create table if not exists public.student_comic_interaction_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  interaction_id uuid not null references public.comic_interactions(id) on delete cascade,
  comic_id uuid not null references public.interactive_comics(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  status text not null check (status in ('correct', 'wrong', 'skipped')),
  attempts_count integer not null default 0 check (attempts_count >= 0),
  last_option_key text null,
  answered_at timestamptz null,
  updated_at timestamptz not null default now(),
  unique (student_id, interaction_id)
);

create index if not exists idx_student_comic_inter_progress_school_comic
  on public.student_comic_interaction_progress (school_id, comic_id, interaction_id, status);

-- RLS deny-by-default & revoke akses langsung klien
alter table public.interactive_comics enable row level security;
alter table public.comic_panels enable row level security;
alter table public.comic_interactions enable row level security;
alter table public.student_comic_progress enable row level security;
alter table public.student_comic_interaction_progress enable row level security;

revoke all on table public.interactive_comics from public, anon, authenticated;
revoke all on table public.comic_panels from public, anon, authenticated;
revoke all on table public.comic_interactions from public, anon, authenticated;
revoke all on table public.student_comic_progress from public, anon, authenticated;
revoke all on table public.student_comic_interaction_progress from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. HELPER INTERNAL KOMIK (SECURITY DEFINER, REVOKE EXECUTE PUBLIK)
-- ----------------------------------------------------------------------------
create or replace function public.ps_cm_raise(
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

create or replace function public.ps_cm_parse_uuid(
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
    perform public.ps_cm_raise(400, format('ID %s tidak valid.', p_label), 'INVALID_UUID');
  end if;
  return v_clean::uuid;
end;
$$;

create or replace function public.ps_cm_caller_school_id(p_user_id uuid)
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

create or replace function public.ps_cm_reject_school_spoof(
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
        perform public.ps_cm_raise(403, 'Akses lintas sekolah ditolak.', 'CROSS_SCHOOL_FORBIDDEN');
      end if;
    end if;
  end loop;
end;
$$;

create or replace function public.ps_cm_validate_options(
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
  v_keys text[] := array[]::text[];
  v_labels text[] := array[]::text[];
  v_out jsonb := '[]'::jsonb;
  v_match_count integer := 0;
  v_norm_correct text := lower(trim(coalesce(p_correct_key, '')));
begin
  if p_options is null or jsonb_typeof(p_options) <> 'array' then
    perform public.ps_cm_raise(400, 'Pilihan jawaban harus berupa daftar.', 'INVALID_OPTIONS');
  end if;
  if jsonb_array_length(p_options) < 3 then
    perform public.ps_cm_raise(400, 'Setiap titik interaktif minimal memiliki 3 pilihan jawaban.', 'INVALID_OPTIONS');
  end if;
  if v_norm_correct = '' then
    perform public.ps_cm_raise(400, 'Kunci jawaban wajib dipilih.', 'INVALID_KEY');
  end if;

  for v_elem in select * from jsonb_array_elements(p_options) loop
    v_key := lower(trim(coalesce(v_elem->>'key', '')));
    v_label := trim(coalesce(v_elem->>'label', ''));
    if v_key = '' or v_label = '' then
      perform public.ps_cm_raise(400, 'Kode dan teks pilihan tidak boleh kosong.', 'INVALID_OPTIONS');
    end if;
    if v_key = any(v_keys) then
      perform public.ps_cm_raise(400, format('Kode pilihan duplikat: %s.', v_key), 'DUPLICATE_OPTION');
    end if;
    if lower(v_label) = any(v_labels) then
      perform public.ps_cm_raise(400, format('Teks pilihan duplikat: %s.', v_label), 'DUPLICATE_OPTION');
    end if;
    v_keys := array_append(v_keys, v_key);
    v_labels := array_append(v_labels, lower(v_label));
    if v_key = v_norm_correct then
      v_match_count := v_match_count + 1;
    end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object('key', v_key, 'label', v_label));
  end loop;

  if v_match_count <> 1 then
    perform public.ps_cm_raise(400, 'Kunci jawaban harus cocok tepat satu pilihan yang tersedia.', 'INVALID_KEY');
  end if;

  return v_out;
end;
$$;

create or replace function public.ps_cm_resolve_comic_for_student(
  p_chapter_id uuid,
  p_school_id uuid
)
returns public.interactive_comics
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select ic.*
  from public.interactive_comics ic
  where ic.chapter_id = p_chapter_id
    and ic.is_active = true
    and (ic.school_id = p_school_id or ic.school_id is null)
  order by case when ic.school_id = p_school_id then 0 else 1 end, ic.updated_at desc
  limit 1;
$$;

create or replace function public.ps_cm_bundle_json(p_comic_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_comic public.interactive_comics;
  v_panels jsonb;
  v_inters jsonb;
begin
  select * into v_comic from public.interactive_comics where id = p_comic_id;
  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', p.id,
      'comicId', p.comic_id,
      'orderIndex', p.order_index,
      'sceneKey', p.scene_key,
      'title', p.title,
      'narration', p.narration,
      'closingNarration', p.closing_narration,
      'soundText', p.sound_text,
      'dialogue', p.dialogue,
      'isActive', p.is_active
    ) order by p.order_index
  ), '[]'::jsonb)
  into v_panels
  from public.comic_panels p
  where p.comic_id = p_comic_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', i.id,
      'comicId', i.comic_id,
      'afterPanelOrder', i.after_panel_order,
      'orderIndex', i.order_index,
      'interactionType', i.interaction_type,
      'promptCharacter', i.prompt_character,
      'promptExpression', i.prompt_expression,
      'question', i.question,
      'options', i.options,
      'correctOptionKey', i.correct_option_key,
      'hint', i.hint,
      'explanation', i.explanation,
      'isActive', i.is_active
    ) order by i.after_panel_order, i.order_index
  ), '[]'::jsonb)
  into v_inters
  from public.comic_interactions i
  where i.comic_id = p_comic_id;

  return jsonb_build_object(
    'comic', jsonb_build_object(
      'id', v_comic.id,
      'chapterId', v_comic.chapter_id,
      'schoolId', v_comic.school_id,
      'comicKey', v_comic.comic_key,
      'title', v_comic.title,
      'summary', v_comic.summary,
      'isActive', v_comic.is_active
    ),
    'panels', v_panels,
    'interactions', v_inters
  );
end;
$$;

create or replace function public.ps_cm_recompute_progress(
  p_student_id uuid,
  p_comic_id uuid,
  p_school_id uuid,
  p_last_panel_order integer default null
)
returns public.student_comic_progress
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total_panels integer;
  v_total_inters integer;
  v_mastered integer;
  v_cur public.student_comic_progress;
  v_next_last integer;
  v_next_max integer;
  v_done boolean;
begin
  select count(*)::integer into v_total_panels
  from public.comic_panels
  where comic_id = p_comic_id and is_active = true;

  select count(*)::integer into v_total_inters
  from public.comic_interactions
  where comic_id = p_comic_id and is_active = true;

  select count(*)::integer into v_mastered
  from public.student_comic_interaction_progress ip
  join public.comic_interactions ci on ci.id = ip.interaction_id and ci.is_active = true
  where ip.student_id = p_student_id
    and ip.comic_id = p_comic_id
    and ip.school_id = p_school_id
    and ip.status = 'correct';

  select * into v_cur
  from public.student_comic_progress
  where student_id = p_student_id and comic_id = p_comic_id;

  v_next_last := greatest(1, least(greatest(1, v_total_panels), coalesce(p_last_panel_order, v_cur.last_panel_order, 1)));
  v_next_max := greatest(coalesce(v_cur.max_panel_order, 1), v_next_last);
  v_done := (v_total_panels > 0) and (v_next_max >= v_total_panels) and (v_mastered >= v_total_inters);

  insert into public.student_comic_progress (
    student_id, comic_id, school_id, last_panel_order, max_panel_order, completed, completed_at, updated_at
  ) values (
    p_student_id, p_comic_id, p_school_id, v_next_last, v_next_max, v_done,
    case when v_done then now() else null end, now()
  )
  on conflict (student_id, comic_id) do update set
    last_panel_order = excluded.last_panel_order,
    max_panel_order = greatest(public.student_comic_progress.max_panel_order, excluded.max_panel_order),
    completed = public.student_comic_progress.completed or excluded.completed,
    completed_at = coalesce(public.student_comic_progress.completed_at, excluded.completed_at),
    updated_at = now()
  returning * into v_cur;

  return v_cur;
end;
$$;

create or replace function public.ps_cm_save_children(
  p_comic_id uuid,
  p_panels jsonb,
  p_interactions jsonb
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_elem jsonb;
  v_active_panels integer := 0;
  v_active_inters integer := 0;
  v_orders integer[] := array[]::integer[];
  v_ord integer;
  v_iord integer;
  v_after integer;
  v_scene text;
  v_dialogue jsonb;
  v_line jsonb;
  v_narration text;
  v_opts jsonb;
  v_key text;
  v_kept_panel_orders integer[] := array[]::integer[];
  v_kept_inter_orders integer[] := array[]::integer[];
begin
  if p_panels is null or jsonb_typeof(p_panels) <> 'array' then
    perform public.ps_cm_raise(400, 'Daftar panel tidak valid.', 'INVALID_PANELS');
  end if;
  if p_interactions is null or jsonb_typeof(p_interactions) <> 'array' then
    perform public.ps_cm_raise(400, 'Daftar titik interaktif tidak valid.', 'INVALID_INTERACTIONS');
  end if;

  -- Validasi seluruh panel sebelum menyimpan
  for v_elem in select * from jsonb_array_elements(p_panels) loop
    v_ord := coalesce((v_elem->>'orderIndex')::integer, 0);
    if v_ord < 1 or v_ord > 20 then
      perform public.ps_cm_raise(400, 'Nomor urut panel tidak valid.', 'INVALID_PANELS');
    end if;
    if v_ord = any(v_orders) then
      perform public.ps_cm_raise(400, format('Nomor urut panel ganda: %s.', v_ord), 'DUPLICATE_PANEL_ORDER');
    end if;
    v_scene := trim(coalesce(v_elem->>'sceneKey', ''));
    if v_scene = '' then
      perform public.ps_cm_raise(400, format('Panel %s: sceneKey wajib dipilih.', v_ord), 'INVALID_SCENE');
    end if;
    v_dialogue := coalesce(v_elem->'dialogue', '[]'::jsonb);
    if jsonb_typeof(v_dialogue) <> 'array' then
      perform public.ps_cm_raise(400, format('Panel %s: dialog tidak valid.', v_ord), 'INVALID_DIALOGUE');
    end if;
    v_narration := trim(coalesce(v_elem->>'narration', ''));
    if v_narration = '' and jsonb_array_length(v_dialogue) = 0 then
      perform public.ps_cm_raise(400, format('Panel %s: isi minimal satu dialog atau narasi.', v_ord), 'EMPTY_PANEL');
    end if;
    for v_line in select * from jsonb_array_elements(v_dialogue) loop
      if trim(coalesce(v_line->>'text', '')) = '' then
        perform public.ps_cm_raise(400, format('Panel %s: teks dialog tidak boleh kosong.', v_ord), 'EMPTY_DIALOGUE');
      end if;
    end loop;
    if coalesce((v_elem->>'isActive')::boolean, true) then
      v_active_panels := v_active_panels + 1;
      v_orders := array_append(v_orders, v_ord);
    end if;
  end loop;

  if v_active_panels < 6 or v_active_panels > 10 then
    perform public.ps_cm_raise(400, format('Jumlah panel aktif harus 6–10 (saat ini %s).', v_active_panels), 'PANEL_COUNT');
  end if;

  -- Validasi seluruh titik interaktif sebelum menyimpan
  for v_elem in select * from jsonb_array_elements(p_interactions) loop
    v_iord := coalesce((v_elem->>'orderIndex')::integer, 0);
    v_after := coalesce((v_elem->>'afterPanelOrder')::integer, 0);
    if coalesce((v_elem->>'isActive')::boolean, true) then
      if not (v_after = any(v_orders)) then
        perform public.ps_cm_raise(400, format('Titik interaktif %s: panel tujuan (%s) tidak aktif.', v_iord, v_after), 'INVALID_TARGET_PANEL');
      end if;
      if trim(coalesce(v_elem->>'question', '')) = '' then
        perform public.ps_cm_raise(400, format('Titik interaktif %s: pertanyaan wajib diisi.', v_iord), 'EMPTY_QUESTION');
      end if;
      if trim(coalesce(v_elem->>'explanation', '')) = '' then
        perform public.ps_cm_raise(400, format('Titik interaktif %s: pembahasan wajib diisi.', v_iord), 'EMPTY_EXPLANATION');
      end if;
      v_key := lower(trim(coalesce(v_elem->>'correctOptionKey', '')));
      perform public.ps_cm_validate_options(v_elem->'options', v_key);
      v_active_inters := v_active_inters + 1;
    end if;
  end loop;

  if v_active_inters < 2 or v_active_inters > 3 then
    perform public.ps_cm_raise(400, format('Jumlah titik interaktif aktif harus 2–3 (saat ini %s).', v_active_inters), 'INTERACTION_COUNT');
  end if;

  -- Upsert panel (tanpa DELETE — panel yang dikeluarkan dinonaktifkan)
  for v_elem in select * from jsonb_array_elements(p_panels) loop
    v_ord := (v_elem->>'orderIndex')::integer;
    v_kept_panel_orders := array_append(v_kept_panel_orders, v_ord);
    insert into public.comic_panels (
      comic_id, order_index, scene_key, title, narration, closing_narration, sound_text, dialogue, is_active, updated_at
    ) values (
      p_comic_id,
      v_ord,
      trim(v_elem->>'sceneKey'),
      trim(coalesce(v_elem->>'title', '')),
      nullif(trim(coalesce(v_elem->>'narration', '')), ''),
      nullif(trim(coalesce(v_elem->>'closingNarration', '')), ''),
      nullif(trim(coalesce(v_elem->>'soundText', '')), ''),
      coalesce(v_elem->'dialogue', '[]'::jsonb),
      coalesce((v_elem->>'isActive')::boolean, true),
      now()
    )
    on conflict (comic_id, order_index) do update set
      scene_key = excluded.scene_key,
      title = excluded.title,
      narration = excluded.narration,
      closing_narration = excluded.closing_narration,
      sound_text = excluded.sound_text,
      dialogue = excluded.dialogue,
      is_active = excluded.is_active,
      updated_at = now();
  end loop;

  update public.comic_panels
  set is_active = false, updated_at = now()
  where comic_id = p_comic_id
    and not (order_index = any(v_kept_panel_orders));

  -- Upsert titik interaktif (tanpa DELETE)
  for v_elem in select * from jsonb_array_elements(p_interactions) loop
    v_iord := (v_elem->>'orderIndex')::integer;
    v_key := lower(trim(coalesce(v_elem->>'correctOptionKey', '')));
    v_opts := public.ps_cm_validate_options(v_elem->'options', v_key);
    v_kept_inter_orders := array_append(v_kept_inter_orders, v_iord);
    insert into public.comic_interactions (
      comic_id, after_panel_order, order_index, interaction_type,
      prompt_character, prompt_expression, question, options,
      correct_option_key, hint, explanation, is_active, updated_at
    ) values (
      p_comic_id,
      (v_elem->>'afterPanelOrder')::integer,
      v_iord,
      'single_choice',
      case when (v_elem->>'promptCharacter') in ('sasa','dika','kiko','pedagang','dokter')
           then v_elem->>'promptCharacter' else 'sasa' end,
      case when (v_elem->>'promptExpression') in ('senang','bingung','kaget','berpikir','bangga')
           then v_elem->>'promptExpression' else 'berpikir' end,
      trim(v_elem->>'question'),
      v_opts,
      v_key,
      trim(coalesce(v_elem->>'hint', '')),
      trim(v_elem->>'explanation'),
      coalesce((v_elem->>'isActive')::boolean, true),
      now()
    )
    on conflict (comic_id, order_index) do update set
      after_panel_order = excluded.after_panel_order,
      interaction_type = excluded.interaction_type,
      prompt_character = excluded.prompt_character,
      prompt_expression = excluded.prompt_expression,
      question = excluded.question,
      options = excluded.options,
      correct_option_key = excluded.correct_option_key,
      hint = excluded.hint,
      explanation = excluded.explanation,
      is_active = excluded.is_active,
      updated_at = now();
  end loop;

  update public.comic_interactions
  set is_active = false, updated_at = now()
  where comic_id = p_comic_id
    and not (order_index = any(v_kept_inter_orders));
end;
$$;

create or replace function public.ps_cm_build_summary(
  p_chapter_id uuid,
  p_school_id uuid,
  p_class_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_comic public.interactive_comics;
  v_total_panels integer := 0;
  v_total_inters integer := 0;
  v_students jsonb := '[]'::jsonb;
  v_missed jsonb := '[]'::jsonb;
  v_total_students integer := 0;
  v_completed_students integer := 0;
begin
  select ic.* into v_comic
  from public.interactive_comics ic
  where ic.chapter_id = p_chapter_id
    and ic.is_active = true
    and (
      p_school_id is null
      or ic.school_id = p_school_id
      or ic.school_id is null
    )
  order by case when p_school_id is not null and ic.school_id = p_school_id then 0 else 1 end, ic.updated_at desc
  limit 1;

  if not found then
    return jsonb_build_object(
      'available', true,
      'chapterId', p_chapter_id,
      'comicId', null,
      'comicKey', null,
      'comicTitle', null,
      'totalPanels', 0,
      'totalInteractions', 0,
      'totalStudents', 0,
      'studentsCompletedComic', 0,
      'students', '[]'::jsonb,
      'mostMissedInteractions', '[]'::jsonb
    );
  end if;

  select count(*)::integer into v_total_panels
  from public.comic_panels where comic_id = v_comic.id and is_active = true;

  select count(*)::integer into v_total_inters
  from public.comic_interactions where comic_id = v_comic.id and is_active = true;

  with scoped_students as (
    select distinct
      p.id as student_id,
      coalesce(p.full_name, p.username, 'Peserta Didik') as student_name,
      cls.name as class_name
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
  rows as (
    select
      ss.student_id,
      ss.student_name,
      ss.class_name,
      coalesce(scp.last_panel_order, 0) as last_panel_order,
      coalesce(scp.max_panel_order, 0) as max_panel_order,
      coalesce(scp.completed, false) as completed,
      scp.completed_at,
      scp.updated_at,
      coalesce((
        select count(*)::integer
        from public.student_comic_interaction_progress ip
        join public.comic_interactions ci on ci.id = ip.interaction_id and ci.is_active = true
        where ip.student_id = ss.student_id
          and ip.comic_id = v_comic.id
          and ip.status = 'correct'
          and (p_school_id is null or ip.school_id = p_school_id)
      ), 0) as mastered_count
    from scoped_students ss
    left join public.student_comic_progress scp
      on scp.student_id = ss.student_id
     and scp.comic_id = v_comic.id
     and (p_school_id is null or scp.school_id = p_school_id)
  )
  select
    count(*)::integer,
    count(*) filter (where completed)::integer,
    coalesce(jsonb_agg(
      jsonb_build_object(
        'studentId', r.student_id,
        'studentName', r.student_name,
        'className', r.class_name,
        'lastPanelOrder', r.last_panel_order,
        'maxPanelOrder', r.max_panel_order,
        'masteredInteractionsCount', r.mastered_count,
        'completed', r.completed,
        'completedAt', r.completed_at,
        'updatedAt', r.updated_at
      ) order by r.student_name
    ), '[]'::jsonb)
  into v_total_students, v_completed_students, v_students
  from rows r;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'interactionId', m.id,
      'orderIndex', m.order_index,
      'afterPanelOrder', m.after_panel_order,
      'question', m.question,
      'wrongCount', m.wrong_count,
      'totalAttempts', m.total_attempts
    ) order by m.wrong_count desc, m.order_index
  ), '[]'::jsonb)
  into v_missed
  from (
    select
      ci.id,
      ci.order_index,
      ci.after_panel_order,
      ci.question,
      count(*) filter (where ip.status = 'wrong')::integer as wrong_count,
      coalesce(sum(ip.attempts_count), 0)::integer as total_attempts
    from public.comic_interactions ci
    left join public.student_comic_interaction_progress ip
      on ip.interaction_id = ci.id
     and (p_school_id is null or ip.school_id = p_school_id)
    where ci.comic_id = v_comic.id and ci.is_active = true
    group by ci.id, ci.order_index, ci.after_panel_order, ci.question
    having coalesce(sum(ip.attempts_count), 0) > 0
  ) m;

  return jsonb_build_object(
    'available', true,
    'chapterId', p_chapter_id,
    'comicId', v_comic.id,
    'comicKey', v_comic.comic_key,
    'comicTitle', v_comic.title,
    'totalPanels', v_total_panels,
    'totalInteractions', v_total_inters,
    'totalStudents', v_total_students,
    'studentsCompletedComic', v_completed_students,
    'students', v_students,
    'mostMissedInteractions', v_missed
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. SUB-DISPATCHER public.ps_api_comic(...)
-- ----------------------------------------------------------------------------
create or replace function public.ps_api_comic(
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
  v_comic_id uuid;
  v_inter_id uuid;
  v_class_id uuid;
  v_comic public.interactive_comics;
  v_inter public.comic_interactions;
  v_prog public.student_comic_progress;
  v_iprog public.student_comic_interaction_progress;
  v_panels jsonb;
  v_inters jsonb;
  v_prog_map jsonb;
  v_opt_key text;
  v_skipped boolean;
  v_is_correct boolean;
  v_status text;
  v_mastered integer;
  v_total_inters integer;
  v_list jsonb;
  v_new_id uuid;
begin
  if v_path = '' then
    v_path := '/';
  end if;

  -- ==========================================================================
  -- A. RUTE SISWA (peserta_didik)
  -- ==========================================================================

  -- A1. GET /student/chapters/:id/comic (TANPA correctOptionKey/hint/pembahasan sebelum benar)
  v_match := regexp_match(v_path, '^/student/chapters/([^/]+)/comic$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    select * into v_comic from public.ps_cm_resolve_comic_for_student(v_chapter_id, v_school_id);

    if not found then
      return jsonb_build_object(
        'available', false,
        'reason', 'no_comic',
        'chapterId', v_chapter_id,
        'comic', null,
        'panels', '[]'::jsonb,
        'interactions', '[]'::jsonb,
        'progress', null,
        'interactionProgressById', '{}'::jsonb,
        'masteredInteractionsCount', 0,
        'totalInteractionsCount', 0,
        'comicCompleted', false,
        'comicCompletedAt', null
      );
    end if;

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'comicId', p.comic_id,
        'orderIndex', p.order_index,
        'sceneKey', p.scene_key,
        'title', p.title,
        'narration', p.narration,
        'closingNarration', p.closing_narration,
        'soundText', p.sound_text,
        'dialogue', p.dialogue,
        'isActive', p.is_active
      ) order by p.order_index
    ), '[]'::jsonb)
    into v_panels
    from public.comic_panels p
    where p.comic_id = v_comic.id and p.is_active = true;

    -- TIDAK PERNAH memuat correctOptionKey, hint, atau explanation
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', i.id,
        'comicId', i.comic_id,
        'afterPanelOrder', i.after_panel_order,
        'orderIndex', i.order_index,
        'interactionType', i.interaction_type,
        'promptCharacter', i.prompt_character,
        'promptExpression', i.prompt_expression,
        'question', i.question,
        'options', i.options,
        'isActive', i.is_active
      ) order by i.after_panel_order, i.order_index
    ), '[]'::jsonb)
    into v_inters
    from public.comic_interactions i
    where i.comic_id = v_comic.id and i.is_active = true;

    select * into v_prog
    from public.student_comic_progress
    where student_id = v_uid and comic_id = v_comic.id and school_id = v_school_id;

    -- Explanation hanya dikirim bila status = 'correct'
    select coalesce(jsonb_object_agg(
      ip.interaction_id::text,
      jsonb_build_object(
        'interactionId', ip.interaction_id,
        'status', ip.status,
        'attemptsCount', ip.attempts_count,
        'lastOptionKey', ip.last_option_key,
        'explanation', case when ip.status = 'correct' then ci.explanation else null end,
        'answeredAt', ip.answered_at,
        'updatedAt', ip.updated_at
      )
    ), '{}'::jsonb)
    into v_prog_map
    from public.student_comic_interaction_progress ip
    join public.comic_interactions ci on ci.id = ip.interaction_id
    where ip.student_id = v_uid
      and ip.comic_id = v_comic.id
      and ip.school_id = v_school_id;

    select count(*)::integer into v_total_inters
    from public.comic_interactions where comic_id = v_comic.id and is_active = true;

    select count(*)::integer into v_mastered
    from public.student_comic_interaction_progress ip
    join public.comic_interactions ci on ci.id = ip.interaction_id and ci.is_active = true
    where ip.student_id = v_uid and ip.comic_id = v_comic.id and ip.school_id = v_school_id and ip.status = 'correct';

    return jsonb_build_object(
      'available', true,
      'chapterId', v_chapter_id,
      'comic', jsonb_build_object(
        'id', v_comic.id,
        'chapterId', v_comic.chapter_id,
        'schoolId', v_comic.school_id,
        'comicKey', v_comic.comic_key,
        'title', v_comic.title,
        'summary', v_comic.summary,
        'isActive', v_comic.is_active
      ),
      'panels', v_panels,
      'interactions', v_inters,
      'progress', case when v_prog.id is null then null else jsonb_build_object(
        'comicId', v_prog.comic_id,
        'lastPanelOrder', v_prog.last_panel_order,
        'maxPanelOrder', v_prog.max_panel_order,
        'completed', v_prog.completed,
        'completedAt', v_prog.completed_at,
        'updatedAt', v_prog.updated_at
      ) end,
      'interactionProgressById', v_prog_map,
      'masteredInteractionsCount', v_mastered,
      'totalInteractionsCount', v_total_inters,
      'comicCompleted', coalesce(v_prog.completed, false),
      'comicCompletedAt', v_prog.completed_at
    );
  end if;

  -- A2. POST /student/comics/:id/progress
  v_match := regexp_match(v_path, '^/student/comics/([^/]+)/progress$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_comic_id := public.ps_cm_parse_uuid(v_match[1], 'komik');
    select * into v_comic from public.interactive_comics
    where id = v_comic_id and is_active = true and (school_id = v_school_id or school_id is null);
    if not found then
      perform public.ps_cm_raise(404, 'Komik tidak ditemukan.', 'NOT_FOUND');
    end if;

    v_prog := public.ps_cm_recompute_progress(
      v_uid,
      v_comic_id,
      v_school_id,
      greatest(1, coalesce((v_body->>'lastPanelOrder')::integer, 1))
    );

    return jsonb_build_object(
      'lastPanelOrder', v_prog.last_panel_order,
      'maxPanelOrder', v_prog.max_panel_order,
      'comicCompleted', v_prog.completed,
      'comicCompletedAt', v_prog.completed_at
    );
  end if;

  -- A3. POST /student/comic-interactions/:id/submit
  v_match := regexp_match(v_path, '^/student/comic-interactions/([^/]+)/submit$');
  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['peserta_didik']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun siswa belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_inter_id := public.ps_cm_parse_uuid(v_match[1], 'titik interaktif');
    select ci.* into v_inter
    from public.comic_interactions ci
    join public.interactive_comics ic on ic.id = ci.comic_id
    where ci.id = v_inter_id
      and ci.is_active = true
      and ic.is_active = true
      and (ic.school_id = v_school_id or ic.school_id is null);
    if not found then
      perform public.ps_cm_raise(404, 'Titik interaktif tidak ditemukan.', 'NOT_FOUND');
    end if;

    v_skipped := coalesce((v_body->>'skipped')::boolean, false);
    if v_skipped then
      insert into public.student_comic_interaction_progress (
        student_id, interaction_id, comic_id, school_id, status, attempts_count, updated_at
      ) values (
        v_uid, v_inter.id, v_inter.comic_id, v_school_id, 'skipped', 0, now()
      )
      on conflict (student_id, interaction_id) do update set
        status = case when public.student_comic_interaction_progress.status = 'correct' then 'correct' else 'skipped' end,
        updated_at = now()
      returning * into v_iprog;

      v_prog := public.ps_cm_recompute_progress(v_uid, v_inter.comic_id, v_school_id, null);

      select count(*)::integer into v_total_inters
      from public.comic_interactions where comic_id = v_inter.comic_id and is_active = true;
      select count(*)::integer into v_mastered
      from public.student_comic_interaction_progress ip
      join public.comic_interactions ci on ci.id = ip.interaction_id and ci.is_active = true
      where ip.student_id = v_uid and ip.comic_id = v_inter.comic_id and ip.school_id = v_school_id and ip.status = 'correct';

      return jsonb_build_object(
        'interactionId', v_inter.id,
        'status', v_iprog.status,
        'isCorrect', (v_iprog.status = 'correct'),
        'attemptsCount', v_iprog.attempts_count,
        'feedback', 'Tidak apa-apa! Kamu bisa kembali menjawab titik ini kapan saja dari daftar Titik Interaktif.',
        'hint', null,
        'explanation', case when v_iprog.status = 'correct' then v_inter.explanation else null end,
        'masteredInteractionsCount', v_mastered,
        'totalInteractionsCount', v_total_inters,
        'comicCompleted', v_prog.completed,
        'comicCompletedAt', v_prog.completed_at,
        'newlyUnlockedBadges', '[]'::jsonb
      );
    end if;

    v_opt_key := lower(trim(coalesce(v_body->>'optionKey', '')));
    if v_opt_key = '' then
      perform public.ps_cm_raise(400, 'Pilih salah satu jawaban terlebih dahulu.', 'EMPTY_ANSWER');
    end if;

    v_is_correct := (v_opt_key = lower(trim(v_inter.correct_option_key)));
    v_status := case when v_is_correct then 'correct' else 'wrong' end;

    insert into public.student_comic_interaction_progress (
      student_id, interaction_id, comic_id, school_id, status, attempts_count, last_option_key, answered_at, updated_at
    ) values (
      v_uid, v_inter.id, v_inter.comic_id, v_school_id, v_status, 1, v_opt_key,
      case when v_is_correct then now() else null end, now()
    )
    on conflict (student_id, interaction_id) do update set
      status = case when public.student_comic_interaction_progress.status = 'correct' then 'correct' else excluded.status end,
      attempts_count = public.student_comic_interaction_progress.attempts_count + 1,
      last_option_key = case when public.student_comic_interaction_progress.status = 'correct'
                             then public.student_comic_interaction_progress.last_option_key
                             else excluded.last_option_key end,
      answered_at = coalesce(public.student_comic_interaction_progress.answered_at, excluded.answered_at),
      updated_at = now()
    returning * into v_iprog;

    v_prog := public.ps_cm_recompute_progress(v_uid, v_inter.comic_id, v_school_id, null);

    select count(*)::integer into v_total_inters
    from public.comic_interactions where comic_id = v_inter.comic_id and is_active = true;
    select count(*)::integer into v_mastered
    from public.student_comic_interaction_progress ip
    join public.comic_interactions ci on ci.id = ip.interaction_id and ci.is_active = true
    where ip.student_id = v_uid and ip.comic_id = v_inter.comic_id and ip.school_id = v_school_id and ip.status = 'correct';

    return jsonb_build_object(
      'interactionId', v_inter.id,
      'status', v_iprog.status,
      'isCorrect', v_is_correct,
      'attemptsCount', v_iprog.attempts_count,
      'feedback', case
        when v_is_correct then 'Hebat! Jawabanmu tepat. Yuk lanjutkan ceritanya!'
        else 'Belum tepat, tidak apa-apa! Coba perhatikan percakapan tokoh tadi lalu coba lagi.'
      end,
      'hint', case when v_is_correct then null else nullif(trim(v_inter.hint), '') end,
      'explanation', case when v_is_correct then v_inter.explanation else null end,
      'masteredInteractionsCount', v_mastered,
      'totalInteractionsCount', v_total_inters,
      'comicCompleted', v_prog.completed,
      'comicCompletedAt', v_prog.completed_at,
      'newlyUnlockedBadges', '[]'::jsonb
    );
  end if;

  -- ==========================================================================
  -- B. RUTE ADMIN MASTER (admin_master)
  -- ==========================================================================
  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/comics$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    select coalesce(jsonb_agg(public.ps_cm_bundle_json(ic.id) order by ic.school_id nulls first, ic.created_at), '[]'::jsonb)
    into v_list
    from public.interactive_comics ic
    where ic.chapter_id = v_chapter_id;
    return jsonb_build_object('comics', v_list);
  end if;

  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_uid := auth.uid();
    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    if trim(coalesce(v_body->>'comicKey', '')) = '' or trim(coalesce(v_body->>'title', '')) = '' then
      perform public.ps_cm_raise(400, 'comicKey dan judul komik wajib diisi.', 'INVALID_COMIC');
    end if;

    insert into public.interactive_comics (
      chapter_id, school_id, comic_key, title, summary, is_active, created_by
    ) values (
      v_chapter_id, null, trim(v_body->>'comicKey'), trim(v_body->>'title'),
      trim(coalesce(v_body->>'summary', '')), coalesce((v_body->>'isActive')::boolean, true), v_uid
    )
    returning id into v_new_id;

    perform public.ps_cm_save_children(v_new_id, v_body->'panels', v_body->'interactions');
    return jsonb_build_object('bundle', public.ps_cm_bundle_json(v_new_id));
  end if;

  v_match := regexp_match(v_path, '^/admin/comics/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_comic_id := public.ps_cm_parse_uuid(v_match[1], 'komik');
    select * into v_comic from public.interactive_comics where id = v_comic_id;
    if not found then
      perform public.ps_cm_raise(404, 'Komik tidak ditemukan.', 'NOT_FOUND');
    end if;

    update public.interactive_comics set
      comic_key = coalesce(nullif(trim(coalesce(v_body->>'comicKey', '')), ''), comic_key),
      title = coalesce(nullif(trim(coalesce(v_body->>'title', '')), ''), title),
      summary = coalesce(trim(v_body->>'summary'), summary),
      is_active = coalesce((v_body->>'isActive')::boolean, is_active),
      updated_at = now()
    where id = v_comic_id;

    if v_body ? 'panels' and v_body ? 'interactions' then
      perform public.ps_cm_save_children(v_comic_id, v_body->'panels', v_body->'interactions');
    end if;
    return jsonb_build_object('bundle', public.ps_cm_bundle_json(v_comic_id));
  end if;

  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_comic_id := public.ps_cm_parse_uuid(v_match[1], 'komik');
    update public.interactive_comics set is_active = false, updated_at = now() where id = v_comic_id;
    return jsonb_build_object('ok', true);
  end if;

  v_match := regexp_match(v_path, '^/admin/chapters/([^/]+)/comic-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['admin_master']);
    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    v_school_id := case when nullif(trim(coalesce(v_query->>'schoolId', '')), '') is not null
                        then public.ps_cm_parse_uuid(v_query->>'schoolId', 'sekolah') else null end;
    v_class_id := case when nullif(trim(coalesce(v_query->>'classId', '')), '') is not null
                       then public.ps_cm_parse_uuid(v_query->>'classId', 'kelas') else null end;
    return public.ps_cm_build_summary(v_chapter_id, v_school_id, v_class_id);
  end if;

  -- ==========================================================================
  -- C. RUTE GURU (guru — ISOLASI STRICT school_id, TIDAK BISA UBAH GLOBAL)
  -- ==========================================================================
  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/comics$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    select coalesce(jsonb_agg(public.ps_cm_bundle_json(ic.id) order by case when ic.school_id = v_school_id then 0 else 1 end, ic.created_at), '[]'::jsonb)
    into v_list
    from public.interactive_comics ic
    where ic.chapter_id = v_chapter_id and (ic.school_id is null or ic.school_id = v_school_id);
    return jsonb_build_object('comics', v_list);
  end if;

  if v_method = 'POST' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    if trim(coalesce(v_body->>'comicKey', '')) = '' or trim(coalesce(v_body->>'title', '')) = '' then
      perform public.ps_cm_raise(400, 'comicKey dan judul komik wajib diisi.', 'INVALID_COMIC');
    end if;

    insert into public.interactive_comics (
      chapter_id, school_id, comic_key, title, summary, is_active, created_by
    ) values (
      v_chapter_id, v_school_id, trim(v_body->>'comicKey'), trim(v_body->>'title'),
      trim(coalesce(v_body->>'summary', '')), coalesce((v_body->>'isActive')::boolean, true), v_uid
    )
    returning id into v_new_id;

    perform public.ps_cm_save_children(v_new_id, v_body->'panels', v_body->'interactions');
    return jsonb_build_object('bundle', public.ps_cm_bundle_json(v_new_id));
  end if;

  v_match := regexp_match(v_path, '^/teacher/comics/([^/]+)$');
  if v_method = 'PATCH' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_comic_id := public.ps_cm_parse_uuid(v_match[1], 'komik');
    select * into v_comic from public.interactive_comics where id = v_comic_id;
    if not found then
      perform public.ps_cm_raise(404, 'Komik tidak ditemukan.', 'NOT_FOUND');
    end if;
    if v_comic.school_id is null or v_comic.school_id <> v_school_id then
      perform public.ps_cm_raise(403, 'Guru hanya dapat mengubah komik khusus sekolahnya sendiri.', 'CROSS_SCHOOL_FORBIDDEN');
    end if;

    update public.interactive_comics set
      comic_key = coalesce(nullif(trim(coalesce(v_body->>'comicKey', '')), ''), comic_key),
      title = coalesce(nullif(trim(coalesce(v_body->>'title', '')), ''), title),
      summary = coalesce(trim(v_body->>'summary'), summary),
      is_active = coalesce((v_body->>'isActive')::boolean, is_active),
      updated_at = now()
    where id = v_comic_id;

    if v_body ? 'panels' and v_body ? 'interactions' then
      perform public.ps_cm_save_children(v_comic_id, v_body->'panels', v_body->'interactions');
    end if;
    return jsonb_build_object('bundle', public.ps_cm_bundle_json(v_comic_id));
  end if;

  if v_method = 'DELETE' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_comic_id := public.ps_cm_parse_uuid(v_match[1], 'komik');
    select * into v_comic from public.interactive_comics where id = v_comic_id;
    if not found then
      perform public.ps_cm_raise(404, 'Komik tidak ditemukan.', 'NOT_FOUND');
    end if;
    if v_comic.school_id is null or v_comic.school_id <> v_school_id then
      perform public.ps_cm_raise(403, 'Guru hanya dapat menonaktifkan komik khusus sekolahnya sendiri.', 'CROSS_SCHOOL_FORBIDDEN');
    end if;

    update public.interactive_comics set is_active = false, updated_at = now() where id = v_comic_id;
    return jsonb_build_object('ok', true);
  end if;

  v_match := regexp_match(v_path, '^/teacher/chapters/([^/]+)/comic-summary$');
  if v_method = 'GET' and v_match is not null then
    perform public.ps_require(array['guru']);
    v_uid := auth.uid();
    v_school_id := public.ps_cm_caller_school_id(v_uid);
    if v_school_id is null then
      perform public.ps_cm_raise(403, 'Akun guru belum terhubung ke sekolah.', 'NO_SCHOOL');
    end if;
    perform public.ps_cm_reject_school_spoof(v_school_id, v_query, v_body);

    v_chapter_id := public.ps_cm_parse_uuid(v_match[1], 'bab');
    v_class_id := case when nullif(trim(coalesce(v_query->>'classId', '')), '') is not null
                       then public.ps_cm_parse_uuid(v_query->>'classId', 'kelas') else null end;
    return public.ps_cm_build_summary(v_chapter_id, v_school_id, v_class_id);
  end if;

  return null;
end;
$$;

-- Revoke seluruh helper & sub-dispatcher komik dari publik/anon/authenticated
revoke all on function public.ps_cm_raise(integer, text, text) from public, anon, authenticated;
revoke all on function public.ps_cm_parse_uuid(text, text) from public, anon, authenticated;
revoke all on function public.ps_cm_caller_school_id(uuid) from public, anon, authenticated;
revoke all on function public.ps_cm_reject_school_spoof(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ps_cm_validate_options(jsonb, text) from public, anon, authenticated;
revoke all on function public.ps_cm_resolve_comic_for_student(uuid, uuid) from public, anon, authenticated;
revoke all on function public.ps_cm_bundle_json(uuid) from public, anon, authenticated;
revoke all on function public.ps_cm_recompute_progress(uuid, uuid, uuid, integer) from public, anon, authenticated;
revoke all on function public.ps_cm_save_children(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ps_cm_build_summary(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.ps_api_comic(text, text, jsonb, jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. DEFINISI LENGKAP public.ps_api(...) — TANPA REGEXP PATCH
--    Urutan delegasi:
--      ps_api_auth -> ps_api_admin -> ps_api_teacher -> ps_api_student
--      -> ps_api_interactive -> ps_api_virtual_lab -> ps_api_comic -> 404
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

  v_res := public.ps_api_interactive(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_virtual_lab(v_method, v_path, v_query, v_body);
  if v_res is not null then
    return v_res;
  end if;

  v_res := public.ps_api_comic(v_method, v_path, v_query, v_body);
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
-- 5. SEED IDEMPOTEN CONTOH BAHASA INDONESIA BAB 1
--    WAJIB menyaring is_published = true dan berhenti bila jumlah cocok <> 1.
--    Tidak memakai LIMIT 1 tanpa saringan terbit.
-- ----------------------------------------------------------------------------
do $$
declare
  v_bindo_subject_id uuid;
  v_match_count integer;
  v_ch_id uuid;
  v_comic_id uuid;
begin
  select s.id into v_bindo_subject_id
  from public.subjects s
  where lower(coalesce(to_jsonb(s)->>'key', to_jsonb(s)->>'code', to_jsonb(s)->>'name', '')) like '%bahasa_indonesia%'
     or lower(coalesce(to_jsonb(s)->>'name', '')) like '%bahasa indonesia%'
  limit 1;

  if v_bindo_subject_id is null then
    raise exception 'SEED_FAILED: Subject Bahasa Indonesia tidak ditemukan.';
  end if;

  -- Saring ketat: hanya bab TERBIT (is_published = true)
  select count(*)::integer into v_match_count
  from public.chapters ch
  where ch.subject_id = v_bindo_subject_id
    and ch.order_index = 1
    and ch.is_published = true;

  if v_match_count <> 1 then
    raise exception 'SEED_FAILED: Diharapkan tepat 1 bab terbit Bahasa Indonesia dengan order_index = 1, tetapi ditemukan %.', v_match_count;
  end if;

  select ch.id into v_ch_id
  from public.chapters ch
  where ch.subject_id = v_bindo_subject_id
    and ch.order_index = 1
    and ch.is_published = true;

  insert into public.interactive_comics (
    chapter_id, school_id, comic_key, title, summary, is_active
  ) values (
    v_ch_id,
    null,
    'bindo_bab1_komik_kosakata',
    'Sasa, Dika, dan Kata-Kata di Pasar',
    'Belajar kosakata umum (hipernim), kosakata khusus (hiponim), dan istilah khusus bidang kesehatan bersama Sasa, Dika, dan Kiko.',
    true
  )
  on conflict (comic_key) do nothing;

  select id into v_comic_id
  from public.interactive_comics
  where comic_key = 'bindo_bab1_komik_kosakata';

  if v_comic_id is null then
    raise exception 'SEED_FAILED: Komik bindo_bab1_komik_kosakata gagal dibuat atau dibaca.';
  end if;

  -- 8 panel cerita persis naskah Bahasa Indonesia Bab 1
  insert into public.comic_panels (
    comic_id, order_index, scene_key, title, narration, closing_narration, sound_text, dialogue, is_active
  ) values
  (v_comic_id, 1, 'bindo_b1_pasar_pagi', 'Pasar pagi',
   'Pagi ini Sasa dan Dika pergi ke pasar. Kiko ikut di keranjang sepeda.',
   null, 'Kring!',
   '[{"speaker":"sasa","text":"Wah, pasarnya ramai sekali!","expression":"senang","side":"left"},{"speaker":"dika","text":"Kita mau beli apa dulu?","expression":"senang","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 2, 'bindo_b1_kios_hewan', 'Kios hewan',
   'Pedagang menunjukkan kucing, ayam, dan sapi mainan di kiosnya.',
   null, 'Miaw!',
   '[{"speaker":"dika","text":"Lihat, banyak hewan di sini!","expression":"kaget","side":"left"},{"speaker":"sasa","text":"Hewan itu kata yang luas, ya. Kucing, ayam, sapi semuanya hewan.","expression":"berpikir","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 3, 'bindo_b1_kebun_binatang_mini', 'Kebun binatang mini',
   'Di samping pasar ada kebun binatang mini. Sasa menunjuk papan nama kandang.',
   null, 'Cuit!',
   '[{"speaker":"sasa","text":"Satu kata umum bisa punya banyak kata khusus.","expression":"bangga","pose":"menunjuk","side":"left"},{"speaker":"dika","text":"Seperti burung — ada pipit, ada merpati!","expression":"senang","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 4, 'bindo_b1_pos_kesehatan_tanya', 'Pos kesehatan',
   'Seorang dokter memeriksa anak dengan stetoskop; Kiko menatap penasaran.',
   null, 'Duk-duk!',
   '[{"speaker":"dika","text":"Alat di leher Bu Dokter itu apa, ya?","expression":"bingung","pose":"menunjuk","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 5, 'bindo_b1_pos_kesehatan_stetoskop', 'Istilah bidang kesehatan',
   'Bu Dokter tersenyum ramah.',
   null, null,
   '[{"speaker":"dokter","speakerLabel":"Bu Dokter","text":"Ini stetoskop, untuk mendengarkan bunyi jantung.","expression":"senang","side":"left"},{"speaker":"sasa","text":"Itu istilah khusus bidang kesehatan!","expression":"senang","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 6, 'bindo_b1_jalan_pulang', 'Jalan pulang',
   'Dalam perjalanan pulang, mereka melihat banyak kendaraan. Kiko mengejar kupu-kupu.',
   null, 'Tin-tin!',
   '[{"speaker":"kiko","text":"Miaw!","expression":"kaget","side":"right"}]'::jsonb,
   true),
  (v_comic_id, 7, 'bindo_b1_tepi_sungai', 'Tepi sungai',
   'Dika menunjuk sepeda, bus, dan perahu satu per satu.',
   null, null,
   '[{"speaker":"dika","text":"Sepeda, bus, perahu… semuanya bisa mengantar kita pergi.","expression":"berpikir","pose":"menunjuk","side":"left"}]'::jsonb,
   true),
  (v_comic_id, 8, 'bindo_b1_rumah_sore', 'Di rumah, sore hari',
   'Sasa menulis di buku catatan, Dika dan Kiko di sampingnya.',
   'Tamat. Kamu sudah membaca komik Bab 1!',
   null,
   '[{"speaker":"sasa","text":"Hari ini aku belajar: kata umum maknanya luas, kata khusus maknanya sempit.","expression":"bangga","pose":"memegang","side":"left"},{"speaker":"dika","text":"Besok kita cari kata-kata lagi, ya!","expression":"senang","side":"right"}]'::jsonb,
   true)
  on conflict (comic_id, order_index) do nothing;

  -- 3 titik interaktif (sesudah panel 2, 5, dan 7)
  insert into public.comic_interactions (
    comic_id, after_panel_order, order_index, interaction_type,
    prompt_character, prompt_expression, question, options,
    correct_option_key, hint, explanation, is_active
  ) values
  (v_comic_id, 2, 1, 'single_choice', 'sasa', 'berpikir',
   'Manakah yang termasuk kata khusus dari kata umum hewan?',
   '[{"key":"hewan","label":"hewan"},{"key":"kucing","label":"kucing"},{"key":"tumbuhan","label":"tumbuhan"}]'::jsonb,
   'kucing',
   'Coba cari nama satu jenis hewan yang lebih sempit maknanya daripada kata hewan.',
   'Kucing adalah kata khusus (hiponim) karena maknanya sempit dan termasuk kelompok hewan. Hewan adalah kata umumnya (hipernim).',
   true),
  (v_comic_id, 5, 2, 'single_choice', 'dika', 'berpikir',
   'Manakah istilah khusus bidang kesehatan?',
   '[{"key":"stetoskop","label":"stetoskop"},{"key":"traktor","label":"traktor"},{"key":"pupuk","label":"pupuk"}]'::jsonb,
   'stetoskop',
   'Ingat alat yang dipakai Bu Dokter di pos kesehatan tadi.',
   'Stetoskop adalah istilah khusus bidang kesehatan. Traktor dan pupuk adalah istilah bidang pertanian.',
   true),
  (v_comic_id, 7, 3, 'single_choice', 'sasa', 'berpikir',
   'Sepeda, bus, dan perahu termasuk kata khusus. Kata umumnya adalah…?',
   '[{"key":"kendaraan","label":"kendaraan"},{"key":"sepeda","label":"sepeda"},{"key":"sungai","label":"sungai"}]'::jsonb,
   'kendaraan',
   'Pilih satu kata bermakna luas yang mencakup sepeda, bus, dan perahu.',
   'Kendaraan adalah kata umum (hipernim) yang melingkupi sepeda, bus, dan perahu sebagai kata khusus (hiponim).',
   true)
  on conflict (comic_id, order_index) do nothing;
end $$;

commit;

-- ============================================================================
-- 6. QUERY VERIFIKASI READ-ONLY (Jalankan terpisah sesudah commit)
-- ============================================================================
/*
-- A. Pastikan komik contoh menempel di bab terbit Bahasa Indonesia Bab 1 yang BENAR,
--    dengan jumlah panel = 8 dan jumlah titik interaktif = 3.
select ic.comic_key,
       ic.title as judul_komik,
       ch.order_index as nomor_bab,
       ch.title as judul_bab,
       ch.is_published,
       (select count(*) from public.comic_panels p where p.comic_id = ic.id and p.is_active) as jumlah_panel_aktif,
       (select count(*) from public.comic_interactions i where i.comic_id = ic.id and i.is_active) as jumlah_titik_interaktif_aktif
from public.interactive_comics ic
join public.chapters ch on ch.id = ic.chapter_id
where ic.comic_key = 'bindo_bab1_komik_kosakata';

-- B. Pastikan tabel komik tidak dapat diakses langsung oleh anon/authenticated
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'interactive_comics',
    'comic_panels',
    'comic_interactions',
    'student_comic_progress',
    'student_comic_interaction_progress'
  )
  and grantee in ('anon', 'authenticated', 'public')
order by table_name, grantee;

-- C. Pastikan ps_api_comic & helper internal TIDAK bisa dipanggil langsung anon/authenticated
select routine_name, grantee, privilege_type
from information_schema.role_routine_grants
where routine_schema = 'public'
  and (routine_name like 'ps_cm_%' or routine_name in ('ps_api', 'ps_api_comic'))
order by routine_name, grantee;
*/
