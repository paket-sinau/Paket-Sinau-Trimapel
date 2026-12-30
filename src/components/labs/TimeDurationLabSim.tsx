import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import {
  TIME_STAIRS_STEPS,
  formatIdClock,
  formatIdNumber,
  normalizeTimeDurationState,
  parseIdNumber,
} from '../../utils/virtualLabWave1';

export function TimeDurationLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeTimeDurationState(state);
  const [ansInput, setAnsInput] = useState(
    sim.answerValue !== null ? formatIdNumber(sim.answerValue, 2) : ''
  );

  useEffect(() => {
    setAnsInput(sim.answerValue !== null ? formatIdNumber(sim.answerValue, 2) : '');
  }, [sim.mode, sim.answerUnit, sim.answerValue]);

  const durationMinutes = Math.max(0, sim.endMinutes - sim.startMinutes);
  const barStartPct = Math.max(0, Math.min(100, ((sim.startMinutes - 480) / 120) * 100)); // 08.00 - 10.00 window
  const barWidthPct = Math.max(4, Math.min(100 - barStartPct, (durationMinutes / 120) * 100));

  return (
    <div className="space-y-5">
      {/* Conversion reference stairs (non-x10!) */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 space-y-2.5">
        <p className="text-xs font-bold text-violet-900 flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-violet-600" />
          <span>Tangga konversi waktu (bukan ×10)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {TIME_STAIRS_STEPS.map((step) => (
            <span
              key={`${step.from}-${step.to}`}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-violet-200 text-xs font-semibold text-slate-700"
            >
              {step.label}
            </span>
          ))}
        </div>
      </div>

      {/* Mode 2: Indonesian clock timeline 08.00 - 10.00 */}
      {sim.mode === 'duration' ? (
        <div className="rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 tabular-nums">
            <span>Mulai: {formatIdClock(sim.startMinutes)}</span>
            <span className="text-violet-700">Lama: {durationMinutes} menit</span>
            <span>Selesai: {formatIdClock(sim.endMinutes)}</span>
          </div>

          {/* Colored span bar */}
          <div className="relative h-8 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className="absolute top-0 bottom-0 bg-violet-600/85 rounded-lg flex items-center justify-center text-[11px] font-bold text-white tabular-nums"
              style={{ left: `${barStartPct}%`, width: `${barWidthPct}%` }}
            >
              {durationMinutes > 0 ? `${durationMinutes} mnt` : ''}
            </div>
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
            <span>08.00</span>
            <span>08.30</span>
            <span>09.00</span>
            <span>09.30</span>
            <span>10.00</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="time-start" className="block text-xs font-semibold text-slate-700 mb-1">
                Jam mulai ({formatIdClock(sim.startMinutes)})
              </label>
              <input
                id="time-start"
                type="range"
                min={480}
                max={585}
                step={5}
                disabled={disabled}
                value={sim.startMinutes}
                onChange={(e) => {
                  const nextStart = Number(e.target.value);
                  onChange({
                    ...sim,
                    startMinutes: nextStart,
                    endMinutes: Math.max(nextStart, sim.endMinutes),
                  } as unknown as Record<string, unknown>);
                }}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="time-end" className="block text-xs font-semibold text-slate-700 mb-1">
                Jam selesai ({formatIdClock(sim.endMinutes)})
              </label>
              <input
                id="time-end"
                type="range"
                min={sim.startMinutes}
                max={600}
                step={5}
                disabled={disabled}
                value={sim.endMinutes}
                onChange={(e) =>
                  onChange({
                    ...sim,
                    endMinutes: Number(e.target.value),
                  } as unknown as Record<string, unknown>)
                }
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Mode 1 (2 jam 15 menit -> menit) & Mode 3 (3 pekan -> hari) */
        <div className="rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-4">
          <p className="text-sm font-bold text-slate-900">
            {sim.mode === 'convert_week'
              ? 'Geser jumlah pekan untuk melihat total hari'
              : 'Geser waktu untuk membantu menghitung total menit'}
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums">
              <label htmlFor="time-val-slider">
                {sim.mode === 'convert_week' ? 'Jumlah pekan' : 'Tambahan menit'}
              </label>
              <span className="text-violet-700">
                {sim.mode === 'convert_week'
                  ? `${sim.currentValue} pekan = ${sim.currentValue * 7} hari`
                  : `${sim.currentValue} menit`}
              </span>
            </div>
            <input
              id="time-val-slider"
              type="range"
              min={0}
              max={sim.mode === 'convert_week' ? 8 : 180}
              step={sim.mode === 'convert_week' ? 1 : 15}
              disabled={disabled}
              value={sim.currentValue}
              onChange={(e) =>
                onChange({
                  ...sim,
                  currentValue: Number(e.target.value),
                } as unknown as Record<string, unknown>)
              }
              className="w-full accent-violet-600 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Answer box */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
        <label htmlFor="time-ans" className="block text-xs font-semibold text-slate-700">
          Masukkan jawaban akhir ({sim.answerUnit})
        </label>
        <div className="flex items-center gap-2.5 max-w-[240px]">
          <input
            id="time-ans"
            type="text"
            inputMode="numeric"
            placeholder="Contoh: 135"
            disabled={disabled}
            value={ansInput}
            onChange={(e) => {
              const val = e.target.value;
              setAnsInput(val);
              const parsed = parseIdNumber(val);
              onChange({ ...sim, answerValue: parsed } as unknown as Record<string, unknown>);
            }}
            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-base font-bold tabular-nums"
          />
          <span className="text-sm font-bold text-violet-800 shrink-0">{sim.answerUnit}</span>
        </div>
      </div>
    </div>
  );
}
