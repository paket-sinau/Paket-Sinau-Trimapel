import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TARGET_CUBE_HEIGHTS,
  analyzePolygon,
  computeBoxFilledCubes,
  computeRectMetrics,
  computeTriangleArea,
  getCubeTopViewMatrix,
  movePolygonVertex,
  normalizeBoxVolumeState,
  normalizeGridAreaState,
  normalizePolygonDragState,
  normalizeUnitCubeState,
  stepBoxLayers,
  stepCubeCellHeight,
  sumCubeHeights,
  toggleMarkedEqualEdge,
} from './virtualLabWave3';
import { isWithinTolerance } from './virtualLabWave2';
import { sanitizeStudentLabPayload } from './virtualLab';

test('MTK Bab 7 Lab Seret Titik: dragging vertices snaps to grid and detects trapezoid & isosceles triangle', () => {
  let trap = normalizePolygonDragState({
    mode: 'make_trapezoid',
    vertices: [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 5, y: 4 },
      { x: 1, y: 4 },
    ],
  });
  assert.equal(analyzePolygon(trap.vertices).shapeName, 'Persegi Panjang');
  assert.equal(analyzePolygon(trap.vertices).isTrapezoid, false);

  // Move top-left corner inward to (2,1) -> exactly one pair parallel (trapezoid!)
  trap = movePolygonVertex(trap, 0, 2.3, 0.8);
  assert.deepEqual(trap.vertices[0], { x: 2, y: 1 });
  const aTrap = analyzePolygon(trap.vertices);
  assert.equal(aTrap.shapeName, 'Trapesium');
  assert.equal(aTrap.isTrapezoid, true);
  assert.equal(aTrap.parallelPairsCount, 1);

  // Isosceles triangle detection + marking equal legs
  let iso = normalizePolygonDragState({
    mode: 'make_isosceles',
    vertices: [
      { x: 1, y: 4 },
      { x: 5, y: 4 },
      { x: 2, y: 1 },
    ],
  });
  assert.equal(analyzePolygon(iso.vertices).isIsoscelesTriangle, false);
  iso = movePolygonVertex(iso, 2, 3, 1); // symmetric apex (3,1) above base (1,4)-(5,4)
  assert.equal(analyzePolygon(iso.vertices).isIsoscelesTriangle, true);
  iso = toggleMarkedEqualEdge(iso, 1);
  iso = toggleMarkedEqualEdge(iso, 2);
  assert.deepEqual(iso.markedEqualEdges, [1, 2]);
});

test('MTK Bab 8 Lab Kubus Satuan: stacking cubes per cell matches target (6 cubes) and top view matrix', () => {
  let cube = normalizeUnitCubeState({
    mode: 'match_target',
    gridHeights: [
      [0, 0, 0],
      [0, 0, 0],
    ],
    targetHeights: DEFAULT_TARGET_CUBE_HEIGHTS,
  });
  assert.equal(sumCubeHeights(cube.gridHeights), 0);

  cube = stepCubeCellHeight(cube, 0, 0, 1);
  cube = stepCubeCellHeight(cube, 0, 0, 1);
  cube = stepCubeCellHeight(cube, 0, 1, 1);
  cube = stepCubeCellHeight(cube, 0, 2, 1);
  cube = stepCubeCellHeight(cube, 1, 0, 1);
  cube = stepCubeCellHeight(cube, 1, 1, 1);
  assert.equal(sumCubeHeights(cube.gridHeights), 6);
  assert.deepEqual(cube.gridHeights, DEFAULT_TARGET_CUBE_HEIGHTS);
  assert.deepEqual(getCubeTopViewMatrix(cube.gridHeights), [
    [true, true, true],
    [true, true, false],
  ]);

  // Removing works and clamps at 0
  cube = stepCubeCellHeight(cube, 1, 2, -1);
  assert.equal(cube.gridHeights[1][2], 0);
});

