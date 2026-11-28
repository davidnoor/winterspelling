import type { User } from '@supabase/supabase-js';
import { Analytics } from '@vercel/analytics/react';
import React, { useEffect, useRef, useState } from 'react';
import { AudioControls } from './components/AudioControls';
import { AuthModal, SyncStatus } from './components/AuthModal';
import { CharacterStudio } from './components/CharacterStudio';
import { DevLevelEditor } from './components/DevLevelEditor';
import { FullscreenToggle } from './components/FullscreenToggle';
import { LevelMap } from './components/LevelMap';
import { PlacementTest } from './components/PlacementTest';
import { SpellingGame } from './components/SpellingGame';
import { ThemeMap } from './components/ThemeMap';
import { VocabStudio } from './components/VocabStudio';
import { THEME_PACKS, getWordKey } from './data/themes';
import { supabase } from './lib/supabase';
import {
  createInitialPlayerState,
  loadCloudPlayerState,
  saveCloudPlayerState,
  stateStore,
} from './storage/stateStore';
import {
  CharacterConfig,
  DifficultyMode,
  GradeLevel,
  MasteryStage,
  PlacementRecord,
  PlayerState,
  ThemePack,
  WordEntry,
} from './types/game';
import { trackEvent } from './utils/analytics';
import { MusicTrackId, soundEngine } from './utils/soundEngine';

type Screen =
  | { type: 'home' }
  | { type: 'studio' }
  | { type: 'vocab' }
  | { type: 'placement' }
  | { type: 'dev-editor' }
  | { type: 'play-custom' }
  | { type: 'level'; themeId: string; focusLesson?: number }
  | { type: 'play'; themeId: string; lessonIndex: number };

const CUSTOM_WORD_THEME: ThemePack = {
  id: 'custom',
  name: 'My Word List',
  subtitle: 'Your own custom spelling words',
  icon: '📝',
  decorations: ['📝', '✨', '🌟', '📚'],
  palette: {
    bgFrom: '#ccfbf1',
    bgTo: '#fef3c7',
    accent: '#0d9488',
    accentDark: '#115e59',
    cardBg: '#ffffff',
    badgeBg: '#ccfbf1',
    pathColor: '#5eead4',
  },
  words: [],
};

