import { useRef, useState } from 'react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  analyzePolygon,
  movePolygonVertex,
  normalizePolygonDragState,
  toggleMarkedEqualEdge,
} from '../../utils/virtualLabWave3';
import {
  ChoiceCardGrid,
  MeasurementReadoutCard,
  getSvgPointerPoint,
} from './familyCPrimitives';
import { GridDotPatternSvg, MiniShapeIconSvg } from './familyDPrimitives';

const DEFAULT_TRAPEZOID_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'tepat_sepasang_sejajar', label: 'Tepat sepasang sisi sejajar' },
  { key: 'dua_pasang_sejajar', label: 'Dua pasang sisi sejajar' },
  { key: 'keempat_sisi_sama', label: 'Keempat sisi sama panjang' },
];

const EDGE_LABELS = ['AB', 'BC', 'CD', 'DA'];

export function PolygonDragLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizePolygonDragState(state);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeVertex, setActiveVertex] = useState<number | null>(null);

  const step = 48;
  const pad = 34;
  const svgW = (sim.gridCols - 1) * step + pad * 2;
  const svgH = (sim.gridRows - 1) * step + pad * 2;
  const toX = (gx: number) => pad + gx * step;
  const toY = (gy: number) => pad + gy * step;

  const analysis = analyzePolygon(sim.vertices);
  const vertexNames = ['A', 'B', 'C', 'D', 'E', 'F'];

  const handleVertexDown = (idx: number) => (e: React.PointerEvent<SVGCircleElement>) => {
    if (disabled) return;
    setActiveVertex(idx);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSvgMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activeVertex === null || disabled) return;
    const pt = getSvgPointerPoint(svgRef.current, e.clientX, e.clientY);
    if (!pt) return;
    const gx = Math.round((pt.x - pad) / step);
    const gy = Math.round((pt.y - pad) / step);
    onChange(movePolygonVertex(sim, activeVertex, gx, gy) as unknown as Record<string, unknown>);
  };

  const handlePointerUp = () => setActiveVertex(null);

  const propertyChoices = choices.length > 0 ? choices : DEFAULT_TRAPEZOID_CHOICES;

  if (sim.mode === 'sort_polygons') {
    const sortedCount = Object.values(sim.sortAssignments).filter(Boolean).length;
    return (
      <div className="space-y-4">
        <MeasurementReadoutCard
          title="Sortir Segi Banyak"
          valueText={`${sortedCount} / ${sim.sortCards.length} kartu`}
          subtitle="Kelompokkan semua kartu menjadi segi banyak beraturan (semua sisi & sudut sama) atau tidak beraturan."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sim.sortCards.map((card) => {
            const assigned = sim.sortAssignments[card.key] ?? null;
            return (
              <div
                key={card.key}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <MiniShapeIconSvg kind={card.shapeKind} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{card.label}</p>
                    <p className="text-[11px] text-slate-500">{card.sides} sisi</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'beraturan' as const, label: 'Beraturan' },
                    { key: 'tidak_beraturan' as const, label: 'Tidak Beraturan' },
                  ].map((grp) => {
                    const active = assigned === grp.key;
                    return (
                      <button
                        key={grp.key}
                        type="button"
                        disabled={disabled}
                        aria-pressed={active}
                        aria-label={`Masukkan ${card.label} ke kelompok ${grp.label}`}
                        onClick={() =>
                          onChange({
                            ...sim,
                            sortAssignments: {
                              ...sim.sortAssignments,
                              [card.key]: grp.key,
                            },
                          } as unknown as Record<string, unknown>)
                        }
                        className={`min-h-[48px] px-2.5 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer disabled:opacity-50 ${
                          active
                            ? grp.key === 'beraturan'
                              ? 'bg-violet-600 border-violet-700 text-white'
                              : 'bg-amber-600 border-amber-700 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-violet-50'
                        }`}
                      >
                        {grp.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title="Bentuk Bangun Saat Ini"
        valueText={analysis.shapeName}
        subtitle={
          sim.mode === 'make_trapezoid'
            ? `Pasangan sisi sejajar: ${analysis.parallelPairsCount}. Seret titik sudut ungu sampai menjadi trapesium.`
            : 'Seret titik sudut ungu agar menjadi segitiga sama kaki, lalu tandai dua sisi yang sama panjang.'
        }
      />

      {/* Interactive dot-grid polygon board */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[440px] mx-auto h-auto select-none touch-none"
          onPointerMove={handleSvgMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label={`Papan petak berisi bangun ${analysis.shapeName} dengan ${sim.vertices.length} titik sudut`}
        >
          <GridDotPatternSvg cols={sim.gridCols} rows={sim.gridRows} pad={pad} step={step} />

          {/* Polygon fill */}
          <polygon
            points={sim.vertices.map((v) => `${toX(v.x)},${toY(v.y)}`).join(' ')}
            fill="#8b5cf6"
            fillOpacity={0.22}
            stroke="none"
          />

          {/* Edges (clickable to mark equal sides in isosceles mode) */}
          {sim.vertices.map((v, i) => {
            const next = sim.vertices[(i + 1) % sim.vertices.length];
            const isMarked = sim.markedEqualEdges.includes(i);
            const mx = (toX(v.x) + toX(next.x)) / 2;
            const my = (toY(v.y) + toY(next.y)) / 2;
            const edgeName =
              sim.vertices.length === 3
                ? ['AB', 'BC', 'CA'][i]
                : EDGE_LABELS[i] ?? `Sisi ${i + 1}`;
            return (
              <g key={`e-${i}`}>
                <line
                  x1={toX(v.x)}
                  y1={toY(v.y)}
                  x2={toX(next.x)}
                  y2={toY(next.y)}
                  stroke={isMarked ? '#d97706' : '#6d28d9'}
                  strokeWidth={isMarked ? 5 : 3.5}
                  strokeLinecap="round"
                />
                {sim.mode === 'make_isosceles' && (
                  <g
                    className="cursor-pointer"
                    onClick={() =>
                      !disabled &&
                      onChange(toggleMarkedEqualEdge(sim, i) as unknown as Record<string, unknown>)
                    }
                  >
                    <circle cx={mx} cy={my} r={14} fill={isMarked ? '#f59e0b' : '#ffffff'} stroke={isMarked ? '#b45309' : '#7c3aed'} strokeWidth={2} />
                    <text
                      x={mx}
                      y={my + 4}
                      textAnchor="middle"
                      className={`text-[9px] font-bold ${isMarked ? 'fill-white' : 'fill-violet-800'}`}
                    >
                      {isMarked ? '||' : edgeName}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Draggable vertex handles (>= 48px touch hit circle) */}
          {sim.vertices.map((v, i) => (
            <g key={`v-${i}`}>
              <circle
                cx={toX(v.x)}
                cy={toY(v.y)}
                r={10}
                fill={activeVertex === i ? '#5b21b6' : '#7c3aed'}
                stroke="#ffffff"
                strokeWidth={2.5}
              />
              <text
                x={toX(v.x)}
                y={toY(v.y) - 14}
                textAnchor="middle"
                className="fill-violet-950 font-bold text-[11px]"
              >
                {vertexNames[i]} ({v.x},{v.y})
              </text>
              <circle
                cx={toX(v.x)}
                cy={toY(v.y)}
                r={24}
                fill="transparent"
                className={disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
                aria-label={`Seret titik sudut ${vertexNames[i]} di koordinat ${v.x}, ${v.y}`}
                onPointerDown={handleVertexDown(i)}
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Mode-specific secondary interaction */}
      {sim.mode === 'make_trapezoid' ? (
        <ChoiceCardGrid
          label="Apa sifat utama trapesium?"
          options={propertyChoices}
          selectedKey={sim.selectedChoiceKey}
          disabled={disabled}
          reduceMotion={reduceMotion}
          columnsClass="grid-cols-1 sm:grid-cols-3"
          onSelect={(key) =>
            onChange({
              ...sim,
              selectedChoiceKey: key,
            } as unknown as Record<string, unknown>)
          }
        />
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            Tandai dua sisi segitiga yang sama panjang (ketuk tombol sisi atau tanda di gambar)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {['Sisi AB', 'Sisi BC', 'Sisi CA'].map((label, idx) => {
              const active = sim.markedEqualEdges.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() =>
                    onChange(toggleMarkedEqualEdge(sim, idx) as unknown as Record<string, unknown>)
                  }
                  className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer disabled:opacity-50 ${
                    active
                      ? 'bg-amber-500 border-amber-600 text-white'
                      : 'bg-white border-violet-200 text-violet-900 hover:bg-violet-50'
                  }`}
                >
                  {label} {active ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
