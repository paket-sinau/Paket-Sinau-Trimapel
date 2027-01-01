import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  BUTTERFLY_SHUFFLED_ORDER,
  BUTTERFLY_STAGES,
  GRASSHOPPER_STAGES,
  normalizeLifeCycleState,
} from '../../utils/virtualLabWave6';
import { toggleOrderCard } from '../../utils/virtualLabWave5';
import {
  IpasChoiceCards,
  IpasReadoutBanner,
  OrderedSequenceBuilder,
} from './familyEHPrimitives';
import { CycleStepPlayer } from './familyFPrimitives';

const METAMORPHOSIS_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'belalang', label: 'Belalang (tidak mengalami tahap kepompong)' },
  { key: 'kupu_kupu', label: 'Kupu-kupu (mengalami tahap kepompong)' },
  { key: 'keduanya_sama', label: 'Keduanya sama-sama punya kepompong' },
];

const PRESERVE_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'jaga_tanaman_dan_kupu', label: 'Menjaga tanaman tempat kupu-kupu bertelur dan tidak menangkap kupu-kupu' },
  { key: 'tebang_tanaman', label: 'Menebang semua tanaman berbunga di halaman' },
  { key: 'tangkap_ulat', label: 'Menangkap semua kupu-kupu untuk koleksi kotak' },
];

export function LifeCycleLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeLifeCycleState(state);

  return (
    <div className="space-y-4">
      {sim.mode === 'butterfly_cycle' && (
        <>
          <CycleStepPlayer
            title="Daur Hidup Kupu-kupu (Metamorfosis Sempurna)"
            stages={BUTTERFLY_STAGES}
            currentStep={sim.butterflyStep}
            completed={sim.cycleCompleted}
            disabled={disabled}
            reduceMotion={reduceMotion}
            onNext={() => {
              const nextStep = Math.min(3, sim.butterflyStep + 1);
              onChange({
                ...sim,
                butterflyStep: nextStep,
                cycleCompleted: nextStep >= 3,
              } as unknown as Record<string, unknown>);
            }}
            onReset={() =>
              onChange({
                ...sim,
                butterflyStep: 0,
                cycleCompleted: false,
                orderedKeys: [],
              } as unknown as Record<string, unknown>)
            }
          />

          <OrderedSequenceBuilder
            label="Sesudah menjalankan seluruh tahap, urutkan daur hidup kupu-kupu"
            cards={BUTTERFLY_SHUFFLED_ORDER}
            orderedKeys={sim.orderedKeys}
            disabled={disabled}
            onToggleCard={(key) =>
              onChange({
                ...sim,
                orderedKeys: toggleOrderCard(sim.orderedKeys, key, 4),
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({ ...sim, orderedKeys: [] } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'grasshopper_cycle' && (
        <>
          <CycleStepPlayer
            title="Daur Hidup Belalang (Metamorfosis Tidak Sempurna)"
            stages={GRASSHOPPER_STAGES}
            currentStep={sim.grasshopperStep}
            completed={sim.cycleCompleted}
            disabled={disabled}
            reduceMotion={reduceMotion}
            onNext={() => {
              const nextStep = Math.min(2, sim.grasshopperStep + 1);
              onChange({
                ...sim,
                grasshopperStep: nextStep,
                cycleCompleted: nextStep >= 2,
              } as unknown as Record<string, unknown>);
            }}
            onReset={() =>
              onChange({
                ...sim,
                grasshopperStep: 0,
                cycleCompleted: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
              <p className="font-bold text-teal-900">Kupu-kupu (4 tahap)</p>
              <p className="text-slate-700 mt-0.5">Telur → Ulat → <span className="font-bold">Kepompong</span> → Kupu-kupu dewasa</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <p className="font-bold text-amber-900">Belalang (3 tahap)</p>
              <p className="text-slate-700 mt-0.5">Telur → Belalang muda → Belalang dewasa <span className="font-bold">(tanpa kepompong)</span></p>
            </div>
          </div>

          <IpasChoiceCards
            label="Hewan manakah yang mengalami metamorfosis tidak sempurna?"
            options={METAMORPHOSIS_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'preserve_butterfly' && (
        <>
          <IpasReadoutBanner
            title="Menjaga Kelestarian Daur Hidup"
            valueText="Kupu-kupu & Tanaman"
            subtitle="Setiap tahap daur hidup kupu-kupu membutuhkan daun tanaman sebagai tempat bertelur dan makanan ulat."
          />

          <IpasChoiceCards
            label="Upaya apa yang menjaga daur hidup kupu-kupu tetap berjalan?"
            options={PRESERVE_CHOICES}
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
