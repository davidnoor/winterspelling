import { soundEngine } from './soundEngine';
import { speakText } from './speech';

const SOLO_PHRASES = [
  "Hello!",
  "I'm still here!",
  "Ready when you are!",
  "Let's spell this one!",
];

/**
 * Plays a gentle, fun sound for the active companion (or speaks a friendly nudge if solo)
 * using soundEngine's already-unlocked AudioContext so it works reliably on iPadOS/iOS,
 * and returns a short speech-bubble caption to show next to the character.
 */
export function playIdleNudge(companionId: string, nudgeCount: number): string {
  const sfxOn = soundEngine.isSfxEnabled();

  if (companionId === 'comp-owl') {
    if (sfxOn) {
      // Classic gentle "hoo... hoo-hoo!"
      soundEngine.playTone(430, 360, 0, 0.22, 'sine', 0.18);
      soundEngine.playTone(410, 320, 0.3, 0.34, 'sine', 0.18);
    }
    return nudgeCount % 2 === 0 ? 'Hoo-hoo!' : 'Hoo? Still here!';
  }

  if (companionId === 'comp-cat') {
    if (sfxOn) {
      // Cute rising-then-falling "mee-ow"
      soundEngine.playTone(560, 820, 0, 0.18, 'triangle', 0.16);
      soundEngine.playTone(820, 440, 0.18, 0.32, 'triangle', 0.16);
    }
    return nudgeCount % 2 === 0 ? 'Meow!' : 'Mrrrow?';
  }

  if (companionId === 'comp-bunny') {
    if (sfxOn) {
      // Soft happy double-squeak
      soundEngine.playTone(880, 1260, 0, 0.11, 'sine', 0.14);
      soundEngine.playTone(920, 1340, 0.16, 0.12, 'sine', 0.14);
    }
    return nudgeCount % 2 === 0 ? 'Squeak squeak!' : '*sniff sniff*';
  }

  if (companionId === 'comp-dragon') {
    if (sfxOn) {
      // Playful little baby-dragon purr-roar
      soundEngine.playTone(240, 170, 0, 0.22, 'sawtooth', 0.08);
      soundEngine.playTone(210, 130, 0.2, 0.26, 'sawtooth', 0.07);
    }
    return nudgeCount % 2 === 0 ? 'Mini rawr!' : '*happy puff*';
  }

  if (companionId === 'comp-unicorn') {
    if (sfxOn) {
      // Twinkling magical chime arpeggio
      soundEngine.playTone(587, 587, 0, 0.16, 'sine', 0.14);
      soundEngine.playTone(740, 740, 0.1, 0.16, 'sine', 0.14);
      soundEngine.playTone(880, 880, 0.2, 0.18, 'sine', 0.14);
      soundEngine.playTone(1175, 1175, 0.3, 0.28, 'sine', 0.14);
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
