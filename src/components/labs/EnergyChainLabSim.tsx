import { Zap } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  ENERGY_DEVICES,
  ENERGY_FLOW_DESCRIPTION,
  normalizeEnergyChainState,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
} from './familyEHPrimitives';

const LAMP_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'listrik_ke_cahaya', label: 'Energi listrik menjadi energi cahaya' },
  { key: 'cahaya_ke_gerak', label: 'Energi cahaya menjadi energi gerak' },
  { key: 'panas_ke_bunyi', label: 'Energi panas menjadi energi bunyi' },
];

const FAN_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'kipas_angin', label: 'Kipas angin' },
  { key: 'setrika', label: 'Setrika' },
  { key: 'lampu', label: 'Lampu' },
];

const BATTERY_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'energi_listrik', label: 'Energi listrik' },
  { key: 'energi_gerak', label: 'Energi gerak' },
  { key: 'energi_bunyi', label: 'Energi bunyi' },
];

export function EnergyChainLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeEnergyChainState(state);
  const flowInfo = sim.selectedDevice ? ENERGY_FLOW_DESCRIPTION[sim.selectedDevice] : null;
  const motionCls = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  const choices =
    sim.mode === 'fan_circuit'
      ? FAN_CHOICES
      : sim.mode === 'battery_first'
        ? BATTERY_CHOICES
        : LAMP_CHOICES;

  const questionLabel =
    sim.mode === 'fan_circuit'
      ? 'Alat mana yang mengubah energi listrik menjadi energi gerak?'
      : sim.mode === 'battery_first'
        ? 'Pada senter, energi kimia di dalam baterai berubah menjadi energi apa lebih dulu?'
        : 'Perubahan energi apa yang terjadi saat lampu menyala?';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-700">
          {sim.mode === 'battery_first'
            ? 'Pilih sumber baterai untuk dihubungkan ke rangkaian senter:'
            : 'Pilih alat yang ingin kamu rangkai ke sumber listrik:'}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan alat listrik">
          {ENERGY_DEVICES.map((dev) => {
            const active = sim.selectedDevice === dev.key;
            return (
              <button
                key={dev.key}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...sim,
                    selectedDevice: dev.key,
                    simulationRun: false,
                  } as unknown as Record<string, unknown>)
                }
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                  active
                    ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                    : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                }`}
              >
                {dev.label}
              </button>
            );
          })}
        </div>
      </div>

      <CauseEffectStage
        stageLabel="Rangkaian Aliran Energi"
        runLabel="Jalankan Aliran"
        runDisabled={!sim.selectedDevice}
        disabled={disabled}
        observationText={
          sim.simulationRun && flowInfo
            ? `Aliran aktif: ${flowInfo.from} → ${flowInfo.to}. ${flowInfo.summary}`
            : sim.selectedDevice
              ? `Alat terpasang: ${ENERGY_DEVICES.find((d) => d.key === sim.selectedDevice)?.label}. Tekan Jalankan Aliran untuk melihat perubahan energinya.`
              : 'Pilih satu alat di atas lalu tekan Jalankan Aliran.'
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
            selectedDevice: null,
            simulationRun: false,
            selectedChoiceKey: null,
          } as unknown as Record<string, unknown>)
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3 py-3">
          {/* Source box */}
          <div className="rounded-2xl border-2 border-teal-700 bg-teal-600 text-white px-4 py-3 text-center min-w-[116px]">
            <Zap className="w-5 h-5 mx-auto mb-1" aria-hidden="true" />
            <p className="text-xs font-bold">{sim.selectedDevice === 'baterai' ? 'Baterai (Kimia)' : 'Sumber Listrik'}</p>
          </div>

          {/* Wire / Flow arrow */}
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className={`h-1.5 w-8 sm:w-12 rounded-full ${sim.simulationRun ? 'bg-amber-400' : 'bg-slate-300'} ${motionCls}`} />
            <span className={`text-lg font-bold ${sim.simulationRun ? 'text-amber-600' : 'text-slate-400'}`}>→</span>
          </div>

          {/* Target device */}
          <div
            className={`rounded-2xl border-2 px-4 py-3 text-center min-w-[130px] ${motionCls} ${
              sim.simulationRun && sim.selectedDevice
                ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm'
                : 'border-slate-300 bg-white text-slate-600'
            }`}
          >
            <p className="font-display text-sm font-bold">
              {sim.selectedDevice
                ? ENERGY_DEVICES.find((d) => d.key === sim.selectedDevice)?.label
                : 'Belum dipasang'}
            </p>
            <p className="text-[11px] font-semibold mt-0.5">
              {sim.simulationRun && flowInfo ? `Hasil: ${flowInfo.to}` : 'Siap dirangkai'}
            </p>
          </div>
        </div>
      </CauseEffectStage>

      <IpasChoiceCards
        label={questionLabel}
        options={choices}
        selectedKey={sim.selectedChoiceKey}
        disabled={disabled}
        onSelect={(selectedChoiceKey) =>
          onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
        }
      />
    </div>
  );
}
