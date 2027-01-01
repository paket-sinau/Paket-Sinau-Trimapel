import { Minus, Plus } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  normalizeLivingChartState,
  stepChartValue,
} from '../../utils/virtualLabWave4';
import {
  ChoiceCardGrid,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';
import { UnifiedChartEngine } from './familyGHPrimitives';

export function LivingChartLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeLivingChartState(state);

  const dayChoices: ReadonlyArray<LabChoiceOption> = sim.categories.map((cat) => ({
    key: cat.toLowerCase(),
    label: cat,
  }));

  return (
    <div className="space-y-4">
      {sim.mode === 'build_pictogram' ? (
        <>
          <MeasurementReadoutCard
            title={`Piktogram (1 gambar = ${sim.pictogramScale} siswa)`}
            valueText={`${sim.iconCount}`}
            unit="gambar"
            subtitle={`Target yang ingin diwakili: ${sim.targetStudents} siswa.`}
            actions={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={disabled || sim.iconCount <= 0}
                  aria-label="Kurangi satu gambar"
                  onClick={() =>
                    onChange({
                      ...sim,
                      iconCount: Math.max(0, sim.iconCount - 1),
                    } as unknown as Record<string, unknown>)
                  }
                  className="min-w-[48px] min-h-[48px] rounded-xl border-2 border-slate-200 bg-white text-slate-800 inline-flex items-center justify-center hover:bg-slate-50 cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={disabled || sim.iconCount >= 16}
                  aria-label="Tambah satu gambar"
                  onClick={() =>
                    onChange({
                      ...sim,
                      iconCount: Math.min(16, sim.iconCount + 1),
                    } as unknown as Record<string, unknown>)
                  }
                  className="min-w-[48px] min-h-[48px] rounded-xl bg-violet-600 text-white inline-flex items-center justify-center hover:bg-violet-700 cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            }
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-xs font-semibold text-slate-600">
              Pratinjau gambar ({sim.iconCount} × {sim.pictogramScale} ={' '}
              <span className="font-bold text-violet-800 tabular-nums">
                {sim.iconCount * sim.pictogramScale} siswa
              </span>
              )
            </p>
            <div className="flex flex-wrap gap-2.5 min-h-[60px] items-center rounded-xl bg-violet-50/70 border border-violet-200 p-3">
              {sim.iconCount === 0 && (
                <span className="text-xs text-slate-500">Tekan tombol + untuk menambahkan gambar.</span>
              )}
              {Array.from({ length: sim.iconCount }, (_, i) => (
                <div
                  key={i}
                  className="w-11 h-11 rounded-full bg-violet-600 border-2 border-violet-800 text-white font-display text-xs font-bold flex items-center justify-center tabular-nums"
                  aria-hidden="true"
                >
                  {sim.pictogramScale}
                </div>
              ))}
            </div>
          </div>

          <IdNumberUnitInput
            id="lc-picto-answer"
            label={`Banyak gambar untuk mewakili ${sim.targetStudents} siswa`}
            value={sim.answerValue}
            unit="gambar"
            maxDecimals={0}
            placeholder="Tulis jumlah gambar"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
            }
          />
        </>
      ) : (
        <>
          <UnifiedChartEngine
            title={sim.title}
            categories={sim.categories}
            values={sim.values}
            activeView={sim.activeView}
            pictogramScale={2}
            unitLabel={sim.unit}
            reduceMotion={reduceMotion}
            onViewChange={(activeView) =>
              onChange({ ...sim, activeView } as unknown as Record<string, unknown>)
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {sim.categories.map((cat, idx) => (
              <div
                key={cat}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 flex items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-bold text-slate-800 pl-1">{cat}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={disabled || (sim.values[idx] ?? 0) <= 0}
                    aria-label={`Kurangi ${cat}`}
                    onClick={() =>
                      onChange(stepChartValue(sim, idx, -1) as unknown as Record<string, unknown>)
                    }
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-slate-300 bg-white text-slate-800 inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer disabled:opacity-40"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center font-display text-sm font-bold text-violet-800 tabular-nums">
                    {sim.values[idx] ?? 0}
                  </span>
                  <button
                    type="button"
                    disabled={disabled || (sim.values[idx] ?? 0) >= 30}
                    aria-label={`Tambah ${cat}`}
                    onClick={() =>
                      onChange(stepChartValue(sim, idx, 1) as unknown as Record<string, unknown>)
                    }
                    className="min-w-[44px] min-h-[44px] rounded-lg bg-violet-600 text-white inline-flex items-center justify-center hover:bg-violet-700 cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {sim.mode === 'build_line' && (
            <ChoiceCardGrid
              label="Dari diagram garis di atas, hari manakah yang paling ramai pengunjung?"
              options={dayChoices}
              selectedKey={sim.selectedChoiceKey}
              disabled={disabled}
              reduceMotion={reduceMotion}
              columnsClass="grid-cols-2 sm:grid-cols-5"
              onSelect={(selectedChoiceKey) =>
                onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
              }
            />
          )}
        </>
      )}
    </div>
  );
}
