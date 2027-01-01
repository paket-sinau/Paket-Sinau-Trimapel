import type { VirtualLabSimProps } from './FractionLabSim';
import type { LabChoiceOption } from '../../types/virtualLab';
import {
  FRICTION_DISTANCE_CM,
  getBlockSlideDistance,
  normalizePushPullState,
} from '../../utils/virtualLabWave5';
import {
  CauseEffectStage,
  IpasChoiceCards,
  IpasReadoutBanner,
} from './familyEHPrimitives';

const FRICTION_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'licin_gesek_kecil', label: 'Permukaan licin, karena gaya geseknya lebih kecil' },
  { key: 'kasar_gesek_kecil', label: 'Permukaan kasar, karena gaya geseknya lebih kecil' },
  { key: 'sama_jauh', label: 'Keduanya sama jauh karena kekuatan dorongnya sama' },
];

const SLINGSHOT_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'gaya_pegas', label: 'Gaya pegas' },
  { key: 'gaya_magnet', label: 'Gaya magnet' },
  { key: 'gaya_gravitasi', label: 'Gaya gravitasi' },
];

const CLAY_CHOICES: ReadonlyArray<LabChoiceOption> = [
  { key: 'ubah_bentuk', label: 'Mengubah bentuk benda' },
  { key: 'ubah_warna', label: 'Mengubah warna benda' },
  { key: 'ubah_suhu', label: 'Mengubah suhu benda' },
];

