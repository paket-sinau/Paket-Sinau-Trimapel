import type { UnlockedBadgeRef } from './interactiveVideo';

export type LabSubjectKey = 'matematika' | 'ipas';

export type LabFamilyCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type LabTaskStatus = 'not_started' | 'wrong' | 'correct';

export interface LabChoiceOption {
  key: string;
  label: string;
}

/** Family A — Lab Pecahan Senilai (Matematika Bab 1). */
export interface FractionLabState {
  family: 'A';
  parts: number; // 2 | 4 | 6 | 8
  shadedCount: number; // 0..parts
  shadedIndices: number[];
  combinedMode: boolean;
  hasCut: boolean;
}

export type MatterPhase = 'padat' | 'cair' | 'gas';
export type PhaseEventCard = 'es_air' | 'tutup_dingin' | 'kapur_barus';

/** Family B/E — Lab Perubahan Wujud Zat (IPAS Bab 4). */
export interface PhaseChangeLabState {
  family: 'B/E';
  temperatureC: number; // -10..120
  phase: MatterPhase;
  eventCard: PhaseEventCard;
  heatedOrCooled: boolean;
  condensationObserved: boolean;
  sublimationDays: number; // 0..14
  selectedChoiceKey: string | null;
}

/** Family A — Lab Timbangan Pecahan (Matematika Bab 2). */
export interface FractionCompareLabState {
  family: 'A';
  labKind: 'compare';
  mode: 'compare' | 'order' | 'simplify';
  partsA: number;
  shadedA: number;
  partsB: number;
  shadedB: number;
  comparisonSign: '<' | '>' | '=' | null;
  orderItems: string[];
  placedOrder: string[];
  simplifyNum: number;
  simplifyDen: number;
  answerNum: number | null;
  answerDen: number | null;
}

/** Family A/B — Lab Tiga Wajah (Matematika Bab 3). */
export interface ThreeFacesLabState {
  family: 'A/B';
  labKind: 'three_faces';
  mode: 'basic' | 'fraction_to_percent' | 'discount';
  shadedCells: number; // 0..100
  shadedIndices: number[];
  originalPrice?: number;
  discountPercent?: number;
  decimalAnswer: number | null;
  percentAnswer: number | null;
  priceAnswer: number | null;
}

/** Family A — Lab Dapur Pecahan (Matematika Bab 5, supports improper fractions > 1 whole). */
export interface FractionKitchenLabState {
  family: 'A';
  labKind: 'kitchen';
  mode: 'add' | 'divide' | 'multiply';
  denominator: number; // e.g. 3 or 4
  wholeCount: number; // 1 or 2 (or up to 3 for improper fractions)
  shadedCount: number; // can exceed denominator! e.g. 4 of 3 thirds
  pouredCombined: boolean;
  plateCounts: number[]; // e.g. [1,1,1] for divide mode
  answerNum: number | null;
  answerDen: number | null;
}

/** Family B — Reusable Conversion Stairs (Matematika Bab 10, 12, 14). */
export type ConversionDomainKey = 'length' | 'volume' | 'mass';

export interface ConversionStairsLabState {
  family: 'B';
  labKind: 'stairs';
  domain: ConversionDomainKey;
  mode: 'single' | 'bridge' | 'combine' | 'divide_count';
  baseValue: number;
  currentUnit: string;
  currentValue: number;
  bridgeActive: boolean;
  bridgeTargetUnit: string | null;
  specialCardActive: string | null; // e.g. 'ton', 'kuintal', 'ons', 'pon'
  secondaryLabel?: string | null;
  secondaryValue?: number | null;
  secondaryUnit?: string | null;
  answerValue: number | null;
  answerUnit: string;
}

/** Family B — Lab Tangga Waktu & Durasi (Matematika Bab 16). */
export interface TimeDurationLabState {
  family: 'B';
  labKind: 'time';
  mode: 'convert_hm' | 'duration' | 'convert_week';
  startMinutes: number; // e.g. 8*60+20 = 500
  endMinutes: number; // e.g. 9*60+5 = 545
  currentUnit: 'tahun' | 'bulan' | 'pekan' | 'hari' | 'jam' | 'menit' | 'detik';
  currentValue: number;
  answerValue: number | null;
  answerUnit: string;
}

