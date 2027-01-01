import type {
  BoxVolumeLabState,
  CubeViewMode,
  GridAreaLabState,
  GridPoint,
  PolygonDragLabState,
  PolygonSortCardItem,
  UnitCubeLabState,
} from '../types/virtualLab';
import { parseIdNumber } from './virtualLabWave1';

export const ALLOWED_FAMILY_D_UNITS = [
  'satuan',
  'petak satuan',
  'cm',
  'cm²',
  'kubus satuan',
  'liter',
] as const;

export const DEFAULT_POLYGON_SORT_CARDS: ReadonlyArray<PolygonSortCardItem> = [
  { key: 'persegi', label: 'Persegi', sides: 4, shapeKind: 'square' },
  { key: 'segitiga_sama_sisi', label: 'Segitiga sama sisi', sides: 3, shapeKind: 'eq_tri' },
  { key: 'segi_lima_beraturan', label: 'Segi lima beraturan', sides: 5, shapeKind: 'pentagon' },
  { key: 'trapesium_sembarang', label: 'Trapesium sembarang', sides: 4, shapeKind: 'trapezoid' },
  { key: 'jajargenjang', label: 'Jajargenjang', sides: 4, shapeKind: 'parallelogram' },
  { key: 'segitiga_sembarang', label: 'Segitiga sembarang', sides: 3, shapeKind: 'scalene_tri' },
];

export const DEFAULT_TARGET_CUBE_HEIGHTS: number[][] = [
  [2, 1, 1],
  [1, 1, 0],
];

// ============================================================================
// 1. MTK BAB 7 — LAB SERET TITIK BANGUN (GEOMETRY ANALYSIS & SORTING)
// ============================================================================

