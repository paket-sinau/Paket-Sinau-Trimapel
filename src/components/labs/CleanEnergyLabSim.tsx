import { Lightbulb, Waves } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  ENERGY_SAVING_CARDS,
  ENERGY_SOURCE_BUCKETS,
  ENERGY_SOURCE_CARDS,
  POWER_PLANTS,
  normalizeCleanEnergyState,
  toggleMultiSelectCard,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  MultiSelectCardGrid,
  TapOrSortCardBoard,
} from './familyEHPrimitives';

const PLANT_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'plta', label: 'Pembangkit listrik tenaga air (PLTA)' },
  { key: 'plts', label: 'Pembangkit listrik tenaga surya (PLTS)' },
  { key: 'pltb', label: 'Pembangkit listrik tenaga angin (PLTB)' },
];

export function CleanEnergyLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeCleanEnergyState(state);
  const motionCls = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  return (
    <div className="space-y-4">
      {sim.mode === 'choose_plant' && (
        <>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Desa berada di dekat aliran sungai yang deras. Pilih pembangkit untuk dipasang:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {POWER_PLANTS.map((plant) => {
                const active = sim.selectedPlant === plant.key;
                return (
                  <button
                    key={plant.key}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() =>
                      onChange({
                        ...sim,
                        selectedPlant: plant.key,
                        simulationRun: false,
                        selectedChoiceKey: plant.key === 'plta' || plant.key === 'plts' || plant.key === 'pltb' ? plant.key : sim.selectedChoiceKey,
                      } as unknown as Record<string, unknown>)
                    }
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer ${
                      active
                        ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                        : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                    }`}
                  >
                    {plant.label}
                  </button>
                );
              })}
            </div>
          </div>

          <CauseEffectStage
            stageLabel="Desa di Dekat Sungai Deras"
            runLabel="Pasang & Nyalakan Desa"
            runDisabled={!sim.selectedPlant}
            disabled={disabled}
            observationText={
              sim.simulationRun && sim.selectedPlant === 'plta'
                ? 'Turbin air berputar kencang oleh aliran sungai deras — seluruh rumah desa menyala terang dengan energi bersih!'
                : sim.simulationRun && sim.selectedPlant
                  ? 'Sumber daya desa didominasi sungai deras, sehingga pembangkit ini kurang optimal dibanding tenaga air.'
                  : 'Pilih pembangkit di atas lalu tekan Pasang & Nyalakan Desa.'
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
                selectedPlant: null,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <div className="flex flex-wrap items-center justify-around gap-3 py-3">
              <div className="rounded-xl bg-cyan-50 border border-cyan-300 px-4 py-3 flex items-center gap-2 text-cyan-900">
                <Waves className="w-6 h-6 text-cyan-600" aria-hidden="true" />
                <span className="text-xs font-bold">Sungai Deras</span>
              </div>
              <div
                className={`rounded-xl border-2 px-4 py-3 flex items-center gap-2 ${motionCls} ${
                  sim.simulationRun && sim.selectedPlant === 'plta'
                    ? 'bg-amber-100 border-amber-500 text-amber-950'
                    : 'bg-white border-slate-300 text-slate-600'
                }`}
              >
                <Lightbulb
                  className={`w-6 h-6 ${sim.simulationRun && sim.selectedPlant === 'plta' ? 'text-amber-500' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold">
                  {sim.simulationRun && sim.selectedPlant === 'plta'
                    ? 'Lampu Desa Menyala Terang!'
                    : sim.simulationRun
                      ? 'Listrik Kurang Optimal'
                      : 'Menunggu Pembangkit'}
                </span>
              </div>
            </div>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Pembangkit apa yang paling cocok dipasang untuk desa dekat sungai deras?"
            options={PLANT_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'energy_source_match' && (
        <TapOrSortCardBoard
          boardLabel="Pasangkan alat pembangkit energi alternatif dengan sumber energinya"
          cards={ENERGY_SOURCE_CARDS}
          buckets={ENERGY_SOURCE_BUCKETS}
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

      {sim.mode === 'energy_saving_pick' && (
        <MultiSelectCardGrid
          label="Pilih tepat 3 tindakan hemat energi di rumah dari 6 kartu berikut"
          cards={ENERGY_SAVING_CARDS}
          selectedKeys={sim.selectedCards}
          maxPick={3}
          disabled={disabled}
          onToggle={(key) =>
            onChange({
              ...sim,
              selectedCards: toggleMultiSelectCard(sim.selectedCards, key, 3),
            } as unknown as Record<string, unknown>)
          }
        />
      )}
    </div>
  );
}
