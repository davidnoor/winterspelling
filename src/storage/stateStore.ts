import { DEFAULT_CHARACTER, getFreeItemIds } from '../data/character';
import { PlayerState } from '../types/game';

const STORAGE_KEY = 'winters-spelling:player-state:v1';

/**
 * Storage abstraction so we can later swap localStorage
 * for a remote database/API without changing game logic.
 */
export interface StateStore {
  load(): PlayerState;
  save(state: PlayerState): void;
  reset(): PlayerState;
}

export function createInitialPlayerState(): PlayerState {
  return {
    version: 1,
    stars: 20, // Welcome bonus so Winter can try unlocking something soon!
    totalWordsSpelled: 0,
    bestStreak: 0,
    character: { ...DEFAULT_CHARACTER },
    unlockedItems: getFreeItemIds(),
    wordProgress: {},
    hiddenThemeIds: [],
    customWords: [],
  };
}

class LocalStorageStateStore implements StateStore {
  load(): PlayerState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialPlayerState();
      const parsed = JSON.parse(raw) as Partial<PlayerState>;
      const initial = createInitialPlayerState();
      return {
        ...initial,
        ...parsed,
        character: {
          ...initial.character,
          ...(parsed.character ?? {}),
        },
        unlockedItems: Array.from(
          new Set([...initial.unlockedItems, ...(parsed.unlockedItems ?? [])]),
        ),
        wordProgress: parsed.wordProgress ?? {},
        hiddenThemeIds: parsed.hiddenThemeIds ?? [],
        customWords: parsed.customWords ?? [],
      };
    } catch {
      return createInitialPlayerState();
    }
  }

  save(state: PlayerState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  reset(): PlayerState {
    const fresh = createInitialPlayerState();
    this.save(fresh);
    return fresh;
  }
}

export const stateStore: StateStore = new LocalStorageStateStore();
