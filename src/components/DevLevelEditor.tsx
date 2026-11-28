import React, { useEffect, useState } from 'react';
import { THEME_PACKS, getRawThemedWordsForGrade } from '../data/themes';
import { getFryDolchGradeWords } from '../data/words/fryDolch';
import { GradeLevel, WordEntry } from '../types/game';
import { findBestEmojiForWord } from '../utils/emojiLookup';
import { speakWord } from '../utils/speech';

interface DevLevelEditorProps {
  onBack: () => void;
}

const ALL_GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6];

const TARGET_OPTIONS = [
  ...THEME_PACKS.map((t) => ({ id: t.id, label: `${t.icon} ${t.name}` })),
  { id: 'fry-dolch', label: '📚 Fry & Dolch Sight Words' },
];

function loadAllGradesForTarget(targetId: string): Record<GradeLevel, WordEntry[]> {
  const result = {} as Record<GradeLevel, WordEntry[]>;
  if (targetId === 'fry-dolch') {
    for (const g of ALL_GRADES) {
      result[g] = getFryDolchGradeWords(g).map((w) => ({ ...w }));
    }
    return result;
  }

  const theme = THEME_PACKS.find((t) => t.id === targetId) ?? THEME_PACKS[0];
  for (const g of ALL_GRADES) {
    result[g] = getRawThemedWordsForGrade(theme, g).map((w) => ({ ...w }));
  }
  return result;
}

export const DevLevelEditor: React.FC<DevLevelEditorProps> = ({ onBack }) => {
  const [targetId, setTargetId] = useState<string>(THEME_PACKS[0].id);
  const [grade, setGrade] = useState<GradeLevel>(3);
  const [gradesMap, setGradesMap] = useState<Record<GradeLevel, WordEntry[]>>(() =>
    loadAllGradesForTarget(THEME_PACKS[0].id),
  );
  const [filter, setFilter] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setGradesMap(loadAllGradesForTarget(targetId));
    setDirty(false);
    setStatusMsg(null);
  }, [targetId]);

  const currentList = gradesMap[grade] ?? [];

  const updateCurrentList = (nextList: WordEntry[]) => {
    setGradesMap((prev) => ({
      ...prev,
      [grade]: nextList,
    }));
    setDirty(true);
    setStatusMsg(null);
  };

  const updateRow = (idx: number, patch: Partial<WordEntry>) => {
    const next = currentList.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    updateCurrentList(next);
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= currentList.length) return;
    const next = [...currentList];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    updateCurrentList(next);
  };

  const deleteRow = (idx: number) => {
    updateCurrentList(currentList.filter((_, i) => i !== idx));
  };

  const addRow = () => {
    updateCurrentList([
      ...currentList,
      { word: '', sentence: '', hint: '', emoji: '✨' },
    ]);
  };

  const handleSaveToDisk = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const cleanedGrades: Record<string, WordEntry[]> = {};
      for (const g of ALL_GRADES) {
        cleanedGrades[String(g)] = (gradesMap[g] ?? [])
          .map((e) => ({
            word: e.word.trim().toLowerCase(),
            sentence: e.sentence.trim(),
            hint: e.hint.trim(),
            emoji: e.emoji.trim() || findBestEmojiForWord(e.word),
          }))
          .filter((e) => e.word.length > 0);
      }

      const res = await fetch('/__dev-editor/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId, grades: cleanedGrades }),
      });
      const json = (await res.json()) as { ok: boolean; file?: string; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg(`❌ Save failed: ${json.error ?? res.statusText}`);
      } else {
        setDirty(false);
        setStatusMsg(`✅ Saved directly to ${json.file}! Ready to git diff & push.`);
      }
    } catch (err) {
      setStatusMsg(`❌ Error: ${err instanceof Error ? err.message : 'Could not reach dev server'}`);
    } finally {
      setSaving(false);
    }
  };

  const query = filter.trim().toLowerCase();
  const indexedRows = currentList
    .map((entry, idx) => ({ entry, idx }))
    .filter(
      ({ entry }) =>
        !query ||
        entry.word.toLowerCase().includes(query) ||
        entry.sentence.toLowerCase().includes(query) ||
        entry.hint.toLowerCase().includes(query),
    );

  return (
    <div className="dev-editor-page">
      <div className="dev-editor-inner">
        <div className="top-bar">
          <button className="btn btn-secondary" onClick={onBack}>
            ← Back to App
          </button>
          <div className="game-theme-title">🛠️ Local Level Editor (Dev Only)</div>
          <button
            className="btn btn-primary"
            disabled={saving}
            onClick={handleSaveToDisk}
          >
            {saving ? 'Saving...' : dirty ? '💾 Save to Source File *' : '💾 Save to Source File'}
          </button>
        </div>

        {statusMsg && <div className="dev-editor-status">{statusMsg}</div>}

        <div className="card dev-editor-toolbar">
          <div className="dev-target-tabs">
            {TARGET_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`tab-btn ${targetId === opt.id ? 'active' : ''}`}
                onClick={() => setTargetId(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="dev-sub-bar">
            <div className="dev-grade-tabs">
              {ALL_GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`tab-btn ${grade === g ? 'active' : ''}`}
                  onClick={() => setGrade(g)}
                >
                  Grade {g} ({(gradesMap[g] ?? []).length})
                </button>
              ))}
            </div>
            <input
              type="text"
              className="dev-filter-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter words..."
            />
          </div>
        </div>

        <div className="card dev-editor-table-card">
          <div className="dev-table-header">
            <span>
              {targetId === 'fry-dolch'
                ? `Editing ${currentList.length} Fry & Dolch sight words for Grade ${grade}`
                : `Editing ${currentList.length} themed words for Grade ${grade} (3 themed words per lesson + 1 Fry/Dolch sight word)`}
            </span>
            <button type="button" className="btn btn-vocab btn-sm" onClick={addRow}>
              + Add Word
            </button>
          </div>

          <div className="dev-rows">
            {indexedRows.map(({ entry, idx }) => {
              const lessonNum = Math.floor(idx / 3) + 1;
              return (
                <div key={idx} className="dev-word-row">
                  <div className="dev-row-meta">
                    <span className="dev-row-badge">
                      {targetId === 'fry-dolch' ? `#${idx + 1}` : `L${lessonNum}`}
                    </span>
                    <input
                      type="text"
                      className="dev-input-emoji"
                      value={entry.emoji}
                      onChange={(e) => updateRow(idx, { emoji: e.target.value })}
                      title="Emoji"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => updateRow(idx, { emoji: findBestEmojiForWord(entry.word) })}
                      title="Auto-match emoji"
                    >
                      ✨
                    </button>
                  </div>

                  <input
                    type="text"
                    className="dev-input-word"
                    value={entry.word}
                    onChange={(e) => updateRow(idx, { word: e.target.value })}
                    placeholder="word"
                  />

                  <input
                    type="text"
                    className="dev-input-sentence"
                    value={entry.sentence}
                    onChange={(e) => updateRow(idx, { sentence: e.target.value })}
                    placeholder="Example sentence"
                  />

                  <input
                    type="text"
                    className="dev-input-hint"
                    value={entry.hint}
                    onChange={(e) => updateRow(idx, { hint: e.target.value })}
                    placeholder="Spelling hint"
                  />

                  <div className="dev-row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakWord(entry.word)}
                      title="Hear word"
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => moveRow(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => moveRow(idx, 1)}
                      disabled={idx === currentList.length - 1}
                      title="Move down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm vocab-delete-btn"
                      onClick={() => deleteRow(idx)}
                      title="Delete word"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
