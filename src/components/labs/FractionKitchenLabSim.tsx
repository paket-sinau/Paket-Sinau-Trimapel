import { useEffect, useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatMixedNumber, normalizeFractionKitchenState } from '../../utils/virtualLabWave1';

export function FractionKitchenLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeFractionKitchenState(state);
  const motionClass = reduceMotion ? '' : 'transition-all duration-200 ease-out';

  const [numInput, setNumInput] = useState(sim.answerNum !== null ? String(sim.answerNum) : '');
  const [denInput, setDenInput] = useState(sim.answerDen !== null ? String(sim.answerDen) : '');

  useEffect(() => {
    setNumInput(sim.answerNum !== null ? String(sim.answerNum) : '');
    setDenInput(sim.answerDen !== null ? String(sim.answerDen) : '');
  }, [sim.mode, sim.answerNum, sim.answerDen]);

  const updateAnswer = (nRaw: string, dRaw: string) => {
    const n = nRaw.trim() === '' ? null : Number.parseInt(nRaw, 10);
    const d = dRaw.trim() === '' ? null : Number.parseInt(dRaw, 10);
    onChange({
      ...sim,
      answerNum: n !== null && Number.isFinite(n) ? n : null,
      answerDen: d !== null && Number.isFinite(d) ? d : null,
    } as unknown as Record<string, unknown>);
  };

  if (sim.mode === 'divide') {
    const totalRemaining = Math.max(0, 3 - sim.plateCounts.reduce((a, b) => a + b, 0));
    const addToPlate = (idx: number) => {
      if (disabled || totalRemaining <= 0) return;
      const next = [...sim.plateCounts];
      next[idx] = (next[idx] ?? 0) + 1;
      onChange({ ...sim, plateCounts: next } as unknown as Record<string, unknown>);
    };
    const distributeEvenly = () => {
      if (disabled) return;
      onChange({ ...sim, plateCounts: [1, 1, 1] } as unknown as Record<string, unknown>);
    };

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-900">
              Pizza awal: 3/4 (tersisa {totalRemaining}/4 potongan)
            </p>
            <button
              type="button"
              disabled={disabled || totalRemaining === 0}
              onClick={distributeEvenly}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 cursor-pointer disabled:opacity-50"
            >
              Bagi rata ke 3 piring
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5 max-w-[280px]">
            {[0, 1, 2, 3].map((slice) => (
              <div
                key={slice}
                className={`h-12 rounded-xl border-2 flex items-center justify-center text-xs font-bold ${motionClass} ${
                  slice < totalRemaining
                    ? 'bg-violet-600 border-violet-700 text-white'
                    : 'bg-white border-dashed border-violet-200 text-slate-400'
                }`}
              >
                {slice < totalRemaining ? '1/4' : '—'}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((plateIdx) => (
            <button
              key={plateIdx}
              type="button"
              disabled={disabled || totalRemaining <= 0}
              onClick={() => addToPlate(plateIdx)}
              aria-label={`Tambahkan 1/4 ke piring anak ${plateIdx + 1}`}
              className="rounded-2xl border-2 border-violet-200 bg-white p-3 text-center hover:bg-violet-50 cursor-pointer disabled:cursor-default space-y-1"
            >
              <span className="block text-xs font-semibold text-slate-600">Piring {plateIdx + 1}</span>
              <span className="block font-display text-lg font-bold text-violet-700 tabular-nums">
                {sim.plateCounts[plateIdx] ?? 0}/4
              </span>
            </button>
          ))}
        </div>

        <FractionAnswerBox
          label="Berapa bagian pizza untuk tiap anak?"
          numInput={numInput}
          denInput={denInput}
          disabled={disabled}
          onNum={(v) => {
            setNumInput(v);
            updateAnswer(v, denInput);
          }}
          onDen={(v) => {
            setDenInput(v);
            updateAnswer(numInput, v);
          }}
        />
      </div>
    );
  }

  if (sim.mode === 'multiply') {
    const maxSlices = sim.wholeCount * sim.denominator; // e.g. 2 * 3 = 6 thirds
    const setShaded = (next: number) => {
      if (disabled) return;
      onChange({
        ...sim,
        shadedCount: Math.max(0, Math.min(maxSlices, next)),
      } as unknown as Record<string, unknown>);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Terarsir: <span className="text-violet-700 tabular-nums">{sim.shadedCount}/{sim.denominator}</span>
              {sim.shadedCount > sim.denominator && (
                <span className="ml-2 text-xs font-semibold text-violet-700">
                  (= {formatMixedNumber(sim.shadedCount, sim.denominator)})
                </span>
              )}
            </p>
            <p className="text-xs text-slate-500">
              Tersedia {sim.wholeCount} batang utuh (masing-masing {sim.denominator} bagian) sehingga hasilnya boleh lebih dari 1.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={disabled || sim.shadedCount <= 0}
              onClick={() => setShaded(sim.shadedCount - 1)}
              aria-label="Kurangi 1 bagian"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 bg-white flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={disabled || sim.shadedCount >= maxSlices}
              onClick={() => setShaded(sim.shadedCount + 1)}
              aria-label="Tambah 1 bagian"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-violet-300 bg-violet-50 text-violet-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multiple full bars allowing improper fractions > 1 whole */}
        <div className="space-y-3">
          {Array.from({ length: sim.wholeCount }, (_, barIdx) => (
            <div key={barIdx} className="space-y-1">
              <p className="text-xs font-semibold text-slate-600">Batang utuh ke-{barIdx + 1}</p>
              <div
                className="grid gap-1.5 p-2 rounded-2xl border-2 border-violet-200 bg-white"
                style={{ gridTemplateColumns: `repeat(${sim.denominator}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: sim.denominator }, (_, partIdx) => {
                  const globalIdx = barIdx * sim.denominator + partIdx;
                  const active = globalIdx < sim.shadedCount;
                  return (
                    <button
                      key={globalIdx}
                      type="button"
                      disabled={disabled}
                      onClick={() => setShaded(active ? globalIdx : globalIdx + 1)}
                      aria-pressed={active}
                      className={`h-14 rounded-xl border-2 text-xs font-bold tabular-nums cursor-pointer ${motionClass} ${
                        active
                          ? 'bg-violet-600 border-violet-700 text-white'
                          : 'bg-violet-50/50 border-dashed border-violet-300 text-violet-500 hover:bg-violet-100'
                      }`}
                    >
                      1/{sim.denominator}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <FractionAnswerBox
          label="Tulis pecahan tak wajar hasilnya (contoh: 4 / 3)"
          numInput={numInput}
          denInput={denInput}
          disabled={disabled}
          onNum={(v) => {
            setNumInput(v);
            updateAnswer(v, denInput);
          }}
          onDen={(v) => {
            setDenInput(v);
            updateAnswer(numInput, v);
          }}
        />
      </div>
    );
  }

  // Default mode: add (1/2 + 1/4 = 3/4)
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
        <div className="rounded-2xl border border-violet-200 bg-white p-4 text-center space-y-2">
          <p className="text-xs font-semibold text-slate-600">Gelas A</p>
          <div className="h-24 w-16 mx-auto rounded-b-xl border-2 border-slate-500 relative overflow-hidden bg-slate-50">
            <div className="absolute bottom-0 inset-x-0 bg-violet-500/80" style={{ height: '50%' }} />
          </div>
          <p className="text-xs font-bold text-violet-800 tabular-nums">
            {sim.pouredCombined ? '2/4 (= 1/2)' : '1/2 gelas'}
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-white p-4 text-center space-y-2">
          <p className="text-xs font-semibold text-slate-600">Gelas B</p>
          <div className="h-24 w-16 mx-auto rounded-b-xl border-2 border-slate-500 relative overflow-hidden bg-slate-50">
            <div className="absolute bottom-0 inset-x-0 bg-indigo-500/80" style={{ height: '25%' }} />
          </div>
          <p className="text-xs font-bold text-indigo-800 tabular-nums">1/4 gelas</p>
        </div>

        <div className="rounded-2xl border-2 border-violet-300 bg-violet-50/50 p-4 text-center space-y-2">
          <p className="text-xs font-semibold text-violet-800">Gelas Gabungan</p>
          <div className="h-24 w-16 mx-auto rounded-b-xl border-2 border-violet-700 relative overflow-hidden bg-white">
            <div
              className={`absolute bottom-0 inset-x-0 bg-violet-600 ${motionClass}`}
              style={{ height: sim.pouredCombined ? '75%' : '0%' }}
            />
            {[25, 50, 75].map((pct) => (
              <div
                key={pct}
                className="absolute inset-x-0 border-t border-dashed border-slate-400/70"
                style={{ bottom: `${pct}%` }}
              />
            ))}
          </div>
          <p className="text-xs font-bold text-violet-900 tabular-nums">
            {sim.pouredCombined ? '3/4 gelas' : 'Kosong'}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onChange({
            ...sim,
            denominator: 4,
            shadedCount: 3,
            pouredCombined: true,
          } as unknown as Record<string, unknown>)
        }
        className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold cursor-pointer"
      >
        {sim.pouredCombined ? 'Sudah disamakan & digabung (3/4)' : 'Samakan penyebut & tuang gabung'}
      </button>

      <FractionAnswerBox
        label="Tulis hasil gabungan gelas (pembilang / penyebut)"
        numInput={numInput}
        denInput={denInput}
        disabled={disabled}
        onNum={(v) => {
          setNumInput(v);
          updateAnswer(v, denInput);
        }}
        onDen={(v) => {
          setDenInput(v);
          updateAnswer(numInput, v);
        }}
      />
    </div>
  );
}

function FractionAnswerBox({
  label,
  numInput,
  denInput,
  disabled,
  onNum,
  onDen,
}: {
  label: string;
  numInput: string;
  denInput: string;
  disabled: boolean;
  onNum: (val: string) => void;
  onDen: (val: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <div className="flex items-center gap-2.5 max-w-[200px]">
        <input
          type="text"
          inputMode="numeric"
          aria-label="Pembilang"
          placeholder="Atas"
          disabled={disabled}
          value={numInput}
          onChange={(e) => onNum(e.target.value)}
          className="w-20 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-center text-base font-bold tabular-nums"
        />
        <span className="font-display text-2xl font-bold text-slate-400">/</span>
        <input
          type="text"
          inputMode="numeric"
          aria-label="Penyebut"
          placeholder="Bawah"
          disabled={disabled}
          value={denInput}
          onChange={(e) => onDen(e.target.value)}
          className="w-20 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-center text-base font-bold tabular-nums"
        />
      </div>
    </div>
  );
}