export const App: React.FC = () => {
  const [player, setPlayer] = useState<PlayerState>(() => stateStore.load());
  const [screen, setScreen] = useState<Screen>({ type: 'home' });
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('guest');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Prevents overwriting cloud state with stale local state before initial cloud load finishes
  const cloudReadyForUserRef = useRef<string | null>(null);
  const historyDepthRef = useRef(0);
  const pendingFocusLessonRef = useRef<number | null>(null);

  // Sync in-app navigation with browser History API so Back button & mobile back swipe work naturally
  useEffect(() => {
    window.history.replaceState(
      { appScreen: { type: 'home' } as Screen, authModal: false, depth: 0 },
      '',
    );

    const handlePopState = (event: PopStateEvent) => {
      const st = event.state as
        | { appScreen?: Screen; authModal?: boolean; depth?: number }
        | null;
      const nextDepth = typeof st?.depth === 'number' ? st.depth : 0;
      historyDepthRef.current = nextDepth;
      setAuthModalOpen(Boolean(st?.authModal));

      let nextScreen: Screen = st?.appScreen ?? { type: 'home' };
      if (nextScreen.type === 'level' && pendingFocusLessonRef.current !== null) {
        nextScreen = { ...nextScreen, focusLesson: pendingFocusLessonRef.current };
        pendingFocusLessonRef.current = null;
      }
      setScreen(nextScreen);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (nextScreen: Screen) => {
    if (nextScreen.type === 'level') {
      soundEngine.playEnterWorld();
    } else if (nextScreen.type === 'play' || nextScreen.type === 'play-custom') {
      soundEngine.playStartLesson();
    } else {
      soundEngine.playTap();
    }
    const nextDepth = historyDepthRef.current + 1;
    historyDepthRef.current = nextDepth;
    window.history.pushState({ appScreen: nextScreen, authModal: false, depth: nextDepth }, '');
    setAuthModalOpen(false);
    setScreen(nextScreen);
  };

  const navigateBack = (fallbackScreen: Screen, focusLessonOnLevel?: number) => {
    soundEngine.playTap();
    if (typeof focusLessonOnLevel === 'number') {
      pendingFocusLessonRef.current = focusLessonOnLevel;
    }
    if (historyDepthRef.current > 0) {
      window.history.back();
    } else {
      pendingFocusLessonRef.current = null;
      setScreen(fallbackScreen);
    }
  };

  const openAuthModal = () => {
    const nextDepth = historyDepthRef.current + 1;
    historyDepthRef.current = nextDepth;
    window.history.pushState({ appScreen: screen, authModal: true, depth: nextDepth }, '');
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    if (authModalOpen && historyDepthRef.current > 0) {
      window.history.back();
    } else {
      setAuthModalOpen(false);
    }
  };

  // Always mirror state locally for instant loads and offline resilience
  useEffect(() => {
    stateStore.save(player);
  }, [player]);

  // Switch procedural background music track and log screen time analytics
  useEffect(() => {
    if (screen.type === 'level' || screen.type === 'play') {
      soundEngine.setTrack(screen.themeId as MusicTrackId);
    } else if (screen.type === 'vocab' || screen.type === 'play-custom') {
      soundEngine.setTrack('custom');
    } else {
      soundEngine.setTrack('home');
    }

    const enteredAt = Date.now();
    const screenProps: Record<string, string | number | boolean> = {
      screen: screen.type,
      grade: player.gradeLevel,
    };
    if ('themeId' in screen) {
      screenProps.theme = screen.themeId;
    }
    if (screen.type === 'play') {
      screenProps.lesson = screen.lessonIndex + 1;
    }
    trackEvent('screen_view', screenProps);

    return () => {
      const durationSec = Math.max(1, Math.round((Date.now() - enteredAt) / 1000));
      trackEvent('screen_exit', { ...screenProps, durationSec });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // Listen to Supabase Auth session changes
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const handleSessionUser = async (nextUser: User | null) => {
      if (!active) return;
      setUser(nextUser);

      if (!nextUser) {
        cloudReadyForUserRef.current = null;
        setSyncStatus('guest');
        return;
      }

      setSyncStatus('syncing');
      try {
        const cloudState = await loadCloudPlayerState(nextUser.id);
        if (!active) return;

        if (cloudState) {
          // Existing cloud account -> load cloud state
          cloudReadyForUserRef.current = nextUser.id;
          setPlayer(cloudState);
          setSyncStatus('saved');
        } else {
          // First time signing in -> migrate current local guest state up to cloud!
          const localSnapshot = stateStore.load();
          await saveCloudPlayerState(nextUser.id, localSnapshot);
          if (!active) return;
          cloudReadyForUserRef.current = nextUser.id;
          setSyncStatus('saved');
        }
      } catch {
        if (!active) return;
        cloudReadyForUserRef.current = nextUser.id;
        setSyncStatus('error');
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      handleSessionUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSessionUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Debounced cloud sync whenever player state changes while signed in
  useEffect(() => {
    if (!supabase || !user || cloudReadyForUserRef.current !== user.id) return;

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        await saveCloudPlayerState(user.id, player);
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [player, user]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    cloudReadyForUserRef.current = null;
    setUser(null);
    setSyncStatus('guest');
    // Start a clean guest state on sign-out so a different sibling doesn't inherit the previous account's state
    setPlayer(createInitialPlayerState());
    historyDepthRef.current = 0;
    window.history.replaceState({ appScreen: { type: 'home' }, authModal: false, depth: 0 }, '');
    setAuthModalOpen(false);
    setScreen({ type: 'home' });
  };

  const handleUpdateCharacter = (nextCharacter: CharacterConfig) => {
    setPlayer((prev) => ({
      ...prev,
      character: nextCharacter,
    }));
  };

  const handleUnlockItem = (itemId: string, cost: number): boolean => {
    if (player.stars < cost) return false;
    setPlayer((prev) => {
      if (prev.unlockedItems.includes(itemId) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedItems: [...prev.unlockedItems, itemId],
      };
    });
    return true;
  };

  const handleWordSuccess = (
    themeId: string,
    word: string,
    mode: DifficultyMode,
    starsEarned: number,
    newStreak: number,
  ) => {
    setPlayer((prev) => {
      const key = getWordKey(themeId, word, prev.gradeLevel);
      const existing = prev.wordProgress[key] ?? {
        stage: 0 as MasteryStage,
        attempts: 0,
        correctCount: 0,
      };
      const achievedStage = Math.min(4, mode + 1) as MasteryStage;
      const nextStage = Math.max(existing.stage, achievedStage) as MasteryStage;
      return {
        ...prev,
        stars: prev.stars + starsEarned,
        totalWordsSpelled: prev.totalWordsSpelled + 1,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        wordProgress: {
          ...prev.wordProgress,
          [key]: {
            stage: nextStage,
            attempts: existing.attempts + 1,
            correctCount: existing.correctCount + 1,
            lastPracticedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleCompletePlacement = (
    grade: GradeLevel,
    record: PlacementRecord,
    bonusStars: number,
  ) => {
    setPlayer((prev) => ({
      ...prev,
      gradeLevel: grade,
      stars: prev.stars + bonusStars,
      placementHistory: [...prev.placementHistory, record],
    }));
    navigateBack({ type: 'home' });
  };

  const handleSelectGradeManually = (grade: GradeLevel) => {
    setPlayer((prev) => ({
      ...prev,
      gradeLevel: grade,
    }));
  };

  const handleAddCustomWord = (entry: WordEntry) => {
    setPlayer((prev) => ({
      ...prev,
      customWords: [...prev.customWords, entry],
    }));
  };

  const handleUpdateCustomWord = (oldWord: string, nextEntry: WordEntry) => {
    setPlayer((prev) => {
      const nextWords = prev.customWords.map((w) =>
        w.word.toLowerCase() === oldWord.toLowerCase() ? nextEntry : w,
      );
      const nextProgress = { ...prev.wordProgress };
      const oldKey = getWordKey('custom', oldWord);
      const newKey = getWordKey('custom', nextEntry.word);
      if (oldKey !== newKey && nextProgress[oldKey]) {
        nextProgress[newKey] = nextProgress[oldKey];
        delete nextProgress[oldKey];
      }
      return {
        ...prev,
        customWords: nextWords,
        wordProgress: nextProgress,
      };
    });
  };

  const handleRemoveCustomWord = (word: string) => {
    setPlayer((prev) => ({
      ...prev,
      customWords: prev.customWords.filter(
        (w) => w.word.toLowerCase() !== word.toLowerCase(),
      ),
    }));
  };

  const handleToggleThemeVisibility = (themeId: string) => {
    setPlayer((prev) => {
      const hidden = prev.hiddenThemeIds.includes(themeId);
      return {
        ...prev,
        hiddenThemeIds: hidden
          ? prev.hiddenThemeIds.filter((id) => id !== themeId)
          : [...prev.hiddenThemeIds, themeId],
      };
    });
  };

  let content: React.ReactNode = null;

  if (screen.type === 'studio') {
    content = (
      <CharacterStudio
        player={player}
        onUpdateCharacter={handleUpdateCharacter}
        onUnlockItem={handleUnlockItem}
        onBack={() => navigateBack({ type: 'home' })}
      />
    );
  } else if (screen.type === 'dev-editor' && import.meta.env.DEV) {
    content = <DevLevelEditor onBack={() => navigateBack({ type: 'home' })} />;
  } else if (screen.type === 'placement') {
    content = (
      <PlacementTest
        player={player}
        onCompletePlacement={handleCompletePlacement}
        onSelectGradeManually={handleSelectGradeManually}
        onBack={() => navigateBack({ type: 'home' })}
      />
    );
  } else if (screen.type === 'vocab') {
    content = (
      <VocabStudio
        player={player}
        onAddWord={handleAddCustomWord}
        onUpdateWord={handleUpdateCustomWord}
        onRemoveWord={handleRemoveCustomWord}
        onStartPractice={() => navigateTo({ type: 'play-custom' })}
        onBack={() => navigateBack({ type: 'home' })}
      />
    );
  } else if (screen.type === 'play-custom') {
    if (player.customWords.length === 0) {
      navigateBack({ type: 'vocab' });
    } else {
      content = (
        <SpellingGame
          theme={CUSTOM_WORD_THEME}
          lessonIndex={0}
          player={player}
          customWords={player.customWords}
          titleOverride="My Word List"
          backLabel="← My Word List"
          onWordSuccess={handleWordSuccess}
          onFinishLesson={() => navigateBack({ type: 'vocab' })}
          onBackToMap={() => navigateBack({ type: 'vocab' })}
        />
      );
    }
  } else if (screen.type === 'level') {
    const activeTheme: ThemePack | undefined = THEME_PACKS.find((t) => t.id === screen.themeId);
    if (activeTheme) {
      content = (
        <LevelMap
          theme={activeTheme}
          player={player}
          initialLessonIndex={screen.focusLesson}
          onStartLesson={(lessonIndex) =>
            navigateTo({ type: 'play', themeId: activeTheme.id, lessonIndex })
          }
          onBack={() => navigateBack({ type: 'home' })}
        />
      );
    }
  } else if (screen.type === 'play') {
    const activeTheme: ThemePack | undefined = THEME_PACKS.find((t) => t.id === screen.themeId);
    if (activeTheme) {
      content = (
        <SpellingGame
          theme={activeTheme}
          lessonIndex={screen.lessonIndex}
          player={player}
          onWordSuccess={handleWordSuccess}
          onFinishLesson={(nextLessonIndex) =>
            navigateBack(
              { type: 'level', themeId: activeTheme.id, focusLesson: nextLessonIndex },
              nextLessonIndex,
            )
          }
          onBackToMap={() =>
            navigateBack(
              { type: 'level', themeId: activeTheme.id, focusLesson: screen.lessonIndex },
              screen.lessonIndex,
            )
          }
        />
      );
    }
  }

  if (!content) {
    content = (
      <ThemeMap
        themes={THEME_PACKS}
        player={player}
        user={user}
        syncStatus={syncStatus}
        onSelectTheme={(theme) => navigateTo({ type: 'level', themeId: theme.id })}
        onUnlockTheme={(theme) => {
          const ok = handleUnlockItem(`world:${theme.id}`, theme.unlockCost ?? 0);
          if (ok) {
            trackEvent('world_unlocked', { theme: theme.id, cost: theme.unlockCost ?? 0 });
          }
          return ok;
        }}
        onOpenStudio={() => navigateTo({ type: 'studio' })}
        onOpenVocab={() => navigateTo({ type: 'vocab' })}
        onOpenPlacement={() => navigateTo({ type: 'placement' })}
        onOpenDevEditor={import.meta.env.DEV ? () => navigateTo({ type: 'dev-editor' }) : undefined}
        onOpenAuth={openAuthModal}
        onToggleThemeVisibility={handleToggleThemeVisibility}
      />
    );
  }

  return (
    <>
      {content}
      <AudioControls />
      <FullscreenToggle />
      <Analytics />
      {authModalOpen && (
        <AuthModal
          user={user}
          syncStatus={syncStatus}
          onClose={closeAuthModal}
          onSignOut={handleSignOut}
        />
      )}
    </>
  );
};

export default App;
