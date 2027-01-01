import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  FOOD_CHAIN_CARDS,
  SYMBIOSIS_BUCKETS,
  SYMBIOSIS_CARDS,
  computeFoodChainPopulations,
  normalizeFoodChainState,
  toggleOrderCard,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  OrderedSequenceBuilder,
  TapOrSortCardBoard,
} from './familyEHPrimitives';

const PREDATOR_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'katak_bertambah', label: 'Populasi katak bertambah, karena pemangsanya hilang' },
  { key: 'katak_punah', label: 'Populasi katak langsung punah semua' },
  { key: 'katak_tetap', label: 'Populasi katak tidak berubah sama sekali' },
];

export function FoodChainLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeFoodChainState(state);
  const pop = computeFoodChainPopulations(sim.removedComponent, sim.simulationRun);
  const motionCls = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  const popRows = [
    { key: 'padi', label: 'Padi', value: pop.padi },
    { key: 'belalang', label: 'Belalang', value: pop.belalang },
    { key: 'katak', label: 'Katak', value: pop.katak },
    { key: 'ular', label: 'Ular', value: pop.ular },
  ];

  return (
    <div className="space-y-4">
      {sim.mode === 'chain_order' && (
        <OrderedSequenceBuilder
          label="Susun rantai makanan sawah dari produsen sampai pemuncak"
          cards={FOOD_CHAIN_CARDS}
          orderedKeys={sim.orderedKeys}
          disabled={disabled}
          onToggleCard={(key) =>
            onChange({
              ...sim,
              orderedKeys: toggleOrderCard(sim.orderedKeys, key, 4),
            } as unknown as Record<string, unknown>)
          }
          onReset={() =>
            onChange({
              ...sim,
              orderedKeys: [],
            } as unknown as Record<string, unknown>)
          }
        />
      )}

      {sim.mode === 'remove_predator' && (
        <>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Ketuk satu makhluk hidup untuk menghilangkannya dari rantai makanan:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {popRows.map((item) => {
                const removed = sim.removedComponent === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={disabled}
                    aria-pressed={removed}
                    onClick={() =>
                      onChange({
                        ...sim,
                        removedComponent: removed ? null : item.key,
                        simulationRun: false,
                      } as unknown as Record<string, unknown>)
                    }
                    className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                      removed
                        ? 'bg-rose-600 border-rose-700 text-white'
                        : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                    }`}
                  >
                    {removed ? `✕ ${item.label}` : item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <CauseEffectStage
            stageLabel="Perubahan Populasi Ekosistem Sawah"
            runLabel="Jalankan Simulasi"
            runDisabled={!sim.removedComponent}
            disabled={disabled}
            observationText={pop.summary}
            onRun={() =>
              onChange({
                ...sim,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                removedComponent: null,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <div className="space-y-2.5">
              {popRows.map((row) => (
                <div key={row.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{row.label}</span>
                    <span className="tabular-nums text-teal-800">{row.value}%</span>
                  </div>
                  <div className="w-full h-4 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.value === 0 ? 'bg-rose-400' : row.value >= 80 ? 'bg-emerald-500' : 'bg-teal-600'} ${motionCls}`}
                      style={{ width: `${row.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Jika ular dihilangkan dari rantai makanan, bagaimana populasi katak?"
            options={PREDATOR_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'symbiosis_match' && (
        <TapOrSortCardBoard
          boardLabel="Pasangkan setiap contoh simbiosis ke jenis yang tepat"
          cards={SYMBIOSIS_CARDS}
          buckets={SYMBIOSIS_BUCKETS}
          assignments={sim.assignments}
          disabled={disabled}
          onAssign={(cardKey, bucketKey) => {
            const next = { ...sim.assignments };
            if (!bucketKey) delete next[cardKey];
            else next[cardKey] = bucketKey;
            onChange({ ...sim, assignments: next } as unknown as Record<string, unknown>);
          }}
          onReset={() =>
            onChange({ ...sim, assignments: {} } as unknown as Record<string, unknown>)
          }
        />
      )}
    </div>
  );
}
