import { soundEngine } from './soundEngine';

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
  let safetyTimer: number | undefined;

  const recoverAudioOnce = () => {
    if (recovered) return;
    recovered = true;
    window.setTimeout(() => soundEngine.recoverAfterMic(), 200);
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

  // Duck background music cleanly while listening on the mic
  soundEngine.duckMusic(true);

  // Stop listening automatically if no speech is detected within 10 seconds
  safetyTimer = window.setTimeout(() => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
    finish();
    recoverAudioOnce();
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

    // Immediately stop the microphone once we have a result (prevents Safari/iPadOS staying open)
    try {
      recognition.stop();
    } catch {
      // ignore
    }

    if (candidates.length > 0) {
      callbacks.onCandidates(candidates.slice(0, 4));
    } else {
      callbacks.onError("I didn't catch a word — try saying it clearly!");
    }
    finish();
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
  };

  recognition.onend = () => {
    finish();
    recoverAudioOnce();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start the microphone — please try again.');
    finish();
    recoverAudioOnce();
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      // ignore
    }
    finish();
    recoverAudioOnce();
  };
}
