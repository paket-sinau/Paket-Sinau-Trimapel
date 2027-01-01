-- ============================================================================
-- PAKET SINAU TRIMAPEL — LABORATORIUM MAYA GELOMBANG 3 (KELUARGA D: BANGUN)
-- ============================================================================
-- 4 lab Matematika baru: Bab 7, 8, 18, 19 (masing-masing 3 tugas = 12 tugas)
-- Seluruhnya memakai keluarga 'D' (sudah diizinkan CHECK constraint lama).
-- Mempertahankan Gelombang 0 + 1 + 2 (15 lab lama) dan seluruh data lama.
-- Tidak mengubah public.ps_api atau public.ps_api_virtual_lab.
-- Tidak ada DROP TABLE, DELETE, TRUNCATE, ataupun lencana baru.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD PRASYARAT GELOMBANG 0 + 1 + 2
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.virtual_labs') is null
     or to_regclass('public.virtual_lab_tasks') is null
     or to_regclass('public.student_lab_task_progress') is null
     or to_regclass('public.student_lab_completion') is null then
    raise exception 'GUARD_FAILED: Tabel Laboratorium Maya belum ditemukan.';
  end if;

  if to_regprocedure('public.ps_api_virtual_lab(text,text,jsonb,jsonb)') is null then
    raise exception 'GUARD_FAILED: Fungsi public.ps_api_virtual_lab belum ditemukan.';
  end if;

  if to_regclass('public.chapters') is null or to_regclass('public.subjects') is null then
    raise exception 'GUARD_FAILED: Tabel public.chapters atau public.subjects belum ditemukan.';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. PERLUAS VALIDASI & PENILAIAN SERVER public.ps_vl_validate_and_grade(...)
