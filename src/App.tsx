import React, { useEffect, useState } from 'react';
import { CharacterStudio } from './components/CharacterStudio';
import { LevelMap } from './components/LevelMap';
import { SpellingGame } from './components/SpellingGame';
import { ThemeMap } from './components/ThemeMap';
import { VocabStudio } from './components/VocabStudio';
import { THEME_PACKS, getWordKey } from './data/themes';
import { stateStore } from './storage/stateStore';
import {
  CharacterConfig,
  DifficultyMode,
  MasteryStage,
  PlayerState,
  ThemePack,
  WordEntry,
} from './types/game';

type Screen =
  | { type: 'home' }
  | { type: 'studio' }
  | { type: 'vocab' }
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

  useEffect(() => {
    stateStore.save(player);
  }, [player]);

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
    const key = getWordKey(themeId, word);
    setPlayer((prev) => {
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

  const handleAddCustomWord = (entry: WordEntry) => {
    setPlayer((prev) => ({
      ...prev,
      customWords: [...prev.customWords, entry],
    }));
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

  if (screen.type === 'studio') {
    return (
      <CharacterStudio
        player={player}
        onUpdateCharacter={handleUpdateCharacter}
        onUnlockItem={handleUnlockItem}
        onBack={() => setScreen({ type: 'home' })}
      />
    );
  }

  if (screen.type === 'vocab') {
    return (
      <VocabStudio
        player={player}
        onAddWord={handleAddCustomWord}
        onRemoveWord={handleRemoveCustomWord}
        onStartPractice={() => setScreen({ type: 'play-custom' })}
        onBack={() => setScreen({ type: 'home' })}
      />
    );
  }

  if (screen.type === 'play-custom') {
    if (player.customWords.length === 0) {
      setScreen({ type: 'vocab' });
      return null;
    }
    return (
      <SpellingGame
        theme={CUSTOM_WORD_THEME}
        lessonIndex={0}
        player={player}
        customWords={player.customWords}
        titleOverride="My Word List"
        backLabel="← My Word List"
        onWordSuccess={handleWordSuccess}
        onFinishLesson={() => setScreen({ type: 'vocab' })}
        onBackToMap={() => setScreen({ type: 'vocab' })}
      />
    );
  }

  if (screen.type === 'level') {
    const activeTheme: ThemePack | undefined = THEME_PACKS.find((t) => t.id === screen.themeId);
    if (activeTheme) {
      return (
        <LevelMap
          theme={activeTheme}
          player={player}
          initialLessonIndex={screen.focusLesson}
          onStartLesson={(lessonIndex) =>
            setScreen({ type: 'play', themeId: activeTheme.id, lessonIndex })
          }
          onBack={() => setScreen({ type: 'home' })}
        />
      );
    }
  }

  if (screen.type === 'play') {
    const activeTheme: ThemePack | undefined = THEME_PACKS.find((t) => t.id === screen.themeId);
    if (activeTheme) {
      return (
        <SpellingGame
          theme={activeTheme}
          lessonIndex={screen.lessonIndex}
          player={player}
          onWordSuccess={handleWordSuccess}
          onFinishLesson={(nextLessonIndex) =>
            setScreen({ type: 'level', themeId: activeTheme.id, focusLesson: nextLessonIndex })
          }
          onBackToMap={() =>
            setScreen({ type: 'level', themeId: activeTheme.id, focusLesson: screen.lessonIndex })
          }
        />
      );
    }
  }

  return (
    <ThemeMap
      themes={THEME_PACKS}
      player={player}
      onSelectTheme={(theme) => setScreen({ type: 'level', themeId: theme.id })}
      onOpenStudio={() => setScreen({ type: 'studio' })}
      onOpenVocab={() => setScreen({ type: 'vocab' })}
      onToggleThemeVisibility={handleToggleThemeVisibility}
    />
  );
};

export default App;
