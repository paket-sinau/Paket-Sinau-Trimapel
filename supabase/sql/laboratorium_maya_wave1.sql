-- ============================================================================
-- PAKET SINAU TRIMAPEL — LABORATORIUM MAYA GELOMBANG 1 (MATEMATIKA)
-- ============================================================================
-- 8 lab baru: Bab 2, 3, 5, 10, 12, 14, 16, 21 (masing-masing 3 tugas = 24 tugas)
-- Mempertahankan Gelombang 0 (MTK Bab 1 & IPAS Bab 4) dan seluruh data lama.
-- Tidak mengubah public.ps_api atau public.ps_api_virtual_lab.
-- Tidak ada DROP TABLE, DELETE, TRUNCATE, ataupun lencana baru.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD PRASYARAT GELOMBANG 0
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.virtual_labs') is null
     or to_regclass('public.virtual_lab_tasks') is null
     or to_regclass('public.student_lab_task_progress') is null
     or to_regclass('public.student_lab_completion') is null then
    raise exception 'GUARD_FAILED: Tabel Laboratorium Maya Gelombang 0 belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api_virtual_lab(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api_virtual_lab belum ditemukan.';
  end if;

  if to_regclass('public.chapters') is null or to_regclass('public.subjects') is null then
    raise exception 'GUARD_FAILED: Tabel public.chapters atau public.subjects belum ditemukan.';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. PERLUAS CHECK CONSTRAINT FAMILY SECARA IDEMPOTEN (TAMBAH A/B & B/C)
--    Tidak pernah menghapus constraint tanpa langsung memasang penggantinya.
-- ----------------------------------------------------------------------------
do $$
declare
  v_conname text;
  v_def text;
