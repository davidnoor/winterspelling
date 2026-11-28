import React from 'react';
import { CompanionSprite } from './CompanionSprite';

interface BeingIconProps {
  icon: string;
  size?: number;
  className?: string;
}

// Map head-only animal emojis to their native full-body Unicode equivalents
const FULL_BODY_EMOJI_MAP: Record<string, string> = {
  '🐶': '🐕',
  '🐴': '🐎',
  '🐯': '🐅',
  '🐷': '🐖',
  '🐮': '🐄',
  '🐭': '🐁',
  '🐵': '🐒',
  '🐺': '🐕',
  '🦝': '🦡',
  '🐨': '🦥',
};

/**
 * Normalizes any head-only animal emoji to a full-body equivalent for text/search outputs.
 */
export function normalizeToFullBodyEmoji(emoji: string): string {
  return FULL_BODY_EMOJI_MAP[emoji] ?? emoji;
}

/**
 * Renders any game icon/emoji while enforcing Winter's rule:
 * "Any being with a head never shows as only the head — it always shows the whole body!"
 */
export const BeingIcon: React.FC<BeingIconProps> = ({
  icon,
  size = 34,
  className = '',
}) => {
  const wrapStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: size,
    height: size,
    verticalAlign: 'middle',
    flexShrink: 0,
  };

  // Reuse our lush 3D-shaded full-body CompanionSprites for unicorn, cat, bunny
  if (icon === '🦄') {
    return (
      <span style={wrapStyle} className={className}>
        <CompanionSprite companionId="comp-unicorn" size={size} />
      </span>
    );
  }
  if (icon === '🐱') {
    return (
      <span style={wrapStyle} className={className}>
        <CompanionSprite companionId="comp-cat" size={size} />
      </span>
    );
  }
  if (icon === '🐰') {
    return (
      <span style={wrapStyle} className={className}>
        <CompanionSprite companionId="comp-bunny" size={size} />
      </span>
    );
  }

  // Full-body 3D-shaded friendly Space Alien!
  if (icon === '👽') {
    return (
      <span style={wrapStyle} className={className}>
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Space Alien">
          <defs>
            <radialGradient id="alienSkin" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="55%" stopColor="#84cc16" />
              <stop offset="100%" stopColor="#4d7c0f" />
            </radialGradient>
            <linearGradient id="alienSuit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#5b21b6" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="92" rx="22" ry="5" fill="#0f172a" opacity="0.22" />
          {/* Legs & shiny space boots */}
          <rect x="38" y="70" width="9" height="17" rx="4.5" fill="url(#alienSuit)" />
          <rect x="53" y="70" width="9" height="17" rx="4.5" fill="url(#alienSuit)" />
          <ellipse cx="42" cy="88" rx="7.5" ry="4.5" fill="#38bdf8" />
          <ellipse cx="58" cy="88" rx="7.5" ry="4.5" fill="#38bdf8" />
          {/* Waving arms */}
          <path d="M35 55 Q20 46 18 33" fill="none" stroke="url(#alienSkin)" strokeWidth="7.5" strokeLinecap="round" />
          <circle cx="18" cy="31" r="4.5" fill="#a3e635" />
          <path d="M65 55 Q80 62 82 72" fill="none" stroke="url(#alienSkin)" strokeWidth="7.5" strokeLinecap="round" />
          <circle cx="82" cy="73" r="4.5" fill="#a3e635" />
          {/* Space tunic torso */}
          <rect x="34" y="48" width="32" height="28" rx="12" fill="url(#alienSuit)" />
          <text x="50" y="66" textAnchor="middle" fontSize="13" fill="#fde047">★</text>
          {/* Glowing antennae */}
          <path d="M40 19 Q34 8 31 7" fill="none" stroke="#65a30d" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="30" cy="7" r="4.2" fill="#fde047" />
          <path d="M60 19 Q66 8 69 7" fill="none" stroke="#65a30d" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="70" cy="7" r="4.2" fill="#fde047" />
          {/* Alien head */}
          <ellipse cx="50" cy="32" rx="20" ry="16" fill="url(#alienSkin)" />
          {/* Big glossy space eyes */}
          <ellipse cx="41" cy="31" rx="5.5" ry="6.8" transform="rotate(-12 41 31)" fill="#0f172a" />
          <ellipse cx="59" cy="31" rx="5.5" ry="6.8" transform="rotate(12 59 31)" fill="#0f172a" />
          <circle cx="42.5" cy="28.5" r="2" fill="#ffffff" />
          <circle cx="60.5" cy="28.5" r="2" fill="#ffffff" />
          <path d="M44 41 Q50 45 56 41" fill="none" stroke="#365314" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  // Full-body 3D-shaded Woodland Fox!
  if (icon === '🦊') {
    return (
      <span style={wrapStyle} className={className}>
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Woodland Fox">
          <defs>
            <radialGradient id="foxFur" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="60%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#9a3412" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="91" rx="28" ry="5.8" fill="#0f172a" opacity="0.2" />
          {/* Fluffy white-tipped tail */}
          <path d="M62 78 C88 76, 94 50, 78 44 C70 42, 66 52, 72 58" fill="none" stroke="url(#foxFur)" strokeWidth="14" strokeLinecap="round" />
          <circle cx="80" cy="46" r="7.5" fill="#fff7ed" />
          {/* Sitting body & cream chest */}
          <ellipse cx="48" cy="70" rx="20" ry="19" fill="url(#foxFur)" />
          <ellipse cx="48" cy="72" rx="11" ry="13" fill="#fff7ed" />
          {/* Dark brown paws */}
          <ellipse cx="38" cy="86" rx="7" ry="4.8" fill="#431407" />
          <ellipse cx="58" cy="86" rx="7" ry="4.8" fill="#431407" />
          {/* Tall fox ears */}
          <polygon points="27,36 24,11 42,26" fill="url(#foxFur)" />
          <polygon points="29,32 27,17 38,26" fill="#431407" />
          <polygon points="69,36 72,11 54,26" fill="url(#foxFur)" />
          <polygon points="67,32 69,17 58,26" fill="#431407" />
          {/* Fox head & white cheeks */}
          <ellipse cx="48" cy="39" rx="21" ry="16" fill="url(#foxFur)" />
          <path d="M27 42 Q38 52 48 48 Q58 52 69 42 Q64 54 48 55 Q32 54 27 42 Z" fill="#fff7ed" />
          {/* Glossy eyes & black button nose */}
          <circle cx="39" cy="38" r="3.8" fill="#1e293b" />
          <circle cx="57" cy="38" r="3.8" fill="#1e293b" />
          <circle cx="40.3" cy="36.8" r="1.3" fill="#ffffff" />
          <circle cx="58.3" cy="36.8" r="1.3" fill="#ffffff" />
          <ellipse cx="48" cy="46.5" rx="3.8" ry="2.8" fill="#1e293b" />
        </svg>
      </span>
    );
  }

  // Full-body Friendly Robot!
  if (icon === '🤖') {
    return (
      <span style={wrapStyle} className={className}>
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Friendly Robot">
          <defs>
            <linearGradient id="botMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="92" rx="24" ry="5" fill="#0f172a" opacity="0.2" />
          {/* Legs & feet */}
          <rect x="37" y="72" width="10" height="16" rx="4" fill="#64748b" />
          <rect x="53" y="72" width="10" height="16" rx="4" fill="#64748b" />
          <rect x="34" y="84" width="15" height="6" rx="3" fill="#0369a1" />
          <rect x="51" y="84" width="15" height="6" rx="3" fill="#0369a1" />
          {/* Arms */}
          <rect x="19" y="50" width="13" height="8" rx="4" fill="#64748b" />
          <rect x="68" y="50" width="13" height="8" rx="4" fill="#64748b" />
          {/* Body with glowing panel */}
          <rect x="31" y="46" width="38" height="29" rx="9" fill="url(#botMetal)" />
          <rect x="38" y="53" width="24" height="14" rx="4" fill="#0f172a" />
          <circle cx="44" cy="60" r="2.8" fill="#fde047" />
          <circle cx="50" cy="60" r="2.8" fill="#34d399" />
          <circle cx="56" cy="60" r="2.8" fill="#f472b6" />
          {/* Antenna */}
          <line x1="50" y1="18" x2="50" y2="8" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="7" r="4.5" fill="#fde047" />
          {/* Head & smiling visor */}
          <rect x="29" y="18" width="42" height="26" rx="10" fill="url(#botMetal)" />
          <rect x="35" y="24" width="30" height="14" rx="6" fill="#0f172a" />
          <circle cx="43" cy="31" r="3" fill="#38bdf8" />
          <circle cx="57" cy="31" r="3" fill="#38bdf8" />
        </svg>
      </span>
    );
  }

  // Full-body Sitting Green Frog!
  if (icon === '🐸') {
    return (
      <span style={wrapStyle} className={className}>
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Green Frog">
          <defs>
            <radialGradient id="frogGreen" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="60%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="89" rx="30" ry="6" fill="#0f172a" opacity="0.2" />
          {/* Folded frog back legs */}
          <ellipse cx="26" cy="74" rx="13" ry="11" fill="#16a34a" />
          <ellipse cx="74" cy="74" rx="13" ry="11" fill="#16a34a" />
          <ellipse cx="22" cy="84" rx="10" ry="4.5" fill="#15803d" />
          <ellipse cx="78" cy="84" rx="10" ry="4.5" fill="#15803d" />
          {/* Plump frog body & light tummy */}
          <ellipse cx="50" cy="68" rx="24" ry="20" fill="url(#frogGreen)" />
          <ellipse cx="50" cy="72" rx="15" ry="13" fill="#dcfce7" />
          {/* Front feet */}
          <ellipse cx="40" cy="85" rx="6.5" ry="4" fill="#22c55e" />
          <ellipse cx="60" cy="85" rx="6.5" ry="4" fill="#22c55e" />
          {/* Frog head & big perched eyes */}
          <ellipse cx="50" cy="44" rx="23" ry="15" fill="url(#frogGreen)" />
          <circle cx="36" cy="30" r="9" fill="url(#frogGreen)" />
          <circle cx="64" cy="30" r="9" fill="url(#frogGreen)" />
          <circle cx="36" cy="30" r="5.5" fill="#ffffff" />
          <circle cx="64" cy="30" r="5.5" fill="#ffffff" />
          <circle cx="36" cy="30" r="3" fill="#0f172a" />
          <circle cx="64" cy="30" r="3" fill="#0f172a" />
          <circle cx="37.2" cy="28.6" r="1.2" fill="#ffffff" />
          <circle cx="65.2" cy="28.6" r="1.2" fill="#ffffff" />
          <path d="M36 47 Q50 56 64 47" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  // Full-body Sitting Bear / Panda / Lion!
  if (icon === '🐻' || icon === '🐼' || icon === '🦁') {
    const isPanda = icon === '🐼';
    const isLion = icon === '🦁';
    const bodyCol = isPanda ? '#f8fafc' : isLion ? '#f59e0b' : '#b45309';
    const bellyCol = isPanda ? '#e2e8f0' : isLion ? '#fef3c7' : '#fde68a';
    const pawCol = isPanda ? '#1e293b' : isLion ? '#d97706' : '#78350f';
    return (
      <span style={wrapStyle} className={className}>
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label={isPanda ? 'Panda' : isLion ? 'Lion' : 'Bear'}>
          <ellipse cx="50" cy="91" rx="28" ry="5.8" fill="#0f172a" opacity="0.2" />
          {isLion && (
            <>
              <path d="M66 78 Q88 74 84 54" fill="none" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
              <circle cx="84" cy="52" r="5.5" fill="#92400e" />
            </>
          )}
          <ellipse cx="50" cy="70" rx="22" ry="20" fill={bodyCol} stroke={isPanda ? '#cbd5e1' : 'none'} strokeWidth="1.5" />
          <ellipse cx="50" cy="72" rx="13" ry="13" fill={bellyCol} />
          <ellipse cx="36" cy="85" rx="8.5" ry="6" fill={pawCol} />
          <ellipse cx="64" cy="85" rx="8.5" ry="6" fill={pawCol} />
          <ellipse cx="34" cy="64" rx="7" ry="10" transform="rotate(20 34 64)" fill={pawCol} />
          <ellipse cx="66" cy="64" rx="7" ry="10" transform="rotate(-20 66 64)" fill={pawCol} />
          {isLion && <circle cx="50" cy="39" r="24" fill="#92400e" />}
          <circle cx="34" cy="24" r="7.5" fill={pawCol} />
          <circle cx="66" cy="24" r="7.5" fill={pawCol} />
          <circle cx="50" cy="39" r="18.5" fill={bodyCol} stroke={isPanda ? '#cbd5e1' : 'none'} strokeWidth="1.5" />
          {isPanda && (
            <>
              <ellipse cx="42" cy="39" rx="5.5" ry="4.5" transform="rotate(-15 42 39)" fill="#1e293b" />
              <ellipse cx="58" cy="39" rx="5.5" ry="4.5" transform="rotate(15 58 39)" fill="#1e293b" />
            </>
          )}
          <circle cx="42" cy="38.5" r="2.6" fill={isPanda ? '#ffffff' : '#1e293b'} />
          <circle cx="58" cy="38.5" r="2.6" fill={isPanda ? '#ffffff' : '#1e293b'} />
          <circle cx="42.5" cy="38" r="1.2" fill={isPanda ? '#0f172a' : '#ffffff'} />
          <circle cx="58.5" cy="38" r="1.2" fill={isPanda ? '#0f172a' : '#ffffff'} />
          <ellipse cx="50" cy="45" rx="6.5" ry="4.5" fill={bellyCol} />
          <ellipse cx="50" cy="43.5" rx="3" ry="2.2" fill="#1e293b" />
        </svg>
      </span>
    );
  }

  const normalized = normalizeToFullBodyEmoji(icon);
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.85),
        lineHeight: 1,
        verticalAlign: 'middle',
      }}
    >
      {normalized}
    </span>
  );
};
