import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLessonWords, getReviewWords } from '../data/themes';
import { DifficultyMode, PlayerState, ThemePack, WordEntry } from '../types/game';
import { trackEvent } from '../utils/analytics';
import { playIdleNudge } from '../utils/companionSounds';
import { soundEngine } from '../utils/soundEngine';
import { isSpeechSupported, speakMisspelling, speakSentence, speakWord } from '../utils/speech';
import { BeingIcon } from './BeingIcon';
import { CelebrationBurst } from './CelebrationBurst';
import { CharacterAvatar } from './CharacterAvatar';
import { SceneBackdrop } from './SceneBackdrop';

interface SpellingGameProps {
  theme: ThemePack;
  lessonIndex: number;
  player: PlayerState;
  customWords?: WordEntry[];
  titleOverride?: string;
  backLabel?: string;
  onWordSuccess: (
    themeId: string,
    word: string,
    mode: DifficultyMode,
    starsEarned: number,
    newStreak: number,
  ) => void;
  onFinishLesson: (nextLessonIndex: number) => void;
  onBackToMap: () => void;
}

interface LessonStep {
  entry: WordEntry;
  mode: DifficultyMode;
  isReview: boolean;
}

interface LetterTile {
  id: string;
  char: string;
  used: boolean;
}

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const DECOY_POOL = 'aeiourstlnmpcdgbfhwy';
const HINT_DURATION_SECONDS = 10;
const IDLE_NUDGE_FIRST_MS = 8000;
const IDLE_NUDGE_REPEAT_MS = 6500;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getModeMeta(mode: DifficultyMode): { label: string; reward: number; desc: string } {
  if (mode === 0) {
    return {
      label: 'Round 1/4 · Unscramble',
      reward: 3,
      desc: 'Use the lit-up letters on the keyboard to spell the word!',
    };
  }
  if (mode === 1) {
    return {
      label: 'Round 2/4 · Harder Unscramble',
      reward: 5,
      desc: 'Watch out — extra trick letters are lit up on the keyboard too!',
    };
  }
  if (mode === 2) {
    return {
      label: 'Round 3/4 · Spell with Blanks',
      reward: 7,
      desc: 'Type the word on the keyboard to fill every blank!',
    };
  }
  return {
    label: 'Round 4/4 · Free Spell (No Blanks!)',
    reward: 10,
    desc: 'Spell the word all by yourself — no letter blanks to peek at!',
  };
}

function buildLessonQueue(
  theme: ThemePack,
  lessonIndex: number,
  gradeLevel: PlayerState['gradeLevel'],
): LessonStep[] {
  const lessonWords = getLessonWords(theme, lessonIndex, gradeLevel);
  const reviewWords = getReviewWords(theme, lessonIndex, 2, gradeLevel);

  const steps: LessonStep[] = [];

  // Round 1: Unscramble (exact letters)
  for (const entry of lessonWords) {
    steps.push({ entry, mode: 0, isReview: false });
  }

  // Round 2: Harder Unscramble (with decoy letters)
  for (const entry of shuffleArray(lessonWords)) {
    steps.push({ entry, mode: 1, isReview: false });
  }

  // Round 3: Keyboard with Blanks (+ 1 review word if available)
  const round3: LessonStep[] = shuffleArray(lessonWords).map((entry) => ({
    entry,
    mode: 2,
    isReview: false,
  }));
  if (reviewWords[0]) {
    round3.splice(2, 0, { entry: reviewWords[0], mode: 2, isReview: true });
  }
  steps.push(...round3);

  // Round 4: Free Spell without Blanks (+ 1 review word if available)
  const round4: LessonStep[] = shuffleArray(lessonWords).map((entry) => ({
    entry,
    mode: 3,
    isReview: false,
  }));
  if (reviewWords[1] ?? reviewWords[0]) {
    round4.splice(2, 0, {
      entry: reviewWords[1] ?? reviewWords[0],
      mode: 3,
      isReview: true,
    });
  }
  steps.push(...round4);

  return steps;
}