begin
  -- virtual_labs.family
  select c.conname, pg_get_constraintdef(c.oid) into v_conname, v_def
  from pg_constraint c
  where c.conrelid = 'public.virtual_labs'::regclass
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%family%';

  if v_conname is not null and (v_def not like '%A/B%' or v_def not like '%B/C%') then
    execute format('alter table public.virtual_labs drop constraint %I', v_conname);
    alter table public.virtual_labs
      add constraint virtual_labs_family_check
      check (family in ('A','B','C','D','E','F','G','H','A/B','B/C','B/E'));
  elsif v_conname is null then
    alter table public.virtual_labs
      add constraint virtual_labs_family_check
      check (family in ('A','B','C','D','E','F','G','H','A/B','B/C','B/E'));
  end if;

  -- virtual_lab_tasks.family
  v_conname := null;
  v_def := null;
  select c.conname, pg_get_constraintdef(c.oid) into v_conname, v_def
  from pg_constraint c
  where c.conrelid = 'public.virtual_lab_tasks'::regclass
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%family%';

  if v_conname is not null and (v_def not like '%A/B%' or v_def not like '%B/C%') then
    execute format('alter table public.virtual_lab_tasks drop constraint %I', v_conname);
    alter table public.virtual_lab_tasks
      add constraint virtual_lab_tasks_family_check
      check (family in ('A','B','C','D','E','F','G','H','A/B','B/C','B/E'));
  elsif v_conname is null then
    alter table public.virtual_lab_tasks
      add constraint virtual_lab_tasks_family_check
      check (family in ('A','B','C','D','E','F','G','H','A/B','B/C','B/E'));
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 2. PERLUAS VALIDASI & PENILAIAN SERVER public.ps_vl_validate_and_grade(...)
--    Perilaku Gelombang 0 (MTK Bab 1 & IPAS Bab 4) dipertahankan 100%.
--    Mendukung penuh: compare (Bab 2), A/B three_faces (Bab 3),
--    kitchen + pecahan tak wajar (Bab 5), B stairs & time (Bab 10/12/14/16),
--    dan B/C rounding/estimation (Bab 21).
-- ----------------------------------------------------------------------------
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
  v_lab_kind text;
  v_mode text;

  -- Family A (Wave 0)
  v_parts integer;
  v_shaded integer;
  v_has_cut boolean;
  v_combined boolean;
  v_exp_parts integer;
  v_exp_shaded integer;
  v_req_cut boolean;
  v_req_combined boolean;

  -- Compare (Bab 2)
  v_pa integer;
  v_sa integer;
  v_pb integer;
  v_sb integer;
  v_sign text;
  v_exp_sign text;
  v_num_a integer;
  v_den_a integer;
  v_num_b integer;
  v_den_b integer;
  v_placed jsonb;
  v_exp_order jsonb;
  v_simp_n integer;
  v_simp_d integer;
  v_exp_n integer;
  v_exp_d integer;

  -- Kitchen (Bab 5)
  v_k_den integer;
  v_k_whole integer;
  v_k_shaded integer;
  v_ans_n integer;
  v_ans_d integer;
  v_poured boolean;
  v_plates jsonb;
  v_exp_plates jsonb;

  -- A/B Three Faces (Bab 3)
  v_cells integer;
  v_dec_ans numeric;
  v_pct_ans numeric;
  v_price_ans numeric;

  -- B Stairs & Time (Bab 10, 12, 14, 16)
  v_domain text;
  v_unit text;
  v_val numeric;
  v_ans_val numeric;
  v_exp_val numeric;
  v_exp_unit text;
  v_bridge boolean;
  v_start_m integer;
  v_end_m integer;
  v_allowed_units text[];

  -- B/E Phase Change (Wave 0 IPAS Bab 4)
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

  v_lab_kind := lower(trim(coalesce(p_expected->>'labKind', p_submitted->>'labKind', '')));
  v_mode := lower(trim(coalesce(p_expected->>'mode', p_submitted->>'mode', '')));

  -- ==========================================================================
  -- A1. BAB 2 — TIMBANGAN PECAHAN (labKind = 'compare')
  -- ==========================================================================
  if p_family = 'A' and v_lab_kind = 'compare' then
    if v_mode = 'order' then
      v_placed := coalesce(p_submitted->'placedOrder', '[]'::jsonb);
      v_exp_order := coalesce(p_expected->'expectedOrder', '[]'::jsonb);
      if jsonb_typeof(v_placed) <> 'array' then
        perform public.ps_vl_raise(400, 'Format urutan pecahan tidak valid.');
      end if;
      v_is_correct := (v_placed = v_exp_order);
      v_feedback := case
        when v_is_correct then 'Tepat sekali! Urutan pecahan dari terkecil ke terbesar sudah benar.'
        when jsonb_array_length(v_placed) < jsonb_array_length(v_exp_order) then 'Belum semua kartu pecahan ditaruh di garis bilangan.'
        else 'Urutannya belum tepat. Coba bandingkan letak titik tiap pecahan di garis bilangan.'
      end;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    elsif v_mode = 'simplify' then
      begin
        v_simp_n := (p_submitted->>'simplifyNum')::integer;
        v_simp_d := (p_submitted->>'simplifyDen')::integer;
      exception when others then
        perform public.ps_vl_raise(400, 'Pecahan penyederhanaan tidak valid.');
      end;
      if v_simp_d is null or v_simp_d < 1 or v_simp_d > 36 or v_simp_n is null or v_simp_n < 0 or v_simp_n > v_simp_d then
        perform public.ps_vl_raise(400, 'Nilai pecahan berada di luar rentang.');
      end if;
      v_exp_n := (p_expected->>'expectedNum')::integer;
      v_exp_d := (p_expected->>'expectedDen')::integer;
      v_is_correct := (v_simp_n = v_exp_n and v_simp_d = v_exp_d);
      v_feedback := case
        when v_is_correct then 'Benar! Pecahan sudah berada pada bentuk paling sederhana.'
        when v_simp_n * v_exp_d = v_exp_n * v_simp_d then 'Nilainya sudah sama, tapi masih bisa dibagi lagi agar paling sederhana.'
        else 'Belum tepat. Bagi pembilang dan penyebut dengan angka yang sama.'
      end;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    else
      -- mode compare: two bars + sign <, >, =
      begin
        v_pa := (p_submitted->>'partsA')::integer;
        v_sa := (p_submitted->>'shadedA')::integer;
        v_pb := (p_submitted->>'partsB')::integer;
        v_sb := (p_submitted->>'shadedB')::integer;
      exception when others then
        perform public.ps_vl_raise(400, 'Nilai batang perbandingan tidak valid.');
      end;
      if v_pa not between 2 and 18 or v_pb not between 2 and 18 or v_sa not between 0 and v_pa or v_sb not between 0 and v_pb then
        perform public.ps_vl_raise(400, 'Nilai potongan atau arsiran batang di luar rentang.');
      end if;
      v_sign := trim(coalesce(p_submitted->>'comparisonSign', ''));
      if v_sign not in ('<', '>', '=') then
        return jsonb_build_object('isCorrect', false, 'feedback', 'Pilih tanda <, =, atau > terlebih dahulu.', 'cleanState', p_submitted);
      end if;
      v_num_a := (p_expected->>'targetNumA')::integer;
      v_den_a := (p_expected->>'targetDenA')::integer;
      v_num_b := (p_expected->>'targetNumB')::integer;
      v_den_b := (p_expected->>'targetDenB')::integer;
      v_exp_sign := trim(coalesce(p_expected->>'expectedSign', ''));

      -- Terima pecahan senilai di masing-masing batang (mis. 3/4 atau 6/8)
      v_is_correct := (v_sa * v_den_a = v_num_a * v_pa)
        and (v_sb * v_den_b = v_num_b * v_pb)
        and (v_sign = v_exp_sign);
      v_feedback := case
        when v_is_correct then 'Hebat! Kedua batang membuktikan tanda perbandinganmu tepat.'
        else 'Belum tepat. Pastikan kedua batang menunjukkan nilai pecahan soal lalu bandingkan panjang arsirannya.'
      end;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;
  end if;

  -- ==========================================================================
  -- A2. BAB 5 — DAPUR PECAHAN (labKind = 'kitchen', dukung pecahan tak wajar!)
  -- ==========================================================================
  if p_family = 'A' and v_lab_kind = 'kitchen' then
    begin
      v_k_den := (p_submitted->>'denominator')::integer;
      v_k_whole := coalesce((p_submitted->>'wholeCount')::integer, 1);
      v_k_shaded := (p_submitted->>'shadedCount')::integer;
      v_ans_n := nullif(p_submitted->>'answerNum', '')::integer;
      v_ans_d := nullif(p_submitted->>'answerDen', '')::integer;
    exception when others then
      perform public.ps_vl_raise(400, 'Format jawaban pecahan dapur tidak valid.');
    end;
    if v_k_den not between 2 and 12 or v_k_whole not between 1 and 3 or v_k_shaded < 0 or v_k_shaded > (v_k_den * v_k_whole) then
      perform public.ps_vl_raise(400, 'Jumlah bagian batang dapur di luar rentang.');
    end if;
    v_exp_n := (p_expected->>'expectedNum')::integer;
    v_exp_d := (p_expected->>'expectedDen')::integer;

    if v_mode = 'add' then
      v_poured := coalesce((p_submitted->>'pouredCombined')::boolean, false);
      v_is_correct := v_poured and v_ans_n is not null and v_ans_d is not null and v_ans_d > 0
        and (v_ans_n * v_exp_d = v_exp_n * v_ans_d);
      v_feedback := case
        when v_is_correct then 'Mantap! Gelas sudah digabung dan hasilnya benar.'
        when not v_poured then 'Tekan dulu tombol Samakan penyebut & tuang gabung.'
        else 'Hasil pecahan belum tepat. Perhatikan tinggi air di gelas gabungan.'
      end;
    elsif v_mode = 'divide' then
      v_plates := coalesce(p_submitted->'plateCounts', '[]'::jsonb);
      v_exp_plates := coalesce(p_expected->'expectedPlateCounts', '[1,1,1]'::jsonb);
      v_is_correct := (v_plates = v_exp_plates) and v_ans_n is not null and v_ans_d is not null and v_ans_d > 0
        and (v_ans_n * v_exp_d = v_exp_n * v_ans_d);
      v_feedback := case
        when v_is_correct then 'Benar! Pizza terbagi rata dan jatah tiap anak tepat.'
        else 'Pastikan pizza dibagi rata ke 3 piring dan tulis bagian untuk 1 anak.'
      end;
    else
      -- multiply (supports improper fractions > 1 whole, e.g. 4/3 = 1 1/3!)
      v_is_correct := (v_k_shaded = coalesce((p_expected->>'expectedShadedCount')::integer, v_exp_n))
        and v_ans_n is not null and v_ans_d is not null and v_ans_d > 0
        and (v_ans_n * v_exp_d = v_exp_n * v_ans_d);
      v_feedback := case
        when v_is_correct then 'Tepat! Kamu berhasil menunjukkan pecahan lebih dari 1 batang utuh.'
        else 'Belum tepat. Arsir 2/3 sebanyak 2 kali pada dua batang yang tersedia lalu tulis pecahannya.'
      end;
    end if;

    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- A0. BAB 1 — LAB PECAHAN SENILAI GELOMBANG 0 (tidak diubah)
  -- ==========================================================================
  if p_family = 'A' then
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

    v_feedback := case
      when v_is_correct then 'Tepat sekali! Susunan pecahanmu sudah sesuai.'
      when v_req_combined and not v_combined and v_parts = v_exp_parts and v_shaded = v_exp_shaded
        then 'Pecahannya hampir benar. Pastikan kamu menekan tombol Gabungkan untuk menyederhanakan potongan.'
      else 'Belum tepat. Coba perhatikan jumlah potongan dan banyaknya bagian yang kamu arsir.'
    end;

    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- A/B. BAB 3 — LAB TIGA WAJAH
  -- ==========================================================================
  if p_family = 'A/B' then
    begin
      v_cells := (p_submitted->>'shadedCells')::integer;
      v_dec_ans := nullif(p_submitted->>'decimalAnswer', '')::numeric;
      v_pct_ans := nullif(p_submitted->>'percentAnswer', '')::numeric;
      v_price_ans := nullif(p_submitted->>'priceAnswer', '')::numeric;
    exception when others then
      perform public.ps_vl_raise(400, 'Format nilai petak atau angka tidak valid.');
    end;
    if v_cells is null or v_cells < 0 or v_cells > 100 then
      perform public.ps_vl_raise(400, 'Jumlah petak terarsir harus antara 0 sampai 100.');
    end if;

    v_is_correct := true;
    if p_expected ? 'expectedCells' and v_cells <> (p_expected->>'expectedCells')::integer then
      v_is_correct := false;
    end if;
    if p_expected ? 'expectedDecimal' and (v_dec_ans is null or v_dec_ans <> (p_expected->>'expectedDecimal')::numeric) then
      v_is_correct := false;
    end if;
    if p_expected ? 'expectedPercent' and (v_pct_ans is null or v_pct_ans <> (p_expected->>'expectedPercent')::numeric) then
      v_is_correct := false;
    end if;
    if p_expected ? 'expectedPrice' and (v_price_ans is null or v_price_ans <> (p_expected->>'expectedPrice')::numeric) then
      v_is_correct := false;
    end if;

    v_feedback := case
      when v_is_correct then 'Hebat! Arsiran petak 10×10 dan nilaimu cocok semua.'
      else 'Belum tepat. Cocokkan kembali jumlah petak terarsir dengan jawaban angka yang kamu tulis.'
    end;
    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- B. BAB 10, 12, 14 (TANGGA SATUAN) & BAB 16 (TANGGA WAKTU & DURASI)
  -- ==========================================================================
  if p_family = 'B' then
    if v_lab_kind = 'time' then
      begin
        v_start_m := coalesce((p_submitted->>'startMinutes')::integer, 0);
        v_end_m := coalesce((p_submitted->>'endMinutes')::integer, 0);
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format waktu atau jawaban durasi tidak valid.');
      end;
      if v_start_m not between 0 and 1439 or v_end_m not between 0 and 1439 then
        perform public.ps_vl_raise(400, 'Nilai menit pada garis waktu berada di luar rentang 00.00–23.59.');
      end if;
      v_exp_val := (p_expected->>'expectedAnswer')::numeric;
      v_is_correct := (v_ans_val is not null and v_ans_val = v_exp_val);
      if p_expected ? 'expectedStartMinutes' and v_start_m <> (p_expected->>'expectedStartMinutes')::integer then
        v_is_correct := false;
      end if;
      if p_expected ? 'expectedEndMinutes' and v_end_m <> (p_expected->>'expectedEndMinutes')::integer then
        v_is_correct := false;
      end if;
      v_feedback := case
        when v_is_correct then 'Tepat sekali! Hitungan waktu dan durasimu benar.'
        else 'Belum tepat. Periksa kembali tangga konversi waktu atau rentang mulai–selesai pada garis waktu.'
      end;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- Tangga satuan length / volume / mass
    v_domain := lower(trim(coalesce(p_submitted->>'domain', p_expected->>'domain', 'length')));
    v_unit := lower(trim(coalesce(p_submitted->>'currentUnit', '')));
    v_allowed_units := case v_domain
      when 'volume' then array['kl','hl','dal','l','dl','cl','ml']
      when 'mass' then array['kg','hg','dag','g','dg','cg','mg']
      else array['km','hm','dam','m','dm','cm','mm']
    end;
    if v_unit = '' or not (v_unit = any(v_allowed_units)) then
      perform public.ps_vl_raise(400, 'Satuan tangga konversi tidak dikenal.');
    end if;

    begin
      v_val := (p_submitted->>'currentValue')::numeric;
      v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
    exception when others then
      perform public.ps_vl_raise(400, 'Nilai tangga konversi harus berupa angka.');
    end;
    if v_val is null or v_val < 0 or v_val > 1000000000 then
      perform public.ps_vl_raise(400, 'Nilai pada tangga berada di luar rentang simulasi.');
    end if;

    v_exp_val := (p_expected->>'expectedAnswer')::numeric;
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'requiredUnit', ''))), '');
    v_bridge := coalesce((p_submitted->>'bridgeActive')::boolean, false);

    v_is_correct := (v_ans_val is not null and v_ans_val = v_exp_val);
    if coalesce((p_expected->>'requireBridge')::boolean, false) and not v_bridge then
      v_is_correct := false;
    end if;
    if v_exp_unit is not null and v_unit <> v_exp_unit and coalesce((p_expected->>'requireLadderUnit')::boolean, false) then
      v_is_correct := false;
    end if;

    v_feedback := case
      when v_is_correct then 'Mantap! Konversi tangga satuanmu tepat.'
      when coalesce((p_expected->>'requireBridge')::boolean, false) and not v_bridge
        then 'Coba aktifkan dulu tombol jembatan satuan isi (1 ml = 1 cm³) untuk memastikannya.'
      else 'Belum tepat. Periksa berapa anak tangga yang dilompati dan posisi koma desimalnya.'
    end;
    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- B/C. BAB 21 — LAB KIRA-KIRA (PEMBULATAN & TAKSIRAN DETERMINISTIK)
  -- ==========================================================================
  if p_family = 'B/C' then
    begin
      v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
    exception when others then
      perform public.ps_vl_raise(400, 'Hasil taksiran harus berupa angka.');
    end;
    v_exp_val := (p_expected->>'expectedAnswer')::numeric;
    v_is_correct := (v_ans_val is not null and v_ans_val = v_exp_val);
    v_feedback := case
      when v_is_correct then 'Benar! Taksiran dan pembulatanmu sangat tepat.'
      else 'Belum tepat. Cek lagi aturan 5 ke atas dibulatkan ke tetangga atas.'
    end;
    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- B/E. IPAS BAB 4 GELOMBANG 0 (tidak diubah)
  -- ==========================================================================
  if p_family = 'B/E' then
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
    if v_card <> 'kapur_barus' then
      v_phase := case when v_temp <= 0 then 'padat' when v_temp >= 100 then 'gas' else 'cair' end;
    end if;

    v_exp_card := nullif(lower(trim(coalesce(p_expected->>'requiredEventCard', ''))), '');
    v_exp_phase := nullif(lower(trim(coalesce(p_expected->>'requiredPhase', ''))), '');
    v_min_temp := nullif(p_expected->>'minTempC', '')::integer;
    v_max_temp := nullif(p_expected->>'maxTempC', '')::integer;
    v_req_cond := coalesce((p_expected->>'requireCondensation')::boolean, false);
    v_exp_choice := nullif(trim(coalesce(p_expected->>'requiredEventKey', '')), '');

    v_is_correct := true;
    if v_exp_card is not null and v_card <> v_exp_card then v_is_correct := false; end if;
    if v_exp_phase is not null and v_phase <> v_exp_phase then v_is_correct := false; end if;
    if v_min_temp is not null and v_temp < v_min_temp then v_is_correct := false; end if;
    if v_max_temp is not null and v_temp > v_max_temp then v_is_correct := false; end if;
    if v_req_cond and not v_cond_obs then v_is_correct := false; end if;
    if v_exp_choice is not null and coalesce(v_choice, '') <> v_exp_choice then v_is_correct := false; end if;

    v_feedback := case
      when v_is_correct then 'Hebat! Pengamatan dan pilihanmu sudah tepat.'
      when v_exp_choice is not null and v_choice is null
        then 'Simulasinya sudah dicoba! Jangan lupa pilih nama peristiwa atau penjelasan di bawah wadah.'
      else 'Belum tepat. Coba amati lagi perubahan wujud di wadah lalu periksa pilihanmu.'
    end;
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

  v_is_correct := (p_submitted = p_expected);
  return jsonb_build_object(
    'isCorrect', v_is_correct,
    'feedback', case when v_is_correct then 'Tepat sekali!' else 'Belum tepat, yuk coba lagi.' end,
    'cleanState', p_submitted
  );
