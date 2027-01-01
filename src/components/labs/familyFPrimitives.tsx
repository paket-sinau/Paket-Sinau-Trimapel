import { ArrowRight, RotateCcw } from 'lucide-react';
import type { SortableCardItem } from '../../types/virtualLab';

interface CycleStepPlayerProps {
  title: string;
  stages: ReadonlyArray<SortableCardItem>;
  currentStep: number;
  completed: boolean;
  onNext: () => void;
  onReset: () => void;
  disabled?: boolean;
  reduceMotion?: boolean;
  nextLabel?: string;
}

/**
 * Shared step-by-step cycle player reused across IPAS Bab 2 (life cycles) and IPAS Bab 7 (organ flow).
 * Accessible >=48px controls with screen-reader readout of the active stage.
 */
export function CycleStepPlayer({
  title,
  stages,
  currentStep,
  completed,
  onNext,
  onReset,
  disabled = false,
  reduceMotion = false,
  nextLabel = 'Tahap Berikutnya',
}: CycleStepPlayerProps) {
  const safeIdx = Math.max(0, Math.min(stages.length - 1, currentStep));
  const activeStage = stages[safeIdx];
  const isLast = safeIdx >= stages.length - 1;
  const motionCls = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  return (
    <div className="rounded-2xl border border-teal-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-teal-800">{title}</p>
          <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
            Tahap {safeIdx + 1} dari {stages.length}
            {completed ? ' — Selesai!' : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled || isLast}
            onClick={onNext}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-teal-700 cursor-pointer disabled:opacity-50"
          >
            <span>{isLast ? 'Semua Tahap Selesai' : nextLabel}</span>
            {!isLast && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onReset}
            className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      {/* Stage progression pills */}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(5, Math.max(1, stages.length))}, minmax(0, 1fr))` }} role="list" aria-label={`Tahapan ${title}`}>
        {stages.map((st, idx) => {
          const reached = idx <= safeIdx;
          const active = idx === safeIdx;
          return (
            <div
              key={st.key}
              role="listitem"
              className={`rounded-xl border-2 p-2 text-center ${motionCls} ${
                active
                  ? 'bg-teal-600 border-teal-700 text-white shadow-sm'
                  : reached
                    ? 'bg-teal-50 border-teal-300 text-teal-900'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <span className="text-[10px] font-bold block tabular-nums">{idx + 1}</span>
              <span className="text-[11px] font-bold leading-tight block mt-0.5">{st.label}</span>
            </div>
          );
        })}
      </div>

      <p
        className="text-xs sm:text-sm font-medium text-teal-950 bg-teal-50 border border-teal-200 rounded-xl px-3 py-2"
        aria-live="polite"
      >
        <span className="font-bold">{activeStage?.label}:</span> {activeStage?.detail ?? ''}
      </p>
    </div>
  );
}

interface LightOrbitStageSvgProps {
  mode: 'rotation' | 'eclipse';
  earthAngleDeg: number;
  moonPositionDeg: 0 | 90 | 180 | 270;
  simulationRun: boolean;
  reduceMotion?: boolean;
}

/**
 * Lightweight pure-SVG Sun–Earth–Moon stage (no WebGL/3D, no infinite animation loop).
 */