test('MTK Bab 18 Lab Petak Satuan: rect 6x4 area/perimeter, triangle half-area, and circle rope tolerance', () => {
  const rect = normalizeGridAreaState({ mode: 'rect_area_perimeter', width: 6, height: 4 });
  assert.deepEqual(computeRectMetrics(rect.width, rect.height), { area: 24, perimeter: 20 });

  const tri = normalizeGridAreaState({ mode: 'triangle_area', width: 6, height: 4 });
  assert.equal(computeTriangleArea(tri.width, tri.height), 12);

  // Circle rope ±1 cm tolerance matches server rule
  assert.equal(isWithinTolerance(43, 44, 1), true);
  assert.equal(isWithinTolerance(45, 44, 1), true);
  assert.equal(isWithinTolerance(42.9, 44, 1), false);
  assert.equal(isWithinTolerance(45.1, 44, 1), false);
});

test('MTK Bab 19 Lab Isi Kubus: layer-by-layer box filling (4x3x2=24) and composite (24+12=36)', () => {
  let box = normalizeBoxVolumeState({ mode: 'fill_box', boxL: 4, boxW: 3, boxH: 2, filledLayers: 0 });
  assert.equal(computeBoxFilledCubes(box).totalFilled, 0);
  box = stepBoxLayers(box, 'A', 1);
  assert.equal(computeBoxFilledCubes(box).totalFilled, 12);
  box = stepBoxLayers(box, 'A', 1);
  assert.equal(computeBoxFilledCubes(box).totalFilled, 24);
  box = stepBoxLayers(box, 'A', 1); // clamped at boxH = 2
  assert.equal(box.filledLayers, 2);

  let comp = normalizeBoxVolumeState({
    mode: 'composite_boxes',
    boxL: 4,
    boxW: 3,
    boxH: 2,
    boxBL: 2,
    boxBW: 3,
    boxBH: 2,
  });
  comp = stepBoxLayers(stepBoxLayers(comp, 'A', 1), 'A', 1);
  comp = stepBoxLayers(stepBoxLayers(comp, 'B', 1), 'B', 1);
  const res = computeBoxFilledCubes(comp);
  assert.equal(res.filledA, 24);
  assert.equal(res.filledB, 12);
  assert.equal(res.totalFilled, 36);
});

test('Client payload sanitizer never leaks expectedState, hint, or pre-completion explanation for Wave 3 tasks', () => {
  const dirty = {
    available: true,
    chapterId: 'ch-mtk-8',
    lab: {
      id: 'lab-8',
      chapterId: 'ch-mtk-8',
      subject: 'matematika' as const,
      simKey: 'mtk_bab8_lab_kubus_satuan',
      family: 'D',
      title: 'Lab Kubus Satuan',
      shortGoal: 'Susun kubus.',
      isActive: true,
    },
    tasks: [
      {
        id: 't-8-1',
        labId: 'lab-8',
        orderIndex: 1,
        title: 'Susun 6 kubus',
        instruction: 'Susun sesuai target.',
        family: 'D',
        initialState: { gridHeights: [[0, 0, 0], [0, 0, 0]] },
        choices: [],
        isActive: true,
        expectedState: { expectedHeights: [[2, 1, 1], [1, 1, 0]] },
        hint: 'Petunjuk rahasia',
        explanation: 'Pembahasan rahasia',
      } as never,
    ],
    progressByTaskId: {
      't-8-1': {
        taskId: 't-8-1',
        status: 'wrong' as const,
        attemptsCount: 1,
        lastSubmittedState: null,
        completedAt: null,
        explanation: 'Tidak boleh bocor',
        updatedAt: null,
      },
    },
    completedTasksCount: 0,
    totalTasksCount: 1,
    labCompleted: false,
    labCompletedAt: null,
  };

  const clean = sanitizeStudentLabPayload(dirty);
  const rawTask = clean.tasks[0] as unknown as Record<string, unknown>;
  assert.equal('expectedState' in rawTask, false);
  assert.equal('hint' in rawTask, false);
  assert.equal('explanation' in rawTask, false);
  assert.equal(clean.progressByTaskId['t-8-1'].explanation, null);
});