--    Cabang A, A/B, B, B/C, C, dan B/E dipertahankan 100% utuh.
--    Menambah cabang khusus keluarga 'D' (bangun manipulatif, kubus isometrik,
--    petak satuan, tali lingkaran, dan pengisian lapis balok).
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

  -- C Measuring Tools (Wave 2: Bab 9, 11, 13, 15, 20)
  v_tol numeric;
  v_obj_start numeric;
  v_obj_end numeric;
  v_max_scale numeric;
  v_vol numeric;
  v_poured_a boolean;
  v_poured_b boolean;
  v_weights jsonb;
  v_w_elem jsonb;
  v_w_num integer;
  v_right_sum integer;
  v_obj_mass integer;
  v_left_extra integer;
  v_exp_right_total integer;
  v_exp_left_extra integer;
  v_clock_total integer;
  v_clock_start integer;
  v_clock_delta integer;
  v_clock_diff integer;
  v_time_ans text;
  v_exp_time text;
  v_angle numeric;
  v_pro_placed boolean;
  v_angle_type text;
  v_exp_angle_type text;
  v_tool_key text;
  v_exp_tool_key text;
  v_allowed_c_units text[] := array['cm','m','ml','g','kg','menit','jam','derajat'];

  -- D Manipulative Geometry & Isometric Cubes (Wave 3: Bab 7, 8, 18, 19)
  v_allowed_d_units text[] := array['satuan','petak satuan','cm','cm²','kubus satuan','liter'];
  v_verts jsonb;
  v_x0 numeric; v_y0 numeric;
  v_x1 numeric; v_y1 numeric;
  v_x2 numeric; v_y2 numeric;
  v_x3 numeric; v_y3 numeric;
  v_area2 numeric;
  v_par02 boolean;
  v_par13 boolean;
  v_par_count integer;
  v_marked jsonb;
  v_m0 integer; v_m1 integer;
  v_lens numeric[];
  v_sort_sub jsonb;
  v_sort_exp jsonb;
  v_sort_key text;
  v_sort_ok boolean;
  v_grid_h jsonb;
  v_exp_grid_h jsonb;
  v_net_folded boolean;
  v_gw integer;
  v_gh integer;
  v_rope numeric;
  v_layers_a integer;
  v_layers_b integer;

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
  -- A2. BAB 5 — DAPUR PECAHAN (labKind = 'kitchen')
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
  -- B/C. BAB 21 — LAB KIRA-KIRA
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
  -- C. GELOMBANG 2 — ALAT UKUR INTERAKTIF (BAB 9, 11, 13, 15, 20) — tidak diubah
  -- ==========================================================================
  if p_family = 'C' then
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'unit', ''))), '');
    v_unit := nullif(lower(trim(coalesce(p_submitted->>'unit', ''))), '');

    if v_exp_unit is not null then
      if v_unit is null or not (v_unit = any(v_allowed_c_units)) then
        perform public.ps_vl_raise(400, 'Satuan pengukuran tidak valid atau kosong.');
      end if;
      if v_unit <> v_exp_unit then
        perform public.ps_vl_raise(400, 'Satuan jawaban tidak sesuai dengan satuan tugas.');
      end if;
    elsif v_unit is not null and not (v_unit = any(v_allowed_c_units)) then
      perform public.ps_vl_raise(400, 'Satuan pengukuran tidak dikenal.');
    end if;

    v_tol := coalesce(nullif(p_expected->>'tolerance', '')::numeric, 0);
    if v_tol < 0 or v_tol > 50 then
      perform public.ps_vl_raise(400, 'Konfigurasi toleransi server berada di luar batas aman.');
    end if;

    if v_lab_kind = 'ruler' then
      begin
        v_obj_start := (p_submitted->>'objectStartCm')::numeric;
        v_obj_end := (p_submitted->>'objectEndCm')::numeric;
        v_max_scale := coalesce((p_submitted->>'maxScale')::numeric, 20);
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format posisi atau panjang pada penggaris tidak valid.');
      end;
      if v_max_scale < 5 or v_max_scale > 30 or v_obj_start < 0 or v_obj_end > v_max_scale or v_obj_end < v_obj_start then
        perform public.ps_vl_raise(400, 'Posisi benda berada di luar rentang skala penggaris.');
      end if;
      if v_tol > 2 then
        perform public.ps_vl_raise(400, 'Toleransi panjang penggaris terlalu besar.');
      end if;
      v_exp_val := (p_expected->>'value')::numeric;
      if v_mode = 'choose_tool_and_measure' then
        v_tool_key := lower(trim(coalesce(p_submitted->>'selectedToolKey', '')));
        v_exp_tool_key := lower(trim(coalesce(p_expected->>'expectedToolKey', '')));
        v_is_correct := (v_tool_key = v_exp_tool_key)
          and (v_ans_val is not null and abs(v_ans_val - v_exp_val) <= v_tol);
        v_feedback := case
          when v_is_correct then 'Tepat sekali! Alat ukur dan hasil bacaanmu sudah benar.'
          when v_tool_key = '' then 'Pilih dulu alat ukur yang sesuai, lalu isi panjangnya.'
          when v_tool_key <> v_exp_tool_key then 'Alat ukurnya belum tepat untuk mengukur panjang ruang kelas.'
          else 'Alat ukurnya sudah tepat, tapi bacaan panjangnya masih belum sesuai.'
        end;
      else
        v_is_correct := (v_ans_val is not null and abs(v_ans_val - v_exp_val) <= v_tol);
        v_feedback := case
          when v_is_correct then 'Mantap! Bacaan panjang benda pada penggaris sudah tepat.'
          when v_mode = 'measure_offset' and v_ans_val is not null and p_expected ? 'expectedEndCm'
               and abs(v_ans_val - (p_expected->>'expectedEndCm')::numeric) <= 0.5
            then 'Hampir! Itu hanya angka ujung kanan. Jangan lupa kurangi dengan angka ujung kiri benda.'
          else 'Belum tepat. Perhatikan angka ujung kiri dan ujung kanan benda lalu hitung selisihnya.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    if v_lab_kind = 'cylinder' then
      begin
        v_vol := (p_submitted->>'volumeMl')::numeric;
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format volume pada gelas ukur tidak valid.');
      end;
      if v_vol is null or v_vol < 0 or v_vol > 1000 then
        perform public.ps_vl_raise(400, 'Volume cairan berada di luar rentang gelas ukur (0–1.000 ml).');
      end if;
      if v_tol > 50 then
        perform public.ps_vl_raise(400, 'Toleransi volume terlalu besar.');
      end if;
      if v_mode = 'pour' then
        v_exp_val := (p_expected->>'value')::numeric;
        v_is_correct := (abs(v_vol - v_exp_val) <= v_tol);
        v_feedback := case
          when v_is_correct then 'Pas! Tinggi permukaan cairan di gelas ukur sudah tepat.'
          else 'Belum pas. Tuang atau kurangi air hingga permukaan sejajar angka target.'
        end;
      elsif v_mode = 'read' then
        v_exp_val := (p_expected->>'value')::numeric;
        v_is_correct := (v_ans_val is not null and abs(v_ans_val - v_exp_val) <= v_tol);
        v_feedback := case
          when v_is_correct then 'Hebat! Pembacaan garis meniskus di gelas ukur sudah tepat.'
          else 'Belum tepat. Lihat lagi angka skala tepat di garis panah ungu sejajar cekungan air.'
        end;
      else
        v_poured_a := coalesce((p_submitted->>'pouredA')::boolean, false);
        v_poured_b := coalesce((p_submitted->>'pouredB')::boolean, false);
        v_choice := upper(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := upper(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
        v_is_correct := v_poured_a and v_poured_b and (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Tepat! Kedua wadah sudah dituang dan terbukti isinya lebih banyak.'
          when not (v_poured_a and v_poured_b) then 'Tuang dulu Wadah A dan Wadah B ke gelas ukur untuk membuktikan perbandingan isinya.'
          when v_choice = '' then 'Kedua wadah sudah diukur! Sekarang pilih wadah yang isinya lebih banyak.'
          else 'Coba bandingkan lagi bacaan volume Wadah A dan Wadah B di gelas ukur.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    if v_lab_kind = 'balance' then
      if v_mode = 'choose_tool' then
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
        v_is_correct := (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Benar! Alat itu paling kuat dan tepat untuk menimbang beras 10 kg.'
          when v_choice = '' then 'Pilih salah satu alat ukur berat terlebih dahulu.'
          else 'Alat tersebut belum cocok untuk massa sebesar 10 kg.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
      v_weights := coalesce(p_submitted->'rightWeights', '[]'::jsonb);
      if jsonb_typeof(v_weights) <> 'array' or jsonb_array_length(v_weights) > 20 then
        perform public.ps_vl_raise(400, 'Susunan anak timbangan tidak valid.');
      end if;
      v_right_sum := 0;
      for v_w_elem in select * from jsonb_array_elements(v_weights) loop
        begin
          v_w_num := (v_w_elem #>> '{}')::integer;
        exception when others then
          perform public.ps_vl_raise(400, 'Nilai anak timbangan harus bilangan bulat.');
        end;
        if v_w_num not in (50, 100, 200, 500) then
          perform public.ps_vl_raise(400, 'Jenis anak timbangan tidak dikenal (hanya 50, 100, 200, 500 g).');
        end if;
        v_right_sum := v_right_sum + v_w_num;
      end loop;
      begin
        v_left_extra := coalesce((p_submitted->>'leftExtraG')::integer, 0);
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format jawaban massa neraca tidak valid.');
      end;
      if v_mode = 'balance_equation' then
        v_exp_left_extra := coalesce((p_expected->>'leftExtraG')::integer, 200);
        v_exp_right_total := coalesce((p_expected->>'expectedRightTotal')::integer, 500);
        v_exp_val := (p_expected->>'expectedAnswer')::numeric;
        v_is_correct := (v_left_extra = v_exp_left_extra)
          and (v_right_sum = v_exp_right_total)
          and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Tepat sekali! Massa benda misteri berhasil ditemukan dari keseimbangan neraca.'
          when v_right_sum <> v_exp_right_total then 'Pastikan piring kanan berisi 500 g seperti keadaan awal soal (atau tekan Ulangi).'
          else 'Belum tepat. Ingat: benda + 200 g seimbang dengan 500 g.'
        end;
      else
        v_obj_mass := (p_expected->>'objectMassG')::integer;
        v_exp_val := (p_expected->>'expectedAnswer')::numeric;
        v_is_correct := (v_right_sum = v_obj_mass + v_left_extra)
          and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Mantap! Neraca seimbang sempurna dan jawaban massamu benar.'
          when v_right_sum <> v_obj_mass + v_left_extra then 'Neraca masih miring! Tambah atau lepas anak timbangan sampai benar-benar seimbang.'
          else 'Neraca sudah seimbang! Sekarang tulis total massa anak timbangan dengan tepat.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    if v_lab_kind = 'clock' then
      begin
        v_clock_total := (p_submitted->>'totalMinutes')::integer;
        v_clock_start := coalesce((p_submitted->>'startTotalMinutes')::integer, 0);
        v_clock_delta := coalesce((p_submitted->>'minuteDelta')::integer, 0);
      exception when others then
        perform public.ps_vl_raise(400, 'Format posisi jarum jam tidak valid.');
      end;
      if v_clock_total is null or v_clock_total not between 0 and 1439 then
        perform public.ps_vl_raise(400, 'Posisi jam berada di luar rentang 00.00–23.59.');
      end if;
      if v_tol > 10 then
        perform public.ps_vl_raise(400, 'Toleransi jarum jam terlalu besar.');
      end if;
      if v_mode = 'set_time' then
        v_exp_val := (p_expected->>'value')::numeric;
        v_clock_diff := least(abs((v_clock_total % 720) - (v_exp_val::integer % 720)),
                              720 - abs((v_clock_total % 720) - (v_exp_val::integer % 720)));
        v_is_correct := (v_clock_diff <= v_tol);
        v_feedback := case
          when v_is_correct then 'Tepat! Posisi jarum jam dan jarum menit sudah sesuai.'
          else 'Belum pas. Perhatikan kembali letak jarum pendek dan jarum panjangnya.'
        end;
      elsif v_mode = 'read_24h' then
        v_time_ans := trim(coalesce(p_submitted->>'timeAnswer24', ''));
        v_exp_time := trim(coalesce(p_expected->>'expectedTime24', ''));
        v_is_correct := (v_time_ans = v_exp_time);
        v_feedback := case
          when v_is_correct then 'Benar! Kamu sudah membaca waktu siang ke format 24 jam Indonesia.'
          else 'Belum tepat. Untuk waktu siang gunakan titik (contoh 14.30) dan tambahkan 12 pada jamnya.'
        end;
      else
        v_exp_val := coalesce((p_expected->>'expectedMinuteDelta')::numeric, 60);
        v_clock_diff := abs(abs(v_clock_delta) - v_exp_val);
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
        v_is_correct := (v_clock_delta <> 0)
          and (v_clock_diff <= v_tol)
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Hebat! Satu putaran penuh jarum menit membuat jarum jam maju tepat 1 jam.'
          when v_clock_delta = 0 or v_clock_diff > v_tol then 'Putar dulu jarum menit tepat satu putaran penuh (60 menit) lalu amati jarum pendek.'
          else 'Amati lagi sejauh mana jarum pendek berpindah setelah jarum menit berputar 60 menit.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    if v_lab_kind = 'protractor' then
      begin
        v_angle := (p_submitted->>'angleDeg')::numeric;
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format besar sudut tidak valid.');
      end;
      if v_angle is null or v_angle < 5 or v_angle > 175 then
        perform public.ps_vl_raise(400, 'Besar sudut berada di luar rentang busur (5°–175°).');
      end if;
      if v_tol > 10 then
        perform public.ps_vl_raise(400, 'Toleransi sudut terlalu besar.');
      end if;
      v_pro_placed := coalesce((p_submitted->>'protractorPlaced')::boolean, false);
      v_angle_type := lower(trim(coalesce(p_submitted->>'selectedAngleType', '')));
      v_exp_angle_type := lower(trim(coalesce(p_expected->>'expectedAngleType', '')));
      v_exp_val := (p_expected->>'value')::numeric;

      if v_mode = 'build_angle' then
        v_is_correct := (abs(v_angle - v_exp_val) <= v_tol)
          and (v_angle_type = v_exp_angle_type);
        v_feedback := case
          when v_is_correct then 'Keren! Sudut dan jenis sudut yang kamu buat sudah tepat.'
          when abs(v_angle - v_exp_val) > v_tol then 'Bukaan sudutnya belum pas. Coba dekatkan lagi ke angka target di busur.'
          else 'Besar sudutnya sudah pas, tapi jenis sudutnya belum tepat.'
        end;
      elsif v_mode = 'measure_angle' then
        v_is_correct := (not coalesce((p_expected->>'requireProtractor')::boolean, false) or v_pro_placed)
          and (v_ans_val is not null and abs(v_ans_val - v_exp_val) <= v_tol)
          and (v_angle_type = v_exp_angle_type);
        v_feedback := case
          when v_is_correct then 'Mantap! Kamu berhasil mengukur sudut dengan busur derajat dan menebak jenisnya.'
          when coalesce((p_expected->>'requireProtractor')::boolean, false) and not v_pro_placed
            then 'Pasang dulu busur derajat maya di titik sudut agar bisa dibaca.'
          else 'Belum tepat. Periksa kembali angka busur dan kelompok jenis sudutnya.'
        end;
      else
        v_is_correct := (v_ans_val is not null and abs(v_ans_val - v_exp_val) <= v_tol);
        v_feedback := case
          when v_is_correct then 'Tepat sekali! Besar sudut pasangannya sudah benar.'
          else 'Belum tepat. Pasang busur di garis berpotongan dan perhatikan sudut pasangan yang berjumlah 180°.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    perform public.ps_vl_raise(400, 'Jenis alat ukur keluarga C tidak dikenal.');
  end if;

  -- ==========================================================================
  -- D. GELOMBANG 3 — BANGUN MANIPULATIF & KUBUS ISOMETRIK (BAB 7, 8, 18, 19)
  --    Semua array dibatasi ukurannya, satuan diverifikasi, koordinat/kubus
  --    dan hitungan dinilai PERSIS; toleransi hanya untuk tali lingkaran (±1 cm).
  -- ==========================================================================
  if p_family = 'D' then
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'unit', ''))), '');
    v_unit := nullif(lower(trim(coalesce(p_submitted->>'unit', ''))), '');
    if v_exp_unit is not null then
      if v_unit is null or not (v_unit = any(v_allowed_d_units)) then
        perform public.ps_vl_raise(400, 'Satuan bangun tidak valid atau kosong.');
      end if;
      if v_unit <> v_exp_unit then
        perform public.ps_vl_raise(400, 'Satuan jawaban tidak sesuai dengan satuan tugas.');
      end if;
    end if;

    v_tol := coalesce(nullif(p_expected->>'tolerance', '')::numeric, 0);
    if v_tol < 0 or v_tol > 5 then
      perform public.ps_vl_raise(400, 'Konfigurasi toleransi server berada di luar batas aman.');
    end if;

    -- D1. BAB 7 — LAB SERET TITIK BANGUN
    if v_lab_kind = 'polygon_drag' then
      if v_mode = 'sort_polygons' then
        v_sort_sub := coalesce(p_submitted->'sortAssignments', '{}'::jsonb);
        v_sort_exp := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_sort_sub) <> 'object' then
          perform public.ps_vl_raise(400, 'Format sortir kartu tidak valid.');
        end if;
        v_sort_ok := true;
        for v_sort_key in select jsonb_object_keys(v_sort_exp) loop
          if coalesce(v_sort_sub->>v_sort_key, '') <> (v_sort_exp->>v_sort_key) then
            v_sort_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_sort_ok then 'Hebat! Semua kartu segi banyak sudah dikelompokkan dengan benar.'
          else 'Belum semua kartu tepat. Ingat: segi banyak beraturan memiliki semua sisi dan sudut sama.'
        end;
        return jsonb_build_object('isCorrect', v_sort_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;

      v_verts := coalesce(p_submitted->'vertices', '[]'::jsonb);
      if jsonb_typeof(v_verts) <> 'array' or jsonb_array_length(v_verts) not between 3 and 6 then
        perform public.ps_vl_raise(400, 'Jumlah titik sudut harus antara 3 sampai 6.');
      end if;

      if v_mode = 'make_trapezoid' then
        if jsonb_array_length(v_verts) <> 4 then
          perform public.ps_vl_raise(400, 'Trapesium harus memiliki tepat 4 titik sudut.');
        end if;
        begin
          v_x0 := (v_verts->0->>'x')::numeric; v_y0 := (v_verts->0->>'y')::numeric;
          v_x1 := (v_verts->1->>'x')::numeric; v_y1 := (v_verts->1->>'y')::numeric;
          v_x2 := (v_verts->2->>'x')::numeric; v_y2 := (v_verts->2->>'y')::numeric;
          v_x3 := (v_verts->3->>'x')::numeric; v_y3 := (v_verts->3->>'y')::numeric;
        exception when others then
          perform public.ps_vl_raise(400, 'Koordinat titik sudut tidak valid.');
        end;
        if v_x0 not between 0 and 12 or v_x1 not between 0 and 12 or v_x2 not between 0 and 12 or v_x3 not between 0 and 12
           or v_y0 not between 0 and 10 or v_y1 not between 0 and 10 or v_y2 not between 0 and 10 or v_y3 not between 0 and 10 then
          perform public.ps_vl_raise(400, 'Koordinat titik berada di luar papan petak.');
        end if;

        v_area2 := abs((v_x0*v_y1 - v_x1*v_y0) + (v_x1*v_y2 - v_x2*v_y1) + (v_x2*v_y3 - v_x3*v_y2) + (v_x3*v_y0 - v_x0*v_y3));
        v_par02 := (((v_x1 - v_x0) <> 0 or (v_y1 - v_y0) <> 0)
                   and ((v_x3 - v_x2) <> 0 or (v_y3 - v_y2) <> 0)
                   and abs((v_x1 - v_x0)*(v_y3 - v_y2) - (v_y1 - v_y0)*(v_x3 - v_x2)) < 0.001);
        v_par13 := (((v_x2 - v_x1) <> 0 or (v_y2 - v_y1) <> 0)
                   and ((v_x0 - v_x3) <> 0 or (v_y0 - v_y3) <> 0)
                   and abs((v_x2 - v_x1)*(v_y0 - v_y3) - (v_y2 - v_y1)*(v_x0 - v_x3)) < 0.001);
        v_par_count := (case when v_par02 then 1 else 0 end) + (case when v_par13 then 1 else 0 end);
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'tepat_sepasang_sejajar')));

        v_is_correct := (v_area2 > 0) and (v_par_count = 1) and (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Keren! Bangunmu benar-benar trapesium dan sifat yang dipilih tepat.'
          when v_area2 = 0 or v_par_count <> 1 then 'Bentuk bangun belum menjadi trapesium. Pastikan tepat sepasang sisi yang sejajar.'
          else 'Bentuk trapesiummu sudah benar! Sekarang pilih sifat utama trapesium yang tepat.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- make_isosceles: check 3 vertices form valid triangle and the 2 marked edges have EQUAL length
        if jsonb_array_length(v_verts) <> 3 then
          perform public.ps_vl_raise(400, 'Segitiga harus memiliki tepat 3 titik sudut.');
        end if;
        begin
          v_x0 := (v_verts->0->>'x')::numeric; v_y0 := (v_verts->0->>'y')::numeric;
          v_x1 := (v_verts->1->>'x')::numeric; v_y1 := (v_verts->1->>'y')::numeric;
          v_x2 := (v_verts->2->>'x')::numeric; v_y2 := (v_verts->2->>'y')::numeric;
        exception when others then
          perform public.ps_vl_raise(400, 'Koordinat titik sudut segitiga tidak valid.');
        end;
        v_area2 := abs((v_x0*v_y1 - v_x1*v_y0) + (v_x1*v_y2 - v_x2*v_y1) + (v_x2*v_y0 - v_x0*v_y2));
        v_lens := array[
          (v_x1 - v_x0)*(v_x1 - v_x0) + (v_y1 - v_y0)*(v_y1 - v_y0),
          (v_x2 - v_x1)*(v_x2 - v_x1) + (v_y2 - v_y1)*(v_y2 - v_y1),
          (v_x0 - v_x2)*(v_x0 - v_x2) + (v_y0 - v_y2)*(v_y0 - v_y2)
        ];
        v_marked := coalesce(p_submitted->'markedEqualEdges', '[]'::jsonb);
        if jsonb_typeof(v_marked) = 'array' and jsonb_array_length(v_marked) = 2 then
          begin
            v_m0 := (v_marked->0)::integer;
            v_m1 := (v_marked->1)::integer;
          exception when others then
            v_m0 := -1; v_m1 := -1;
          end;
          v_is_correct := (v_area2 > 0)
            and v_m0 between 0 and 2 and v_m1 between 0 and 2 and v_m0 <> v_m1
            and abs(v_lens[v_m0 + 1] - v_lens[v_m1 + 1]) < 0.001;
        else
          v_is_correct := false;
        end if;
        v_feedback := case
          when v_is_correct then 'Mantap! Segitiga sama kaki terbentuk dan kedua sisi sama panjang sudah ditandai.'
          when v_area2 = 0 then 'Titik-titik masih segaris. Geser salah satu titik agar membentuk segitiga.'
          else 'Belum tepat. Pastikan dua sisi benar-benar sama panjang lalu tandai kedua sisi tersebut.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- D2. BAB 8 — LAB KUBUS SATUAN (susunan eksak per sel, tanpa toleransi)
    if v_lab_kind = 'unit_cube' then
      if v_mode = 'match_target' then
        v_grid_h := coalesce(p_submitted->'gridHeights', '[]'::jsonb);
        v_exp_grid_h := coalesce(p_expected->'expectedHeights', '[]'::jsonb);
        if jsonb_typeof(v_grid_h) <> 'array' or jsonb_array_length(v_grid_h) > 3 then
          perform public.ps_vl_raise(400, 'Ukuran papan kubus melebihi batas simulasi.');
        end if;
        v_is_correct := (v_grid_h = v_exp_grid_h);
        v_feedback := case
          when v_is_correct then 'Tepat sekali! Susunan kubus satuanmu cocok di setiap petak.'
          else 'Belum tepat. Periksa kembali tinggi tumpukan tiap sel baris belakang dan baris depan.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'top_view' then
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
        v_is_correct := (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Benar! Kamu berhasil membaca tampilan susunan kubus dari atas.'
          else 'Belum tepat. Coba tekan tombol pandangan Atas untuk melihat petak mana yang kosong.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        v_net_folded := coalesce((p_submitted->>'netFoldedOnce')::boolean, false);
        v_choice := upper(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := upper(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
        v_is_correct := v_net_folded and (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Hebat! Kamu menemukan sisi yang berhadapan saat jaring-jaring dilipat.'
          when not v_net_folded then 'Tekan dulu tombol Lipat Jaring-Jaring untuk mengamati posisi tiap sisi.'
          else 'Belum tepat. Lihat lagi sisi mana yang tepat berada di seberang sisi B (Belakang).'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- D3. BAB 18 — LAB PETAK SATUAN & TALI LINGKARAN
    if v_lab_kind = 'grid_area' then
      begin
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format jawaban luas/keliling tidak valid.');
      end;

      if v_mode = 'circle_rope' then
        begin
          v_rope := (p_submitted->>'ropeLengthCm')::numeric;
        exception when others then
          perform public.ps_vl_raise(400, 'Format panjang tali lingkaran tidak valid.');
        end;
        if v_rope is null or v_rope < 0 or v_rope > 60 then
          perform public.ps_vl_raise(400, 'Panjang tali berada di luar rentang penggaris (0–60 cm).');
        end if;
        v_exp_val := (p_expected->>'value')::numeric;
        v_is_correct := (abs(v_rope - v_exp_val) <= v_tol)
          and (v_ans_val is not null and v_ans_val = (p_expected->>'expectedAnswer')::numeric);
        v_feedback := case
          when v_is_correct then 'Mantap! Tali sudah pas satu putaran dan keliling lingkaran tepat 44 cm.'
          when abs(v_rope - v_exp_val) > v_tol then 'Tarik dulu tali maya sampai pas satu putaran penuh lingkaran.'
          else 'Panjang talimu sudah pas! Sekarang tulis hasil hitungan kelilingnya secara tepat.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;

      begin
        v_gw := (p_submitted->>'width')::integer;
        v_gh := (p_submitted->>'height')::integer;
      exception when others then
        perform public.ps_vl_raise(400, 'Ukuran petak harus bilangan bulat.');
      end;
      if v_gw not between 1 and 12 or v_gh not between 1 and 10 then
        perform public.ps_vl_raise(400, 'Ukuran bangun di luar batas papan petak.');
      end if;

      if v_mode = 'rect_area_perimeter' then
        v_is_correct := (v_gw * v_gh = (p_expected->>'expectedArea')::integer)
          and (2 * (v_gw + v_gh) = (p_expected->>'expectedPerimeter')::integer)
          and (v_ans_val is not null and v_ans_val = (p_expected->>'expectedAnswer')::numeric);
        v_feedback := case
          when v_is_correct then 'Benar! Persegi panjangmu luas 24 petak dan kelilingnya 20 satuan.'
          when v_gw * v_gh <> (p_expected->>'expectedArea')::integer then 'Ubah ukuran persegi panjang sampai luasnya tepat 24 petak.'
          when 2 * (v_gw + v_gh) <> (p_expected->>'expectedPerimeter')::integer then 'Coba ukuran 6×4 agar kelilingnya tepat 20 satuan.'
          else 'Ukuran persegi panjang sudah pas! Hitung ulang jumlah panjang keempat sisinya.'
        end;
      else
        v_is_correct := (v_gw = (p_expected->>'expectedBase')::integer)
          and (v_gh = (p_expected->>'expectedHeight')::integer)
          and (v_ans_val is not null and v_ans_val = (p_expected->>'expectedAnswer')::numeric);
        v_feedback := case
          when v_is_correct then 'Tepat! Luas segitiga adalah setengah dari luas persegi panjang 6×4 = 12 petak satuan.'
          else 'Pastikan alas 6, tinggi 4, lalu hitung setengah dari 6×4.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- D4. BAB 19 — LAB ISI KUBUS (wajib isi lapis sebelum jawaban diterima!)
    if v_lab_kind = 'box_volume' then
      begin
        v_layers_a := coalesce((p_submitted->>'filledLayers')::integer, 0);
        v_layers_b := coalesce((p_submitted->>'filledLayersB')::integer, 0);
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Format jumlah lapis atau jawaban volume tidak valid.');
      end;
      if v_layers_a not between 0 and 5 or v_layers_b not between 0 and 5 then
        perform public.ps_vl_raise(400, 'Jumlah lapis di luar rentang balok.');
      end if;
      v_exp_val := (p_expected->>'expectedAnswer')::numeric;

      if v_mode = 'composite_boxes' then
        v_is_correct := (v_layers_a = (p_expected->>'expectedLayersA')::integer)
          and (v_layers_b = (p_expected->>'expectedLayersB')::integer)
          and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Hebat! Kedua balok sudah terisi penuh dan total volumenya 36 kubus satuan.'
          when v_layers_a <> (p_expected->>'expectedLayersA')::integer or v_layers_b <> (p_expected->>'expectedLayersB')::integer
            then 'Isi dulu seluruh lapis di Balok A dan Balok B dengan tombol +1 Lapis.'
          else 'Lapis sudah penuh! Jumlahkan volume Balok A dan Balok B dengan teliti.'
        end;
      else
        v_is_correct := (v_layers_a = (p_expected->>'expectedLayers')::integer)
          and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Mantap! Seluruh lapis sudah terisi dan jawaban volumenya tepat.'
          when v_layers_a <> (p_expected->>'expectedLayers')::integer
            then 'Isi dulu semua lapis wadah menggunakan tombol +1 Lapis sebelum memeriksa.'
          else 'Wadah sudah terisi penuh! Periksa kembali hasil kali panjang × lebar × tinggi.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    perform public.ps_vl_raise(400, 'Jenis lab keluarga D tidak dikenal.');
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
-- 2. SEED IDEMPOTEN 4 LAB BARU KELUARGA D + 12 TUGAS (school_id NULL = GLOBAL)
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
    raise notice 'NOTICE: Subject Matematika tidak ditemukan otomatis. Seed Gelombang 3 dilewati.';
    return;
  end if;

  -- === 1. MTK BAB 7: Lab Seret Titik Bangun (D) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 7 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab7_lab_seret_titik', 'D', 'Lab Seret Titik Bangun', 'Seret titik sudut bangun di papan petak, kenali sifat sisi sejajar, dan sortir segi banyak.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab7_lab_seret_titik';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ubah menjadi trapesium', 'Seret titik sudut bangun di papan petak sampai menjadi trapesium, lalu pilih sifat utamanya.', 'D',
       '{"family":"D","labKind":"polygon_drag","mode":"make_trapezoid","gridCols":8,"gridRows":6,"vertices":[{"x":1,"y":1},{"x":5,"y":1},{"x":5,"y":4},{"x":1,"y":4}]}'::jsonb,
       '[{"key":"tepat_sepasang_sejajar","label":"Tepat sepasang sisi sejajar"},{"key":"dua_pasang_sejajar","label":"Dua pasang sisi sejajar"},{"key":"keempat_sisi_sama","label":"Keempat sisi sama panjang"}]'::jsonb,
       '{"family":"D","labKind":"polygon_drag","mode":"make_trapezoid","expectedChoiceKey":"tepat_sepasang_sejajar"}'::jsonb,
       'Geser salah satu titik atas ke dalam agar sisi atas tetap sejajar sisi bawah, tetapi sisi kiri dan kanan tidak sejajar.',
       'Trapesium memiliki tepat sepasang sisi yang sejajar.', true),
      (v_lab_id, v_ch_id, null, 2, 'Buat segitiga sama kaki', 'Seret titik sudut atas sehingga terbentuk segitiga sama kaki, lalu tandai kedua sisi yang sama panjang.', 'D',
       '{"family":"D","labKind":"polygon_drag","mode":"make_isosceles","gridCols":8,"gridRows":6,"vertices":[{"x":1,"y":4},{"x":6,"y":4},{"x":2,"y":1}],"markedEqualEdges":[]}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"polygon_drag","mode":"make_isosceles"}'::jsonb,
       'Geser titik C tepat di tengah atas alas AB, lalu ketuk tombol kedua sisi kakinya.',
       'Segitiga sama kaki mempunyai dua sisi (kedua kakinya) yang panjangnya sama.', true),
      (v_lab_id, v_ch_id, null, 3, 'Sortir segi banyak beraturan', 'Kelompokkan seluruh kartu bangun menjadi Segi Banyak Beraturan atau Tidak Beraturan.', 'D',
       '{"family":"D","labKind":"polygon_drag","mode":"sort_polygons","sortCards":[{"key":"persegi","label":"Persegi","sides":4,"shapeKind":"square"},{"key":"segitiga_sama_sisi","label":"Segitiga sama sisi","sides":3,"shapeKind":"eq_tri"},{"key":"segi_lima_beraturan","label":"Segi lima beraturan","sides":5,"shapeKind":"pentagon"},{"key":"trapesium_sembarang","label":"Trapesium sembarang","sides":4,"shapeKind":"trapezoid"},{"key":"jajargenjang","label":"Jajargenjang","sides":4,"shapeKind":"parallelogram"},{"key":"segitiga_sembarang","label":"Segitiga sembarang","sides":3,"shapeKind":"scalene_tri"}],"sortAssignments":{}}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"polygon_drag","mode":"sort_polygons","expectedAssignments":{"persegi":"beraturan","segitiga_sama_sisi":"beraturan","segi_lima_beraturan":"beraturan","trapesium_sembarang":"tidak_beraturan","jajargenjang":"tidak_beraturan","segitiga_sembarang":"tidak_beraturan"}}'::jsonb,
       'Segi banyak beraturan memiliki semua sisi sama panjang dan semua sudut sama besar.',
       'Persegi, segitiga sama sisi, dan segi lima beraturan adalah beraturan; trapesium sembarang, jajargenjang, dan segitiga sembarang tidak beraturan.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 2. MTK BAB 8: Lab Kubus Satuan (D) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 8 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab8_lab_kubus_satuan', 'D', 'Lab Kubus Satuan', 'Susun kubus isometrik, putar sudut pandang depan/samping/atas, dan lipat jaring-jaring kubus.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab8_lab_kubus_satuan';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Susun 6 kubus sesuai target', 'Ketuk sel alas 3×2 untuk menyusun 6 kubus satuan persis seperti gambar target (belakang 2-1-1, depan 1-1-0).', 'D',
       '{"family":"D","labKind":"unit_cube","mode":"match_target","rows":2,"cols":3,"maxHeight":3,"gridHeights":[[0,0,0],[0,0,0]],"targetHeights":[[2,1,1],[1,1,0]],"viewMode":"iso","unit":"kubus satuan"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"unit_cube","mode":"match_target","expectedHeights":[[2,1,1],[1,1,0]],"unit":"kubus satuan"}'::jsonb,
       'Perhatikan tiap petak: baris belakang diisi tinggi 2, 1, 1 dan baris depan diisi tinggi 1, 1, 0.',
       'Total seluruh kubus adalah 2 + 1 + 1 + 1 + 1 + 0 = 6 kubus satuan.', true),
      (v_lab_id, v_ch_id, null, 2, 'Pilih tampilan dari atas', 'Amati susunan 6 kubus dengan tombol pandangan Atas, lalu pilih gambar tampak atas yang benar.', 'D',
       '{"family":"D","labKind":"unit_cube","mode":"top_view","rows":2,"cols":3,"maxHeight":3,"gridHeights":[[2,1,1],[1,1,0]],"targetHeights":[[2,1,1],[1,1,0]],"viewMode":"iso","unit":"kubus satuan"}'::jsonb,
       '[{"key":"top_a","label":"Pilihan A"},{"key":"top_b","label":"Pilihan B"},{"key":"top_c","label":"Pilihan C"}]'::jsonb,
       '{"family":"D","labKind":"unit_cube","mode":"top_view","expectedChoiceKey":"top_b","unit":"kubus satuan"}'::jsonb,
       'Hanya petak pojok kanan depan yang bernilai 0 (kosong).',
       'Dari atas, seluruh baris belakang terisi (3 petak) dan baris depan terisi 2 petak kiri (kanan depan kosong), yaitu Pilihan B.', true),
      (v_lab_id, v_ch_id, null, 3, 'Sisi berhadapan pada jaring kubus', 'Lipat jaring-jaring kubus bertanda huruf, lalu pilih sisi yang berhadapan dengan sisi B (Belakang).', 'D',
       '{"family":"D","labKind":"unit_cube","mode":"cube_net","netFolded":false,"netFoldedOnce":false,"netTargetFace":"B","unit":"kubus satuan"}'::jsonb,
       '[{"key":"A","label":"Sisi A (Bawah)"},{"key":"C","label":"Sisi C (Depan)"},{"key":"D","label":"Sisi D (Kiri)"},{"key":"E","label":"Sisi E (Kanan)"},{"key":"F","label":"Sisi F (Atas)"}]'::jsonb,
       '{"family":"D","labKind":"unit_cube","mode":"cube_net","expectedChoiceKey":"C","unit":"kubus satuan"}'::jsonb,
       'Tekan tombol Lipat Jaring-Jaring lalu amati sisi mana yang tepat menghadap sisi belakang.',
       'Pada kubus terlipat, sisi B (Belakang) selalu berhadapan dengan sisi C (Depan).', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 3. MTK BAB 18: Lab Petak Satuan (D) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 18 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab18_lab_petak_satuan', 'D', 'Lab Petak Satuan', 'Hitung keliling dan luas bangun di papan petak serta ukur keliling lingkaran dengan tali maya.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab18_lab_petak_satuan';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Persegi panjang luas 24 petak (6×4)', 'Atur persegi panjang menjadi 6×4 petak (luas 24), lalu hitung kelilingnya dalam satuan.', 'D',
       '{"family":"D","labKind":"grid_area","mode":"rect_area_perimeter","gridCols":10,"gridRows":8,"width":4,"height":3,"unit":"satuan"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"grid_area","mode":"rect_area_perimeter","expectedArea":24,"expectedPerimeter":20,"expectedAnswer":20,"unit":"satuan"}'::jsonb,
       'Keliling persegi panjang = 2 × (panjang + lebar).',
       'Untuk ukuran 6×4, luas = 24 petak satuan dan keliling = 2 × (6 + 4) = 20 satuan.', true),
      (v_lab_id, v_ch_id, null, 2, 'Luas segitiga alas 6 tinggi 4', 'Amati segitiga di dalam persegi panjang 6×4, lalu tulis luas segitiga dalam petak satuan.', 'D',
       '{"family":"D","labKind":"grid_area","mode":"triangle_area","gridCols":10,"gridRows":8,"width":6,"height":4,"showGuideRect":true,"unit":"petak satuan"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"grid_area","mode":"triangle_area","expectedBase":6,"expectedHeight":4,"expectedAnswer":12,"unit":"petak satuan"}'::jsonb,
       'Luas segitiga selalu setengah dari luas persegi panjang alas × tinggi.',
       'Luas segitiga = ½ × 6 × 4 = 12 petak satuan (setengah dari 24 petak).', true),
      (v_lab_id, v_ch_id, null, 3, 'Keliling lingkaran diameter 14 cm', 'Tarik tali maya sampai mengelilingi penuh lingkaran d = 14 cm, lalu tulis kelilingnya (π = 22/7).', 'D',
       '{"family":"D","labKind":"grid_area","mode":"circle_rope","diameterCm":14,"ropeLengthCm":0,"unit":"cm"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"grid_area","mode":"circle_rope","value":44,"tolerance":1,"expectedAnswer":44,"unit":"cm"}'::jsonb,
       'Gunakan rumus keliling lingkaran = π × d = 22/7 × 14.',
       'Keliling lingkaran diameter 14 cm adalah (22/7) × 14 = 44 cm.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 4. MTK BAB 19: Lab Isi Kubus (D) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 19 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab19_lab_isi_kubus', 'D', 'Lab Isi Kubus', 'Isi balok lapis demi lapis, ubah cm³ ke liter pada akuarium, dan hitung bangun gabungan.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab19_lab_isi_kubus';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Isi balok 4×3×2 lapis demi lapis', 'Tekan +1 Lapis sampai balok 4×3×2 penuh, lalu tulis jumlah kubus satuan seluruhnya.', 'D',
       '{"family":"D","labKind":"box_volume","mode":"fill_box","boxL":4,"boxW":3,"boxH":2,"filledLayers":0,"unit":"kubus satuan"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"box_volume","mode":"fill_box","expectedLayers":2,"expectedAnswer":24,"unit":"kubus satuan"}'::jsonb,
       '1 lapis berisi 4 × 3 = 12 kubus satuan. Isi 2 lapis penuh.',
       'Volume balok = 4 × 3 × 2 = 24 kubus satuan (12 kubus × 2 lapis).', true),
      (v_lab_id, v_ch_id, null, 2, 'Volume akuarium 50×30×40 cm', 'Isi seluruh lapis air akuarium sampai penuh, lalu tulis isinya dalam satuan liter (1 liter = 1.000 cm³).', 'D',
       '{"family":"D","labKind":"box_volume","mode":"aquarium_liter","boxL":5,"boxW":3,"boxH":4,"filledLayers":0,"unit":"liter"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"box_volume","mode":"aquarium_liter","expectedLayers":4,"expectedAnswer":60,"unit":"liter"}'::jsonb,
       'Volume total = 50 × 30 × 40 cm³, lalu bagi 1.000 untuk mengubah ke liter.',
       '50 × 30 × 40 = 60.000 cm³ = 60 liter.', true),
      (v_lab_id, v_ch_id, null, 3, 'Volume gabungan dua balok', 'Isi penuh Balok A (4×3×2) dan Balok B (2×3×2), lalu tulis total kubus satuan gabungannya.', 'D',
       '{"family":"D","labKind":"box_volume","mode":"composite_boxes","boxL":4,"boxW":3,"boxH":2,"filledLayers":0,"boxBL":2,"boxBW":3,"boxBH":2,"filledLayersB":0,"separated":false,"unit":"kubus satuan"}'::jsonb, '[]'::jsonb,
       '{"family":"D","labKind":"box_volume","mode":"composite_boxes","expectedLayersA":2,"expectedLayersB":2,"expectedAnswer":36,"unit":"kubus satuan"}'::jsonb,
       'Isi penuh kedua balok lalu jumlahkan hasil Balok A + Balok B.',
       'Balok A (24 kubus) + Balok B (12 kubus) = 36 kubus satuan.', true)
      on conflict do nothing;
    end if;
  end if;
end $$;

commit;

-- ============================================================================
-- 3. QUERY VERIFIKASI READ-ONLY (Jalankan terpisah sesudah commit)
-- ============================================================================
/*
-- A. Pastikan total 19 lab aktif (15 lama + 4 Gelombang 3), masing-masing 3 tugas aktif
select vl.sim_key, vl.subject, vl.family, ch.order_index as bab, ch.title as judul_bab,
       count(t.id) filter (where t.is_active) as jumlah_tugas_aktif
from public.virtual_labs vl
join public.chapters ch on ch.id = vl.chapter_id
left join public.virtual_lab_tasks t on t.lab_id = vl.id
group by vl.sim_key, vl.subject, vl.family, ch.order_index, ch.title
order by vl.subject, ch.order_index;

-- B. Pastikan fungsi internal tetap TIDAK boleh dipanggil langsung anon/authenticated
select routine_name, grantee, privilege_type
from information_schema.role_routine_grants
where routine_schema = 'public'
  and routine_name in ('ps_api', 'ps_api_virtual_lab', 'ps_vl_validate_and_grade')
order by routine_name, grantee;
*/