export function LightOrbitStageSvg({
  mode,
  earthAngleDeg,
  moonPositionDeg,
  simulationRun,
  reduceMotion = false,
}: LightOrbitStageSvgProps) {
  const motionCls = reduceMotion ? '' : 'transition-all duration-500 ease-out';

  if (mode === 'rotation') {
    const facingSun = earthAngleDeg < 90 || earthAngleDeg >= 270;
    return (
      <svg
        viewBox="0 0 460 156"
        className="w-full h-auto select-none rounded-xl bg-slate-900"
        role="img"
        aria-label={`Rotasi Bumi pada sudut ${earthAngleDeg} derajat. Penanda sisi Bumi sedang ${facingSun ? 'siang menghadap Matahari' : 'malam membelakangi Matahari'}.`}
      >
        {/* Sun */}
        <circle cx={72} cy={78} r={42} fill="#facc15" stroke="#f59e0b" strokeWidth={4} />
        <text x={72} y={82} textAnchor="middle" className="fill-amber-950 text-[11px] font-bold">
          Matahari
        </text>
        {/* Rays */}
        <line x1={124} y1={52} x2={220} y2={52} stroke="#fde047" strokeWidth={2} strokeDasharray="6 5" opacity={0.8} />
        <line x1={124} y1={78} x2={220} y2={78} stroke="#fde047" strokeWidth={2} strokeDasharray="6 5" opacity={0.8} />
        <line x1={124} y1={104} x2={220} y2={104} stroke="#fde047" strokeWidth={2} strokeDasharray="6 5" opacity={0.8} />

        {/* Earth with day/night half */}
        <g transform="translate(300, 78)">
          <clipPath id="earth-clip">
            <circle cx={0} cy={0} r={42} />
          </clipPath>
          <circle cx={0} cy={0} r={42} fill="#1e293b" stroke="#0d9488" strokeWidth={2.5} />
          <rect x={-42} y={-42} width={42} height={84} fill="#38bdf8" clipPath="url(#earth-clip)" />
          {/* Axis line */}
          <line x1={0} y1={-56} x2={0} y2={56} stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 3" />
          {/* Rotating city pin */}
          <g transform={`rotate(${earthAngleDeg})`} className={motionCls}>
            <circle cx={-30} cy={0} r={7} fill="#f97316" stroke="#ffffff" strokeWidth={2} />
          </g>
          <text x={-22} y={5} textAnchor="middle" className="fill-slate-900 text-[9px] font-bold">Siang</text>
          <text x={22} y={5} textAnchor="middle" className="fill-slate-100 text-[9px] font-bold">Malam</text>
        </g>

        <text x={300} y={146} textAnchor="middle" className="fill-slate-200 text-[10px] font-semibold tabular-nums">
          Titik penanda (oranye): {facingSun ? 'SIANG' : 'MALAM'} · {earthAngleDeg}°
        </text>
      </svg>
    );
  }

  // Eclipse mode: Sun on left (x=68), Earth on right (x=330), Moon orbits Earth at r=76
  const rad = ((180 - moonPositionDeg) * Math.PI) / 180;
  // Wait: we want deg=0 -> LEFT of Earth (between Sun and Earth: 330 - 76 = 254, 100)
  // deg=90 -> TOP of Earth (330, 24)
  // deg=180 -> RIGHT of Earth (406, 100)
  // deg=270 -> BOTTOM of Earth (330, 176)
  const moonX = 330 + Math.cos(rad) * 76;
  const moonY = 100 - Math.sin(rad) * 76;
  const isSolar = simulationRun && moonPositionDeg === 0;
  const isLunar = simulationRun && moonPositionDeg === 180;

  return (
    <svg
      viewBox="0 0 460 200"
      className="w-full h-auto select-none rounded-xl bg-slate-900"
      role="img"
      aria-label={`Posisi Bulan ${moonPositionDeg} derajat mengelilingi Bumi. ${isSolar ? 'Terjadi Gerhana Matahari.' : isLunar ? 'Terjadi Gerhana Bulan.' : 'Tidak segaris.'}`}
    >
      {/* Orbit circle */}
      <circle cx={330} cy={100} r={76} fill="none" stroke="#475569" strokeWidth={2} strokeDasharray="5 5" />

      {/* Sun */}
      <circle cx={68} cy={100} r={42} fill="#facc15" stroke="#f59e0b" strokeWidth={4} />
      <text x={68} y={104} textAnchor="middle" className="fill-amber-950 text-[11px] font-bold">
        Matahari
      </text>

      {/* Sunlight cone */}
      <polygon
        points={isSolar ? '110,72 254,84 254,116 110,128' : '110,70 310,76 310,124 110,130'}
        fill="#fde047"
        opacity={0.22}
      />

      {/* Solar eclipse shadow onto Earth */}
      {isSolar && (
        <polygon points="254,86 330,80 330,120 254,114" fill="#0f172a" opacity={0.82} />
      )}
      {/* Lunar eclipse shadow behind Earth */}
      {isLunar && (
        <polygon points="330,78 424,84 424,116 330,122" fill="#0f172a" opacity={0.82} />
      )}

      {/* Earth */}
      <circle cx={330} cy={100} r={24} fill="#0ea5e9" stroke="#5eead4" strokeWidth={2.5} />
      <text x={330} y={104} textAnchor="middle" className="fill-white text-[10px] font-bold">
        Bumi
      </text>

      {/* Moon */}
      <g transform={`translate(${moonX}, ${moonY})`} className={motionCls}>
        <circle cx={0} cy={0} r={14} fill={isLunar ? '#94a3b8' : '#e2e8f0'} stroke="#ffffff" strokeWidth={2} />
        <text x={0} y={26} textAnchor="middle" className="fill-slate-200 text-[9px] font-bold">
          Bulan
        </text>
      </g>
    </svg>
  );
}
