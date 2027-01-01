import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  MOON_SNAP_POSITIONS,
  PLANET_CARDS_DETERMINISTIC,
  getEclipseStatus,
  normalizeOrbitState,
} from '../../utils/virtualLabWave6';
import { toggleOrderCard } from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  OrderedSequenceBuilder,
} from './familyEHPrimitives';
import { LightOrbitStageSvg } from './familyFPrimitives';

const ROTATION_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'bagian_menghadap_berganti', label: 'Karena bagian Bumi yang menghadap Matahari berganti saat Bumi berputar' },
  { key: 'matahari_padam', label: 'Karena cahaya Matahari padam setiap malam' },
  { key: 'bumi_berhenti', label: 'Karena Bumi berhenti berputar saat malam tiba' },
];

const ECLIPSE_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'gerhana_matahari', label: 'Gerhana Matahari, karena Bulan berada di antara Matahari dan Bumi' },
  { key: 'gerhana_bulan', label: 'Gerhana Bulan, karena Bumi berada di antara Matahari dan Bulan' },
  { key: 'tidak_gerhana', label: 'Tidak terjadi gerhana sama sekali' },
];

export function OrbitLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeOrbitState(state);
  const eclipse = getEclipseStatus(sim.moonPositionDeg, sim.simulationRun);

  return (
    <div className="space-y-4">
      {sim.mode === 'earth_rotation' && (
        <>
          <CauseEffectStage
            stageLabel="Rotasi Bumi pada Porosnya (1 kali putaran terkendali)"
            runLabel="Putar Bumi 180°"
            disabled={disabled}
            observationText={
              sim.rotationCompleted
                ? `Bumi telah berputar (${sim.earthAngleDeg}°). Bagian yang tadinya siang menghadap Matahari berganti menjadi malam.`
                : 'Tekan tombol Putar Bumi 180° untuk melihat perubahan sisi terang (siang) dan sisi gelap (malam).'
            }
            onRun={() => {
              const nextAngle = Math.min(360, sim.earthAngleDeg + 180);
              onChange({
                ...sim,
                earthAngleDeg: nextAngle,
                rotationCompleted: nextAngle >= 180,
                simulationRun: true,
              } as unknown as Record<string, unknown>);
            }}
            onReset={() =>
              onChange({
                ...sim,
                earthAngleDeg: 0,
                rotationCompleted: false,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <LightOrbitStageSvg
              mode="rotation"
              earthAngleDeg={sim.earthAngleDeg}
              moonPositionDeg={sim.moonPositionDeg}
              simulationRun={sim.simulationRun}
              reduceMotion={reduceMotion}
            />
          </CauseEffectStage>

          <IpasChoiceCards
            label="Mengapa di Bumi terjadi siang dan malam secara bergantian?"
            options={ROTATION_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'planet_order' && (
        <OrderedSequenceBuilder
          label="Susun urutan 8 planet dari yang PALING DEKAT dengan Matahari"
          cards={PLANET_CARDS_DETERMINISTIC}
          orderedKeys={sim.orderedKeys}
          disabled={disabled}
          onToggleCard={(key) =>
            onChange({
              ...sim,
              orderedKeys: toggleOrderCard(sim.orderedKeys, key, 8),
            } as unknown as Record<string, unknown>)
          }
          onReset={() =>
            onChange({ ...sim, orderedKeys: [] } as unknown as Record<string, unknown>)
          }
        />
      )}

      {sim.mode === 'solar_eclipse' && (
        <>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Pilih titik orbit Bulan (menempel tepat pada 4 posisi):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Pilih posisi Bulan pada orbit">
              {MOON_SNAP_POSITIONS.map((pos) => {
                const active = sim.moonPositionDeg === pos.deg;
                return (
                  <button
                    key={pos.deg}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() =>
                      onChange({
                        ...sim,
                        moonPositionDeg: pos.deg,
                        simulationRun: false,
                      } as unknown as Record<string, unknown>)
                    }
                    className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                        : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          <CauseEffectStage
            stageLabel="Posisi Matahari – Bulan – Bumi"
            runLabel="Jalankan Simulasi Gerhana"
            disabled={disabled}
            observationText={`${eclipse.label}: ${eclipse.description}`}
            onRun={() =>
              onChange({
                ...sim,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                moonPositionDeg: 90,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <LightOrbitStageSvg
              mode="eclipse"
              earthAngleDeg={sim.earthAngleDeg}
              moonPositionDeg={sim.moonPositionDeg}
              simulationRun={sim.simulationRun}
              reduceMotion={reduceMotion}
            />
          </CauseEffectStage>

          <IpasChoiceCards
            label="Saat Bulan berada tepat di antara Matahari dan Bumi, gerhana apa yang terjadi?"
            options={ECLIPSE_CHOICES}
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