end;
$$;

revoke all on function public.ps_vl_validate_and_grade(text, jsonb, jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. SEED IDEMPOTEN 8 LAB BARU + 24 TUGAS (school_id NULL = GLOBAL)
--    Tidak menimpa lab/tugas yang sudah ada atau diubah Admin Master.
-- ----------------------------------------------------------------------------
do $$
declare
  v_ch_id uuid;
  v_lab_id uuid;
  v_mtk_subject_id uuid;
begin
  select s.id into v_mtk_subject_id
  from public.subjects s
  where lower(coalesce(to_jsonb(s)->>'key', to_jsonb(s)->>'code', to_jsonb(s)->>'name', '')) like '%matematika%'
     or lower(coalesce(to_jsonb(s)->>'code', '')) = 'mtk-sd'
  limit 1;

  if v_mtk_subject_id is null then
    raise notice 'NOTICE: Subject Matematika tidak ditemukan otomatis. Seed Gelombang 1 dilewati.';
    return;
  end if;

  -- === 1. MTK BAB 2: Lab Timbangan Pecahan (A) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 2 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab2_timbangan_pecahan', 'A', 'Lab Timbangan Pecahan', 'Bandingkan dua batang pecahan, urutkan di garis bilangan, dan sederhanakan pecahan.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab2_timbangan_pecahan';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Bandingkan 3/4 dan 5/8', 'Ubah potongan kedua batang agar mudah dibandingkan, lalu pilih tanda <, >, atau = antara 3/4 dan 5/8.', 'A',
       '{"family":"A","labKind":"compare","mode":"compare","partsA":4,"shadedA":3,"partsB":8,"shadedB":5,"comparisonSign":null}'::jsonb, '[]'::jsonb,
       '{"labKind":"compare","mode":"compare","targetNumA":3,"targetDenA":4,"targetNumB":5,"targetDenB":8,"expectedSign":">"}'::jsonb,
       'Coba potong batang atas menjadi 8 bagian lalu bandingkan panjang arsirannya dengan 5/8.',
       'Karena 3/4 sama dengan 6/8 dan 6/8 lebih panjang dari 5/8, maka tandanya adalah > (lebih besar).', true),
      (v_lab_id, v_ch_id, null, 2, 'Urutkan 1/2, 2/3, 3/5', 'Taruh kartu pecahan di garis bilangan berurutan dari yang paling kecil sampai paling besar.', 'A',
       '{"family":"A","labKind":"compare","mode":"order","orderItems":["2/3","1/2","3/5"],"placedOrder":[]}'::jsonb, '[]'::jsonb,
       '{"labKind":"compare","mode":"order","expectedOrder":["1/2","3/5","2/3"]}'::jsonb,
       'Bandingkan posisi titik ketiga pecahan di garis bilangan antara 0 dan 1.',
       'Nilai desimalnya adalah 1/2 = 0,50, 3/5 = 0,60, dan 2/3 ≈ 0,67. Jadi urutan dari terkecil adalah 1/2, 3/5, 2/3.', true),
      (v_lab_id, v_ch_id, null, 3, 'Sederhanakan 12/18', 'Bagi pembilang dan penyebut 12/18 dengan angka yang sama hingga tidak bisa disederhanakan lagi.', 'A',
       '{"family":"A","labKind":"compare","mode":"simplify","simplifyNum":12,"simplifyDen":18,"answerNum":12,"answerDen":18}'::jsonb, '[]'::jsonb,
       '{"labKind":"compare","mode":"simplify","expectedNum":2,"expectedDen":3,"requireSimplest":true}'::jsonb,
       'Cari bilangan terbesar yang bisa membagi habis 12 dan 18 sekaligus.',
       'Dengan membagi pembilang dan penyebut oleh 6 (FPB dari 12 dan 18), 12/18 menjadi bentuk paling sederhana 2/3.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 2. MTK BAB 3: Lab Tiga Wajah (A/B) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 3 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab3_tiga_wajah', 'A/B', 'Lab Tiga Wajah', 'Arsir petak 10×10 untuk melihat pecahan, desimal, dan persen berubah bersamaan.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab3_tiga_wajah';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Arsir 35 petak', 'Arsir tepat 35 dari 100 petak, lalu tulis bentuk desimal dan persennya.', 'A/B',
       '{"family":"A/B","labKind":"three_faces","mode":"basic","shadedCells":0,"shadedIndices":[]}'::jsonb, '[]'::jsonb,
       '{"labKind":"three_faces","mode":"basic","expectedCells":35,"expectedDecimal":0.35,"expectedPercent":35}'::jsonb,
       'Persen artinya per seratus. Gunakan tombol +10 tiga kali lalu +1 lima kali.',
       '35 petak dari 100 sama dengan 35/100 = 0,35 = 35%.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ubah 3/4 ke persen', 'Buat arsiran yang nilainya sama dengan 3/4 pada petak 10×10, lalu tulis persennya.', 'A/B',
       '{"family":"A/B","labKind":"three_faces","mode":"fraction_to_percent","shadedCells":0,"shadedIndices":[]}'::jsonb, '[]'::jsonb,
       '{"labKind":"three_faces","mode":"fraction_to_percent","expectedCells":75,"expectedPercent":75}'::jsonb,
       'Kalikan pembilang dan penyebut 3/4 dengan 25 agar penyebutnya menjadi 100.',
       'Karena 3/4 = 75/100, arsirannya adalah 75 petak dan nilai persennya 75%.', true),
      (v_lab_id, v_ch_id, null, 3, 'Diskon 25% dari Rp20.000', 'Arsir potongan harga 25% pada petak, lalu hitung berapa rupiah yang harus dibayar.', 'A/B',
       '{"family":"A/B","labKind":"three_faces","mode":"discount","shadedCells":0,"shadedIndices":[],"originalPrice":20000,"discountPercent":25}'::jsonb, '[]'::jsonb,
       '{"labKind":"three_faces","mode":"discount","expectedCells":25,"expectedPrice":15000}'::jsonb,
       '25% berarti 1/4 bagian. Kurangi Rp20.000 dengan besar potongannya.',
       'Diskon 25% dari Rp20.000 adalah Rp5.000. Jadi yang harus dibayar Rp20.000 − Rp5.000 = Rp15.000.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 3. MTK BAB 5: Lab Dapur Pecahan (A) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 5 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab5_dapur_pecahan', 'A', 'Lab Dapur Pecahan', 'Gabungkan gelas takar, bagi pizza rata ke piring, dan tunjukkan pecahan lebih dari 1 utuh.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab5_dapur_pecahan';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Gabungkan 1/2 + 1/4 gelas', 'Samakan penyebut lalu tuang kedua gelas ke gelas gabungan, dan tulis pecahan hasilnya.', 'A',
       '{"family":"A","labKind":"kitchen","mode":"add","denominator":4,"wholeCount":1,"shadedCount":0,"pouredCombined":false}'::jsonb, '[]'::jsonb,
       '{"labKind":"kitchen","mode":"add","expectedNum":3,"expectedDen":4}'::jsonb,
       '1/2 sama dengan 2/4. Setelah digabung dengan 1/4, hitung total seperempatnya.',
       'Menyamakan penyebut memberi 2/4 + 1/4 = 3/4 gelas.', true),
      (v_lab_id, v_ch_id, null, 2, 'Bagi 3/4 pizza ke 3 anak', 'Bagikan potongan pizza 3/4 secara merata ke 3 piring, lalu tulis bagian tiap anak.', 'A',
       '{"family":"A","labKind":"kitchen","mode":"divide","denominator":4,"wholeCount":1,"shadedCount":3,"plateCounts":[0,0,0]}'::jsonb, '[]'::jsonb,
       '{"labKind":"kitchen","mode":"divide","expectedPlateCounts":[1,1,1],"expectedNum":1,"expectedDen":4}'::jsonb,
       'Ada 3 potong berukuran 1/4 untuk 3 piring.',
       'Membagi 3/4 secara rata ke 3 anak membuat tiap anak menerima tepat 1/4 pizza.', true),
      (v_lab_id, v_ch_id, null, 3, 'Tunjukkan 2 × 2/3 takaran', 'Arsir 2/3 sebanyak dua kali pada dua batang utuh yang tersedia, lalu tulis pecahan tak wajarnya.', 'A',
       '{"family":"A","labKind":"kitchen","mode":"multiply","denominator":3,"wholeCount":2,"shadedCount":0}'::jsonb, '[]'::jsonb,
       '{"labKind":"kitchen","mode":"multiply","expectedShadedCount":4,"expectedNum":4,"expectedDen":3}'::jsonb,
       '2 kali 2 pertiga menghasilkan 4 pertiga (lebih dari 1 batang utuh).',
       '2 × 2/3 = 4/3, yang sama dengan pecahan campuran 1 1/3.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 4. MTK BAB 10: Lab Tangga Panjang (B) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 10 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab10_tangga_panjang', 'B', 'Lab Tangga Panjang', 'Naik-turun tangga km sampai mm untuk melihat koma bergeser ×10 atau ÷10.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab10_tangga_panjang';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ubah 2,5 km ke m', 'Turunkan 2,5 km di tangga sampai satuan m, lalu ketik jawabannya.', 'B',
       '{"family":"B","labKind":"stairs","domain":"length","mode":"single","baseValue":2.5,"currentUnit":"km","currentValue":2.5,"answerUnit":"m"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"length","expectedAnswer":2500,"requiredUnit":"m"}'::jsonb,
       'Dari km turun ke m melewati 3 anak tangga (×1.000).',
       '2,5 × 1.000 = 2.500 m.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ubah 350 cm ke m', 'Naikkan 350 cm di tangga sampai satuan m, lalu ketik jawabannya.', 'B',
       '{"family":"B","labKind":"stairs","domain":"length","mode":"single","baseValue":350,"currentUnit":"cm","currentValue":350,"answerUnit":"m"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"length","expectedAnswer":3.5,"requiredUnit":"m"}'::jsonb,
       'Dari cm naik ke m melewati 2 anak tangga (÷100).',
       '350 ÷ 100 = 3,5 m.', true),
      (v_lab_id, v_ch_id, null, 3, 'Sambung 1,2 m dan 85 cm', 'Ubah tali 1,2 m ke cm dulu di tangga, lalu jumlahkan dengan 85 cm.', 'B',
       '{"family":"B","labKind":"stairs","domain":"length","mode":"combine","baseValue":1.2,"currentUnit":"m","currentValue":1.2,"secondaryLabel":"Tali kedua","secondaryValue":85,"secondaryUnit":"cm","answerUnit":"cm"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"length","expectedAnswer":205,"requiredUnit":"cm"}'::jsonb,
       'Turunkan dulu satuan m ke cm di tangga satuan, lalu tambahkan dengan panjang tali kedua.',
       '1,2 m = 120 cm, sehingga total kedua tali adalah 120 + 85 = 205 cm.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 5. MTK BAB 12: Lab Tangga Liter (B) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 12 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab12_tangga_liter', 'B', 'Lab Tangga Liter', 'Ubah satuan isi kl sampai ml serta gunakan jembatan 1 liter = 1 dm³ dan 1 ml = 1 cm³.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab12_tangga_liter';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ubah 3 liter ke ml', 'Turunkan 3 liter di tangga sampai ml, lalu tulis hasilnya.', 'B',
       '{"family":"B","labKind":"stairs","domain":"volume","mode":"single","baseValue":3,"currentUnit":"l","currentValue":3,"answerUnit":"ml"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"volume","expectedAnswer":3000,"requiredUnit":"ml"}'::jsonb,
       'Dari liter ke ml turun 3 tangga (×1.000).',
       '3 × 1.000 = 3.000 ml.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ubah 500 ml ke cm³', 'Aktifkan jembatan satuan isi untuk melihat hubungan ml dan cm³, lalu tulis jawabannya.', 'B',
       '{"family":"B","labKind":"stairs","domain":"volume","mode":"bridge","baseValue":500,"currentUnit":"ml","currentValue":500,"bridgeActive":false,"answerUnit":"cm³"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"volume","expectedAnswer":500,"requireBridge":true,"requiredUnit":"ml"}'::jsonb,
       'Ingat jembatan: 1 ml selalu sama dengan 1 cm³.',
       'Karena 1 ml = 1 cm³, maka 500 ml sama persis dengan 500 cm³.', true),
      (v_lab_id, v_ch_id, null, 3, 'Botol 1,5 liter ke gelas 250 ml', 'Ubah 1,5 liter menjadi ml dulu, lalu hitung berapa gelas ukuran 250 ml yang terisi.', 'B',
       '{"family":"B","labKind":"stairs","domain":"volume","mode":"divide_count","baseValue":1.5,"currentUnit":"l","currentValue":1.5,"secondaryLabel":"Ukuran gelas","secondaryValue":250,"secondaryUnit":"ml","answerUnit":"gelas"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"volume","expectedAnswer":6}'::jsonb,
       'Turunkan dulu liter menjadi ml di tangga, lalu bagi dengan ukuran satu gelas.',
       '1.500 ml ÷ 250 ml = 6 gelas.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 6. MTK BAB 14: Lab Tangga Berat (B) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 14 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab14_tangga_berat', 'B', 'Lab Tangga Berat', 'Naik-turun tangga kg sampai mg serta tukar kartu ton, kuintal, ons, dan pon.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab14_tangga_berat';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ubah 2 kg ke ons', 'Gunakan tangga atau kartu ons (1 ons = 1 hg) untuk mengubah 2 kg menjadi ons.', 'B',
       '{"family":"B","labKind":"stairs","domain":"mass","mode":"single","baseValue":2,"currentUnit":"kg","currentValue":2,"answerUnit":"ons"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"mass","expectedAnswer":20}'::jsonb,
       '1 kg = 10 hg = 10 ons.',
       '2 kg = 2 × 10 = 20 ons.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ubah 3 kuintal ke kg', 'Lihat kartu satuan khusus kuintal lalu tentukan 3 kuintal sama dengan berapa kg.', 'B',
       '{"family":"B","labKind":"stairs","domain":"mass","mode":"single","baseValue":3,"currentUnit":"kg","currentValue":3,"specialCardActive":"kuintal","answerUnit":"kg"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"mass","expectedAnswer":300}'::jsonb,
       'Setiap 1 kuintal bernilai 100 kg.',
       '3 kuintal = 3 × 100 = 300 kg.', true),
      (v_lab_id, v_ch_id, null, 3, 'Belanja 1,5 kg gula + 500 g tepung', 'Ubah 1,5 kg gula menjadi gram dulu, lalu jumlahkan dengan 500 g tepung.', 'B',
       '{"family":"B","labKind":"stairs","domain":"mass","mode":"combine","baseValue":1.5,"currentUnit":"kg","currentValue":1.5,"secondaryLabel":"Tepung","secondaryValue":500,"secondaryUnit":"g","answerUnit":"g"}'::jsonb, '[]'::jsonb,
       '{"labKind":"stairs","domain":"mass","expectedAnswer":2000,"requiredUnit":"g"}'::jsonb,
       'Turunkan satuan kg ke gram di tangga satuan, lalu jumlahkan dengan berat tepung.',
       '1.500 g + 500 g = 2.000 gram.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 7. MTK BAB 16: Lab Tangga Waktu & Durasi (B) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 16 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab16_tangga_waktu', 'B', 'Lab Tangga Waktu & Durasi', 'Ubah satuan waktu (×60, ×24, ×7) dan hitung lama kegiatan dengan format jam Indonesia.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab16_tangga_waktu';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ubah 2 jam 15 menit ke menit', 'Gunakan tangga 1 jam = 60 menit untuk menghitung total menit dari 2 jam 15 menit.', 'B',
       '{"family":"B","labKind":"time","mode":"convert_hm","startMinutes":0,"endMinutes":135,"currentUnit":"menit","currentValue":0,"answerUnit":"menit"}'::jsonb, '[]'::jsonb,
       '{"labKind":"time","mode":"convert_hm","expectedAnswer":135}'::jsonb,
       '2 jam = 2 × 60 = 120 menit, lalu tambahkan 15 menit.',
       '120 + 15 = 135 menit.', true),
      (v_lab_id, v_ch_id, null, 2, 'Durasi 08.20 sampai 09.05', 'Amati garis waktu mulai pukul 08.20 hingga 09.05, lalu tulis lama kegiatannya dalam menit.', 'B',
       '{"family":"B","labKind":"time","mode":"duration","startMinutes":500,"endMinutes":545,"currentUnit":"menit","currentValue":45,"answerUnit":"menit"}'::jsonb, '[]'::jsonb,
       '{"labKind":"time","mode":"duration","expectedStartMinutes":500,"expectedEndMinutes":545,"expectedAnswer":45}'::jsonb,
       'Hitung dari 08.20 ke 09.00 (40 menit), lalu tambahkan 5 menit ke 09.05.',
       'Lama kegiatan pukul 08.20–09.05 adalah 40 + 5 = 45 menit.', true),
      (v_lab_id, v_ch_id, null, 3, 'Ubah 3 pekan ke hari', 'Geser jumlah pekan di tangga waktu lalu tulis berapa hari dalam 3 pekan.', 'B',
       '{"family":"B","labKind":"time","mode":"convert_week","startMinutes":0,"endMinutes":0,"currentUnit":"pekan","currentValue":1,"answerUnit":"hari"}'::jsonb, '[]'::jsonb,
       '{"labKind":"time","mode":"convert_week","expectedAnswer":21}'::jsonb,
       'Setiap 1 pekan terdiri dari 7 hari.',
       '3 pekan = 3 × 7 = 21 hari.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 8. MTK BAB 21: Lab Kira-Kira (B/C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 21 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab21_kira_kira', 'B/C', 'Lab Kira-Kira', 'Bulatkan angka di garis bilangan, baca jarum timbangan, dan taksir total belanja.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab21_kira_kira';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Bulatkan 47 cm ke puluhan terdekat', 'Amati posisi 47 di garis bilangan antara 40 dan 50, lalu tulis hasil pembulatannya.', 'B/C',
       '{"family":"B/C","labKind":"rounding","mode":"round_number","rawValue":47,"place":10,"selectedPosition":47}'::jsonb, '[]'::jsonb,
       '{"labKind":"rounding","mode":"round_number","expectedAnswer":50}'::jsonb,
       'Angka satuan 7 lebih dari 5, jadi melompat ke puluhan atas.',
       'Karena angka satuannya 7 (≥ 5), 47 dibulatkan ke atas menjadi 50.', true),
      (v_lab_id, v_ch_id, null, 2, 'Taksir berat semangka', 'Lihat posisi jarum timbangan analog pada gambar, lalu taksir berat semangka ke kg terdekat.', 'B/C',
       '{"family":"B/C","labKind":"rounding","mode":"scale_estimate","rawValue":2.8,"place":1,"selectedPosition":2.8,"scaleWeightKg":2.8}'::jsonb, '[]'::jsonb,
       '{"labKind":"rounding","mode":"scale_estimate","expectedAnswer":3}'::jsonb,
       'Jarum sudah melewati garis tengah antara 2 dan 3 kg.',
       '2,8 kg jauh lebih dekat ke 3 kg daripada ke 2 kg, jadi taksirannya 3 kg.', true),
      (v_lab_id, v_ch_id, null, 3, 'Taksir total belanja (ratusan terdekat)', 'Bulatkan harga ketiga barang di struk ke ratusan terdekat, lalu jumlahkan total taksirannya.', 'B/C',
       '{"family":"B/C","labKind":"rounding","mode":"grocery_estimate","rawValue":7470,"place":100,"selectedPosition":7470,"items":[{"name":"Buku Tulis","price":3240},{"name":"Pensil Warna","price":1780},{"name":"Penggaris","price":2450}]}'::jsonb, '[]'::jsonb,
       '{"labKind":"rounding","mode":"grocery_estimate","expectedAnswer":7500}'::jsonb,
       'Bulatkan tiap harga barang ke ratusan terdekat (50 ke atas naik ke atas), lalu jumlahkan ketiganya.',
       '3.200 + 1.800 + 2.500 = Rp7.500.', true)
      on conflict do nothing;
    end if;
  end if;
