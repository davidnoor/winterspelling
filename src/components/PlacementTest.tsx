import React, { useCallback, useEffect, useState } from 'react';
import { GRADE_LABELS, THEME_PACKS, getThemeWordsForGrade } from '../data/themes';
import { GradeLevel, PlacementRecord, PlayerState, WordEntry } from '../types/game';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';
import { speakSentence, speakWord } from '../utils/speech';
import { BeingIcon } from './BeingIcon';
import { CelebrationBurst } from './CelebrationBurst';
import { CharacterAvatar } from './CharacterAvatar';
import { SceneBackdrop } from './SceneBackdrop';

interface PlacementTestProps {
  player: PlayerState;
  onCompletePlacement: (grade: GradeLevel, record: PlacementRecord, bonusStars: number) => void;
  onSelectGradeManually: (grade: GradeLevel) => void;
  onBack: () => void;
}

interface TestAnswer {
  word: string;
  attempt: string;
  grade: GradeLevel;
  correct: boolean;
}

const TOTAL_QUESTIONS = 8;
const BONUS_STARS = 15;
const ALL_GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6];

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

function pickWordAtGrade(grade: GradeLevel, usedWords: Set<string>): WordEntry {
  const pool: WordEntry[] = [];
  for (const theme of THEME_PACKS) {
    const words = getThemeWordsForGrade(theme, grade);
    for (const entry of words) {
      if (!usedWords.has(entry.word.toLowerCase())) {
        pool.push(entry);
      }
    }
  }
  const source = pool.length > 0 ? pool : getThemeWordsForGrade(THEME_PACKS[0], grade);
  return source[Math.floor(Math.random() * source.length)];
}

