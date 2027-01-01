import type { VirtualLabSimProps } from './FractionLabSim';
import type { BodySystemKey, LabChoiceOption } from '../../types/virtualLab';
import {
  BODY_SYSTEM_BUCKETS,
  BODY_SYSTEM_INFO,
  DIGESTIVE_CARDS,
  DISEASE_CARDS,
  normalizeHumanBodyState,
} from '../../utils/virtualLabWave6';
import { toggleOrderCard } from '../../utils/virtualLabWave5';
import {
  IpasChoiceCards,
  OrderedSequenceBuilder,
  TapOrSortCardBoard,
} from './familyEHPrimitives';
import { CycleStepPlayer } from './familyFPrimitives';

const SYSTEM_KEYS: ReadonlyArray<BodySystemKey> = [
  'gerak',
  'pernapasan',
  'pencernaan',
  'peredaran_darah',
];

const RESPIRATORY_CARE_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'olahraga_jauh_asap', label: 'Berolahraga teratur dan menjauhi asap rokok' },
  { key: 'dekat_asap_kendaraan', label: 'Sering menghirup asap kendaraan dan rokok' },
  { key: 'jarang_gerak_kamar', label: 'Menutup ventilasi kamar agar tidak ada udara segar' },
];

export function HumanBodyLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeHumanBodyState(state);
  const sysInfo = sim.selectedSystem ? BODY_SYSTEM_INFO[sim.selectedSystem] : null;
  const maxStep = sysInfo ? sysInfo.organs.length - 1 : 0;

  const renderSystemSelector = (promptText: string) => (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-slate-700">{promptText}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Pilih sistem organ tubuh manusia">
        {SYSTEM_KEYS.map((key) => {
          const active = sim.selectedSystem === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...sim,
                  selectedSystem: key,
                  flowStep: 0,
                  flowCompleted: false,
                } as unknown as Record<string, unknown>)
              }
              className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                active
                  ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                  : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
              }`}
            >
              {BODY_SYSTEM_INFO[key].label.replace('Sistem ', '')}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderBodySilhouette = () => (
    <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-3 flex flex-wrap items-center justify-center gap-4">
      <svg
        viewBox="0 0 120 176"
        className="w-28 h-auto shrink-0 select-none"
        role="img"
        aria-label={sysInfo ? `Model tubuh menampilkan ${sysInfo.label} aktif` : 'Model tubuh manusia'}
      >
        {/* Simple silhouette */}
        <circle cx={60} cy={24} r={16} fill="#cbd5e1" />
        <rect x={34} y={44} width={52} height={74} rx={18} fill="#cbd5e1" />
        <rect x={16} y={48} width={14} height={58} rx={7} fill={sim.selectedSystem === 'gerak' ? '#0d9488' : '#cbd5e1'} />
        <rect x={90} y={48} width={14} height={58} rx={7} fill={sim.selectedSystem === 'gerak' ? '#0d9488' : '#cbd5e1'} />
        <rect x={40} y={120} width={16} height={46} rx={8} fill={sim.selectedSystem === 'gerak' ? '#0d9488' : '#cbd5e1'} />
        <rect x={64} y={120} width={16} height={46} rx={8} fill={sim.selectedSystem === 'gerak' ? '#0d9488' : '#cbd5e1'} />

        {/* Highlighted layer per system */}
        {sim.selectedSystem === 'pencernaan' && (
          <g>
            <circle cx={60} cy={29} r={4} fill="#f59e0b" />
            <line x1={60} y1={33} x2={60} y2={64} stroke="#f59e0b" strokeWidth={4} />
            <ellipse cx={58} cy={74} rx={12} ry={9} fill="#0d9488" />
            <rect x={44} y={86} width={32} height={22} rx={8} fill="#14b8a6" />
          </g>
        )}
        {sim.selectedSystem === 'pernapasan' && (
          <g>
            <line x1={60} y1={28} x2={60} y2={58} stroke="#0ea5e9" strokeWidth={4} />
            <ellipse cx={49} cy={66} rx={9} ry={14} fill="#0d9488" />
            <ellipse cx={71} cy={66} rx={9} ry={14} fill="#0d9488" />
          </g>
        )}
        {sim.selectedSystem === 'peredaran_darah' && (
          <g>
            <circle cx={60} cy={66} r={9} fill="#e11d48" />
            <path d="M 60 57 L 60 32 M 60 75 L 60 112 M 52 66 L 26 78 M 68 66 L 94 78" stroke="#f43f5e" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
      </svg>
      <div className="flex-1 min-w-[200px] text-xs sm:text-sm text-slate-700 space-y-1">
        <p className="font-bold text-teal-900">
          {sysInfo ? sysInfo.label : 'Belum ada sistem dipilih'}
        </p>
        <p>
          {sysInfo
            ? `Organ aktif: ${sysInfo.organs[sim.flowStep]?.label ?? '-'}. Tekan Tahap Berikutnya untuk menelusuri alurnya.`
            : 'Pilih salah satu sistem organ di atas untuk menyalakan lapisannya pada model tubuh.'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {sim.mode === 'digestive_order' && (
        <>
          {renderSystemSelector('Pilih Sistem Pencernaan pada model tubuh:')}
          {renderBodySilhouette()}

          {sysInfo && (
            <CycleStepPlayer
              title={`Alur ${sysInfo.label}`}
              stages={sysInfo.organs}
              currentStep={sim.flowStep}
              completed={sim.flowCompleted}
              disabled={disabled}
              reduceMotion={reduceMotion}
              nextLabel="Organ Berikutnya"
              onNext={() => {
                const nextStep = Math.min(maxStep, sim.flowStep + 1);
                onChange({
                  ...sim,
                  flowStep: nextStep,
                  flowCompleted: nextStep >= maxStep,
                } as unknown as Record<string, unknown>);
              }}
              onReset={() =>
                onChange({
                  ...sim,
                  flowStep: 0,
                  flowCompleted: false,
                  orderedKeys: [],
                } as unknown as Record<string, unknown>)
              }
            />
          )}

          <OrderedSequenceBuilder
            label="Urutkan jalur makanan dari awal hingga akhir"
            cards={DIGESTIVE_CARDS}
            orderedKeys={sim.orderedKeys}
            disabled={disabled}
            onToggleCard={(key) =>
              onChange({
                ...sim,
                orderedKeys: toggleOrderCard(sim.orderedKeys, key, 5),
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({ ...sim, orderedKeys: [] } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'disease_match' && (
        <TapOrSortCardBoard
          boardLabel="Pasangkan tiap penyakit ke sistem organ yang terdampak"
          cards={DISEASE_CARDS}
          buckets={BODY_SYSTEM_BUCKETS}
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

      {sim.mode === 'respiratory_care' && (
        <>
          {renderSystemSelector('Pilih Sistem Pernapasan pada model tubuh:')}
          {renderBodySilhouette()}

          {sysInfo && (
            <CycleStepPlayer
              title={`Alur ${sysInfo.label}`}
              stages={sysInfo.organs}
              currentStep={sim.flowStep}
              completed={sim.flowCompleted}
              disabled={disabled}
              reduceMotion={reduceMotion}
              nextLabel="Organ Berikutnya"
              onNext={() => {
                const nextStep = Math.min(maxStep, sim.flowStep + 1);
                onChange({
                  ...sim,
                  flowStep: nextStep,
                  flowCompleted: nextStep >= maxStep,
                } as unknown as Record<string, unknown>);
              }}
              onReset={() =>
                onChange({
                  ...sim,
                  flowStep: 0,
                  flowCompleted: false,
                  selectedChoiceKey: null,
                } as unknown as Record<string, unknown>)
              }
            />
          )}

          <IpasChoiceCards
            label="Bagaimana cara memelihara sistem pernapasan yang benar?"
            options={RESPIRATORY_CARE_CHOICES}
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
