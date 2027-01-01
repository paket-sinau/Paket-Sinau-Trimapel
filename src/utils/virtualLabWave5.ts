import type {
  CleanEnergyLabState,
  EcoCareLabState,
  EnergyChainLabState,
  FiveSensesLabState,
  FoodChainLabState,
  LightSoundLabState,
  PushPullLabState,
  SortBucketItem,
  SortableCardItem,
} from '../types/virtualLab';

// ============================================================================
// DETERMINISTIC WAVE 5 CONSTANTS (NEVER SHUFFLED ON CLIENT)
// ============================================================================

export const FRICTION_DISTANCE_CM: Record<'licin' | 'kasar', number> = {
  licin: 85,
  kasar: 32,
};

export const ENERGY_DEVICES: ReadonlyArray<SortableCardItem> = [
  { key: 'lampu', label: 'Lampu' },
  { key: 'kipas', label: 'Kipas Angin' },
  { key: 'setrika', label: 'Setrika' },
  { key: 'bel', label: 'Bel Listrik' },
  { key: 'baterai', label: 'Baterai Senter' },
];

export const ENERGY_FLOW_DESCRIPTION: Record<string, { from: string; to: string; summary: string }> = {
  lampu: { from: 'Listrik', to: 'Cahaya', summary: 'Arus listrik mengalir ke lampu lalu berubah menjadi cahaya.' },
  kipas: { from: 'Listrik', to: 'Gerak', summary: 'Arus listrik memutar baling-baling kipas angin sehingga berubah menjadi gerak.' },
  setrika: { from: 'Listrik', to: 'Panas', summary: 'Arus listrik memanaskan alas setrika sehingga berubah menjadi panas.' },
  bel: { from: 'Listrik', to: 'Bunyi', summary: 'Arus listrik menggetarkan bel listrik sehingga berubah menjadi bunyi.' },
  baterai: { from: 'Kimia', to: 'Listrik', summary: 'Energi kimia di dalam baterai berubah lebih dulu menjadi energi listrik sebelum menyalakan lampu.' },
};

export const LIGHT_MATERIALS: ReadonlyArray<SortableCardItem> = [
  { key: 'kaca_bening', label: 'Kaca Bening' },
  { key: 'karton', label: 'Karton Tebal' },
  { key: 'kaca_buram', label: 'Kaca Buram' },
];

export const LIGHT_MATERIAL_RESULT: Record<string, { passPercent: number; summary: string }> = {
  kaca_bening: { passPercent: 95, summary: 'Cahaya senter menembus lurus dan terang melalui kaca bening.' },
  karton: { passPercent: 0, summary: 'Cahaya senter tertahan karton tebal dan membentuk bayangan gelap.' },
  kaca_buram: { passPercent: 40, summary: 'Hanya sebagian cahaya yang menembus kaca buram secara menyebar.' },
};

export const BOTTLE_ITEMS: ReadonlyArray<SortableCardItem> = [
  { key: 'sedikit', label: 'Botol Sedikit Air', detail: 'Ruang udara panjang' },
  { key: 'sedang', label: 'Botol Sedang Air', detail: 'Ruang udara sedang' },
  { key: 'penuh', label: 'Botol Penuh Air', detail: 'Ruang udara pendek' },
];

export const BOTTLE_SOUND_TEXT: Record<string, { pitchLabel: string; fillPercent: number }> = {
  penuh: { pitchLabel: 'Nada paling rendah (berat)', fillPercent: 85 },
  sedang: { pitchLabel: 'Nada sedang', fillPercent: 52 },
  sedikit: { pitchLabel: 'Nada paling tinggi (nyaring)', fillPercent: 22 },
};

export const FOOD_CHAIN_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'belalang', label: 'Belalang' },
  { key: 'ular', label: 'Ular' },
  { key: 'padi', label: 'Padi' },
  { key: 'katak', label: 'Katak' },
];

export const SYMBIOSIS_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'lebah_bunga', label: 'Lebah dan bunga' },
  { key: 'remora_hiu', label: 'Ikan remora dan hiu' },
  { key: 'benalu_inang', label: 'Benalu dan pohon inang' },
];

export const SYMBIOSIS_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'mutualisme', label: 'Mutualisme' },
  { key: 'komensalisme', label: 'Komensalisme' },
  { key: 'parasitisme', label: 'Parasitisme' },
];

