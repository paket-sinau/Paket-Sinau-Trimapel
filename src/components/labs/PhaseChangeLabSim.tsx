import { Flame, Snowflake, Clock } from 'lucide-react';
import type { VirtualLabSimProps } from './FractionLabSim';
import type { PhaseEventCard } from '../../types/virtualLab';
import {
  PHASE_SUBLIMATION_MAX_DAYS,
  PHASE_TEMP_MAX,
  PHASE_TEMP_MIN,
  advanceSublimationDays,
  getMatterPhaseLabel,
  normalizePhaseChangeState,
  selectPhaseChoice,
  switchPhaseEventCard,
  updatePhaseTemperature,
} from '../../utils/virtualLab';

const EVENT_CARDS: Array<{ key: PhaseEventCard; label: string; shortNote: string }> = [
  { key: 'es_air', label: 'Es & Air', shortNote: 'Panaskan atau dinginkan wadah' },
  { key: 'tutup_dingin', label: 'Tutup Dingin', shortNote: 'Amati uap bertemu tutup' },
  { key: 'kapur_barus', label: 'Kapur Barus', shortNote: 'Amati padatan tanpa meleleh' },
];

export function PhaseChangeLabSim({
  state,
  onChange,
  choices = [],
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizePhaseChangeState(state);
  const motionClass = reduceMotion ? '' : 'transition-all duration-300 ease-out';

  const handleTemp = (nextTemp: number) => {
    if (disabled) return;
    onChange(updatePhaseTemperature(sim, nextTemp) as unknown as Record<string, unknown>);
  };

  const handleCard = (nextCard: PhaseEventCard) => {
    if (disabled) return;
    onChange(switchPhaseEventCard(sim, nextCard) as unknown as Record<string, unknown>);
  };

  const handleDays = (days: number) => {
    if (disabled) return;
    onChange(advanceSublimationDays(sim, days) as unknown as Record<string, unknown>);
  };

  const handleChoice = (choiceKey: string) => {
    if (disabled) return;
    onChange(selectPhaseChoice(sim, choiceKey) as unknown as Record<string, unknown>);
  };

  // Thermometer fill ratio (0..1)
  const tempRatio = (sim.temperatureC - PHASE_TEMP_MIN) / (PHASE_TEMP_MAX - PHASE_TEMP_MIN);
  const mercuryHeight = Math.max(8, Math.round(tempRatio * 124));
  const mercuryColor =
    sim.temperatureC <= 0 ? '#0284c7' : sim.temperatureC >= 100 ? '#dc2626' : '#0d9488';

  // Camphor block shrink factor (1.0 -> 0.12)
  const camphorScale = 1 - (sim.sublimationDays / PHASE_SUBLIMATION_MAX_DAYS) * 0.85;
  const showDropletsOnLid =
    sim.eventCard === 'tutup_dingin' && (sim.condensationObserved || sim.temperatureC < 100);

  return (
    <div className="space-y-5">
      {/* Event Card Selector */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-700">Pilih kartu kejadian</p>
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          role="group"
          aria-label="Pilih kartu kejadian perubahan wujud"
        >
          {EVENT_CARDS.map((card) => {
            const active = sim.eventCard === card.key;
            return (
              <button
                key={card.key}
                type="button"
                disabled={disabled}
                onClick={() => handleCard(card.key)}
                aria-pressed={active}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-left ${motionClass} ${
                  active
                    ? 'bg-teal-600 text-white border-teal-700 shadow-sm'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-teal-50 hover:border-teal-300'
                } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
              >
                <span className="block text-sm font-bold leading-tight">{card.label}</span>
                <span
                  className={`block text-[11px] mt-0.5 ${
                    active ? 'text-teal-50' : 'text-slate-500'
                  }`}
                >
                  {card.shortNote}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main SVG Apparatus Stage */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-b from-slate-50 via-white to-teal-50/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <span className="font-semibold text-teal-800" aria-live="polite">
            {sim.eventCard === 'kapur_barus'
              ? sim.sublimationDays >= PHASE_SUBLIMATION_MAX_DAYS
                ? 'Wujud: Kapur barus habis menjadi gas'
                : `Wujud: Padat (hari ke-${sim.sublimationDays})`
              : `Wujud: ${getMatterPhaseLabel(sim.phase)}`}
          </span>
          <span className="font-mono font-semibold text-slate-700 tabular-nums">
            {sim.temperatureC} °C
          </span>
        </div>

        <svg
          viewBox="0 0 360 220"
          className="w-full max-w-[460px] mx-auto block"
          role="img"
          aria-label={
            sim.eventCard === 'kapur_barus'
              ? `Cawan berisi kapur barus pada hari ke-${sim.sublimationDays}`
              : `Wadah percobaan pada suhu ${sim.temperatureC} derajat Celsius berwujud ${getMatterPhaseLabel(sim.phase)}`
          }
        >
          {/* Subtle lab table surface */}
          <rect x="20" y="192" width="320" height="8" rx="4" fill="#cbd5e1" />

          {/* Cold lid (only visible on tutup_dingin card) */}
          {sim.eventCard === 'tutup_dingin' && (
            <g>
              <rect x="92" y="34" width="166" height="14" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
              <text x="175" y="26" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0369a1">
                Tutup dingin
              </text>
              {showDropletsOnLid && (
                <g fill="#0284c7">
                  <circle cx="118" cy="54" r="4" />
                  <circle cx="144" cy="57" r="3.5" />
                  <circle cx="174" cy="55" r="4.5" />
                  <circle cx="204" cy="56" r="3.5" />
                  <circle cx="230" cy="53" r="4" />
                  {/* Falling droplet hint */}
                  <ellipse cx="174" cy="70" rx="2.5" ry="4" opacity="0.7" />
                </g>
              )}
            </g>
          )}

          {sim.eventCard === 'kapur_barus' ? (
            /* Open dish with camphor block sublimating directly to gas */
            <g>
              {/* Vapor wisps rising from solid camphor (no liquid puddle!) */}
              <g
                fill="none"
                stroke="#0d9488"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity={0.25 + (sim.sublimationDays / PHASE_SUBLIMATION_MAX_DAYS) * 0.55}
              >
                <path d="M148 122 C142 104, 156 92, 148 72" />
                <path d="M175 118 C184 96, 168 82, 178 60" />
                <path d="M202 122 C196 102, 210 88, 200 70" />
              </g>

              {/* Camphor solid piece shrinking */}
              <g
                transform={`translate(175, 162) scale(${camphorScale}) translate(-175, -162)`}
              >
                <rect
                  x="138"
                  y="138"
                  width="74"
                  height="30"
                  rx="12"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                <circle cx="160" cy="152" r="3" fill="#cbd5e1" />
                <circle cx="186" cy="150" r="2.5" fill="#cbd5e1" />
              </g>

              {/* Open saucer/dish */}
              <path
                d="M95 166 L255 166 Q244 190 175 190 Q106 190 95 166 Z"
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth="2"
              />
              <text x="175" y="48" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f766e">
                Tidak ada air / lelehan di cawan
              </text>
            </g>
          ) : (
            /* Beaker containing ice, liquid water, or steam */
            <g>
              {/* Glass beaker back */}
              <rect
                x="104"
                y="50"
                width="142"
                height="136"
                rx="10"
                fill="#f8fafc"
                stroke="#475569"
                strokeWidth="2.5"
              />

              {/* Liquid water */}
              {sim.phase === 'cair' && (
                <g>
                  <path
                    d="M107 116 Q142 110 175 116 T243 116 L243 182 Q243 184 240 184 L110 184 Q107 184 107 182 Z"
                    fill="#5eead4"
                    fillOpacity="0.65"
                  />
                  <path
                    d="M107 116 Q142 110 175 116 T243 116"
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Solid ice cubes */}
              {sim.phase === 'padat' && (
                <g fill="#bae6fd" stroke="#0284c7" strokeWidth="2">
                  <rect x="118" y="140" width="38" height="36" rx="7" transform="rotate(-6 137 158)" />
                  <rect x="158" y="138" width="40" height="38" rx="7" transform="rotate(4 178 157)" />
                  <rect x="196" y="142" width="36" height="34" rx="7" transform="rotate(-3 214 159)" />
                  <rect x="138" y="106" width="38" height="34" rx="7" transform="rotate(5 157 123)" />
                  <rect x="176" y="108" width="34" height="32" rx="7" transform="rotate(-5 193 124)" />
                </g>
              )}

              {/* Steam / Gas */}
              {sim.phase === 'gas' && (
                <g>
                  {/* Shallow boiling water remnant */}
                  <rect x="107" y="160" width="136" height="24" rx="4" fill="#99f6e4" fillOpacity="0.6" />
                  <g fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.65">
                    <path d="M135 148 C126 126, 144 108, 134 80" />
                    <path d="M175 146 C188 122, 162 100, 176 70" />
                    <path d="M214 148 C204 126, 224 106, 212 78" />
                  </g>
                  <circle cx="152" cy="170" r="3" fill="#ffffff" />
                  <circle cx="192" cy="172" r="2.5" fill="#ffffff" />
                </g>
              )}

              {/* Heat / Cool visual indicator under beaker */}
              {sim.temperatureC >= 50 && (
                <path
                  d="M150 192 Q158 178 166 192 Q175 170 184 192 Q192 178 200 192 Z"
                  fill="#f97316"
                  opacity={sim.temperatureC >= 100 ? '0.95' : '0.6'}
                />
              )}
              {sim.temperatureC <= 0 && (
                <g fill="#38bdf8" opacity="0.85">
                  <rect x="132" y="186" width="86" height="6" rx="3" />
                </g>
              )}

              {/* Glass measurement ticks */}
              <g stroke="#94a3b8" strokeWidth="1.5">
                <line x1="112" y1="84" x2="124" y2="84" />
                <line x1="112" y1="114" x2="124" y2="114" />
                <line x1="112" y1="144" x2="124" y2="144" />
              </g>
            </g>
          )}

          {/* Thermometer mounted on right */}
          <g>
            <rect
              x="292"
              y="36"
              width="18"
              height="132"
              rx="9"
              fill="#f1f5f9"
              stroke="#475569"
              strokeWidth="2"
            />
            <rect
              x="297"
              y={162 - mercuryHeight}
              width="8"
              height={mercuryHeight}
              rx="4"
              fill={mercuryColor}
            />
            <circle cx="301" cy="174" r="14" fill={mercuryColor} stroke="#475569" strokeWidth="2" />
            <text x="318" y="44" fontSize="10" fill="#64748b">120°</text>
            <text x="318" y="62" fontSize="10" fill="#b91c1c" fontWeight="600">100°</text>
            <text x="318" y="154" fontSize="10" fill="#0369a1" fontWeight="600">0°</text>
          </g>
        </svg>

        {/* Controls specific to card */}
        {sim.eventCard === 'kapur_barus' ? (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="lab-sublimation-days" className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>Waktu didiamkan di udara terbuka</span>
              </label>
              <span className="font-mono tabular-nums text-teal-700">
                {sim.sublimationDays} hari
              </span>
            </div>
            <input
              id="lab-sublimation-days"
              type="range"
              min={0}
              max={PHASE_SUBLIMATION_MAX_DAYS}
              step={1}
              disabled={disabled}
              value={sim.sublimationDays}
              onChange={(e) => handleDays(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer disabled:cursor-not-allowed"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Hari 0 (utuh)</span>
              <span>Hari {PHASE_SUBLIMATION_MAX_DAYS} (habis)</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="lab-temp-slider">Suhu wadah</label>
                <span className="font-mono tabular-nums text-teal-800">{sim.temperatureC} °C</span>
              </div>
              <input
                id="lab-temp-slider"
                type="range"
                min={PHASE_TEMP_MIN}
                max={PHASE_TEMP_MAX}
                step={5}
                disabled={disabled}
                value={sim.temperatureC}
                onChange={(e) => handleTemp(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer disabled:cursor-not-allowed"
              />
              <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>−10 °C (es)</span>
                <span>0 °C</span>
                <span>50 °C</span>
                <span>100 °C (uap)</span>
                <span>120 °C</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={disabled || sim.temperatureC <= PHASE_TEMP_MIN}
                onClick={() => handleTemp(sim.temperatureC - 15)}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap ${motionClass} ${
                  disabled || sim.temperatureC <= PHASE_TEMP_MIN
                    ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100 cursor-pointer'
                }`}
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Dinginkan (−15°C)</span>
              </button>
              <button
                type="button"
                disabled={disabled || sim.temperatureC >= PHASE_TEMP_MAX}
                onClick={() => handleTemp(sim.temperatureC + 15)}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap ${motionClass} ${
                  disabled || sim.temperatureC >= PHASE_TEMP_MAX
                    ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 cursor-pointer'
                }`}
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Panaskan (+15°C)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Choice selector for naming the event / explanation */}
      {choices.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">Pilih nama peristiwa atau penjelasan yang tepat</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Pilihan peristiwa perubahan wujud">
            {choices.map((choice) => {
              const selected = sim.selectedChoiceKey === choice.key;
              return (
                <button
                  key={choice.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => handleChoice(choice.key)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium ${motionClass} ${
                    selected
                      ? 'bg-teal-600 text-white border-teal-700 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-teal-50 hover:border-teal-300'
                  } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
