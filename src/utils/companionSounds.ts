import { soundEngine } from './soundEngine';
import { speakText } from './speech';

const SOLO_PHRASES = [
  "Hello!",
  "I'm still here!",
  "Yoo-hoo! Ready when you are!",
  "Hey there! Let's spell this one together!",
];

let companionUnduckTimer: number | undefined;

function duckBriefly(durationMs: number) {
  if (companionUnduckTimer !== undefined) {
    window.clearTimeout(companionUnduckTimer);
  }
  soundEngine.duckMusic(true);
  companionUnduckTimer = window.setTimeout(() => {
    companionUnduckTimer = undefined;
    soundEngine.duckMusic(false);
  }, durationMs);
}

/**
 * Plays a progressively louder and longer reminder sound for the active companion
 * (while briefly ducking background music so it cuts through clearly on iPad speakers),
 * or speaks a friendly callout if solo. Returns a matching speech-bubble caption.
 */
export function playIdleNudge(companionId: string, nudgeCount: number): string {
  const sfxOn = soundEngine.isSfxEnabled();
  // Escalation tier: 0 (first) -> 1 (louder/longer) -> 2 (even bigger) -> 3 (max playful)
  const level = Math.min(3, nudgeCount);
  const vol = 1 + level * 0.45; // 1.0 -> 1.45 -> 1.9 -> 2.35
  const len = 1 + level * 0.35; // 1.0 -> 1.35 -> 1.7 -> 2.05

  if (companionId === 'comp-owl') {
    if (sfxOn) {
      const totalMs = Math.round((0.85 + level * 0.45) * 1000);
      duckBriefly(totalMs);
      const gain = Math.min(0.45, 0.22 * vol);
      // Warm resonant owl hoot (sine + soft triangle body)
      const hoot = (offset: number, startF: number, endF: number, dur: number) => {
        soundEngine.playTone(startF, endF, offset, dur, 'sine', gain);
        soundEngine.playTone(startF * 1.5, endF * 1.5, offset, dur * 0.85, 'triangle', gain * 0.22);
      };
      hoot(0, 440, 365, 0.24 * len);
      hoot(0.28 * len, 420, 325, 0.36 * len);
      if (level >= 1) {
        hoot(0.68 * len, 460, 330, 0.42 * len);
      }
      if (level >= 2) {
        hoot(1.14 * len, 480, 310, 0.52 * len);
      }
    }
    const captions = [
      'Hoo-hoo!',
      'Hoo-hoo-HOOO!',
      'HOOO-HOOO! Yoo-hoo!',
      "HOOOOOO! Don't forget me!",
    ];
    return captions[level];
  }

  if (companionId === 'comp-cat') {
    if (sfxOn) {
      const totalMs = Math.round((0.8 + level * 0.45) * 1000);
      duckBriefly(totalMs);
      const gain = Math.min(0.42, 0.2 * vol);
      const meow = (offset: number, dur: number, pitchShift = 1) => {
        soundEngine.playTone(540 * pitchShift, 860 * pitchShift, offset, dur * 0.38, 'triangle', gain);
        soundEngine.playTone(860 * pitchShift, 420 * pitchShift, offset + dur * 0.35, dur * 0.65, 'triangle', gain);
      };
      meow(0, 0.48 * len, 1);
      if (level >= 1) {
        meow(0.54 * len, 0.58 * len, 1.08);
      }
      if (level >= 2) {
        meow(1.18 * len, 0.72 * len, 1.15);
      }
    }
    const captions = [
      'Meow!',
      'Mee-ooow!',
      'MEEEOW! Over here!',
      'MEEEEEOOW! Play with me!',
    ];
    return captions[level];
  }

  if (companionId === 'comp-bunny') {
    if (sfxOn) {
      const totalMs = Math.round((0.75 + level * 0.4) * 1000);
      duckBriefly(totalMs);
      const gain = Math.min(0.4, 0.18 * vol);
      const count = 2 + level;
      for (let i = 0; i < count; i++) {
        const t = i * (0.18 * (0.85 + level * 0.12));
        soundEngine.playTone(860 + i * 70, 1340 + i * 90, t, 0.14 * len, 'sine', gain);
      }
    }
    const captions = [
      'Squeak squeak!',
      'Squeak! *thump thump*',
      'SQUEAK! Over here! 🥕',
      'SQUEEEAK! Ready to spell?',
    ];
    return captions[level];
  }

  if (companionId === 'comp-dragon') {
    if (sfxOn) {
      const totalMs = Math.round((0.85 + level * 0.45) * 1000);
      duckBriefly(totalMs);
      const gain = Math.min(0.28, 0.11 * vol);
      soundEngine.playTone(250, 155, 0, 0.28 * len, 'sawtooth', gain);
      soundEngine.playTone(220, 120, 0.26 * len, 0.38 * len, 'sawtooth', gain);
      if (level >= 1) {
        soundEngine.playTone(280, 110, 0.68 * len, 0.5 * len, 'sawtooth', gain * 1.15);
      }
    }
    const captions = [
      'Mini rawr!',
      'Raaawr! 🔥',
      'RAAAAWR! Hey there!',
      'ROOOOAAAR! Let’s spell!',
    ];
    return captions[level];
  }

  if (companionId === 'comp-unicorn') {
    if (sfxOn) {
      const totalMs = Math.round((0.9 + level * 0.4) * 1000);
      duckBriefly(totalMs);
      const gain = Math.min(0.38, 0.17 * vol);
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
      const count = Math.min(notes.length, 4 + level);
      for (let i = 0; i < count; i++) {
        soundEngine.playTone(notes[i], notes[i] * 1.02, i * 0.11, 0.24 * len, 'sine', gain);
      }
    }
    const captions = [
      '*sparkle chime!*',
      'Neigh! ✨✨',
      'NEIGH! Sparkle time!',
      '✨ NEIGH! Don’t forget me! ✨',
    ];
    return captions[level];
  }

  // No companion — character calls out gently!
  const phrase = SOLO_PHRASES[level % SOLO_PHRASES.length];
  if (sfxOn) {
    speakText(phrase, 0.96);
  }
  return phrase;
}