function buildCustomQueue(customWords: WordEntry[]): {
  pickedWords: WordEntry[];
  steps: LessonStep[];
} {
  // Shuffle all custom words and randomly pick up to 5 words for this session
  const pickedWords = shuffleArray(customWords).slice(0, 5);
  const steps: LessonStep[] = [];
  const modes: DifficultyMode[] = [0, 1, 2, 3];
  for (const mode of modes) {
    for (const entry of shuffleArray(pickedWords)) {
      steps.push({ entry, mode, isReview: false });
    }
  }
  return { pickedWords, steps };
}

export const SpellingGame: React.FC<SpellingGameProps> = ({
  theme,
  lessonIndex,
  player,
  customWords,
  titleOverride,
  backLabel,
  onWordSuccess,
  onFinishLesson,
  onBackToMap,
}) => {
  const isCustomMode = Boolean(customWords && customWords.length > 0);
  const [roundKey, setRoundKey] = useState(0);

  const { sessionWords, queue } = useMemo(() => {
    if (customWords && customWords.length > 0) {
      const { pickedWords, steps } = buildCustomQueue(customWords);
      return { sessionWords: pickedWords, queue: steps };
    }
    return {
      sessionWords: getLessonWords(theme, lessonIndex, player.gradeLevel),
      queue: buildLessonQueue(theme, lessonIndex, player.gradeLevel),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, lessonIndex, player.gradeLevel, customWords, roundKey]);

  const [stepIndex, setStepIndex] = useState(0);
  const [lessonComplete, setLessonComplete] = useState(false);
  const [lessonStarsEarned, setLessonStarsEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintSecondsLeft, setHintSecondsLeft] = useState(0);
  const [showSentence, setShowSentence] = useState(false);
  const sentenceRequestRef = useRef(0);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'success'>('playing');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [lastEarned, setLastEarned] = useState<number>(0);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
  const [freeSpellCheckedWrong, setFreeSpellCheckedWrong] = useState(false);
  const [idleBubble, setIdleBubble] = useState<string | null>(null);
  const [activityTick, setActivityTick] = useState(0);
  const idleNudgeCountRef = useRef(0);
  const stepStartRef = useRef<number>(Date.now());
  const lessonStartRef = useRef<number>(Date.now());
  const usedHintThisStepRef = useRef<boolean>(false);

  // Track lesson start once per session/replay
  useEffect(() => {
    lessonStartRef.current = Date.now();
    trackEvent('lesson_start', {
      theme: theme.id,
      lesson: lessonIndex + 1,
      grade: player.gradeLevel,
      isCustom: isCustomMode,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme.id, lessonIndex, roundKey, isCustomMode]);

  const registerActivity = useCallback(() => {
    idleNudgeCountRef.current = 0;
    setIdleBubble(null);
    setActivityTick((t) => t + 1);
  }, []);

  const currentStep: LessonStep = queue[stepIndex] ?? queue[0];
  const currentEntry = currentStep.entry;
  const word = currentEntry.word.toLowerCase();
  const mode = currentStep.mode;
  const modeMeta = getModeMeta(mode);

  // Modes 0, 1, 2 use fixed-length slots; Mode 3 (Free Spell) uses open freeText!
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [slotTileIds, setSlotTileIds] = useState<(string | null)[]>([]);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [freeText, setFreeText] = useState<string>('');

  const setupStep = useCallback((targetWord: string, targetMode: DifficultyMode) => {
    setSlots(targetWord.split('').map(() => null));
    setSlotTileIds(targetWord.split('').map(() => null));
    setFreeText('');
    setWrongIndices(new Set());
    setFreeSpellCheckedWrong(false);
    setIdleBubble(null);
    idleNudgeCountRef.current = 0;
    stepStartRef.current = Date.now();
    usedHintThisStepRef.current = false;
    setHintSecondsLeft(0);
    setShowSentence(false);
    setStatus('playing');
    setFeedbackMsg('');

    if (targetMode === 0) {
      let scrambled = shuffleArray(
        targetWord.split('').map((char, idx) => ({
          id: `${targetWord}-u-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          char,
          used: false,
        })),
      );
      if (scrambled.map((t) => t.char).join('') === targetWord && new Set(targetWord).size > 1) {
        scrambled = [...scrambled.slice(1), scrambled[0]];
      }
      setTiles(scrambled);
    } else if (targetMode === 1) {
      // Harder Unscramble: word letters + 3-4 decoy letters
      const decoyCount = targetWord.length >= 7 ? 4 : 3;
      const decoys: string[] = [];
      let guard = 0;
      while (decoys.length < decoyCount && guard < 60) {
        guard += 1;
        const pick = DECOY_POOL[Math.floor(Math.random() * DECOY_POOL.length)];
        if (!decoys.includes(pick)) {
          decoys.push(pick);
        }
      }
      const bank = shuffleArray(
        [...targetWord.split(''), ...decoys].map((char, idx) => ({
          id: `${targetWord}-hu-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          char,
          used: false,
        })),
      );
      setTiles(bank);
    } else {
      setTiles([]);
    }
  }, []);

  useEffect(() => {
    if (lessonComplete) return;
    setupStep(word, mode);
    const timer = window.setTimeout(() => speakWord(word), 250);
    return () => window.clearTimeout(timer);
  }, [stepIndex, roundKey, lessonComplete, word, mode, setupStep]);

  // Auto-hide hint after 10 seconds
  useEffect(() => {
    if (hintSecondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setHintSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [hintSecondsLeft]);

  // 8-second inactivity nudge: companion makes noise (or solo character calls out) until activity resumes,
  // both while spelling and while waiting on the "Next →" button after solving a word.
  useEffect(() => {
    if (lessonComplete) {
      setIdleBubble(null);
      return;
    }

    let repeatInterval: number | undefined;
    const initialTimeout = window.setTimeout(() => {
      const fireNudge = () => {
        const nudgeNum = idleNudgeCountRef.current + 1;
        const msg = playIdleNudge(player.character.companion, idleNudgeCountRef.current);
        idleNudgeCountRef.current += 1;
        setIdleBubble(msg);
        trackEvent('idle_nudge', {
          theme: theme.id,
          word,
          mode,
          companion: player.character.companion,
          nudgeNumber: nudgeNum,
          phase: status === 'success' ? 'waiting_next' : 'spelling',
        });
      };
      fireNudge();
      repeatInterval = window.setInterval(fireNudge, IDLE_NUDGE_REPEAT_MS);
    }, IDLE_NUDGE_FIRST_MS);

    return () => {
      window.clearTimeout(initialTimeout);
      if (repeatInterval !== undefined) {
        window.clearInterval(repeatInterval);
      }
    };
  }, [activityTick, stepIndex, roundKey, lessonComplete, status, player.character.companion]);

  const submitAttempt = useCallback(
    (attemptRaw: string) => {
      const attempt = attemptRaw.trim().toLowerCase();
      if (!attempt) return;
      const stepDurationSec = Math.max(1, Math.round((Date.now() - stepStartRef.current) / 1000));
      trackEvent('word_attempt', {
        theme: theme.id,
        word,
        mode,
        grade: player.gradeLevel,
        correct: attempt === word,
        isReview: currentStep.isReview,
        usedHint: usedHintThisStepRef.current,
        durationSec: stepDurationSec,
      });
      if (attempt === word) {
        const nextStreak = streak + 1;
        const streakBonus = nextStreak >= 3 ? 2 : 0;
        const earned = modeMeta.reward + streakBonus;
        soundEngine.playWordSuccess(nextStreak);
        setStreak(nextStreak);
        setLastEarned(earned);
        setLessonStarsEarned((prev) => prev + earned);
        setWrongIndices(new Set());
        setFreeSpellCheckedWrong(false);
        setIdleBubble(null);
        setStatus('success');
        setFeedbackMsg(
          mode === 3
            ? `Amazing! You spelled "${word}" with NO blanks! 🏆`
            : `Awesome spelling!`,
        );
        onWordSuccess(theme.id, word, mode, earned, nextStreak);
      } else {
        soundEngine.playWordWrong();
        setStreak(0);
        setStatus('wrong');
        if (mode === 3) {
          setFreeSpellCheckedWrong(true);
        } else {
          const bad = new Set<number>();
          for (let i = 0; i < attempt.length; i++) {
            if (attempt[i] !== word[i]) {
              bad.add(i);
            }
          }
          setWrongIndices(bad);
        }
        setFeedbackMsg(`That says "${attempt}" — red letters are in the wrong spot 💛`);
        window.setTimeout(() => {
          speakMisspelling(attempt, word);
        }, 280);
        window.setTimeout(() => {
          setStatus('playing');
        }, 700);
      }
    },
    [word, streak, modeMeta.reward, mode, onWordSuccess, theme.id],
  );

  const handleAddLetter = useCallback(
    (char: string, tileId?: string) => {
      if (status === 'success' || lessonComplete) return;
      registerActivity();
      const lower = char.toLowerCase();
      soundEngine.playKeyTap(lower);

      if (mode === 3) {
        // Free Spell (no blanks)
        if (freeText.length >= 20) return;
        setFreeSpellCheckedWrong(false);
        setFreeText((prev) => prev + lower);
        return;
      }

      const nextEmpty = slots.findIndex((s) => s === null);
      if (nextEmpty === -1) return;

      const nextSlots = [...slots];
      const nextSlotTileIds = [...slotTileIds];
      nextSlots[nextEmpty] = lower;
      nextSlotTileIds[nextEmpty] = tileId ?? null;

      setSlots(nextSlots);
      setSlotTileIds(nextSlotTileIds);
      setWrongIndices((prev) => {
        if (!prev.has(nextEmpty)) return prev;
        const copy = new Set(prev);
        copy.delete(nextEmpty);
        return copy;
      });
      if (tileId) {
        setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, used: true } : t)));
      }

      if (nextSlots.every((c) => c !== null)) {
        submitAttempt(nextSlots.join(''));
      }
    },
    [status, lessonComplete, registerActivity, mode, freeText.length, slots, slotTileIds, submitAttempt],
  );

  const handleBackspace = useCallback(() => {
    if (status === 'success' || lessonComplete) return;
    registerActivity();
    soundEngine.playBackspace();

    if (mode === 3) {
      setFreeSpellCheckedWrong(false);
      setFreeText((prev) => prev.slice(0, -1));
      return;
    }

    let lastFilled = -1;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i] !== null) {
        lastFilled = i;
        break;
      }
    }
    if (lastFilled === -1) return;

    const tileIdToRestore = slotTileIds[lastFilled];
    const nextSlots = [...slots];
    const nextSlotTileIds = [...slotTileIds];
    nextSlots[lastFilled] = null;
    nextSlotTileIds[lastFilled] = null;
    setSlots(nextSlots);
    setSlotTileIds(nextSlotTileIds);
    setWrongIndices((prev) => {
      if (!prev.has(lastFilled)) return prev;
      const copy = new Set(prev);
      copy.delete(lastFilled);
      return copy;
    });

    if (tileIdToRestore) {
      setTiles((prev) =>
        prev.map((t) => (t.id === tileIdToRestore ? { ...t, used: false } : t)),
      );
    }
  }, [status, lessonComplete, registerActivity, mode, slots, slotTileIds]);

  const handleClear = useCallback(() => {
    if (status === 'success' || lessonComplete) return;
    registerActivity();
    soundEngine.playBackspace();
    if (mode === 3) {
      setFreeSpellCheckedWrong(false);
      setFreeText('');
      return;
    }
    setWrongIndices(new Set());
    setSlots(word.split('').map(() => null));
    setSlotTileIds(word.split('').map(() => null));
    setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
  }, [status, lessonComplete, registerActivity, mode, word]);

  const handleSlotTap = (index: number) => {
    if (status === 'success' || slots[index] === null) return;
    registerActivity();
    const tileIdToRestore = slotTileIds[index];
    const nextSlots = [...slots];
    const nextSlotTileIds = [...slotTileIds];
    nextSlots[index] = null;
    nextSlotTileIds[index] = null;
    setSlots(nextSlots);
    setSlotTileIds(nextSlotTileIds);
    setWrongIndices((prev) => {
      if (!prev.has(index)) return prev;
      const copy = new Set(prev);
      copy.delete(index);
      return copy;
    });
    if (tileIdToRestore) {
      setTiles((prev) =>
        prev.map((t) => (t.id === tileIdToRestore ? { ...t, used: false } : t)),
      );
    }
  };

  const handleNextStep = useCallback(() => {
    if (stepIndex + 1 >= queue.length) {
      soundEngine.playLessonComplete();
      trackEvent('lesson_complete', {
        theme: theme.id,
        lesson: lessonIndex + 1,
        grade: player.gradeLevel,
        isCustom: isCustomMode,
        starsEarned: lessonStarsEarned,
        durationSec: Math.max(1, Math.round((Date.now() - lessonStartRef.current) / 1000)),
      });
      setLessonComplete(true);
    } else {
      soundEngine.playTap();
      setStepIndex((prev) => prev + 1);
    }
  }, [stepIndex, queue.length, theme.id, lessonIndex, player.gradeLevel, isCustomMode, lessonStarsEarned]);

  const handleReplayLesson = () => {
    setLessonComplete(false);
    setLessonStarsEarned(0);
    setStepIndex(0);
    setRoundKey((k) => k + 1);
  };

  // Physical keyboard support across ALL 4 modes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || lessonComplete) return;
      if (status === 'success') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextStep();
        }
        return;
      }

      if (e.key === 'Enter' && mode === 3) {
        e.preventDefault();
        submitAttempt(freeText);
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        const lower = e.key.toLowerCase();
        if (mode === 0 || mode === 1) {
          const matchingTile = tiles.find((t) => !t.used && t.char === lower);
          if (matchingTile) {
            e.preventDefault();
            handleAddLetter(matchingTile.char, matchingTile.id);
          }
        } else {
          e.preventDefault();
          handleAddLetter(lower);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    status,
    lessonComplete,
    mode,
    tiles,
    freeText,
    handleAddLetter,
    handleBackspace,
    handleNextStep,
    submitAttempt,
  ]);

  const avatarMood = status === 'success' ? 'cheer' : status === 'wrong' ? 'thinking' : 'happy';
  const progressPercent = Math.round(((stepIndex + (status === 'success' ? 1 : 0)) / queue.length) * 100);

  // Count how many unused tiles exist for each letter in Unscramble / Harder Unscramble modes
  const availableLetterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tile of tiles) {
      if (!tile.used) {
        counts[tile.char] = (counts[tile.char] ?? 0) + 1;
      }
    }
    return counts;
  }, [tiles]);

  const handleKeyboardKeyPress = (letter: string) => {
    if (mode === 0 || mode === 1) {
      const matchingTile = tiles.find((t) => !t.used && t.char === letter);
      if (matchingTile) {
        handleAddLetter(matchingTile.char, matchingTile.id);
      }
    } else {
      handleAddLetter(letter);
    }
  };

  if (lessonComplete) {
    const nextCircle = Math.min(9, lessonIndex + 1);
    return (
      <div className="game-page page-with-scene">
        <SceneBackdrop scene={theme.id} />
        <div className="game-inner scene-foreground">
          <div className="card lesson-complete-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <CelebrationBurst active big />
            <CharacterAvatar character={player.character} size={148} mood="cheer" />
            <h1>{isCustomMode ? 'Word Practice Complete! 🎉' : `Lesson ${lessonIndex + 1} Mastered! 🎉`}</h1>
            <p className="complete-subtitle">
              Way to go, {player.character.name || 'Winter'}! You completed all 4 difficulty rounds!
            </p>
            <div className="complete-stars">+{lessonStarsEarned} ⭐ Earned</div>

            <div className="complete-words-grid">
              {sessionWords.map((entry) => (
                <div key={entry.word} className="complete-word-chip">
                  <BeingIcon icon={entry.emoji} size={24} /> {entry.word}
                </div>
              ))}
            </div>

            <div className="complete-actions">
              <button
                className="btn btn-primary btn-lg"
                style={{ backgroundColor: theme.palette.accent }}
                onClick={() => onFinishLesson(nextCircle)}
              >
                {isCustomMode ? 'Back to My Word List →' : 'Back to Level Map →'}
              </button>
              <button className="btn btn-secondary" onClick={handleReplayLesson}>
                {isCustomMode ? '🔀 Practice Again (New Shuffle!)' : '↺ Play Lesson Again'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-page page-with-scene">
      <SceneBackdrop scene={theme.id} />
      <div className="game-inner scene-foreground">
        <div className="top-bar">
          <button className="btn btn-secondary" onClick={onBackToMap}>
            {backLabel ?? '← Level Map'}
          </button>
          <div className="game-theme-title">
            <BeingIcon icon={theme.icon} size={26} /> {titleOverride ?? `Lesson ${lessonIndex + 1}`} · Step {stepIndex + 1} of {queue.length}
          </div>
          <div className="top-bar-right">
            {streak >= 2 && <span className="streak-pill">🔥 {streak}</span>}
            <span className="star-pill">⭐ {player.stars}</span>
          </div>
        </div>

        {/* Lesson Progress Bar */}
        <div className="lesson-progress-bar">
          <div
            className="lesson-progress-fill"
            style={{ width: `${progressPercent}%`, backgroundColor: theme.palette.accent }}
          />
        </div>

        <div className="card game-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <CelebrationBurst active={status === 'success'} />
          <div className="game-header-row">
            <div className="game-avatar-stage">
              {idleBubble && (
                <div className="idle-speech-bubble" role="status" aria-live="polite">
                  {idleBubble}
                </div>
              )}
              <CharacterAvatar character={player.character} size={108} mood={avatarMood} />
            </div>
            <div className="game-prompt-info">
              <div className="badge-row">
                <span
                  className="stage-badge"
                  style={{
                    backgroundColor: theme.palette.badgeBg,
                    color: theme.palette.accentDark,
                  }}
                >
                  {modeMeta.label}
                </span>
                {currentStep.isReview && (
                  <span className="review-badge">🔄 Review Word</span>
                )}
              </div>
              <p className="stage-desc">{modeMeta.desc}</p>
            </div>
            <div className="word-emoji-badge" aria-hidden="true">
              <BeingIcon icon={currentEntry.emoji} size={58} />
            </div>
          </div>

          <div className="audio-controls">
            <button
              className="btn btn-primary"
              style={{ backgroundColor: theme.palette.accent }}
              onClick={() => {
                registerActivity();
                trackEvent('help_used', { type: 'hear_word', theme: theme.id, word, mode });
                speakWord(word);
              }}
            >
              🔊 Hear Word
            </button>
            {currentEntry.sentence && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  registerActivity();
                  trackEvent('help_used', { type: 'hear_sentence', theme: theme.id, word, mode });
                  const reqId = ++sentenceRequestRef.current;
                  setShowSentence(true);
                  speakSentence(currentEntry.sentence, () => {
                    window.setTimeout(() => {
                      if (sentenceRequestRef.current === reqId) {
                        setShowSentence(false);
                      }
                    }, 600);
                  });
                }}
              >
                💬 Hear Sentence
              </button>
            )}
            {currentEntry.hint && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  registerActivity();
                  setHintSecondsLeft((prev) => {
                    if (prev > 0) return 0;
                    usedHintThisStepRef.current = true;
                    trackEvent('help_used', { type: 'hint', theme: theme.id, word, mode });
                    soundEngine.playHint();
                    return HINT_DURATION_SECONDS;
                  });
                }}
              >
                💡 {hintSecondsLeft > 0 ? `Hide Hint (${hintSecondsLeft}s)` : 'Hint'}
              </button>
            )}
          </div>

          {!isSpeechSupported() && (
            <p className="speech-fallback">
              Voice audio isn't available in this browser — use the emoji, sentence, and hint!
            </p>
          )}

          {showSentence && (
            <div className="hint-box sentence-box">
              “{currentEntry.sentence.replace(new RegExp(word, 'ig'), '_____')}”
            </div>
          )}

          {hintSecondsLeft > 0 && (
            <div className="hint-box hint-timed">
              <span>💡 {currentEntry.hint}</span>
              <span className="hint-timer">{hintSecondsLeft}s</span>
            </div>
          )}

          {/* Modes 0, 1, 2: Fixed letter blanks */}
          {mode < 3 ? (
            <div className={`letter-slots ${status === 'wrong' ? 'shake' : ''} ${status === 'success' ? 'celebrate' : ''}`}>
              {slots.map((char, idx) => {
                const isWrong = wrongIndices.has(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`letter-slot ${char ? 'filled' : 'empty'} ${isWrong ? 'slot-wrong' : ''}`}
                    onClick={() => handleSlotTap(idx)}
                    disabled={status === 'success'}
                    style={
                      char && !isWrong
                        ? { borderColor: theme.palette.accent, color: theme.palette.accentDark }
                        : undefined
                    }
                  >
                    {char ? char.toUpperCase() : ''}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Mode 3: Free Spell — NO blanks! */
            <div className="free-spell-area">
              <div
                className={`free-spell-box ${status === 'wrong' ? 'shake' : ''} ${status === 'success' ? 'celebrate' : ''}`}
                style={
                  status !== 'success'
                    ? { borderColor: theme.palette.accent, color: theme.palette.accentDark }
                    : undefined
                }
              >
                {freeText ? (
                  <span className="free-spell-letters">
                    {freeText.split('').map((ch, idx) => {
                      const isWrongChar = freeSpellCheckedWrong && ch !== word[idx];
                      return (
                        <span
                          key={idx}
                          className={isWrongChar ? 'free-char-wrong' : undefined}
                        >
                          {ch.toUpperCase()}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  <span className="free-spell-placeholder">Type the word here...</span>
                )}
                {status !== 'success' && <span className="free-spell-cursor" aria-hidden="true" />}
              </div>
              {status !== 'success' && (
                <div className="free-spell-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ backgroundColor: theme.palette.accent }}
                    disabled={freeText.length === 0}
                    onClick={() => {
                      registerActivity();
                      submitAttempt(freeText);
                    }}
                  >
                    Check Spelling ✓
                  </button>
                  {freeText.length > 0 && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>
                      ↺ Clear
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {feedbackMsg && (
            <div className={`feedback-banner ${status === 'success' ? 'success' : 'wrong'}`}>
              {feedbackMsg}
              {status === 'success' && lastEarned > 0 && (
                <span className="earned-chip">+{lastEarned} ⭐</span>
              )}
            </div>
          )}

          {status === 'success' ? (
            <div className="success-actions">
              <button
                className="btn btn-primary btn-lg"
                style={{ backgroundColor: theme.palette.accent }}
                onClick={handleNextStep}
              >
                {stepIndex + 1 >= queue.length ? 'Finish Lesson 🎉' : 'Next →'}
              </button>
            </div>
          ) : (
            <div className="keyboard-section">
              <div className="touch-keyboard" aria-label="QWERTY keyboard">
                {QWERTY_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="kb-row">
                    {row.map((letter) => {
                      const isRestricted = mode === 0 || mode === 1;
                      const count = availableLetterCounts[letter] ?? 0;
                      const isAvailable = !isRestricted || count > 0;
                      return (
                        <button
                          key={letter}
                          type="button"
                          className={`kb-key ${isRestricted ? (isAvailable ? 'kb-lit' : 'kb-greyed') : ''}`}
                          style={
                            isRestricted && isAvailable
                              ? { borderColor: theme.palette.accent, color: theme.palette.accentDark }
                              : undefined
                          }
                          disabled={!isAvailable}
                          onClick={() => handleKeyboardKeyPress(letter)}
                        >
                          <span>{letter.toUpperCase()}</span>
                          {isRestricted && count > 1 && (
                            <span
                              className="kb-count"
                              style={{ backgroundColor: theme.palette.accent }}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {rIdx === 2 && (
                      <button
                        type="button"
                        className="kb-key kb-action"
                        onClick={handleBackspace}
                      >
                        ⌫
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {mode < 3 && (
                <div className="input-utility-row">
                  <button className="btn btn-secondary btn-sm" onClick={handleBackspace}>
                    ⌫ Undo
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleClear}>
                    ↺ Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
