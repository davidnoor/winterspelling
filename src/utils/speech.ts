/**
 * Web Speech API wrapper for pronouncing spelling words and example sentences.
 * Falls back gracefully if speechSynthesis is unavailable.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickFriendlyEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const preferredNames = ['Samantha', 'Karen', 'Victoria', 'Google US English', 'Aria', 'Ava'];

  for (const name of preferredNames) {
    const match = englishVoices.find((v) => v.name.includes(name));
    if (match) return match;
  }

  return (
    englishVoices.find((v) => v.lang === 'en-US') ??
    englishVoices[0] ??
    null
  );
}

export function speakText(text: string, rate = 0.88, onEnd?: () => void): void {
  if (!isSpeechSupported()) {
    if (onEnd) {
      window.setTimeout(onEnd, 4500);
    }
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.05;
    const voice = pickFriendlyEnglishVoice();
    if (voice) {
      utterance.voice = voice;
    }
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function speakWord(word: string): void {
  speakText(word, 0.82);
}

export function speakSentence(sentence: string, onEnd?: () => void): void {
  speakText(sentence, 0.92, onEnd);
}
