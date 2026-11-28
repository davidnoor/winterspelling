import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getWordKey } from '../data/themes';
import { PlayerState, WordEntry } from '../types/game';
import { trackEvent } from '../utils/analytics';
import { findBestEmojiForWord, searchEmojis } from '../utils/emojiLookup';
import { soundEngine } from '../utils/soundEngine';
import {
  isSpeechRecognitionSupported,
  listenForSpokenWord,
  speakText,
  speakWord,
} from '../utils/speech';
import { BeingIcon } from './BeingIcon';
import { CharacterAvatar } from './CharacterAvatar';
import { SceneBackdrop } from './SceneBackdrop';

interface VocabStudioProps {
  player: PlayerState;
  onAddWord: (entry: WordEntry) => void;
  onUpdateWord: (oldWord: string, nextEntry: WordEntry) => void;
  onRemoveWord: (word: string) => void;
  onStartPractice: () => void;
  onBack: () => void;
}

interface EmojiPickerInlineProps {
  selected: string;
  initialQuery: string;
  onPick: (emoji: string) => void;
  onClose: () => void;
}

const EmojiPickerInline: React.FC<EmojiPickerInlineProps> = ({
  selected,
  initialQuery,
  onPick,
  onClose,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const matches = useMemo(() => searchEmojis(query, 24), [query]);

  return (
    <div className="emoji-picker-box">
      <div className="emoji-picker-top">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search emojis (e.g. cat, pizza, star)..."
          className="emoji-search-input"
          autoFocus
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
          Done
        </button>
      </div>
      <div className="emoji-picker-grid">
        {matches.map((em) => (
          <button
            key={em}
            type="button"
            className={`emoji-choice-btn ${em === selected ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playTap();
              onPick(em);
              onClose();
            }}
          >
            {em}
          </button>
        ))}
      </div>
    </div>
  );
};

export const VocabStudio: React.FC<VocabStudioProps> = ({
  player,
  onAddWord,
  onUpdateWord,
  onRemoveWord,
  onStartPractice,
  onBack,
}) => {
  // Add-word form state
  const [wordInput, setWordInput] = useState('');
  const [emojiInput, setEmojiInput] = useState('✨');
  const [emojiManuallyPicked, setEmojiManuallyPicked] = useState(false);
  const [showAddEmojiPicker, setShowAddEmojiPicker] = useState(false);
  const [sentenceInput, setSentenceInput] = useState('');
  const [hintInput, setHintInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Voice input + confirmation state
  const [isListening, setIsListening] = useState(false);
  const [spokenCandidates, setSpokenCandidates] = useState<string[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const voiceSupported = isSpeechRecognitionSupported();

  // Inline editing state for existing saved words
  const [editingWordKey, setEditingWordKey] = useState<string | null>(null);
  const [editWord, setEditWord] = useState('');
  const [editEmoji, setEditEmoji] = useState('✨');
  const [editSentence, setEditSentence] = useState('');
  const [editHint, setEditHint] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [showEditEmojiPicker, setShowEditEmojiPicker] = useState(false);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

  // Auto-update emoji live as Winter types a new word (unless she manually picked one)
  useEffect(() => {
    if (emojiManuallyPicked) return;
    const cleaned = wordInput.trim().toLowerCase();
    if (cleaned.length >= 2) {
      setEmojiInput(findBestEmojiForWord(cleaned));
    } else {
      setEmojiInput('✨');
    }
  }, [wordInput, emojiManuallyPicked]);

  const addValidatedWord = (
    rawWord: string,
    sentence = '',
    hint = '',
    customEmoji?: string,
  ): boolean => {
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

    const emoji = customEmoji ?? findBestEmojiForWord(cleaned);
    soundEngine.playUnlock();
    onAddWord({
      word: cleaned,
      sentence: sentence.trim(),
      hint: hint.trim(),
      emoji,
    });

    setWordInput('');
    setEmojiInput('✨');
    setEmojiManuallyPicked(false);
    setShowAddEmojiPicker(false);
    setSentenceInput('');
    setHintInput('');
    setError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addValidatedWord(wordInput, sentenceInput, hintInput, emojiInput)) {
      trackEvent('custom_word_added', { method: 'typed' });
    }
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
      trackEvent('custom_word_added', { method: 'voice' });
      setSpokenCandidates([]);
      setSelectedCandidate(null);
    }
  };

  const handleUseInForm = () => {
    if (!selectedCandidate) return;
    setWordInput(selectedCandidate);
    setEmojiInput(findBestEmojiForWord(selectedCandidate));
    setEmojiManuallyPicked(false);
    setSpokenCandidates([]);
    setSelectedCandidate(null);
    setError(null);
  };

  const startEditing = (entry: WordEntry) => {
    soundEngine.playTap();
    setEditingWordKey(entry.word);
    setEditWord(entry.word);
    setEditEmoji(entry.emoji);
    setEditSentence(entry.sentence);
    setEditHint(entry.hint);
    setEditError(null);
    setShowEditEmojiPicker(false);
  };

  const cancelEditing = () => {
    setEditingWordKey(null);
    setEditError(null);
    setShowEditEmojiPicker(false);
  };

  const saveEdit = (oldWord: string) => {
    const cleaned = editWord.trim().toLowerCase();
    if (!cleaned || !/^[a-z]+$/.test(cleaned)) {
      setEditError('Please use letters A–Z only.');
      return;
    }
    if (cleaned.length < 2 || cleaned.length > 20) {
      setEditError('Words should be between 2 and 20 letters long.');
      return;
    }
    if (
      cleaned !== oldWord.toLowerCase() &&
      player.customWords.some((w) => w.word.toLowerCase() === cleaned)
    ) {
      setEditError(`"${cleaned}" is already in your list!`);
      return;
    }

    soundEngine.playTap();
    onUpdateWord(oldWord, {
      word: cleaned,
      emoji: editEmoji || findBestEmojiForWord(cleaned),
      sentence: editSentence.trim(),
      hint: editHint.trim(),
    });
    cancelEditing();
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
                      <strong className="voice-word-highlight">
                        {findBestEmojiForWord(selectedCandidate)} “{selectedCandidate}”
                      </strong>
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
                            {findBestEmojiForWord(cand)} {cand}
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
                        title="Fill into the form below to customize emoji, sentence, or hint"
                      >
                        ✏️ Edit First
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
              <div className="vocab-word-input-row">
                <button
                  type="button"
                  className="emoji-trigger-btn"
                  onClick={() => setShowAddEmojiPicker((prev) => !prev)}
                  title="Change emoji"
                >
                  {emojiInput}
                </button>
                <label className="vocab-field" style={{ flex: 1 }}>
                  <span>Word *</span>
                  <input
                    type="text"
                    value={wordInput}
                    onChange={(e) => {
                      setWordInput(e.target.value);
                      setError(null);
                    }}
                    placeholder="e.g. volcano"
                    maxLength={20}
                    autoComplete="off"
                  />
                </label>
              </div>

              {showAddEmojiPicker && (
                <EmojiPickerInline
                  selected={emojiInput}
                  initialQuery={wordInput}
                  onPick={(em) => {
                    setEmojiInput(em);
                    setEmojiManuallyPicked(true);
                  }}
                  onClose={() => setShowAddEmojiPicker(false)}
                />
              )}

              <label className="vocab-field">
                <span>Example Sentence (optional)</span>
                <input
                  type="text"
                  value={sentenceInput}
                  onChange={(e) => setSentenceInput(e.target.value)}
                  placeholder="e.g. The volcano glowed against the night sky."
                  maxLength={120}
                />
              </label>

              <label className="vocab-field">
                <span>Hint (optional)</span>
                <input
                  type="text"
                  value={hintInput}
                  onChange={(e) => setHintInput(e.target.value)}
                  placeholder="e.g. Three beats: vol-ca-no!"
                  maxLength={100}
                />
              </label>

              {error && <div className="vocab-error">{error}</div>}

              <button type="submit" className="btn btn-primary">
                + Add Word
              </button>
            </form>
          </div>

          {/* Right column: Saved words list with inline Edit & Emoji Picker */}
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
                  const isEditing = editingWordKey === entry.word;

                  if (isEditing) {
                    return (
                      <div key={entry.word} className="vocab-edit-card">
                        <div className="vocab-word-input-row">
                          <button
                            type="button"
                            className="emoji-trigger-btn"
                            onClick={() => setShowEditEmojiPicker((prev) => !prev)}
                            title="Change emoji"
                          >
                            {editEmoji}
                          </button>
                          <label className="vocab-field" style={{ flex: 1 }}>
                            <span>Word</span>
                            <input
                              type="text"
                              value={editWord}
                              onChange={(e) => {
                                setEditWord(e.target.value);
                                setEditError(null);
                              }}
                              maxLength={20}
                            />
                          </label>
                        </div>

                        {showEditEmojiPicker && (
                          <EmojiPickerInline
                            selected={editEmoji}
                            initialQuery={editWord}
                            onPick={(em) => setEditEmoji(em)}
                            onClose={() => setShowEditEmojiPicker(false)}
                          />
                        )}

                        <label className="vocab-field">
                          <span>Example Sentence</span>
                          <input
                            type="text"
                            value={editSentence}
                            onChange={(e) => setEditSentence(e.target.value)}
                            placeholder="Optional sentence..."
                            maxLength={120}
                          />
                        </label>

                        <label className="vocab-field">
                          <span>Hint</span>
                          <input
                            type="text"
                            value={editHint}
                            onChange={(e) => setEditHint(e.target.value)}
                            placeholder="Optional spelling hint..."
                            maxLength={100}
                          />
                        </label>

                        {editError && <div className="vocab-error">{editError}</div>}

                        <div className="vocab-edit-actions">
                          <button
                            type="button"
                            className="btn btn-vocab btn-sm"
                            onClick={() => saveEdit(entry.word)}
                          >
                            ✓ Save Changes
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditEmoji(findBestEmojiForWord(editWord))}
                            title="Auto-match emoji from word"
                          >
                            ✨ Auto Emoji
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={cancelEditing}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={entry.word} className="vocab-word-row">
                      <div className="vocab-word-main">
                        <button
                          type="button"
                          className="vocab-word-emoji-btn"
                          onClick={() => startEditing(entry)}
                          title="Click to edit word or change emoji"
                        >
                          <BeingIcon icon={entry.emoji} size={32} />
                        </button>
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
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEditing(entry)}
                          title={`Edit "${entry.word}"`}
                        >
                          ✏️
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
