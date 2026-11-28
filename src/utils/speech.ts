import { setBrowserAudioSession, soundEngine } from './soundEngine';

/**
 * Web Speech API wrapper for pronouncing spelling words and example sentences.
 * Automatically ducks background music while speaking and falls back gracefully.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getPreferredEnglishLang(): string {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en')) {
    return navigator.language;
  }
  return 'en-US';
}

let activeUnduckTimer: number | undefined;

export function speakText(text: string, rate = 0.88, onEnd?: () => void): void {
  if (!isSpeechSupported()) {
    if (onEnd) {
      window.setTimeout(onEnd, 4500);
    }
    return;
  }
  try {
    if (activeUnduckTimer !== undefined) {
      window.clearTimeout(activeUnduckTimer);
      activeUnduckTimer = undefined;
    }
    window.speechSynthesis.cancel();
    soundEngine.duckMusic(true);

    const utterance = new SpeechSynthesisUtterance(text);
    // Respect the device/OS default voice settings instead of forcing a hardcoded voice
    utterance.lang = getPreferredEnglishLang();
    utterance.rate = rate;
    utterance.pitch = 1.0;

    let done = false;
    const handleDone = () => {
      if (done) return;
      done = true;
      if (activeUnduckTimer !== undefined) {
        window.clearTimeout(activeUnduckTimer);
        activeUnduckTimer = undefined;
      }
      soundEngine.duckMusic(false);
      onEnd?.();
    };

    // Safety fallback in case Safari/iPadOS drops utterance.onend so music never stays stuck ducked
    const fallbackMs = Math.max(3000, Math.min(9000, text.length * 120));
    activeUnduckTimer = window.setTimeout(handleDone, fallbackMs);

    utterance.onend = handleDone;
    utterance.onerror = handleDone;
    window.speechSynthesis.speak(utterance);
  } catch {
    soundEngine.duckMusic(false);
    onEnd?.();
  }
}

export function speakWord(word: string): void {
  speakText(word, 0.82);
}

export function speakSentence(sentence: string, onEnd?: () => void): void {
  speakText(sentence, 0.92, onEnd);
}

const COMMON_CONSONANT_CLUSTERS = new Set([
  'bl', 'br', 'ch', 'ck', 'cl', 'cr', 'dr', 'fl', 'fr', 'gh', 'gl', 'gr',
  'kn', 'ng', 'nk', 'ph', 'pl', 'pr', 'qu', 'sc', 'sh', 'sk', 'sl', 'sm',
  'sn', 'sp', 'st', 'sw', 'th', 'tr', 'tw', 'wh', 'wr', 'nt', 'nd', 'mp',
  'lt', 'ld', 'lk', 'rk', 'rm', 'rn', 'rt', 'ft', 'pt', 'ct', 'xt',
]);

/**
 * Prepares a misspelled word so the browser's TTS reads it phonetically
 * instead of spelling out individual letter names (e.g. "drgn" -> "druhgun").
 */
function toPhoneticReadable(raw: string): string {
  const w = raw.trim().toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return '';

  // If it already contains a vowel and has no impossible 4+ consonant runs, TTS handles it phonetically
  const hasVowel = /[aeiouy]/.test(w);
  const hasHugeCluster = /[^aeiouy]{4,}/.test(w);
  if (hasVowel && !hasHugeCluster) {
    return w;
  }

  // Gently insert a soft "uh" between unpronounceable consonant pairs so TTS sounds it out
  let out = '';
  let consonantRun = 0;
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    const isVowel = /[aeiouy]/.test(ch);
    if (isVowel) {
      consonantRun = 0;
      out += ch;
    } else {
      const pair = i > 0 ? w[i - 1] + ch : '';
      if (consonantRun >= 2 || (consonantRun === 1 && !COMMON_CONSONANT_CLUSTERS.has(pair) && !hasVowel)) {
        out += 'uh';
        consonantRun = 0;
      }
      out += ch;
      consonantRun += 1;
    }
  }
  return out;
}

