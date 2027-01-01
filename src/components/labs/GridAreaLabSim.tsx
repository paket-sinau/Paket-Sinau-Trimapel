import { useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  computeRectMetrics,
  computeTriangleArea,
  normalizeGridAreaState,
} from '../../utils/virtualLabWave3';
import {
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
  getSvgPointerPoint,
} from './familyCPrimitives';
import { GridDotPatternSvg } from './familyDPrimitives';

export function GridAreaLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeGridAreaState(state);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingCorner, setDraggingCorner] = useState(false);

  if (sim.mode === 'circle_rope') {
    const circExact = Math.round(((22 / 7) * sim.diameterCm) * 10) / 10;
    const ropeRatio = Math.max(0, Math.min(1, sim.ropeLengthCm / 50));
    const circleAngleRad = ropeRatio * Math.PI * 2;
    const cx = 110;
    const cy = 78;
    const r = 52;
    const endX = cx + Math.cos(circleAngleRad - Math.PI / 2) * r;
    const endY = cy + Math.sin(circleAngleRad - Math.PI / 2) * r;
    const largeArc = circleAngleRad > Math.PI ? 1 : 0;

    return (
      <div className="space-y-4">
        <MeasurementReadoutCard
          title="Tali Keliling Lingkaran (π = 22/7)"
          valueText={`Diameter ${sim.diameterCm} cm`}
          subtitle={`Panjang tali yang dibuka lurus: ${formatIdNumber(sim.ropeLengthCm, 1)} cm.`}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
          <svg
            viewBox="0 0 460 156"
            className="w-full h-auto select-none"
            role="img"
            aria-label={`Lingkaran berdiameter ${sim.diameterCm} cm dengan tali keliling sepanjang ${formatIdNumber(sim.ropeLengthCm, 1)} cm terbentang di samping penggaris`}
          >
            {/* Circle */}
            <circle cx={cx} cy={cy} r={r} fill="#ede9fe" stroke="#94a3b8" strokeWidth={3} />
            {/* Diameter line */}
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#475569" strokeWidth={2} strokeDasharray="4 3" />
            <text x={cx} y={cy - 6} textAnchor="middle" className="fill-slate-800 font-bold text-[11px]">
              d = {sim.diameterCm} cm
            </text>

            {/* Highlighted wrapped portion (visualizing unwrapping!) */}
            {sim.ropeLengthCm > 0 && (
              <path
                d={
                  ropeRatio >= 0.999
                    ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r}`
                    : `M ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${endX} ${endY}`
                }
                fill="none"
                stroke="#7c3aed"
                strokeWidth={5}
                strokeLinecap="round"
              />
            )}

            {/* Unwrapped rope alongside cm ruler */}
            <text x={200} y={42} className="fill-violet-800 font-bold text-[11px]">
              Tali keliling dibuka lurus: {formatIdNumber(sim.ropeLengthCm, 1)} cm
            </text>
            <line
              x1={200}
              y1={64}
              x2={200 + Math.min(240, (sim.ropeLengthCm / 50) * 240)}
              y2={64}
              stroke="#7c3aed"
              strokeWidth={8}
              strokeLinecap="round"
            />

            {/* Ruler body 0..50 cm */}
            <rect x={200} y={84} width={240} height={36} rx={5} fill="#f8fafc" stroke="#64748b" strokeWidth={1.8} />
            {[0, 10, 20, 30, 40, 50].map((cm) => {
              const rx = 200 + (cm / 50) * 240;
              return (
                <g key={cm}>
                  <line x1={rx} y1={84} x2={rx} y2={98} stroke="#1e293b" strokeWidth={2} />
                  <text x={rx} y={113} textAnchor="middle" className="fill-slate-800 font-bold text-[10px] tabular-nums">
                    {cm}
                  </text>
                </g>
              );
            })}
            <text x={320} y={138} textAnchor="middle" className="fill-slate-500 text-[10px]">
              Target penuh = 1 putaran penuh lingkaran (sekitar {Math.round(circExact)} cm)
            </text>
          </svg>

          <DragSliderBar
            id="circle-rope-slider"
            label="Tarik tali maya sampai mengelilingi penuh lingkaran"
            value={sim.ropeLengthCm}
            min={0}
            max={50}
            step={0.5}
            valueLabel={`${formatIdNumber(sim.ropeLengthCm, 1)} cm`}
            disabled={disabled}
            onChange={(val) =>
              onChange({
                ...sim,
                ropeLengthCm: val,
              } as unknown as Record<string, unknown>)
            }
          />
        </div>

        <IdNumberUnitInput
          id="circle-circumference-answer"
          label="Berapa cm keliling lingkaran diameter 14 cm (π = 22/7)?"
          value={sim.answerValue}
          unit="cm"
          placeholder="Contoh: 44"
          maxDecimals={0}
          disabled={disabled}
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

  const step = 36;
  const pad = 28;
  const svgW = sim.gridCols * step + pad * 2;
  const svgH = sim.gridRows * step + pad * 2;
  const metrics = computeRectMetrics(sim.width, sim.height);
  const triArea = computeTriangleArea(sim.width, sim.height);

  const handleCornerDown = (e: React.PointerEvent<SVGCircleElement>) => {
    if (disabled) return;
    setDraggingCorner(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSvgMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingCorner || disabled) return;
    const pt = getSvgPointerPoint(svgRef.current, e.clientX, e.clientY);
    if (!pt) return;
    const nextW = Math.max(1, Math.min(sim.gridCols, Math.round((pt.x - pad) / step)));
    const nextH = Math.max(1, Math.min(sim.gridRows, Math.round((pt.y - pad) / step)));
    onChange({
      ...sim,
      width: nextW,
      height: nextH,
    } as unknown as Record<string, unknown>);
  };

  const handlePointerUp = () => setDraggingCorner(false);

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={sim.mode === 'triangle_area' ? 'Segitiga & Persegi Panjang Pembantu' : 'Persegi Panjang di Petak Satuan'}
        valueText={
          sim.mode === 'triangle_area'
            ? `Alas ${sim.width} × Tinggi ${sim.height}`
            : `Luas ${metrics.area} petak`
        }
        subtitle={
          sim.mode === 'triangle_area'
            ? 'Bandingkan luas segitiga ungu dengan luas persegi panjang di sekelilingnya.'
            : `Ukuran saat ini: ${sim.width} × ${sim.height} petak satuan. Hitung panjang garis tepi (keliling) saat luasnya 24 petak.`
        }
        actions={
          sim.mode === 'triangle_area' ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...sim,
                  showGuideRect: !sim.showGuideRect,
                } as unknown as Record<string, unknown>)
              }
              className="min-h-[48px] px-3.5 py-2 rounded-xl border-2 border-violet-300 bg-white text-violet-800 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-50 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>{sim.showGuideRect ? 'Sembunyikan' : 'Tampilkan'} Persegi Panjang</span>
            </button>
          ) : undefined
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[440px] mx-auto h-auto select-none touch-none"
          onPointerMove={handleSvgMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label={
            sim.mode === 'triangle_area'
              ? `Segitiga beralas ${sim.width} petak dan tinggi ${sim.height} petak, luas ${triArea} petak satuan`
              : `Persegi panjang berukuran ${sim.width} kali ${sim.height}, luas ${metrics.area} petak`
          }
        >
          <GridDotPatternSvg cols={sim.gridCols} rows={sim.gridRows} pad={pad} step={step} squareLines />

          {sim.mode === 'rect_area_perimeter' ? (
            <g>
              <rect
                x={pad}
                y={pad}
                width={sim.width * step}
                height={sim.height * step}
                fill="#8b5cf6"
                fillOpacity={0.28}
                stroke="#6d28d9"
                strokeWidth={4}
              />
              <text x={pad + (sim.width * step) / 2} y={pad - 8} textAnchor="middle" className="fill-violet-900 font-bold text-[12px]">
                p = {sim.width}
              </text>
              <text x={pad - 12} y={pad + (sim.height * step) / 2 + 4} textAnchor="middle" className="fill-violet-900 font-bold text-[12px]">
                {sim.height}
              </text>
            </g>
          ) : (
            <g>
              {sim.showGuideRect && (
                <rect
                  x={pad}
                  y={pad}
                  width={sim.width * step}
                  height={sim.height * step}
                  fill="#fef3c7"
                  fillOpacity={0.35}
                  stroke="#d97706"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}
              <polygon
                points={`${pad},${pad + sim.height * step} ${pad + sim.width * step},${pad + sim.height * step} ${pad + (sim.width * step) / 2},${pad}`}
                fill="#8b5cf6"
                fillOpacity={0.32}
                stroke="#6d28d9"
                strokeWidth={3.5}
              />
              <text x={pad + (sim.width * step) / 2} y={pad + sim.height * step + 18} textAnchor="middle" className="fill-violet-900 font-bold text-[11px]">
                alas = {sim.width}
              </text>
              <text x={pad - 12} y={pad + (sim.height * step) / 2 + 4} textAnchor="middle" className="fill-violet-900 font-bold text-[11px]">
                {sim.height}
              </text>
            </g>
          )}

          {/* Draggable corner handle (>= 48px touch target) */}
          <circle
            cx={pad + sim.width * step}
            cy={pad + sim.height * step}
            r={9}
            fill="#7c3aed"
            stroke="#ffffff"
            strokeWidth={2.5}
          />
          <circle
            cx={pad + sim.width * step}
            cy={pad + sim.height * step}
            r={24}
            fill="transparent"
            className="cursor-nwse-resize"
            aria-label="Seret sudut kanan bawah untuk mengubah ukuran bangun"
            onPointerDown={handleCornerDown}
          />
        </svg>
      </div>

      {/* Accessible sliders for width & height */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <DragSliderBar
          id="grid-width-slider"
          label={sim.mode === 'triangle_area' ? 'Atur alas' : 'Atur panjang'}
          value={sim.width}
          min={1}
          max={sim.gridCols}
          valueLabel={`${sim.width} petak`}
          disabled={disabled}
          onChange={(width) =>
            onChange({
              ...sim,
              width,
            } as unknown as Record<string, unknown>)
          }
        />
        <DragSliderBar
          id="grid-height-slider"
          label={sim.mode === 'triangle_area' ? 'Atur tinggi' : 'Atur lebar'}
          value={sim.height}
          min={1}
          max={sim.gridRows}
          valueLabel={`${sim.height} petak`}
          disabled={disabled}
          onChange={(height) =>
            onChange({
              ...sim,
              height,
            } as unknown as Record<string, unknown>)
          }
        />
      </div>

      <IdNumberUnitInput
        id="grid-area-answer"
        label={
          sim.mode === 'triangle_area'
            ? 'Berapa petak satuan luas segitiga tersebut?'
            : 'Berapa satuan keliling persegi panjang tersebut?'
        }
        value={sim.answerValue}
        unit={sim.unit}
        placeholder={sim.mode === 'triangle_area' ? 'Contoh: 12' : 'Contoh: 20'}
        maxDecimals={0}
        disabled={disabled}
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
