import emojilib from 'emojilib';
import { normalizeToFullBodyEmoji } from '../components/BeingIcon';
import { THEME_PACKS, getThemeWordsForGrade } from '../data/themes';
import { GradeLevel } from '../types/game';

type EmojiLibMap = Record<string, string[]>;
const EMOJI_DATA = emojilib as EmojiLibMap;

const DEFAULT_FALLBACK_EMOJI = '✨';

export const QUICK_PICK_EMOJIS = [
  '✨', '🌟', '🌈', '🦄', '🐈', '🐕', '🦉', '🦋',
  '🌸', '🌲', '🚀', '🪐', '🧁', '🍪', '🎨', '🎵',
  '📚', '✏️', '🏰', '💎', '🌊', '☀️', '❄️', '🎈',
];

// Build a one-time lookup map from our own curated 960-word dictionary
let curatedWordEmojiMap: Map<string, string> | null = null;
function getCuratedMap(): Map<string, string> {
  if (curatedWordEmojiMap) return curatedWordEmojiMap;
  const map = new Map<string, string>();
  const grades: GradeLevel[] = [1, 2, 3, 4, 5, 6];
  for (const theme of THEME_PACKS) {
    for (const grade of grades) {
      for (const entry of getThemeWordsForGrade(theme, grade)) {
        const key = entry.word.toLowerCase();
        if (!map.has(key)) {
          map.set(key, entry.emoji);
        }
      }
    }
  }
  curatedWordEmojiMap = map;
  return map;
}

// Generate simple singular/plural stems so "puppies" matches "puppy", "cakes" matches "cake", etc.
function getWordVariants(raw: string): string[] {
  const w = raw.trim().toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return [];
  const variants = new Set<string>([w]);
  if (w.endsWith('ies') && w.length > 4) {
    variants.add(w.slice(0, -3) + 'y');
  }
  if (w.endsWith('es') && w.length > 3) {
    variants.add(w.slice(0, -2));
  }
  if (w.endsWith('s') && w.length > 3 && !w.endsWith('ss')) {
    variants.add(w.slice(0, -1));
  }
  if (w.endsWith('ing') && w.length > 5) {
    variants.add(w.slice(0, -3));
    variants.add(w.slice(0, -3) + 'e');
  }
  if (w.endsWith('ed') && w.length > 4) {
    variants.add(w.slice(0, -2));
    variants.add(w.slice(0, -1));
  }
  return Array.from(variants);
}

/**
 * Deterministically finds the best matching Unicode emoji for a word:
 * 1. Exact match in our curated 960-word kid-friendly dictionary
 * 2. Exact primary or keyword match in Unicode `emojilib`
 * 3. Prefix / compound-word match in `emojilib`
 * 4. Neutral friendly fallback ('✨')
 */
export function findBestEmojiForWord(word: string): string {
  const variants = getWordVariants(word);
  if (variants.length === 0) return DEFAULT_FALLBACK_EMOJI;

  // 1. Check our curated kid-friendly dictionary first
  const curated = getCuratedMap();
  for (const v of variants) {
    const hit = curated.get(v);
    if (hit) return hit;
  }

  // 2. Score matches in emojilib (exact primary name > exact keyword > underscore token > prefix)
  let bestEmoji = DEFAULT_FALLBACK_EMOJI;
  let bestScore = 0;

  for (const [emoji, keywords] of Object.entries(EMOJI_DATA)) {
    if (!keywords || keywords.length === 0) continue;
    // Skip regional indicator flags (often match random 2-letter combos)
    if (keywords[0]?.startsWith('flag')) continue;

    let score = 0;
    for (let kIdx = 0; kIdx < keywords.length; kIdx++) {
      const kw = keywords[kIdx].toLowerCase();
      const kwParts = kw.split('_');

      for (const v of variants) {
        if (kw === v) {
          score = Math.max(score, kIdx === 0 ? 100 : 85);
        } else if (kwParts.includes(v) && v.length >= 3) {
          score = Math.max(score, kIdx === 0 ? 75 : 65);
        } else if (v.length >= 4 && kw.startsWith(v)) {
          score = Math.max(score, 50);
        } else if (kw.length >= 4 && v.startsWith(kw)) {
          score = Math.max(score, 42);
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEmoji = emoji;
      if (bestScore >= 100) break;
    }
  }

  return normalizeToFullBodyEmoji(bestEmoji);
}

/**
 * Searches Unicode emojis by keyword for the inline Emoji Picker.
 */
export function searchEmojis(query: string, limit = 24): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return QUICK_PICK_EMOJIS.slice(0, limit);

  const variants = getWordVariants(q);
  const scored: { emoji: string; score: number }[] = [];

  for (const [emoji, keywords] of Object.entries(EMOJI_DATA)) {
    if (!keywords || keywords.length === 0) continue;
    if (keywords[0]?.startsWith('flag') && !q.includes('flag')) continue;

    let score = 0;
    for (let kIdx = 0; kIdx < keywords.length; kIdx++) {
      const kw = keywords[kIdx].toLowerCase();
      for (const v of variants) {
        if (kw === v) {
          score = Math.max(score, kIdx === 0 ? 100 : 85);
        } else if (kw.startsWith(v)) {
          score = Math.max(score, kIdx === 0 ? 70 : 58);
        } else if (v.length >= 3 && kw.includes(v)) {
          score = Math.max(score, 40);
        }
      }
    }

    if (score > 0) {
      scored.push({ emoji, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const results = scored.slice(0, limit).map((s) => s.emoji);
  return results.length > 0 ? results : QUICK_PICK_EMOJIS.slice(0, limit);
}
