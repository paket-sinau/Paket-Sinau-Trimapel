import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  BOTTLE_ITEMS,
  BOTTLE_SOUND_TEXT,
  LIGHT_MATERIALS,
  LIGHT_MATERIAL_RESULT,
  normalizeLightSoundState,
  toggleOrderCard,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  IpasReadoutBanner,
  OrderedSequenceBuilder,
} from './familyEHPrimitives';

const MATERIAL_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'kaca_bening', label: 'Kaca bening' },
  { key: 'karton', label: 'Karton tebal' },
  { key: 'kaca_buram', label: 'Kaca buram' },
];

const REFRACTION_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'pembiasan_cahaya', label: 'Cahaya dibiaskan saat berpindah dari air ke udara' },
  { key: 'pemantulan_cahaya', label: 'Cahaya tidak bisa menembus air jernih' },
  { key: 'pensil_patah_asli', label: 'Pensil benar-benar patah saat terkena air' },
];

export function LightSoundLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeLightSoundState(state);
  const matResult = LIGHT_MATERIAL_RESULT[sim.activeMaterial] ?? LIGHT_MATERIAL_RESULT.kaca_bening;
  const allMatsTested = LIGHT_MATERIALS.every((m) => sim.testedMaterials.includes(m.key));
  const motionCls = reduceMotion ? '' : 'transition-opacity duration-300';

  return (
    <div className="space-y-4">
      {sim.mode === 'flashlight_materials' && (
        <>
          <IpasReadoutBanner
            title="Uji Senter pada 3 Benda"
            valueText={allMatsTested ? 'Ketiga benda sudah diuji!' : `Uji: ${sim.testedMaterials.length}/3 benda`}
            subtitle="Arahkan senter ke kaca bening, karton tebal, dan kaca buram."
            statusBadge={allMatsTested ? { label: 'Lengkap 3/3', tone: 'good' } : { label: 'Uji ketiganya', tone: 'teal' }}
          />

          <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Pilih benda di depan senter">
            {LIGHT_MATERIALS.map((mat) => {
              const active = sim.activeMaterial === mat.key;
              const done = sim.testedMaterials.includes(mat.key);
              return (
                <button
                  key={mat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      activeMaterial: mat.key,
                      simulationRun: false,
                    } as unknown as Record<string, unknown>)
                  }
                  className={`min-h-[48px] px-2.5 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                    active
                      ? 'bg-teal-600 border-teal-700 text-white'
                      : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                  }`}
                >
                  {mat.label} {done ? '✓' : ''}
                </button>
              );
            })}
          </div>

          <CauseEffectStage
            stageLabel={`Senter → ${LIGHT_MATERIALS.find((m) => m.key === sim.activeMaterial)?.label ?? ''}`}
            runLabel="Nyalakan Senter"
            disabled={disabled}
            observationText={
              sim.simulationRun
                ? matResult.summary
                : 'Tekan Nyalakan Senter untuk menguji apakah cahaya menembus benda ini.'
            }
            onRun={() => {
              const nextTested = sim.testedMaterials.includes(sim.activeMaterial)
                ? sim.testedMaterials
                : [...sim.testedMaterials, sim.activeMaterial];
              onChange({
                ...sim,
                testedMaterials: nextTested,
                simulationRun: true,
              } as unknown as Record<string, unknown>);
            }}
            onReset={() =>
              onChange({
                ...sim,
                testedMaterials: [],
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <svg viewBox="0 0 440 100" className="w-full h-auto select-none" role="img" aria-label={`Cahaya menembus ${matResult.passPercent} persen`}>
              {/* Flashlight */}
              <rect x={24} y={36} width={62} height={28} rx={6} fill="#334155" />
              <rect x={84} y={30} width={14} height={40} rx={3} fill="#0f766e" />
              {/* Beam before material */}
              {sim.simulationRun && (
                <polygon points="98,34 216,22 216,78 98,66" fill="#fde047" opacity={0.75} className={motionCls} />
              )}
              {/* Material slab */}
              <rect
                x={216}
                y={14}
                width={18}
                height={72}
                rx={4}
                fill={sim.activeMaterial === 'karton' ? '#92400e' : sim.activeMaterial === 'kaca_buram' ? '#cbd5e1' : '#cffafe'}
                stroke="#0f766e"
                strokeWidth={2}
              />
              {/* Beam after material */}
              {sim.simulationRun && matResult.passPercent > 0 && (
                <polygon
                  points="234,24 410,16 410,84 234,76"
                  fill="#fde047"
                  opacity={matResult.passPercent / 115}
                  className={motionCls}
                />
              )}
              {sim.simulationRun && matResult.passPercent === 0 && (
                <rect x={236} y={20} width={160} height={60} rx={6} fill="#1e293b" opacity={0.2} />
              )}
            </svg>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Benda mana yang ditembus cahaya dengan jelas?"
            options={MATERIAL_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'bottle_pitch_order' && (
        <>
          <IpasReadoutBanner
            title="Percobaan Botol Nada (Ditiup)"
            valueText={`Ditiup: ${sim.testedBottles.length}/3 botol`}
            subtitle="Ketuk setiap botol untuk meniupnya, lalu urutkan dari nada paling rendah ke paling tinggi."
          />

          <div className="grid grid-cols-3 gap-2.5">
            {BOTTLE_ITEMS.map((bot) => {
              const info = BOTTLE_SOUND_TEXT[bot.key];
              const tried = sim.testedBottles.includes(bot.key);
              return (
                <button
                  key={bot.key}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    const nextTried = tried ? sim.testedBottles : [...sim.testedBottles, bot.key];
                    onChange({
                      ...sim,
                      testedBottles: nextTried,
                      simulationRun: true,
                    } as unknown as Record<string, unknown>);
                  }}
                  className={`rounded-2xl border-2 p-3 flex flex-col items-center gap-2 cursor-pointer min-h-[128px] ${
                    tried ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white hover:bg-teal-50/60'
                  }`}
                >
                  <div className="w-10 h-16 rounded-b-xl rounded-t-md border-2 border-teal-700 bg-white relative overflow-hidden">
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-cyan-400"
                      style={{ height: `${info.fillPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-900 text-center">{bot.label}</span>
                  <span className="text-[10px] font-semibold text-teal-800 text-center">
                    {tried ? info.pitchLabel : 'Ketuk untuk tiup'}
                  </span>
                </button>
              );
            })}
          </div>

          <OrderedSequenceBuilder
            label="Urutkan dari nada paling RENDAH ke paling TINGGI saat ditiup"
            cards={BOTTLE_ITEMS}
            orderedKeys={sim.orderedKeys}
            disabled={disabled}
            onToggleCard={(key) =>
              onChange({
                ...sim,
                orderedKeys: toggleOrderCard(sim.orderedKeys, key, 3),
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                orderedKeys: [],
              } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'pencil_refraction' && (
        <>
          <CauseEffectStage
            stageLabel="Pensil di Dalam Gelas Berisi Air"
            runLabel={sim.simulationRun ? 'Sudah Diamati' : 'Celupkan Pensil'}
            disabled={disabled}
            observationText={
              sim.simulationRun
                ? 'Saat berada di dalam air, pensil tampak seolah-olah patah atau bengkok di permukaan air.'
                : 'Tekan tombol Celupkan Pensil untuk mengamati peristiwa pembiasan cahaya.'
            }
            onRun={() =>
              onChange({
                ...sim,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <svg viewBox="0 0 360 130" className="w-full h-auto select-none" role="img" aria-label={sim.simulationRun ? 'Pensil tampak patah di permukaan air' : 'Gelas air siap dicelupi pensil'}>
              {/* Glass */}
              <rect x={125} y={24} width={110} height={92} rx={8} fill="#ecfeff" stroke="#0f766e" strokeWidth={3} />
              {/* Water */}
              <rect x={127} y={60} width={106} height={54} rx={5} fill="#67e8f9" opacity={0.7} />
              {/* Pencil */}
              {sim.simulationRun ? (
                <g>
                  <line x1={155} y1={12} x2={176} y2={60} stroke="#f59e0b" strokeWidth={8} strokeLinecap="round" />
                  <line x1={188} y1={60} x2={208} y2={110} stroke="#d97706" strokeWidth={8} strokeLinecap="round" />
                </g>
              ) : (
                <line x1={260} y1={24} x2={282} y2={106} stroke="#f59e0b" strokeWidth={8} strokeLinecap="round" />
              )}
            </svg>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Mengapa pensil di dalam gelas berisi air tampak patah?"
            options={REFRACTION_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}
    </div>
  );
}