export function edgeLengthSq(a: GridPoint, b: GridPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

export function polygonArea2(pts: readonly GridPoint[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum);
}

export function areSegmentsParallel(a1: GridPoint, a2: GridPoint, b1: GridPoint, b2: GridPoint): boolean {
  const d1x = a2.x - a1.x;
  const d1y = a2.y - a1.y;
  const d2x = b2.x - b1.x;
  const d2y = b2.y - b1.y;
  if ((d1x === 0 && d1y === 0) || (d2x === 0 && d2y === 0)) return false;
  return Math.abs(d1x * d2y - d1y * d2x) < 1e-6;
}

export interface PolygonAnalysis {
  shapeName: string;
  parallelPairsCount: number;
  equalSideCount: number;
  sideLengthsSq: number[];
  isTrapezoid: boolean;
  isIsoscelesTriangle: boolean;
  area2: number;
}

export function analyzePolygon(vertices: readonly GridPoint[]): PolygonAnalysis {
  const n = vertices.length;
  const area2 = polygonArea2(vertices);
  const sideLengthsSq = vertices.map((v, i) => edgeLengthSq(v, vertices[(i + 1) % n]));

  if (n === 3) {
    const [a, b, c] = sideLengthsSq;
    const eqAB = Math.abs(a - b) < 1e-6;
    const eqBC = Math.abs(b - c) < 1e-6;
    const eqCA = Math.abs(c - a) < 1e-6;
    const isEq = area2 > 0 && eqAB && eqBC && eqCA;
    const isIso = area2 > 0 && (eqAB || eqBC || eqCA);
    return {
      shapeName:
        area2 === 0
          ? 'Garis lurus (belum membentuk segitiga)'
          : isEq
            ? 'Segitiga Sama Sisi'
            : isIso
              ? 'Segitiga Sama Kaki'
              : 'Segitiga Sembarang',
      parallelPairsCount: 0,
      equalSideCount: isEq ? 3 : isIso ? 2 : 0,
      sideLengthsSq,
      isTrapezoid: false,
      isIsoscelesTriangle: isIso,
      area2,
    };
  }

  if (n === 4) {
    const pair02 = areSegmentsParallel(vertices[0], vertices[1], vertices[2], vertices[3]);
    const pair13 = areSegmentsParallel(vertices[1], vertices[2], vertices[3], vertices[0]);
    const parallelPairsCount = (pair02 ? 1 : 0) + (pair13 ? 1 : 0);
    const [s0, s1, s2, s3] = sideLengthsSq;
    const allEqual = Math.abs(s0 - s1) < 1e-6 && Math.abs(s1 - s2) < 1e-6 && Math.abs(s2 - s3) < 1e-6;
    const dot0 =
      (vertices[1].x - vertices[0].x) * (vertices[3].x - vertices[0].x) +
      (vertices[1].y - vertices[0].y) * (vertices[3].y - vertices[0].y);
    const rightAngle = Math.abs(dot0) < 1e-6;

    let shapeName = 'Segi Empat Sembarang';
    if (area2 === 0) shapeName = 'Bentuk terjepit (geser titik sudut)';
    else if (parallelPairsCount === 2 && rightAngle && allEqual) shapeName = 'Persegi';
    else if (parallelPairsCount === 2 && rightAngle) shapeName = 'Persegi Panjang';
    else if (parallelPairsCount === 2 && allEqual) shapeName = 'Belah Ketupat';
    else if (parallelPairsCount === 2) shapeName = 'Jajargenjang';
    else if (parallelPairsCount === 1) shapeName = 'Trapesium';

    return {
      shapeName,
      parallelPairsCount,
      equalSideCount: allEqual ? 4 : 0,
      sideLengthsSq,
      isTrapezoid: area2 > 0 && parallelPairsCount === 1,
      isIsoscelesTriangle: false,
      area2,
    };
  }

  return {
    shapeName: `Segi-${n}`,
    parallelPairsCount: 0,
    equalSideCount: 0,
    sideLengthsSq,
    isTrapezoid: false,
    isIsoscelesTriangle: false,
    area2,
  };
}

export function normalizePolygonDragState(
  raw: Record<string, unknown> | null | undefined
): PolygonDragLabState {
  const rawMode = String(raw?.mode ?? 'make_trapezoid');
  const mode: PolygonDragLabState['mode'] =
    rawMode === 'make_isosceles' || rawMode === 'sort_polygons' ? rawMode : 'make_trapezoid';
  const gridCols = Math.max(6, Math.min(12, Math.round(Number(raw?.gridCols ?? 8))));
  const gridRows = Math.max(5, Math.min(10, Math.round(Number(raw?.gridRows ?? 6))));

  const defaultVerts: GridPoint[] =
    mode === 'make_isosceles'
      ? [
          { x: 1, y: 4 },
          { x: 6, y: 4 },
          { x: 2, y: 1 },
        ]
      : [
          { x: 1, y: 1 },
          { x: 5, y: 1 },
          { x: 5, y: 4 },
          { x: 1, y: 4 },
        ];

  const vertices: GridPoint[] =
    Array.isArray(raw?.vertices) && raw.vertices.length >= 3 && raw.vertices.length <= 6
      ? raw.vertices.map((pt) => {
          const obj = pt as Partial<GridPoint>;
          const x = Math.max(0, Math.min(gridCols - 1, Math.round(Number(obj?.x ?? 0))));
          const y = Math.max(0, Math.min(gridRows - 1, Math.round(Number(obj?.y ?? 0))));
          return { x, y };
        })
      : defaultVerts;

  const markedEqualEdges: number[] = Array.isArray(raw?.markedEqualEdges)
    ? Array.from(
        new Set(
          raw.markedEqualEdges
            .map((e) => Math.trunc(Number(e)))
            .filter((e) => Number.isInteger(e) && e >= 0 && e < vertices.length)
        )
      ).sort((a, b) => a - b)
    : [];

  const sortCards: PolygonSortCardItem[] = Array.isArray(raw?.sortCards) && raw.sortCards.length > 0
    ? raw.sortCards.slice(0, 10).map((c) => {
        const obj = c as Partial<PolygonSortCardItem>;
        return {
          key: String(obj.key ?? ''),
          label: String(obj.label ?? ''),
          sides: Number(obj.sides ?? 4),
          shapeKind: String(obj.shapeKind ?? 'square'),
        };
      })
    : [...DEFAULT_POLYGON_SORT_CARDS];

  const rawAssign = (raw?.sortAssignments && typeof raw.sortAssignments === 'object'
    ? raw.sortAssignments
    : {}) as Record<string, unknown>;
  const sortAssignments: Record<string, 'beraturan' | 'tidak_beraturan' | null> = {};
  for (const card of sortCards) {
    const val = rawAssign[card.key];
    sortAssignments[card.key] =
      val === 'beraturan' || val === 'tidak_beraturan' ? val : null;
  }

  return {
    family: 'D',
    labKind: 'polygon_drag',
    mode,
    gridCols,
    gridRows,
    vertices,
    markedEqualEdges,
    sortCards,
    sortAssignments,
    selectedChoiceKey:
      typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim()
        ? raw.selectedChoiceKey.trim()
        : null,
  };
}

export function movePolygonVertex(
  state: PolygonDragLabState,
  vertexIndex: number,
  nextX: number,
  nextY: number
): PolygonDragLabState {
  if (vertexIndex < 0 || vertexIndex >= state.vertices.length) return state;
  const x = Math.max(0, Math.min(state.gridCols - 1, Math.round(nextX)));
  const y = Math.max(0, Math.min(state.gridRows - 1, Math.round(nextY)));
  return {
    ...state,
    vertices: state.vertices.map((v, i) => (i === vertexIndex ? { x, y } : v)),
  };
}

export function toggleMarkedEqualEdge(
  state: PolygonDragLabState,
  edgeIndex: number
): PolygonDragLabState {
  if (edgeIndex < 0 || edgeIndex >= state.vertices.length) return state;
  const exists = state.markedEqualEdges.includes(edgeIndex);
  let next = exists
    ? state.markedEqualEdges.filter((e) => e !== edgeIndex)
    : [...state.markedEqualEdges, edgeIndex];
  if (next.length > 2) {
    next = next.slice(next.length - 2);
  }
  return {
    ...state,
    markedEqualEdges: next.sort((a, b) => a - b),
  };
}

// ============================================================================
// 2. MTK BAB 8 — LAB KUBUS SATUAN (ISOMETRIC STACK + VIEWS + CUBE NET)
// ============================================================================

function clampCubeGrid(raw: unknown, rows: number, cols: number, maxHeight: number): number[][] {
  const out: number[][] = [];
  const arr = Array.isArray(raw) ? raw : [];
  for (let r = 0; r < rows; r += 1) {
    const rowArr = Array.isArray(arr[r]) ? (arr[r] as unknown[]) : [];
    const outRow: number[] = [];
    for (let c = 0; c < cols; c += 1) {
      const n = Math.round(Number(rowArr[c] ?? 0));
      outRow.push(Number.isFinite(n) ? Math.max(0, Math.min(maxHeight, n)) : 0);
    }
    out.push(outRow);
  }
  return out;
}

export function sumCubeHeights(grid: number[][]): number {
  return grid.reduce((sum, row) => sum + row.reduce((rs, cell) => rs + cell, 0), 0);
}

export function getCubeTopViewMatrix(grid: number[][]): boolean[][] {
  return grid.map((row) => row.map((h) => h > 0));
}

export function normalizeUnitCubeState(
  raw: Record<string, unknown> | null | undefined
): UnitCubeLabState {
  const rawMode = String(raw?.mode ?? 'match_target');
  const mode: UnitCubeLabState['mode'] =
    rawMode === 'top_view' || rawMode === 'cube_net' ? rawMode : 'match_target';
  const rows = Math.max(1, Math.min(3, Math.round(Number(raw?.rows ?? 2))));
  const cols = Math.max(1, Math.min(4, Math.round(Number(raw?.cols ?? 3))));
  const maxHeight = Math.max(1, Math.min(3, Math.round(Number(raw?.maxHeight ?? 3))));
  const targetHeights = clampCubeGrid(
    raw?.targetHeights ?? DEFAULT_TARGET_CUBE_HEIGHTS,
    rows,
    cols,
    maxHeight
  );
  const gridHeights =
    mode === 'top_view'
      ? targetHeights.map((r) => [...r])
      : clampCubeGrid(raw?.gridHeights, rows, cols, maxHeight);
  const rawView = String(raw?.viewMode ?? 'iso');
  const viewMode: CubeViewMode =
    rawView === 'front' || rawView === 'side' || rawView === 'top' ? rawView : 'iso';

  return {
    family: 'D',
    labKind: 'unit_cube',
    mode,
    rows,
    cols,
    maxHeight,
    gridHeights,
    targetHeights,
    viewMode,
    netFolded: Boolean(raw?.netFolded),
    netFoldedOnce: Boolean(raw?.netFoldedOnce) || Boolean(raw?.netFolded),
    netTargetFace: String(raw?.netTargetFace ?? 'B'),
    unit: 'kubus satuan',
    selectedChoiceKey:
      typeof raw?.selectedChoiceKey === 'string' && raw.selectedChoiceKey.trim()
        ? raw.selectedChoiceKey.trim()
        : null,
  };
}

export function stepCubeCellHeight(
  state: UnitCubeLabState,
  row: number,
  col: number,
  delta: 1 | -1
): UnitCubeLabState {
  if (row < 0 || row >= state.rows || col < 0 || col >= state.cols) return state;
  const next = state.gridHeights.map((r, rIdx) =>
    rIdx === row
      ? r.map((val, cIdx) =>
          cIdx === col ? Math.max(0, Math.min(state.maxHeight, val + delta)) : val
        )
      : [...r]
  );
  return {
    ...state,
    gridHeights: next,
  };
}

// ============================================================================
// 3. MTK BAB 18 — LAB PETAK SATUAN (AREA, PERIMETER, ROPE CIRCUMFERENCE)
// ============================================================================

export function normalizeGridAreaState(
  raw: Record<string, unknown> | null | undefined
): GridAreaLabState {
  const rawMode = String(raw?.mode ?? 'rect_area_perimeter');
  const mode: GridAreaLabState['mode'] =
    rawMode === 'triangle_area' || rawMode === 'circle_rope' ? rawMode : 'rect_area_perimeter';
  const gridCols = Math.max(6, Math.min(12, Math.round(Number(raw?.gridCols ?? 10))));
  const gridRows = Math.max(5, Math.min(10, Math.round(Number(raw?.gridRows ?? 8))));
  const width = Math.max(1, Math.min(gridCols, Math.round(Number(raw?.width ?? (mode === 'triangle_area' ? 6 : 4)))));
  const height = Math.max(1, Math.min(gridRows, Math.round(Number(raw?.height ?? (mode === 'triangle_area' ? 4 : 3)))));
  const diameterCm = Math.max(7, Math.min(28, Math.round(Number(raw?.diameterCm ?? 14))));
  const ropeRaw = Number(raw?.ropeLengthCm ?? 0);
  const ropeLengthCm = Math.max(0, Math.min(60, Math.round((Number.isFinite(ropeRaw) ? ropeRaw : 0) * 10) / 10));
  const unit: GridAreaLabState['unit'] =
    mode === 'triangle_area' ? 'petak satuan' : mode === 'circle_rope' ? 'cm' : 'satuan';

  return {
    family: 'D',
    labKind: 'grid_area',
    mode,
    gridCols,
    gridRows,
    width,
    height,
    showGuideRect: raw?.showGuideRect !== undefined ? Boolean(raw.showGuideRect) : mode === 'triangle_area',
    diameterCm,
    ropeLengthCm,
    unit,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function computeRectMetrics(width: number, height: number): { area: number; perimeter: number } {
  return {
    area: Math.max(0, width) * Math.max(0, height),
    perimeter: 2 * (Math.max(0, width) + Math.max(0, height)),
  };
}

export function computeTriangleArea(base: number, height: number): number {
  return (Math.max(0, base) * Math.max(0, height)) / 2;
}

// ============================================================================
// 4. MTK BAB 19 — LAB ISI KUBUS (LAYER-BY-LAYER VOLUME)
// ============================================================================

export function normalizeBoxVolumeState(
  raw: Record<string, unknown> | null | undefined
): BoxVolumeLabState {
  const rawMode = String(raw?.mode ?? 'fill_box');
  const mode: BoxVolumeLabState['mode'] =
    rawMode === 'aquarium_liter' || rawMode === 'composite_boxes' ? rawMode : 'fill_box';
  const boxL = Math.max(1, Math.min(6, Math.round(Number(raw?.boxL ?? 4))));
  const boxW = Math.max(1, Math.min(5, Math.round(Number(raw?.boxW ?? 3))));
  const boxH = Math.max(1, Math.min(5, Math.round(Number(raw?.boxH ?? (mode === 'aquarium_liter' ? 4 : 2)))));
  const filledLayers = Math.max(0, Math.min(boxH, Math.round(Number(raw?.filledLayers ?? 0))));
  const boxBL = Math.max(1, Math.min(5, Math.round(Number(raw?.boxBL ?? 2))));
  const boxBW = Math.max(1, Math.min(5, Math.round(Number(raw?.boxBW ?? 3))));
  const boxBH = Math.max(1, Math.min(5, Math.round(Number(raw?.boxBH ?? 2))));
  const filledLayersB = Math.max(0, Math.min(boxBH, Math.round(Number(raw?.filledLayersB ?? 0))));
  const unit: BoxVolumeLabState['unit'] = mode === 'aquarium_liter' ? 'liter' : 'kubus satuan';

  return {
    family: 'D',
    labKind: 'box_volume',
    mode,
    boxL,
    boxW,
    boxH,
    filledLayers,
    boxBL,
    boxBW,
    boxBH,
    filledLayersB,
    separated: raw?.separated !== undefined ? Boolean(raw.separated) : false,
    unit,
    answerValue:
      typeof raw?.answerValue === 'number' && Number.isFinite(raw.answerValue)
        ? raw.answerValue
        : parseIdNumber(String(raw?.answerValue ?? '')),
  };
}

export function stepBoxLayers(
  state: BoxVolumeLabState,
  target: 'A' | 'B',
  delta: 1 | -1
): BoxVolumeLabState {
  if (target === 'B') {
    return {
      ...state,
      filledLayersB: Math.max(0, Math.min(state.boxBH, state.filledLayersB + delta)),
    };
  }
  return {
    ...state,
    filledLayers: Math.max(0, Math.min(state.boxH, state.filledLayers + delta)),
  };
}

export function computeBoxFilledCubes(state: BoxVolumeLabState): {
  layerAreaA: number;
  filledA: number;
  layerAreaB: number;
  filledB: number;
  totalFilled: number;
} {
  const layerAreaA = state.boxL * state.boxW;
  const filledA = layerAreaA * state.filledLayers;
  const layerAreaB = state.boxBL * state.boxBW;
  const filledB = state.mode === 'composite_boxes' ? layerAreaB * state.filledLayersB : 0;
  return {
    layerAreaA,
    filledA,
    layerAreaB,
    filledB,
    totalFilled: filledA + filledB,
  };
}