export const PlacementTest: React.FC<PlacementTestProps> = ({
  player,
  onCompletePlacement,
  onSelectGradeManually,
  onBack,
}) => {
  const [phase, setPhase] = useState<'intro' | 'testing' | 'results'>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentGrade, setCurrentGrade] = useState<GradeLevel>(2);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [currentEntry, setCurrentEntry] = useState<WordEntry | null>(null);
  const [typed, setTyped] = useState('');
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [showSentence, setShowSentence] = useState(false);
  const [stepResult, setStepResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [recommendedGrade, setRecommendedGrade] = useState<GradeLevel>(player.gradeLevel);

  const startTest = () => {
    soundEngine.playStartLesson();
    const startGrade: GradeLevel = 2;
    const used = new Set<string>();
    const firstWord = pickWordAtGrade(startGrade, used);
    used.add(firstWord.word.toLowerCase());

    setCurrentGrade(startGrade);
    setUsedWords(used);
    setCurrentEntry(firstWord);
    setQuestionIndex(0);
    setAnswers([]);
    setTyped('');
    setShowSentence(false);
    setStepResult('idle');
    setPhase('testing');
    window.setTimeout(() => speakWord(firstWord.word), 250);
  };

  const handleSubmitWord = useCallback(() => {
    if (!currentEntry || stepResult !== 'idle' || typed.trim().length === 0) return;
    const target = currentEntry.word.toLowerCase();
    const attempt = typed.trim().toLowerCase();
    const correct = attempt === target;

    if (correct) {
      soundEngine.playWordSuccess(answers.filter((a) => a.correct).length + 1);
      setStepResult('correct');
    } else {
      soundEngine.playWordWrong();
      setStepResult('wrong');
    }

    const nextAnswers: TestAnswer[] = [
      ...answers,
      { word: target, attempt, grade: currentGrade, correct },
    ];
    setAnswers(nextAnswers);

    // Adaptive staircase: step up on right answer, step down gently on wrong answer
    const nextGrade = (
      correct ? Math.min(6, currentGrade + 1) : Math.max(1, currentGrade - 1)
    ) as GradeLevel;

    window.setTimeout(() => {
      if (questionIndex + 1 >= TOTAL_QUESTIONS) {
        // Compute recommended grade: staircase landing point, floored at 1..6
        const passedGrades = nextAnswers.filter((a) => a.correct).map((a) => a.grade);
        const highestPassed = passedGrades.length > 0 ? Math.max(...passedGrades) : 1;
        // Place at a fun challenging grade based on where the staircase settled
        const finalGrade = Math.max(
          1,
          Math.min(6, Math.round((nextGrade + highestPassed) / 2)),
        ) as GradeLevel;
        setRecommendedGrade(finalGrade);
        setPhase('results');
        soundEngine.playLessonComplete();
      } else {
        const nextUsed = new Set(usedWords);
        const nextWord = pickWordAtGrade(nextGrade, nextUsed);
        nextUsed.add(nextWord.word.toLowerCase());
        setUsedWords(nextUsed);
        setCurrentGrade(nextGrade);
        setCurrentEntry(nextWord);
        setQuestionIndex((i) => i + 1);
        setTyped('');
        setShowSentence(false);
        setStepResult('idle');
        window.setTimeout(() => speakWord(nextWord.word), 220);
      }
    }, correct ? 1050 : 1650);
  }, [currentEntry, stepResult, typed, answers, currentGrade, questionIndex, usedWords]);

  const handleAddChar = useCallback(
    (ch: string) => {
      if (phase !== 'testing' || stepResult !== 'idle') return;
      if (typed.length >= 20) return;
      soundEngine.playKeyTap(ch);
      setTyped((prev) => prev + ch.toLowerCase());
    },
    [phase, stepResult, typed.length],
  );

  const handleBackspace = useCallback(() => {
    if (phase !== 'testing' || stepResult !== 'idle') return;
    soundEngine.playBackspace();
    setTyped((prev) => prev.slice(0, -1));
  }, [phase, stepResult]);

  useEffect(() => {
    if (phase !== 'testing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmitWord();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleAddChar(e.key.toLowerCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSubmitWord, handleBackspace, handleAddChar]);

  const handleApplyRecommended = () => {
    const correctCount = answers.filter((a) => a.correct).length;
    trackEvent('placement_complete', {
      recommendedGrade,
      correctCount,
      totalQuestions: TOTAL_QUESTIONS,
    });
    const record: PlacementRecord = {
      date: new Date().toISOString(),
      grade: recommendedGrade,
      correctCount,
      totalQuestions: TOTAL_QUESTIONS,
    };
    onCompletePlacement(recommendedGrade, record, BONUS_STARS);
  };

  return (
    <div className="page-with-scene">
      <SceneBackdrop scene="home" />
      <div className="studio-container scene-foreground">
        <div className="top-bar">
          <button className="btn btn-secondary" onClick={onBack}>
            ← Back to Worlds
          </button>
          <div className="game-theme-title">🎓 Grade Level & Placement Test</div>
          <div className="star-pill">⭐ {player.stars}</div>
        </div>

        {phase === 'intro' && (
          <div className="placement-grid">
            <div className="card placement-hero-card">
              <CharacterAvatar character={player.character} size={146} mood="happy" />
              <h2>Find Your Perfect Spelling Level!</h2>
              <p className="placement-desc">
                Take a quick, friendly <strong>8-word Placement Test</strong> to see what grade level fits best. As you grow each year, take it again to unlock harder, more exciting words in every world!
              </p>
              <div className="placement-current-badge">
                Currently Playing: <strong>{GRADE_LABELS[player.gradeLevel].short}</strong>
              </div>
              <button className="btn btn-primary btn-lg" onClick={startTest}>
                🎓 Start Placement Test (+{BONUS_STARS} ⭐)
              </button>
            </div>

            <div className="placement-side-col">
              <div className="card placement-manual-card">
                <h3>Or Choose a Grade Level</h3>
                <p className="placement-small">
                  Every world (Starlight Castle, Whispering Woods, Cosmic Rocket & Cupcake Studio) automatically adjusts all 40 of its words to your chosen grade!
                </p>
                <div className="grade-picker-grid">
                  {ALL_GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`grade-card-btn ${player.gradeLevel === g ? 'active' : ''}`}
                      onClick={() => {
                        soundEngine.playTap();
                        onSelectGradeManually(g);
                      }}
                    >
                      <span className="grade-card-title">{GRADE_LABELS[g].short}</span>
                      <span className="grade-card-desc">{GRADE_LABELS[g].desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {player.placementHistory.length > 0 && (
                <div className="card placement-history-card">
                  <h3>📅 Your Placement History</h3>
                  <div className="placement-history-list">
                    {[...player.placementHistory].reverse().map((rec, idx) => (
                      <div key={idx} className="placement-history-row">
                        <span className="history-date">
                          {new Date(rec.date).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="history-grade">Grade {rec.grade}</span>
                        <span className="history-score">
                          {rec.correctCount}/{rec.totalQuestions} right
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'testing' && currentEntry && (
          <div className="game-inner">
            <div className="lesson-progress-bar">
              <div
                className="lesson-progress-fill"
                style={{
                  width: `${Math.round((questionIndex / TOTAL_QUESTIONS) * 100)}%`,
                  backgroundColor: '#8b5cf6',
                }}
              />
            </div>

            <div className="card game-card">
              <div className="game-header-row">
                <CharacterAvatar
                  character={player.character}
                  size={104}
                  mood={stepResult === 'correct' ? 'cheer' : stepResult === 'wrong' ? 'thinking' : 'happy'}
                />
                <div className="game-prompt-info">
                  <div className="badge-row">
                    <span className="stage-badge" style={{ backgroundColor: '#f3e8ff', color: '#6d28d9' }}>
                      Word {questionIndex + 1} of {TOTAL_QUESTIONS}
                    </span>
                    <span className="review-badge">Testing Grade {currentGrade}</span>
                  </div>
                  <p className="stage-desc">
                    Listen carefully and spell the word! Don’t worry if one feels tricky — that just helps find your perfect level.
                  </p>
                </div>
                <div className="word-emoji-badge">
                  <BeingIcon icon={currentEntry.emoji} size={58} />
                </div>
              </div>

              <div className="audio-controls">
                <button
                  className="btn btn-primary"
                  onClick={() => speakWord(currentEntry.word)}
                >
                  🔊 Hear Word
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowSentence(true);
                    speakSentence(currentEntry.sentence, () => {
                      window.setTimeout(() => setShowSentence(false), 600);
                    });
                  }}
                >
                  💬 Hear Sentence
                </button>
              </div>

              {showSentence && (
                <div className="hint-box sentence-box">
                  “{currentEntry.sentence.replace(new RegExp(currentEntry.word, 'ig'), '_____')}”
                </div>
              )}

              <div className="free-spell-area">
                <div
                  className={`free-spell-box ${stepResult === 'wrong' ? 'shake' : ''} ${stepResult === 'correct' ? 'celebrate' : ''}`}
                >
                  {typed ? (
                    <span className="free-spell-letters">{typed.toUpperCase()}</span>
                  ) : (
                    <span className="free-spell-placeholder">Type the word here...</span>
                  )}
                  {stepResult === 'idle' && <span className="free-spell-cursor" aria-hidden="true" />}
                </div>

                {stepResult === 'idle' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={typed.length === 0}
                    onClick={handleSubmitWord}
                  >
                    Submit Word ✓
                  </button>
                )}
              </div>

              {stepResult === 'correct' && (
                <div className="feedback-banner success">Awesome job! ✨</div>
              )}
              {stepResult === 'wrong' && (
                <div className="feedback-banner wrong">
                  Nice try! That word is spelled “{currentEntry.word}” 💛
                </div>
              )}

              {stepResult === 'idle' && (
                <div className="touch-keyboard" aria-label="On-screen keyboard">
                  {QWERTY_ROWS.map((row, rIdx) => (
                    <div key={rIdx} className="kb-row">
                      {row.map((letter) => (
                        <button
                          key={letter}
                          type="button"
                          className="kb-key"
                          onClick={() => handleAddChar(letter)}
                        >
                          {letter.toUpperCase()}
                        </button>
                      ))}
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
              )}
            </div>
          </div>
        )}

        {phase === 'results' && (
          <div className="game-inner">
            <div className="card lesson-complete-card" style={{ position: 'relative', overflow: 'hidden' }}>
              <CelebrationBurst active big />
              <CharacterAvatar character={player.character} size={148} mood="cheer" />
              <h1>Your Level: {GRADE_LABELS[recommendedGrade].short}! 🎓</h1>
              <p className="complete-subtitle">
                {GRADE_LABELS[recommendedGrade].desc}
              </p>
              <div className="complete-stars">+{BONUS_STARS} ⭐ Placement Bonus!</div>

              <div className="complete-words-grid">
                {answers.map((ans, idx) => (
                  <div
                    key={idx}
                    className={`complete-word-chip ${ans.correct ? 'ans-right' : 'ans-miss'}`}
                  >
                    {ans.correct ? '✓' : '•'} {ans.word} (G{ans.grade})
                  </div>
                ))}
              </div>

              <div className="complete-actions">
                <button className="btn btn-primary btn-lg" onClick={handleApplyRecommended}>
                  Play at {GRADE_LABELS[recommendedGrade].short} →
                </button>
                <button className="btn btn-secondary" onClick={startTest}>
                  ↺ Take Test Again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