/** Family B/C — Lab Kira-Kira (Matematika Bab 21). */
export interface GroceryEstimateItem {
  name: string;
  price: number;
}

export interface RoundingEstimateLabState {
  family: 'B/C';
  labKind: 'rounding';
  mode: 'round_number' | 'scale_estimate' | 'grocery_estimate';
  rawValue: number;
  place: 1 | 10 | 100;
  selectedPosition: number;
  scaleWeightKg?: number;
  items?: GroceryEstimateItem[];
  roundedItems?: number[];
  answerValue: number | null;
}

/** Family C — Lab Penggaris (Matematika Bab 9). */
export interface RulerLabState {
  family: 'C';
  labKind: 'ruler';
  mode: 'measure' | 'measure_offset' | 'choose_tool_and_measure';
  objectLabel: string;
  objectStartCm: number;
  objectLengthCm: number;
  objectEndCm: number;
  maxScale: number;
  unit: 'cm' | 'm';
  selectedToolKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Gelas Ukur (Matematika Bab 11). */
export interface CylinderLabState {
  family: 'C';
  labKind: 'cylinder';
  mode: 'pour' | 'read' | 'compare_containers';
  maxVolumeMl: number;
  volumeMl: number;
  unit: 'ml';
  readOnlyLiquid: boolean;
  containerAMl: number;
  containerBMl: number;
  pouredA: boolean;
  pouredB: boolean;
  activeContainer: 'A' | 'B' | null;
  selectedChoiceKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Neraca (Matematika Bab 13). */
export interface BalanceLabState {
  family: 'C';
  labKind: 'balance';
  mode: 'balance' | 'balance_equation' | 'choose_tool';
  objectLabel: string;
  objectMassG: number;
  leftExtraG: number;
  rightWeights: number[];
  unit: 'g' | 'kg';
  selectedChoiceKey: string | null;
  answerValue: number | null;
}

/** Family C — Lab Jam Jarum (Matematika Bab 15). */
export interface ClockLabState {
  family: 'C';
  labKind: 'clock';
  mode: 'set_time' | 'read_24h' | 'full_rotation';
  startTotalMinutes: number;
  totalMinutes: number;
  isAfternoon: boolean;
  fixedTime: boolean;
  minuteDelta: number;
  unit: 'menit' | 'jam';
  timeAnswer24: string;
  selectedChoiceKey: string | null;
}

export type AngleTypeKey = 'lancip' | 'siku_siku' | 'tumpul';

/** Family C — Lab Busur Derajat (Matematika Bab 20). */
export interface ProtractorLabState {
  family: 'C';
  labKind: 'protractor';
  mode: 'build_angle' | 'measure_angle' | 'supplementary_pair';
  angleDeg: number;
  givenAngleDeg: number;
  fixedTargetAngle: boolean;
  protractorPlaced: boolean;
  protractorRotationDeg: number;
  unit: 'derajat';
  selectedAngleType: AngleTypeKey | null;
  answerValue: number | null;
}

/** Family D — Lab Seret Titik Bangun (Matematika Bab 7). */
export interface GridPoint {
  x: number;
  y: number;
}

export interface PolygonSortCardItem {
  key: string;
  label: string;
  sides: number;
  shapeKind: string;
}

export interface PolygonDragLabState {
  family: 'D';
  labKind: 'polygon_drag';
  mode: 'make_trapezoid' | 'make_isosceles' | 'sort_polygons';
  gridCols: number;
  gridRows: number;
  vertices: GridPoint[];
  markedEqualEdges: number[];
  sortCards: PolygonSortCardItem[];
  sortAssignments: Record<string, 'beraturan' | 'tidak_beraturan' | null>;
  selectedChoiceKey: string | null;
}

/** Family D — Lab Kubus Satuan (Matematika Bab 8). */
export type CubeViewMode = 'iso' | 'front' | 'side' | 'top';

export interface UnitCubeLabState {
  family: 'D';
  labKind: 'unit_cube';
  mode: 'match_target' | 'top_view' | 'cube_net';
  rows: number; // 2
  cols: number; // 3
  maxHeight: number; // 3
  gridHeights: number[][]; // rows x cols (0..maxHeight)
  targetHeights: number[][]; // rows x cols deterministic target
  viewMode: CubeViewMode;
  netFolded: boolean;
  netFoldedOnce: boolean;
  netTargetFace: string;
  unit: 'kubus satuan';
  selectedChoiceKey: string | null;
}

/** Family D — Lab Petak Satuan (Matematika Bab 18). */
export interface GridAreaLabState {
  family: 'D';
  labKind: 'grid_area';
  mode: 'rect_area_perimeter' | 'triangle_area' | 'circle_rope';
  gridCols: number;
  gridRows: number;
  width: number;
  height: number;
  showGuideRect: boolean;
  diameterCm: number;
  ropeLengthCm: number;
  unit: 'satuan' | 'petak satuan' | 'cm' | 'cm²';
  answerValue: number | null;
}

/** Family D — Lab Isi Kubus (Matematika Bab 19). */
export interface BoxVolumeLabState {
  family: 'D';
  labKind: 'box_volume';
  mode: 'fill_box' | 'aquarium_liter' | 'composite_boxes';
  boxL: number;
  boxW: number;
  boxH: number;
  filledLayers: number;
  boxBL: number;
  boxBW: number;
  boxBH: number;
  filledLayersB: number;
  separated: boolean;
  unit: 'kubus satuan' | 'liter';
  answerValue: number | null;
}

/** Family B — Lab Garis Bilangan Lompat (Matematika Bab 4). */
export interface NumberLineLabState {
  family: 'B';
  labKind: 'number_line';
  mode: 'multiply_jump' | 'order_of_ops' | 'flowchart';
  targetValue: number;
  jumpSize: number;
  jumpCount: number;
  selectedOrderKey: string | null;
  flowchartStep: number; // 0..3
  flowchartDone: boolean;
  unit: 'satuan';
  answerValue: number | null;
}

/** Family H — Lab Lampu Berkedip KPK/FPB (Matematika Bab 6). */
export interface BlinkingLightsLabState {
  family: 'H';
  labKind: 'blinking_lights';
  mode: 'lcm_multiples' | 'gcd_factors' | 'bus_schedule';
  gridMax: number;
  numA: number;
  numB: number;
  selectedA: number[];
  selectedB: number[];
  activeLamp: 'A' | 'B';
  elapsedMinutes: number;
  timeAnswer: string;
  unit: 'menit' | 'jam' | 'bilangan';
  answerValue: number | null;
}

/** Family B/E — Lab Balapan JKW (Matematika Bab 17). */
export interface JkwRaceLabState {
  family: 'B/E';
  labKind: 'jkw_race';
  mode: 'find_speed' | 'convert_speed' | 'meet_opposite';
  distanceKm: number;
  targetHours: number;
  speedKmh: number;
  speedAKmh: number;
  speedBKmh: number;
  elapsedHours: number;
  simulationRun: boolean;
  unit: 'km' | 'km/jam' | 'm/detik' | 'jam';
  answerValue: number | null;
}

export interface ChartDataPoint {
  key: string;
  label: string;
  value: number;
}

export type ChartViewTab = 'bar' | 'pictogram' | 'table' | 'line';

/** Family G — Lab Diagram Hidup (Matematika Bab 22). */
export interface LivingChartLabState {
  family: 'G';
  labKind: 'living_chart';
  mode: 'build_bar' | 'build_pictogram' | 'build_line';
  title: string;
  activeView: ChartViewTab;
  categories: string[];
  values: number[];
  pictogramScale: number; // e.g. 5 siswa per icon
  targetStudents: number;
  iconCount: number;
  unit: 'siswa' | 'pengunjung' | 'gambar';
  selectedChoiceKey: string | null;
  answerValue: number | null;
}

/** Family G — Lab Baca Diagram (Matematika Bab 23). */
export interface ReadChartLabState {
  family: 'G';
  labKind: 'read_chart';
  mode: 'diff_max_min' | 'total_sum' | 'average_flatten';
  title: string;
  categories: string[];
  values: number[];
  highlightedIndices: number[];
  flattened: boolean;
  unit: 'siswa';
  answerValue: number | null;
}

// ============================================================================
// WAVE 5 — IPAS SEBAB-AKIBAT (KELUARGA E DAN H)
// ============================================================================

export interface SortableCardItem {
  key: string;
  label: string;
  detail?: string;
}

export interface SortBucketItem {
  key: string;
  label: string;
}

/** Family E — IPAS Bab 6: Lab Dorong-Tarik. */
export interface PushPullLabState {
  family: 'E';
  labKind: 'push_pull';
  mode: 'friction_compare' | 'slingshot_pull' | 'clay_press';
  activeSurface: 'licin' | 'kasar';
  testedSurfaces: Array<'licin' | 'kasar'>;
  simulationRun: boolean;
  slingshotPulled: boolean;
  clayPressed: boolean;
  selectedChoiceKey: string | null;
}

/** Family E — IPAS Bab 5: Lab Rantai Energi. */
export interface EnergyChainLabState {
  family: 'E';
  labKind: 'energy_chain';
  mode: 'lamp_circuit' | 'fan_circuit' | 'battery_first';
  selectedDevice: string | null;
  simulationRun: boolean;
  selectedChoiceKey: string | null;
}

/** Family E — IPAS Bab 9: Lab Senter & Botol Nada. */
export interface LightSoundLabState {
  family: 'E';
  labKind: 'light_sound';
  mode: 'flashlight_materials' | 'bottle_pitch_order' | 'pencil_refraction';
  activeMaterial: string;
  testedMaterials: string[];
  testedBottles: string[];
  orderedKeys: string[];
  simulationRun: boolean;
  selectedChoiceKey: string | null;
}

/** Family E (E+H) — IPAS Bab 8: Lab Rantai Makanan. */
export interface FoodChainLabState {
  family: 'E';
  labKind: 'food_chain';
  mode: 'chain_order' | 'remove_predator' | 'symbiosis_match';
  orderedKeys: string[];
  removedComponent: string | null;
  simulationRun: boolean;
  assignments: Record<string, string>;
  selectedChoiceKey: string | null;
}

/** Family H (H+E) — IPAS Bab 1: Lab Lima Indra. */
export interface FiveSensesLabState {
  family: 'H';
  labKind: 'five_senses';
  mode: 'senses_match' | 'seeing_path' | 'glasses_help';
  assignments: Record<string, string>;
  orderedKeys: string[];
  activeSense: string | null;
  selectedChoiceKey: string | null;
}

/** Family H (H+E) — IPAS Bab 3: Lab Jaga Alam. */
export interface EcoCareLabState {
  family: 'H';
  labKind: 'eco_care';
  mode: 'sort_3r' | 'mangrove_restore' | 'insitu_exsitu';
  assignments: Record<string, string>;
  mangrovePlanted: boolean;
  simulationRun: boolean;
  selectedChoiceKey: string | null;
}

/** Family H (H+E) — IPAS Bab 10: Lab Pilih Energi Bersih. */
export interface CleanEnergyLabState {
  family: 'H';
  labKind: 'clean_energy';
  mode: 'choose_plant' | 'energy_source_match' | 'energy_saving_pick';
  selectedPlant: string | null;
  simulationRun: boolean;
  assignments: Record<string, string>;
  selectedCards: string[];
  selectedChoiceKey: string | null;
}

// ============================================================================
// WAVE 6 — IPAS TUNTAS: SIKLUS & SISTEM (KELUARGA F DAN E)
// ============================================================================

/** Family F — IPAS Bab 2: Lab Daur Hidup. */
export interface LifeCycleLabState {
  family: 'F';
  labKind: 'life_cycle';
  mode: 'butterfly_cycle' | 'grasshopper_cycle' | 'preserve_butterfly';
  butterflyStep: number; // 0..3
  grasshopperStep: number; // 0..2
  cycleCompleted: boolean;
  orderedKeys: string[];
  selectedChoiceKey: string | null;
}

export type BodySystemKey = 'gerak' | 'pernapasan' | 'pencernaan' | 'peredaran_darah';

/** Family E (E+H) — IPAS Bab 7: Lab Tubuh Manusia. */
export interface HumanBodyLabState {
  family: 'E';
  labKind: 'human_body';
  mode: 'digestive_order' | 'disease_match' | 'respiratory_care';
  selectedSystem: BodySystemKey | null;
  flowStep: number;
  flowCompleted: boolean;
  orderedKeys: string[];
  assignments: Record<string, string>;
  selectedChoiceKey: string | null;
}

/** Family F — IPAS Bab 11: Lab Orbit. */
export interface OrbitLabState {
  family: 'F';
  labKind: 'orbit_lab';
  mode: 'earth_rotation' | 'planet_order' | 'solar_eclipse';
  earthAngleDeg: number; // 0..360
  rotationCompleted: boolean;
  orderedKeys: string[];
  moonPositionDeg: 0 | 90 | 180 | 270;
  simulationRun: boolean;
  selectedChoiceKey: string | null;
}

export type VirtualLabStatePayload =
  | FractionLabState
  | PhaseChangeLabState
  | FractionCompareLabState
  | ThreeFacesLabState
  | FractionKitchenLabState
  | ConversionStairsLabState
  | TimeDurationLabState
  | RoundingEstimateLabState
  | RulerLabState
  | CylinderLabState
  | BalanceLabState
  | ClockLabState
  | ProtractorLabState
  | PolygonDragLabState
  | UnitCubeLabState
  | GridAreaLabState
  | BoxVolumeLabState
  | NumberLineLabState
  | BlinkingLightsLabState
  | JkwRaceLabState
  | LivingChartLabState
  | ReadChartLabState
  | PushPullLabState
  | EnergyChainLabState
  | LightSoundLabState
  | FoodChainLabState
  | FiveSensesLabState
  | EcoCareLabState
  | CleanEnergyLabState
  | LifeCycleLabState
  | HumanBodyLabState
  | OrbitLabState
  | Record<string, unknown>;

export interface StudentLabTask {
  id: string;
  labId: string;
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  isActive: boolean;
}

export interface StudentLabTaskProgress {
  taskId: string;
  status: LabTaskStatus;
  attemptsCount: number;
  lastSubmittedState: Record<string, unknown> | null;
  completedAt: string | null;
  explanation: string | null; // ONLY returned by server when status === 'correct'
  updatedAt: string | null;
}

export interface StudentVirtualLabMeta {
  id: string;
  chapterId: string;
  subject: LabSubjectKey;
  simKey: string;
  family: string;
  title: string;
  shortGoal: string;
  isActive: boolean;
}

export interface ChapterVirtualLabPayload {
  available: boolean;
  reason?: 'backend_unavailable' | 'not_registered' | 'subject_not_applicable' | 'no_tasks';
  chapterId: string;
  lab: StudentVirtualLabMeta | null;
  tasks: StudentLabTask[];
  progressByTaskId: Record<string, StudentLabTaskProgress>;
  completedTasksCount: number;
  totalTasksCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
}

export interface LabTaskSubmitResponse {
  taskId: string;
  isCorrect: boolean;
  status: LabTaskStatus;
  attemptsCount: number;
  feedback: string;
  hint: string | null; // general hint only on wrong attempt
  explanation: string | null; // ONLY when isCorrect === true
  completedAt: string | null;
  completedTasksCount: number;
  totalTasksCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
  newlyUnlockedBadges?: UnlockedBadgeRef[];
}

export interface ManagedLabTask {
  id: string;
  labId: string;
  chapterId: string;
  schoolId: string | null;
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  expectedState: Record<string, unknown>;
  hint: string | null;
  explanation: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ManagedLabTaskInput {
  orderIndex: number;
  title: string;
  instruction: string;
  family: string;
  initialState: Record<string, unknown>;
  choices: LabChoiceOption[];
  expectedState: Record<string, unknown>;
  hint?: string | null;
  explanation: string;
  isActive: boolean;
}

export interface LabStudentSummaryRow {
  studentId: string;
  studentName: string;
  className: string | null;
  completedTasksCount: number;
  totalTasksCount: number;
  totalAttemptsCount: number;
  labCompleted: boolean;
  labCompletedAt: string | null;
}

export interface VirtualLabChapterSummary {
  available: boolean;
  chapterId: string;
  simKey: string | null;
  labTitle: string | null;
  totalStudents: number;
  studentsCompletedLab: number;
  totalActiveTasks: number;
  students: LabStudentSummaryRow[];
}
