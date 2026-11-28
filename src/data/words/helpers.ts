import { GradeLevel, WordEntry } from '../../types/game';

export type RawWordTuple = [word: string, sentence: string, hint: string, emoji: string];

export type ExtraGradeBanks = Partial<Record<GradeLevel, RawWordTuple[]>> &
  Record<Exclude<GradeLevel, 3>, RawWordTuple[]>;

export function toWordEntries(tuples: RawWordTuple[]): WordEntry[] {
  return tuples.map(([word, sentence, hint, emoji]) => ({
    word,
    sentence,
    hint,
    emoji,
  }));
}
