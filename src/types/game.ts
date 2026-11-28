export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface PlacementRecord {
  date: string; // ISO date string
  grade: GradeLevel;
  correctCount: number;
  totalQuestions: number;
}

export type DifficultyMode = 0 | 1 | 2 | 3;
// 0 = Unscramble (exact letters)
// 1 = Harder Unscramble (letters + decoys)
// 2 = Spell on Keyboard (with letter-count blanks)
// 3 = Free Spell (no blanks — open input + Check)

export type MasteryStage = 0 | 1 | 2 | 3 | 4;
// 0 = Not started
// 1 = Passed Unscramble
// 2 = Passed Harder Unscramble
// 3 = Passed Keyboard with Blanks
// 4 = Mastered! (Passed Free Spell without blanks)

export interface WordEntry {
  word: string;
  sentence: string;
  hint: string;
  emoji: string;
}

export interface ThemePalette {
  bgFrom: string;
  bgTo: string;
  accent: string;
  accentDark: string;
  cardBg: string;
  badgeBg: string;
  pathColor: string;
}

export interface ThemePack {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  unlockCost?: number; // Stars required to unlock this world (0 / undefined = free starter world)
  decorations: string[]; // scenic emojis placed along the level map
  palette: ThemePalette;
  words: WordEntry[]; // 40 words = 10 lessons of 4 words
}

export interface WordProgress {
  stage: MasteryStage;
  attempts: number;
  correctCount: number;
  lastPracticedAt?: string;
}

export interface CharacterConfig {
  name: string;
  skinTone: string;
  eyeColor: string;
  hairStyle: string;
  hairColor: string;
  outfit: string;
  outfitColor: string;
  accessory: string;
  companion: string;
}

export interface UnlockableOption {
  id: string;
  label: string;
  emoji?: string;
  color?: string;
  cost: number; // 0 = free starter item
}

export interface PlayerState {
  version: number;
  stars: number;
  totalWordsSpelled: number;
  bestStreak: number;
  gradeLevel: GradeLevel;
  placementHistory: PlacementRecord[];
  character: CharacterConfig;
  unlockedItems: string[];
  wordProgress: Record<string, WordProgress>; // key: `${themeId}:${word}` (grade 3) or `${themeId}:g${grade}:${word}`
  hiddenThemeIds: string[]; // allows hiding themes that aren't fun
  customWords: WordEntry[]; // Winter's own vocabulary list
}
