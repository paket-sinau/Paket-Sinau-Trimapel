import { Equal } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  computeChartStats,
  getDisplayValues,
  normalizeReadChartState,
} from '../../utils/virtualLabWave4';
import { IdNumberUnitInput, MeasurementReadoutCard } from './familyCPrimitives';
import { UnifiedChartEngine } from './familyGHPrimitives';

export function ReadChartLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeReadChartState(state);
  const stats = computeChartStats(sim.values);
  const shownValues = getDisplayValues(sim.values, sim.flattened);

  const toggleHighlight = (idx: number) => {
    const exists = sim.highlightedIndices.includes(idx);
    const next = exists
      ? sim.highlightedIndices.filter((i) => i !== idx)
      : [...sim.highlightedIndices, idx].sort((a, b) => a - b);
    onChange({
      ...sim,
      highlightedIndices: next,
    } as unknown as Record<string, unknown>);
  };

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={
          sim.mode === 'diff_max_min'
            ? 'Ketuk batang tertinggi dan terendah pada diagram'
            : sim.mode === 'average_flatten'
              ? 'Ratakan Batang untuk Melihat Rata-rata'
              : 'Baca Seluruh Data Diagram'
        }
        valueText={
          sim.mode === 'average_flatten' && sim.flattened
            ? formatIdNumber(stats.mean, 1)
            : sim.mode === 'diff_max_min'
              ? `${sim.highlightedIndices.length} batang disorot`
              : `${sim.categories.length} kategori`
        }
        unit={sim.mode === 'average_flatten' && sim.flattened ? 'siswa' : undefined}
        subtitle={
          sim.mode === 'diff_max_min'
            ? sim.highlightedIndices.length > 0
              ? `Terpilih: ${sim.highlightedIndices.map((i) => `${sim.categories[i]} (${sim.values[i]})`).join(' & ')}`
              : 'Ketuk dua batang untuk membandingkan selisihnya.'
            : sim.mode === 'average_flatten'
              ? sim.flattened
                ? 'Semua batang sudah diratakan sama tinggi!'
                : 'Tekan tombol Ratakan agar kamu bisa melihat tinggi rata-rata.'
              : 'Jumlahkan seluruh nilai kategori pada diagram di bawah.'
        }
        actions={
          sim.mode === 'average_flatten' ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...sim,
                  flattened: !sim.flattened,
                } as unknown as Record<string, unknown>)
              }
              className="min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer"
            >
              <Equal className="w-4 h-4" aria-hidden="true" />
              <span>{sim.flattened ? 'Kembalikan Batang' : 'Ratakan Batang'}</span>
            </button>
          ) : undefined
        }
      />

      <UnifiedChartEngine
        title={sim.title}
        categories={sim.categories}
        values={shownValues}
        activeView="bar"
        unitLabel="siswa"
        highlightedIndices={sim.mode === 'diff_max_min' ? sim.highlightedIndices : []}
        onBarClick={sim.mode === 'diff_max_min' ? toggleHighlight : undefined}
        averageLineValue={sim.mode === 'average_flatten' && sim.flattened ? stats.mean : null}
        reduceMotion={reduceMotion}
        disabled={disabled}
      />

      {sim.mode === 'diff_max_min' && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih batang melalui tombol">
          {sim.categories.map((cat, idx) => {
            const active = sim.highlightedIndices.includes(idx);
            return (
              <button
                key={cat}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => toggleHighlight(idx)}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                  active
                    ? 'bg-amber-500 border-amber-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50'
                }`}
              >
                {cat} ({sim.values[idx]})
              </button>
            );
          })}
        </div>
      )}

      <IdNumberUnitInput
        id="rc-answer"
        label={
          sim.mode === 'diff_max_min'
            ? 'Selisih buah paling banyak dan paling sedikit'
            : sim.mode === 'total_sum'
              ? 'Total seluruh siswa dalam diagram'
              : 'Rata-rata banyak siswa per kategori buah'
        }
        value={sim.answerValue}
        unit="siswa"
        maxDecimals={1}
        placeholder="Tulis angka"
        disabled={disabled}
        onValueChange={(answerValue) =>
          onChange({ ...sim, answerValue } as unknown as Record<string, unknown>)
        }
      />
    </div>
  );
}
