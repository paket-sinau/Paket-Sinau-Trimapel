import { BarChart3, Grid3x3, LineChart, Table2 } from 'lucide-react';
import type { ChartViewTab } from '../../types/virtualLab';
import { formatIdNumber } from '../../utils/virtualLabWave1';

interface UnifiedChartEngineProps {
  title: string;
  categories: string[];
  values: number[];
  activeView: ChartViewTab;
  onViewChange?: (view: ChartViewTab) => void;
  pictogramScale?: number;
  maxScale?: number;
  unitLabel?: string;
  highlightedIndices?: number[];
  onBarClick?: (index: number) => void;
  averageLineValue?: number | null;
  reduceMotion?: boolean;
  disabled?: boolean;
}

const VIEW_TABS: ReadonlyArray<{ key: ChartViewTab; label: string; Icon: typeof BarChart3 }> = [
  { key: 'bar', label: 'Batang', Icon: BarChart3 },
  { key: 'pictogram', label: 'Piktogram', Icon: Grid3x3 },
  { key: 'table', label: 'Tabel', Icon: Table2 },
  { key: 'line', label: 'Garis', Icon: LineChart },
];

/**
 * Shared Family G Unified Chart Engine (ONE data source -> Bar, Pictogram, Table, Line).
 * Reused across Bab 22 (Lab Diagram Hidup) and Bab 23 (Lab Baca Diagram) — pure SVG/HTML, no chart library.
 */
