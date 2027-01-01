import type { ComicCharacterKey } from '../../types/comic';
import { getCharacterDisplayName } from './ComicCharacters';

interface SpeechBalloonProps {
  speaker: ComicCharacterKey;
  speakerLabel?: string;
  text: string;
  side?: 'left' | 'right' | 'center';
}

export function SpeechBalloon({ speaker, speakerLabel, text, side = 'left' }: SpeechBalloonProps) {
  const displaySpeaker = speakerLabel || getCharacterDisplayName(speaker);
  const accentBorder =
    speaker === 'sasa'
      ? 'border-amber-400'
      : speaker === 'dika'
        ? 'border-emerald-400'
        : speaker === 'dokter'
          ? 'border-teal-400'
          : speaker === 'pedagang'
            ? 'border-violet-400'
            : 'border-sky-400';

  const tailAlign =
    side === 'right'
      ? 'right-8'
      : side === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'left-8';

  return (
    <div
      className={`relative rounded-2xl border-2 ${accentBorder} bg-white/95 px-4 py-3 shadow-sm text-slate-900`}
    >
      <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700 mb-0.5">
        {displaySpeaker}
      </p>
      <p className="text-sm sm:text-base font-medium leading-snug text-slate-800">
        {text}
      </p>
      {/* Directional speech tail */}
      <span
        aria-hidden="true"
        className={`absolute -bottom-2.5 ${tailAlign} w-4 h-4 rotate-45 bg-white border-r-2 border-b-2 ${accentBorder}`}
      />
    </div>
  );
}

export function NarrationBox({
  text,
  tone = 'top',
}: {
  text: string;
  tone?: 'top' | 'closing';
}) {
  return (
    <div
      className={
        tone === 'closing'
          ? 'rounded-2xl border-2 border-blue-300 bg-blue-50 px-4 py-3 text-center text-sm sm:text-base font-bold text-blue-900 shadow-sm'
          : 'rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-2.5 text-sm sm:text-[15px] font-medium leading-snug text-amber-950 shadow-sm'
      }
    >
      {text}
    </div>
  );
}

export function SoundEffectBadge({ text }: { text: string }) {
  return (
    <span
      aria-label={`Efek bunyi: ${text}`}
      className="inline-block -rotate-6 rounded-xl bg-yellow-300 border-2 border-slate-900 px-2.5 py-1 font-display text-lg sm:text-xl font-black italic tracking-wide text-slate-900 shadow-[2px_2px_0_#0f172a]"
    >
      {text}
    </span>
  );
}
