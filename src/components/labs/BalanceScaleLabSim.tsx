import { Scale, X } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  ALLOWED_BALANCE_WEIGHTS_G,
  addBalanceWeight,
  computeBalanceTiltDeg,
  isBalanceLevel,
  normalizeBalanceState,
  removeBalanceWeightAt,
  sumBalanceWeights,
} from '../../utils/virtualLabWave2';
import {
  ChoiceCardGrid,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';

const DEFAULT_BALANCE_TOOL_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'neraca_lengan', label: 'Neraca lengan kecil' },
  { key: 'timbangan_dapur', label: 'Timbangan dapur digital' },
  { key: 'timbangan_duduk', label: 'Timbangan duduk' },
];

export function BalanceScaleLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeBalanceState(state);
  const rightTotal = sumBalanceWeights(sim.rightWeights);
  const tiltDeg = computeBalanceTiltDeg(sim);
  const level = isBalanceLevel(sim);
  const toolChoices = choices.length > 0 ? choices : DEFAULT_BALANCE_TOOL_CHOICES;

  const statusBadge =
    sim.mode === 'choose_tool'
      ? undefined
      : level
        ? { label: 'Seimbang!', tone: 'good' as const }
        : { label: tiltDeg > 0 ? 'Kanan lebih berat' : 'Kiri lebih berat', tone: 'warn' as const };

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={sim.mode === 'choose_tool' ? 'Pilih Alat Ukur Berat' : 'Kondisi Neraca Dua Lengan'}
        valueText={
          sim.mode === 'choose_tool'
            ? '10 kg beras'
            : `${formatIdNumber(rightTotal, 0)} g di piring kanan`
        }
        subtitle={
          sim.mode === 'balance'
            ? 'Tambahkan atau lepas anak timbangan di piring kanan sampai lengan neraca tegak lurus (seimbang).'
            : sim.mode === 'balance_equation'
              ? `Piring kiri berisi benda + ${formatIdNumber(sim.leftExtraG, 0)} g dan seimbang dengan piring kanan. Hitung massa bendanya.`
              : 'Pilih alat yang paling sesuai dan aman untuk menimbang karung beras seberat 10 kg.'
        }
        statusBadge={statusBadge}
      />

      {sim.mode === 'choose_tool' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
              <Scale className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-slate-900">Karung Beras · 10 kg</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Massa 10 kg setara 10.000 gram. Alat timbang kecil tidak cukup kuat untuk menopangnya.
              </p>
            </div>
          </div>

          <ChoiceCardGrid
            label="Pilih alat ukur berat yang tepat"
            options={toolChoices}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            reduceMotion={reduceMotion}
            columnsClass="grid-cols-1 sm:grid-cols-3"
            onSelect={(key) =>
              onChange({
                ...sim,
                selectedChoiceKey: key,
              } as unknown as Record<string, unknown>)
            }
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Two-pan SVG Balance Scale — moves directly with weight difference, zero idle wobble */}
            <div className="md:col-span-8 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
              <svg
                viewBox="0 0 420 220"
                className="w-full h-auto select-none"
                role="img"
                aria-label={
                  level
                    ? `Neraca seimbang. Total anak timbangan di piring kanan adalah ${rightTotal} gram.`
                    : `Neraca miring ke ${tiltDeg > 0 ? 'kanan' : 'kiri'}. Total anak timbangan kanan ${rightTotal} gram.`
                }
              >
                {/* Base pedestal */}
                <rect x={140} y={196} width={140} height={14} rx={7} fill="#64748b" />
                <rect x={202} y={76} width={16} height={122} rx={6} fill="#94a3b8" />

                {/* Rotating beam group centered at pivot (210, 76) */}
                <g transform={`rotate(${tiltDeg} 210 76)`}>
                  {/* Beam */}
                  <rect x={60} y={70} width={300} height={12} rx={6} fill="#475569" />

                  {/* Left pan strings & dish */}
                  <line x1={76} y1={82} x2={52} y2={138} stroke="#64748b" strokeWidth={2} />
                  <line x1={76} y1={82} x2={124} y2={138} stroke="#64748b" strokeWidth={2} />
                  <path d="M 42 138 Q 88 158 134 138 Z" fill="#cbd5e1" stroke="#475569" strokeWidth={2} />
                  {/* Mystery object box */}
                  <rect x={60} y={100} width={44} height={38} rx={6} fill="#7c3aed" stroke="#4c1d95" strokeWidth={2} />
                  <text x={82} y={124} textAnchor="middle" className="fill-white font-bold text-[12px]">
                    ? g
                  </text>
                  {sim.leftExtraG > 0 && (
                    <g>
                      <rect x={106} y={114} width={28} height={24} rx={4} fill="#f59e0b" stroke="#92400e" strokeWidth={1.5} />
                      <text x={120} y={130} textAnchor="middle" className="fill-white font-bold text-[8px]">
                        {sim.leftExtraG}g
                      </text>
                    </g>
                  )}

                  {/* Right pan strings & dish */}
                  <line x1={344} y1={82} x2={296} y2={138} stroke="#64748b" strokeWidth={2} />
                  <line x1={344} y1={82} x2={368} y2={138} stroke="#64748b" strokeWidth={2} />
                  <path d="M 286 138 Q 332 158 378 138 Z" fill="#cbd5e1" stroke="#475569" strokeWidth={2} />

                  {/* Placed weights on right pan */}
                  {sim.rightWeights.slice(0, 6).map((w, idx) => {
                    const col = idx % 3;
                    const row = Math.floor(idx / 3);
                    const wx = 294 + col * 26;
                    const wy = 114 - row * 24;
                    return (
                      <g key={`${w}-${idx}`}>
                        <rect x={wx} y={wy} width={24} height={22} rx={4} fill="#a855f7" stroke="#581c87" strokeWidth={1.5} />
                        <text x={wx + 12} y={wy + 14} textAnchor="middle" className="fill-white font-bold text-[7.5px] tabular-nums">
                          {w}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Pivot triangle & level indicator */}
                <circle cx={210} cy={76} r={9} fill={level ? '#10b981' : '#f59e0b'} stroke="#1e293b" strokeWidth={2} />
                <text x={210} y={32} textAnchor="middle" className="fill-slate-700 font-bold text-[12px]">
                  {level ? 'SEIMBANG (0°)' : tiltDeg > 0 ? 'Kanan terlalu berat' : 'Kiri lebih berat'}
                </text>
              </svg>
            </div>

            {/* Digital comparison readout */}
            <div className="md:col-span-4 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 space-y-3">
              <p className="text-xs font-bold text-violet-800">Pembanding Timbangan Digital</p>
              <div className="rounded-xl bg-slate-900 text-emerald-400 p-3 text-center font-mono">
                <span className="block text-[10px] text-slate-400">TOTAL PIRING KANAN</span>
                <span className="text-2xl font-bold tabular-nums">{formatIdNumber(rightTotal, 0)} g</span>
              </div>
              {sim.leftExtraG > 0 && (
                <p className="text-xs text-slate-700">
                  Di piring kiri ada tambahan{' '}
                  <strong className="text-slate-900">{formatIdNumber(sim.leftExtraG, 0)} g</strong> bersama benda misteri.
                </p>
              )}
              <p className="text-[11px] text-slate-600">
                Saat kedua lengan sejajar rata, massa kiri sama persis dengan massa kanan.
              </p>
            </div>
          </div>

          {/* Weight tray (Task 1 active editing, Task 2 optionally inspectable) */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700">
              {sim.mode === 'balance_equation'
                ? 'Anak timbangan di piring kanan (bisa dicoba atau biarkan seimbang)'
                : 'Pilih anak timbangan untuk ditaruh di piring kanan'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALLOWED_BALANCE_WEIGHTS_G.map((w) => (
                <button
                  key={w}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(addBalanceWeight(sim, w) as unknown as Record<string, unknown>)}
                  className="min-h-[48px] px-3 py-2 rounded-xl border-2 border-violet-300 bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 cursor-pointer disabled:opacity-50"
                >
                  + {w} g
                </button>
              ))}
            </div>

            {sim.rightWeights.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1" role="list" aria-label="Anak timbangan di piring kanan">
                {sim.rightWeights.map((w, idx) => (
                  <button
                    key={`${w}-${idx}`}
                    type="button"
                    disabled={disabled}
                    aria-label={`Lepas anak timbangan ${w} gram`}
                    onClick={() =>
                      onChange(removeBalanceWeightAt(sim, idx) as unknown as Record<string, unknown>)
                    }
                    className="min-h-[48px] px-3 py-1.5 rounded-xl border border-violet-300 bg-violet-50 text-violet-900 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-100 cursor-pointer disabled:opacity-50"
                  >
                    <span>{w} g</span>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <IdNumberUnitInput
            id="balance-mass-answer"
            label="Berapa gram massa benda misteri tersebut?"
            value={sim.answerValue}
            unit="g"
            placeholder="Contoh: 350"
            maxDecimals={0}
            disabled={disabled}
            onValueChange={(nextVal) =>
              onChange({
                ...sim,
                answerValue: nextVal,
              } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}
    </div>
  );
}