end $$;

commit;

-- ============================================================================
-- 4. QUERY VERIFIKASI READ-ONLY (Jalankan terpisah sesudah commit)
-- ============================================================================
/*
-- A. Pastikan total 10 lab aktif (2 Gelombang 0 + 8 Gelombang 1), masing-masing 3 tugas aktif
select vl.sim_key, vl.subject, vl.family, ch.order_index as bab, ch.title as judul_bab,
       count(t.id) filter (where t.is_active) as jumlah_tugas_aktif
from public.virtual_labs vl
join public.chapters ch on ch.id = vl.chapter_id
left join public.virtual_lab_tasks t on t.lab_id = vl.id
group by vl.sim_key, vl.subject, vl.family, ch.order_index, ch.title
order by vl.subject, ch.order_index;

-- B. Pastikan constraint family sudah mencakup A/B dan B/C
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as constraint_def
from pg_constraint
where conrelid in ('public.virtual_labs'::regclass, 'public.virtual_lab_tasks'::regclass)
  and contype = 'c'
  and pg_get_constraintdef(oid) like '%family%';

-- C. Pastikan fungsi internal tetap TIDAK boleh dipanggil langsung anon/authenticated
select routine_name, grantee, privilege_type
from information_schema.role_routine_grants
where routine_schema = 'public'
  and routine_name in ('ps_api', 'ps_api_virtual_lab', 'ps_vl_validate_and_grade')
order by routine_name, grantee;
*/
