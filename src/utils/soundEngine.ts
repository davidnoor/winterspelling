/**
 * Original Web Audio Sound Engine for Winter's Spelling
 *
 * Features:
 * - Warm stereo delay/ambience bus + multi-voice procedural synthesis
 * - 6 genuinely distinct per-world musical arrangements (Rhodes, orchestral strings,
 *   acoustic guitar + flute, analog space synth, café jazz, chill lo-fi)
 * - Automatic music ducking whenever spoken words/sentences play
 * - Crisp, joyful, tactile UI & gameplay sound effects
 * - Separate Music & SFX mute toggles persisted in localStorage
 */

export type MusicTrackId =
  | 'home'
  | 'cozy-magic'
  | 'nature-pals'
  | 'space-quest'
  | 'craft-bakery'
  | 'mythical-skies'
  | 'coral-cove'
  | 'dino-valley'
  | 'custom';

const MUSIC_PREF_KEY = 'winters-spelling:music-enabled:v1';
const SFX_PREF_KEY = 'winters-spelling:sfx-enabled:v1';

type AudioSessionType = 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';

export function setBrowserAudioSession(type: AudioSessionType): void {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: AudioSessionType } };
    if (nav.audioSession) {
      nav.audioSession.type = type;
    }
  } catch {
    // Ignore on browsers that don't expose navigator.audioSession
  }
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface BarChord {
  bass: number;
  chord: number[];
  lead: number[]; // 8 eighth-note slots per bar (0 = rest)
}

interface RichTrack {
  bpm: number;
  style: 'rhodes' | 'orchestral' | 'folk' | 'woodland' | 'space' | 'jazz' | 'lofi';
  bars: BarChord[];
}