export const SENSES_STIMULUS_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'cahaya', label: 'Cahaya' },
  { key: 'bunyi', label: 'Bunyi' },
  { key: 'bau', label: 'Bau harum' },
  { key: 'rasa_manis', label: 'Rasa manis' },
  { key: 'permukaan_kasar', label: 'Permukaan kasar' },
];

export const SENSES_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'mata', label: 'Mata' },
  { key: 'telinga', label: 'Telinga' },
  { key: 'hidung', label: 'Hidung' },
  { key: 'lidah', label: 'Lidah' },
  { key: 'kulit', label: 'Kulit' },
];

export const SEEING_PATH_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'pesan_otak', label: 'Mata meneruskan pesan ke otak' },
  { key: 'pantul_benda', label: 'Cahaya dipantulkan benda' },
  { key: 'melihat_benda', label: 'Kita melihat benda' },
  { key: 'masuk_mata', label: 'Cahaya masuk ke mata' },
];

export const WASTE_3R_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'botol_pot', label: 'Botol plastik bekas dipakai sebagai pot' },
  { key: 'kaleng_daur', label: 'Kaleng bekas didaur ulang' },
  { key: 'tas_belanja', label: 'Membawa tas belanja sendiri' },
  { key: 'kertas_daur', label: 'Kertas bekas didaur ulang' },
  { key: 'toples_bumbu', label: 'Toples kaca dipakai menyimpan bumbu' },
  { key: 'matikan_keran', label: 'Mematikan keran saat menyikat gigi' },
];

export const WASTE_3R_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'reduce', label: 'Reduce (Kurangi)' },
  { key: 'reuse', label: 'Reuse (Pakai Ulang)' },
  { key: 'recycle', label: 'Recycle (Daur Ulang)' },
];

export const CONSERVATION_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'komodo_tn', label: 'Menjaga komodo di Taman Nasional Komodo' },
  { key: 'orang_utan_kb', label: 'Memelihara orang utan di kebun binatang' },
];

export const CONSERVATION_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'in_situ', label: 'In situ (habitat asli)' },
  { key: 'ex_situ', label: 'Ex situ (di luar habitat asli)' },
];

export const POWER_PLANTS: ReadonlyArray<SortableCardItem> = [
  { key: 'plts', label: 'Tenaga Surya (Panel)' },
  { key: 'pltb', label: 'Tenaga Angin (Kincir)' },
  { key: 'plta', label: 'Tenaga Air (Turbin Sungai)' },
  { key: 'pltp', label: 'Panas Bumi' },
];

export const ENERGY_SOURCE_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'panel_surya', label: 'Panel surya' },
  { key: 'kincir_angin', label: 'Kincir angin' },
  { key: 'turbin_air', label: 'Turbin air' },
  { key: 'panas_bumi', label: 'Panas bumi' },
];

export const ENERGY_SOURCE_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'cahaya_matahari', label: 'Cahaya Matahari' },
  { key: 'angin', label: 'Angin' },
  { key: 'aliran_air', label: 'Aliran air' },
  { key: 'panas_dalam_bumi', label: 'Panas dari dalam bumi' },
];

export const ENERGY_SAVING_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'matikan_lampu', label: 'Mematikan lampu saat tidak dipakai' },
  { key: 'ac_seharian', label: 'Menyalakan AC sepanjang hari' },
  { key: 'cabut_charger', label: 'Mencabut pengisi daya yang tidak digunakan' },
  { key: 'tv_tidur', label: 'Membiarkan televisi menyala saat tidur' },
  { key: 'lampu_led', label: 'Memakai lampu LED hemat energi' },
  { key: 'buka_kulkas', label: 'Membuka kulkas lama-lama' },
];

// ============================================================================
// SAFE HELPER UTILITIES
// ============================================================================

function safeStringArray(raw: unknown, allowed: readonly string[], maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const allowSet = new Set(allowed);
  const out: string[] = [];
  for (const item of raw) {
    const s = String(item ?? '').trim();
    if (s && allowSet.has(s) && !out.includes(s) && out.length < maxLen) {
      out.push(s);
    }
  }
  return out;
}

function safeAssignments(
  raw: unknown,
  allowedKeys: readonly string[],
  allowedValues: readonly string[]
): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const kSet = new Set(allowedKeys);
  const vSet = new Set(allowedValues);
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const val = String(v ?? '').trim();
    if (kSet.has(k) && vSet.has(val)) out[k] = val;
  }
  return out;
}

function safeChoice(raw: unknown): string | null {
  return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
}

