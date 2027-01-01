import { Play, RotateCcw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  computeMeetingPositions,
  normalizeJkwRaceState,
} from '../../utils/virtualLabWave4';
import {
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';

export function JkwRaceLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeJkwRaceState(state);
  const meet = computeMeetingPositions(sim);
  const motionClass = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  const trackDistance = sim.simulationRun ? sim.speedKmh * sim.targetHours : 0;
  const finishRatio = Math.max(0, Math.min(1, trackDistance / Math.max(1, sim.distanceKm)));

  return (
    <div className="space-y-4">
      {sim.mode === 'find_speed' && (
        <>
          <MeasurementReadoutCard
            title={`Lintasan ${sim.distanceKm} km dalam ${sim.targetHours} jam`}
            valueText={`${sim.speedKmh}`}
            unit="km/jam"
            subtitle={
              sim.simulationRun
                ? `Jarak tempuh dalam ${sim.targetHours} jam: ${trackDistance} km dari target ${sim.distanceKm} km.`
                : 'Atur kecepatan mobil, lalu tekan Jalankan Simulasi untuk melihat apakah sampai tepat di garis finis.'
            }
            statusBadge={
              sim.simulationRun
                ? trackDistance === sim.distanceKm
                  ? { label: 'Tepat di finis!', tone: 'good' }
                  : { label: trackDistance < sim.distanceKm ? 'Belum sampai' : 'Melewati finis', tone: 'warn' }
                : undefined
            }
            actions={
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      simulationRun: true,
                    } as unknown as Record<string, unknown>)
                  }
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Jalankan Simulasi</span>
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      simulationRun: false,
                      speedKmh: 40,
                      answerValue: null,
                    } as unknown as Record<string, unknown>)
                  }
                  className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ulang</span>
                </button>
              </div>
            }
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <svg
              viewBox="0 0 480 96"
              className="w-full h-auto select-none"
              role="img"
              aria-label={`Lintasan sepanjang ${sim.distanceKm} km. Mobil bergerak sejauh ${trackDistance} km pada kecepatan ${sim.speedKmh} km/jam selama ${sim.targetHours} jam.`}
            >
              <rect x={24} y={52} width={432} height={18} rx={9} fill="#e2e8f0" />
              <rect
                x={24}
                y={52}
                width={Math.max(0, Math.min(432, finishRatio * 432))}
                height={18}
                rx={9}
                fill={trackDistance === sim.distanceKm && sim.simulationRun ? '#10b981' : '#7c3aed'}
                className={motionClass}
              />
              {/* Finish flag */}
              <line x1={456} y1={18} x2={456} y2={76} stroke="#0f172a" strokeWidth={2.5} />
              <rect x={424} y={18} width={32} height={18} rx={3} fill="#059669" />
              <text x={440} y={31} textAnchor="middle" className="fill-white text-[9px] font-bold">
                FINIS
              </text>
              {/* Car */}
              <g
                transform={`translate(${24 + finishRatio * 412}, 28)`}
                className={motionClass}
              >
                <rect x={-16} y={0} width={36} height={18} rx={6} fill="#7c3aed" stroke="#4c1d95" strokeWidth={2} />
                <rect x={-8} y={-8} width={20} height={10} rx={4} fill="#a78bfa" />
                <circle cx={-8} cy={19} r={5} fill="#1e293b" />
                <circle cx={12} cy={19} r={5} fill="#1e293b" />
              </g>
              <text x={24} y={88} className="fill-slate-600 text-[10px] font-semibold">
                0 km
              </text>
              <text x={456} y={88} textAnchor="end" className="fill-slate-600 text-[10px] font-semibold">
                {sim.distanceKm} km
              </text>
            </svg>
          </div>

          <DragSliderBar
            id="jkw-speed-slider"
            label="Atur kecepatan mobil (km/jam)"
            value={sim.speedKmh}
            min={0}
            max={120}
            step={5}
            valueLabel={`${sim.speedKmh} km/jam`}
            disabled={disabled}
            onChange={(speedKmh) =>
              onChange({
                ...sim,
                speedKmh,
                simulationRun: false,
              } as unknown as Record<string, unknown>)
            }
          />

          <IdNumberUnitInput
            id="jkw-speed-answer"
            label={`Kecepatan agar menempuh ${sim.distanceKm} km dalam ${sim.targetHours} jam`}
            value={sim.answerValue}
            unit="km/jam"
            maxDecimals={0}
            placeholder="Tulis kecepatan"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'convert_speed' && (
        <>
          <MeasurementReadoutCard
            title="Konversi Satuan Kecepatan"
            valueText={`${sim.speedKmh}`}
            unit="km/jam"
            subtitle="Gunakan jembatan meter dan detik untuk mengubah ke m/detik."
            actions={
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange({
                    ...sim,
                    simulationRun: true,
                  } as unknown as Record<string, unknown>)
                }
                className="min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{sim.simulationRun ? 'Jembatan Aktif' : 'Tampilkan Jembatan'}</span>
              </button>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
              <p className="text-xs font-bold text-violet-700">Jembatan Jarak</p>
              <p className="font-display text-lg font-bold text-slate-900 mt-1 tabular-nums">
                {sim.simulationRun ? `${sim.speedKmh} km = ${formatIdNumber(sim.speedKmh * 1000, 0)} meter` : `${sim.speedKmh} km = ... meter`}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-bold text-amber-800">Jembatan Waktu</p>
              <p className="font-display text-lg font-bold text-slate-900 mt-1 tabular-nums">
                {sim.simulationRun ? '1 jam = 3.600 detik' : '1 jam = ... detik'}
              </p>
            </div>
          </div>

          <IdNumberUnitInput
            id="jkw-convert-answer"
            label={`Berapa ${sim.speedKmh} km/jam dalam satuan m/detik?`}
            value={sim.answerValue}
            unit="m/detik"
            maxDecimals={1}
            placeholder="Tulis angka"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'meet_opposite' && (
        <>
          <MeasurementReadoutCard
            title={`Berpapasan (Jarak awal ${sim.distanceKm} km)`}
            valueText={formatIdNumber(sim.elapsedHours, 1)}
            unit="jam"
            subtitle={`Mobil A (${sim.speedAKmh} km/jam) vs Mobil B (${sim.speedBKmh} km/jam) · Sisa jarak: ${meet.gap} km.`}
            statusBadge={meet.met ? { label: 'Berpapasan!', tone: 'good' } : undefined}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <svg
              viewBox="0 0 480 96"
              className="w-full h-auto select-none"
              role="img"
              aria-label={`Mobil A di ${meet.posA} km dari kiri dan Mobil B di ${meet.posB} km dari kiri. Sisa jarak ${meet.gap} km.`}
            >
              <line x1={24} y1={56} x2={456} y2={56} stroke="#cbd5e1" strokeWidth={10} strokeLinecap="round" />
              {/* Car A */}
              <g
                transform={`translate(${24 + (meet.posA / sim.distanceKm) * 432}, 36)`}
                className={motionClass}
              >
                <rect x={-16} y={0} width={32} height={18} rx={5} fill="#7c3aed" stroke="#4c1d95" strokeWidth={2} />
                <text x={0} y={13} textAnchor="middle" className="fill-white text-[10px] font-bold">
                  A
                </text>
              </g>
              {/* Car B */}
              <g
                transform={`translate(${24 + (meet.posB / sim.distanceKm) * 432}, 36)`}
                className={motionClass}
              >
                <rect x={-16} y={0} width={32} height={18} rx={5} fill="#f59e0b" stroke="#b45309" strokeWidth={2} />
                <text x={0} y={13} textAnchor="middle" className="fill-white text-[10px] font-bold">
                  B
                </text>
              </g>
              <text x={24} y={84} className="fill-violet-700 text-[10px] font-bold tabular-nums">
                A: {meet.posA} km
              </text>
              <text x={456} y={84} textAnchor="end" className="fill-amber-700 text-[10px] font-bold tabular-nums">
                B: {sim.distanceKm - meet.posB} km
              </text>
            </svg>
          </div>

          <DragSliderBar
            id="jkw-meet-hours"
            label="Geser waktu perjalanan (jam)"
            value={sim.elapsedHours}
            min={0}
            max={4}
            step={0.5}
            valueLabel={`${formatIdNumber(sim.elapsedHours, 1)} jam`}
            disabled={disabled}
            onChange={(elapsedHours) =>
              onChange({
                ...sim,
                elapsedHours,
                simulationRun: elapsedHours > 0,
              } as unknown as Record<string, unknown>)
            }
          />

          <IdNumberUnitInput
            id="jkw-meet-answer"
            label="Berapa jam setelah berangkat kedua mobil berpapasan?"
            value={sim.answerValue}
            unit="jam"
            maxDecimals={1}
            placeholder="Contoh: 2"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}
    </div>
  );
}
