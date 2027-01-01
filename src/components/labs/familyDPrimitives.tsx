import { Layers, Minus, Plus } from 'lucide-react';
import type { CubeViewMode } from '../../types/virtualLab';

interface IsometricCubeStackSvgProps {
  heights: number[][]; // rows (back->front) x cols (left->right)
  viewMode?: CubeViewMode;
  wireframeHeight?: number; // optional transparent box height in cubes (Bab 19)
  accentColor?: 'violet' | 'indigo' | 'teal';
  ariaLabel: string;
  compact?: boolean;
}

const PALETTES = {
  violet: { top: '#c4b5fd', left: '#8b5cf6', right: '#6d28d9', stroke: '#4c1d95', front: '#8b5cf6' },
  indigo: { top: '#a5b4fc', left: '#6366f1', right: '#4338ca', stroke: '#312e81', front: '#6366f1' },
  teal: { top: '#99f6e4', left: '#14b8a6', right: '#0f766e', stroke: '#115e59', front: '#14b8a6' },
} as const;

/**
 * Shared lightweight SVG isometric cube stack renderer (NO WebGL / Three.js).
 * Reused across Bab 8 (Lab Kubus Satuan) and Bab 19 (Lab Isi Kubus).
 */
export function IsometricCubeStackSvg({
  heights,
  viewMode = 'iso',
  wireframeHeight,
  accentColor = 'violet',
  ariaLabel,
  compact = false,
}: IsometricCubeStackSvgProps) {
  const rows = heights.length || 1;
  const cols = heights[0]?.length || 1;
  const pal = PALETTES[accentColor];

  if (viewMode === 'top') {
    const cellSize = compact ? 28 : 46;
    const w = cols * cellSize + 24;
    const h = rows * cellSize + 24;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-w-[300px] mx-auto select-none" role="img" aria-label={ariaLabel}>
        {heights.map((row, r) =>
          row.map((val, c) => (
            <g key={`${r}-${c}`}>
              <rect
                x={12 + c * cellSize}
                y={12 + r * cellSize}
                width={cellSize - 2}
                height={cellSize - 2}
                rx={6}
                fill={val > 0 ? pal.left : '#f1f5f9'}
                stroke={val > 0 ? pal.stroke : '#cbd5e1'}
                strokeWidth={2}
              />
              <text
                x={12 + c * cellSize + (cellSize - 2) / 2}
                y={12 + r * cellSize + (cellSize - 2) / 2 + 5}
                textAnchor="middle"
                className={`font-bold text-[12px] tabular-nums ${val > 0 ? 'fill-white' : 'fill-slate-400'}`}
              >
                {val > 0 ? val : '0'}
              </text>
            </g>
          ))
        )}
      </svg>
    );
  }

  if (viewMode === 'front' || viewMode === 'side') {
    const count = viewMode === 'front' ? cols : rows;
    const maxH = wireframeHeight ?? Math.max(1, ...heights.flat());
    const cellSize = compact ? 28 : 42;
    const w = count * cellSize + 36;
    const h = maxH * cellSize + 36;

    const colMaxHeights =
      viewMode === 'front'
        ? Array.from({ length: cols }, (_, c) => Math.max(...heights.map((r) => r[c] ?? 0)))
        : Array.from({ length: rows }, (_, r) => Math.max(...(heights[r] ?? [0])));

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-w-[300px] mx-auto select-none" role="img" aria-label={ariaLabel}>
        {colMaxHeights.map((mh, i) =>
          Array.from({ length: maxH }, (_, z) => {
            const filled = z < mh;
            const y = h - 18 - (z + 1) * cellSize;
            const x = 18 + i * cellSize;
            return (
              <rect
                key={`${i}-${z}`}
                x={x}
                y={y}
                width={cellSize - 2}
                height={cellSize - 2}
                rx={5}
                fill={filled ? pal.front : '#f8fafc'}
                fillOpacity={filled ? 1 : 0.6}
                stroke={filled ? pal.stroke : '#cbd5e1'}
                strokeWidth={filled ? 2 : 1.2}
                strokeDasharray={filled ? undefined : '4 3'}
              />
            );
          })
        )}
        <text x={w / 2} y={h - 4} textAnchor="middle" className="fill-slate-500 font-semibold text-[10px]">
          {viewMode === 'front' ? 'Tampak Depan' : 'Tampak Samping (Kiri → Kanan: Belakang → Depan)'}
        </text>
      </svg>
    );
  }

  // Isometric projection (back-to-front painter's algorithm)
  const tileW = compact ? 18 : 26;
  const tileH = compact ? 9 : 13;
  const cubeH = compact ? 17 : 25;
  const maxLayer = wireframeHeight ?? Math.max(2, ...heights.flat());
  const originX = rows * tileW + 30;
  const originY = maxLayer * cubeH + 28;
  const svgW = (rows + cols) * tileW + 60;
  const svgH = (rows + cols) * tileH + maxLayer * cubeH + 46;

  const iso = (r: number, c: number, z: number) => ({
    x: originX + (c - r) * tileW,
    y: originY + (c + r) * tileH - z * cubeH,
  });

  const cubes: { r: number; c: number; z: number }[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const h = heights[r]?.[c] ?? 0;
      for (let z = 0; z < h; z += 1) {
        cubes.push({ r, c, z });
      }
    }
  }

  // Wireframe bounding corners for transparent box (Bab 19)
  const wf = wireframeHeight
    ? {
        b00: iso(0, 0, 0),
        b01: iso(0, cols, 0),
        b11: iso(rows, cols, 0),
        b10: iso(rows, 0, 0),
        t00: iso(0, 0, wireframeHeight),
        t01: iso(0, cols, wireframeHeight),
        t11: iso(rows, cols, wireframeHeight),
        t10: iso(rows, 0, wireframeHeight),
      }
    : null;

  return (
    <svg
      viewBox={`0 0 ${svgW} ${svgH}`}
      className="w-full h-auto max-w-[360px] mx-auto select-none"
      role="img"
      aria-label={ariaLabel}
    >
      {/* Base grid floor */}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const p0 = iso(r, c, 0);
          const p1 = iso(r, c + 1, 0);
          const p2 = iso(r + 1, c + 1, 0);
          const p3 = iso(r + 1, c, 0);
          return (
            <polygon
              key={`floor-${r}-${c}`}
              points={`${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
              fill="#f1f5f9"
              stroke="#94a3b8"
              strokeWidth={1.2}
            />
          );
        })
      )}

      {/* Back edges of transparent container */}
      {wf && (
        <g stroke="#64748b" strokeWidth={1.5} strokeDasharray="4 3" fill="none">
          <line x1={wf.b00.x} y1={wf.b00.y} x2={wf.t00.x} y2={wf.t00.y} />
          <line x1={wf.b01.x} y1={wf.b01.y} x2={wf.t01.x} y2={wf.t01.y} />
          <line x1={wf.b10.x} y1={wf.b10.y} x2={wf.t10.x} y2={wf.t10.y} />
        </g>
      )}

      {/* Cubes rendered back-to-front, bottom-to-top */}
      {cubes.map(({ r, c, z }) => {
        const t0 = iso(r, c, z + 1);
        const t1 = iso(r, c + 1, z + 1);
        const t2 = iso(r + 1, c + 1, z + 1);
        const t3 = iso(r + 1, c, z + 1);
        const b1 = iso(r, c + 1, z);
        const b2 = iso(r + 1, c + 1, z);
        const b3 = iso(r + 1, c, z);
        return (
          <g key={`c-${r}-${c}-${z}`}>
            {/* Top face */}
            <polygon
              points={`${t0.x},${t0.y} ${t1.x},${t1.y} ${t2.x},${t2.y} ${t3.x},${t3.y}`}
              fill={pal.top}
              stroke={pal.stroke}
              strokeWidth={1.2}
            />
            {/* Left-front face */}
            <polygon
              points={`${t3.x},${t3.y} ${t2.x},${t2.y} ${b2.x},${b2.y} ${b3.x},${b3.y}`}
              fill={pal.left}
              stroke={pal.stroke}
              strokeWidth={1.2}
            />
            {/* Right-front face */}
            <polygon
              points={`${t2.x},${t2.y} ${t1.x},${t1.y} ${b1.x},${b1.y} ${b2.x},${b2.y}`}
              fill={pal.right}
              stroke={pal.stroke}
              strokeWidth={1.2}
            />
          </g>
        );
      })}

      {/* Front top rim of transparent container */}
      {wf && (
        <g stroke="#475569" strokeWidth={1.8} fill="none">
          <polygon
            points={`${wf.t00.x},${wf.t00.y} ${wf.t01.x},${wf.t01.y} ${wf.t11.x},${wf.t11.y} ${wf.t10.x},${wf.t10.y}`}
          />
          <line x1={wf.b11.x} y1={wf.b11.y} x2={wf.t11.x} y2={wf.t11.y} />
        </g>
      )}
    </svg>
  );
}

interface LayerFillerControlsProps {
  label: string;
  filledLayers: number;
  maxLayers: number;
  perLayerLabel: string;
  disabled?: boolean;
  onAddLayer: () => void;
  onRemoveLayer: () => void;
}

/**
 * Shared accessible layer-by-layer filler control (>= 48px touch targets) for Bab 19 Lab Isi Kubus.
 */
export function LayerFillerControls({
  label,
  filledLayers,
  maxLayers,
  perLayerLabel,
  disabled = false,
  onAddLayer,
  onRemoveLayer,
}: LayerFillerControlsProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <Layers className="w-4 h-4 text-violet-600" aria-hidden="true" />
          {label}
        </span>
        <span className="text-xs font-bold text-violet-700 tabular-nums">
          {filledLayers} / {maxLayers} lapis ({perLayerLabel})
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled || filledLayers <= 0}
          aria-label={`Kurangi 1 lapis pada ${label}`}
          onClick={onRemoveLayer}
          className="min-h-[48px] px-3.5 py-2 rounded-xl border-2 border-violet-300 bg-white text-violet-800 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-50 cursor-pointer disabled:opacity-40"
        >
          <Minus className="w-4 h-4" />
          <span>−1 Lapis</span>
        </button>
        <button
          type="button"
          disabled={disabled || filledLayers >= maxLayers}
          aria-label={`Tambah 1 lapis pada ${label}`}
          onClick={onAddLayer}
          className="flex-1 min-h-[48px] px-3.5 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-violet-700 cursor-pointer disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          <span>+1 Lapis</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Lightweight inline SVG polygon icons for Bab 7 Task 3 card sorting.
 */
export function MiniShapeIconSvg({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 48 40" className="w-11 h-9 shrink-0" aria-hidden="true">
      {kind === 'square' && <rect x={10} y={6} width={28} height={28} rx={2} fill="#ede9fe" stroke="#6d28d9" strokeWidth={2.5} />}
      {kind === 'eq_tri' && <polygon points="24,5 42,35 6,35" fill="#ede9fe" stroke="#6d28d9" strokeWidth={2.5} />}
      {kind === 'pentagon' && <polygon points="24,4 43,17 36,36 12,36 5,17" fill="#ede9fe" stroke="#6d28d9" strokeWidth={2.5} />}
      {kind === 'trapezoid' && <polygon points="14,8 34,8 43,34 5,34" fill="#fef3c7" stroke="#b45309" strokeWidth={2.5} />}
      {kind === 'parallelogram' && <polygon points="15,8 43,8 33,34 5,34" fill="#fef3c7" stroke="#b45309" strokeWidth={2.5} />}
      {kind === 'scalene_tri' && <polygon points="11,8 43,34 5,32" fill="#fef3c7" stroke="#b45309" strokeWidth={2.5} />}
    </svg>
  );
}

interface GridDotPatternSvgProps {
  cols: number;
  rows: number;
  pad: number;
  step: number;
  squareLines?: boolean;
}

/**
 * Shared SVG coordinate dot/square grid helper reused by Bab 7 and Bab 18.
 */
export function GridDotPatternSvg({
  cols,
  rows,
  pad,
  step,
  squareLines = false,
}: GridDotPatternSvgProps) {
  if (squareLines) {
    return (
      <g stroke="#cbd5e1" strokeWidth={1}>
        {Array.from({ length: cols + 1 }, (_, c) => (
          <line key={`v-${c}`} x1={pad + c * step} y1={pad} x2={pad + c * step} y2={pad + rows * step} />
        ))}
        {Array.from({ length: rows + 1 }, (_, r) => (
          <line key={`h-${r}`} x1={pad} y1={pad + r * step} x2={pad + cols * step} y2={pad + r * step} />
        ))}
      </g>
    );
  }

  return (
    <g fill="#94a3b8">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <circle key={`d-${r}-${c}`} cx={pad + c * step} cy={pad + r * step} r={2.8} />
        ))
      )}
    </g>
  );
}