export function toggleOrderCard(current: readonly string[], key: string, maxLen: number): string[] {
  if (current.includes(key)) {
    return current.filter((item) => item !== key);
  }
  if (current.length >= maxLen) return [...current];
  return [...current, key];
}

export function toggleMultiSelectCard(current: readonly string[], key: string, maxPick: number): string[] {
  if (current.includes(key)) {
    return current.filter((item) => item !== key);
  }
  if (current.length >= maxPick) return [...current];
  return [...current, key];
}

// ============================================================================
// NORMALIZERS FOR ALL 7 WAVE 5 IPAS LABS
// ============================================================================

export function normalizePushPullState(raw: Record<string, unknown> | null | undefined): PushPullLabState {
  const m = String(raw?.mode ?? 'friction_compare');
  const mode: PushPullLabState['mode'] =
    m === 'slingshot_pull' || m === 'clay_press' ? m : 'friction_compare';
  const activeSurface: 'licin' | 'kasar' = raw?.activeSurface === 'kasar' ? 'kasar' : 'licin';
  const testedSurfaces = safeStringArray(raw?.testedSurfaces, ['licin', 'kasar'], 2) as Array<'licin' | 'kasar'>;
  return {
    family: 'E',
    labKind: 'push_pull',
    mode,
    activeSurface,
    testedSurfaces,
    simulationRun: Boolean(raw?.simulationRun),
    slingshotPulled: Boolean(raw?.slingshotPulled),
    clayPressed: Boolean(raw?.clayPressed),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function getBlockSlideDistance(surface: 'licin' | 'kasar'): number {
  return FRICTION_DISTANCE_CM[surface];
}

export function normalizeEnergyChainState(raw: Record<string, unknown> | null | undefined): EnergyChainLabState {
  const m = String(raw?.mode ?? 'lamp_circuit');
  const mode: EnergyChainLabState['mode'] =
    m === 'fan_circuit' || m === 'battery_first' ? m : 'lamp_circuit';
  const allowed = ENERGY_DEVICES.map((d) => d.key);
  const dev = typeof raw?.selectedDevice === 'string' && allowed.includes(raw.selectedDevice)
    ? raw.selectedDevice
    : null;
  return {
    family: 'E',
    labKind: 'energy_chain',
    mode,
    selectedDevice: dev,
    simulationRun: Boolean(raw?.simulationRun),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function normalizeLightSoundState(raw: Record<string, unknown> | null | undefined): LightSoundLabState {
  const m = String(raw?.mode ?? 'flashlight_materials');
  const mode: LightSoundLabState['mode'] =
    m === 'bottle_pitch_order' || m === 'pencil_refraction' ? m : 'flashlight_materials';
  const mats = LIGHT_MATERIALS.map((x) => x.key);
  const bots = BOTTLE_ITEMS.map((x) => x.key);
  const activeMaterial = typeof raw?.activeMaterial === 'string' && mats.includes(raw.activeMaterial)
    ? raw.activeMaterial
    : 'kaca_bening';
  return {
    family: 'E',
    labKind: 'light_sound',
    mode,
    activeMaterial,
    testedMaterials: safeStringArray(raw?.testedMaterials, mats, 3),
    testedBottles: safeStringArray(raw?.testedBottles, bots, 3),
    orderedKeys: safeStringArray(raw?.orderedKeys, bots, 3),
    simulationRun: Boolean(raw?.simulationRun),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function normalizeFoodChainState(raw: Record<string, unknown> | null | undefined): FoodChainLabState {
  const m = String(raw?.mode ?? 'chain_order');
  const mode: FoodChainLabState['mode'] =
    m === 'remove_predator' || m === 'symbiosis_match' ? m : 'chain_order';
  const chainKeys = FOOD_CHAIN_CARDS.map((c) => c.key);
  const symKeys = SYMBIOSIS_CARDS.map((c) => c.key);
  const symVals = SYMBIOSIS_BUCKETS.map((b) => b.key);
  const removed = typeof raw?.removedComponent === 'string' && chainKeys.includes(raw.removedComponent)
    ? raw.removedComponent
    : null;
  return {
    family: 'E',
    labKind: 'food_chain',
    mode,
    orderedKeys: safeStringArray(raw?.orderedKeys, chainKeys, 4),
    removedComponent: removed,
    simulationRun: Boolean(raw?.simulationRun),
    assignments: safeAssignments(raw?.assignments, symKeys, symVals),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function computeFoodChainPopulations(removedComponent: string | null, simulationRun: boolean): {
  padi: number;
  belalang: number;
  katak: number;
  ular: number;
  summary: string;
} {
  if (!simulationRun || !removedComponent) {
    return { padi: 80, belalang: 60, katak: 45, ular: 25, summary: 'Rantai makanan sawah dalam keadaan seimbang.' };
  }
  if (removedComponent === 'ular') {
    return {
      padi: 90,
      belalang: 30,
      katak: 85,
      ular: 0,
      summary: 'Ular hilang sehingga pemangsa katak tidak ada: populasi katak bertambah banyak, belalang berkurang.',
    };
  }
  if (removedComponent === 'katak') {
    return {
      padi: 35,
      belalang: 92,
      katak: 0,
      ular: 10,
      summary: 'Katak hilang: belalang melonjak naik memakan padi, ular kesulitan mencari makan.',
    };
  }
  if (removedComponent === 'belalang') {
    return {
      padi: 95,
      belalang: 0,
      katak: 12,
      ular: 10,
      summary: 'Belalang hilang: padi tumbuh subur, tetapi katak dan ular kekurangan makanan.',
    };
  }
  return {
    padi: 0,
    belalang: 10,
    katak: 10,
    ular: 8,
    summary: 'Padi (produsen) hilang: seluruh rantai makanan kekurangan sumber energi awal.',
  };
}

export function normalizeFiveSensesState(raw: Record<string, unknown> | null | undefined): FiveSensesLabState {
  const m = String(raw?.mode ?? 'senses_match');
  const mode: FiveSensesLabState['mode'] =
    m === 'seeing_path' || m === 'glasses_help' ? m : 'senses_match';
  const stimKeys = SENSES_STIMULUS_CARDS.map((c) => c.key);
  const senseKeys = SENSES_BUCKETS.map((b) => b.key);
  const pathKeys = SEEING_PATH_CARDS.map((c) => c.key);
  return {
    family: 'H',
    labKind: 'five_senses',
    mode,
    assignments: safeAssignments(raw?.assignments, stimKeys, senseKeys),
    orderedKeys: safeStringArray(raw?.orderedKeys, pathKeys, 4),
    activeSense: typeof raw?.activeSense === 'string' && senseKeys.includes(raw.activeSense) ? raw.activeSense : null,
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function normalizeEcoCareState(raw: Record<string, unknown> | null | undefined): EcoCareLabState {
  const m = String(raw?.mode ?? 'sort_3r');
  const mode: EcoCareLabState['mode'] =
    m === 'mangrove_restore' || m === 'insitu_exsitu' ? m : 'sort_3r';
  const allowedKeys =
    mode === 'insitu_exsitu'
      ? CONSERVATION_CARDS.map((c) => c.key)
      : WASTE_3R_CARDS.map((c) => c.key);
  const allowedVals =
    mode === 'insitu_exsitu'
      ? CONSERVATION_BUCKETS.map((b) => b.key)
      : WASTE_3R_BUCKETS.map((b) => b.key);
  return {
    family: 'H',
    labKind: 'eco_care',
    mode,
    assignments: safeAssignments(raw?.assignments, allowedKeys, allowedVals),
    mangrovePlanted: Boolean(raw?.mangrovePlanted),
    simulationRun: Boolean(raw?.simulationRun),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function normalizeCleanEnergyState(raw: Record<string, unknown> | null | undefined): CleanEnergyLabState {
  const m = String(raw?.mode ?? 'choose_plant');
  const mode: CleanEnergyLabState['mode'] =
    m === 'energy_source_match' || m === 'energy_saving_pick' ? m : 'choose_plant';
  const plantKeys = POWER_PLANTS.map((p) => p.key);
  const srcCards = ENERGY_SOURCE_CARDS.map((c) => c.key);
  const srcVals = ENERGY_SOURCE_BUCKETS.map((b) => b.key);
  const saveKeys = ENERGY_SAVING_CARDS.map((c) => c.key);
  return {
    family: 'H',
    labKind: 'clean_energy',
    mode,
    selectedPlant: typeof raw?.selectedPlant === 'string' && plantKeys.includes(raw.selectedPlant) ? raw.selectedPlant : null,
    simulationRun: Boolean(raw?.simulationRun),
    assignments: safeAssignments(raw?.assignments, srcCards, srcVals),
    selectedCards: safeStringArray(raw?.selectedCards, saveKeys, 3),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}
