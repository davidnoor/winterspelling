import { soundEngine } from './soundEngine';
import { speakText } from './speech';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  startFreq: number,
  endFreq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.16,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + duration * 0.2);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const SOLO_PHRASES = [
  "Hello!",
  "I'm still here!",
  "Ready when you are!",
  "Let's spell this one!",
];

/**
 * Plays a gentle, fun sound for the active companion (or speaks a friendly nudge if solo)
 * and returns a short speech-bubble caption to show next to the character.
 */
export function playIdleNudge(companionId: string, nudgeCount: number): string {
  const sfxOn = soundEngine.isSfxEnabled();
  const ctx = sfxOn ? getAudioContext() : null;

  if (companionId === 'comp-owl') {
    if (ctx) {
      // Classic gentle "hoo... hoo-hoo!"
      playTone(ctx, 430, 360, 0, 0.22, 'sine', 0.16);
      playTone(ctx, 410, 320, 0.3, 0.34, 'sine', 0.16);
    }
    return nudgeCount % 2 === 0 ? 'Hoo-hoo!' : 'Hoo? Still here!';
  }

  if (companionId === 'comp-cat') {
    if (ctx) {
      // Cute rising-then-falling "mee-ow"
      playTone(ctx, 560, 820, 0, 0.18, 'triangle', 0.14);
      playTone(ctx, 820, 440, 0.18, 0.32, 'triangle', 0.14);
    }
    return nudgeCount % 2 === 0 ? 'Meow!' : 'Mrrrow?';
  }

  if (companionId === 'comp-bunny') {
    if (ctx) {
      // Soft happy double-squeak
      playTone(ctx, 880, 1260, 0, 0.11, 'sine', 0.12);
      playTone(ctx, 920, 1340, 0.16, 0.12, 'sine', 0.12);
    }
    return nudgeCount % 2 === 0 ? 'Squeak squeak!' : '*sniff sniff*';
  }

  if (companionId === 'comp-dragon') {
    if (ctx) {
      // Playful little baby-dragon purr-roar
      playTone(ctx, 240, 170, 0, 0.22, 'sawtooth', 0.07);
      playTone(ctx, 210, 130, 0.2, 0.26, 'sawtooth', 0.06);
    }
    return nudgeCount % 2 === 0 ? 'Mini rawr!' : '*happy puff*';
  }

  if (companionId === 'comp-unicorn') {
    if (ctx) {
      // Twinkling magical chime arpeggio
      playTone(ctx, 587, 587, 0, 0.16, 'sine', 0.12);
      playTone(ctx, 740, 740, 0.1, 0.16, 'sine', 0.12);
      playTone(ctx, 880, 880, 0.2, 0.18, 'sine', 0.12);
      playTone(ctx, 1175, 1175, 0.3, 0.28, 'sine', 0.12);
    }
    return nudgeCount % 2 === 0 ? '*sparkle chime!*' : 'Neigh! ✨';
  }

  // No companion — character calls out gently!
  const phrase = SOLO_PHRASES[nudgeCount % SOLO_PHRASES.length];
  if (sfxOn) {
    speakText(phrase, 0.96);
  }
  return phrase;
}
