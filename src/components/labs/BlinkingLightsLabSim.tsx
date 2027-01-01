import { Clock, RotateCcw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import {
  formatBusDepartureTime,
  getCommonLights,
  normalizeBlinkingLightsState,
  toggleLightCell,
} from '../../utils/virtualLabWave4';
import {
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';
import { NumberGridBoard } from './familyGHPrimitives';

export function BlinkingLightsLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeBlinkingLightsState(state);
  const common = getCommonLights(sim);
  const busTime = formatBusDepartureTime(sim.elapsedMinutes);
  const busAOn = sim.elapsedMinutes > 0 && sim.elapsedMinutes % sim.numA === 0;
  const busBOn = sim.elapsedMinutes > 0 && sim.elapsedMinutes % sim.numB === 0;
  const bothBusesOn = busAOn && busBOn;

  return (
    <div className="space-y-4">
      {(sim.mode === 'lcm_multiples' || sim.mode === 'gcd_factors') && (
        <>
          <MeasurementReadoutCard
            title={
              sim.mode === 'lcm_multiples'
                ? `Kelipatan ${sim.numA} & Kelipatan ${sim.numB}`
                : `Faktor ${sim.numA} & Faktor ${sim.numB}`
            }
            valueText={common.length > 0 ? common.join(', ') : 'Belum ada'}
            subtitle={
              common.length > 0
                ? `${common.length} angka menyala bersama (gradasi ungu-kuning).`
                : 'Pilih lampu A atau B lalu ketuk angka-angkanya pada papan.'
            }
            actions={
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange({
                    ...sim,
                    selectedA: [],
                    selectedB: [],
                    answerValue: null,
                  } as unknown as Record<string, unknown>)
                }
                className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kosongkan</span>
              </button>
            }
          />

          <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Pilih warna lampu yang akan dinyalakan">
            <button
              type="button"
              role="tab"
              aria-selected={sim.activeLamp === 'A'}
              disabled={disabled}
              onClick={() =>
                onChange({ ...sim, activeLamp: 'A' } as unknown as Record<string, unknown>)
              }
              className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                sim.activeLamp === 'A'
                  ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                  : 'bg-white border-violet-200 text-violet-800 hover:bg-violet-50'
              }`}
            >
              Lampu A ({sim.mode === 'lcm_multiples' ? `Kelipatan ${sim.numA}` : `Faktor ${sim.numA}`}) ·{' '}
              {sim.selectedA.length}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sim.activeLamp === 'B'}
              disabled={disabled}
              onClick={() =>
                onChange({ ...sim, activeLamp: 'B' } as unknown as Record<string, unknown>)
              }
              className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                sim.activeLamp === 'B'
                  ? 'bg-amber-500 border-amber-600 text-white shadow-sm'
                  : 'bg-white border-amber-200 text-amber-800 hover:bg-amber-50'
              }`}
            >
              Lampu B ({sim.mode === 'lcm_multiples' ? `Kelipatan ${sim.numB}` : `Faktor ${sim.numB}`}) ·{' '}
              {sim.selectedB.length}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <NumberGridBoard
              max={sim.gridMax}
              selectedA={sim.selectedA}
              selectedB={sim.selectedB}
              activeLamp={sim.activeLamp}
              labelA={sim.mode === 'lcm_multiples' ? `Kelipatan ${sim.numA}` : `Faktor ${sim.numA}`}
              labelB={sim.mode === 'lcm_multiples' ? `Kelipatan ${sim.numB}` : `Faktor ${sim.numB}`}
              disabled={disabled}
              onToggle={(val) =>
                onChange(toggleLightCell(sim, sim.activeLamp, val) as unknown as Record<string, unknown>)
              }
            />
          </div>

          <IdNumberUnitInput
            id="bl-answer-num"
            label={
              sim.mode === 'lcm_multiples'
                ? `KPK (kelipatan persekutuan terkecil) dari ${sim.numA} dan ${sim.numB}`
                : `FPB (faktor persekutuan terbesar) dari ${sim.numA} dan ${sim.numB}`
            }
            value={sim.answerValue}
            unit="bilangan"
            maxDecimals={0}
            placeholder="Tulis bilangan"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'bus_schedule' && (
        <>
          <MeasurementReadoutCard
            title="Jadwal Keberangkatan Bersama (Mulai 06.00)"
            valueText={busTime}
            unit="WIB"
            subtitle={`Bus A tiap ${sim.numA} menit · Bus B tiap ${sim.numB} menit (selisih +${sim.elapsedMinutes} menit).`}
            statusBadge={
              bothBusesOn
                ? { label: 'Berangkat bersamaan!', tone: 'good' }
                : busAOn || busBOn
                  ? { label: busAOn ? 'Hanya Bus A' : 'Hanya Bus B', tone: 'warn' }
                  : undefined
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`rounded-2xl border-2 p-4 flex items-center justify-between ${
                busAOn ? 'bg-violet-600 border-violet-700 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div>
                <p className="text-xs font-bold opacity-90">Bus A (tiap {sim.numA} menit)</p>
                <p className="font-display text-lg font-bold mt-0.5">
                  {sim.elapsedMinutes === 0 ? 'Berangkat awal 06.00' : busAOn ? `Berangkat ${busTime}!` : 'Dalam perjalanan'}
                </p>
              </div>
              <Clock className="w-7 h-7 opacity-80" aria-hidden="true" />
            </div>

            <div
              className={`rounded-2xl border-2 p-4 flex items-center justify-between ${
                busBOn ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div>
                <p className="text-xs font-bold opacity-90">Bus B (tiap {sim.numB} menit)</p>
                <p className="font-display text-lg font-bold mt-0.5">
                  {sim.elapsedMinutes === 0 ? 'Berangkat awal 06.00' : busBOn ? `Berangkat ${busTime}!` : 'Dalam perjalanan'}
                </p>
              </div>
              <Clock className="w-7 h-7 opacity-80" aria-hidden="true" />
            </div>
          </div>

          <DragSliderBar
            id="bl-bus-minutes"
            label="Geser waktu setelah pukul 06.00"
            value={sim.elapsedMinutes}
            min={0}
            max={120}
            step={5}
            valueLabel={`+${sim.elapsedMinutes} menit (${busTime})`}
            disabled={disabled}
            onChange={(elapsedMinutes) =>
              onChange({ ...sim, elapsedMinutes } as unknown as Record<string, unknown>)
            }
          />

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <label htmlFor="bl-bus-time-answer" className="block text-xs font-semibold text-slate-700">
              Pukul berapa kedua bus berangkat bersamaan lagi? (format Indonesia dengan titik, misal 07.00)
            </label>
            <input
              id="bl-bus-time-answer"
              type="text"
              inputMode="decimal"
              placeholder="Contoh: 07.00"
              disabled={disabled}
              value={sim.timeAnswer}
              onChange={(e) =>
                onChange({
                  ...sim,
                  timeAnswer: e.target.value.replace(':', '.'),
                } as unknown as Record<string, unknown>)
              }
              className="w-full max-w-[220px] min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-base font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </>
      )}
    </div>
  );
}