/**
 * Playfully pronounces what the child misspelled phonetically, followed by the target word,
 * so they can hear the difference between what they spelled and the real word.
 */
export function speakMisspelling(attempt: string, targetWord: string): void {
  const phonetic = toPhoneticReadable(attempt);
  if (!phonetic) return;
  speakText(`That says ${phonetic}. Try ${targetWord.toLowerCase()}.`, 0.85);
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

/**
 * Listens for a spoken English word via the browser's Web Speech Recognition API.
 * Returns a cancel function. Calls onCandidates with clean lowercase word candidates.
 */
export function listenForSpokenWord(callbacks: {
  onCandidates: (candidates: string[]) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): () => void {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Voice input is not supported in this browser.');
    callbacks.onEnd();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 4;

  let finished = false;
  let recovered = false;
  let pendingCandidates: string[] | null = null;
  let safetyTimer: number | undefined;

  const recoverAndDeliver = () => {
    if (!recovered) {
      recovered = true;
      setBrowserAudioSession('playback');
      soundEngine.recoverAfterMic();
    }
    if (pendingCandidates) {
      const list = pendingCandidates;
      pendingCandidates = null;
      callbacks.onCandidates(list);
    }
  };

  const finish = () => {
    if (safetyTimer !== undefined) {
      window.clearTimeout(safetyTimer);
      safetyTimer = undefined;
    }
    if (!finished) {
      finished = true;
      callbacks.onEnd();
    }
  };

  // Prime speechSynthesis inside the user's mic-button tap gesture so iPadOS allows
  // speaking the "Did you mean ...?" confirmation once recognition ends
  if (isSpeechSupported()) {
    try {
      const primer = new SpeechSynthesisUtterance('');
      primer.volume = 0;
      window.speechSynthesis.speak(primer);
    } catch {
      // ignore
    }
  }

  // Switch audio session for recording and duck music cleanly while listening
  setBrowserAudioSession('play-and-record');
  soundEngine.duckMusic(true);

  // Stop listening automatically if no speech is detected within 10 seconds
  safetyTimer = window.setTimeout(() => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
    finish();
    recoverAndDeliver();
  }, 10000);

  recognition.onresult = (event) => {
    const candidates: string[] = [];
    const seen = new Set<string>();

    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      for (let j = 0; j < result.length; j++) {
        const transcript = result[j]?.transcript ?? '';
        // Extract alphabetic tokens (prefer the full single word, or individual words if a short phrase)
        const tokens = transcript
          .toLowerCase()
          .replace(/[^a-z\s]/g, ' ')
          .split(/\s+/)
          .filter((t) => t.length >= 2 && t.length <= 20);

        for (const token of tokens) {
          if (!seen.has(token)) {
            seen.add(token);
            candidates.push(token);
          }
        }
      }
    }

    if (candidates.length > 0) {
      pendingCandidates = candidates.slice(0, 4);
    } else {
      callbacks.onError("I didn't catch a word — try saying it clearly!");
    }

    // Stop the microphone immediately; onend will restore playback audioSession and deliver candidates
    try {
      recognition.stop();
    } catch {
      // ignore
    }
    finish();

    // Fallback in case a browser doesn't fire onend promptly after stop()
    window.setTimeout(recoverAndDeliver, 350);
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      callbacks.onError('Please allow microphone access in your browser to say words.');
    } else if (event.error === 'no-speech') {
      callbacks.onError("I didn't hear anything — tap the mic and try again!");
    } else if (event.error !== 'aborted') {
      callbacks.onError('Could not hear that clearly — please try again!');
    }
    finish();
    recoverAndDeliver();
  };

  recognition.onend = () => {
    finish();
    recoverAndDeliver();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start the microphone — please try again.');
    finish();
    recoverAndDeliver();
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      // ignore
    }
    finish();
    recoverAndDeliver();
  };
}
