import { CheckCircle2, Droplets, RotateCcw } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  generateScaleTicks,
  normalizeCylinderState,
  pourComparisonContainer,
  pourCylinderStep,
  setCylinderVolume,
} from '../../utils/virtualLabWave2';
import {
  ChoiceCardGrid,
  DragSliderBar,
  IdNumberUnitInput,
  MeasurementReadoutCard,
} from './familyCPrimitives';

const DEFAULT_CONTAINER_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'A', label: 'Wadah A' },
  { key: 'B', label: 'Wadah B' },
];

export function GraduatedCylinderLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeCylinderState(state);
  const motionClass = reduceMotion ? '' : 'transition-all duration-150 ease-out';

  const cylTop = 24;
  const cylBottom = 224;
  const cylHeight = cylBottom - cylTop;
  const fillRatio = sim.maxVolumeMl > 0 ? Math.max(0, Math.min(1, sim.volumeMl / sim.maxVolumeMl)) : 0;
  const liquidTopY = cylBottom - fillRatio * cylHeight;
  const majorStep = sim.maxVolumeMl <= 500 ? 100 : 200;
  const stepMl = sim.maxVolumeMl <= 500 ? 25 : 50;
  const majorEvery = Math.round(majorStep / stepMl);
  const ticks = generateScaleTicks(0, sim.maxVolumeMl, stepMl, majorEvery, 2, (v) => String(v));
  const containerChoices = choices.length > 0 ? choices : DEFAULT_CONTAINER_CHOICES;

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={
          sim.mode === 'read'
            ? 'Amati Meniskus di Gelas Ukur'
            : sim.mode === 'compare_containers'
              ? 'Bukti Tuang Wadah A & B'
              : 'Permukaan Cairan di Gelas Ukur'
        }
        valueText={sim.mode === 'read' ? 'Baca skala' : formatIdNumber(sim.volumeMl, 0)}
        unit={sim.mode === 'read' ? '' : 'ml'}
        subtitle={
          sim.mode === 'read'
            ? 'Perhatikan garis putus-putus sejajar bagian bawah cekungan air (meniskus), lalu tulis bacaan volumenya.'
            : sim.mode === 'compare_containers'
              ? 'Tuang isi Wadah A dan Wadah B ke gelas ukur untuk membuktikan mana yang lebih banyak.'
              : 'Tuang cairan bertahap atau geser tinggi permukaan sampai sejajar angka target.'
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* SVG Graduated Cylinder */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 flex justify-center">
          <svg
            viewBox="0 0 220 256"
            className="w-full max-w-[220px] h-auto select-none"
            role="img"
            aria-label={
              sim.mode === 'read'
                ? 'Gelas ukur berisi cairan yang harus dibaca volumenya dari garis meniskus'
                : `Gelas ukur berisi ${formatIdNumber(sim.volumeMl, 0)} ml dari maksimum ${sim.maxVolumeMl} ml`
            }
          >
            {/* Cylinder glass interior */}
            <rect x={68} y={cylTop} width={88} height={cylHeight} rx={4} fill="#f8fafc" stroke="#475569" strokeWidth={2.5} />

            {/* Liquid fill */}
            {fillRatio > 0 && (
              <g>
                <rect
                  x={70}
                  y={liquidTopY}
                  width={84}
                  height={Math.max(0, cylBottom - liquidTopY)}
                  fill="#8b5cf6"
                  fillOpacity={0.38}
                  className={motionClass}
                />
                {/* Meniscus curve */}
                <path
                  d={`M 70 ${liquidTopY - 2} Q 112 ${liquidTopY + 5} 154 ${liquidTopY - 2}`}
                  fill="none"
                  stroke="#6d28d9"
                  strokeWidth={2.5}
                />
                {/* Eye-level dashed guide line */}
                <line
                  x1={40}
                  y1={liquidTopY + 1}
                  x2={178}
                  y2={liquidTopY + 1}
                  stroke="#7c3aed"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <polygon points={`36,${liquidTopY + 1} 45,${liquidTopY - 4} 45,${liquidTopY + 6}`} fill="#7c3aed" />
              </g>
            )}

            {/* Tick marks */}
            {ticks.map((tick) => {
              const ty = cylBottom - tick.ratio * cylHeight;
              const tw = tick.major ? 22 : tick.mid ? 14 : 8;
              return (
                <g key={tick.value}>
                  <line
                    x1={156 - tw}
                    y1={ty}
                    x2={156}
                    y2={ty}
                    stroke={tick.major ? '#1e293b' : '#64748b'}
                    strokeWidth={tick.major ? 2 : 1}
                  />
                  {tick.label !== null && (
                    <text
                      x={164}
                      y={ty + 4}
                      className="fill-slate-800 font-bold text-[11px] tabular-nums"
                    >
                      {tick.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Base stand */}
            <rect x={48} y={cylBottom} width={128} height={12} rx={6} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
            <text x={112} y={248} textAnchor="middle" className="fill-violet-700 font-bold text-[11px]">
              Skala gelas ukur (ml)
            </text>
          </svg>
        </div>

        {/* Mode-specific controls */}
        <div className="md:col-span-7 space-y-4">
          {sim.mode === 'pour' && (
            <>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">Tuang air bertahap</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: '+100 ml', delta: 100 },
                    { label: '+50 ml', delta: 50 },
                    { label: '+10 ml', delta: 10 },
                    { label: '−10 ml', delta: -10 },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      disabled={disabled}
                      onClick={() => onChange(pourCylinderStep(sim, btn.delta) as unknown as Record<string, unknown>)}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer disabled:opacity-50 ${
                        btn.delta > 0
                          ? 'bg-violet-600 border-violet-700 text-white hover:bg-violet-700'
                          : 'bg-white border-violet-300 text-violet-800 hover:bg-violet-50'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <DragSliderBar
                id="cylinder-volume-slider"
                label="Atur tinggi permukaan cairan"
                value={sim.volumeMl}
                min={0}
                max={sim.maxVolumeMl}
                step={5}
                valueLabel={`${formatIdNumber(sim.volumeMl, 0)} ml`}
                disabled={disabled}
                onChange={(val) => onChange(setCylinderVolume(sim, val) as unknown as Record<string, unknown>)}
              />

              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(setCylinderVolume(sim, 0) as unknown as Record<string, unknown>)}
                className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Kosongkan gelas</span>
              </button>
            </>
          )}

          {sim.mode === 'read' && (
            <IdNumberUnitInput
              id="cylinder-read-answer"
              label="Berapa volume cairan di dalam gelas ukur?"
              value={sim.answerValue}
              unit="ml"
              placeholder="Contoh: 350"
              maxDecimals={0}
              disabled={disabled}
              helperText="Baca angka pada skala tepat di garis panah ungu."
              onValueChange={(nextVal) =>
                onChange({
                  ...sim,
                  answerValue: nextVal,
                } as unknown as Record<string, unknown>)
              }
            />
          )}

          {sim.mode === 'compare_containers' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['A', 'B'] as const).map((key) => {
                  const poured = key === 'A' ? sim.pouredA : sim.pouredB;
                  const active = sim.activeContainer === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onChange(pourComparisonContainer(sim, key) as unknown as Record<string, unknown>)
                      }
                      className={`min-h-[60px] p-3.5 rounded-2xl border-2 text-left cursor-pointer disabled:opacity-50 ${
                        active
                          ? 'bg-violet-600 border-violet-700 text-white'
                          : 'bg-white border-violet-200 text-slate-900 hover:bg-violet-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                          <Droplets className="w-4 h-4" aria-hidden="true" />
                          Tuang Wadah {key}
                        </span>
                        {poured && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                              active ? 'text-emerald-200' : 'text-emerald-700'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Sudah diukur
                          </span>
                        )}
                      </div>
                      <p className={`text-[11px] mt-1 ${active ? 'text-violet-100' : 'text-slate-500'}`}>
                        {poured ? `Terbaca ${formatIdNumber(key === 'A' ? sim.containerAMl : sim.containerBMl, 0)} ml di gelas ukur` : 'Ketuk untuk menuang ke gelas ukur'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <ChoiceCardGrid
                label="Wadah mana yang berisi cairan lebih banyak?"
                options={containerChoices}
                selectedKey={sim.selectedChoiceKey}
                disabled={disabled}
                reduceMotion={reduceMotion}
                onSelect={(key) =>
                  onChange({
                    ...sim,
                    selectedChoiceKey: key,
                  } as unknown as Record<string, unknown>)
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
