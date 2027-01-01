import { useState } from 'react';
import { Box, Eye, Minus, Plus } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { CubeViewMode, LabChoiceOption } from '../../types/virtualLab';
import {
  normalizeUnitCubeState,
  stepCubeCellHeight,
  sumCubeHeights,
} from '../../utils/virtualLabWave3';
import { ChoiceCardGrid, MeasurementReadoutCard } from './familyCPrimitives';
import { IsometricCubeStackSvg } from './familyDPrimitives';

const VIEW_MODES: ReadonlyArray<{ key: CubeViewMode; label: string }> = [
  { key: 'iso', label: 'Isometrik' },
  { key: 'front', label: 'Depan' },
  { key: 'side', label: 'Samping' },
  { key: 'top', label: 'Atas' },
];

const DEFAULT_TOP_VIEW_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'top_a', label: 'Pilihan A' },
  { key: 'top_b', label: 'Pilihan B' },
  { key: 'top_c', label: 'Pilihan C' },
];

const TOP_VIEW_PATTERNS: Record<string, boolean[][]> = {
  top_a: [
    [true, true, false],
    [true, true, true],
  ],
  top_b: [
    [true, true, true],
    [true, true, false],
  ],
  top_c: [
    [true, false, true],
    [true, true, true],
  ],
};

const DEFAULT_NET_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'A', label: 'Sisi A (Bawah)' },
  { key: 'C', label: 'Sisi C (Depan)' },
  { key: 'D', label: 'Sisi D (Kiri)' },
  { key: 'E', label: 'Sisi E (Kanan)' },
  { key: 'F', label: 'Sisi F (Atas)' },
];

