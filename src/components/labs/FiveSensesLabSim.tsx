import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  SEEING_PATH_CARDS,
  SENSES_BUCKETS,
  SENSES_STIMULUS_CARDS,
  normalizeFiveSensesState,
  toggleOrderCard,
} from '../../utils/virtualLabWave5';
import {
  IpasChoiceCards,
  IpasReadoutBanner,
  OrderedSequenceBuilder,
  TapOrSortCardBoard,
} from './familyEHPrimitives';

const GLASSES_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'mata_jelas', label: 'Mata — membantu melihat benda dengan jelas' },
  { key: 'telinga_jelas', label: 'Telinga — membantu mendengar bunyi lebih keras' },
  { key: 'hidung_jelas', label: 'Hidung — membantu mencium bau lebih tajam' },
];

export function FiveSensesLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeFiveSensesState(state);

  return (
    <div className="space-y-4">
      {sim.mode === 'senses_match' && (
        <TapOrSortCardBoard
          boardLabel="Pasangkan 5 rangsangan ke indra yang menerimanya"
          cards={SENSES_STIMULUS_CARDS}
          buckets={SENSES_BUCKETS}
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

      {sim.mode === 'seeing_path' && (
        <OrderedSequenceBuilder
          label="Urutkan jalur rangsangan cahaya saat kita melihat benda"
          cards={SEEING_PATH_CARDS}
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
      )}

      {sim.mode === 'glasses_help' && (
        <>
          <IpasReadoutBanner
            title="Alat Bantu Indra"
            valueText="Kacamata"
            subtitle="Kacamata memiliki lensa yang membantu memfokuskan cahaya tepat ke bagian dalam indra penglihatan."
          />

          <IpasChoiceCards
            label="Kacamata membantu indra apa dan mengapa?"
            options={GLASSES_CHOICES}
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