const RICH_TRACKS: Record<MusicTrackId, RichTrack> = {
  // Home: Warm Rhodes electric piano + soft string pads (Cmaj7 -> Am9 -> Fmaj7 -> G6)
  home: {
    bpm: 92,
    style: 'rhodes',
    bars: [
      { bass: 48, chord: [60, 64, 67, 71], lead: [76, 0, 74, 72, 0, 71, 72, 0] },
      { bass: 45, chord: [57, 60, 64, 71], lead: [72, 0, 76, 79, 0, 76, 74, 0] },
      { bass: 41, chord: [53, 57, 60, 64], lead: [72, 0, 69, 72, 0, 74, 76, 0] },
      { bass: 43, chord: [55, 59, 62, 64], lead: [74, 0, 71, 67, 0, 71, 74, 0] },
    ],
  },
  // Starlight Castle: Lush F-Lydian orchestral strings + deep cello + echoing glass harp
  'cozy-magic': {
    bpm: 78,
    style: 'orchestral',
    bars: [
      { bass: 41, chord: [53, 57, 60, 64, 67], lead: [72, 76, 79, 81, 0, 79, 76, 0] },
      { bass: 43, chord: [55, 59, 62, 64, 69], lead: [74, 79, 83, 81, 0, 76, 74, 0] },
      { bass: 40, chord: [52, 55, 59, 62, 67], lead: [71, 74, 79, 76, 0, 74, 71, 0] },
      { bass: 45, chord: [57, 60, 64, 67, 71], lead: [72, 76, 81, 79, 0, 76, 72, 0] },
    ],
  },
  // Whispering Woods: Serene, sun-dappled woodland pads + gentle harp + slow breathy flute (no shaker)
  'nature-pals': {
    bpm: 72,
    style: 'woodland',
    bars: [
      { bass: 43, chord: [55, 59, 62, 66], lead: [74, 0, 0, 76, 79, 0, 0, 0] },
      { bass: 40, chord: [52, 55, 59, 62], lead: [76, 0, 0, 74, 71, 0, 0, 0] },
      { bass: 48, chord: [55, 59, 60, 64], lead: [72, 0, 0, 74, 76, 0, 74, 0] },
      { bass: 50, chord: [57, 59, 62, 66], lead: [74, 0, 0, 71, 0, 0, 0, 0] },
    ],
  },
  // Cosmic Rocket: Analog detuned synth pads + deep sub-bass + wide echoing nebula arps
  'space-quest': {
    bpm: 74,
    style: 'space',
    bars: [
      { bass: 38, chord: [50, 57, 60, 64, 69], lead: [74, 0, 76, 0, 81, 0, 76, 0] },
      { bass: 46, chord: [53, 58, 62, 65, 69], lead: [77, 0, 74, 0, 72, 0, 69, 0] },
      { bass: 43, chord: [55, 58, 62, 65, 69], lead: [74, 0, 70, 0, 69, 0, 72, 0] },
      { bass: 45, chord: [52, 57, 62, 64, 67], lead: [76, 0, 74, 0, 69, 0, 0, 0] },
    ],
  },
  // Cupcake Studio: Cozy Parisian café lo-fi jazz piano + upright walking bass + brush
  'craft-bakery': {
    bpm: 108,
    style: 'jazz',
    bars: [
      { bass: 41, chord: [57, 60, 64, 65], lead: [72, 0, 76, 77, 0, 76, 72, 0] },
      { bass: 50, chord: [57, 60, 62, 65], lead: [74, 0, 72, 69, 0, 72, 74, 0] },
      { bass: 43, chord: [55, 58, 62, 65], lead: [70, 0, 74, 77, 0, 74, 72, 0] },
      { bass: 48, chord: [55, 58, 62, 64], lead: [72, 0, 70, 69, 0, 67, 69, 0] },
    ],
  },
  // Mythical Skies: Soaring E-Lydian celestial harp + airy flute + sweeping pads
  'mythical-skies': {
    bpm: 84,
    style: 'orchestral',
    bars: [
      { bass: 40, chord: [52, 56, 59, 63, 66], lead: [76, 78, 83, 80, 0, 76, 75, 0] },
      { bass: 42, chord: [54, 58, 61, 64, 68], lead: [78, 80, 83, 85, 0, 80, 78, 0] },
      { bass: 44, chord: [56, 59, 63, 66, 71], lead: [75, 78, 80, 76, 0, 75, 71, 0] },
      { bass: 47, chord: [59, 63, 66, 68, 71], lead: [76, 80, 83, 78, 0, 75, 76, 0] },
    ],
  },
  // Coral Cove: Shimmering undersea Rhodes & warm wave pads in Bb major
  'coral-cove': {
    bpm: 90,
    style: 'rhodes',
    bars: [
      { bass: 46, chord: [58, 62, 65, 69], lead: [74, 0, 77, 81, 0, 77, 74, 0] },
      { bass: 43, chord: [55, 58, 62, 65], lead: [72, 0, 74, 77, 0, 74, 70, 0] },
      { bass: 39, chord: [51, 55, 58, 62], lead: [70, 0, 74, 77, 0, 79, 77, 0] },
      { bass: 41, chord: [53, 57, 60, 62], lead: [74, 0, 72, 69, 0, 72, 74, 0] },
    ],
  },
  // Dino Valley: Warm adventurous prehistoric folk guitar + flute + shaker in D major
  'dino-valley': {
    bpm: 106,
    style: 'folk',
    bars: [
      { bass: 50, chord: [57, 62, 66, 69], lead: [74, 0, 76, 78, 81, 0, 78, 74] },
      { bass: 47, chord: [54, 59, 62, 66], lead: [71, 0, 74, 78, 0, 76, 74, 0] },
      { bass: 43, chord: [55, 59, 62, 66], lead: [71, 0, 74, 79, 0, 78, 74, 0] },
      { bass: 45, chord: [57, 61, 64, 67], lead: [76, 0, 73, 69, 0, 73, 76, 0] },
    ],
  },
  // My Word List: Chill lo-fi study groove (Amaj7 -> F#m9 -> Dmaj7 -> E6)
  custom: {
    bpm: 86,
    style: 'lofi',
    bars: [
      { bass: 45, chord: [57, 61, 64, 68], lead: [73, 0, 76, 0, 80, 76, 73, 0] },
      { bass: 42, chord: [54, 57, 61, 68], lead: [76, 0, 73, 0, 71, 73, 0, 0] },
      { bass: 50, chord: [57, 61, 62, 66], lead: [73, 0, 74, 76, 0, 74, 73, 0] },
      { bass: 40, chord: [56, 59, 61, 64], lead: [71, 0, 68, 71, 0, 73, 0, 0] },
    ],
  },
};

