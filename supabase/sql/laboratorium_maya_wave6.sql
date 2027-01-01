-- ============================================================================
-- PAKET SINAU TRIMAPEL — LABORATORIUM MAYA GELOMBANG 6
-- (IPAS TUNTAS: SIKLUS & SISTEM — KELUARGA F, E, DAN H)
-- ============================================================================
-- 3 lab IPAS terakhir: Bab 2, 7, dan 11 (masing-masing 3 tugas = 9 tugas).
-- Total setelah dijalankan: 34 lab aktif (seluruh 23 Matematika + seluruh 11 IPAS).
-- Total tugas aktif: 102 tugas global (school_id NULL).
-- Sesudah Gelombang 6, tidak ada lagi bab terbit Matematika/IPAS yang berpesan
-- "sedang disiapkan".
-- Tanpa perubahan CHECK constraint:
--   * Bab 2 (life_cycle) dan Bab 11 (orbit_lab) memakai keluarga 'F' murni.
--   * Bab 7 (human_body) memakai keluarga 'E' murni, dibedakan dengan labKind
--     sehingga seluruh 4 lab E Gelombang 5 (Bab 5, 6, 8, 9) tidak tersentuh.
--   * Seluruh cabang Gelombang 0–5 (31 lab lama) dipertahankan 100% utuh.
--   * Tidak mengubah public.ps_api atau public.ps_api_virtual_lab.
--   * Tidak ada DROP TABLE, DELETE, TRUNCATE, PATCH_MANUAL_REQUIRED, ataupun lencana baru.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. GUARD PRASYARAT GELOMBANG 0–5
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
--    Seluruh cabang lama (31 lab Gelombang 0–5) dipertahankan 100% utuh.
--    Menambah: E/human_body (IPAS Bab 7), F/life_cycle (IPAS Bab 2),
--              dan F/orbit_lab (IPAS Bab 11).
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

  -- Wave 4: B/number_line (Bab 4), H (Bab 6), B/E/jkw_race (Bab 17), G (Bab 22, 23)
  v_jump_size integer;
  v_jump_count integer;
  v_order_key text;
  v_exp_order_key text;
  v_flow_done boolean;

  v_allowed_h_units text[] := array['bilangan','menit','jam'];
  v_sel_a jsonb;
  v_sel_b jsonb;
  v_norm_a integer[];
  v_norm_b integer[];
  v_exp_a integer[];
  v_exp_b integer[];
  v_elapsed_min integer;
  v_arr_elem jsonb;
  v_arr_num integer;

  v_allowed_jkw_units text[] := array['km','km/jam','m/detik','jam'];
  v_speed_kmh numeric;
  v_elapsed_hrs numeric;
  v_sim_run boolean;

  v_allowed_g_units text[] := array['siswa','pengunjung','gambar'];
  v_chart_vals jsonb;
  v_exp_chart_vals jsonb;
  v_icon_count integer;
  v_hi_json jsonb;
  v_hi_arr integer[];
  v_exp_hi_arr integer[];
  v_flattened boolean;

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

  -- Wave 5: IPAS Family E (Bab 6, 5, 9, 8) & Family H (Bab 1, 3, 10)
  v_w5_arr jsonb;
  v_w5_elem jsonb;
  v_w5_txt text;
  v_w5_list text[];
  v_w5_exp_list text[];
  v_w5_tested text[];
  v_w5_tested2 text[];
  v_w5_assign jsonb;
  v_w5_exp_assign jsonb;
  v_w5_key text;
  v_w5_val text;
  v_w5_ok boolean;
  v_w5_device text;
  v_w5_removed text;
  v_w5_plant text;
  v_w5_flag boolean;
  v_w5_flag2 boolean;

  -- Wave 6: IPAS Family F (Bab 2, 11) & Family E (Bab 7)
  v_w6_step integer;
  v_w6_sys text;
  v_w6_moon integer;
  v_w6_angle integer;
  v_w6_done boolean;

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
  -- B. BAB 4 (GARIS BILANGAN LOMPAT), BAB 10, 12, 14 (TANGGA) & BAB 16 (WAKTU)
  -- ==========================================================================
  if p_family = 'B' then
    -- B1. GELOMBANG 4 — MTK BAB 4: LAB GARIS BILANGAN LOMPAT
    if v_lab_kind = 'number_line' then
      begin
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Jawaban angka garis bilangan tidak valid.');
      end;

      if v_mode = 'order_of_ops' then
        v_order_key := lower(trim(coalesce(p_submitted->>'selectedOrderKey', '')));
        v_exp_order_key := lower(trim(coalesce(p_expected->>'expectedOrderKey', 'mul_then_add')));
        v_exp_val := (p_expected->>'expectedAnswer')::numeric;
        v_is_correct := (v_order_key = v_exp_order_key) and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Hebat! Kamu mendahulukan perkalian sebelum penjumlahan dan hasilnya tepat 36.'
          when v_order_key = '' then 'Pilih dulu kartu urutan pengerjaan yang benar.'
          when v_order_key <> v_exp_order_key then 'Pada operasi campuran tanpa tanda kurung, perkalian dikerjakan lebih dulu daripada penjumlahan.'
          else 'Urutanmu sudah benar! Hitung ulang 8 × 3 lalu tambahkan 12.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'flowchart' then
        v_flow_done := coalesce((p_submitted->>'flowchartDone')::boolean, false);
        v_exp_val := (p_expected->>'expectedAnswer')::numeric;
        v_is_correct := v_flow_done and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Mantap! Seluruh alur operasi selesai dan hasil akhirnya tepat 15.'
          when not v_flow_done then 'Tekan tombol Lanjut Langkah hingga ketiga tahap alur selesai.'
          else 'Alur sudah selesai! Periksa kembali hasil akhir ((5 × 4) + 10) ÷ 2.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- multiply_jump: terima semua pasangan faktor valid dengan jumpSize > 1 dan jumpCount > 1
        begin
          v_jump_size := coalesce((p_submitted->>'jumpSize')::integer, 0);
          v_jump_count := coalesce((p_submitted->>'jumpCount')::integer, 0);
        exception when others then
          perform public.ps_vl_raise(400, 'Panjang atau banyak lompatan harus bilangan bulat.');
        end;
        if v_jump_size not between 0 and 24 or v_jump_count not between 0 and 24 then
          perform public.ps_vl_raise(400, 'Nilai lompatan berada di luar rentang simulasi (0–24).');
        end if;
        v_exp_val := (p_expected->>'expectedAnswer')::numeric;
        v_is_correct := (v_jump_size > 1)
          and (v_jump_count > 1)
          and (v_jump_size * v_jump_count = v_exp_val::integer)
          and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then format('Tepat sekali! %s lompatan × %s satuan mendarat pas di angka %s.', v_jump_count, v_jump_size, v_exp_val::integer)
          when v_jump_size <= 1 or v_jump_count <= 1 then 'Gunakan lompatan perkalian (panjang dan banyak lompatan masing-masing harus lebih dari 1).'
          when v_jump_size * v_jump_count <> v_exp_val::integer then 'Katak belum mendarat tepat di target. Coba atur ulang pasangan faktor pengalinya.'
          else 'Posisi katak sudah pas di target! Pastikan kotak jawaban juga tertulis angka target.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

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
  -- H. GELOMBANG 4 — MTK BAB 6: LAB LAMPU BERKEDIP (KPK, FPB, JADWAL BUS)
  --    Himpunan integer dibatasi maks 36, diurutkan & dideduplikasi server.
  -- ==========================================================================
  if p_family = 'H' then
    -- H1. GELOMBANG 5 — IPAS BAB 1: LAB LIMA INDRA (labKind = 'five_senses')
    if v_lab_kind = 'five_senses' then
      if v_mode = 'senses_match' then
        v_w5_assign := coalesce(p_submitted->'assignments', '{}'::jsonb);
        v_w5_exp_assign := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_w5_assign) <> 'object' then
          perform public.ps_vl_raise(400, 'Format pasangan indra tidak valid.');
        end if;
        if (select count(*) from jsonb_object_keys(v_w5_assign)) > 10 then
          perform public.ps_vl_raise(400, 'Jumlah pasangan indra melebihi batas.');
        end if;
        v_w5_ok := true;
        for v_w5_key in select jsonb_object_keys(v_w5_assign) loop
          if not (v_w5_exp_assign ? v_w5_key) then
            perform public.ps_vl_raise(400, 'Kartu rangsangan tidak dikenal.');
          end if;
        end loop;
        for v_w5_key in select jsonb_object_keys(v_w5_exp_assign) loop
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val <> lower(trim(v_w5_exp_assign->>v_w5_key)) then
            v_w5_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_w5_ok then 'Hebat! Kelima rangsangan sudah terpasang pada indra yang tepat.'
          when (select count(*) from jsonb_object_keys(v_w5_assign)) < (select count(*) from jsonb_object_keys(v_w5_exp_assign))
            then 'Belum semua kartu rangsangan ditempatkan ke wadah indra.'
          else 'Masih ada pasangan rangsangan dan indra yang tertukar. Yuk periksa lagi.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'seeing_path' then
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 4 then
          perform public.ps_vl_raise(400, 'Format urutan jalur melihat tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('pantul_benda','masuk_mata','pesan_otak','melihat_benda') then
            perform public.ps_vl_raise(400, 'Kartu jalur melihat tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh ada kartu ganda pada urutan jalur melihat.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '[]'::jsonb)) as elem;
        v_w5_ok := (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Tepat sekali! Urutan jalur cahaya sampai kita melihat sudah benar.'
          when coalesce(array_length(v_w5_list, 1), 0) < coalesce(array_length(v_w5_exp_list, 1), 0)
            then 'Lengkapi keempat kartu urutan jalur melihat terlebih dahulu.'
          else 'Urutannya belum tepat. Ingat: cahaya dipantulkan benda dulu sebelum masuk ke mata.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'mata_jelas')));
        v_w5_ok := (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Benar! Kacamata membantu indra mata melihat benda dengan jelas.'
          when v_choice = '' then 'Pilih salah satu jawaban terlebih dahulu.'
          else 'Belum tepat. Pikirkan indra mana yang dibantu oleh lensa kacamata.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- H2. GELOMBANG 5 — IPAS BAB 3: LAB JAGA ALAM (labKind = 'eco_care')
    if v_lab_kind = 'eco_care' then
      if v_mode = 'mangrove_restore' then
        v_w5_flag := coalesce((p_submitted->>'mangrovePlanted')::boolean, false);
        v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'tanam_bakau')));
        v_w5_ok := v_w5_flag and v_sim_run and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Mantap! Menanam kembali pohon bakau memulihkan pantai dan menahan abrasi.'
          when not (v_w5_flag and v_sim_run) then 'Tekan dulu tombol Tanam Kembali Bakau untuk melihat perubahan pantainya.'
          else 'Simulasi sudah dijalankan! Pilih upaya pelestarian yang tepat untuk pantai rusak.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- sort_3r atau insitu_exsitu: seluruh kartu harus tepat dan tidak boleh ada kartu asing
        v_w5_assign := coalesce(p_submitted->'assignments', '{}'::jsonb);
        v_w5_exp_assign := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_w5_assign) <> 'object' then
          perform public.ps_vl_raise(400, 'Format kartu pilah tidak valid.');
        end if;
        if (select count(*) from jsonb_object_keys(v_w5_assign)) > 10 then
          perform public.ps_vl_raise(400, 'Jumlah kartu pilah melebihi batas.');
        end if;
        for v_w5_key in select jsonb_object_keys(v_w5_assign) loop
          if not (v_w5_exp_assign ? v_w5_key) then
            perform public.ps_vl_raise(400, 'Kartu pilah atau pelestarian tidak dikenal.');
          end if;
        end loop;
        v_w5_ok := true;
        for v_w5_key in select jsonb_object_keys(v_w5_exp_assign) loop
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val <> lower(trim(v_w5_exp_assign->>v_w5_key)) then
            v_w5_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_w5_ok and v_mode = 'insitu_exsitu' then 'Hebat! Kamu membedakan pelestarian in situ dan ex situ dengan benar.'
          when v_w5_ok then 'Keren! Keenam kartu 3R sudah berada di wadah yang tepat.'
          when (select count(*) from jsonb_object_keys(v_w5_assign)) < (select count(*) from jsonb_object_keys(v_w5_exp_assign))
            then 'Masih ada kartu yang belum dimasukkan ke wadah.'
          else 'Masih ada kartu yang salah wadah. Periksa lagi beda reduce, reuse, recycle atau in situ/ex situ.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- H3. GELOMBANG 5 — IPAS BAB 10: LAB PILIH ENERGI BERSIH (labKind = 'clean_energy')
    if v_lab_kind = 'clean_energy' then
      if v_mode = 'choose_plant' then
        v_w5_plant := lower(trim(coalesce(p_submitted->>'selectedPlant', '')));
        v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        if v_w5_plant <> '' and v_w5_plant not in ('plts','pltb','plta','pltp') then
          perform public.ps_vl_raise(400, 'Jenis pembangkit tidak dikenal.');
        end if;
        v_w5_ok := v_sim_run
          and (v_w5_plant = lower(trim(coalesce(p_expected->>'expectedPlant', 'plta'))))
          and (v_choice = lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'plta'))));
        v_feedback := case
          when v_w5_ok then 'Tepat sekali! Pembangkit listrik tenaga air paling cocok untuk desa di dekat sungai deras.'
          when not v_sim_run then 'Pasang pembangkit dan tekan tombol Pasang & Nyalakan Desa terlebih dahulu.'
          when v_w5_plant <> lower(trim(coalesce(p_expected->>'expectedPlant', 'plta')))
            then 'Coba pertimbangkan sumber energi terbesar di dekat desa tersebut.'
          else 'Pembangkit sudah tepat! Pilih juga jawaban yang sesuai di bawahnya.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'energy_source_match' then
        v_w5_assign := coalesce(p_submitted->'assignments', '{}'::jsonb);
        v_w5_exp_assign := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_w5_assign) <> 'object' then
          perform public.ps_vl_raise(400, 'Format pasangan energi alternatif tidak valid.');
        end if;
        if (select count(*) from jsonb_object_keys(v_w5_assign)) > 8 then
          perform public.ps_vl_raise(400, 'Jumlah pasangan energi melebihi batas.');
        end if;
        for v_w5_key in select jsonb_object_keys(v_w5_assign) loop
          if not (v_w5_exp_assign ? v_w5_key) then
            perform public.ps_vl_raise(400, 'Kartu pembangkit energi tidak dikenal.');
          end if;
        end loop;
        v_w5_ok := true;
        for v_w5_key in select jsonb_object_keys(v_w5_exp_assign) loop
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val <> lower(trim(v_w5_exp_assign->>v_w5_key)) then
            v_w5_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_w5_ok then 'Hebat! Keempat pembangkit energi alternatif sudah cocok dengan sumbernya.'
          when (select count(*) from jsonb_object_keys(v_w5_assign)) < (select count(*) from jsonb_object_keys(v_w5_exp_assign))
            then 'Lengkapi semua pasangan pembangkit dengan sumber energinya.'
          else 'Masih ada pasangan energi dan sumbernya yang kurang tepat.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- energy_saving_pick: tepat 3 kartu dari 6 kartu yang sah, tanpa duplikat
        v_w5_arr := coalesce(p_submitted->'selectedCards', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 6 then
          perform public.ps_vl_raise(400, 'Format kartu hemat energi tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('matikan_lampu','ac_seharian','cabut_charger','tv_tidur','lampu_led','buka_kulkas') then
            perform public.ps_vl_raise(400, 'Kartu tindakan hemat energi tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh memilih kartu hemat energi ganda.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(x order by x), array[]::text[]) into v_w5_list from unnest(v_w5_list) as x;
        select coalesce(array_agg(lower(trim(elem #>> '{}')) order by lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list from jsonb_array_elements(coalesce(p_expected->'expectedCards', '[]'::jsonb)) as elem;
        v_w5_ok := (coalesce(array_length(v_w5_list, 1), 0) = 3) and (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Mantap! Ketiga kartu itu benar-benar tindakan hemat energi di rumah.'
          when coalesce(array_length(v_w5_list, 1), 0) <> 3 then 'Pilih tepat 3 kartu tindakan hemat energi.'
          else 'Belum semua tepat. Hindari tindakan yang justru memboroskan listrik.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- H4. LANJUT KE MTK BAB 6 (LAB LAMPU BERKEDIP GELOMBANG 4 — tidak diubah)
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'unit', ''))), '');
    v_unit := nullif(lower(trim(coalesce(p_submitted->>'unit', ''))), '');
    if v_exp_unit is not null then
      if v_unit is null or not (v_unit = any(v_allowed_h_units)) then
        perform public.ps_vl_raise(400, 'Satuan lampu berkedip tidak valid atau kosong.');
      end if;
      if v_unit <> v_exp_unit then
        perform public.ps_vl_raise(400, 'Satuan jawaban tidak sesuai dengan satuan tugas.');
      end if;
    end if;

    if v_mode = 'bus_schedule' then
      begin
        v_elapsed_min := coalesce((p_submitted->>'elapsedMinutes')::integer, 0);
      exception when others then
        perform public.ps_vl_raise(400, 'Format menit pergeseran bus tidak valid.');
      end;
      if v_elapsed_min not between 0 and 120 then
        perform public.ps_vl_raise(400, 'Waktu pergeseran bus berada di luar rentang (0–120 menit).');
      end if;
      v_time_ans := trim(coalesce(p_submitted->>'timeAnswer', ''));
      v_exp_time := trim(coalesce(p_expected->>'expectedTime', '07.00'));
      v_exp_val := coalesce((p_expected->>'expectedElapsedMinutes')::numeric, 60);

      v_is_correct := (v_elapsed_min = v_exp_val::integer) and (v_time_ans = v_exp_time);
      v_feedback := case
        when v_is_correct then 'Tepat sekali! Kedua bus berangkat bersamaan lagi pukul 07.00.'
        when v_time_ans like '%:%' then 'Gunakan format waktu Indonesia dengan titik (contoh 07.00), bukan titik dua.'
        when v_elapsed_min <> v_exp_val::integer then 'Geser waktu setelah pukul 06.00 sampai Bus A dan Bus B menyala bersama.'
        else 'Simulasi waktunya sudah pas! Pastikan penulisan jam tepat (contoh 07.00).'
      end;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- lcm_multiples or gcd_factors: exact sorted deduplicated set match
    v_sel_a := coalesce(p_submitted->'selectedA', '[]'::jsonb);
    v_sel_b := coalesce(p_submitted->'selectedB', '[]'::jsonb);
    if jsonb_typeof(v_sel_a) <> 'array' or jsonb_typeof(v_sel_b) <> 'array'
       or jsonb_array_length(v_sel_a) > 36 or jsonb_array_length(v_sel_b) > 36 then
      perform public.ps_vl_raise(400, 'Daftar petak bilangan lampu tidak valid atau terlalu besar.');
    end if;

    v_norm_a := array[]::integer[];
    for v_arr_elem in select * from jsonb_array_elements(v_sel_a) loop
      begin
        v_arr_num := (v_arr_elem #>> '{}')::integer;
      exception when others then
        perform public.ps_vl_raise(400, 'Setiap petak lampu A harus bilangan bulat.');
      end;
      if v_arr_num not between 1 and 36 then
        perform public.ps_vl_raise(400, 'Nilai petak lampu A di luar rentang (1–36).');
      end if;
      v_norm_a := array_append(v_norm_a, v_arr_num);
    end loop;

    v_norm_b := array[]::integer[];
    for v_arr_elem in select * from jsonb_array_elements(v_sel_b) loop
      begin
        v_arr_num := (v_arr_elem #>> '{}')::integer;
      exception when others then
        perform public.ps_vl_raise(400, 'Setiap petak lampu B harus bilangan bulat.');
      end;
      if v_arr_num not between 1 and 36 then
        perform public.ps_vl_raise(400, 'Nilai petak lampu B di luar rentang (1–36).');
      end if;
      v_norm_b := array_append(v_norm_b, v_arr_num);
    end loop;

    select coalesce(array_agg(distinct x order by x), array[]::integer[]) into v_norm_a from unnest(v_norm_a) as x;
    select coalesce(array_agg(distinct x order by x), array[]::integer[]) into v_norm_b from unnest(v_norm_b) as x;

    select coalesce(array_agg(distinct (elem #>> '{}')::integer order by (elem #>> '{}')::integer), array[]::integer[])
      into v_exp_a from jsonb_array_elements(coalesce(p_expected->'expectedA', '[]'::jsonb)) as elem;
    select coalesce(array_agg(distinct (elem #>> '{}')::integer order by (elem #>> '{}')::integer), array[]::integer[])
      into v_exp_b from jsonb_array_elements(coalesce(p_expected->'expectedB', '[]'::jsonb)) as elem;

    begin
      v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
    exception when others then
      perform public.ps_vl_raise(400, 'Jawaban KPK/FPB harus berupa angka.');
    end;
    v_exp_val := (p_expected->>'expectedAnswer')::numeric;

    v_is_correct := (v_norm_a = v_exp_a) and (v_norm_b = v_exp_b) and (v_ans_val is not null and v_ans_val = v_exp_val);
    v_feedback := case
      when v_is_correct and v_mode = 'gcd_factors' then 'Hebat! Semua faktor tepat dan FPB dari 18 dan 24 adalah 6.'
      when v_is_correct then 'Mantap! Semua kelipatan tepat dan KPK dari 4 dan 6 adalah 12.'
      when v_norm_a <> v_exp_a then 'Periksa kembali angka-angka yang menyala pada Lampu A.'
      when v_norm_b <> v_exp_b then 'Periksa kembali angka-angka yang menyala pada Lampu B.'
      else 'Pola lampumu sudah tepat! Sekarang tulis nilai ' || case when v_mode = 'gcd_factors' then 'FPB' else 'KPK' end || ' dengan teliti.'
    end;
    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- G. GELOMBANG 4 — MTK BAB 22 (DIAGRAM HIDUP) & BAB 23 (BACA DIAGRAM)
  -- ==========================================================================
  if p_family = 'G' then
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'unit', ''))), '');
    v_unit := nullif(lower(trim(coalesce(p_submitted->>'unit', ''))), '');
    if v_exp_unit is not null then
      if v_unit is null or not (v_unit = any(v_allowed_g_units)) then
        perform public.ps_vl_raise(400, 'Satuan diagram tidak valid atau kosong.');
      end if;
      if v_unit <> v_exp_unit then
        perform public.ps_vl_raise(400, 'Satuan jawaban tidak sesuai dengan satuan tugas.');
      end if;
    end if;

    if v_lab_kind = 'living_chart' then
      if v_mode = 'build_pictogram' then
        begin
          v_icon_count := coalesce((p_submitted->>'iconCount')::integer, 0);
          v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
        exception when others then
          perform public.ps_vl_raise(400, 'Jumlah gambar piktogram harus bilangan bulat.');
        end;
        if v_icon_count not between 0 and 20 then
          perform public.ps_vl_raise(400, 'Jumlah gambar piktogram di luar rentang (0–20).');
        end if;
        v_exp_val := (p_expected->>'expectedIconCount')::numeric;
        v_is_correct := (v_icon_count = v_exp_val::integer) and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Benar! 4 gambar × 5 siswa tepat mewakili 20 siswa.'
          when v_icon_count <> v_exp_val::integer then 'Tekan + atau − hingga banyak gambar mewakili 20 siswa.'
          else 'Gambar piktogrammu sudah tepat! Tulis jumlah gambar yang sama di kotak jawaban.'
        end;
        return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;

      v_chart_vals := coalesce(p_submitted->'values', '[]'::jsonb);
      v_exp_chart_vals := coalesce(p_expected->'expectedValues', '[]'::jsonb);
      if jsonb_typeof(v_chart_vals) <> 'array' or jsonb_array_length(v_chart_vals) > 8 then
        perform public.ps_vl_raise(400, 'Daftar nilai diagram tidak valid atau terlalu panjang.');
      end if;
      for v_arr_elem in select * from jsonb_array_elements(v_chart_vals) loop
        begin
          v_arr_num := (v_arr_elem #>> '{}')::integer;
        exception when others then
          perform public.ps_vl_raise(400, 'Setiap nilai kategori diagram harus bilangan bulat.');
        end;
        if v_arr_num not between 0 and 30 then
          perform public.ps_vl_raise(400, 'Nilai kategori diagram berada di luar rentang (0–30).');
        end if;
      end loop;

      if v_mode = 'build_line' then
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'kamis')));
        v_is_correct := (v_chart_vals = v_exp_chart_vals) and (v_choice = v_exp_choice);
        v_feedback := case
          when v_is_correct then 'Keren! Diagram garis lengkap dan hari paling ramai adalah Kamis.'
          when v_chart_vals <> v_exp_chart_vals then 'Cek kembali tinggi titik pengunjung untuk setiap hari (Senin sampai Jumat).'
          else 'Diagram garisnya sudah benar! Sekarang pilih hari yang paling ramai pengunjung.'
        end;
      else
        v_is_correct := (v_chart_vals = v_exp_chart_vals);
        v_feedback := case
          when v_is_correct then 'Hebat! Semua batang diagram olahraga sudah sesuai tabel data.'
          else 'Belum tepat. Sesuaikan kembali nilai Berenang (8), Sepak Bola (12), Bulu Tangkis (6), dan Basket (10).'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    if v_lab_kind = 'read_chart' then
      begin
        v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
      exception when others then
        perform public.ps_vl_raise(400, 'Jawaban baca diagram harus berupa angka.');
      end;
      v_exp_val := (p_expected->>'expectedAnswer')::numeric;

      if v_mode = 'diff_max_min' then
        v_hi_json := coalesce(p_submitted->'highlightedIndices', '[]'::jsonb);
        if jsonb_typeof(v_hi_json) <> 'array' or jsonb_array_length(v_hi_json) > 8 then
          perform public.ps_vl_raise(400, 'Sorotan batang diagram tidak valid.');
        end if;
        v_hi_arr := array[]::integer[];
        for v_arr_elem in select * from jsonb_array_elements(v_hi_json) loop
          begin
            v_arr_num := (v_arr_elem #>> '{}')::integer;
          exception when others then
            perform public.ps_vl_raise(400, 'Indeks sorotan batang harus bilangan bulat.');
          end;
          if v_arr_num not between 0 and 7 then
            perform public.ps_vl_raise(400, 'Indeks sorotan batang berada di luar rentang.');
          end if;
          v_hi_arr := array_append(v_hi_arr, v_arr_num);
        end loop;
        select coalesce(array_agg(distinct x order by x), array[]::integer[]) into v_hi_arr from unnest(v_hi_arr) as x;
        select coalesce(array_agg(distinct (elem #>> '{}')::integer order by (elem #>> '{}')::integer), array[]::integer[])
          into v_exp_hi_arr from jsonb_array_elements(coalesce(p_expected->'expectedHighlighted', '[1,2]'::jsonb)) as elem;

        v_is_correct := (v_hi_arr = v_exp_hi_arr) and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Mantap! Batang Jeruk dan Mangga sudah disorot dan selisihnya tepat 8 siswa.'
          when v_hi_arr <> v_exp_hi_arr then 'Sorot dulu dua batang yang paling sedikit dan paling banyak (Jeruk dan Mangga).'
          else 'Sorotanmu sudah tepat! Hitung ulang selisih Mangga (16) dikurangi Jeruk (8).'
        end;
      elsif v_mode = 'average_flatten' then
        v_flattened := coalesce((p_submitted->>'flattened')::boolean, false);
        v_is_correct := v_flattened and (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Tepat sekali! Saat diratakan, seluruh batang sama tinggi di rata-rata 12 siswa.'
          when not v_flattened then 'Tekan dulu tombol Ratakan Batang untuk melihat garis rata-rata.'
          else 'Batang sudah diratakan! Periksa kembali total seluruh data dibagi 4 kategori.'
        end;
      else
        v_is_correct := (v_ans_val is not null and v_ans_val = v_exp_val);
        v_feedback := case
          when v_is_correct then 'Benar! Jumlah seluruh siswa pada diagram buah adalah 48 siswa.'
          else 'Belum tepat. Jumlahkan kembali keempat batang: 12 + 8 + 16 + 12.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    perform public.ps_vl_raise(400, 'Jenis lab keluarga G tidak dikenal.');
  end if;

  -- ==========================================================================
  -- E. GELOMBANG 5 — IPAS SEBAB-AKIBAT (BAB 6, 5, 9, 8)
  --    Dipisahkan ketat dari 'B/E' sehingga IPAS Bab 4 & MTK Bab 17 tidak tersentuh.
  --    Seluruh bukti manipulasi wajib dijalankan sebelum jawaban diterima.
  -- ==========================================================================
  if p_family = 'E' then
    -- E0. IPAS BAB 7: LAB TUBUH MANUSIA (labKind = 'human_body')
    --     Diletakkan di awal cabang 'E' agar 4 lab E Gelombang 5 tidak tersentuh.
    if v_lab_kind = 'human_body' then
      v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
      v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
      v_w6_sys := lower(trim(coalesce(p_submitted->>'selectedSystem', '')));
      if v_w6_sys <> '' and v_w6_sys not in ('gerak','pernapasan','pencernaan','peredaran_darah') then
        perform public.ps_vl_raise(400, 'Sistem tubuh manusia tidak dikenal.');
      end if;
      v_w6_done := coalesce((p_submitted->>'flowCompleted')::boolean, false);
      begin
        v_w6_step := coalesce(round((p_submitted->>'flowStep')::numeric)::integer, 0);
      exception when others then
        perform public.ps_vl_raise(400, 'Langkah aliran sistem tubuh harus berupa angka.');
      end;

      if v_mode = 'digestive_order' then
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 5 then
          perform public.ps_vl_raise(400, 'Format urutan organ pencernaan tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('mulut','kerongkongan','lambung','usus_halus','usus_besar') then
            perform public.ps_vl_raise(400, 'Organ pencernaan tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh ada organ ganda dalam urutan.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list
          from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '[]'::jsonb)) as elem;
        v_w5_ok := (v_w6_sys = 'pencernaan')
          and (v_w6_done or v_w6_step >= 4)
          and (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Hebat! Alur pencernaan sudah kamu jalankan dan kelima organnya berurutan tepat.'
          when v_w6_sys <> 'pencernaan' then 'Pilih tombol Sistem Pencernaan dulu untuk menelusuri jalannya makanan.'
          when not (v_w6_done or v_w6_step >= 4) then 'Tekan Langkah Berikutnya sampai aliran pencernaan selesai di usus besar.'
          when coalesce(array_length(v_w5_list, 1), 0) < 5 then 'Urutkan kelima kartu organ pencernaan dari masuknya makanan sampai penyerapan air.'
          else 'Urutan organ pencernaan belum tepat. Coba periksa kembali langkah demi langkahnya.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'disease_match' then
        v_w5_assign := coalesce(p_submitted->'assignments', '{}'::jsonb);
        v_w5_exp_assign := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_w5_assign) <> 'object' then
          perform public.ps_vl_raise(400, 'Format pasangan penyakit dan sistem tubuh tidak valid.');
        end if;
        if (select count(*) from jsonb_object_keys(v_w5_assign)) > 4 then
          perform public.ps_vl_raise(400, 'Jumlah pasangan penyakit melebihi batas.');
        end if;
        for v_w5_key in select jsonb_object_keys(v_w5_assign) loop
          if not (v_w5_exp_assign ? v_w5_key) then
            perform public.ps_vl_raise(400, 'Kartu penyakit tidak dikenal.');
          end if;
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val not in ('gerak','pernapasan','pencernaan','peredaran_darah') then
            perform public.ps_vl_raise(400, 'Wadah sistem tubuh tidak dikenal.');
          end if;
        end loop;
        v_w5_ok := true;
        for v_w5_key in select jsonb_object_keys(v_w5_exp_assign) loop
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val <> lower(trim(v_w5_exp_assign->>v_w5_key)) then
            v_w5_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_w5_ok then 'Tepat sekali! Keempat penyakit sudah terpasang pada sistem tubuh yang terganggu.'
          when (select count(*) from jsonb_object_keys(v_w5_assign)) < (select count(*) from jsonb_object_keys(v_w5_exp_assign))
            then 'Lengkapi keempat pasangan penyakit ke wadah sistem tubuh terlebih dahulu.'
          else 'Masih ada pasangan penyakit yang belum tepat. Cek kembali organ yang terkena tiap penyakit.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- respiratory_care
        v_w5_ok := (v_w6_sys = 'pernapasan')
          and (v_w6_done or v_w6_step >= 3)
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Benar! Berolahraga teratur dan menjauhi asap rokok menjaga paru-paru tetap sehat.'
          when v_w6_sys <> 'pernapasan' then 'Pilih dulu tombol Sistem Pernapasan untuk melihat jalur udara menuju paru-paru.'
          when not (v_w6_done or v_w6_step >= 3) then 'Jalankan aliran pernapasan sampai paru-paru sebelum menjawab.'
          else 'Aliran pernapasan sudah diamati! Pilih kebiasaan yang paling menjaga kesehatan paru-paru.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- E1. IPAS BAB 6: LAB DORONG-TARIK (labKind = 'push_pull')
    if v_lab_kind = 'push_pull' then
      v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
      v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
      v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
      if v_mode = 'friction_compare' then
        v_w5_arr := coalesce(p_submitted->'testedSurfaces', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 2 then
          perform public.ps_vl_raise(400, 'Format daftar permukaan yang diuji tidak valid.');
        end if;
        v_w5_tested := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('licin','kasar') then
            perform public.ps_vl_raise(400, 'Jenis permukaan tidak dikenal.');
          end if;
          if not (v_w5_txt = any(v_w5_tested)) then
            v_w5_tested := array_append(v_w5_tested, v_w5_txt);
          end if;
        end loop;
        v_w5_ok := v_sim_run
          and ('licin' = any(v_w5_tested))
          and ('kasar' = any(v_w5_tested))
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Hebat! Balok meluncur paling jauh di permukaan licin karena gaya geseknya lebih kecil.'
          when not (('licin' = any(v_w5_tested)) and ('kasar' = any(v_w5_tested)))
            then 'Dorong balok pada kedua permukaan (licin dan kasar) dulu sebelum memeriksa jawaban.'
          else 'Kedua permukaan sudah diuji! Bandingkan lagi jarak luncur baloknya.'
        end;
      elsif v_mode = 'slingshot_pull' then
        v_w5_flag := coalesce((p_submitted->>'slingshotPulled')::boolean, false);
        v_w5_ok := v_w5_flag and v_sim_run and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Benar! Saat karet ketapel ditarik lalu dilepas bekerja gaya pegas.'
          when not (v_w5_flag and v_sim_run) then 'Tekan dulu tombol Tarik Ketapel untuk melihat karet meregang.'
          else 'Simulasi ketapel sudah dicoba! Pilih nama gaya yang tepat.'
        end;
      else
        v_w5_flag := coalesce((p_submitted->>'clayPressed')::boolean, false);
        v_w5_ok := v_w5_flag and v_sim_run and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Tepat! Gaya dorong pada plastisin mengubah bentuk benda.'
          when not (v_w5_flag and v_sim_run) then 'Tekan dulu tombol Tekan Plastisin untuk mengamati perubahannya.'
          else 'Belum tepat. Perhatikan perubahan bentuk plastisin setelah ditekan.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- E2. IPAS BAB 5: LAB RANTAI ENERGI (labKind = 'energy_chain')
    if v_lab_kind = 'energy_chain' then
      v_w5_device := lower(trim(coalesce(p_submitted->>'selectedDevice', '')));
      if v_w5_device <> '' and v_w5_device not in ('lampu','kipas','setrika','bel','baterai') then
        perform public.ps_vl_raise(400, 'Alat rangkaian energi tidak dikenal.');
      end if;
      v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
      v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
      v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
      v_w5_ok := v_sim_run
        and (v_w5_device = lower(trim(coalesce(p_expected->>'expectedDevice', ''))))
        and (v_choice = v_exp_choice);
      v_feedback := case
        when v_w5_ok then 'Mantap! Rangkaian alat dan perubahan energimu sudah tepat.'
        when v_w5_device <> lower(trim(coalesce(p_expected->>'expectedDevice', '')))
          then 'Pilih dan rangkai alat yang sesuai dengan pertanyaan terlebih dahulu.'
        when not v_sim_run then 'Tekan tombol Jalankan Aliran untuk membuktikan perubahan energinya.'
        else 'Aliran sudah berjalan! Periksa kembali pilihan perubahan energinya.'
      end;
      return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- E3. IPAS BAB 9: LAB SENTER & BOTOL NADA (labKind = 'light_sound')
    if v_lab_kind = 'light_sound' then
      v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
      if v_mode = 'flashlight_materials' then
        v_w5_arr := coalesce(p_submitted->'testedMaterials', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 3 then
          perform public.ps_vl_raise(400, 'Format benda yang diuji senter tidak valid.');
        end if;
        v_w5_tested := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('kaca_bening','karton','kaca_buram') then
            perform public.ps_vl_raise(400, 'Benda uji senter tidak dikenal.');
          end if;
          if not (v_w5_txt = any(v_w5_tested)) then
            v_w5_tested := array_append(v_w5_tested, v_w5_txt);
          end if;
        end loop;
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'kaca_bening')));
        v_w5_ok := v_sim_run
          and ('kaca_bening' = any(v_w5_tested))
          and ('karton' = any(v_w5_tested))
          and ('kaca_buram' = any(v_w5_tested))
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Hebat! Cahaya menembus jelas melalui kaca bening.'
          when coalesce(array_length(v_w5_tested, 1), 0) < 3 then 'Nyalakan senter pada ketiga benda (kaca bening, karton, dan kaca buram) terlebih dahulu.'
          else 'Ketiga benda sudah diuji! Pilih benda yang ditembus cahaya dengan jelas.'
        end;
      elsif v_mode = 'bottle_pitch_order' then
        v_w5_arr := coalesce(p_submitted->'testedBottles', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 3 then
          perform public.ps_vl_raise(400, 'Format daftar botol tidak valid.');
        end if;
        v_w5_tested2 := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('penuh','sedang','sedikit') then
            perform public.ps_vl_raise(400, 'Botol tidak dikenal.');
          end if;
          if not (v_w5_txt = any(v_w5_tested2)) then
            v_w5_tested2 := array_append(v_w5_tested2, v_w5_txt);
          end if;
        end loop;
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 3 then
          perform public.ps_vl_raise(400, 'Format urutan botol nada tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('penuh','sedang','sedikit') then
            perform public.ps_vl_raise(400, 'Kartu botol tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh ada botol ganda dalam urutan.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '["penuh","sedang","sedikit"]'::jsonb)) as elem;
        v_w5_ok := (coalesce(array_length(v_w5_tested2, 1), 0) = 3) and (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Tepat! Saat ditiup, botol paling penuh menghasilkan nada paling rendah.'
          when coalesce(array_length(v_w5_tested2, 1), 0) < 3 then 'Ketuk dan tiup dulu ketiga botol untuk mendengarkan nadanya.'
          else 'Urutannya belum tepat. Ingat: makin penuh air, makin pendek ruang udaranya dan makin rendah nadanya saat ditiup.'
        end;
      else
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'pembiasan_cahaya')));
        v_w5_ok := v_sim_run and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Benar! Pensil tampak patah karena cahaya dibiaskan saat berpindah dari air ke udara.'
          when not v_sim_run then 'Tekan dulu tombol Celupkan Pensil untuk mengamati peristiwa pembiasan.'
          else 'Belum tepat. Pikirkan peristiwa cahaya dibelokkan di antara air dan udara.'
        end;
      end if;
      return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
    end if;

    -- E4. IPAS BAB 8: LAB RANTAI MAKANAN (labKind = 'food_chain')
    if v_lab_kind = 'food_chain' then
      if v_mode = 'chain_order' then
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 4 then
          perform public.ps_vl_raise(400, 'Format urutan rantai makanan tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('padi','belalang','katak','ular') then
            perform public.ps_vl_raise(400, 'Komponen rantai makanan tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Komponen rantai makanan tidak boleh ganda.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '["padi","belalang","katak","ular"]'::jsonb)) as elem;
        v_w5_ok := (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Mantap! Rantai makanan sawah tepat: padi → belalang → katak → ular.'
          when coalesce(array_length(v_w5_list, 1), 0) < 4 then 'Susun keempat kartu makhluk hidup terlebih dahulu.'
          else 'Urutannya belum tepat. Mulailah dari produsen (tumbuhan) sampai pemangsa puncak.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'remove_predator' then
        v_w5_removed := lower(trim(coalesce(p_submitted->>'removedComponent', '')));
        v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
        v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
        v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', 'katak_bertambah')));
        v_w5_ok := v_sim_run
          and (v_w5_removed = lower(trim(coalesce(p_expected->>'expectedRemoved', 'ular'))))
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Hebat! Saat ular dihilangkan, populasi katak bertambah karena pemangsanya hilang.'
          when v_w5_removed <> lower(trim(coalesce(p_expected->>'expectedRemoved', 'ular')))
            then 'Hilangkan komponen ular terlebih dahulu pada simulasi.'
          when not v_sim_run then 'Tekan tombol Jalankan Simulasi untuk mengamati perubahan populasi.'
          else 'Amati kembali grafik batang populasi katak setelah ular hilang.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        v_w5_assign := coalesce(p_submitted->'assignments', '{}'::jsonb);
        v_w5_exp_assign := coalesce(p_expected->'expectedAssignments', '{}'::jsonb);
        if jsonb_typeof(v_w5_assign) <> 'object' then
          perform public.ps_vl_raise(400, 'Format pasangan simbiosis tidak valid.');
        end if;
        if (select count(*) from jsonb_object_keys(v_w5_assign)) > 6 then
          perform public.ps_vl_raise(400, 'Jumlah pasangan simbiosis melebihi batas.');
        end if;
        for v_w5_key in select jsonb_object_keys(v_w5_assign) loop
          if not (v_w5_exp_assign ? v_w5_key) then
            perform public.ps_vl_raise(400, 'Kartu contoh simbiosis tidak dikenal.');
          end if;
        end loop;
        v_w5_ok := true;
        for v_w5_key in select jsonb_object_keys(v_w5_exp_assign) loop
          v_w5_val := lower(trim(coalesce(v_w5_assign->>v_w5_key, '')));
          if v_w5_val <> lower(trim(v_w5_exp_assign->>v_w5_key)) then
            v_w5_ok := false;
          end if;
        end loop;
        v_feedback := case
          when v_w5_ok then 'Tepat sekali! Ketiga contoh simbiosis sudah berada pada jenis yang benar.'
          when (select count(*) from jsonb_object_keys(v_w5_assign)) < (select count(*) from jsonb_object_keys(v_w5_exp_assign))
            then 'Lengkapi ketiga pasangan contoh simbiosis terlebih dahulu.'
          else 'Masih ada pasangan simbiosis yang belum tepat. Cek kembali siapa yang diuntungkan atau dirugikan.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    perform public.ps_vl_raise(400, 'Jenis lab keluarga E tidak dikenal.');
  end if;

  -- ==========================================================================
  -- F. GELOMBANG 6 — IPAS SIKLUS & ORBIT (BAB 2 DAUR HIDUP & BAB 11 ORBIT)
  --    Keluarga 'F' murni (sudah diizinkan CHECK constraint).
  --    Seluruh bukti putaran siklus, rotasi Bumi, dan posisi Bulan (0/90/180/270)
  --    diperiksa ketat di server dengan toleransi nol.
  -- ==========================================================================
  if p_family = 'F' then
    -- F1. IPAS BAB 2: LAB DAUR HIDUP (labKind = 'life_cycle')
    if v_lab_kind = 'life_cycle' then
      v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
      v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
      v_w6_done := coalesce((p_submitted->>'cycleCompleted')::boolean, false);

      if v_mode = 'butterfly_cycle' then
        begin
          v_w6_step := coalesce(round((p_submitted->>'butterflyStep')::numeric)::integer, 0);
        exception when others then
          perform public.ps_vl_raise(400, 'Langkah siklus kupu-kupu harus berupa angka.');
        end;
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 4 then
          perform public.ps_vl_raise(400, 'Format urutan tahap kupu-kupu tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('telur','ulat','kepompong','kupu_dewasa') then
            perform public.ps_vl_raise(400, 'Tahap daur hidup kupu-kupu tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh ada tahap ganda dalam urutan kupu-kupu.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list
          from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '[]'::jsonb)) as elem;
        v_w5_ok := (v_w6_done or v_w6_step >= 3) and (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Mantap! Kamu sudah menjalankan siklusnya dan mengurutkan 4 tahap kupu-kupu dengan tepat.'
          when not (v_w6_done or v_w6_step >= 3) then 'Jalankan dulu pemutar siklus kupu-kupu sampai tahap kupu-kupu dewasa.'
          when coalesce(array_length(v_w5_list, 1), 0) < 4 then 'Lengkapi urutan keempat kartu tahap kupu-kupu terlebih dahulu.'
          else 'Urutan tahap kupu-kupu belum tepat. Ingat: dimulai dari telur!'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'grasshopper_cycle' then
        begin
          v_w6_step := coalesce(round((p_submitted->>'grasshopperStep')::numeric)::integer, 0);
        exception when others then
          perform public.ps_vl_raise(400, 'Langkah siklus belalang harus berupa angka.');
        end;
        v_w5_ok := (v_w6_done or v_w6_step >= 2) and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Benar! Belalang mengalami metamorfosis tidak sempurna karena tidak melewati tahap kepompong.'
          when not (v_w6_done or v_w6_step >= 2) then 'Jalankan dulu pemutar siklus belalang sampai belalang dewasa.'
          else 'Siklus belalang sudah diamati! Bandingkan hewan mana yang tidak melewati kepompong.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- preserve_butterfly
        v_w5_ok := (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Tepat! Menjaga tanaman tempat kupu-kupu bertelur dan tidak menangkapnya menjaga kelestarian alam.'
          else 'Belum tepat. Pilih tindakan yang membantu kupu-kupu tetap hidup dan berkembang biak di alam.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    -- F2. IPAS BAB 11: LAB ORBIT (labKind = 'orbit_lab')
    if v_lab_kind = 'orbit_lab' then
      v_choice := lower(trim(coalesce(p_submitted->>'selectedChoiceKey', '')));
      v_exp_choice := lower(trim(coalesce(p_expected->>'expectedChoiceKey', '')));
      v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);

      if v_mode = 'earth_rotation' then
        v_w6_done := coalesce((p_submitted->>'rotationCompleted')::boolean, false);
        begin
          v_w6_angle := coalesce(round((p_submitted->>'earthAngleDeg')::numeric)::integer, 0);
        exception when others then
          perform public.ps_vl_raise(400, 'Sudut rotasi Bumi harus berupa angka.');
        end;
        v_w5_ok := (v_w6_done or v_w6_angle >= 180) and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Tepat sekali! Siang dan malam terjadi karena bagian Bumi yang menghadap Matahari berganti saat Bumi berotasi.'
          when not (v_w6_done or v_w6_angle >= 180) then 'Putar Bumi minimal 180° terlebih dahulu untuk mengamati pergantian siang dan malam.'
          else 'Rotasi Bumi sudah diamati! Periksa kembali alasan terjadinya siang dan malam.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      elsif v_mode = 'planet_order' then
        v_w5_arr := coalesce(p_submitted->'orderedKeys', '[]'::jsonb);
        if jsonb_typeof(v_w5_arr) <> 'array' or jsonb_array_length(v_w5_arr) > 8 then
          perform public.ps_vl_raise(400, 'Format urutan planet tidak valid.');
        end if;
        v_w5_list := array[]::text[];
        for v_w5_elem in select * from jsonb_array_elements(v_w5_arr) loop
          v_w5_txt := lower(trim(v_w5_elem #>> '{}'));
          if v_w5_txt not in ('merkurius','venus','bumi','mars','jupiter','saturnus','uranus','neptunus') then
            perform public.ps_vl_raise(400, 'Nama planet tidak dikenal.');
          end if;
          if v_w5_txt = any(v_w5_list) then
            perform public.ps_vl_raise(400, 'Tidak boleh ada planet ganda dalam urutan.');
          end if;
          v_w5_list := array_append(v_w5_list, v_w5_txt);
        end loop;
        select coalesce(array_agg(lower(trim(elem #>> '{}'))), array[]::text[])
          into v_w5_exp_list
          from jsonb_array_elements(coalesce(p_expected->'expectedOrder', '[]'::jsonb)) as elem;
        v_w5_ok := (v_w5_list = v_w5_exp_list);
        v_feedback := case
          when v_w5_ok then 'Luar biasa! Kedelapan planet sudah tersusun tepat dari yang terdekat hingga terjauh dari Matahari.'
          when coalesce(array_length(v_w5_list, 1), 0) < 8 then 'Lengkapi seluruh urutan 8 planet dari yang terdekat ke Matahari.'
          else 'Urutan planet belum tepat. Mulai dari Merkurius dan akhiri dengan Neptunus.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      else
        -- solar_eclipse: snap diskrit 0/90/180/270, toleransi NOL
        begin
          v_w6_moon := round((p_submitted->>'moonPositionDeg')::numeric)::integer;
        exception when others then
          perform public.ps_vl_raise(400, 'Posisi sudut Bulan harus berupa angka.');
        end;
        if v_w6_moon is null or v_w6_moon not in (0, 90, 180, 270) then
          perform public.ps_vl_raise(400, 'Posisi Bulan harus tepat pada titik orbit 0, 90, 180, atau 270 derajat.');
        end if;
        v_w5_ok := v_sim_run
          and (v_w6_moon = coalesce((p_expected->>'expectedMoonDeg')::integer, 0))
          and (v_choice = v_exp_choice);
        v_feedback := case
          when v_w5_ok then 'Hebat! Saat Bulan tepat di posisi 0° (di antara Matahari dan Bumi), terjadilah Gerhana Matahari.'
          when v_w6_moon <> coalesce((p_expected->>'expectedMoonDeg')::integer, 0)
            then 'Posisi Bulan belum tepat di antara Matahari dan Bumi (titik 0°).'
          when not v_sim_run then 'Tekan dulu tombol Jalankan Simulasi untuk melihat bayangan gerhananya.'
          else 'Posisi Bulan sudah benar! Pilih nama gerhana yang terjadi saat Matahari–Bulan–Bumi segaris.'
        end;
        return jsonb_build_object('isCorrect', v_w5_ok, 'feedback', v_feedback, 'cleanState', p_submitted);
      end if;
    end if;

    perform public.ps_vl_raise(400, 'Jenis lab keluarga F tidak dikenal.');
  end if;

  -- ==========================================================================
  -- B/E. 1) GELOMBANG 4 — MTK BAB 17: LAB BALAPAN JKW (labKind = 'jkw_race')
  --    DIPASANG SEBELUM CABANG PERUBAHAN WUJUD IPAS BAB 4 AGAR AMAN.
  -- ==========================================================================
  if p_family = 'B/E' and v_lab_kind = 'jkw_race' then
    v_exp_unit := nullif(lower(trim(coalesce(p_expected->>'unit', ''))), '');
    v_unit := nullif(lower(trim(coalesce(p_submitted->>'unit', ''))), '');
    if v_exp_unit is not null then
      if v_unit is null or not (v_unit = any(v_allowed_jkw_units)) then
        perform public.ps_vl_raise(400, 'Satuan kecepatan/waktu tidak valid atau kosong.');
      end if;
      if v_unit <> v_exp_unit then
        perform public.ps_vl_raise(400, 'Satuan jawaban tidak sesuai dengan satuan tugas.');
      end if;
    end if;

    v_sim_run := coalesce((p_submitted->>'simulationRun')::boolean, false);
    begin
      v_speed_kmh := coalesce((p_submitted->>'speedKmh')::numeric, 0);
      v_elapsed_hrs := coalesce((p_submitted->>'elapsedHours')::numeric, 0);
      v_ans_val := nullif(p_submitted->>'answerValue', '')::numeric;
    exception when others then
      perform public.ps_vl_raise(400, 'Format angka simulasi JKW tidak valid.');
    end;
    if v_speed_kmh < 0 or v_speed_kmh > 140 or v_elapsed_hrs < 0 or v_elapsed_hrs > 4 then
      perform public.ps_vl_raise(400, 'Nilai kecepatan atau waktu di luar rentang simulasi.');
    end if;
    v_exp_val := (p_expected->>'expectedAnswer')::numeric;

    if v_mode = 'convert_speed' then
      v_is_correct := v_sim_run and (v_ans_val is not null and v_ans_val = v_exp_val);
      v_feedback := case
        when v_is_correct then 'Hebat! 36 km/jam setara dengan 36.000 m ÷ 3.600 detik = 10 m/detik.'
        when not v_sim_run then 'Tekan dulu tombol Tampilkan Jembatan untuk melihat konversi km ke m dan jam ke detik.'
        else 'Belum tepat. Bagi 36.000 meter dengan 3.600 detik.'
      end;
    elsif v_mode = 'meet_opposite' then
      v_is_correct := v_sim_run
        and (v_elapsed_hrs = (p_expected->>'expectedElapsedHours')::numeric)
        and (v_ans_val is not null and v_ans_val = v_exp_val);
      v_feedback := case
        when v_is_correct then 'Mantap! Kedua mobil berpapasan tepat setelah 2 jam perjalanan.'
        when not v_sim_run or v_elapsed_hrs <> (p_expected->>'expectedElapsedHours')::numeric
          then 'Geser waktu perjalanan sampai Mobil A dan Mobil B bertemu di lintasan.'
        else 'Posisi bertemu sudah pas! Tulis lama perjalanan (jam) di kotak jawaban.'
      end;
    else
      v_is_correct := v_sim_run
        and (v_speed_kmh = (p_expected->>'expectedSpeedKmh')::numeric)
        and (v_ans_val is not null and v_ans_val = v_exp_val);
      v_feedback := case
        when v_is_correct then 'Tepat sekali! Dengan kecepatan 60 km/jam mobil tiba pas 120 km dalam 2 jam.'
        when not v_sim_run then 'Tekan dulu tombol Jalankan Simulasi untuk menguji kecepatanmu di lintasan.'
        when v_speed_kmh <> (p_expected->>'expectedSpeedKmh')::numeric then 'Ubah kecepatan agar mobil sampai tepat di garis finis 120 km dalam 2 jam.'
        else 'Simulasi pas di finis! Tulis kecepatan tersebut pada kotak jawaban.'
      end;
    end if;
    return jsonb_build_object('isCorrect', v_is_correct, 'feedback', v_feedback, 'cleanState', p_submitted);
  end if;

  -- ==========================================================================
  -- B/E. 2) IPAS BAB 4 GELOMBANG 0 (tidak diubah)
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
-- 2. SEED IDEMPOTEN 3 LAB TERAKHIR GELOMBANG 6 + 9 TUGAS (school_id NULL = GLOBAL)
--    Tidak menimpa lab/tugas yang sudah ada atau diubah Admin Master.
-- ----------------------------------------------------------------------------
do $$
declare
  v_ch_id uuid;
  v_lab_id uuid;
  v_ipas_subject_id uuid;
begin
  select s.id into v_ipas_subject_id
  from public.subjects s
  where lower(coalesce(to_jsonb(s)->>'key', to_jsonb(s)->>'code', to_jsonb(s)->>'name', '')) like '%ipas%'
     or lower(coalesce(to_jsonb(s)->>'name', '')) like '%ilmu pengetahuan alam%'
  limit 1;

  if v_ipas_subject_id is null then
    raise notice 'NOTICE: Subject IPAS tidak ditemukan otomatis. Seed Gelombang 6 dilewati.';
    return;
  end if;

  -- === 1. IPAS BAB 2: Lab Daur Hidup (F) ===
  select id into v_ch_id from public.chapters where subject_id = v_ipas_subject_id and order_index = 2 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'ipas', 'ipas_bab2_lab_daur_hidup', 'F', 'Lab Daur Hidup', 'Jalankan daur hidup kupu-kupu dan belalang, bandingkan tahapannya, lalu pilih cara menjaga kelestariannya.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'ipas_bab2_lab_daur_hidup';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Jalankan & urutkan daur hidup kupu-kupu', 'Tekan Langkah Berikutnya sampai tahap kupu-kupu dewasa, lalu urutkan keempat kartu tahap daur hidupnya dari awal.', 'F',
       '{"family":"F","labKind":"life_cycle","mode":"butterfly_cycle","butterflyStep":0,"grasshopperStep":0,"cycleCompleted":false,"orderedKeys":[]}'::jsonb, '[]'::jsonb,
       '{"family":"F","labKind":"life_cycle","mode":"butterfly_cycle","expectedOrder":["telur","ulat","kepompong","kupu_dewasa"]}'::jsonb,
       'Mulailah dari telur di daun, lalu tumbuh menjadi ulat, membungkus diri, hingga keluar bersayap.',
       'Kupu-kupu mengalami metamorfosis sempurna dengan urutan: telur -> ulat -> kepompong -> kupu-kupu dewasa.', true),
      (v_lab_id, v_ch_id, null, 2, 'Bandingkan dengan daur hidup belalang', 'Jalankan pemutar siklus belalang sampai selesai, lalu pilih hewan yang tidak melewati tahap kepompong.', 'F',
       '{"family":"F","labKind":"life_cycle","mode":"grasshopper_cycle","butterflyStep":0,"grasshopperStep":0,"cycleCompleted":false,"selectedChoiceKey":null}'::jsonb,
       '[{"key":"belalang","label":"Belalang (tidak mengalami tahap kepompong)"},{"key":"kupu_kupu","label":"Kupu-kupu (mengalami tahap kepompong)"},{"key":"keduanya_sama","label":"Keduanya sama-sama punya kepompong"}]'::jsonb,
       '{"family":"F","labKind":"life_cycle","mode":"grasshopper_cycle","expectedChoiceKey":"belalang"}'::jsonb,
       'Amati apakah ada tahap kepompong di antara belalang muda dan belalang dewasa.',
       'Belalang mengalami metamorfosis tidak sempurna (telur -> belalang muda/nimfa -> belalang dewasa) tanpa kepompong.', true),
      (v_lab_id, v_ch_id, null, 3, 'Pilih cara menjaga kelestarian kupu-kupu', 'Pilih tindakan terbaik untuk menjaga kelestarian kupu-kupu di lingkungan sekitar.', 'F',
       '{"family":"F","labKind":"life_cycle","mode":"preserve_butterfly","selectedChoiceKey":null}'::jsonb,
       '[{"key":"jaga_tanaman_dan_kupu","label":"Menjaga tanaman tempat kupu-kupu bertelur dan tidak menangkap kupu-kupu"},{"key":"tebang_tanaman","label":"Menebang semua tanaman berbunga di halaman"},{"key":"tangkap_ulat","label":"Menangkap semua kupu-kupu untuk koleksi kotak"}]'::jsonb,
       '{"family":"F","labKind":"life_cycle","mode":"preserve_butterfly","expectedChoiceKey":"jaga_tanaman_dan_kupu"}'::jsonb,
       'Kupu-kupu membutuhkan tanaman berbunga untuk bertelur, makan, dan berkembang biak.',
       'Menjaga tanaman inang dan tidak menangkap kupu-kupu membuat daur hidupnya berjalan lestari.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 2. IPAS BAB 7: Lab Tubuh Manusia (E; dikaitkan E & H pada registry) ===
  select id into v_ch_id from public.chapters where subject_id = v_ipas_subject_id and order_index = 7 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'ipas', 'ipas_bab7_lab_tubuh_manusia', 'E', 'Lab Tubuh Manusia', 'Telusuri sistem organ tubuh manusia, pasangkan penyakit ke sistem yang terganggu, dan pilih kebiasaan sehat.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'ipas_bab7_lab_tubuh_manusia';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Jalankan & urutkan sistem pencernaan', 'Pilih Sistem Pencernaan dan jalankan alirannya sampai selesai, lalu urutkan kelima organ pencernaan dari awal hingga akhir.', 'E',
       '{"family":"E","labKind":"human_body","mode":"digestive_order","selectedSystem":null,"flowStep":0,"flowCompleted":false,"orderedKeys":[]}'::jsonb, '[]'::jsonb,
       '{"family":"E","labKind":"human_body","mode":"digestive_order","expectedOrder":["mulut","kerongkongan","lambung","usus_halus","usus_besar"]}'::jsonb,
       'Ikuti perjalanan makanan dari tempat mengunyah, saluran turun, tempat melumat, penyerapan sari, lalu penyerapan air.',
       'Urutan organ pencernaan: mulut -> kerongkongan -> lambung -> usus halus -> usus besar.', true),
      (v_lab_id, v_ch_id, null, 2, 'Pasangkan penyakit dengan sistem tubuh', 'Kelompokkan keempat penyakit ke wadah sistem tubuh yang terganggu.', 'E',
       '{"family":"E","labKind":"human_body","mode":"disease_match","selectedSystem":null,"flowStep":0,"flowCompleted":false,"assignments":{}}'::jsonb, '[]'::jsonb,
       '{"family":"E","labKind":"human_body","mode":"disease_match","expectedAssignments":{"asma":"pernapasan","diare":"pencernaan","anemia":"peredaran_darah","patah_tulang":"gerak"}}'::jsonb,
       'Pikirkan organ yang terasa sakit saat tiap gangguan tersebut terjadi.',
       'Asma = pernapasan, diare = pencernaan, anemia = peredaran darah, dan patah tulang = gerak.', true),
      (v_lab_id, v_ch_id, null, 3, 'Pilih cara menjaga sistem pernapasan', 'Pilih Sistem Pernapasan, jalankan aliran udara sampai paru-paru, lalu pilih kebiasaan yang menyehatkan pernapasan.', 'E',
       '{"family":"E","labKind":"human_body","mode":"respiratory_care","selectedSystem":null,"flowStep":0,"flowCompleted":false,"selectedChoiceKey":null}'::jsonb,
       '[{"key":"olahraga_jauh_asap","label":"Berolahraga teratur dan menjauhi asap rokok"},{"key":"dekat_asap_kendaraan","label":"Sering menghirup asap kendaraan dan rokok"},{"key":"jarang_gerak_kamar","label":"Menutup ventilasi kamar agar tidak ada udara segar"}]'::jsonb,
       '{"family":"E","labKind":"human_body","mode":"respiratory_care","expectedChoiceKey":"olahraga_jauh_asap"}'::jsonb,
       'Paru-paru membutuhkan udara bersih dan aktivitas yang melatih pernapasan.',
       'Berolahraga teratur dan menjauhi asap rokok membantu menjaga saluran napas dan paru-paru tetap sehat.', true)
      on conflict do nothing;
    end if;
  end if;

  -- === 3. IPAS BAB 11: Lab Orbit (F) ===
  select id into v_ch_id from public.chapters where subject_id = v_ipas_subject_id and order_index = 11 limit 1;
  if v_ch_id is not null then
    insert into public.virtual_labs (chapter_id, subject, sim_key, family, title, short_goal, is_active)
    values (v_ch_id, 'ipas', 'ipas_bab11_lab_orbit', 'F', 'Lab Orbit', 'Amati rotasi Bumi dan siang-malam, urutkan 8 planet dari Matahari, lalu tempatkan Bulan pada posisi gerhana Matahari.', true)
    on conflict (sim_key) do nothing;
    select id into v_lab_id from public.virtual_labs where sim_key = 'ipas_bab11_lab_orbit';
    if v_lab_id is not null then
      insert into public.virtual_lab_tasks (lab_id, chapter_id, school_id, order_index, title, instruction, family, initial_state, choices, expected_state, hint, explanation, is_active) values
      (v_lab_id, v_ch_id, null, 1, 'Putar Bumi dan amati siang-malam', 'Putar Bumi minimal 180° untuk mengamati sisi terang dan gelap, lalu pilih penyebab terjadinya siang dan malam.', 'F',
       '{"family":"F","labKind":"orbit_lab","mode":"earth_rotation","earthAngleDeg":0,"rotationCompleted":false,"selectedChoiceKey":null}'::jsonb,
       '[{"key":"bagian_menghadap_berganti","label":"Karena bagian Bumi yang menghadap Matahari berganti saat Bumi berputar"},{"key":"matahari_padam","label":"Karena cahaya Matahari padam setiap malam"},{"key":"bumi_berhenti","label":"Karena Bumi berhenti berputar saat malam tiba"}]'::jsonb,
       '{"family":"F","labKind":"orbit_lab","mode":"earth_rotation","expectedChoiceKey":"bagian_menghadap_berganti"}'::jsonb,
       'Matahari selalu bersinar, hanya bagian Bumi yang menghadap ke arahnya yang sedang siang.',
       'Rotasi Bumi pada porosnya membuat bagian yang menghadap Matahari berganti, sehingga terjadi siang dan malam.', true),
      (v_lab_id, v_ch_id, null, 2, 'Urutkan 8 planet dari Matahari', 'Susun kedelapan kartu planet mulai dari yang paling dekat hingga paling jauh dari Matahari.', 'F',
       '{"family":"F","labKind":"orbit_lab","mode":"planet_order","orderedKeys":[]}'::jsonb, '[]'::jsonb,
       '{"family":"F","labKind":"orbit_lab","mode":"planet_order","expectedOrder":["merkurius","venus","bumi","mars","jupiter","saturnus","uranus","neptunus"]}'::jsonb,
       'Bumi berada di urutan ke-3 setelah Merkurius dan Venus, sedangkan Neptunus paling jauh.',
       'Urutan planet dari Matahari: Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus.', true),
      (v_lab_id, v_ch_id, null, 3, 'Tempatkan Bulan untuk Gerhana Matahari', 'Pilih titik orbit Bulan yang tepat (0°, 90°, 180°, atau 270°), tekan Jalankan Simulasi, lalu pilih nama gerhana yang terjadi.', 'F',
       '{"family":"F","labKind":"orbit_lab","mode":"solar_eclipse","moonPositionDeg":90,"simulationRun":false,"selectedChoiceKey":null}'::jsonb,
       '[{"key":"gerhana_matahari","label":"Gerhana Matahari, karena Bulan berada di antara Matahari dan Bumi"},{"key":"gerhana_bulan","label":"Gerhana Bulan, karena Bumi berada di antara Matahari dan Bulan"},{"key":"tidak_gerhana","label":"Tidak terjadi gerhana sama sekali"}]'::jsonb,
       '{"family":"F","labKind":"orbit_lab","mode":"solar_eclipse","expectedMoonDeg":0,"expectedChoiceKey":"gerhana_matahari"}'::jsonb,
       'Agar cahaya Matahari ke Bumi terhalang, Bulan harus berada di titik 0° tepat di tengah antara Matahari dan Bumi.',
       'Saat Bulan berada di 0° (Matahari – Bulan – Bumi segaris), bayangan Bulan jatuh ke Bumi sehingga terjadi Gerhana Matahari.', true)
      on conflict do nothing;
    end if;
  end if;
end $$;

commit;

-- ============================================================================
-- 3. QUERY VERIFIKASI READ-ONLY (Jalankan terpisah sesudah commit)
-- ============================================================================
/*
-- A. Pastikan total 34 lab aktif (seluruh 23 MTK + seluruh 11 IPAS: Bab 1..11), masing-masing 3 tugas aktif
select vl.sim_key, vl.subject, vl.family, ch.order_index as bab, ch.title as judul_bab,
       count(t.id) filter (where t.is_active) as jumlah_tugas_aktif
from public.virtual_labs vl
join public.chapters ch on ch.id = vl.chapter_id
left join public.virtual_lab_tasks t on t.lab_id = vl.id
group by vl.sim_key, vl.subject, vl.family, ch.order_index, ch.title
order by vl.subject, ch.order_index;

-- B. Pastikan ringkasan total lab & total tugas aktif (diharapkan: 34 lab, 102 tugas)
select count(distinct vl.id) as total_lab_aktif,
       count(t.id) filter (where t.is_active) as total_tugas_aktif
from public.virtual_labs vl
left join public.virtual_lab_tasks t on t.lab_id = vl.id
where vl.is_active;

-- C. Pastikan rincian per mata pelajaran (diharapkan: matematika 23/69, ipas 11/33)
select vl.subject,
       count(distinct vl.id) as jumlah_lab_aktif,
       count(t.id) filter (where t.is_active) as jumlah_tugas_aktif
from public.virtual_labs vl
left join public.virtual_lab_tasks t on t.lab_id = vl.id
where vl.is_active
group by vl.subject
order by vl.subject;

-- D. Pastikan fungsi internal tetap TIDAK boleh dipanggil langsung anon/authenticated
select routine_name, grantee, privilege_type
from information_schema.role_routine_grants
where routine_schema = 'public'
  and routine_name in ('ps_api', 'ps_api_virtual_lab', 'ps_vl_validate_and_grade')
order by routine_name, grantee;
*/
