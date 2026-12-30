import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import {
  divideSimplifiedFraction,
  isFractionSimplest,
  normalizeFractionCompareState,
  parseFractionLabelValue,
  scaleCompareBar,
} from '../../utils/virtualLabWave1';

const COMPARE_PARTS = [4, 6, 8, 12] as const;

export function FractionCompareLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeFractionCompareState(state);
  const motionClass = reduceMotion ? '' : 'transition-all duration-200 ease-out';

  if (sim.mode === 'order') {
    const remaining = sim.orderItems.filter((item) => !sim.placedOrder.includes(item));
    const placeItem = (item: string) => {
      if (disabled || sim.placedOrder.includes(item)) return;
      onChange({ ...sim, placedOrder: [...sim.placedOrder, item] } as unknown as Record<string, unknown>);
    };
    const removeAt = (idx: number) => {
      if (disabled) return;
      const next = sim.placedOrder.filter((_, i) => i !== idx);
      onChange({ ...sim, placedOrder: next } as unknown as Record<string, unknown>);
    };
    const moveItem = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (disabled || target < 0 || target >= sim.placedOrder.length) return;
      const next = [...sim.placedOrder];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      onChange({ ...sim, placedOrder: next } as unknown as Record<string, unknown>);
    };

    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            Ketuk kartu pecahan untuk menaruhnya di garis bilangan (kiri terkecil → kanan terbesar)
          </p>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Kartu pecahan tersedia">
            {remaining.length === 0 ? (
              <p className="text-xs text-slate-500">Semua pecahan sudah ditaruh di garis bilangan.</p>
            ) : (
              remaining.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={disabled}
                  onClick={() => placeItem(item)}
                  className="min-h-[48px] min-w-[68px] px-4 py-2 rounded-xl border-2 border-violet-300 bg-violet-50 text-violet-900 font-display text-lg font-bold hover:bg-violet-100 cursor-pointer tabular-nums"
                >
                  {item}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Visual Number Line 0 -> 1 */}
        <div className="rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-5">
          <div className="relative pt-10 pb-4">
            <div className="h-2 rounded-full bg-violet-100 w-full relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-600" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-600" />
              {sim.placedOrder.map((label) => {
                const pct = Math.max(4, Math.min(96, parseFractionLabelValue(label) * 100));
                return (
                  <div
                    key={label}
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center ${motionClass}`}
                    style={{ left: `${pct}%` }}
                  >
                    <span className="mb-1.5 -mt-9 px-2 py-0.5 rounded-lg bg-violet-600 text-white text-xs font-bold tabular-nums shadow-sm">
                      {label}
                    </span>
                    <span className="w-4 h-4 rounded-full bg-violet-600 border-2 border-white shadow-sm" />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-xs font-semibold text-slate-500 mt-2 tabular-nums">
              <span>0</span>
              <span>1/2</span>
              <span>1</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Urutan dari terkecil ke terbesar</p>
            <div className="grid grid-cols-3 gap-2">
              {sim.orderItems.map((_, slotIdx) => {
                const item = sim.placedOrder[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className={`min-h-[68px] rounded-xl border-2 border-dashed p-2 flex flex-col items-center justify-center gap-1.5 ${
                      item ? 'border-violet-400 bg-violet-50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-slate-500">Urutan {slotIdx + 1}</span>
                    {item ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={disabled || slotIdx === 0}
                          onClick={() => moveItem(slotIdx, -1)}
                          aria-label={`Geser ${item} ke kiri`}
                          className="p-1 rounded hover:bg-violet-200/70 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5 text-violet-800" />
                        </button>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => removeAt(slotIdx)}
                          aria-label={`Lepas ${item} dari urutan ${slotIdx + 1}`}
                          className="font-display text-base font-bold text-violet-900 tabular-nums cursor-pointer px-1"
                        >
                          {item}
                        </button>
                        <button
                          type="button"
                          disabled={disabled || slotIdx === sim.placedOrder.length - 1}
                          onClick={() => moveItem(slotIdx, 1)}
                          aria-label={`Geser ${item} ke kanan`}
                          className="p-1 rounded hover:bg-violet-200/70 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5 text-violet-800" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Kosong</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sim.mode === 'simplify') {
    const canDiv2 = sim.simplifyNum % 2 === 0 && sim.simplifyDen % 2 === 0;
    const canDiv3 = sim.simplifyNum % 3 === 0 && sim.simplifyDen % 3 === 0;
    const canDiv6 = sim.simplifyNum % 6 === 0 && sim.simplifyDen % 6 === 0;
    const applyDiv = (d: number) => {
      if (disabled) return;
      const next = divideSimplifiedFraction(sim.simplifyNum, sim.simplifyDen, d);
      onChange({
        ...sim,
        simplifyNum: next.num,
        simplifyDen: next.den,
        answerNum: next.num,
        answerDen: next.den,
      } as unknown as Record<string, unknown>);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center rounded-2xl bg-violet-50 border border-violet-200 px-5 py-2.5 min-w-[82px]" aria-live="polite">
              <span className="font-display text-2xl font-bold text-violet-700 leading-none tabular-nums">
                {sim.simplifyNum}
              </span>
              <span className="w-full h-[2.5px] bg-violet-600 rounded-full my-1" />
              <span className="font-display text-2xl font-bold text-violet-900 leading-none tabular-nums">
                {sim.simplifyDen}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Pecahan saat ini: {sim.simplifyNum}/{sim.simplifyDen}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {isFractionSimplest(sim.simplifyNum, sim.simplifyDen)
                  ? 'Sudah tidak bisa dibagi bilangan yang sama lagi.'
                  : 'Bagi pembilang dan penyebut dengan angka yang sama.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onChange({
                ...sim,
                simplifyNum: 12,
                simplifyDen: 18,
                answerNum: 12,
                answerDen: 18,
              } as unknown as Record<string, unknown>)
            }
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembali ke 12/18</span>
          </button>
        </div>

        <div className="rounded-2xl border-2 border-violet-200 bg-white p-2.5">
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${sim.simplifyDen}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: sim.simplifyDen }, (_, idx) => (
              <div
                key={`${sim.simplifyDen}-${idx}`}
                className={`h-16 rounded-lg border ${motionClass} ${
                  idx < sim.simplifyNum
                    ? 'bg-violet-600 border-violet-700'
                    : 'bg-violet-50 border-dashed border-violet-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">Bagi pembilang dan penyebut dengan:</p>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { d: 2, ok: canDiv2 },
              { d: 3, ok: canDiv3 },
              { d: 6, ok: canDiv6 },
            ].map(({ d, ok }) => (
              <button
                key={d}
                type="button"
                disabled={disabled || !ok}
                onClick={() => applyDiv(d)}
                className={`min-h-[46px] px-4 py-2 rounded-xl border text-sm font-bold cursor-pointer ${
                  ok
                    ? 'bg-violet-600 text-white border-violet-700 hover:bg-violet-700'
                    : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                }`}
              >
                ÷ {d}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default mode: compare two bars side-by-side
  const setBarParts = (which: 'A' | 'B', nextParts: number) => {
    if (disabled) return;
    if (which === 'A') {
      const scaled = scaleCompareBar(sim.partsA, sim.shadedA, nextParts);
      onChange({ ...sim, partsA: scaled.parts, shadedA: scaled.shaded } as unknown as Record<string, unknown>);
    } else {
      const scaled = scaleCompareBar(sim.partsB, sim.shadedB, nextParts);
      onChange({ ...sim, partsB: scaled.parts, shadedB: scaled.shaded } as unknown as Record<string, unknown>);
    }
  };

  return (
    <div className="space-y-5">
      {/* Bar A */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-violet-900 tabular-nums">
            Batang atas: {sim.shadedA}/{sim.partsA}
          </span>
          <div className="flex items-center gap-1.5">
            {COMPARE_PARTS.map((p) => (
              <button
                key={`a-${p}`}
                type="button"
                disabled={disabled}
                onClick={() => setBarParts('A', p)}
                className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  sim.partsA === p
                    ? 'bg-violet-600 text-white border-violet-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-violet-50'
                }`}
              >
                /{p}
              </button>
            ))}
          </div>
        </div>
        <div
          className="grid gap-1 p-1.5 rounded-2xl border-2 border-violet-200 bg-white"
          style={{ gridTemplateColumns: `repeat(${sim.partsA}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Batang pecahan atas"
        >
          {Array.from({ length: sim.partsA }, (_, idx) => (
            <button
              key={`barA-${sim.partsA}-${idx}`}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({ ...sim, shadedA: idx + 1 } as unknown as Record<string, unknown>)
              }
              aria-label={`Atur batang atas menjadi ${idx + 1} per ${sim.partsA}`}
              className={`h-14 rounded-lg border ${motionClass} cursor-pointer ${
                idx < sim.shadedA
                  ? 'bg-violet-600 border-violet-700'
                  : 'bg-violet-50 border-dashed border-violet-200 hover:bg-violet-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bar B */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-indigo-900 tabular-nums">
            Batang bawah: {sim.shadedB}/{sim.partsB}
          </span>
          <div className="flex items-center gap-1.5">
            {COMPARE_PARTS.map((p) => (
              <button
                key={`b-${p}`}
                type="button"
                disabled={disabled}
                onClick={() => setBarParts('B', p)}
                className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  sim.partsB === p
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                /{p}
              </button>
            ))}
          </div>
        </div>
        <div
          className="grid gap-1 p-1.5 rounded-2xl border-2 border-indigo-200 bg-white"
          style={{ gridTemplateColumns: `repeat(${sim.partsB}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Batang pecahan bawah"
        >
          {Array.from({ length: sim.partsB }, (_, idx) => (
            <button
              key={`barB-${sim.partsB}-${idx}`}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({ ...sim, shadedB: idx + 1 } as unknown as Record<string, unknown>)
              }
              aria-label={`Atur batang bawah menjadi ${idx + 1} per ${sim.partsB}`}
              className={`h-14 rounded-lg border ${motionClass} cursor-pointer ${
                idx < sim.shadedB
                  ? 'bg-indigo-600 border-indigo-700'
                  : 'bg-indigo-50 border-dashed border-indigo-200 hover:bg-indigo-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Sign selector */}
      <div className="space-y-2 pt-1">
        <p className="text-xs font-semibold text-slate-700">
          Pilih tanda perbandingan antara {sim.shadedA}/{sim.partsA} dan {sim.shadedB}/{sim.partsB}
        </p>
        <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Pilih tanda perbandingan pecahan">
          {(['<', '=', '>'] as const).map((sign) => {
            const active = sim.comparisonSign === sign;
            const desc = sign === '<' ? 'lebih kecil' : sign === '>' ? 'lebih besar' : 'sama besar';
            return (
              <button
                key={sign}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() =>
                  onChange({ ...sim, comparisonSign: sign } as unknown as Record<string, unknown>)
                }
                className={`min-h-[48px] px-4 py-2 rounded-xl border text-center cursor-pointer ${motionClass} ${
                  active
                    ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-violet-50'
                }`}
              >
                <span className="block font-display text-xl font-bold leading-none">{sign}</span>
                <span className={`block text-[11px] mt-1 ${active ? 'text-violet-100' : 'text-slate-500'}`}>
                  {desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
