import type {
  BodySystemKey,
  HumanBodyLabState,
  LifeCycleLabState,
  OrbitLabState,
  SortBucketItem,
  SortableCardItem,
} from '../types/virtualLab';

// ============================================================================
// DETERMINISTIC WAVE 6 CONSTANTS (NEVER SHUFFLED ON CLIENT)
// ============================================================================

export const BUTTERFLY_STAGES: ReadonlyArray<SortableCardItem> = [
  { key: 'telur', label: 'Telur', detail: 'Kupu-kupu bertelur di daun tanaman.' },
  { key: 'ulat', label: 'Ulat', detail: 'Telur menetas menjadi ulat yang suka makan daun.' },
  { key: 'kepompong', label: 'Kepompong', detail: 'Ulat membungkus diri menjadi kepompong (pupa).' },
  { key: 'kupu_dewasa', label: 'Kupu-kupu dewasa', detail: 'Kupu-kupu bersayap keluar dari kepompong.' },
];

export const BUTTERFLY_SHUFFLED_ORDER: ReadonlyArray<SortableCardItem> = [
  BUTTERFLY_STAGES[2], // kepompong
  BUTTERFLY_STAGES[0], // telur
  BUTTERFLY_STAGES[3], // kupu_dewasa
  BUTTERFLY_STAGES[1], // ulat
];

export const GRASSHOPPER_STAGES: ReadonlyArray<SortableCardItem> = [
  { key: 'telur', label: 'Telur', detail: 'Belalang bertelur di tanah atau daun.' },
  { key: 'nimfa', label: 'Belalang muda', detail: 'Menetas mirip induknya, belum bersayap (tanpa kepompong).' },
  { key: 'dewasa', label: 'Belalang dewasa', detail: 'Belalang tumbuh besar dan bersayap lengkap.' },
];

export const BODY_SYSTEM_INFO: Record<
  BodySystemKey,
  {
    label: string;
    organs: ReadonlyArray<{ key: string; label: string; detail: string }>;
  }
> = {
  pencernaan: {
    label: 'Sistem Pencernaan',
    organs: [
      { key: 'mulut', label: 'Mulut', detail: 'Makanan dikunyah dan dicampur air liur.' },
      { key: 'kerongkongan', label: 'Kerongkongan', detail: 'Mendorong makanan turun menuju lambung.' },
      { key: 'lambung', label: 'Lambung', detail: 'Melumatkan makanan dengan cairan lambung.' },
      { key: 'usus_halus', label: 'Usus halus', detail: 'Menyerap sari-sari makanan ke dalam tubuh.' },
      { key: 'usus_besar', label: 'Usus besar', detail: 'Menyerap air dari sisa makanan sebelum dikeluarkan.' },
    ],
  },
  pernapasan: {
    label: 'Sistem Pernapasan',
    organs: [
      { key: 'hidung', label: 'Hidung', detail: 'Udara masuk disaring oleh rambut hidung.' },
      { key: 'tenggorokan', label: 'Tenggorokan', detail: 'Menyalurkan udara bersih menuju batang tenggorokan.' },
      { key: 'trakea', label: 'Trakea', detail: 'Saluran udara menuju paru-paru kanan dan kiri.' },
      { key: 'paru_paru', label: 'Paru-paru', detail: 'Tempat pertukaran oksigen dan karbon dioksida.' },
    ],
  },
  peredaran_darah: {
    label: 'Sistem Peredaran Darah',
    organs: [
      { key: 'jantung', label: 'Jantung', detail: 'Memompa darah ke seluruh tubuh.' },
      { key: 'pembuluh_nadi', label: 'Pembuluh nadi', detail: 'Membawa darah kaya oksigen keluar dari jantung.' },
      { key: 'pembuluh_balik', label: 'Pembuluh balik', detail: 'Membawa darah kembali menuju jantung.' },
    ],
  },
  gerak: {
    label: 'Sistem Gerak',
    organs: [
      { key: 'otak_perintah', label: 'Sinyal gerak', detail: 'Otak memberi perintah agar tubuh bergerak.' },
      { key: 'otot', label: 'Otot', detail: 'Alat gerak aktif yang menarik tulang.' },
      { key: 'tulang', label: 'Tulang & sendi', detail: 'Rangka penopang tubuh yang dapat menekuk di sendi.' },
    ],
  },
};