export function UnitCubeLabSim({
  state,
  choices = [],
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizeUnitCubeState(state);
  const [tapMode, setTapMode] = useState<'add' | 'remove'>('add');
  const totalCubes = sumCubeHeights(sim.gridHeights);

  const rowSummary = sim.gridHeights
    .map((row, idx) => `Baris ${idx === 0 ? 'belakang' : 'depan'}: ${row.join('-')}`)
    .join(' · ');

  if (sim.mode === 'cube_net') {
    const netChoices = choices.length > 0 ? choices : DEFAULT_NET_CHOICES;
    const motionClass = reduceMotion ? '' : 'transition-all duration-200';
    return (
      <div className="space-y-4">
        <MeasurementReadoutCard
          title="Jaring-Jaring Kubus Bertanda"
          valueText={sim.netFolded ? 'Kubus Terlipat' : 'Jaring Terbuka'}
          subtitle="Lipat jaring-jaring lalu temukan sisi yang berhadapan dengan sisi B (Belakang)."
          actions={
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...sim,
                  netFolded: !sim.netFolded,
                  netFoldedOnce: true,
                } as unknown as Record<string, unknown>)
              }
              className="min-h-[48px] px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-violet-700 cursor-pointer disabled:opacity-50"
            >
              <Box className="w-4 h-4" />
              <span>{sim.netFolded ? 'Buka Jaring-Jaring' : 'Lipat Jaring-Jaring'}</span>
            </button>
          }
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          {!sim.netFolded ? (
            /* Flat cross net */
            <div className={`grid grid-cols-3 gap-1.5 max-w-[230px] mx-auto ${motionClass}`} aria-label="Jaring-jaring kubus terbuka berbentuk salib">
              <div />
              <div className="h-14 rounded-xl bg-indigo-100 border-2 border-indigo-400 flex flex-col items-center justify-center font-bold text-indigo-900">
                <span>F</span><span className="text-[10px] font-medium">Atas</span>
              </div>
              <div />
              <div />
              <div className="h-14 rounded-xl bg-amber-100 border-2 border-amber-500 flex flex-col items-center justify-center font-bold text-amber-950">
                <span>B</span><span className="text-[10px] font-medium">Belakang</span>
              </div>
              <div />
              <div className="h-14 rounded-xl bg-emerald-100 border-2 border-emerald-400 flex flex-col items-center justify-center font-bold text-emerald-950">
                <span>D</span><span className="text-[10px] font-medium">Kiri</span>
              </div>
              <div className="h-14 rounded-xl bg-violet-100 border-2 border-violet-500 flex flex-col items-center justify-center font-bold text-violet-950">
                <span>A</span><span className="text-[10px] font-medium">Bawah</span>
              </div>
              <div className="h-14 rounded-xl bg-sky-100 border-2 border-sky-400 flex flex-col items-center justify-center font-bold text-sky-950">
                <span>E</span><span className="text-[10px] font-medium">Kanan</span>
              </div>
              <div />
              <div className="h-14 rounded-xl bg-rose-100 border-2 border-rose-400 flex flex-col items-center justify-center font-bold text-rose-950">
                <span>C</span><span className="text-[10px] font-medium">Depan</span>
              </div>
              <div />
            </div>
          ) : (
            /* Folded cube pair summary SVG */
            <div className={`space-y-3 text-center ${motionClass}`}>
              <svg viewBox="0 0 260 155" className="w-full max-w-[260px] mx-auto h-auto" role="img" aria-label="Kubus terlipat: B di belakang berhadapan dengan C di depan, A di bawah berhadapan dengan F di atas, D di kiri berhadapan dengan E di kanan">
                <polygon points="130,22 195,52 130,82 65,52" fill="#c7d2fe" stroke="#3730a3" strokeWidth={2} />
                <text x={130} y={56} textAnchor="middle" className="fill-indigo-950 font-bold text-[13px]">F (Atas)</text>
                <polygon points="65,52 130,82 130,136 65,106" fill="#a7f3d0" stroke="#065f46" strokeWidth={2} />
                <text x={98} y={100} textAnchor="middle" className="fill-emerald-950 font-bold text-[11px]">D (Kiri)</text>
                <polygon points="130,82 195,52 195,106 130,136" fill="#fecdd3" stroke="#9f1239" strokeWidth={2} />
                <text x={162} y={100} textAnchor="middle" className="fill-rose-950 font-bold text-[11px]">C (Depan)</text>
                <text x={130} y={14} textAnchor="middle" className="fill-amber-800 font-bold text-[10px]">Belakang: B · Bawah: A · Kanan: E</text>
              </svg>
              <p className="text-xs text-slate-600">
                Saat dilipat, sisi <strong>B (Belakang)</strong> menghadap langsung ke sisi <strong>depan</strong>, dan sisi <strong>A (Bawah)</strong> menghadap <strong>F (Atas)</strong>.
              </p>
            </div>
          )}
        </div>

        <ChoiceCardGrid
          label="Sisi mana yang berhadapan dengan sisi B (Belakang)?"
          options={netChoices}
          selectedKey={sim.selectedChoiceKey}
          disabled={disabled}
          reduceMotion={reduceMotion}
          columnsClass="grid-cols-2 sm:grid-cols-3"
          onSelect={(key) =>
            onChange({
              ...sim,
              selectedChoiceKey: key,
            } as unknown as Record<string, unknown>)
          }
        />
      </div>
    );
  }

  const topChoices = choices.length > 0 ? choices : DEFAULT_TOP_VIEW_CHOICES;

  return (
    <div className="space-y-4">
      <MeasurementReadoutCard
        title={sim.mode === 'top_view' ? 'Amati Susunan Kubus dari Berbagai Arah' : 'Susunan Kubus Satuan'}
        valueText={`${totalCubes} kubus`}
        subtitle={rowSummary}
      />

      {/* View direction switcher */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih sudut pandang kubus">
        {VIEW_MODES.map((vm) => (
          <button
            key={vm.key}
            type="button"
            disabled={disabled}
            aria-pressed={sim.viewMode === vm.key}
            onClick={() =>
              onChange({
                ...sim,
                viewMode: vm.key,
              } as unknown as Record<string, unknown>)
            }
            className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              sim.viewMode === vm.key
                ? 'bg-violet-600 border-violet-700 text-white'
                : 'bg-white border-violet-200 text-violet-900 hover:bg-violet-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{vm.label}</span>
          </button>
        ))}
      </div>

      {/* Main isometric / orthographic renderer + optional target */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className={`${sim.mode === 'match_target' ? 'md:col-span-7' : 'md:col-span-12'} rounded-2xl border border-slate-200 bg-white p-3`}>
          <IsometricCubeStackSvg
            heights={sim.gridHeights}
            viewMode={sim.viewMode}
            accentColor="violet"
            ariaLabel={`Susunan kubus kamu berisi ${totalCubes} kubus satuan. ${rowSummary}`}
          />
        </div>

        {sim.mode === 'match_target' && (
          <div className="md:col-span-5 rounded-2xl border border-amber-200 bg-amber-50/50 p-3 space-y-1.5 text-center">
            <p className="text-xs font-bold text-amber-900">Target Susunan</p>
            <IsometricCubeStackSvg
              heights={sim.targetHeights}
              viewMode="iso"
              accentColor="teal"
              compact
              ariaLabel={`Target susunan kubus: baris belakang ${sim.targetHeights[0]?.join('-')}, baris depan ${sim.targetHeights[1]?.join('-')}`}
            />
            <p className="text-[11px] font-medium text-amber-900">
              Belakang: {sim.targetHeights[0]?.join('-')} · Depan: {sim.targetHeights[1]?.join('-')}
            </p>
          </div>
        )}
      </div>

      {/* Interactive base grid controls for match_target */}
      {sim.mode === 'match_target' ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-800">Ketuk sel alas 3×2 untuk mengubah tinggi tumpukan</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={disabled}
                aria-pressed={tapMode === 'add'}
                onClick={() => setTapMode('add')}
                className={`min-h-[48px] px-3 py-1.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  tapMode === 'add' ? 'bg-violet-600 border-violet-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={tapMode === 'remove'}
                onClick={() => setTapMode('remove')}
                className={`min-h-[48px] px-3 py-1.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  tapMode === 'remove' ? 'bg-rose-600 border-rose-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Minus className="w-3.5 h-3.5" /> Kurangi
              </button>
            </div>
          </div>

          <div className="space-y-2 max-w-[340px]">
            {sim.gridHeights.map((row, r) => (
              <div key={r} className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500">
                  {r === 0 ? 'Baris belakang' : 'Baris depan'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {row.map((val, c) => (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      disabled={disabled}
                      aria-label={`${tapMode === 'add' ? 'Tambah' : 'Kurangi'} kubus pada baris ${r === 0 ? 'belakang' : 'depan'} kolom ${c + 1}, tinggi saat ini ${val}`}
                      onClick={() =>
                        onChange(
                          stepCubeCellHeight(sim, r, c, tapMode === 'add' ? 1 : -1) as unknown as Record<string, unknown>
                        )
                      }
                      className="min-h-[54px] rounded-xl border-2 border-violet-300 bg-white text-violet-950 font-display text-lg font-bold tabular-nums hover:bg-violet-50 cursor-pointer disabled:opacity-50"
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Top view pattern choice cards */
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            Pilih gambar tampak atas (petak terisi ungu = ada kubus, abu = kosong)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {topChoices.map((opt) => {
              const pat = TOP_VIEW_PATTERNS[opt.key] ?? TOP_VIEW_PATTERNS.top_a;
              const active = sim.selectedChoiceKey === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() =>
                    onChange({
                      ...sim,
                      selectedChoiceKey: opt.key,
                    } as unknown as Record<string, unknown>)
                  }
                  className={`min-h-[96px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                    active
                      ? 'bg-violet-50 border-violet-600 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-violet-50/50'
                  }`}
                >
                  <div className="grid grid-cols-3 gap-1">
                    {pat.flat().map((filled, i) => (
                      <div
                        key={i}
                        className={`w-7 h-7 rounded-md border ${
                          filled ? 'bg-violet-600 border-violet-800' : 'bg-slate-100 border-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-800">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
