import { ArrowRight, RotateCcw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  computeFlowchartValue,
  computeFrogLanding,
  normalizeNumberLineState,
} from '../../utils/virtualLabWave4';
import {
  ChoiceCardGrid,
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';

const ORDER_OF_OPS_OPTIONS: ReadonlyArray<LabChoiceOption> = [
  { key: 'add_then_mul', label: 'Hitung dari kiri dulu: (12 + 8) × 3' },
  { key: 'mul_then_add', label: 'Kerjakan perkalian dulu: 12 + (8 × 3)' },
];

const FLOWCHART_NODES = [
  { step: 0, title: 'Mulai', badge: '5', desc: 'Bilangan awal' },
  { step: 1, title: 'Langkah 1', badge: '× 4', desc: 'Kalikan 4' },
  { step: 2, title: 'Langkah 2', badge: '+ 10', desc: 'Tambahkan 10' },
  { step: 3, title: 'Selesai', badge: '÷ 2', desc: 'Bagi 2' },
] as const;

export function NumberLineJumpLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeNumberLineState(state);
  const landing = computeFrogLanding(sim.jumpSize, sim.jumpCount);
  const motionClass = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  // SVG number line dimensions for multiply_jump
  const svgW = 500;
  const svgH = 148;
  const padX = 28;
  const maxLine = Math.max(48, Math.min(96, Math.max(sim.targetValue, landing) + 8));
  const lineW = svgW - padX * 2;
  const toX = (v: number) => padX + (Math.max(0, Math.min(maxLine, v)) / maxLine) * lineW;
  const baseY = 104;
  const ticks = Array.from({ length: Math.floor(maxLine / 8) + 1 }, (_, i) => i * 8);

  const flowValue = computeFlowchartValue(sim.flowchartStep);

  return (
    <div className="space-y-4">
      {sim.mode === 'multiply_jump' && (
        <>
          <MeasurementReadoutCard
            title={`Katak Melompat Sama Jauh (Target: ${sim.targetValue})`}
            valueText={`${landing}`}
            unit="satuan"
            subtitle={
              sim.jumpSize > 0 && sim.jumpCount > 0
                ? `${sim.jumpCount} lompatan × ${sim.jumpSize} satuan per lompatan`
                : 'Atur panjang lompatan dan banyak lompatan (keduanya lebih dari 1).'
            }
            statusBadge={
              landing === sim.targetValue && sim.jumpSize > 1 && sim.jumpCount > 1
                ? { label: 'Pas di target!', tone: 'good' }
                : landing > sim.targetValue
                  ? { label: 'Melewati target', tone: 'warn' }
                  : undefined
            }
            actions={
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange({
                    ...sim,
                    jumpSize: 0,
                    jumpCount: 0,
                    answerValue: null,
                  } as unknown as Record<string, unknown>)
                }
                className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ulangi</span>
              </button>
            }
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label={`Garis bilangan dari 0 sampai ${maxLine}. Target di angka ${sim.targetValue}. Katak mendarat di angka ${landing} dengan ${sim.jumpCount} lompatan masing-masing ${sim.jumpSize} satuan.`}
            >
              {/* Main line */}
              <line x1={padX} y1={baseY} x2={svgW - padX} y2={baseY} stroke="#475569" strokeWidth={2.5} />

              {/* Target marker */}
              <g>
                <line
                  x1={toX(sim.targetValue)}
                  y1={baseY - 40}
                  x2={toX(sim.targetValue)}
                  y2={baseY + 6}
                  stroke="#059669"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                />
                <rect
                  x={toX(sim.targetValue) - 26}
                  y={baseY - 62}
                  width={52}
                  height={22}
                  rx={6}
                  fill="#059669"
                />
                <text
                  x={toX(sim.targetValue)}
                  y={baseY - 47}
                  textAnchor="middle"
                  className="fill-white text-[11px] font-bold tabular-nums"
                >
                  ★ {sim.targetValue}
                </text>
              </g>

              {/* Ticks */}
              {ticks.map((tv) => (
                <g key={tv}>
                  <line x1={toX(tv)} y1={baseY - 6} x2={toX(tv)} y2={baseY + 6} stroke="#475569" strokeWidth={2} />
                  <text x={toX(tv)} y={baseY + 24} textAnchor="middle" className="fill-slate-600 text-[11px] font-semibold tabular-nums">
                    {tv}
                  </text>
                </g>
              ))}

              {/* Jump arcs */}
              {sim.jumpSize > 0 &&
                sim.jumpCount > 0 &&
                Array.from({ length: Math.min(24, sim.jumpCount) }, (_, idx) => {
                  const startV = idx * sim.jumpSize;
                  const endV = (idx + 1) * sim.jumpSize;
                  if (startV > maxLine) return null;
                  const x1 = toX(startV);
                  const x2 = toX(Math.min(maxLine, endV));
                  const midX = (x1 + x2) / 2;
                  const arcH = Math.min(48, Math.max(22, (x2 - x1) * 0.55));
                  return (
                    <path
                      key={idx}
                      d={`M ${x1} ${baseY} Q ${midX} ${baseY - arcH} ${x2} ${baseY}`}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  );
                })}

              {/* Frog marker */}
              <g className={motionClass} transform={`translate(${toX(landing)}, ${baseY - 12})`}>
                <circle cx={0} cy={0} r={12} fill="#7c3aed" stroke="#ffffff" strokeWidth={2.5} />
                <circle cx={-4} cy={-3} r={2} fill="#ffffff" />
                <circle cx={4} cy={-3} r={2} fill="#ffffff" />
                <path d="M -4 3 Q 0 6 4 3" fill="none" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" />
              </g>

              {/* Landing readout */}
              <text
                x={toX(landing)}
                y={svgH - 4}
                textAnchor="middle"
                className="fill-violet-800 text-[11px] font-bold tabular-nums"
              >
                Posisi: {landing}
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DragSliderBar
              id="nl-jump-size"
              label="Panjang tiap lompatan"
              value={sim.jumpSize}
              min={0}
              max={24}
              valueLabel={`${sim.jumpSize} satuan`}
              disabled={disabled}
              onChange={(jumpSize) => {
                const nextLanding = computeFrogLanding(jumpSize, sim.jumpCount);
                onChange({
                  ...sim,
                  jumpSize,
                  answerValue: nextLanding > 0 ? nextLanding : null,
                } as unknown as Record<string, unknown>);
              }}
            />
            <DragSliderBar
              id="nl-jump-count"
              label="Banyak lompatan"
              value={sim.jumpCount}
              min={0}
              max={24}
              valueLabel={`${sim.jumpCount} kali`}
              disabled={disabled}
              onChange={(jumpCount) => {
                const nextLanding = computeFrogLanding(sim.jumpSize, jumpCount);
                onChange({
                  ...sim,
                  jumpCount,
                  answerValue: nextLanding > 0 ? nextLanding : null,
                } as unknown as Record<string, unknown>);
              }}
            />
          </div>

          <IdNumberUnitInput
            id="nl-multiply-answer"
            label="Bilangan tempat katak mendarat"
            value={sim.answerValue}
            unit="satuan"
            maxDecimals={0}
            placeholder="Contoh: 48"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({
                ...sim,
                answerValue,
              } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'order_of_ops' && (
        <>
          <MeasurementReadoutCard
            title="Operasi Campuran Bilangan Cacah"
            valueText="12 + 8 × 3"
            subtitle="Pilih urutan pengerjaan yang benar, lalu tulis hasilnya."
          />

          <ChoiceCardGrid
            label="Manakah urutan hitung yang benar sesuai aturan operasi campuran?"
            options={ORDER_OF_OPS_OPTIONS}
            selectedKey={sim.selectedOrderKey}
            disabled={disabled}
            reduceMotion={reduceMotion}
            columnsClass="grid-cols-1"
            onSelect={(selectedOrderKey) =>
              onChange({
                ...sim,
                selectedOrderKey,
              } as unknown as Record<string, unknown>)
            }
          />

          {sim.selectedOrderKey && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 text-sm text-violet-950">
              {sim.selectedOrderKey === 'mul_then_add' ? (
                <p>
                  <span className="font-bold">Langkahmu:</span> hitung dulu bagian di dalam tanda kurung (
                  <span className="font-bold tabular-nums">8 × 3</span>), baru jumlahkan dengan{' '}
                  <span className="font-bold tabular-nums">12</span>.
                </p>
              ) : (
                <p>
                  <span className="font-bold">Coba perhatikan:</span> pada operasi campuran tanpa tanda kurung,
                  perkalian dan pembagian memiliki kedudukan lebih tinggi dari penjumlahan dan pengurangan.
                </p>
              )}
            </div>
          )}

          <IdNumberUnitInput
            id="nl-order-answer"
            label="Hasil dari 12 + 8 × 3"
            value={sim.answerValue}
            unit="satuan"
            maxDecimals={0}
            placeholder="Tulis angka hasil"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({
                ...sim,
                answerValue,
              } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'flowchart' && (
        <>
          <MeasurementReadoutCard
            title="Alur Operasi Beruntun"
            valueText={String(flowValue)}
            unit="satuan"
            subtitle={`Langkah aktif: ${sim.flowchartStep} dari 3${sim.flowchartDone ? ' — Alur selesai!' : ''}`}
            statusBadge={sim.flowchartDone ? { label: 'Semua langkah dilewati', tone: 'good' } : undefined}
            actions={
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={disabled || sim.flowchartStep >= 3}
                  onClick={() => {
                    const nextStep = Math.min(3, sim.flowchartStep + 1);
                    onChange({
                      ...sim,
                      flowchartStep: nextStep,
                      flowchartDone: nextStep >= 3,
                    } as unknown as Record<string, unknown>);
                  }}
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer disabled:opacity-50"
                >
                  <span>Lanjut Langkah</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      flowchartStep: 0,
                      flowchartDone: false,
                      answerValue: null,
                    } as unknown as Record<string, unknown>)
                  }
                  className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="list" aria-label="Diagram alir operasi">
            {FLOWCHART_NODES.map((node) => {
              const unlocked = sim.flowchartStep >= node.step;
              const current = sim.flowchartStep === node.step;
              return (
                <div
                  key={node.step}
                  role="listitem"
                  className={`rounded-2xl border-2 p-3 text-center ${motionClass} ${
                    current
                      ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                      : unlocked
                        ? 'bg-violet-50 border-violet-300 text-violet-950'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <p className="text-[11px] font-bold">{node.title}</p>
                  <p className="font-display text-2xl font-bold tabular-nums my-1">{node.badge}</p>
                  <p className="text-[11px] font-medium opacity-90">{node.desc}</p>
                  {unlocked && (
                    <p
                      className={`mt-2 text-xs font-bold tabular-nums rounded-lg py-1 ${
                        current ? 'bg-white/20 text-white' : 'bg-white text-violet-800 border border-violet-200'
                      }`}
                    >
                      Nilai: {computeFlowchartValue(node.step)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <IdNumberUnitInput
            id="nl-flow-answer"
            label="Bilangan akhir setelah seluruh alur selesai"
            value={sim.answerValue}
            unit="satuan"
            maxDecimals={0}
            placeholder="Tulis bilangan akhir"
            disabled={disabled}
            onValueChange={(answerValue) =>
              onChange({
                ...sim,
                answerValue,
              } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}
    </div>
  );
}
