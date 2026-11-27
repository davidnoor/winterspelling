import React from 'react';

interface CelebrationBurstProps {
  active: boolean;
  big?: boolean;
}

const PARTICLES = [
  { emoji: '✨', x: '-42%', delay: '0s', size: '1.5rem' },
  { emoji: '⭐', x: '-28%', delay: '0.06s', size: '1.7rem' },
  { emoji: '🎉', x: '-14%', delay: '0.12s', size: '1.6rem' },
  { emoji: '🌟', x: '0%', delay: '0.03s', size: '1.9rem' },
  { emoji: '💫', x: '15%', delay: '0.09s', size: '1.6rem' },
  { emoji: '⭐', x: '30%', delay: '0.05s', size: '1.7rem' },
  { emoji: '✨', x: '44%', delay: '0.14s', size: '1.5rem' },
  { emoji: '🌈', x: '-35%', delay: '0.18s', size: '1.4rem' },
  { emoji: '🎊', x: '24%', delay: '0.2s', size: '1.5rem' },
];

/**
 * Playful floating sparkle & star celebration burst when Winter spells a word right
 * or completes a lesson.
 */
export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ active, big = false }) => {
  if (!active) return null;
  const list = big ? PARTICLES : PARTICLES.slice(0, 7);

  return (
    <div className={`celebration-burst ${big ? 'big' : ''}`} aria-hidden="true">
      {list.map((p, idx) => (
        <span
          key={idx}
          className="burst-particle"
          style={{
            left: `calc(50% + ${p.x})`,
            animationDelay: p.delay,
            fontSize: p.size,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
};
