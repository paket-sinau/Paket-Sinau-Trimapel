import { SplitSquareHorizontal } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import { formatIdNumber } from '../../utils/virtualLabWave1';
import {
  computeBoxFilledCubes,
  normalizeBoxVolumeState,
  stepBoxLayers,
} from '../../utils/virtualLabWave3';
import { IdNumberUnitInput, MeasurementReadoutCard } from './familyCPrimitives';
import { IsometricCubeStackSvg, LayerFillerControls } from './familyDPrimitives';

function buildUniformGrid(rows: number, cols: number, height: number): number[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => height));
}

export function BoxVolumeLabSim({
  state,
  onChange,
  disabled = false,
}: VirtualLabSimProps) {
  const sim = normalizeBoxVolumeState(state);
  const counts = computeBoxFilledCubes(sim);

  const gridA = buildUniformGrid(sim.boxW, sim.boxL, sim.filledLayers);
  const gridB = buildUniformGrid(sim.boxBW, sim.boxBL, sim.filledLayersB);

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={
          sim.mode === 'aquarium_liter'
            ? 'Akuarium 50 × 30 × 40 cm (1 liter = 1.000 cm³)'
            : sim.mode === 'composite_boxes'
              ? 'Bangun Gabungan Dua Balok'
              : `Balok ${sim.boxL} × ${sim.boxW} × ${sim.boxH}`
        }
        valueText={
          sim.mode === 'aquarium_liter'
            ? `${sim.filledLayers * 15} / 60 liter`
            : `${counts.totalFilled} kubus terisi`
        }
        subtitle={
          sim.mode === 'aquarium_liter'
            ? `Tiap lapis setinggi 10 cm = 50 × 30 × 10 = 15.000 cm³ = 15 liter.`
            : sim.mode === 'composite_boxes'
              ? `Balok A: ${counts.filledA} kubus · Balok B: ${counts.filledB} kubus.`
              : `1 lapis berisi ${sim.boxL} × ${sim.boxW} = ${counts.layerAreaA} kubus satuan.`
        }
        actions={
          sim.mode === 'composite_boxes' ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...sim,
                  separated: !sim.separated,
                } as unknown as Record<string, unknown>)
              }
              className="min-h-[48px] px-3.5 py-2 rounded-xl border-2 border-violet-300 bg-white text-violet-800 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-50 cursor-pointer"
            >
              <SplitSquareHorizontal className="w-4 h-4" />
              <span>{sim.separated ? 'Gabungkan Balok' : 'Pisahkan Balok'}</span>
            </button>
          ) : undefined
        }
      />

      {/* Reusable lightweight isometric box visualizations */}
      <div
        className={`grid grid-cols-1 ${sim.mode === 'composite_boxes' ? (sim.separated ? 'md:grid-cols-2 gap-6' : 'md:grid-cols-2 gap-1') : ''} items-center`}
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
          {sim.mode === 'composite_boxes' && (
            <p className="text-xs font-bold text-violet-800 mb-1">
              Balok A ({sim.boxL}×{sim.boxW}×{sim.boxH})
            </p>
          )}
          <IsometricCubeStackSvg
            heights={gridA}
            wireframeHeight={sim.boxH}
            accentColor={sim.mode === 'aquarium_liter' ? 'teal' : 'violet'}
            ariaLabel={
              sim.mode === 'aquarium_liter'
                ? `Akuarium terisi ${sim.filledLayers} dari ${sim.boxH} lapis air`
                : `Balok A terisi ${sim.filledLayers} dari ${sim.boxH} lapis, total ${counts.filledA} kubus satuan`
            }
          />
        </div>

        {sim.mode === 'composite_boxes' && (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/30 p-3 text-center">
            <p className="text-xs font-bold text-indigo-800 mb-1">
              Balok B ({sim.boxBL}×{sim.boxBW}×{sim.boxBH})
            </p>
            <IsometricCubeStackSvg
              heights={gridB}
              wireframeHeight={sim.boxBH}
              accentColor="indigo"
              ariaLabel={`Balok B terisi ${sim.filledLayersB} dari ${sim.boxBH} lapis, total ${counts.filledB} kubus satuan`}
            />
          </div>
        )}
      </div>

      {/* Layer-by-layer filler buttons */}
      <div className={`grid grid-cols-1 ${sim.mode === 'composite_boxes' ? 'md:grid-cols-2' : ''} gap-3`}>
        <LayerFillerControls
          label={sim.mode === 'aquarium_liter' ? 'Isi Air Akuarium' : sim.mode === 'composite_boxes' ? 'Lapis Balok A' : 'Lapis Kubus'}
          filledLayers={sim.filledLayers}
          maxLayers={sim.boxH}
          perLayerLabel={sim.mode === 'aquarium_liter' ? '15 liter / lapis' : `${counts.layerAreaA} kubus / lapis`}
          disabled={disabled}
          onAddLayer={() => onChange(stepBoxLayers(sim, 'A', 1) as unknown as Record<string, unknown>)}
          onRemoveLayer={() => onChange(stepBoxLayers(sim, 'A', -1) as unknown as Record<string, unknown>)}
        />

        {sim.mode === 'composite_boxes' && (
          <LayerFillerControls
            label="Lapis Balok B"
            filledLayers={sim.filledLayersB}
            maxLayers={sim.boxBH}
            perLayerLabel={`${counts.layerAreaB} kubus / lapis`}
            disabled={disabled}
            onAddLayer={() => onChange(stepBoxLayers(sim, 'B', 1) as unknown as Record<string, unknown>)}
            onRemoveLayer={() => onChange(stepBoxLayers(sim, 'B', -1) as unknown as Record<string, unknown>)}
          />
        )}
      </div>

      {/* Volume answer input */}
      <IdNumberUnitInput
        id="box-volume-answer"
        label={
          sim.mode === 'aquarium_liter'
            ? 'Berapa liter isi akuarium saat penuh?'
            : sim.mode === 'composite_boxes'
              ? 'Berapa total kubus satuan bangun gabungan A + B?'
              : 'Berapa kubus satuan seluruhnya saat balok penuh?'
        }
        value={sim.answerValue}
        unit={sim.unit}
        placeholder={
          sim.mode === 'aquarium_liter'
            ? 'Contoh: 60'
            : sim.mode === 'composite_boxes'
              ? 'Contoh: 36'
              : 'Contoh: 24'
        }
        maxDecimals={0}
        disabled={disabled}
        helperText={
          sim.mode === 'aquarium_liter'
            ? `Jembatan satuan: 1 liter = 1.000 cm³. (Terisi saat ini: ${formatIdNumber(sim.filledLayers * 15, 0)} liter)`
            : 'Pastikan kamu sudah mengisi seluruh lapis sebelum menekan Periksa.'
        }
        onValueChange={(nextVal) =>
          onChange({
            ...sim,
            answerValue: nextVal,
          } as unknown as Record<string, unknown>)
        }
      />
    </div>
  );
}
