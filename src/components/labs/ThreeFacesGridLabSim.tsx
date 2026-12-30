import { useEffect, useState } from 'react';
import type { VirtualLabSimProps } from './FractionLabSim';
import {
  formatIdNumber,
  normalizeThreeFacesState,
  parseIdNumber,
  setThreeFacesShadedCount,
  toggleThreeFacesCell,
} from '../../utils/virtualLabWave1';

export function ThreeFacesGridLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeThreeFacesState(state);
  const shadedSet = new Set(sim.shadedIndices);
  const motionClass = reduceMotion ? '' : 'transition-colors duration-150';

  const [decInput, setDecInput] = useState(
    sim.decimalAnswer !== null ? formatIdNumber(sim.decimalAnswer, 2) : ''
  );
  const [pctInput, setPctInput] = useState(
    sim.percentAnswer !== null ? formatIdNumber(sim.percentAnswer, 2) : ''
  );
  const [priceInput, setPriceInput] = useState(
    sim.priceAnswer !== null ? String(sim.priceAnswer) : ''
  );

  useEffect(() => {
    setDecInput(sim.decimalAnswer !== null ? formatIdNumber(sim.decimalAnswer, 2) : '');
    setPctInput(sim.percentAnswer !== null ? formatIdNumber(sim.percentAnswer, 2) : '');
    setPriceInput(sim.priceAnswer !== null ? String(sim.priceAnswer) : '');
  }, [sim.mode, sim.decimalAnswer, sim.percentAnswer, sim.priceAnswer]);

  return (
    <div className="space-y-5">
      {/* Live synchronized 3 faces readout */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3 text-center">
          <p className="text-[11px] font-semibold text-violet-700">Pecahan</p>
          <p className="font-display text-lg sm:text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {sim.shadedCells}/100
          </p>
        </div>
        <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3 text-center">
          <p className="text-[11px] font-semibold text-violet-700">Desimal</p>
          <p className="font-display text-lg sm:text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {formatIdNumber(sim.shadedCells / 100, 2)}
          </p>
        </div>
        <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3 text-center">
          <p className="text-[11px] font-semibold text-violet-700">Persen</p>
          <p className="font-display text-lg sm:text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {sim.shadedCells}%
          </p>
        </div>
      </div>

      {/* Interactive 10x10 Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-700">
            Ketuk petak untuk mengarsir ({sim.shadedCells} dari 100 petak)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '+10', delta: 10 },
              { label: '−10', delta: -10 },
              { label: '+1', delta: 1 },
              { label: '−1', delta: -1 },
              { label: 'Kosongkan', delta: -sim.shadedCells },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange(
                    setThreeFacesShadedCount(sim, sim.shadedCells + btn.delta) as unknown as Record<string, unknown>
                  )
                }
                className="min-h-[36px] px-2.5 py-1 rounded-lg border border-violet-200 bg-white text-xs font-semibold text-violet-800 hover:bg-violet-50 cursor-pointer tabular-nums"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="grid grid-cols-10 gap-1 p-2 rounded-2xl border-2 border-violet-200 bg-white max-w-[360px] mx-auto"
          role="group"
          aria-label="Petak 10 kali 10 interaktif"
        >
          {Array.from({ length: 100 }, (_, idx) => {
            const filled = shadedSet.has(idx);
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange(toggleThreeFacesCell(sim, idx) as unknown as Record<string, unknown>)
                }
                aria-pressed={filled}
                aria-label={`Petak ${idx + 1}, ${filled ? 'terarsir' : 'kosong'}`}
                className={`aspect-square rounded-[4px] border cursor-pointer ${motionClass} ${
                  filled
                    ? 'bg-violet-600 border-violet-700'
                    : 'bg-violet-50/40 border-violet-200 hover:bg-violet-100'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Mode-specific answer fields (parsed as genuine JSON numbers!) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        {sim.mode === 'discount' && (
          <p className="text-xs font-semibold text-slate-700">
            Harga awal: <span className="text-slate-900">Rp{formatIdNumber(sim.originalPrice ?? 20000)}</span> ·
            Potongan: <span className="text-violet-700">{sim.discountPercent ?? 25}%</span>
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sim.mode === 'basic' && (
            <>
              <div>
                <label htmlFor="tf-decimal" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tulis bentuk desimal (pakai koma)
                </label>
                <input
                  id="tf-decimal"
                  type="text"
                  inputMode="decimal"
                  placeholder="Contoh: 0,35"
                  disabled={disabled}
                  value={decInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDecInput(val);
                    const parsed = parseIdNumber(val);
                    onChange({ ...sim, decimalAnswer: parsed } as unknown as Record<string, unknown>);
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tf-percent" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tulis nilai persen (%)
                </label>
                <div className="relative">
                  <input
                    id="tf-percent"
                    type="text"
                    inputMode="numeric"
                    placeholder="Contoh: 35"
                    disabled={disabled}
                    value={pctInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPctInput(val);
                      const parsed = parseIdNumber(val);
                      onChange({ ...sim, percentAnswer: parsed } as unknown as Record<string, unknown>);
                    }}
                    className="w-full min-h-[44px] pl-3.5 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold tabular-nums"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">%</span>
                </div>
              </div>
            </>
          )}

          {sim.mode === 'fraction_to_percent' && (
            <div className="sm:col-span-2">
              <label htmlFor="tf-percent-only" className="block text-xs font-semibold text-slate-700 mb-1">
                Persennya berapa?
              </label>
              <div className="relative max-w-[220px]">
                <input
                  id="tf-percent-only"
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 75"
                  disabled={disabled}
                  value={pctInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPctInput(val);
                    const parsed = parseIdNumber(val);
                    onChange({ ...sim, percentAnswer: parsed } as unknown as Record<string, unknown>);
                  }}
                  className="w-full min-h-[44px] pl-3.5 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold tabular-nums"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">%</span>
              </div>
            </div>
          )}

          {sim.mode === 'discount' && (
            <div className="sm:col-span-2">
              <label htmlFor="tf-price" className="block text-xs font-semibold text-slate-700 mb-1">
                Berapa yang harus dibayar setelah diskon?
              </label>
              <div className="relative max-w-[240px]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">Rp</span>
                <input
                  id="tf-price"
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 15.000"
                  disabled={disabled}
                  value={priceInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPriceInput(val);
                    const parsed = parseIdNumber(val);
                    onChange({ ...sim, priceAnswer: parsed } as unknown as Record<string, unknown>);
                  }}
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold tabular-nums"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
