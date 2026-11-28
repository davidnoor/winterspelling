import React, { useMemo, useState } from 'react';
import { LESSONS_PER_LEVEL, getLessonWords, getWordKey } from '../data/themes';
import { PlayerState, ThemePack } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { BeingIcon } from './BeingIcon';
import { CharacterAvatar } from './CharacterAvatar';
import { LevelMapArt } from './LevelMapArt';
import { SceneBackdrop } from './SceneBackdrop';

interface LevelMapProps {
  theme: ThemePack;
  player: PlayerState;
  initialLessonIndex?: number;
  onStartLesson: (lessonIndex: number) => void;
  onBack: () => void;
}

interface Point {
  x: number;
  y: number;
}

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 410;

// 10 curvy path coordinates winding left-to-right (with generous top room for standing character)
const NODE_POINTS: Point[] = [
  { x: 70, y: 265 },
  { x: 165, y: 175 },
  { x: 260, y: 280 },
  { x: 355, y: 170 },
  { x: 450, y: 285 },
  { x: 545, y: 175 },
  { x: 640, y: 280 },
  { x: 735, y: 170 },
  { x: 830, y: 270 },
  { x: 925, y: 190 },
];

const DECOR_SPOTS: Point[] = [
  { x: 90, y: 120 },
  { x: 215, y: 348 },
  { x: 315, y: 95 },
  { x: 445, y: 140 },
  { x: 555, y: 350 },
  { x: 680, y: 100 },
  { x: 790, y: 350 },
  { x: 920, y: 320 },
];

