import { Scissors, Merge } from 'lucide-react';
import type { LabChoiceOption, LabSubjectKey } from '../../types/virtualLab';
import {
  ALLOWED_FRACTION_PARTS,
  combineFractionBar,
  cutFractionBar,
  getNextCombinedFraction,
  normalizeFractionState,
  toggleFractionSegment,
} from '../../utils/virtualLab';

export interface VirtualLabSimProps {
  state: Record<string, unknown>;
  onChange: (nextState: Record<string, unknown>) => void;
  choices?: LabChoiceOption[];
  disabled?: boolean;
  reduceMotion?: boolean;
  subject: LabSubjectKey;
}

export function FractionLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const frac = normalizeFractionState(state);
  const nextCombined = getNextCombinedFraction(frac);
  const shadedSet = new Set(frac.shadedIndices);
  const motionClass = reduceMotion ? '' : 'transition-all duration-200 ease-out';

  const handleCut = (parts: number) => {
    if (disabled) return;
    const next = cutFractionBar(frac, parts);
    onChange(next as unknown as Record<string, unknown>);
  };

  const handleToggle = (idx: number) => {
    if (disabled) return;
    const next = toggleFractionSegment(frac, idx);
    onChange(next as unknown as Record<string, unknown>);
  };

  const handleCombine = () => {
    if (disabled || !nextCombined) return;
    const next = combineFractionBar(frac);
    onChange(next as unknown as Record<string, unknown>);
  };

  return (
    <div className="space-y-6">
      {/* Live fraction readout */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="flex flex-col items-center justify-center rounded-2xl bg-violet-50 border border-violet-200 px-5 py-2.5 min-w-[78px]"
            aria-live="polite"
            aria-label={`Pecahan terarsir saat ini ${frac.shadedCount} per ${frac.parts}`}
          >
            <span className="font-display text-2xl font-bold text-violet-700 leading-none tabular-nums">
              {frac.shadedCount}
            </span>
            <span className="w-full h-[2.5px] bg-violet-600 rounded-full my-1" aria-hidden="true" />
            <span className="font-display text-2xl font-bold text-violet-900 leading-none tabular-nums">
              {frac.parts}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Terarsir <span className="tabular-nums">{frac.shadedCount}</span> dari{' '}
              <span className="tabular-nums">{frac.parts}</span> bagian
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Ketuk kotak untuk mengarsir atau menghapus arsiran.
              {frac.combinedMode ? ' Potongan baru saja digabungkan.' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Tactile whole-bar manipulator */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 px-1">
          <span>0</span>
          <span>1 batang utuh</span>
        </div>

        <div
          className="relative rounded-2xl border-2 border-violet-200 bg-white p-2 shadow-sm"
          role="group"
          aria-label="Batang pecahan interaktif"
        >
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${frac.parts}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: frac.parts }, (_, idx) => {
              const isShaded = shadedSet.has(idx);
              return (
                <button
                  key={`${frac.parts}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggle(idx)}
                  aria-pressed={isShaded}
                  aria-label={`Bagian ${idx + 1} dari ${frac.parts}, ${isShaded ? 'terarsir' : 'belum terarsir'}`}
                  className={`relative min-h-[76px] sm:min-h-[96px] rounded-xl border-2 flex flex-col items-center justify-center gap-1 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-1 ${motionClass} ${
                    disabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer active:scale-[0.97]'
                  } ${
                    isShaded
                      ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                      : 'bg-violet-50/50 border-dashed border-violet-300 text-violet-500 hover:bg-violet-50 hover:border-violet-400'
                  }`}
                >
                  <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
                    1/{frac.parts}
                  </span>
                  <span className="text-[10px] font-medium opacity-90">
                    {isShaded ? 'Isi' : 'Kosong'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle visual ruler ticks for whole bar */}
        <div className="flex justify-between px-1" aria-hidden="true">
          {Array.from({ length: frac.parts + 1 }, (_, idx) => (
            <span
              key={`tick-${idx}`}
              className={`h-2 w-px ${idx === 0 || idx === frac.parts ? 'bg-violet-500 h-3' : 'bg-slate-300'}`}
            />
          ))}
        </div>
      </div>

      {/* Cut & Combine controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1">
        <div className="sm:col-span-7 space-y-2">
          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-violet-600" />
            <span>Potong batang menjadi bagian sama besar</span>
          </p>
          <div
            className="grid grid-cols-4 gap-2"
            role="group"
            aria-label="Pilih jumlah potongan pecahan"
          >
            {ALLOWED_FRACTION_PARTS.map((p) => {
              const active = frac.parts === p;
              return (
                <button
                  key={p}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleCut(p)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border whitespace-nowrap ${motionClass} ${
                    active
                      ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-violet-300 hover:bg-violet-50'
                  } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                >
                  {p} bagian
                </button>
              );
            })}
          </div>
        </div>

        <div className="sm:col-span-5 space-y-2">
          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Merge className="w-3.5 h-3.5 text-violet-600" />
            <span>Gabungkan potongan</span>
          </p>
          <button
            type="button"
            disabled={disabled || !nextCombined}
            onClick={handleCombine}
            className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border flex items-center justify-center gap-2 whitespace-nowrap ${motionClass} ${
              nextCombined && !disabled
                ? 'bg-violet-50 text-violet-800 border-violet-300 hover:bg-violet-100 cursor-pointer'
                : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            <Merge className="w-4 h-4 shrink-0" />
            <span>
              {nextCombined
                ? `Gabung jadi ${nextCombined.parts} bagian`
                : 'Belum bisa digabung'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
