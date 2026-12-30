import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowLeftRight } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { ConversionDomainKey } from '../../types/virtualLab';
import {
  CONVERSION_LADDER_CONFIGS,
  MASS_SPECIAL_CARDS,
  formatIdNumber,
  normalizeConversionStairsState,
  parseIdNumber,
  stepConversionLadder,
} from '../../utils/virtualLabWave1';

interface ConversionStairsProps extends VirtualLabSimProps {
  domain: ConversionDomainKey;
}

export function ConversionStairsSim({
  domain,
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: ConversionStairsProps) {
  const sim = normalizeConversionStairsState(state, domain);
  const cfg = CONVERSION_LADDER_CONFIGS[sim.domain];
  const currentIdx = cfg.units.indexOf(sim.currentUnit);
  const motionClass = reduceMotion ? '' : 'transition-all duration-200 ease-out';

  const [ansInput, setAnsInput] = useState(
    sim.answerValue !== null ? formatIdNumber(sim.answerValue, 4) : ''
  );

  useEffect(() => {
    setAnsInput(sim.answerValue !== null ? formatIdNumber(sim.answerValue, 4) : '');
  }, [sim.mode, sim.answerUnit, sim.baseValue, sim.answerValue]);

  const handleStep = (dir: 'down' | 'up') => {
    if (disabled) return;
    onChange(stepConversionLadder(sim, dir) as unknown as Record<string, unknown>);
  };

  const canDown = currentIdx >= 0 && currentIdx < cfg.units.length - 1;
  const canUp = currentIdx > 0;

  return (
    <div className="space-y-5">
      {/* Live conversion readout */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-violet-700">{cfg.title}</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5" aria-live="polite">
            {formatIdNumber(sim.currentValue, 6)}{' '}
            <span className="text-violet-700">
              {sim.bridgeActive && sim.bridgeTargetUnit ? sim.bridgeTargetUnit : sim.currentUnit}
            </span>
          </p>
          {sim.secondaryValue !== null && sim.secondaryUnit && (
            <p className="text-xs font-medium text-slate-600 mt-1">
              {sim.secondaryLabel || 'Nilai kedua'}:{' '}
              <span className="font-bold text-slate-800 tabular-nums">
                {formatIdNumber(sim.secondaryValue, 4)} {sim.secondaryUnit}
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled || !canUp}
            onClick={() => handleStep('up')}
            aria-label="Naik satu tangga (bagi 10)"
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-violet-300 bg-white text-violet-800 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-100 cursor-pointer disabled:opacity-40"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Naik (÷10)</span>
          </button>
          <button
            type="button"
            disabled={disabled || !canDown}
            onClick={() => handleStep('down')}
            aria-label="Turun satu tangga (kali 10)"
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer disabled:opacity-40"
          >
            <ArrowDown className="w-4 h-4" />
            <span>Turun (×10)</span>
          </button>
        </div>
      </div>

      {/* Visual stepped staircase */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 overflow-x-auto">
        <div className="flex items-end gap-1.5 min-w-[300px]" role="group" aria-label="Anak tangga satuan">
          {cfg.units.map((unit, idx) => {
            const active = idx === currentIdx;
            const heightPx = 42 + (cfg.units.length - 1 - idx) * 14;
            return (
              <button
                key={unit}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (disabled || currentIdx < 0) return;
                  const diff = idx - currentIdx;
                  let next = sim;
                  const dir = diff > 0 ? 'down' : 'up';
                  for (let i = 0; i < Math.abs(diff); i += 1) {
                    next = stepConversionLadder(next, dir);
                  }
                  onChange(next as unknown as Record<string, unknown>);
                }}
                style={{ height: `${heightPx}px` }}
                className={`flex-1 min-w-[38px] rounded-t-xl border-2 px-1 flex flex-col items-center justify-center cursor-pointer ${motionClass} ${
                  active
                    ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                    : 'bg-violet-50/70 border-violet-200 text-violet-900 hover:bg-violet-100'
                }`}
              >
                <span className="font-display text-xs sm:text-sm font-bold leading-none">{unit}</span>
                {active && <span className="text-[10px] mt-1 opacity-90">aktif</span>}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500 mt-2">
          Setiap turun 1 anak tangga dikali 10 (koma bergeser ke kanan). Setiap naik 1 anak tangga dibagi 10 (koma bergeser ke kiri).
        </p>
      </div>

      {/* Bab 12 Volume bridge: 1 liter = 1 dm³ and 1 ml = 1 cm³ */}
      {sim.domain === 'volume' && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-indigo-950">
            <p className="font-bold">Jembatan satuan isi</p>
            <p className="mt-0.5">1 liter = 1 dm³ · 1 ml = 1 cm³</p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              const target =
                sim.currentUnit === 'l'
                  ? 'dm³'
                  : sim.currentUnit === 'ml'
                    ? 'cm³'
                    : sim.currentUnit;
              onChange({
                ...sim,
                bridgeActive: !sim.bridgeActive,
                bridgeTargetUnit: !sim.bridgeActive ? target : null,
              } as unknown as Record<string, unknown>);
            }}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              sim.bridgeActive
                ? 'bg-indigo-600 text-white border-indigo-700'
                : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-100'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>{sim.bridgeActive ? 'Jembatan aktif' : 'Tukar ke dm³ / cm³'}</span>
          </button>
        </div>
      )}

      {/* Bab 14 Mass special unit cards: ton, kuintal, ons, pon */}
      {sim.domain === 'mass' && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">Kartu satuan berat khusus</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MASS_SPECIAL_CARDS.map((card) => {
              const active = sim.specialCardActive === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      specialCardActive: card.key,
                    } as unknown as Record<string, unknown>)
                  }
                  className={`min-h-[52px] px-3 py-2 rounded-xl border text-left cursor-pointer ${motionClass} ${
                    active
                      ? 'bg-violet-600 text-white border-violet-700'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-violet-50'
                  }`}
                >
                  <span className="block text-xs font-bold">{card.label}</span>
                  <span className={`block text-[10px] mt-0.5 ${active ? 'text-violet-100' : 'text-slate-500'}`}>
                    {card.note}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Final answer input (formatted for Indonesian decimals, parsed to real JSON number!) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
        <label htmlFor={`stairs-ans-${sim.domain}`} className="block text-xs font-semibold text-slate-700">
          Masukkan jawaban akhir ({sim.answerUnit})
        </label>
        <div className="flex items-center gap-2.5 max-w-[260px]">
          <input
            id={`stairs-ans-${sim.domain}`}
            type="text"
            inputMode="decimal"
            placeholder="Contoh: 2.500 atau 3,5"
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
