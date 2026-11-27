import { DEFAULT_CHARACTER, getFreeItemIds } from '../data/character';
import { supabase } from '../lib/supabase';
import { PlayerState } from '../types/game';

const STORAGE_KEY = 'winters-spelling:player-state:v1';

/**
 * Storage abstraction supporting local guest mode (localStorage)
 * and per-user cloud persistence (Supabase Postgres + RLS).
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
    gradeLevel: 3, // Default ~8-year-old level; adjustable via Placement Test
    placementHistory: [],
    character: { ...DEFAULT_CHARACTER },
    unlockedItems: getFreeItemIds(),
    wordProgress: {},
    hiddenThemeIds: [],
    customWords: [],
  };
}

export function normalizePlayerState(parsed: Partial<PlayerState> | null | undefined): PlayerState {
  const initial = createInitialPlayerState();
  if (!parsed) return initial;
  return {
    ...initial,
    ...parsed,
    gradeLevel: parsed.gradeLevel ?? initial.gradeLevel,
    placementHistory: parsed.placementHistory ?? [],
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
}

class LocalStorageStateStore implements StateStore {
  load(): PlayerState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialPlayerState();
      return normalizePlayerState(JSON.parse(raw) as Partial<PlayerState>);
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

/**
 * Loads a signed-in user's saved PlayerState from Supabase.
 * Returns null if the user has no cloud record yet (first sign-in).
 */
export async function loadCloudPlayerState(userId: string): Promise<PlayerState | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('player_states')
    .select('state')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data?.state) return null;
  return normalizePlayerState(data.state as Partial<PlayerState>);
}

/**
 * Upserts a signed-in user's PlayerState to Supabase.
 */
export async function saveCloudPlayerState(userId: string, state: PlayerState): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('player_states').upsert(
    {
      user_id: userId,
      state,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (error) {
    throw error;
  }
}
