import React, { useEffect, useRef, useState } from 'react';
import { getWordKey } from '../data/themes';
import { PlayerState, WordEntry } from '../types/game';
import {
  isSpeechRecognitionSupported,
  listenForSpokenWord,
  speakText,
  speakWord,
} from '../utils/speech';
import { CharacterAvatar } from './CharacterAvatar';
import { SceneBackdrop } from './SceneBackdrop';

interface VocabStudioProps {
  player: PlayerState;
  onAddWord: (entry: WordEntry) => void;
  onRemoveWord: (word: string) => void;
  onStartPractice: () => void;
  onBack: () => void;
}

const CUSTOM_EMOJIS = ['📝', '🌟', '📚', '✏️', '🦋', '🎈', '🌈', '🎯'];

export const VocabStudio: React.FC<VocabStudioProps> = ({
  player,
  onAddWord,
  onRemoveWord,
  onStartPractice,
  onBack,
}) => {
  const [wordInput, setWordInput] = useState('');
  const [sentenceInput, setSentenceInput] = useState('');
  const [hintInput, setHintInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Voice input + confirmation state
  const [isListening, setIsListening] = useState(false);
  const [spokenCandidates, setSpokenCandidates] = useState<string[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const voiceSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

  const addValidatedWord = (rawWord: string, sentence = '', hint = ''): boolean => {
    const cleaned = rawWord.trim().toLowerCase();

    if (!cleaned) {
      setError('Type a spelling word first!');
      return false;
    }
    if (!/^[a-z]+$/.test(cleaned)) {
      setError('Please use letters A–Z only (no spaces or numbers).');
      return false;
    }
    if (cleaned.length < 2 || cleaned.length > 20) {
      setError('Words should be between 2 and 20 letters long.');
      return false;
    }
    if (player.customWords.some((w) => w.word.toLowerCase() === cleaned)) {
      setError(`"${cleaned}" is already in your word list!`);
      return false;
    }

    const emoji = CUSTOM_EMOJIS[player.customWords.length % CUSTOM_EMOJIS.length];
    onAddWord({
      word: cleaned,
      sentence: sentence.trim(),
      hint: hint.trim(),
      emoji,
    });

    setWordInput('');
    setSentenceInput('');
    setHintInput('');
    setError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addValidatedWord(wordInput, sentenceInput, hintInput);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }

    setError(null);
    setSpokenCandidates([]);
    setSelectedCandidate(null);
    setIsListening(true);

    stopListeningRef.current = listenForSpokenWord({
      onCandidates: (candidates) => {
        setSpokenCandidates(candidates);
        setSelectedCandidate(candidates[0]);
        speakText(`Did you mean ${candidates[0]}?`, 0.92);
      },
      onError: (msg) => {
        setError(msg);
      },
      onEnd: () => {
        setIsListening(false);
        stopListeningRef.current = null;
      },
    });
  };

  const handleConfirmSpoken = () => {
    if (!selectedCandidate) return;
    const ok = addValidatedWord(selectedCandidate);
    if (ok) {
      setSpokenCandidates([]);
      setSelectedCandidate(null);
    }
  };

  const handleUseInForm = () => {
    if (!selectedCandidate) return;
    setWordInput(selectedCandidate);
    setSpokenCandidates([]);
    setSelectedCandidate(null);
    setError(null);
  };

  return (
    <div className="page-with-scene">
      <SceneBackdrop scene="custom" />
      <div className="studio-container scene-foreground">
      <div className="top-bar">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Back to Worlds
        </button>
        <div className="star-pill">⭐ {player.stars} Stars</div>
      </div>

      <div className="vocab-grid">
        {/* Left column: Add a word (by voice or typing) + Start Practice CTA */}
        <div className="card vocab-sidebar">
          <div className="vocab-hero">
            <CharacterAvatar character={player.character} size={132} mood="happy" />
            <div>
              <h2>My Word List</h2>
              <p className="vocab-subtitle">
                Say or type your own spelling words and practice them in shuffled order to earn Stars!
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg vocab-practice-btn"
            disabled={player.customWords.length === 0}
            onClick={onStartPractice}
          >
            ▶ Practice My Words ({player.customWords.length})
          </button>

          {/* Voice Word Adder */}
          {voiceSupported && (
            <div className="voice-add-box">
              <button
                type="button"
                className={`btn voice-mic-btn ${isListening ? 'listening' : ''}`}
                onClick={handleToggleVoice}
              >
                {isListening ? '🎙️ Listening... say a word!' : '🎤 Say a New Word'}
              </button>

              {selectedCandidate && (
                <div className="voice-confirm-card">
                  <div className="voice-confirm-top">
                    <span>Did you mean</span>
                    <strong className="voice-word-highlight">“{selectedCandidate}”</strong>
                    <span>?</span>
                  </div>

                  {spokenCandidates.length > 1 && (
                    <div className="voice-alternatives">
                      <span className="voice-alt-label">Or pick:</span>
                      {spokenCandidates.map((cand) => (
                        <button
                          key={cand}
                          type="button"
                          className={`voice-alt-chip ${cand === selectedCandidate ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedCandidate(cand);
                            speakWord(cand);
                          }}
                        >
                          {cand}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="voice-confirm-actions">
                    <button
                      type="button"
                      className="btn btn-vocab btn-sm"
                      onClick={handleConfirmSpoken}
                    >
                      ✓ Yes, Add It!
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakWord(selectedCandidate)}
                    >
                      🔊 Hear
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleUseInForm}
                      title="Fill into the form below to add a sentence or hint"
                    >
                      ✏️ Add Hint
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleToggleVoice}
                    >
                      🎤 Try Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <form className="vocab-form" onSubmit={handleSubmit}>
            <h3>{voiceSupported ? 'Or Type a Word' : 'Add a New Word'}</h3>
            <label className="vocab-field">
              <span>Word *</span>
              <input
                type="text"
                value={wordInput}
                onChange={(e) => {
                  setWordInput(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. snowflake"
                maxLength={20}
                autoComplete="off"
              />
            </label>

            <label className="vocab-field">
              <span>Example Sentence (optional)</span>
              <input
                type="text"
                value={sentenceInput}
                onChange={(e) => setSentenceInput(e.target.value)}
                placeholder="e.g. A tiny snowflake landed on my mitten."
                maxLength={120}
              />
            </label>

            <label className="vocab-field">
              <span>Hint (optional)</span>
              <input
                type="text"
                value={hintInput}
                onChange={(e) => setHintInput(e.target.value)}
                placeholder="e.g. Two words together: snow + flake!"
                maxLength={100}
              />
            </label>

            {error && <div className="vocab-error">{error}</div>}

            <button type="submit" className="btn btn-primary">
              + Add Word
            </button>
          </form>
        </div>

        {/* Right column: Saved words list */}
        <div className="card vocab-list-card">
          <div className="vocab-list-header">
            <h2>Saved Words ({player.customWords.length})</h2>
            {player.customWords.length > 0 && (
              <span className="vocab-shuffle-note">
                🔀 Shuffled randomly each time you practice
              </span>
            )}
          </div>

          {player.customWords.length === 0 ? (
            <div className="vocab-empty">
              <p>No custom words yet!</p>
              <p>
                Say or type your school spelling words on the left, then click{' '}
                <strong>Practice My Words</strong>.
              </p>
            </div>
          ) : (
            <div className="vocab-word-list">
              {player.customWords.map((entry) => {
                const progress = player.wordProgress[getWordKey('custom', entry.word)];
                const stage = progress?.stage ?? 0;
                const mastered = stage >= 4;
                return (
                  <div key={entry.word} className="vocab-word-row">
                    <div className="vocab-word-main">
                      <span className="vocab-word-emoji">{entry.emoji}</span>
                      <div>
                        <div className="vocab-word-title">
                          {entry.word}
                          {mastered && <span className="vocab-mastered-pill">★ Mastered</span>}
                        </div>
                        {entry.sentence && (
                          <div className="vocab-word-meta">“{entry.sentence}”</div>
                        )}
                        {entry.hint && (
                          <div className="vocab-word-meta">💡 {entry.hint}</div>
                        )}
                      </div>
                    </div>
                    <div className="vocab-word-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => speakWord(entry.word)}
                        title={`Hear "${entry.word}"`}
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm vocab-delete-btn"
                        onClick={() => onRemoveWord(entry.word)}
                        title={`Remove "${entry.word}"`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