function readBoolPref(key: string, defaultValue: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return raw === 'true';
  } catch {
    return defaultValue;
  }
}

function writeBoolPref(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // ignore
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicMaster: GainNode | null = null;
  private musicDry: GainNode | null = null;
  private musicWetSend: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private musicEnabled = true;
  private sfxEnabled = true;
  private isDucked = false;
  private isPageHidden = false;
  private activeTrack: MusicTrackId = 'home';
  private stepIndex = 0;
  private loopTimer: number | null = null;
  private unlocked = false;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      this.musicEnabled = readBoolPref(MUSIC_PREF_KEY, true);
      this.sfxEnabled = readBoolPref(SFX_PREF_KEY, true);
      this.isPageHidden = typeof document !== 'undefined' ? document.hidden : false;
      this.attachUnlockListeners();
      this.attachVisibilityListeners();
    }
  }

  private attachVisibilityListeners() {
    const suspendForBackground = () => {
      this.isPageHidden = true;
      this.stopLoop();
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    };

    const resumeFromBackground = () => {
      this.isPageHidden = false;
      if (!this.unlocked) return;
      setBrowserAudioSession('playback');
      const ctx = this.ctx;
      if (!ctx) {
        if (this.musicEnabled && this.loopTimer === null) {
          this.startLoop();
        }
        return;
      }

      const onRunning = () => {
        if (!this.isPageHidden && ctx.state === 'running' && this.musicEnabled && this.loopTimer === null) {
          this.startLoop();
        }
      };

      if (ctx.state === 'suspended') {
        const cleanupGesture = () => {
          window.removeEventListener('pointerdown', resumeOnGesture);
          window.removeEventListener('touchend', resumeOnGesture);
          window.removeEventListener('keydown', resumeOnGesture);
        };
        const resumeOnGesture = () => {
          cleanupGesture();
          if (this.isPageHidden) return;
          setBrowserAudioSession('playback');
          ctx.resume().then(onRunning).catch(() => {});
        };
        ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              cleanupGesture();
            }
            onRunning();
          })
          .catch(() => {});
        // On iOS/iPadOS Safari, resuming after backgrounding can sometimes require a tap
        window.addEventListener('pointerdown', resumeOnGesture, { passive: true });
        window.addEventListener('touchend', resumeOnGesture, { passive: true });
        window.addEventListener('keydown', resumeOnGesture, { passive: true });
      } else {
        onRunning();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        suspendForBackground();
      } else {
        resumeFromBackground();
      }
    });
    window.addEventListener('pagehide', suspendForBackground);
    window.addEventListener('pageshow', () => {
      if (!document.hidden) {
        resumeFromBackground();
      }
    });
  }

  private attachUnlockListeners() {
    setBrowserAudioSession('playback');
    const tryUnlock = () => {
      setBrowserAudioSession('playback');
      this.unlocked = true;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const onRunning = () => {
        if (ctx.state === 'running') {
          if (this.musicEnabled && this.loopTimer === null) {
            this.startLoop();
          }
          window.removeEventListener('pointerdown', tryUnlock);
          window.removeEventListener('touchend', tryUnlock);
          window.removeEventListener('click', tryUnlock);
          window.removeEventListener('keydown', tryUnlock);
        }
      };

      if (ctx.state === 'suspended') {
        ctx.resume().then(onRunning).catch(() => {});
      } else {
        onRunning();
      }
    };

    window.addEventListener('pointerdown', tryUnlock, { passive: true });
    window.addEventListener('touchend', tryUnlock, { passive: true });
    window.addEventListener('click', tryUnlock, { passive: true });
    window.addEventListener('keydown', tryUnlock, { passive: true });

    // Also attempt immediate start for browsers/PWAs that permit autoplay
    const initialCtx = this.ensureContext();
    if (initialCtx && initialCtx.state === 'running' && this.musicEnabled) {
      this.unlocked = true;
      this.startLoop();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Master music bus with warm low-pass + lush echoing ambience send
      this.musicMaster = ctx.createGain();
      this.musicMaster.gain.value = this.musicEnabled ? 1 : 0;
      this.musicMaster.connect(ctx.destination);

      this.musicDry = ctx.createGain();
      this.musicDry.gain.value = 0.85;
      this.musicDry.connect(this.musicMaster);

      // Warm filtered stereo-feel echo/reverb tail
      this.musicWetSend = ctx.createGain();
      this.musicWetSend.gain.value = 0.34;

      const delayA = ctx.createDelay(1.0);
      delayA.delayTime.value = 0.32;
      const delayB = ctx.createDelay(1.0);
      delayB.delayTime.value = 0.48;

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1600;

      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;

      this.musicWetSend.connect(delayA);
      delayA.connect(wetFilter);
      wetFilter.connect(this.musicMaster);
      wetFilter.connect(delayB);
      delayB.connect(feedback);
      feedback.connect(delayA);

      // Crisp SFX bus
      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 1 : 0;
      this.sfxGain.connect(ctx.destination);

      // Soft white-noise buffer for brushed percussion / shaker
      const bufLen = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended' && this.unlocked && !this.isPageHidden) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    for (const fn of this.listeners) fn();
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    writeBoolPref(MUSIC_PREF_KEY, enabled);
    const ctx = this.ensureContext();
    if (ctx && this.musicMaster) {
      const target = enabled ? (this.isDucked ? 0.14 : 1) : 0;
      this.musicMaster.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
    }
    if (enabled && this.unlocked) {
      this.startLoop();
    } else if (!enabled) {
      this.stopLoop();
    }
    this.notify();
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    writeBoolPref(SFX_PREF_KEY, enabled);
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.04);
    }
    this.notify();
  }

  public setTrack(trackId: MusicTrackId): void {
    if (this.activeTrack === trackId) return;
    this.activeTrack = trackId;
    this.stepIndex = 0;
    if (this.musicEnabled && this.unlocked) {
      this.stopLoop();
      this.startLoop();
    }
  }

  /**
   * Smoothly lowers background music while spoken words/sentences or mic capture play.
   */
  public duckMusic(duck: boolean): void {
    this.isDucked = duck;
    if (!this.ctx || !this.musicMaster || !this.musicEnabled) return;
    const target = duck ? 0.14 : 1;
    this.musicMaster.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicMaster.gain.setTargetAtTime(target, this.ctx.currentTime, 0.09);
  }

  /**
   * Recovers Web Audio playback after SpeechRecognition releases the microphone.
   * Keeps the already-unlocked AudioContext alive (never closes/recreates it outside
   * a user gesture, which would re-lock audio on iPadOS Safari).
   */
  public recoverAfterMic(): void {
    // Explicitly restore iPadOS/iOS AVAudioSession from play-and-record back to full-volume playback
    setBrowserAudioSession('playback');

    const isSpeaking =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      window.speechSynthesis.speaking;

    if (!isSpeaking) {
      this.isDucked = false;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const restore = () => {
      if (this.musicMaster && this.musicEnabled) {
        const target = this.isDucked ? 0.14 : 1;
        this.musicMaster.gain.cancelScheduledValues(ctx.currentTime);
        this.musicMaster.gain.setValueAtTime(target, ctx.currentTime);
      }
      if (this.musicEnabled && this.loopTimer === null && ctx.state === 'running') {
        this.startLoop();
      }
    };

    if (ctx.state !== 'running') {
      ctx.resume().then(restore).catch(restore);
    } else {
      restore();
    }
  }

  private startLoop() {
    if (this.loopTimer !== null || !this.musicEnabled || this.isPageHidden) return;
    const track = RICH_TRACKS[this.activeTrack] ?? RICH_TRACKS.home;
    const stepSec = 60 / track.bpm / 2; // eighth-note duration
    const stepMs = Math.round(stepSec * 1000);

    const tick = () => {
      if (!this.musicEnabled || this.isPageHidden || (typeof document !== 'undefined' && document.hidden)) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const currentTrack = RICH_TRACKS[this.activeTrack] ?? RICH_TRACKS.home;
      const totalSteps = currentTrack.bars.length * 8;
      const pos = this.stepIndex % totalSteps;
      const barIdx = Math.floor(pos / 8);
      const beatStep = pos % 8; // 0..7 (8th notes in the bar)
      const bar = currentTrack.bars[barIdx];
      this.stepIndex += 1;

      const barDuration = stepSec * 8;

      if (currentTrack.style === 'rhodes') {
        if (beatStep === 0) {
          this.playPadChord(ctx, bar.chord, barDuration * 1.05, 0.018, 'sine', 1200);
          this.playWarmBass(ctx, bar.bass, barDuration * 0.9, 0.055);
        }
        if (beatStep === 0 || beatStep === 4) {
          this.playRhodesChord(ctx, bar.chord, stepSec * 3.6, 0.02);
        }
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playRhodesNote(ctx, lead, stepSec * 2.4, 0.036);
        }
      } else if (currentTrack.style === 'orchestral') {
        if (beatStep === 0) {
          this.playPadChord(ctx, bar.chord, barDuration * 1.15, 0.022, 'sawtooth', 880);
          this.playWarmBass(ctx, bar.bass, barDuration * 1.05, 0.055);
        }
        // Flowing harp arpeggio on alternating steps
        const arpNote = bar.chord[beatStep % bar.chord.length] + (beatStep >= 4 ? 12 : 0);
        this.playHarpNote(ctx, arpNote, stepSec * 2.8, 0.022);
        const lead = bar.lead[beatStep];
        if (lead > 0 && beatStep % 2 === 0) {
          this.playFluteNote(ctx, lead, stepSec * 2.6, 0.024);
        }
      } else if (currentTrack.style === 'woodland') {
        if (beatStep === 0) {
          this.playPadChord(ctx, bar.chord, barDuration * 1.2, 0.017, 'sine', 950);
          this.playWarmBass(ctx, bar.bass, barDuration * 1.05, 0.045);
        }
        // Unhurried, delicate quarter-note harp plucks
        if (beatStep % 2 === 0) {
          const hNote = bar.chord[(beatStep / 2) % bar.chord.length];
          this.playHarpNote(ctx, hNote, stepSec * 3.8, 0.02);
        }
        // Long, soothing breathy flute notes with generous space
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playFluteNote(ctx, lead, stepSec * 4.2, 0.026);
        }
      } else if (currentTrack.style === 'folk') {
        if (beatStep === 0 || beatStep === 4) {
          this.playGuitarNote(ctx, bar.bass + (beatStep === 4 ? 7 : 0), stepSec * 3.2, 0.048);
        }
        // Fingerstyle acoustic guitar arpeggio
        const gNote = bar.chord[beatStep % bar.chord.length];
        this.playGuitarNote(ctx, gNote, stepSec * 2.2, 0.028);
        // Breathy woodland flute melody
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playFluteNote(ctx, lead, stepSec * 2.5, 0.032);
        }
        // Soft shaker on off-beats
        if (beatStep % 2 === 1) {
          this.playBrush(ctx, 0.012, 4800, 0.04);
        }
      } else if (currentTrack.style === 'space') {
        if (beatStep === 0) {
          this.playPadChord(ctx, bar.chord, barDuration * 1.25, 0.024, 'sawtooth', 720);
          this.playWarmBass(ctx, bar.bass, barDuration * 1.1, 0.068);
        }
        // Echoing cosmic synth lead
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playSpaceSynth(ctx, lead, stepSec * 3.4, 0.028);
        }
      } else if (currentTrack.style === 'jazz') {
        // Walking upright bass on quarter notes (0, 2, 4, 6)
        if (beatStep % 2 === 0) {
          const walkOffsets = [0, 4, 7, 5];
          const bNote = bar.bass + walkOffsets[(beatStep / 2) % 4];
          this.playUprightBass(ctx, bNote, stepSec * 1.8, 0.06);
        }
        // Syncopated café jazz Rhodes comping
        if (beatStep === 0 || beatStep === 3 || beatStep === 6) {
          this.playRhodesChord(ctx, bar.chord, stepSec * 2.0, 0.02);
        }
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playRhodesNote(ctx, lead, stepSec * 1.9, 0.032);
        }
        // Soft jazz brush ride
        if (beatStep === 0 || beatStep === 2 || beatStep === 3 || beatStep === 4 || beatStep === 6) {
          this.playBrush(ctx, beatStep % 2 === 0 ? 0.014 : 0.008, 6200, 0.055);
        }
      } else {
        // 'lofi' chill study groove
        if (beatStep === 0) {
          this.playPadChord(ctx, bar.chord, barDuration * 1.05, 0.016, 'triangle', 1050);
          this.playRhodesChord(ctx, bar.chord, stepSec * 4.5, 0.022);
          this.playWarmBass(ctx, bar.bass, barDuration * 0.85, 0.055);
        }
        if (beatStep === 0 || beatStep === 5) {
          this.playSoftKick(ctx, 0.06);
        }
        if (beatStep === 2 || beatStep === 6) {
          this.playBrush(ctx, 0.014, 3200, 0.06);
        }
        const lead = bar.lead[beatStep];
        if (lead > 0) {
          this.playRhodesNote(ctx, lead, stepSec * 2.5, 0.03);
        }
      }
    };

    tick();
    this.loopTimer = window.setInterval(tick, stepMs);
  }

  private stopLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private routeMusicNode(node: AudioNode, wetAmount = 0.5) {
    if (this.musicDry) node.connect(this.musicDry);
    if (this.musicWetSend && wetAmount > 0) {
      node.connect(this.musicWetSend);
    }
  }

  // --- Multi-Voice Procedural Instruments ---

  private playPadChord(
    ctx: AudioContext,
    notes: number[],
    duration: number,
    gainPerVoice: number,
    wave: OscillatorType,
    cutoff: number,
  ) {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.7, now);
    filter.frequency.linearRampToValueAtTime(cutoff * 1.2, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.75, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1, now + Math.min(0.65, duration * 0.3));
    env.gain.setValueAtTime(1, now + Math.max(0.66, duration * 0.72));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(env);
    this.routeMusicNode(env, 0.8);

    for (const midi of notes) {
      const freq = midiToFreq(midi);
      // Slight dual-detune chorus per voice for rich warmth
      for (const detune of [-4, 4]) {
        const osc = ctx.createOscillator();
        const vGain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detune, now);
        vGain.gain.value = gainPerVoice * 0.5;
        osc.connect(vGain);
        vGain.connect(filter);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      }
    }
  }

  private playRhodesChord(ctx: AudioContext, notes: number[], duration: number, gainPerVoice: number) {
    for (const midi of notes) {
      this.playRhodesNote(ctx, midi, duration, gainPerVoice);
    }
  }

  private playRhodesNote(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);

    // Warm fundamental sine
    const fund = ctx.createOscillator();
    const fundEnv = ctx.createGain();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, now);
    fundEnv.gain.setValueAtTime(0.0001, now);
    fundEnv.gain.linearRampToValueAtTime(peakGain, now + 0.02);
    fundEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    fund.connect(fundEnv);
    this.routeMusicNode(fundEnv, 0.5);

    // Subtle glassy Rhodes tine overtone (2x freq decaying faster)
    const tine = ctx.createOscillator();
    const tineEnv = ctx.createGain();
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 2, now);
    tineEnv.gain.setValueAtTime(0.0001, now);
    tineEnv.gain.linearRampToValueAtTime(peakGain * 0.25, now + 0.01);
    tineEnv.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.28, duration * 0.4));
    tine.connect(tineEnv);
    this.routeMusicNode(tineEnv, 0.5);

    fund.start(now);
    tine.start(now);
    fund.stop(now + duration + 0.04);
    tine.stop(now + duration + 0.04);
  }

  private playGuitarNote(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    // Plucked string filter envelope (bright attack -> warm mellow sustain)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration * 0.8);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    this.routeMusicNode(env, 0.4);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playFluteNote(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Gentle expressive vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.14);
    env.gain.setValueAtTime(peakGain * 0.85, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    this.routeMusicNode(env, 0.7);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.04);
    lfo.stop(now + duration + 0.04);
  }

  private playHarpNote(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    this.routeMusicNode(env, 0.8);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playSpaceSynth(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 3;
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(env);
    this.routeMusicNode(env, 1.0);

    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }
  }

  private playWarmBass(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    this.routeMusicNode(env, 0.15);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playUprightBass(ctx: AudioContext, midi: number, duration: number, peakGain: number) {
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    this.routeMusicNode(env, 0.1);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playSoftKick(ctx: AudioContext, peakGain: number) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(env);
    this.routeMusicNode(env, 0);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private playBrush(ctx: AudioContext, peakGain: number, filterFreq: number, duration: number) {
    if (!this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = filterFreq;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    this.routeMusicNode(env, 0.15);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // --- Tactile UI & Gameplay Sound Effects ---

  public playTone(
    startFreq: number,
    endFreq: number,
    offset: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.14,
  ) {
    this.playSfxTone(startFreq, endFreq, offset, duration, type, peakGain);
  }

  private playSfxTone(
    startFreq: number,
    endFreq: number,
    offset: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.14,
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.018, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playSfxTone(520, 620, 0, 0.075, 'triangle', 0.1);
  }

  public playKeyTap(char?: string) {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const code = char ? char.charCodeAt(0) : 0;
    const freq = pentatonic[code % pentatonic.length];
    this.playSfxTone(freq, freq * 1.04, 0, 0.085, 'sine', 0.11);
  }

  public playBackspace() {
    this.playSfxTone(420, 290, 0, 0.08, 'triangle', 0.09);
  }

  public playHop() {
    this.playSfxTone(340, 690, 0, 0.16, 'sine', 0.13);
    this.playSfxTone(690, 560, 0.13, 0.09, 'sine', 0.08);
  }

  public playLocked() {
    this.playSfxTone(220, 190, 0, 0.07, 'triangle', 0.1);
    this.playSfxTone(200, 170, 0.09, 0.08, 'triangle', 0.09);
  }

  public playEnterWorld() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((f, i) => {
      this.playSfxTone(f, f, i * 0.055, 0.24, 'sine', 0.11);
    });
  }

  public playStartLesson() {
    this.playSfxTone(523.25, 523.25, 0, 0.12, 'triangle', 0.12);
    this.playSfxTone(659.25, 659.25, 0.09, 0.12, 'triangle', 0.12);
    this.playSfxTone(783.99, 783.99, 0.18, 0.24, 'sine', 0.14);
  }

  public playHint() {
    this.playSfxTone(880, 1174.66, 0, 0.14, 'sine', 0.1);
    this.playSfxTone(1174.66, 1318.5, 0.09, 0.18, 'sine', 0.09);
  }

  public playWordSuccess(streak = 1) {
    const boost = Math.pow(1.06, Math.min(streak - 1, 5));
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playSfxTone(f * boost, f * boost, i * 0.065, 0.24, i === 3 ? 'sine' : 'triangle', 0.14);
    });
  }

  public playWordWrong() {
    this.playSfxTone(310, 270, 0, 0.13, 'triangle', 0.11);
    this.playSfxTone(255, 220, 0.13, 0.18, 'triangle', 0.11);
  }

  public playLessonComplete() {
    const melody = [
      { f: 523.25, t: 0, d: 0.15 },
      { f: 659.25, t: 0.11, d: 0.15 },
      { f: 783.99, t: 0.22, d: 0.16 },
      { f: 1046.5, t: 0.34, d: 0.42 },
      { f: 987.77, t: 0.5, d: 0.14 },
      { f: 1046.5, t: 0.62, d: 0.52 },
    ];
    for (const n of melody) {
      this.playSfxTone(n.f, n.f, n.t, n.d, 'triangle', 0.15);
      this.playSfxTone(n.f * 2, n.f * 2, n.t + 0.02, n.d * 0.7, 'sine', 0.06);
    }
  }

  public playUnlock() {
    const sparkle = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    sparkle.forEach((f, i) => {
      this.playSfxTone(f, f, i * 0.055, 0.28, 'sine', 0.13);
    });
  }
}

export const soundEngine = new SoundEngine();