export const DIGESTIVE_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'lambung', label: 'Lambung' },
  { key: 'mulut', label: 'Mulut' },
  { key: 'usus_besar', label: 'Usus besar' },
  { key: 'kerongkongan', label: 'Kerongkongan' },
  { key: 'usus_halus', label: 'Usus halus' },
];

export const DISEASE_CARDS: ReadonlyArray<SortableCardItem> = [
  { key: 'asma', label: 'Asma' },
  { key: 'diare', label: 'Diare' },
  { key: 'anemia', label: 'Anemia' },
  { key: 'patah_tulang', label: 'Patah tulang' },
];

export const BODY_SYSTEM_BUCKETS: ReadonlyArray<SortBucketItem> = [
  { key: 'pernapasan', label: 'Pernapasan' },
  { key: 'pencernaan', label: 'Pencernaan' },
  { key: 'peredaran_darah', label: 'Peredaran darah' },
  { key: 'gerak', label: 'Gerak' },
];

export const PLANET_CARDS_DETERMINISTIC: ReadonlyArray<SortableCardItem> = [
  { key: 'mars', label: 'Mars' },
  { key: 'merkurius', label: 'Merkurius' },
  { key: 'saturnus', label: 'Saturnus' },
  { key: 'bumi', label: 'Bumi' },
  { key: 'neptunus', label: 'Neptunus' },
  { key: 'venus', label: 'Venus' },
  { key: 'uranus', label: 'Uranus' },
  { key: 'jupiter', label: 'Jupiter' },
];

export const EXPECTED_PLANET_ORDER = [
  'merkurius',
  'venus',
  'bumi',
  'mars',
  'jupiter',
  'saturnus',
  'uranus',
  'neptunus',
] as const;

export const MOON_SNAP_POSITIONS: ReadonlyArray<{
  deg: 0 | 90 | 180 | 270;
  label: string;
  desc: string;
}> = [
  { deg: 0, label: '0° — Di antara Matahari & Bumi', desc: 'Matahari – Bulan – Bumi segaris (Gerhana Matahari)' },
  { deg: 90, label: '90° — Di atas Bumi', desc: 'Tidak segaris dengan Matahari dan Bumi' },
  { deg: 180, label: '180° — Di belakang Bumi', desc: 'Matahari – Bumi – Bulan segaris (Gerhana Bulan)' },
  { deg: 270, label: '270° — Di bawah Bumi', desc: 'Tidak segaris dengan Matahari dan Bumi' },
];

// ============================================================================
// SAFE NORMALIZERS
// ============================================================================

function safeOrderedKeys(raw: unknown, allowed: readonly string[], maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const allowSet = new Set(allowed);
  const out: string[] = [];
  for (const item of raw) {
    const s = String(item ?? '').trim();
    if (s && allowSet.has(s) && !out.includes(s) && out.length < maxLen) out.push(s);
  }
  return out;
}

function safeAssignments(
  raw: unknown,
  allowedKeys: readonly string[],
  allowedVals: readonly string[]
): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const ks = new Set(allowedKeys);
  const vs = new Set(allowedVals);
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const val = String(v ?? '').trim();
    if (ks.has(k) && vs.has(val)) out[k] = val;
  }
  return out;
}

function safeChoice(raw: unknown): string | null {
  return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
}

