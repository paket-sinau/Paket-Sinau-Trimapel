-- ============================================================================
-- PAKET SINAU TRIMAPEL — LABORATORIUM MAYA GELOMBANG 2 (KELUARGA C: ALAT UKUR)
-- ============================================================================
-- 5 lab Matematika baru: Bab 9, 11, 13, 15, 20 (masing-masing 3 tugas = 15 tugas)
-- Seluruhnya memakai keluarga 'C' (sudah diizinkan CHECK constraint lama).
-- Mempertahankan Gelombang 0 + 1 (10 lab lama) dan seluruh data lama.
-- Tidak mengubah public.ps_api atau public.ps_api_virtual_lab.
-- Tidak ada DROP TABLE, DELETE, TRUNCATE, ataupun lencana baru.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD PRASYARAT GELOMBANG 0 + 1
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
--    Cabang A (compare/kitchen/Wave 0), A/B, B (time/stairs), B/C, dan B/E
--    dipertahankan 100% utuh. Menambah cabang khusus keluarga 'C' (alat ukur)
--    dengan toleransi eksplisit dari expected_state dan validasi rentang aman.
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
  -- C. GELOMBANG 2 — ALAT UKUR INTERAKTIF (BAB 9, 11, 13, 15, 20)
  --    Toleransi diambil EKSPLISIT dari p_expected (tidak pernah dari klien).
  --    Satuan wajib valid; keseimbangan neraca & pilihan alat dinilai persis.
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

    -- C1. BAB 9 — LAB PENGGARIS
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

    -- C2. BAB 11 — LAB GELAS UKUR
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
        -- compare_containers: enforce both containers poured as proof + exact choice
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

    -- C3. BAB 13 — LAB NERACA (keseimbangan EXACT tanpa toleransi!)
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

    -- C4. BAB 15 — LAB JAM JARUM (format 24 jam Indonesia & jarum proporsional)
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
        -- full_rotation: verify clock actually rotated one full minute-hand turn (+60 min ± tol) AND exact choice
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

    -- C5. BAB 20 — LAB BUSUR DERAJAT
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
        -- supplementary_pair: 110° partner = 70° (±3° tolerance)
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
-- 2. SEED IDEMPOTEN 5 LAB BARU KELUARGA C + 15 TUGAS (school_id NULL = GLOBAL)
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
    raise notice 'NOTICE: Subject Matematika tidak ditemukan otomatis. Seed Gelombang 2 dilewati.';
    return;
  end if;

  -- === 1. MTK BAB 9: Lab Penggaris (C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 9 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab9_lab_penggaris', 'C', 'Lab Penggaris', 'Geser benda di penggaris, baca kedua ujung skala, dan pilih alat ukur panjang yang tepat.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab9_lab_penggaris';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Ukur pensil mulai di angka 0', 'Geser dan baca skala ujung kanan pensil yang dimulai dari 0 cm, lalu tulis panjangnya.', 'C',
       '{"family":"C","labKind":"ruler","mode":"measure","objectLabel":"Pensil","objectStartCm":0,"objectLengthCm":12,"objectEndCm":12,"maxScale":20,"unit":"cm"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"ruler","mode":"measure","value":12,"tolerance":0.5,"unit":"cm"}'::jsonb,
       'Karena ujung kiri tepat di angka 0, panjang benda sama dengan bacaan ujung kanannya.',
       'Ujung kiri pensil di 0 cm dan ujung kanan di 12 cm, sehingga panjang pensil adalah 12 − 0 = 12 cm.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ukur penghapus mulai di angka 3', 'Penghapus dimulai dari angka 3 cm dan berakhir di 10 cm. Berapa cm panjang penghapus itu?', 'C',
       '{"family":"C","labKind":"ruler","mode":"measure_offset","objectLabel":"Penghapus","objectStartCm":3,"objectLengthCm":7,"objectEndCm":10,"maxScale":20,"unit":"cm"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"ruler","mode":"measure_offset","value":7,"tolerance":0.5,"unit":"cm","expectedStartCm":3,"expectedEndCm":10}'::jsonb,
       'Jangan hanya membaca angka ujung kanan. Hitung selisih ujung kanan dan ujung kiri.',
       'Panjang penghapus adalah angka ujung kanan dikurangi ujung kiri: 10 − 3 = 7 cm.', true),
      (v_lab_id, v_ch_id, null, 3, 'Ukur panjang ruang kelas', 'Pilih alat ukur yang paling tepat untuk ruang kelas (penggaris atau meteran), lalu tulis panjangnya dalam meter.', 'C',
       '{"family":"C","labKind":"ruler","mode":"choose_tool_and_measure","objectLabel":"Ruang Kelas","objectStartCm":0,"objectLengthCm":8,"objectEndCm":8,"maxScale":10,"unit":"m"}'::jsonb,
       '[{"key":"penggaris","label":"Penggaris 30 cm"},{"key":"meteran","label":"Meteran gulung"}]'::jsonb,
       '{"family":"C","labKind":"ruler","mode":"choose_tool_and_measure","expectedToolKey":"meteran","value":8,"tolerance":0.5,"unit":"m"}'::jsonb,
       'Ruang kelas sangat panjang. Pilih alat gulung yang mampu mengukur satuan meter.',
       'Meteran gulung adalah alat yang tepat untuk mengukur ruang kelas, dan panjang gambar ruang kelas adalah 8 m.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 2. MTK BAB 11: Lab Gelas Ukur (C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 11 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab11_lab_gelas_ukur', 'C', 'Lab Gelas Ukur', 'Tuang cairan, baca permukaan meniskus sejajar mata, dan buktikan isi dua wadah.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab11_lab_gelas_ukur';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Tuang air sampai 250 ml', 'Gunakan tombol tuang atau penggeser permukaan untuk mengisi gelas ukur sampai 250 ml.', 'C',
       '{"family":"C","labKind":"cylinder","mode":"pour","maxVolumeMl":500,"volumeMl":0,"unit":"ml","readOnlyLiquid":false}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"cylinder","mode":"pour","value":250,"tolerance":10,"unit":"ml"}'::jsonb,
       'Tekan +100 ml dua kali lalu +50 ml sekali agar garis air tepat sejajar tanda 250.',
       '250 ml berada tepat di tengah antara garis 200 ml dan 300 ml.', true),
      (v_lab_id, v_ch_id, null, 2, 'Baca volume cairan di gelas ukur', 'Amati posisi garis panah ungu sejajar cekungan air (meniskus), lalu tulis volumenya dalam ml.', 'C',
       '{"family":"C","labKind":"cylinder","mode":"read","maxVolumeMl":500,"volumeMl":375,"unit":"ml","readOnlyLiquid":true}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"cylinder","mode":"read","value":375,"tolerance":25,"unit":"ml"}'::jsonb,
       'Perhatikan tiap garis kecil bernilai 25 ml di atas tanda 300 ml.',
       'Permukaan air sejajar di tiga garis kecil di atas 300 ml (300 + 75 = 375 ml).', true),
      (v_lab_id, v_ch_id, null, 3, 'Bandingkan isi Wadah A dan Wadah B', 'Tuang kedua wadah A dan B ke gelas ukur untuk membuktikannya, lalu pilih wadah yang berisi lebih banyak.', 'C',
       '{"family":"C","labKind":"cylinder","mode":"compare_containers","maxVolumeMl":800,"volumeMl":0,"unit":"ml","containerAMl":400,"containerBMl":650,"pouredA":false,"pouredB":false}'::jsonb,
       '[{"key":"A","label":"Wadah A"},{"key":"B","label":"Wadah B"}]'::jsonb,
       '{"family":"C","labKind":"cylinder","mode":"compare_containers","expectedChoiceKey":"B","requireBothPoured":true,"containerAMl":400,"containerBMl":650,"tolerance":0,"unit":"ml"}'::jsonb,
       'Pastikan kamu menekan tombol Tuang Wadah A dan Tuang Wadah B terlebih dahulu.',
       'Setelah dituang ke gelas ukur, Wadah A berisi 400 ml dan Wadah B berisi 650 ml. Jadi Wadah B berisi lebih banyak.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 3. MTK BAB 13: Lab Neraca (C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 13 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab13_lab_neraca', 'C', 'Lab Neraca', 'Seimbangkan neraca dua lengan dengan anak timbangan dan pilih alat ukur berat yang tepat.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab13_lab_neraca';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Seimbangkan benda misteri', 'Taruh anak timbangan di piring kanan sampai lengan neraca tegak lurus seimbang, lalu tulis massanya.', 'C',
       '{"family":"C","labKind":"balance","mode":"balance","objectLabel":"Benda Misteri","objectMassG":350,"leftExtraG":0,"rightWeights":[],"unit":"g"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"balance","mode":"balance","objectMassG":350,"leftExtraG":0,"expectedAnswer":350,"tolerance":0,"unit":"g"}'::jsonb,
       'Coba kombinasikan anak timbangan 200 g, 100 g, dan 50 g sampai indikator berubah hijau (seimbang).',
       '200 g + 100 g + 50 g = 350 g, tepat menyeimbangkan benda misteri.', true),
      (v_lab_id, v_ch_id, null, 2, 'Cari massa benda di piring kiri', 'Benda ditambah anak timbangan 200 g seimbang dengan 500 g di kanan. Berapa gram massa bendanya?', 'C',
       '{"family":"C","labKind":"balance","mode":"balance_equation","objectLabel":"Benda Misteri","objectMassG":300,"leftExtraG":200,"rightWeights":[500],"unit":"g"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"balance","mode":"balance_equation","leftExtraG":200,"expectedRightTotal":500,"expectedAnswer":300,"tolerance":0,"unit":"g"}'::jsonb,
       'Kurangi total piring kanan dengan anak timbangan tambahan yang ada di piring kiri.',
       'Karena benda + 200 g = 500 g, maka massa bendanya adalah 500 − 200 = 300 g.', true),
      (v_lab_id, v_ch_id, null, 3, 'Pilih alat untuk menimbang beras 10 kg', 'Pilih alat ukur berat yang paling tepat dan kuat untuk menimbang satu karung beras 10 kg.', 'C',
       '{"family":"C","labKind":"balance","mode":"choose_tool","objectLabel":"Beras 10 kg","objectMassG":10000,"leftExtraG":0,"rightWeights":[],"unit":"kg"}'::jsonb,
       '[{"key":"neraca_lengan","label":"Neraca lengan kecil"},{"key":"timbangan_dapur","label":"Timbangan dapur digital"},{"key":"timbangan_duduk","label":"Timbangan duduk"}]'::jsonb,
       '{"family":"C","labKind":"balance","mode":"choose_tool","expectedChoiceKey":"timbangan_duduk","tolerance":0,"unit":"kg"}'::jsonb,
       'Pilih timbangan berkapasitas besar yang memang dipakai untuk barang berat seperti karung beras.',
       'Timbangan duduk mampu menimbang benda berat seperti karung beras 10 kg dengan aman dan akurat.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 4. MTK BAB 15: Lab Jam Jarum (C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 15 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab15_lab_jam_jarum', 'C', 'Lab Jam Jarum', 'Seret jarum jam dan menit yang bergerak proporsional serta baca format 24 jam Indonesia.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab15_lab_jam_jarum';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Atur jam ke pukul 07.30', 'Seret jarum menit atau pakai tombol geser sampai jam menunjukkan pukul 07.30.', 'C',
       '{"family":"C","labKind":"clock","mode":"set_time","startTotalMinutes":360,"totalMinutes":360,"isAfternoon":false,"fixedTime":false,"minuteDelta":0,"unit":"menit"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"clock","mode":"set_time","targetHour":7,"targetMinute":30,"value":450,"tolerance":2,"unit":"menit"}'::jsonb,
       'Pukul 07.30 menempatkan jarum panjang tepat di angka 6 dan jarum pendek di tengah antara 7 dan 8.',
       'Jarum pendek berada di pertengahan 7 dan 8, sedangkan jarum panjang menunjuk angka 6 (30 menit).', true),
      (v_lab_id, v_ch_id, null, 2, 'Tulis 1.45 siang dalam format 24 jam', 'Amati jam analog siang hari di layar, lalu tulis waktunya dalam format 24 jam memakai tanda titik.', 'C',
       '{"family":"C","labKind":"clock","mode":"read_24h","startTotalMinutes":825,"totalMinutes":825,"isAfternoon":true,"fixedTime":true,"minuteDelta":0,"unit":"jam","timeAnswer24":""}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"clock","mode":"read_24h","expectedTime24":"13.45","tolerance":0,"unit":"jam"}'::jsonb,
       'Untuk waktu siang sesudah pukul 12.00, tambahkan 12 pada angka jamnya.',
       'Pukul 01.45 siang dalam format 24 jam Indonesia ditulis 13.45 (1 + 12 = 13).', true),
      (v_lab_id, v_ch_id, null, 3, 'Satu putaran penuh jarum menit', 'Putar jarum menit tepat satu putaran penuh (60 menit) dari pukul 03.00, lalu pilih sejauh apa jarum jam bergerak.', 'C',
       '{"family":"C","labKind":"clock","mode":"full_rotation","startTotalMinutes":180,"totalMinutes":180,"isAfternoon":false,"fixedTime":false,"minuteDelta":0,"unit":"menit"}'::jsonb,
       '[{"key":"tetap","label":"Tetap di angka yang sama"},{"key":"maju_1_jam","label":"Bergerak dari satu angka ke angka berikutnya (maju 1 jam)"},{"key":"maju_setengah","label":"Bergerak setengah jarak angka (30 menit)"},{"key":"satu_putaran","label":"Ikut berputar satu putaran penuh (12 jam)"}]'::jsonb,
       '{"family":"C","labKind":"clock","mode":"full_rotation","startTotalMinutes":180,"expectedMinuteDelta":60,"tolerance":2,"expectedChoiceKey":"maju_1_jam","unit":"menit"}'::jsonb,
       'Perhatikan angka mana yang ditunjuk jarum pendek sebelum dan sesudah jarum menit berputar +60 menit.',
       'Saat jarum menit menyelesaikan satu putaran penuh (60 menit), jarum jam berpindah tepat 1 angka (maju 1 jam, dari 03.00 ke 04.00).', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 5. MTK BAB 20: Lab Busur Derajat (C) ===
  select id into v_ch_id from public.chapters where subject_id = v_mtk_subject_id and order_index = 20 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'matematika', 'mtk_bab20_lab_busur_derajat', 'C', 'Lab Busur Derajat', 'Buka lengan sudut, pasang busur derajat maya, dan kenali jenis sudut lancip/siku-siku/tumpul.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'mtk_bab20_lab_busur_derajat';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Buat sudut 60°', 'Seret lengan sudut ungu sampai terbuka 60°, lalu pilih jenis sudutnya.', 'C',
       '{"family":"C","labKind":"protractor","mode":"build_angle","angleDeg":40,"givenAngleDeg":40,"fixedTargetAngle":false,"protractorPlaced":true,"unit":"derajat"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"protractor","mode":"build_angle","value":60,"tolerance":3,"expectedAngleType":"lancip","unit":"derajat"}'::jsonb,
       'Sudut yang kurang dari 90° disebut sudut lancip.',
       'Sudut 60° lebih kecil dari 90°, sehingga termasuk sudut lancip.', true),
      (v_lab_id, v_ch_id, null, 2, 'Ukur sudut pada gambar', 'Pasang busur derajat maya di titik sudut, baca besar bukaannya, lalu pilih jenis sudutnya.', 'C',
       '{"family":"C","labKind":"protractor","mode":"measure_angle","angleDeg":120,"givenAngleDeg":120,"fixedTargetAngle":true,"protractorPlaced":false,"unit":"derajat"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"protractor","mode":"measure_angle","value":120,"tolerance":3,"expectedAngleType":"tumpul","requireProtractor":true,"unit":"derajat"}'::jsonb,
       'Tekan Pasang Busur Derajat terlebih dahulu, lalu baca garis lengan di skala busur.',
       'Garis lengan berhenti pada angka 120°. Karena lebih besar dari 90°, ini adalah sudut tumpul.', true),
      (v_lab_id, v_ch_id, null, 3, 'Hitung sudut pasangan 110°', 'Pada dua garis berpotongan, satu sudut besarnya 110°. Pasang busur dan tentukan besar sudut pasangannya.', 'C',
       '{"family":"C","labKind":"protractor","mode":"supplementary_pair","angleDeg":70,"givenAngleDeg":110,"fixedTargetAngle":true,"protractorPlaced":false,"unit":"derajat"}'::jsonb, '[]'::jsonb,
       '{"family":"C","labKind":"protractor","mode":"supplementary_pair","value":70,"tolerance":3,"unit":"derajat"}'::jsonb,
       'Kedua sudut berdampingan berada pada satu garis lurus yang jumlah totalnya 180°.',
       'Karena membentuk garis lurus 180°, sudut pasangan dari 110° adalah 180° − 110° = 70°.', true)
      on conflict do nothing;
    end if;
  end if;
end $$;

commit;

-- ============================================================================
-- 3. QUERY VERIFIKASI READ-ONLY (Jalankan terpisah sesudah commit)
-- ============================================================================
/*
-- A. Pastikan total 15 lab aktif (2 Gelombang 0 + 8 Gelombang 1 + 5 Gelombang 2), masing-masing 3 tugas aktif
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
