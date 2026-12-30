import { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  computeClockHandAngles,
  formatClockIndonesian12,
  formatClockIndonesian24,
  normalizeClockState,
  stepClockMinutes,
} from '../../utils/virtualLabWave2';
import {
  ChoiceCardGrid,
  MeasurementReadoutCard,
  getSvgPointerPoint,
} from './familyCPrimitives';

const DEFAULT_ROTATION_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'tetap', label: 'Tetap di angka yang sama' },
  { key: 'maju_1_jam', label: 'Bergerak dari satu angka ke angka berikutnya (maju 1 jam)' },
  { key: 'maju_setengah', label: 'Bergerak setengah jarak angka (30 menit)' },
  { key: 'satu_putaran', label: 'Ikut berputar satu putaran penuh (12 jam)' },
];

export function AnalogClockLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeClockState(state);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragHand, setDragHand] = useState<'minute' | 'hour' | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const [timeInput, setTimeInput] = useState(sim.timeAnswer24);

  useEffect(() => {
    setTimeInput(sim.timeAnswer24);
  }, [sim.mode, sim.startTotalMinutes, sim.timeAnswer24]);

  const { hourDeg, minuteDeg } = computeClockHandAngles(sim.totalMinutes);
  const cx = 130;
  const cy = 130;
  const r = 104;

  const angleFromClient = (clientX: number, clientY: number): number | null => {
    const pt = getSvgPointerPoint(svgRef.current, clientX, clientY);
    if (!pt) return null;
    const rad = Math.atan2(pt.x - cx, -(pt.y - cy));
    return ((rad * 180) / Math.PI + 360) % 360;
  };

  const handleHandDown = (hand: 'minute' | 'hour') => (e: React.PointerEvent<SVGElement>) => {
    if (disabled || sim.fixedTime) return;
    const ang = angleFromClient(e.clientX, e.clientY);
    if (ang === null) return;
    lastAngleRef.current = ang;
    setDragHand(hand);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragHand || disabled || sim.fixedTime) return;
    const ang = angleFromClient(e.clientX, e.clientY);
    if (ang === null || lastAngleRef.current === null) return;
    let diff = ang - lastAngleRef.current;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const deltaMin = dragHand === 'minute' ? Math.round(diff / 6) : Math.round(diff * 2);
    if (deltaMin !== 0) {
      lastAngleRef.current = ang;
      onChange(stepClockMinutes(sim, deltaMin) as unknown as Record<string, unknown>);
    }
  };

  const handlePointerUp = () => {
    setDragHand(null);
    lastAngleRef.current = null;
  };

  const toXY = (deg: number, len: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * len, y: cy + Math.sin(rad) * len };
  };

  const hourTip = toXY(hourDeg, 56);
  const minuteTip = toXY(minuteDeg, 82);
  const rotationChoices = choices.length > 0 ? choices : DEFAULT_ROTATION_CHOICES;

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={
          sim.mode === 'read_24h'
            ? 'Baca Jam Analog (Siang Hari)'
            : sim.mode === 'full_rotation'
              ? 'Putar Jarum Menit Satu Putaran Penuh'
              : 'Jam Digital Pembanding (Format Indonesia)'
        }
        valueText={
          sim.mode === 'read_24h'
            ? `${formatClockIndonesian12(sim.totalMinutes)}`
            : formatClockIndonesian24(sim.totalMinutes)
        }
        subtitle={
          sim.mode === 'read_24h'
            ? 'Ubah waktu siang di atas menjadi format 24 jam menggunakan titik (contoh: 08.15).'
            : sim.mode === 'full_rotation'
              ? `Putaran jarum menit tercatat: ${sim.minuteDelta >= 0 ? '+' : ''}${sim.minuteDelta} menit. Putar tepat 1 putaran penuh (60 menit)!`
              : `Format 12 jam: ${formatClockIndonesian12(sim.totalMinutes)}. Seret ujung jarum atau pakai tombol geser.`
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Large interactive analog clock */}
        <div className="md:col-span-6 rounded-2xl border border-slate-200 bg-white p-4 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 260 260"
            className="w-full max-w-[260px] h-auto select-none touch-none"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="img"
            aria-label={`Jam analog menunjukkan pukul ${formatClockIndonesian12(sim.totalMinutes)}`}
          >
            {/* Outer face */}
            <circle cx={cx} cy={cy} r={r} fill="#faf5ff" stroke="#6d28d9" strokeWidth={5} />
            <circle cx={cx} cy={cy} r={r - 6} fill="#ffffff" stroke="#ede9fe" strokeWidth={2} />

            {/* 60 minute ticks */}
            {Array.from({ length: 60 }, (_, idx) => {
              const isHour = idx % 5 === 0;
              const p1 = toXY(idx * 6, r - (isHour ? 18 : 12));
              const p2 = toXY(idx * 6, r - 7);
              return (
                <line
                  key={idx}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isHour ? '#4c1d95' : '#94a3b8'}
                  strokeWidth={isHour ? 3 : 1}
                />
              );
            })}

            {/* Numbers 1..12 */}
            {Array.from({ length: 12 }, (_, idx) => {
              const num = idx + 1;
              const pos = toXY(num * 30, r - 30);
              return (
                <text
                  key={num}
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  className="fill-slate-900 font-display font-bold text-[15px]"
                >
                  {num}
                </text>
              );
            })}

            {/* Hour hand (moves proportionally with minutes!) */}
            <line
              x1={cx}
              y1={cy}
              x2={hourTip.x}
              y2={hourTip.y}
              stroke="#4c1d95"
              strokeWidth={7}
              strokeLinecap="round"
            />
            {!sim.fixedTime && (
              <circle
                cx={hourTip.x}
                cy={hourTip.y}
                r={24}
                fill="transparent"
                className="cursor-grab active:cursor-grabbing"
                aria-label="Seret jarum jam"
                onPointerDown={handleHandDown('hour')}
              />
            )}

            {/* Minute hand */}
            <line
              x1={cx}
              y1={cy}
              x2={minuteTip.x}
              y2={minuteTip.y}
              stroke="#7c3aed"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {!sim.fixedTime && (
              <>
                <circle cx={minuteTip.x} cy={minuteTip.y} r={8} fill="#7c3aed" stroke="#ffffff" strokeWidth={2} />
                <circle
                  cx={minuteTip.x}
                  cy={minuteTip.y}
                  r={24}
                  fill="transparent"
                  className="cursor-grab active:cursor-grabbing"
                  aria-label="Seret jarum menit"
                  onPointerDown={handleHandDown('minute')}
                />
              </>
            )}

            {/* Center cap */}
            <circle cx={cx} cy={cy} r={6} fill="#1e293b" />
          </svg>
        </div>

        {/* Mode-specific controls */}
        <div className="md:col-span-6 space-y-4">
          {!sim.fixedTime && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">Geser jarum menit</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: '−15 mnt', delta: -15 },
                  { label: '−5 mnt', delta: -5 },
                  { label: '−1 mnt', delta: -1 },
                  { label: '+1 mnt', delta: 1 },
                  { label: '+5 mnt', delta: 5 },
                  { label: '+15 mnt', delta: 15 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(stepClockMinutes(sim, btn.delta) as unknown as Record<string, unknown>)}
                    className="min-h-[48px] px-2.5 py-2 rounded-xl border-2 border-violet-200 bg-white text-violet-900 text-xs font-bold hover:bg-violet-50 cursor-pointer disabled:opacity-50"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              {sim.mode === 'full_rotation' && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(stepClockMinutes(sim, 60) as unknown as Record<string, unknown>)}
                  className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-violet-700 cursor-pointer disabled:opacity-50"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Putar jarum menit +1 putaran penuh (60 mnt)</span>
                </button>
              )}
            </div>
          )}

          {sim.mode === 'read_24h' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <label htmlFor="clock-read-24h-input" className="block text-xs font-semibold text-slate-700">
                Tulis jam dalam format 24 jam (pakai titik)
              </label>
              <input
                id="clock-read-24h-input"
                type="text"
                inputMode="decimal"
                placeholder="Contoh: 14.30"
                disabled={disabled}
                value={timeInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setTimeInput(val);
                  onChange({
                    ...sim,
                    timeAnswer24: val,
                  } as unknown as Record<string, unknown>);
                }}
                className="w-full max-w-[220px] min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <p className="text-[11px] text-slate-500">
                Untuk waktu siang/sore (setelah pukul 12.00), tambahkan 12 pada angka jamnya.
              </p>
            </div>
          )}

          {sim.mode === 'full_rotation' && (
            <ChoiceCardGrid
              label="Sesudah jarum menit berputar satu kali penuh, jarum jam bergerak sejauh apa?"
              options={rotationChoices}
              selectedKey={sim.selectedChoiceKey}
              disabled={disabled}
              reduceMotion={reduceMotion}
              columnsClass="grid-cols-1"
              onSelect={(key) =>
                onChange({
                  ...sim,
                  selectedChoiceKey: key,
                } as unknown as Record<string, unknown>)
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
