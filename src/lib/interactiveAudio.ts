/**
 * Short, gentle Web Audio API sound effects (< 0.6s, low volume, zero external files/CDN).
 * Strictly respects the student's `soundEnabled` toggle (OFF by default).
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!sharedCtx) {
      sharedCtx = new Ctx();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => undefined);
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  params: {
    freq: number;
    startOffset: number;
    duration: number;
    peakGain: number;
    type?: OscillatorType;
  }
): void {
  const now = ctx.currentTime + params.startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = params.type ?? 'sine';
  osc.frequency.setValueAtTime(params.freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(params.peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + params.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + params.duration + 0.02);
}

/** Cheerful soft rising two-note chime (~0.34s). */
export function playCorrectChime(soundEnabled: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { freq: 523.25, startOffset: 0, duration: 0.16, peakGain: 0.06, type: 'triangle' });
  playTone(ctx, { freq: 659.25, startOffset: 0.1, duration: 0.24, peakGain: 0.06, type: 'triangle' });
}

/** Soft, neutral encouraging tone (~0.24s) — never harsh or alarming. */
export function playGentleWrongTone(soundEnabled: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { freq: 329.63, startOffset: 0, duration: 0.14, peakGain: 0.045, type: 'sine' });
  playTone(ctx, { freq: 293.66, startOffset: 0.09, duration: 0.15, peakGain: 0.04, type: 'sine' });
}

/** Brief gentle completion fanfare (~0.52s). */
export function playChallengeFanfare(soundEnabled: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { freq: 523.25, startOffset: 0, duration: 0.14, peakGain: 0.055, type: 'triangle' });
  playTone(ctx, { freq: 659.25, startOffset: 0.11, duration: 0.15, peakGain: 0.055, type: 'triangle' });
  playTone(ctx, { freq: 783.99, startOffset: 0.22, duration: 0.28, peakGain: 0.06, type: 'triangle' });
}
