import { useRef, useState } from 'react';
import { Compass } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  ANGLE_TYPE_OPTIONS,
  normalizeProtractorState,
  setProtractorAngle,
} from '../../utils/virtualLabWave2';
import {
  ChoiceCardGrid,
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
  getSvgPointerPoint,
} from './familyCPrimitives';

export function ProtractorAngleLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeProtractorState(state);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingRay, setDraggingRay] = useState(false);

  const cx = 190;
  const cy = 196;
  const rayLen = 135;
  const proR = 116;

  // Angle measured counterclockwise from positive X axis (0 deg = right horizontal)
  const rad = (sim.angleDeg * Math.PI) / 180;
  const rayX = cx + Math.cos(rad) * rayLen;
  const rayY = cy - Math.sin(rad) * rayLen;

  const arcR = 44;
  const arcX = cx + Math.cos(rad) * arcR;
  const arcY = cy - Math.sin(rad) * arcR;

  const handleRayDown = (e: React.PointerEvent<SVGElement>) => {
    if (disabled || sim.fixedTargetAngle) return;
    setDraggingRay(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRayMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRay || disabled || sim.fixedTargetAngle) return;
    const pt = getSvgPointerPoint(svgRef.current, e.clientX, e.clientY);
    if (!pt) return;
    const rawRad = Math.atan2(cy - pt.y, pt.x - cx);
    const deg = (rawRad * 180) / Math.PI;
    onChange(setProtractorAngle(sim, deg) as unknown as Record<string, unknown>);
  };

  const handleRayUp = () => setDraggingRay(false);

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={
          sim.mode === 'supplementary_pair'
            ? 'Dua Garis Berpotongan · Cari Sudut Pasangan'
            : sim.mode === 'measure_angle'
              ? 'Ukur Sudut dengan Busur Derajat Maya'
              : 'Buka Lengan Sudut Sesuai Target'
        }
        valueText={
          sim.mode === 'measure_angle' || sim.mode === 'supplementary_pair'
            ? sim.protractorPlaced
              ? 'Busur terpasang'
              : 'Pasang busur'
            : `${formatIdNumber(sim.angleDeg, 0)}°`
        }
        subtitle={
          sim.mode === 'build_angle'
            ? 'Seret ujung lengan sudut ungu atau geser pengatur di bawah, lalu pilih jenis sudutnya.'
            : sim.mode === 'measure_angle'
              ? 'Pasang busur derajat tepat di titik sudut, baca besar bukaannya, lalu pilih jenis sudutnya.'
              : `Sudut yang diketahui adalah ${sim.givenAngleDeg}°. Pasang busur pada garis berpotongan untuk membaca sudut pasangannya.`
        }
      />

      {/* Interactive Protractor & Angle SVG */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-violet-700">
            {sim.fixedTargetAngle
              ? 'Tekan tombol untuk memasang/melepas busur derajat di titik sudut.'
              : 'Seret titik bulat ungu untuk membuka atau menutup sudut.'}
          </p>
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onChange({
                ...sim,
                protractorPlaced: !sim.protractorPlaced,
              } as unknown as Record<string, unknown>)
            }
            className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              sim.protractorPlaced
                ? 'bg-violet-600 border-violet-700 text-white'
                : 'bg-white border-violet-300 text-violet-800 hover:bg-violet-50'
            }`}
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>{sim.protractorPlaced ? 'Busur terpasang' : 'Pasang Busur Derajat'}</span>
          </button>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 380 232"
          className="w-full max-w-[460px] mx-auto h-auto select-none touch-none"
          onPointerMove={handleRayMove}
          onPointerUp={handleRayUp}
          onPointerCancel={handleRayUp}
          role="img"
          aria-label={
            sim.mode === 'supplementary_pair'
              ? `Dua garis berpotongan dengan sudut diketahui ${sim.givenAngleDeg} derajat dan sudut pasangan yang diukur`
              : sim.mode === 'measure_angle'
                ? `Sudut pada gambar dengan busur derajat ${sim.protractorPlaced ? 'terpasang' : 'belum terpasang'}`
                : `Sudut terbuka sebesar ${sim.angleDeg} derajat`
          }
        >
          {/* Optional translucent protractor overlay */}
          {sim.protractorPlaced && (
            <g opacity={0.92}>
              <path
                d={`M ${cx - proR} ${cy} A ${proR} ${proR} 0 0 1 ${cx + proR} ${cy} Z`}
                fill="#ede9fe"
                fillOpacity={0.62}
                stroke="#6d28d9"
                strokeWidth={2}
              />
              {Array.from({ length: 19 }, (_, idx) => {
                const deg = idx * 10;
                const rAng = (deg * Math.PI) / 180;
                const major = deg % 30 === 0;
                const x1 = cx + Math.cos(rAng) * (proR - (major ? 16 : 9));
                const y1 = cy - Math.sin(rAng) * (proR - (major ? 16 : 9));
                const x2 = cx + Math.cos(rAng) * proR;
                const y2 = cy - Math.sin(rAng) * proR;
                const lx = cx + Math.cos(rAng) * (proR - 27);
                const ly = cy - Math.sin(rAng) * (proR - 27);
                return (
                  <g key={deg}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4c1d95" strokeWidth={major ? 1.8 : 1} />
                    {major && (
                      <text
                        x={lx}
                        y={ly + 3}
                        textAnchor="middle"
                        className="fill-violet-950 font-bold text-[9px] tabular-nums"
                      >
                        {deg}°
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Intersecting second half-line for Task 3 (straight line 180° with known 110° angle) */}
          {sim.mode === 'supplementary_pair' && (
            <g>
              <line x1={cx - rayLen} y1={cy} x2={cx} y2={cy} stroke="#475569" strokeWidth={3.5} strokeLinecap="round" />
              {/* Shaded known 110° angle on left side */}
              <path
                d={`M ${cx} ${cy} L ${cx - 42} ${cy} A 42 42 0 0 1 ${cx + Math.cos(rad) * 42} ${cy - Math.sin(rad) * 42} Z`}
                fill="#f59e0b"
                fillOpacity={0.28}
              />
              <text x={cx - 46} y={cy - 32} textAnchor="middle" className="fill-amber-800 font-bold text-[12px]">
                {sim.givenAngleDeg}°
              </text>
              <text x={cx + 50} y={cy - 20} textAnchor="middle" className="fill-violet-700 font-bold text-[12px]">
                ? °
              </text>
            </g>
          )}

          {/* Base horizontal ray (0°) */}
          <line x1={cx} y1={cy} x2={cx + rayLen} y2={cy} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />

          {/* Angle wedge highlight */}
          <path
            d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${arcX} ${arcY} Z`}
            fill="#8b5cf6"
            fillOpacity={0.25}
            stroke="#7c3aed"
            strokeWidth={2}
          />

          {/* Terminal angle ray */}
          <line x1={cx} y1={cy} x2={rayX} y2={rayY} stroke="#7c3aed" strokeWidth={4.5} strokeLinecap="round" />

          {/* Vertex dot */}
          <circle cx={cx} cy={cy} r={6} fill="#1e293b" />

          {/* Draggable handle for build_angle */}
          {!sim.fixedTargetAngle && (
            <>
              <circle cx={rayX} cy={rayY} r={9} fill="#7c3aed" stroke="#ffffff" strokeWidth={2.5} />
              <circle
                cx={rayX}
                cy={rayY}
                r={24}
                fill="transparent"
                className="cursor-grab active:cursor-grabbing"
                aria-label="Seret ujung lengan sudut"
                onPointerDown={handleRayDown}
              />
            </>
          )}
        </svg>
      </div>

      {/* Slider precision control for Task 1 */}
      {!sim.fixedTargetAngle && (
        <DragSliderBar
          id="protractor-angle-slider"
          label="Atur besar bukaan sudut"
          value={sim.angleDeg}
          min={5}
          max={175}
          step={1}
          valueLabel={`${sim.angleDeg}°`}
          disabled={disabled}
          onChange={(deg) => onChange(setProtractorAngle(sim, deg) as unknown as Record<string, unknown>)}
        />
      )}

      {/* Numeric degree answer for measure_angle & supplementary_pair */}
      {(sim.mode === 'measure_angle' || sim.mode === 'supplementary_pair') && (
        <IdNumberUnitInput
          id="protractor-angle-answer"
          label={
            sim.mode === 'supplementary_pair'
              ? 'Berapa derajat besar sudut pasangannya?'
              : 'Berapa derajat besar sudut pada gambar?'
          }
          value={sim.answerValue}
          unit="derajat"
          placeholder={sim.mode === 'supplementary_pair' ? 'Contoh: 70' : 'Contoh: 120'}
          maxDecimals={0}
          disabled={disabled}
          onValueChange={(nextVal) =>
            onChange({
              ...sim,
              answerValue: nextVal,
            } as unknown as Record<string, unknown>)
          }
        />
      )}

      {/* Angle type choice for build_angle & measure_angle */}
      {(sim.mode === 'build_angle' || sim.mode === 'measure_angle') && (
        <ChoiceCardGrid
          label="Apa jenis sudut tersebut?"
          options={ANGLE_TYPE_OPTIONS}
          selectedKey={sim.selectedAngleType}
          disabled={disabled}
          reduceMotion={reduceMotion}
          columnsClass="grid-cols-1 sm:grid-cols-3"
          onSelect={(key) =>
            onChange({
              ...sim,
              selectedAngleType: key,
            } as unknown as Record<string, unknown>)
          }
        />
      )}
    </div>
  );
}
