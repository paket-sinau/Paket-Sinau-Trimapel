import { useEffect, useState } from 'react';
import type { VirtualLabSimProps } from './FractionLabSim';
import {
  formatIdNumber,
  normalizeRoundingEstimateState,
  parseIdNumber,
  roundToNearestPlace,
} from '../../utils/virtualLabWave1';

export function RoundingEstimateLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeRoundingEstimateState(state);
  const [ansInput, setAnsInput] = useState(
    sim.answerValue !== null ? formatIdNumber(sim.answerValue, 2) : ''
  );

  useEffect(() => {
    setAnsInput(sim.answerValue !== null ? formatIdNumber(sim.answerValue, 2) : '');
  }, [sim.mode, sim.rawValue, sim.answerValue]);

  const lower = Math.floor(sim.rawValue / sim.place) * sim.place;
  const upper = lower + sim.place;
  const mid = lower + sim.place / 2;
  const sliderPct = Math.max(0, Math.min(100, ((sim.selectedPosition - lower) / Math.max(1, upper - lower)) * 100));
  const nearest = roundToNearestPlace(sim.selectedPosition, sim.place);

  // Deterministic scale needle angle for Task 2 (range 0..5 kg -> -90..+90 deg)
  const scaleKg = sim.scaleWeightKg ?? sim.rawValue;
  const needleAngle = -90 + (Math.max(0, Math.min(5, scaleKg)) / 5) * 180;

  return (
    <div className="space-y-5">
      {sim.mode === 'scale_estimate' && (
        <div className="rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-3 text-center">
          <p className="text-xs font-semibold text-violet-700">
            Baca jarum timbangan semangka lalu taksir ke kg terdekat
          </p>
          <svg
            viewBox="0 0 260 155"
            className="w-full max-w-[260px] mx-auto block"
            role="img"
            aria-label={`Timbangan analog menunjukkan jarum pada sekitar ${formatIdNumber(scaleKg, 1)} kilogram`}
          >
            {/* Semangka icon resting on pan */}
            <ellipse cx="130" cy="24" rx="28" ry="18" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
            <path d="M116 10 Q120 24 116 38 M130 6 L130 42 M144 10 Q140 24 144 38" fill="none" stroke="#14532d" strokeWidth="1.5" opacity="0.5" />
            <rect x="86" y="42" width="88" height="6" rx="3" fill="#64748b" />
            <rect x="124" y="48" width="12" height="10" fill="#94a3b8" />

            {/* Dial semicircle */}
            <path d="M40 135 A90 90 0 0 1 220 135 Z" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5].map((mark) => {
              const ang = ((-90 + (mark / 5) * 180) * Math.PI) / 180;
              const x1 = 130 + Math.sin(ang) * 74;
              const y1 = 135 - Math.cos(ang) * 74;
              const x2 = 130 + Math.sin(ang) * 86;
              const y2 = 135 - Math.cos(ang) * 86;
              const tx = 130 + Math.sin(ang) * 60;
              const ty = 135 - Math.cos(ang) * 60 + 4;
              return (
                <g key={mark}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4c1d95" strokeWidth="2" />
                  <text x={tx} y={ty} textAnchor="middle" fontSize="12" fontWeight="700" fill="#4c1d95">
                    {mark}
                  </text>
                </g>
              );
            })}
            {/* Needle */}
            <g transform={`rotate(${needleAngle} 130 135)`}>
              <line x1="130" y1="135" x2="130" y2="62" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="130" cy="135" r="7" fill="#4c1d95" />
          </svg>
        </div>
      )}

      {sim.mode === 'grocery_estimate' && sim.items && sim.items.length > 0 && (
        <div className="rounded-2xl border border-violet-200 bg-white p-4 space-y-3">
          <p className="text-xs font-bold text-violet-900">
            Struk belanja — bulatkan tiap harga ke ratusan terdekat lalu jumlahkan
          </p>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {sim.items.map((item, idx) => (
              <div key={idx} className="px-3.5 py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{item.name}</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  Rp{formatIdNumber(item.price)}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Aturan: angka 50 ke atas dibulatkan ke ratusan atas, di bawah 50 dibulatkan ke bawah.
          </p>
        </div>
      )}

      {/* Interactive Rounding Number Line */}
      {sim.mode === 'round_number' && (
        <div className="rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums">
            <span>Posisi: {formatIdNumber(sim.selectedPosition, 1)}</span>
            <span className="text-violet-700">Melompat ke: {formatIdNumber(nearest, 1)}</span>
          </div>

          <div className="relative pt-8 pb-3">
            <div className="h-2.5 rounded-full bg-violet-100 relative">
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-amber-500 -translate-x-1/2" />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-violet-600 border-2 border-white shadow"
                style={{ left: `${sliderPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-bold text-slate-600 mt-2 tabular-nums">
              <span>{formatIdNumber(lower)}</span>
              <span className="text-amber-700">{formatIdNumber(mid)} (titik tengah)</span>
              <span>{formatIdNumber(upper)}</span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Geser posisi nilai pada garis bilangan pembulatan"
            min={lower}
            max={upper}
            step={1}
            disabled={disabled}
            value={sim.selectedPosition}
            onChange={(e) =>
              onChange({
                ...sim,
                selectedPosition: Number(e.target.value),
              } as unknown as Record<string, unknown>)
            }
            className="w-full accent-violet-600 cursor-pointer"
          />
        </div>
      )}

      {/* Answer input */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
        <label htmlFor="round-ans" className="block text-xs font-semibold text-slate-700">
          {sim.mode === 'grocery_estimate'
            ? 'Masukkan taksiran total belanja (Rp)'
            : sim.mode === 'scale_estimate'
              ? 'Masukkan taksiran berat semangka (kg)'
              : 'Masukkan hasil pembulatan'}
        </label>
        <div className="flex items-center gap-2.5 max-w-[260px]">
          {sim.mode === 'grocery_estimate' && (
            <span className="text-sm font-bold text-slate-500">Rp</span>
          )}
          <input
            id="round-ans"
            type="text"
            inputMode="decimal"
            placeholder={sim.mode === 'grocery_estimate' ? 'Contoh: 7.500' : 'Contoh: 50'}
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
          {sim.mode === 'scale_estimate' && (
            <span className="text-sm font-bold text-violet-800">kg</span>
          )}
        </div>
      </div>
    </div>
  );
}