function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const LevelMap: React.FC<LevelMapProps> = ({
  theme,
  player,
  initialLessonIndex,
  onStartLesson,
  onBack,
}) => {
  // Compute stars (0-3) and unlock state for each of the 10 lessons at the player's current grade
  const lessonStatuses = useMemo(() => {
    const grade = player.gradeLevel;
    const statuses: { stars: number; unlocked: boolean; completed: boolean }[] = [];
    for (let i = 0; i < LESSONS_PER_LEVEL; i++) {
      const words = getLessonWords(theme, i, grade);
      const stages = words.map(
        (w) => player.wordProgress[getWordKey(theme.id, w.word, grade)]?.stage ?? 0,
      );
      const minStage = stages.length > 0 ? Math.min(...stages) : 0;
      const stars = minStage >= 4 ? 3 : minStage >= 2 ? 2 : minStage >= 1 ? 1 : 0;
      const completed = minStage >= 4;
      const prevUnlockedNext = i === 0 ? true : statuses[i - 1].stars >= 1;
      statuses.push({
        stars,
        completed,
        unlocked: i === 0 || prevUnlockedNext || minStage > 0,
      });
    }
    return statuses;
  }, [theme, player.wordProgress, player.gradeLevel]);

  // Default character position: explicit initialLessonIndex, or furthest unlocked lesson
  const defaultLesson = useMemo(() => {
    if (
      typeof initialLessonIndex === 'number' &&
      initialLessonIndex >= 0 &&
      initialLessonIndex < LESSONS_PER_LEVEL &&
      lessonStatuses[initialLessonIndex]?.unlocked
    ) {
      return initialLessonIndex;
    }
    const firstIncomplete = lessonStatuses.findIndex((s) => s.unlocked && !s.completed);
    if (firstIncomplete >= 0) return firstIncomplete;
    // All 10 completed — stand on the last circle
    return LESSONS_PER_LEVEL - 1;
  }, [initialLessonIndex, lessonStatuses]);

  const [currentCircle, setCurrentCircle] = useState<number>(defaultLesson);
  const [isHopping, setIsHopping] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  const pathD = useMemo(() => buildSmoothPath(NODE_POINTS), []);
  const activePoint = NODE_POINTS[currentCircle] ?? NODE_POINTS[0];
  const activeLessonWords = getLessonWords(theme, currentCircle, player.gradeLevel);
  const activeStatus = lessonStatuses[currentCircle];
  const completedCount = lessonStatuses.filter((s) => s.completed).length;

  const handleCircleClick = (index: number) => {
    const status = lessonStatuses[index];
    if (!status.unlocked) {
      soundEngine.playLocked();
      setLockedToast(`Finish Lesson ${index} first to unlock Lesson ${index + 1}! ✨`);
      window.setTimeout(() => setLockedToast(null), 2200);
      return;
    }
    setLockedToast(null);
    if (index === currentCircle) {
      // Character is already standing on this circle -> start the lesson!
      onStartLesson(index);
    } else {
      // Move character along the path with a joyful hop!
      soundEngine.playHop();
      setIsHopping(true);
      setCurrentCircle(index);
      window.setTimeout(() => setIsHopping(false), 500);
    }
  };

  return (
    <div className="level-map-page page-with-scene">
      <SceneBackdrop scene={theme.id} />
      <div className="level-map-inner scene-foreground">
        <div className="top-bar">
          <button className="btn btn-secondary" onClick={onBack}>
            ← All Worlds
          </button>
          <div className="game-theme-title">
            <BeingIcon icon={theme.icon} size={28} /> {theme.name} · Grade {player.gradeLevel}
          </div>
          <div className="top-bar-right">
            <span className="stat-pill">🗺️ {completedCount}/10 Lessons</span>
            <span className="star-pill">⭐ {player.stars}</span>
          </div>
        </div>

        <div className="card map-card">
          <div className="map-header">
            <p className="map-instruction">
              Click the circle where <strong>{player.character.name || 'Winter'}</strong> is standing to start that lesson, or tap any unlocked circle to walk there!
            </p>
            {lockedToast && <div className="map-toast">{lockedToast}</div>}
          </div>

          <div className="map-scroll-container">
            <div
              className="map-canvas"
              style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}
            >
              {/* Illustrated themed landscape artwork right behind the curvy trail */}
              <LevelMapArt themeId={theme.id} />

              {/* Curvy left-to-right SVG path */}
              <svg
                className="map-svg"
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                aria-hidden="true"
              >
                {/* Outer road glow */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="26"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Inner themed curvy trail */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={theme.palette.pathColor}
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Dashed center stepping line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeDasharray="10 12"
                  strokeLinecap="round"
                />
              </svg>

              {/* Scenic theme decorations (always full-body beings!) */}
              {DECOR_SPOTS.map((spot, idx) => (
                <div
                  key={idx}
                  className="map-decor"
                  style={{ left: spot.x, top: spot.y }}
                  aria-hidden="true"
                >
                  <BeingIcon
                    icon={theme.decorations[idx % theme.decorations.length]}
                    size={42}
                  />
                </div>
              ))}

              {/* 10 Numbered Circles */}
              {NODE_POINTS.map((pt, idx) => {
                const st = lessonStatuses[idx];
                const isCurrent = idx === currentCircle;

                return (
                  <button
                    key={idx}
                    type="button"
                    className={`map-circle ${isCurrent ? 'active' : ''} ${st.completed ? 'completed' : ''} ${!st.unlocked ? 'locked' : ''}`}
                    style={{
                      left: pt.x,
                      top: pt.y,
                      borderColor: isCurrent
                        ? theme.palette.accentDark
                        : st.unlocked
                          ? theme.palette.accent
                          : '#cbd5e1',
                      backgroundColor: st.completed
                        ? theme.palette.accent
                        : st.unlocked
                          ? '#ffffff'
                          : '#f1f5f9',
                      color: st.completed ? '#ffffff' : st.unlocked ? theme.palette.accentDark : '#94a3b8',
                    }}
                    onClick={() => handleCircleClick(idx)}
                    aria-label={`Lesson ${idx + 1}${isCurrent ? ' (Click to play)' : st.unlocked ? '' : ' (Locked)'}`}
                  >
                    <span className="map-circle-num">{st.unlocked ? idx + 1 : '🔒'}</span>
                    {st.unlocked && (
                      <span className="map-circle-stars" aria-hidden="true">
                        {[1, 2, 3].map((n) => (
                          <span key={n} className={st.stars >= n ? 'star-on' : 'star-off'}>
                            ★
                          </span>
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Winter's Full-Body Character standing directly on the active circle */}
              <button
                type="button"
                className="map-character-token"
                style={{
                  left: activePoint.x,
                  top: activePoint.y + 8,
                }}
                onClick={() => onStartLesson(currentCircle)}
                title={`Click to play Lesson ${currentCircle + 1}!`}
              >
                <span
                  className="map-play-bubble"
                  style={{ backgroundColor: theme.palette.accent }}
                >
                  Play Lesson {currentCircle + 1}!
                </span>
                <CharacterAvatar
                  character={player.character}
                  size={108}
                  mood="happy"
                  hopping={isHopping}
                />
              </button>
            </div>
          </div>

          {/* Selected Lesson Preview Bar */}
          <div className="lesson-preview-bar">
            <div className="lesson-preview-info">
              <h3>
                Lesson {currentCircle + 1} of {LESSONS_PER_LEVEL}
                {activeStatus.stars >= 3 && <span className="mastered-tag"> ★ Mastered!</span>}
              </h3>
              <p>
                4 words to practice:{' '}
                <span className="preview-emojis">
                  {activeLessonWords.map((w, i) => (
                    <BeingIcon key={i} icon={w.emoji} size={26} />
                  ))}
                </span>
              </p>
            </div>
            <button
              className="btn btn-primary btn-lg"
              style={{ backgroundColor: theme.palette.accent }}
              onClick={() => onStartLesson(currentCircle)}
            >
              Start Lesson {currentCircle + 1} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