export function normalizeLifeCycleState(raw: Record<string, unknown> | null | undefined): LifeCycleLabState {
  const m = String(raw?.mode ?? 'butterfly_cycle');
  const mode: LifeCycleLabState['mode'] =
    m === 'grasshopper_cycle' || m === 'preserve_butterfly' ? m : 'butterfly_cycle';
  const bStep = Math.max(0, Math.min(3, Math.round(Number(raw?.butterflyStep ?? 0))));
  const gStep = Math.max(0, Math.min(2, Math.round(Number(raw?.grasshopperStep ?? 0))));
  const completed =
    Boolean(raw?.cycleCompleted) ||
    (mode === 'butterfly_cycle' && bStep >= 3) ||
    (mode === 'grasshopper_cycle' && gStep >= 2);
  return {
    family: 'F',
    labKind: 'life_cycle',
    mode,
    butterflyStep: bStep,
    grasshopperStep: gStep,
    cycleCompleted: completed,
    orderedKeys: safeOrderedKeys(raw?.orderedKeys, BUTTERFLY_STAGES.map((s) => s.key), 4),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function normalizeHumanBodyState(raw: Record<string, unknown> | null | undefined): HumanBodyLabState {
  const m = String(raw?.mode ?? 'digestive_order');
  const mode: HumanBodyLabState['mode'] =
    m === 'disease_match' || m === 'respiratory_care' ? m : 'digestive_order';
  const rawSys = String(raw?.selectedSystem ?? '');
  const selectedSystem: BodySystemKey | null =
    rawSys === 'gerak' || rawSys === 'pernapasan' || rawSys === 'pencernaan' || rawSys === 'peredaran_darah'
      ? rawSys
      : null;
  const maxStep = selectedSystem ? BODY_SYSTEM_INFO[selectedSystem].organs.length - 1 : 0;
  const flowStep = Math.max(0, Math.min(maxStep, Math.round(Number(raw?.flowStep ?? 0))));
  return {
    family: 'E',
    labKind: 'human_body',
    mode,
    selectedSystem,
    flowStep,
    flowCompleted: Boolean(raw?.flowCompleted) || (selectedSystem !== null && flowStep >= maxStep),
    orderedKeys: safeOrderedKeys(raw?.orderedKeys, DIGESTIVE_CARDS.map((c) => c.key), 5),
    assignments: safeAssignments(
      raw?.assignments,
      DISEASE_CARDS.map((c) => c.key),
      BODY_SYSTEM_BUCKETS.map((b) => b.key)
    ),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}

export function snapMoonAngle(deg: number): 0 | 90 | 180 | 270 {
  const norm = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  if (norm === 90 || norm === 180 || norm === 270) return norm;
  return 0;
}

export function getEclipseStatus(moonPositionDeg: 0 | 90 | 180 | 270, simulationRun: boolean): {
  kind: 'none' | 'solar' | 'lunar';
  label: string;
  description: string;
} {
  if (!simulationRun) {
    return {
      kind: 'none',
      label: 'Belum dijalankan',
      description: 'Geser Bulan ke salah satu titik orbit, lalu tekan Jalankan Simulasi untuk melihat bayangan yang terjadi.',
    };
  }
  if (moonPositionDeg === 0) {
    return {
      kind: 'solar',
      label: 'Gerhana Matahari',
      description: 'Bulan berada tepat di antara Matahari dan Bumi sehingga bayangan Bulan menutupi sebagian cahaya Matahari ke Bumi.',
    };
  }
  if (moonPositionDeg === 180) {
    return {
      kind: 'lunar',
      label: 'Gerhana Bulan',
      description: 'Bumi berada di antara Matahari dan Bulan sehingga bayangan Bumi menutupi Bulan.',
    };
  }
  return {
    kind: 'none',
    label: 'Tidak terjadi gerhana',
    description: 'Matahari, Bumi, dan Bulan tidak berada dalam satu garis lurus.',
  };
}

export function normalizeOrbitState(raw: Record<string, unknown> | null | undefined): OrbitLabState {
  const m = String(raw?.mode ?? 'earth_rotation');
  const mode: OrbitLabState['mode'] =
    m === 'planet_order' || m === 'solar_eclipse' ? m : 'earth_rotation';
  const earthAngleDeg = Math.max(0, Math.min(360, Math.round(Number(raw?.earthAngleDeg ?? 0))));
  const rawMoon = Number(raw?.moonPositionDeg ?? 90);
  const moonPositionDeg = snapMoonAngle(Number.isFinite(rawMoon) ? rawMoon : 90);
  return {
    family: 'F',
    labKind: 'orbit_lab',
    mode,
    earthAngleDeg,
    rotationCompleted: Boolean(raw?.rotationCompleted) || earthAngleDeg >= 180,
    orderedKeys: safeOrderedKeys(raw?.orderedKeys, EXPECTED_PLANET_ORDER, 8),
    moonPositionDeg,
    simulationRun: Boolean(raw?.simulationRun),
    selectedChoiceKey: safeChoice(raw?.selectedChoiceKey),
  };
}