export function UnifiedChartEngine({
  title,
  categories,
  values,
  activeView,
  onViewChange,
  pictogramScale = 2,
  maxScale,
  unitLabel = 'siswa',
  highlightedIndices = [],
  onBarClick,
  averageLineValue = null,
  reduceMotion = false,
  disabled = false,
}: UnifiedChartEngineProps) {
  const maxVal = maxScale ?? Math.max(10, Math.ceil((Math.max(1, ...values) + 2) / 5) * 5);
  const svgW = 460;
  const svgH = 220;
  const padL = 44;
  const padR = 20;
  const padT = 26;
  const padB = 46;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const slotW = plotW / Math.max(1, categories.length);
  const barW = Math.min(54, slotW * 0.62);
  const motionClass = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  const toY = (v: number) => padT + plotH - (Math.max(0, Math.min(maxVal, v)) / maxVal) * plotH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(r * maxVal));

  const ariaSummary = categories.map((cat, i) => `${cat}: ${values[i] ?? 0} ${unitLabel}`).join(', ');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">{title}</h4>
        {onViewChange && (
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih jenis sajian diagram">
            {VIEW_TABS.map(({ key, label, Icon }) => {
              const active = activeView === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onViewChange(key)}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    active
                      ? 'bg-violet-600 border-violet-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-violet-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeView === 'table' && (
        <div className="overflow-x-auto" aria-label={`Tabel frekuensi ${title}`}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-violet-50 text-violet-950">
                <th className="text-left p-2.5 border border-violet-200 font-bold">Kategori</th>
                <th className="text-right p-2.5 border border-violet-200 font-bold">Jumlah ({unitLabel})</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, idx) => (
                <tr key={cat} className={highlightedIndices.includes(idx) ? 'bg-amber-50' : ''}>
                  <td className="p-2.5 border border-slate-200 font-medium text-slate-800">{cat}</td>
                  <td className="p-2.5 border border-slate-200 text-right font-bold text-violet-800 tabular-nums">
                    {formatIdNumber(values[idx] ?? 0, 1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeView === 'pictogram' && (
        <div className="space-y-2.5" aria-label={`Piktogram ${title}. 1 simbol sama dengan ${pictogramScale} ${unitLabel}. ${ariaSummary}`}>
          <p className="text-xs font-semibold text-violet-800 bg-violet-50 border border-violet-200 rounded-xl px-3 py-1.5 inline-block">
            Keterangan simbol: 1 ● = {pictogramScale} {unitLabel}
          </p>
          <div className="space-y-2">
            {categories.map((cat, idx) => {
              const v = values[idx] ?? 0;
              const fullIcons = Math.floor(v / pictogramScale);
              const remainder = v % pictogramScale;
              return (
                <div key={cat} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-2.5">
                  <span className="w-28 text-xs font-bold text-slate-800 shrink-0">{cat}</span>
                  <div className="flex flex-wrap items-center gap-1.5 flex-1">
                    {Array.from({ length: Math.min(16, fullIcons) }, (_, i) => (
                      <span key={i} className="w-5 h-5 rounded-full bg-violet-600 inline-block" aria-hidden="true" />
                    ))}
                    {remainder > 0 && (
                      <span
                        className="w-5 h-5 rounded-full bg-violet-300 border-2 border-violet-600 inline-block"
                        title={`Sisa ${remainder} ${unitLabel}`}
                        aria-hidden="true"
                      />
                    )}
                    {v === 0 && <span className="text-[11px] text-slate-400">0</span>}
                  </div>
                  <span className="text-xs font-bold text-violet-800 tabular-nums">{v}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(activeView === 'bar' || activeView === 'line') && (
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={`${activeView === 'bar' ? 'Diagram batang' : 'Diagram garis'} ${title}. ${ariaSummary}`}
        >
          {/* Horizontal grid & Y-axis labels */}
          {yTicks.map((tv) => {
            const ty = toY(tv);
            return (
              <g key={tv}>
                <line x1={padL} y1={ty} x2={svgW - padR} y2={ty} stroke="#e2e8f0" strokeWidth={1} />
                <text x={padL - 8} y={ty + 4} textAnchor="end" className="fill-slate-500 text-[10px] tabular-nums">
                  {tv}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth={2} />
          <line x1={padL} y1={padT + plotH} x2={svgW - padR} y2={padT + plotH} stroke="#475569" strokeWidth={2} />

          {/* Bar chart rendering */}
          {activeView === 'bar' &&
            categories.map((cat, idx) => {
              const v = values[idx] ?? 0;
              const cx = padL + idx * slotW + slotW / 2;
              const bx = cx - barW / 2;
              const by = toY(v);
              const bh = Math.max(0, padT + plotH - by);
              const isHigh = highlightedIndices.includes(idx);
              return (
                <g
                  key={cat}
                  className={onBarClick && !disabled ? 'cursor-pointer' : ''}
                  onClick={() => onBarClick && !disabled && onBarClick(idx)}
                >
                  <rect
                    x={bx}
                    y={by}
                    width={barW}
                    height={bh}
                    rx={6}
                    fill={isHigh ? '#f59e0b' : '#7c3aed'}
                    stroke={isHigh ? '#b45309' : '#4c1d95'}
                    strokeWidth={2}
                    className={motionClass}
                  />
                  <text
                    x={cx}
                    y={Math.max(14, by - 6)}
                    textAnchor="middle"
                    className="fill-slate-900 font-bold text-[11px] tabular-nums"
                  >
                    {formatIdNumber(v, 1)}
                  </text>
                  <text
                    x={cx}
                    y={padT + plotH + 18}
                    textAnchor="middle"
                    className="fill-slate-700 font-semibold text-[10px]"
                  >
                    {cat.length > 10 ? cat.slice(0, 9) + '…' : cat}
                  </text>
                </g>
              );
            })}

          {/* Line chart rendering */}
          {activeView === 'line' && (
            <g>
              <polyline
                fill="none"
                stroke="#7c3aed"
                strokeWidth={3.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={categories
                  .map((_, idx) => `${padL + idx * slotW + slotW / 2},${toY(values[idx] ?? 0)}`)
                  .join(' ')}
              />
              {categories.map((cat, idx) => {
                const v = values[idx] ?? 0;
                const cx = padL + idx * slotW + slotW / 2;
                const cy = toY(v);
                return (
                  <g key={cat}>
                    <circle cx={cx} cy={cy} r={6.5} fill="#7c3aed" stroke="#ffffff" strokeWidth={2.5} />
                    <text x={cx} y={Math.max(14, cy - 10)} textAnchor="middle" className="fill-violet-900 font-bold text-[11px] tabular-nums">
                      {v}
                    </text>
                    <text x={cx} y={padT + plotH + 18} textAnchor="middle" className="fill-slate-700 font-semibold text-[10px]">
                      {cat.length > 10 ? cat.slice(0, 9) + '…' : cat}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Optional average reference line (Bab 23) */}
          {averageLineValue !== null && (
            <g>
              <line
                x1={padL}
                y1={toY(averageLineValue)}
                x2={svgW - padR}
                y2={toY(averageLineValue)}
                stroke="#059669"
                strokeWidth={2.5}
                strokeDasharray="6 4"
              />
              <text
                x={svgW - padR}
                y={toY(averageLineValue) - 5}
                textAnchor="end"
                className="fill-emerald-700 font-bold text-[10px]"
              >
                Rata-rata = {formatIdNumber(averageLineValue, 1)}
              </text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}

interface NumberGridBoardProps {
  max: number;
  selectedA: number[];
  selectedB: number[];
  activeLamp: 'A' | 'B';
  labelA: string;
  labelB: string;
  disabled?: boolean;
  onToggle: (val: number) => void;
}

/**
 * Shared Family H interactive number grid (1..24) with >= 48px touch cells and double-glowing common cells.
 */
export function NumberGridBoard({
  max,
  selectedA,
  selectedB,
  activeLamp,
  labelA,
  labelB,
  disabled = false,
  onToggle,
}: NumberGridBoardProps) {
  const setA = new Set(selectedA);
  const setB = new Set(selectedB);
  return (
    <div
      className="grid grid-cols-6 gap-2"
      role="group"
      aria-label={`Petak bilangan 1 sampai ${max}. Menyalakan ${activeLamp === 'A' ? labelA : labelB}`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const n = idx + 1;
        const onA = setA.has(n);
        const onB = setB.has(n);
        const both = onA && onB;
        const cls = both
          ? 'bg-gradient-to-br from-violet-600 to-amber-500 border-emerald-600 text-white ring-2 ring-emerald-400'
          : onA
            ? 'bg-violet-600 border-violet-700 text-white'
            : onB
              ? 'bg-amber-500 border-amber-600 text-white'
              : 'bg-white border-slate-200 text-slate-800 hover:bg-violet-50';
        return (
          <button
            key={n}
            type="button"
            disabled={disabled}
            aria-pressed={activeLamp === 'A' ? onA : onB}
            aria-label={`Angka ${n}${both ? ', menyala bersama' : onA ? `, ${labelA}` : onB ? `, ${labelB}` : ''}`}
            onClick={() => onToggle(n)}
            className={`min-h-[48px] rounded-xl border-2 font-display text-sm font-bold tabular-nums cursor-pointer disabled:opacity-50 ${cls}`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
