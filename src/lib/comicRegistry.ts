import type { ManagedComicInput } from '../types/comic';
import type { ComicSceneDefinition } from '../components/comics/ComicSceneRenderer';

export interface ComicModuleDefinition {
  comicKey: string;
  subject: 'bahasa_indonesia';
  chapterOrderIndex: number;
  title: string;
  scenes: ReadonlyArray<ComicSceneDefinition>;
}

/**
 * Shared scene definitions for Bahasa Indonesia Bab 1:
 * "Sasa, Dika, dan Kata-Kata di Pasar" (kosakata umum/hipernim & khusus/hiponim).
 * Future waves add new ComicModuleDefinition entries here without touching ComicShell.
 */
export const BINDO_BAB1_SCENES: ReadonlyArray<ComicSceneDefinition> = [
  {
    sceneKey: 'bindo_b1_pasar_pagi',
    label: 'Pasar pagi (Sasa, Dika, Kiko)',
    background: 'pasar_pagi',
    defaultSoundText: 'Kring!',
    actors: [
      { character: 'sasa', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'senang', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1' },
      { character: 'dika', expression: 'senang', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40', flipX: true },
    ],
  },
  {
    sceneKey: 'bindo_b1_kios_hewan',
    label: 'Kios hewan mainan (Pedagang, Sasa, Dika)',
    background: 'kios_hewan',
    defaultSoundText: 'Miaw!',
    actors: [
      { character: 'pedagang', expression: 'senang', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'kaget', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'sasa', expression: 'berpikir', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40', flipX: true },
    ],
  },
  {
    sceneKey: 'bindo_b1_kebun_binatang_mini',
    label: 'Kebun binatang mini (Papan burung)',
    background: 'kebun_binatang_mini',
    defaultSoundText: 'Cuit!',
    actors: [
      { character: 'sasa', expression: 'bangga', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'kaget', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1' },
    ],
  },
  {
    sceneKey: 'bindo_b1_pos_kesehatan_tanya',
    label: 'Pos kesehatan (Dika & Kiko penasaran)',
    background: 'pos_kesehatan',
    defaultSoundText: 'Duk-duk!',
    actors: [
      { character: 'dokter', expression: 'senang', pose: 'memegang', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'bingung', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'bingung', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1' },
    ],
  },
  {
    sceneKey: 'bindo_b1_pos_kesehatan_stetoskop',
    label: 'Pos kesehatan (Bu Dokter menjelaskan stetoskop)',
    background: 'pos_kesehatan',
    actors: [
      { character: 'dokter', expression: 'bangga', pose: 'memegang', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'sasa', expression: 'senang', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40', flipX: true },
    ],
  },
  {
    sceneKey: 'bindo_b1_jalan_pulang',
    label: 'Jalan pulang (Sepeda, bus, perahu & kupu-kupu)',
    background: 'jalan_pulang',
    defaultSoundText: 'Tin-tin!',
    actors: [
      { character: 'sasa', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'kaget', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1', flipX: true },
    ],
  },
  {
    sceneKey: 'bindo_b1_tepi_sungai',
    label: 'Tepi sungai (Dika menunjuk kendaraan)',
    background: 'tepi_sungai',
    actors: [
      { character: 'dika', expression: 'berpikir', pose: 'menunjuk', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'senang', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1' },
      { character: 'sasa', expression: 'senang', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40', flipX: true },
    ],
  },
  {
    sceneKey: 'bindo_b1_rumah_sore',
    label: 'Di rumah sore hari (Menulis catatan)',
    background: 'rumah_sore',
    actors: [
      { character: 'sasa', expression: 'bangga', pose: 'memegang', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'dika', expression: 'bangga', pose: 'berdiri', className: 'w-24 h-32 sm:w-32 sm:h-40' },
      { character: 'kiko', expression: 'senang', pose: 'berdiri', className: 'w-14 h-14 sm:w-20 sm:h-20 mb-1' },
    ],
  },
];

export const COMIC_MODULES: ReadonlyArray<ComicModuleDefinition> = [
  {
    comicKey: 'bindo_bab1_komik_kosakata',
    subject: 'bahasa_indonesia',
    chapterOrderIndex: 1,
    title: 'Sasa, Dika, dan Kata-Kata di Pasar',
    scenes: BINDO_BAB1_SCENES,
  },
];

const MODULE_BY_KEY = new Map<string, ComicModuleDefinition>(
  COMIC_MODULES.map((m) => [m.comicKey, m])
);

const ALL_SCENES: ReadonlyArray<ComicSceneDefinition> = COMIC_MODULES.flatMap((m) => m.scenes);

const SCENE_BY_KEY = new Map<string, ComicSceneDefinition>(
  ALL_SCENES.map((s) => [s.sceneKey, s])
);

export function getComicModuleByKey(
  comicKey: string | null | undefined
): ComicModuleDefinition | null {
  if (!comicKey) return null;
  return MODULE_BY_KEY.get(comicKey.trim()) ?? null;
}

export function getComicModuleForChapter(
  subject: string | null | undefined,
  chapterOrderIndex: number | null | undefined
): ComicModuleDefinition | null {
  if (subject !== 'bahasa_indonesia' || !Number.isFinite(chapterOrderIndex)) return null;
  return COMIC_MODULES.find((m) => m.chapterOrderIndex === chapterOrderIndex) ?? null;
}

export function getComicSceneByKey(
  sceneKey: string | null | undefined
): ComicSceneDefinition | null {
  if (!sceneKey) return null;
  return SCENE_BY_KEY.get(sceneKey.trim()) ?? null;
}

export function listAllRegisteredScenes(): ReadonlyArray<ComicSceneDefinition> {
  return ALL_SCENES;
}

export function listAllRegisteredSceneKeys(): string[] {
  return ALL_SCENES.map((s) => s.sceneKey);
}

/**
 * Exact canonical script for Bahasa Indonesia Bab 1 used by unit tests and
 * as an Admin/Guru starting template (NOT used as a silent student fallback).
 */
export const BINDO_BAB1_SAMPLE_COMIC: ManagedComicInput = {
  comicKey: 'bindo_bab1_komik_kosakata',
  title: 'Sasa, Dika, dan Kata-Kata di Pasar',
  summary:
    'Belajar kosakata umum (hipernim), kosakata khusus (hiponim), dan istilah khusus bidang kesehatan bersama Sasa, Dika, dan Kiko.',
  isActive: true,
  panels: [
    {
      orderIndex: 1,
      sceneKey: 'bindo_b1_pasar_pagi',
      title: 'Pasar pagi',
      narration: 'Pagi ini Sasa dan Dika pergi ke pasar. Kiko ikut di keranjang sepeda.',
      closingNarration: null,
      soundText: 'Kring!',
      dialogue: [
        { speaker: 'sasa', text: 'Wah, pasarnya ramai sekali!', expression: 'senang', side: 'left' },
        { speaker: 'dika', text: 'Kita mau beli apa dulu?', expression: 'senang', side: 'right' },
      ],
      isActive: true,
    },
    {
      orderIndex: 2,
      sceneKey: 'bindo_b1_kios_hewan',
      title: 'Kios hewan',
      narration: 'Pedagang menunjukkan kucing, ayam, dan sapi mainan di kiosnya.',
      closingNarration: null,
      soundText: 'Miaw!',
      dialogue: [
        { speaker: 'dika', text: 'Lihat, banyak hewan di sini!', expression: 'kaget', side: 'left' },
        {
          speaker: 'sasa',
          text: 'Hewan itu kata yang luas, ya. Kucing, ayam, sapi semuanya hewan.',
          expression: 'berpikir',
          side: 'right',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 3,
      sceneKey: 'bindo_b1_kebun_binatang_mini',
      title: 'Kebun binatang mini',
      narration: 'Di samping pasar ada kebun binatang mini. Sasa menunjuk papan nama kandang.',
      closingNarration: null,
      soundText: 'Cuit!',
      dialogue: [
        {
          speaker: 'sasa',
          text: 'Satu kata umum bisa punya banyak kata khusus.',
          expression: 'bangga',
          pose: 'menunjuk',
          side: 'left',
        },
        {
          speaker: 'dika',
          text: 'Seperti burung — ada pipit, ada merpati!',
          expression: 'senang',
          side: 'right',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 4,
      sceneKey: 'bindo_b1_pos_kesehatan_tanya',
      title: 'Pos kesehatan',
      narration: 'Seorang dokter memeriksa anak dengan stetoskop; Kiko menatap penasaran.',
      closingNarration: null,
      soundText: 'Duk-duk!',
      dialogue: [
        {
          speaker: 'dika',
          text: 'Alat di leher Bu Dokter itu apa, ya?',
          expression: 'bingung',
          pose: 'menunjuk',
          side: 'right',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 5,
      sceneKey: 'bindo_b1_pos_kesehatan_stetoskop',
      title: 'Istilah bidang kesehatan',
      narration: 'Bu Dokter tersenyum ramah.',
      closingNarration: null,
      soundText: null,
      dialogue: [
        {
          speaker: 'dokter',
          speakerLabel: 'Bu Dokter',
          text: 'Ini stetoskop, untuk mendengarkan bunyi jantung.',
          expression: 'senang',
          side: 'left',
        },
        {
          speaker: 'sasa',
          text: 'Itu istilah khusus bidang kesehatan!',
          expression: 'senang',
          side: 'right',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 6,
      sceneKey: 'bindo_b1_jalan_pulang',
      title: 'Jalan pulang',
      narration: 'Dalam perjalanan pulang, mereka melihat banyak kendaraan. Kiko mengejar kupu-kupu.',
      closingNarration: null,
      soundText: 'Tin-tin!',
      dialogue: [
        {
          speaker: 'kiko',
          text: 'Miaw!',
          expression: 'kaget',
          side: 'right',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 7,
      sceneKey: 'bindo_b1_tepi_sungai',
      title: 'Tepi sungai',
      narration: 'Dika menunjuk sepeda, bus, dan perahu satu per satu.',
      closingNarration: null,
      soundText: null,
      dialogue: [
        {
          speaker: 'dika',
          text: 'Sepeda, bus, perahu… semuanya bisa mengantar kita pergi.',
          expression: 'berpikir',
          pose: 'menunjuk',
          side: 'left',
        },
      ],
      isActive: true,
    },
    {
      orderIndex: 8,
      sceneKey: 'bindo_b1_rumah_sore',
      title: 'Di rumah, sore hari',
      narration: 'Sasa menulis di buku catatan, Dika dan Kiko di sampingnya.',
      closingNarration: 'Tamat. Kamu sudah membaca komik Bab 1!',
      soundText: null,
      dialogue: [
        {
          speaker: 'sasa',
          text: 'Hari ini aku belajar: kata umum maknanya luas, kata khusus maknanya sempit.',
          expression: 'bangga',
          pose: 'memegang',
          side: 'left',
        },
        {
          speaker: 'dika',
          text: 'Besok kita cari kata-kata lagi, ya!',
          expression: 'senang',
          side: 'right',
        },
      ],
      isActive: true,
    },
  ],
  interactions: [
    {
      afterPanelOrder: 2,
      orderIndex: 1,
      interactionType: 'single_choice',
      promptCharacter: 'sasa',
      promptExpression: 'berpikir',
      question: 'Manakah yang termasuk kata khusus dari kata umum hewan?',
      options: [
        { key: 'hewan', label: 'hewan' },
        { key: 'kucing', label: 'kucing' },
        { key: 'tumbuhan', label: 'tumbuhan' },
      ],
      correctOptionKey: 'kucing',
      hint: 'Coba cari nama satu jenis hewan yang lebih sempit maknanya daripada kata hewan.',
      explanation:
        'Kucing adalah kata khusus (hiponim) karena maknanya sempit dan termasuk kelompok hewan. Hewan adalah kata umumnya (hipernim).',
      isActive: true,
    },
    {
      afterPanelOrder: 5,
      orderIndex: 2,
      interactionType: 'single_choice',
      promptCharacter: 'dika',
      promptExpression: 'berpikir',
      question: 'Manakah istilah khusus bidang kesehatan?',
      options: [
        { key: 'stetoskop', label: 'stetoskop' },
        { key: 'traktor', label: 'traktor' },
        { key: 'pupuk', label: 'pupuk' },
      ],
      correctOptionKey: 'stetoskop',
      hint: 'Ingat alat yang dipakai Bu Dokter di pos kesehatan tadi.',
      explanation:
        'Stetoskop adalah istilah khusus bidang kesehatan. Traktor dan pupuk adalah istilah bidang pertanian.',
      isActive: true,
    },
    {
      afterPanelOrder: 7,
      orderIndex: 3,
      interactionType: 'single_choice',
      promptCharacter: 'sasa',
      promptExpression: 'berpikir',
      question: 'Sepeda, bus, dan perahu termasuk kata khusus. Kata umumnya adalah…?',
      options: [
        { key: 'kendaraan', label: 'kendaraan' },
        { key: 'sepeda', label: 'sepeda' },
        { key: 'sungai', label: 'sungai' },
      ],
      correctOptionKey: 'kendaraan',
      hint: 'Pilih satu kata bermakna luas yang mencakup sepeda, bus, dan perahu.',
      explanation:
        'Kendaraan adalah kata umum (hipernim) yang melingkupi sepeda, bus, dan perahu sebagai kata khusus (hiponim).',
      isActive: true,
    },
  ],
};
