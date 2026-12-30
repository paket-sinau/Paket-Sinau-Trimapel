import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  generateScaleTicks,
  normalizeRulerState,
  slideRulerObject,
} from '../../utils/virtualLabWave2';
import {
  ChoiceCardGrid,
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
  getSvgPointerPoint,
} from './familyCPrimitives';

const DEFAULT_TOOL_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'penggaris', label: 'Penggaris 30 cm' },
  { key: 'meteran', label: 'Meteran gulung' },
];

export function RulerLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeRulerState(state);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragOffsetCmRef = useRef(0);

  const svgWidth = 520;
  const padX = 28;
  const usableW = svgWidth - padX * 2;
  const unitToX = (val: number) => padX + (val / sim.maxScale) * usableW;
  const xToUnit = (x: number) => ((x - padX) / usableW) * sim.maxScale;

  const isMeter = sim.unit === 'm';
  const ticks = isMeter
    ? generateScaleTicks(0, sim.maxScale, 0.5, 2, 1, (v) => String(v))
    : generateScaleTicks(0, sim.maxScale, 0.5, 2, 1, (v) => String(v));

  const handlePointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    if (disabled) return;
    const pt = getSvgPointerPoint(svgRef.current, e.clientX, e.clientY);
    if (!pt) return;
    dragOffsetCmRef.current = xToUnit(pt.x) - sim.objectStartCm;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!dragging || disabled) return;
    const pt = getSvgPointerPoint(svgRef.current, e.clientX, e.clientY);
    if (!pt) return;
    const nextStart = xToUnit(pt.x) - dragOffsetCmRef.current;
    onChange(slideRulerObject(sim, nextStart) as unknown as Record<string, unknown>);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const objX = unitToX(sim.objectStartCm);
  const objW = Math.max(12, unitToX(sim.objectEndCm) - objX);
  const toolOptions = choices.length > 0 ? choices : DEFAULT_TOOL_CHOICES;

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={isMeter ? 'Alat Ukur Panjang Ruangan' : 'Bacaan Ujung Benda pada Penggaris'}
        valueText={`${formatIdNumber(sim.objectStartCm, 1)} → ${formatIdNumber(sim.objectEndCm, 1)}`}
        unit={sim.unit}
        subtitle={`Panjang benda = angka ujung kanan − angka ujung kiri. Geser ${sim.objectLabel.toLowerCase()} di atas skala untuk memeriksa kedua ujungnya.`}
      />

      {/* Interactive SVG Ruler / Tape */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 overflow-x-auto">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-700 mb-2">
          <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Seret {sim.objectLabel.toLowerCase()} ke kiri atau kanan di atas {isMeter ? 'meteran' : 'penggaris'}</span>
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 520 175"
          className="w-full min-w-[320px] h-auto select-none touch-none"
          role="img"
          aria-label={`${sim.objectLabel} di atas ${isMeter ? 'meteran' : 'penggaris'} mulai di angka ${formatIdNumber(sim.objectStartCm, 1)} ${sim.unit} dan berakhir di angka ${formatIdNumber(sim.objectEndCm, 1)} ${sim.unit}`}
        >
          {/* Dashed alignment guides from both ends */}
          <line x1={objX} y1={52} x2={objX} y2={108} stroke="#7c3aed" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={objX + objW} y1={52} x2={objX + objW} y2={108} stroke="#7c3aed" strokeWidth={2} strokeDasharray="4 3" />

          {/* Object end labels */}
          <text x={objX} y={24} textAnchor="middle" className="fill-violet-700 font-bold text-[11px]">
            {formatIdNumber(sim.objectStartCm, 1)}
          </text>
          <text x={objX + objW} y={24} textAnchor="middle" className="fill-violet-700 font-bold text-[11px]">
            {formatIdNumber(sim.objectEndCm, 1)}
          </text>

          {/* Draggable object */}
          <g>
            {sim.mode === 'measure' ? (
              /* Pencil shape */
              <g>
                <rect x={objX} y={36} width={Math.max(8, objW - 14)} height={26} rx={4} fill="#8b5cf6" stroke="#5b21b6" strokeWidth={1.5} />
                <polygon points={`${objX + objW - 14},36 ${objX + objW},49 ${objX + objW - 14},62`} fill="#fde68a" stroke="#5b21b6" strokeWidth={1.5} />
                <polygon points={`${objX + objW - 4},45 ${objX + objW},49 ${objX + objW - 4},53`} fill="#1e293b" />
                <rect x={objX} y={36} width={10} height={26} rx={3} fill="#f472b6" stroke="#5b21b6" strokeWidth={1.5} />
              </g>
            ) : sim.mode === 'measure_offset' ? (
              /* Eraser shape */
              <g>
                <rect x={objX} y={34} width={objW} height={30} rx={6} fill="#ddd6fe" stroke="#5b21b6" strokeWidth={2} />
                <rect x={objX} y={34} width={objW * 0.32} height={30} rx={6} fill="#7c3aed" stroke="#5b21b6" strokeWidth={1.5} />
                <text x={objX + objW * 0.66} y={53} textAnchor="middle" className="fill-violet-950 font-bold text-[10px]">
                  {sim.objectLabel}
                </text>
              </g>
            ) : (
              /* Classroom floor plan block */
              <g>
                <rect x={objX} y={30} width={objW} height={36} rx={6} fill="#ede9fe" stroke="#6d28d9" strokeWidth={2} />
                <text x={objX + objW / 2} y={52} textAnchor="middle" className="fill-violet-950 font-bold text-[12px]">
                  {sim.objectLabel}
                </text>
              </g>
            )}
            {/* Invisible >= 48px-equivalent pointer hit box over object */}
            <rect
              x={objX - 10}
              y={18}
              width={objW + 20}
              height={62}
              fill="transparent"
              className={disabled ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          </g>

          {/* Ruler / Tape body */}
          <rect
            x={padX - 14}
            y={104}
            width={usableW + 28}
            height={54}
            rx={8}
            fill={isMeter ? '#fef9c3' : '#f8fafc'}
            stroke={isMeter ? '#ca8a04' : '#64748b'}
            strokeWidth={2}
          />
          {ticks.map((tick) => {
            const tx = unitToX(tick.value);
            const h = tick.major ? 22 : tick.mid ? 15 : 9;
            return (
              <g key={tick.value}>
                <line
                  x1={tx}
                  y1={104}
                  x2={tx}
                  y2={104 + h}
                  stroke={tick.major ? '#1e293b' : '#475569'}
                  strokeWidth={tick.major ? 2 : 1}
                />
                {tick.label !== null && (
                  <text
                    x={tx}
                    y={144}
                    textAnchor="middle"
                    className="fill-slate-800 font-bold text-[11px] tabular-nums"
                  >
                    {tick.label}
                  </text>
                )}
              </g>
            );
          })}
          <text x={svgWidth - 16} y={144} textAnchor="end" className="fill-violet-700 font-bold text-[10px]">
            {sim.unit}
          </text>
        </svg>
      </div>

      {/* Accessible slider fallback for precise phone / keyboard positioning */}
      <DragSliderBar
        id="ruler-position-slider"
        label={`Geser posisi ujung kiri ${sim.objectLabel.toLowerCase()}`}
        value={sim.objectStartCm}
        min={0}
        max={Math.max(0, sim.maxScale - sim.objectLengthCm)}
        step={0.5}
        valueLabel={`${formatIdNumber(sim.objectStartCm, 1)} ${sim.unit}`}
        disabled={disabled}
        onChange={(nextStart) => onChange(slideRulerObject(sim, nextStart) as unknown as Record<string, unknown>)}
      />

      {/* Tool selection card for Task 3 */}
      {sim.mode === 'choose_tool_and_measure' && (
        <ChoiceCardGrid
          label="Pilih alat ukur yang paling tepat untuk panjang ruang kelas"
          options={toolOptions}
          selectedKey={sim.selectedToolKey}
          disabled={disabled}
          reduceMotion={reduceMotion}
          onSelect={(key) =>
            onChange({
              ...sim,
              selectedToolKey: key,
            } as unknown as Record<string, unknown>)
          }
        />
      )}

      <IdNumberUnitInput
        id="ruler-length-answer"
        label={`Berapa panjang ${sim.objectLabel.toLowerCase()} tersebut?`}
        value={sim.answerValue}
        unit={sim.unit}
        placeholder={isMeter ? 'Contoh: 8' : 'Contoh: 12 atau 7,5'}
        disabled={disabled}
        helperText="Petunjuk: gunakan angka ujung kanan dikurangi angka ujung kiri."
        onValueChange={(nextVal) =>
          onChange({
            ...sim,
            answerValue: nextVal,
          } as unknown as Record<string, unknown>)
        }
      />
    </div>
  );
}