export function PushPullLabSim({
  state,
  onChange,
  disabled = false,
  reduceMotion = false,
}: VirtualLabSimProps) {
  const sim = normalizePushPullState(state);
  const motionCls = reduceMotion ? '' : 'transition-all duration-500 ease-out';

  const blockDist = sim.simulationRun ? getBlockSlideDistance(sim.activeSurface) : 0;
  const blockX = 40 + (blockDist / 100) * 340;
  const bothTested = sim.testedSurfaces.includes('licin') && sim.testedSurfaces.includes('kasar');

  return (
    <div className="space-y-4">
      {sim.mode === 'friction_compare' && (
        <>
          <IpasReadoutBanner
            title="Percobaan Gaya Gesek"
            valueText={bothTested ? 'Kedua permukaan sudah diuji!' : `Uji: ${sim.testedSurfaces.length}/2 permukaan`}
            subtitle={`Permukaan aktif: ${sim.activeSurface === 'licin' ? 'Licin (keramik halus)' : 'Kasar (karpet berpasir)'}.`}
            statusBadge={bothTested ? { label: 'Lengkap 2/2', tone: 'good' } : { label: 'Jalankan keduanya', tone: 'teal' }}
          />

          <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Pilih permukaan lintasan">
            {(['licin', 'kasar'] as const).map((surf) => {
              const active = sim.activeSurface === surf;
              const done = sim.testedSurfaces.includes(surf);
              return (
                <button
                  key={surf}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...sim,
                      activeSurface: surf,
                      simulationRun: false,
                    } as unknown as Record<string, unknown>)
                  }
                  className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                    active
                      ? 'bg-teal-600 border-teal-700 text-white'
                      : 'bg-white border-teal-200 text-teal-900 hover:bg-teal-50'
                  }`}
                >
                  {surf === 'licin' ? 'Permukaan Licin' : 'Permukaan Kasar'} {done ? '✓' : ''}
                </button>
              );
            })}
          </div>

          <CauseEffectStage
            stageLabel={`Lintasan ${sim.activeSurface === 'licin' ? 'Licin' : 'Kasar'} (kekuatan dorong sama)`}
            runLabel="Dorong Balok"
            disabled={disabled}
            observationText={
              sim.simulationRun
                ? `Balok meluncur sejauh ${blockDist} cm di permukaan ${sim.activeSurface}.`
                : 'Tekan tombol Dorong Balok pada masing-masing permukaan (licin dan kasar) untuk membandingkan jarak luncurnya.'
            }
            onRun={() => {
              const nextTested = sim.testedSurfaces.includes(sim.activeSurface)
                ? sim.testedSurfaces
                : [...sim.testedSurfaces, sim.activeSurface];
              onChange({
                ...sim,
                testedSurfaces: nextTested,
                simulationRun: true,
              } as unknown as Record<string, unknown>);
            }}
            onReset={() =>
              onChange({
                ...sim,
                testedSurfaces: [],
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <svg
              viewBox="0 0 460 116"
              className="w-full h-auto select-none"
              role="img"
              aria-label={`Lintasan ${sim.activeSurface}. Jarak luncur balok ${blockDist} cm.`}
            >
              {/* Track */}
              <rect
                x={28}
                y={74}
                width={404}
                height={18}
                rx={6}
                fill={sim.activeSurface === 'licin' ? '#ccfbf1' : '#fde68a'}
                stroke={sim.activeSurface === 'licin' ? '#0f766e' : '#b45309'}
                strokeWidth={2}
              />
              {sim.activeSurface === 'kasar' &&
                Array.from({ length: 18 }, (_, i) => (
                  <circle key={i} cx={44 + i * 21} cy={83} r={2} fill="#b45309" />
                ))}
              {/* Previous marker ghost */}
              {sim.testedSurfaces.includes('licin') && (
                <line x1={40 + (FRICTION_DISTANCE_CM.licin / 100) * 340} y1={22} x2={40 + (FRICTION_DISTANCE_CM.licin / 100) * 340} y2={74} stroke="#0d9488" strokeDasharray="4 3" strokeWidth={2} />
              )}
              {sim.testedSurfaces.includes('kasar') && (
                <line x1={40 + (FRICTION_DISTANCE_CM.kasar / 100) * 340} y1={22} x2={40 + (FRICTION_DISTANCE_CM.kasar / 100) * 340} y2={74} stroke="#d97706" strokeDasharray="4 3" strokeWidth={2} />
              )}
              {/* Moving block */}
              <g transform={`translate(${blockX}, 34)`} className={motionCls}>
                <rect x={-16} y={0} width={44} height={38} rx={6} fill="#0d9488" stroke="#115e59" strokeWidth={2} />
                <text x={6} y={24} textAnchor="middle" className="fill-white text-[10px] font-bold">
                  Balok
                </text>
              </g>
              <text x={28} y={108} className="fill-slate-600 text-[10px] font-semibold">0 cm</text>
              <text x={432} y={108} textAnchor="end" className="fill-slate-600 text-[10px] font-semibold">100 cm</text>
            </svg>
            {bothTested && (
              <p className="text-[11px] font-semibold text-slate-700 mt-1 tabular-nums">
                Perbandingan: Licin = {FRICTION_DISTANCE_CM.licin} cm · Kasar = {FRICTION_DISTANCE_CM.kasar} cm
              </p>
            )}
          </CauseEffectStage>

          <IpasChoiceCards
            label="Permukaan mana membuat balok meluncur paling jauh dan mengapa?"
            options={FRICTION_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'slingshot_pull' && (
        <>
          <CauseEffectStage
            stageLabel="Simulasi Ketapel Karet"
            runLabel={sim.slingshotPulled ? 'Lepas & Tarik Lagi' : 'Tarik Ketapel'}
            disabled={disabled}
            observationText={
              sim.slingshotPulled
                ? 'Karet ketapel meregang saat ditarik lalu menyimpan tenaga untuk melontarkan batu.'
                : 'Tekan tombol Tarik Ketapel untuk melihat karet meregang dan melontarkan bola.'
            }
            onRun={() =>
              onChange({
                ...sim,
                slingshotPulled: true,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                slingshotPulled: false,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <svg viewBox="0 0 420 120" className="w-full h-auto select-none" role="img" aria-label={sim.slingshotPulled ? 'Karet ketapel ditarik meregang' : 'Ketapel dalam keadaan santai'}>
              {/* Y-frame */}
              <path d="M 180 110 L 180 62 L 145 24 M 180 62 L 215 24" fill="none" stroke="#78350f" strokeWidth={10} strokeLinecap="round" />
              {/* Elastic band */}
              <line x1={145} y1={24} x2={sim.slingshotPulled ? 92 : 180} y2={sim.slingshotPulled ? 68 : 42} stroke="#0d9488" strokeWidth={5} className={motionCls} />
              <line x1={215} y1={24} x2={sim.slingshotPulled ? 92 : 180} y2={sim.slingshotPulled ? 68 : 42} stroke="#0d9488" strokeWidth={5} className={motionCls} />
              {/* Pouch & stone */}
              <circle cx={sim.slingshotPulled ? 92 : 180} cy={sim.slingshotPulled ? 68 : 42} r={11} fill="#334155" className={motionCls} />
              {sim.slingshotPulled && (
                <text x={256} y={66} className="fill-teal-800 text-[12px] font-bold">
                  ← Karet meregang kuat!
                </text>
              )}
            </svg>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Gaya apa yang bekerja saat karet ketapel ditarik lalu dilepaskan?"
            options={SLINGSHOT_CHOICES}
            selectedKey={sim.selectedChoiceKey}
            disabled={disabled}
            onSelect={(selectedChoiceKey) =>
              onChange({ ...sim, selectedChoiceKey } as unknown as Record<string, unknown>)
            }
          />
        </>
      )}

      {sim.mode === 'clay_press' && (
        <>
          <CauseEffectStage
            stageLabel="Simulasi Plastisin Lunak"
            runLabel={sim.clayPressed ? 'Sudah Ditekan' : 'Tekan Plastisin'}
            disabled={disabled}
            observationText={
              sim.clayPressed
                ? 'Setelah ditekan dari atas, bola plastisin berubah menjadi pipih.'
                : 'Tekan tombol Tekan Plastisin untuk melihat akibat dorongan tangan pada plastisin.'
            }
            onRun={() =>
              onChange({
                ...sim,
                clayPressed: true,
                simulationRun: true,
              } as unknown as Record<string, unknown>)
            }
            onReset={() =>
              onChange({
                ...sim,
                clayPressed: false,
                simulationRun: false,
                selectedChoiceKey: null,
              } as unknown as Record<string, unknown>)
            }
          >
            <svg viewBox="0 0 420 120" className="w-full h-auto select-none" role="img" aria-label={sim.clayPressed ? 'Plastisin berubah menjadi pipih setelah ditekan' : 'Plastisin masih berbentuk bola bulat'}>
              <rect x={80} y={96} width={260} height={10} rx={5} fill="#cbd5e1" />
              {/* Hand press arrow */}
              <g transform={`translate(210, ${sim.clayPressed ? 42 : 16})`} className={motionCls}>
                <rect x={-32} y={0} width={64} height={16} rx={8} fill="#f59e0b" stroke="#b45309" strokeWidth={2} />
                <text x={0} y={12} textAnchor="middle" className="fill-white text-[9px] font-bold">Dorong</text>
              </g>
              {/* Clay ellipse */}
              <ellipse
                cx={210}
                cy={sim.clayPressed ? 82 : 66}
                rx={sim.clayPressed ? 74 : 34}
                ry={sim.clayPressed ? 14 : 30}
                fill="#0d9488"
                stroke="#115e59"
                strokeWidth={2.5}
                className={motionCls}
              />
            </svg>
          </CauseEffectStage>

          <IpasChoiceCards
            label="Apa pengaruh gaya saat kamu menekan plastisin?"
            options={CLAY_CHOICES}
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
