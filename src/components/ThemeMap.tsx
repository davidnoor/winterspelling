import type { User } from '@supabase/supabase-js';
import React, { useState } from 'react';
import { GRADE_LABELS, LESSONS_PER_LEVEL, getLessonWords, getThemeWordsForGrade, getWordKey } from '../data/themes';
import { PlayerState, ThemePack } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import type { SyncStatus } from './AuthModal';
import { BeingIcon } from './BeingIcon';
import { CharacterAvatar } from './CharacterAvatar';
import { SceneBackdrop } from './SceneBackdrop';

interface ThemeMapProps {
  themes: ThemePack[];
  player: PlayerState;
  user: User | null;
  syncStatus: SyncStatus;
  onSelectTheme: (theme: ThemePack) => void;
  onUnlockTheme: (theme: ThemePack) => boolean;
  onOpenStudio: () => void;
  onOpenVocab: () => void;
  onOpenPlacement: () => void;
  onOpenDevEditor?: () => void;
  onOpenAuth: () => void;
  onToggleThemeVisibility: (themeId: string) => void;
}

export const ThemeMap: React.FC<ThemeMapProps> = ({
  themes,
  player,
  user,
  syncStatus,
  onSelectTheme,
  onUnlockTheme,
  onOpenStudio,
  onOpenVocab,
  onOpenPlacement,
  onOpenDevEditor,
  onOpenAuth,
  onToggleThemeVisibility,
}) => {
  const [manageMode, setManageMode] = useState(false);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);

  const visibleThemes = manageMode
    ? themes
    : themes.filter((t) => !player.hiddenThemeIds.includes(t.id));

  const getThemeStats = (theme: ThemePack) => {
    const grade = player.gradeLevel;
    const gradeWords = getThemeWordsForGrade(theme, grade);
    let completedLessons = 0;
    for (let i = 0; i < LESSONS_PER_LEVEL; i++) {
      const words = getLessonWords(theme, i, grade);
      const done =
        words.length > 0 &&
        words.every((w) => (player.wordProgress[getWordKey(theme.id, w.word, grade)]?.stage ?? 0) >= 4);
      if (done) completedLessons += 1;
    }

    let totalSteps = 0;
    const maxSteps = gradeWords.length * 4;
    for (const w of gradeWords) {
      totalSteps += player.wordProgress[getWordKey(theme.id, w.word, grade)]?.stage ?? 0;
    }

    return {
      completedLessons,
      percent: maxSteps > 0 ? Math.round((totalSteps / maxSteps) * 100) : 0,
    };
  };

  return (
    <div className="page-with-scene">
      <SceneBackdrop scene="home" />
      <div className="home-container scene-foreground">
        <header className="hero-banner card">
        <div className="hero-left">
          <CharacterAvatar character={player.character} size={112} mood="happy" />
          <div>
            <h1 className="app-title">
              {player.character.name ? `${player.character.name}'s Spelling` : "Winter's Spelling"}
            </h1>
            <p className="app-subtitle">
              Pick a themed level map! Each level has 10 lessons (40 words) and earns Stars for outfits & pals.
            </p>
            <div className="hero-stats">
              <span className="star-pill">⭐ {player.stars} Stars</span>
              <span className="grade-pill">🎓 {GRADE_LABELS[player.gradeLevel].short}</span>
              <span className="stat-pill">📖 {player.totalWordsSpelled} Words Spelled</span>
              {player.bestStreak > 1 && (
                <span className="stat-pill">🔥 Best Streak: {player.bestStreak}</span>
              )}
            </div>
          </div>
        </div>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={onOpenStudio}>
            ✨ Character & Shop
          </button>
          <button className="btn btn-vocab" onClick={onOpenVocab}>
            📝 My Word List{player.customWords.length > 0 ? ` (${player.customWords.length})` : ''}
          </button>
          <button className="btn btn-placement" onClick={onOpenPlacement}>
            🎓 Grade {player.gradeLevel} · Placement Test
          </button>
          <div className="hero-sub-actions">
            <button className="btn btn-secondary btn-sm" onClick={onOpenAuth}>
              {user
                ? syncStatus === 'syncing'
                  ? '☁️ Syncing...'
                  : '☁️ Account'
                : '🔑 Sign In'}
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setManageMode((prev) => !prev)}
            >
              {manageMode ? 'Done' : '⚙️ Worlds'}
            </button>
          </div>
        </div>
      </header>

      {manageMode && (
        <div className="manage-banner">
          Hide any worlds you want to skip for now, or turn them back on anytime!
        </div>
      )}

      {unlockNotice && <div className="unlock-world-banner">{unlockNotice}</div>}

      <section className="theme-grid">
        {visibleThemes.map((theme) => {
          const stats = getThemeStats(theme);
          const isHidden = player.hiddenThemeIds.includes(theme.id);
          const unlockCost = theme.unlockCost ?? 0;
          const isUnlocked =
            unlockCost === 0 || player.unlockedItems.includes(`world:${theme.id}`);

          const handleUnlockClick = () => {
            if (player.stars < unlockCost) {
              soundEngine.playLocked();
              setUnlockNotice(
                `Earn ${unlockCost - player.stars} more ⭐ to unlock ${theme.name}!`,
              );
              window.setTimeout(() => setUnlockNotice(null), 3000);
              return;
            }
            const ok = onUnlockTheme(theme);
            if (ok) {
              soundEngine.playUnlock();
              setUnlockNotice(`🎉 Unlocked ${theme.name}! Click Open Level Map to explore!`);
              window.setTimeout(() => setUnlockNotice(null), 3500);
            }
          };

          const handleCardClick = () => {
            if (isHidden) return;
            if (isUnlocked) {
              onSelectTheme(theme);
            } else {
              handleUnlockClick();
            }
          };

          return (
            <div
              key={theme.id}
              className={`theme-card ${isHidden ? 'theme-hidden' : 'theme-clickable'} ${!isUnlocked ? 'theme-locked' : ''}`}
              style={{
                borderColor: isUnlocked ? theme.palette.accent : '#fbbf24',
              }}
              onClick={handleCardClick}
              role={!isHidden ? 'button' : undefined}
              tabIndex={!isHidden ? 0 : undefined}
              onKeyDown={(e) => {
                if (!isHidden && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handleCardClick();
                }
              }}
            >
              <div className="theme-postcard">
                <SceneBackdrop scene={theme.id} compact />
                <div className="theme-postcard-overlay">
                  <span className="theme-icon">
                    <BeingIcon icon={theme.icon} size={46} />
                  </span>
                  {isUnlocked ? (
                    <span
                      className="theme-badge"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        color: theme.palette.accentDark,
                      }}
                    >
                      {stats.completedLessons}/{LESSONS_PER_LEVEL} Lessons
                    </span>
                  ) : (
                    <span className="theme-badge theme-locked-badge">
                      🔒 ⭐ {unlockCost}
                    </span>
                  )}
                </div>
              </div>

              <div className="theme-card-body">
                <h3 className="theme-name">{theme.name}</h3>
                <p className="theme-subtitle">{theme.subtitle}</p>

                {isUnlocked && (
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${stats.percent}%`,
                        backgroundColor: theme.palette.accent,
                      }}
                    />
                  </div>
                )}

                <div className="theme-card-actions">
                  {!isHidden && isUnlocked && (
                    <button
                      type="button"
                      className="btn btn-theme"
                      style={{ backgroundColor: theme.palette.accent }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTheme(theme);
                      }}
                    >
                      Open Level Map →
                    </button>
                  )}
                  {!isHidden && !isUnlocked && (
                    <button
                      type="button"
                      className="btn btn-unlock-world"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnlockClick();
                      }}
                    >
                      🔓 Unlock World (⭐ {unlockCost})
                    </button>
                  )}
                  {manageMode && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleThemeVisibility(theme.id);
                      }}
                    >
                      {isHidden ? 'Show World' : 'Hide World'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {visibleThemes.length === 0 && (
        <div className="card empty-state">
          <p>All worlds are currently hidden! Click "Manage Worlds" to bring them back.</p>
        </div>
      )}

      <footer className="build-footer" aria-label="App build version">
        <span>build {__APP_COMMIT__}</span>
        {import.meta.env.DEV && onOpenDevEditor && (
          <button
            type="button"
            className="dev-editor-launch-btn"
            onClick={onOpenDevEditor}
          >
            🛠️ Level Editor (Dev)
          </button>
        )}
      </footer>
      </div>
    </div>
  );
};
