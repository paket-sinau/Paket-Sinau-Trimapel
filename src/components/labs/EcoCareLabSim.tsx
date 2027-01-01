import { Trees } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  CONSERVATION_BUCKETS,
  CONSERVATION_CARDS,
  WASTE_3R_BUCKETS,
  WASTE_3R_CARDS,
  normalizeEcoCareState,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  TapOrSortCardBoard,
} from './familyEHPrimitives';

const MANGROVE_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'tanam_bakau', label: 'Menanam kembali pohon bakau di pantai tersebut' },
  { key: 'bangun_hotel', label: 'Menutup pantai dengan tembok tinggi tanpa tanaman' },
  { key: 'buang_sampah', label: 'Menimbun pantai dengan sampah plastik' },
];

export function EcoCareLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeEcoCareState(state);
  const motionCls = reduceMotion ? '' : 'transition-all duration-500 ease-out';

  return (
    <div className="space-y-4">
      {sim.mode === 'sort_3r' && (
        <TapOrSortCardBoard
          boardLabel="Pilah 6 tindakan/sampah ke wadah 3R yang tepat"
          cards={WASTE_3R_CARDS}
          buckets={WASTE_3R_BUCKETS}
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

      {sim.mode === 'mangrove_restore' && (
        <>
          <CauseEffectStage
            stageLabel="Pemulihan Pesisir Pantai"
            runLabel={sim.mangrovePlanted ? 'Bakau Sudah Ditanam' : 'Tanam Kembali Bakau'}
            disabled={disabled}
            observationText={
              sim.simulationRun && sim.mangrovePlanted
                ? 'Akar bakau menahan ombak dan lumpur sehingga pantai kembali hijau, teduh, dan melindungi ikan kecil.'
                : 'Pantai gundul karena pohon bakau ditebang. Tekan tombol Tanam Kembali Bakau untuk melihat perubahan lingkungan.'
            }
            onRun={() =>
              onChange({
                ...sim,
                mangrovePlanted: true,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                mangrovePlanted: false,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <div
              className={`rounded-xl p-5 border-2 flex flex-wrap items-center justify-around gap-3 ${motionCls} ${
                sim.mangrovePlanted
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-2">
                <Trees className={`w-9 h-9 ${sim.mangrovePlanted ? 'text-emerald-600' : 'text-amber-300'}`} aria-hidden="true" />
                <Trees className={`w-11 h-11 ${sim.mangrovePlanted ? 'text-teal-700' : 'text-amber-300'}`} aria-hidden="true" />
                <Trees className={`w-8 h-8 ${sim.mangrovePlanted ? 'text-emerald-700' : 'text-amber-300'}`} aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm font-bold">
                {sim.mangrovePlanted
                  ? 'Ombak tertahan · Pantai pulih & ekosistem kembali hidup'
                  : 'Tanah terkikis ombak · Perlu penanaman ulang'}
              </p>
            </div>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Pantai rusak karena pohon bakau ditebang. Upaya pelestarian apa yang paling tepat?"
            options={MANGROVE_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'insitu_exsitu' && (
        <TapOrSortCardBoard
          boardLabel="Kelompokkan contoh pelestarian ke jenis In situ atau Ex situ"
          cards={CONSERVATION_CARDS}
          buckets={CONSERVATION_BUCKETS}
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
