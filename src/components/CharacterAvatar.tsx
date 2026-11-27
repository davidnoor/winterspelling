import React from 'react';
import {
  EYE_COLORS,
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
} from '../data/character';
import { CharacterConfig } from '../types/game';
import { CompanionSprite } from './CompanionSprite';

interface CharacterAvatarProps {
  character: CharacterConfig;
  size?: number;
  mood?: 'happy' | 'cheer' | 'thinking';
  hopping?: boolean;
}

function findColor(list: { id: string; color?: string }[], id: string, fallback: string): string {
  return list.find((item) => item.id === id)?.color ?? fallback;
}

/**
 * Full-body standing character figure with smooth hair (no ear spikes),
 * customizable eye color, full outfits, and full-body SVG companion standing beside her.
 */
export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 130,
  mood = 'happy',
  hopping = false,
}) => {
  const skin = findColor(SKIN_TONES, character.skinTone, '#FCD5B5');
  const eyeColor = findColor(EYE_COLORS, character.eyeColor, '#5C3A21');
  const hair = findColor(HAIR_COLORS, character.hairColor, '#5C3A21');
  const outfit = findColor(OUTFIT_COLORS, character.outfitColor, '#8B5CF6');

  const width = Math.round(size * 0.72);
  const height = size;

  const isSpaceSuit = character.outfit === 'outfit-spacesuit';
  const isDress = character.outfit === 'outfit-star-dress' || character.outfit === 'outfit-apron';
  const isCape = character.outfit === 'outfit-cape';
  const companionSize = Math.max(38, Math.round(size * 0.42));

  return (
    <div
      className={`figure-wrapper figure-idle ${mood === 'cheer' ? 'avatar-cheer' : ''} ${hopping ? 'figure-hopping' : ''}`}
      style={{
        width,
        height,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 140 200"
        width={width}
        height={height}
        aria-label={`${character.name}'s character`}
        style={{ overflow: 'visible' }}
      >
        {/* Ground shadow beneath shoes */}
        <ellipse cx="70" cy="190" rx="30" ry="7" fill="#0F172A" opacity="0.18" />

        {/* Back hair layer — smooth rounded dome so there are never spikes behind ears */}
        {character.hairStyle === 'hair-long' && (
          <path
            d="M36 62 C36 30, 52 24, 70 24 C88 24, 104 30, 104 62 C106 88, 106 114, 98 130 C92 134, 48 134, 42 130 C34 114, 34 88, 36 62 Z"
            fill={hair}
          />
        )}
        {character.hairStyle === 'hair-bob' && (
          <path
            d="M36 62 C36 30, 52 24, 70 24 C88 24, 104 30, 104 62 C104 82, 98 96, 88 100 L52 100 C42 96, 36 82, 36 62 Z"
            fill={hair}
          />
        )}
        {character.hairStyle === 'hair-pigtails' && (
          <>
            <circle cx="70" cy="58" r="33" fill={hair} />
            <ellipse cx="29" cy="74" rx="12" ry="18" transform="rotate(12 29 74)" fill={hair} />
            <ellipse cx="111" cy="74" rx="12" ry="18" transform="rotate(-12 111 74)" fill={hair} />
            <circle cx="38" cy="60" r="4.5" fill={outfit} />
            <circle cx="102" cy="60" r="4.5" fill={outfit} />
          </>
        )}
        {character.hairStyle === 'hair-buns' && (
          <>
            <circle cx="70" cy="58" r="32.5" fill={hair} />
            <circle cx="42" cy="33" r="13.5" fill={hair} />
            <circle cx="98" cy="33" r="13.5" fill={hair} />
          </>
        )}
        {character.hairStyle === 'hair-curly' && (
          <>
            <circle cx="70" cy="56" r="34" fill={hair} />
            <circle cx="38" cy="48" r="14" fill={hair} />
            <circle cx="102" cy="48" r="14" fill={hair} />
            <circle cx="35" cy="68" r="13" fill={hair} />
            <circle cx="105" cy="68" r="13" fill={hair} />
            <circle cx="52" cy="30" r="14" fill={hair} />
            <circle cx="88" cy="30" r="14" fill={hair} />
            <circle cx="70" cy="26" r="14.5" fill={hair} />
          </>
        )}

        {/* Magic Cape flowing behind body */}
        {isCape && (
          <path
            d="M46 100 L26 168 Q70 178 114 168 L94 100 Z"
            fill={outfit}
            opacity="0.82"
          />
        )}

        {/* Legs */}
        {isSpaceSuit ? (
          <>
            <rect x="53" y="144" width="13" height="34" rx="6" fill="#F8FAFC" stroke={outfit} strokeWidth="2.5" />
            <rect x="74" y="144" width="13" height="34" rx="6" fill="#F8FAFC" stroke={outfit} strokeWidth="2.5" />
          </>
        ) : isDress ? (
          <>
            <rect x="55" y="148" width="10" height="30" rx="5" fill={skin} />
            <rect x="75" y="148" width="10" height="30" rx="5" fill={skin} />
          </>
        ) : (
          <>
            <rect x="53" y="144" width="13" height="34" rx="6" fill="#334155" />
            <rect x="74" y="144" width="13" height="34" rx="6" fill="#334155" />
          </>
        )}

        {/* Shoes / Boots */}
        <ellipse cx="58" cy="182" rx="10" ry="6.5" fill={isSpaceSuit ? outfit : '#1E293B'} />
        <ellipse cx="82" cy="182" rx="10" ry="6.5" fill={isSpaceSuit ? outfit : '#1E293B'} />
        <ellipse cx="56" cy="180" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.45" />
        <ellipse cx="80" cy="180" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.45" />

        {/* Arms */}
        {mood === 'cheer' ? (
          <>
            <path
              d="M48 106 Q30 92 26 72"
              fill="none"
              stroke={isSpaceSuit ? '#F8FAFC' : outfit}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle cx="25" cy="70" r="6" fill={isSpaceSuit ? outfit : skin} />
            <path
              d="M92 106 Q110 92 114 72"
              fill="none"
              stroke={isSpaceSuit ? '#F8FAFC' : outfit}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle cx="115" cy="70" r="6" fill={isSpaceSuit ? outfit : skin} />
          </>
        ) : (
          <>
            <path
              d="M48 106 Q34 122 36 138"
              fill="none"
              stroke={isSpaceSuit ? '#F8FAFC' : outfit}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle cx="36" cy="140" r="5.5" fill={isSpaceSuit ? outfit : skin} />
            <path
              d="M92 106 Q106 122 104 138"
              fill="none"
              stroke={isSpaceSuit ? '#F8FAFC' : outfit}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle cx="104" cy="140" r="5.5" fill={isSpaceSuit ? outfit : skin} />
          </>
        )}

        {/* Torso / Dress / Outfit */}
        {isDress ? (
          <path
            d="M48 100 Q70 94 92 100 L102 156 Q70 164 38 156 Z"
            fill={outfit}
          />
        ) : (
          <rect
            x="47"
            y="98"
            width="46"
            height="52"
            rx="16"
            fill={isSpaceSuit ? '#F8FAFC' : outfit}
            stroke={isSpaceSuit ? outfit : 'none'}
            strokeWidth={isSpaceSuit ? '3' : '0'}
          />
        )}

        {/* Outfit accents */}
        {character.outfit === 'outfit-star-dress' && (
          <text x="70" y="136" textAnchor="middle" fontSize="20" fill="#FDE047">
            ★
          </text>
        )}
        {character.outfit === 'outfit-sweater' && (
          <>
            <path d="M56 104 Q70 112 84 104" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
            <line x1="50" y1="138" x2="90" y2="138" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          </>
        )}
        {character.outfit === 'outfit-cape' && (
          <>
            <circle cx="70" cy="105" r="5" fill="#FBBF24" />
            <text x="70" y="133" textAnchor="middle" fontSize="15" fill="#FDE047">✦</text>
          </>
        )}
        {isSpaceSuit && (
          <>
            <rect x="57" y="112" width="26" height="14" rx="4" fill={outfit} />
            <circle cx="64" cy="119" r="2.3" fill="#FDE047" />
            <circle cx="70" cy="119" r="2.3" fill="#38BDF8" />
            <circle cx="76" cy="119" r="2.3" fill="#FB7185" />
          </>
        )}
        {character.outfit === 'outfit-apron' && (
          <>
            <path d="M55 104 L85 104 L91 154 L49 154 Z" fill="#FFFFFF" opacity="0.94" />
            <rect x="61" y="132" width="18" height="12" rx="4" fill={outfit} opacity="0.25" />
          </>
        )}

        {/* Neck */}
        <rect x="63" y="88" width="14" height="13" rx="5" fill={skin} />

        {/* Ears (drawn cleanly in front of back hair, tucked behind face edge) */}
        <circle cx="41" cy="64" r="5.5" fill={skin} />
        <circle cx="99" cy="64" r="5.5" fill={skin} />

        {/* Head */}
        <circle cx="70" cy="62" r="30" fill={skin} />

        {/* Smooth bangs — soft rounded curve tucked neatly above the temples */}
        <path
          d="M41 55 C44 35, 57 29, 70 29 C83 29, 96 35, 99 55 C91 48, 82 44, 70 46 C58 44, 49 48, 41 55 Z"
          fill={hair}
        />

        {/* Rosy cheeks */}
        <ellipse cx="52" cy="70" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.42" />
        <ellipse cx="88" cy="70" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.42" />

        {/* Eyes with customizable eye color */}
        {mood === 'cheer' ? (
          <>
            <path d="M53 62 Q58 55 63 62" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <path d="M77 62 Q82 55 87 62" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <g className="character-eyes-blink">
            {/* Eye whites */}
            <circle cx="58" cy="62" r="5.4" fill="#FFFFFF" />
            <circle cx="82" cy="62" r="5.4" fill="#FFFFFF" />
            {/* Colored irises */}
            <circle cx="58" cy="62.2" r="4.1" fill={eyeColor} />
            <circle cx="82" cy="62.2" r="4.1" fill={eyeColor} />
            {/* Pupils */}
            <circle cx="58" cy="62.2" r="2.1" fill="#0F172A" />
            <circle cx="82" cy="62.2" r="2.1" fill="#0F172A" />
            {/* Sparkle highlights */}
            <circle cx="59.6" cy="60.4" r="1.4" fill="#FFFFFF" />
            <circle cx="83.6" cy="60.4" r="1.4" fill="#FFFFFF" />
          </g>
        )}

        {/* Mouth */}
        {mood === 'cheer' && (
          <path d="M59 73 Q70 85 81 73 Z" fill="#FB7185" stroke="#1E293B" strokeWidth="2.1" />
        )}
        {mood === 'happy' && (
          <path d="M61 74 Q70 81 79 74" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
        )}
        {mood === 'thinking' && (
          <circle cx="74" cy="76" r="3.2" fill="none" stroke="#1E293B" strokeWidth="2.3" />
        )}

        {/* Accessories */}
        {character.accessory === 'acc-glasses' && (
          <g stroke="#4F46E5" strokeWidth="2.6" fill="#E0E7FF" fillOpacity="0.32">
            <circle cx="58" cy="62" r="9.2" />
            <circle cx="82" cy="62" r="9.2" />
            <line x1="67.2" y1="62" x2="72.8" y2="62" />
          </g>
        )}
        {character.accessory === 'acc-bow' && (
          <g transform="translate(86, 32) rotate(14)">
            <ellipse cx="-7.5" cy="0" rx="7.5" ry="5" fill="#EC4899" />
            <ellipse cx="7.5" cy="0" rx="7.5" ry="5" fill="#EC4899" />
            <circle cx="0" cy="0" r="3.5" fill="#FDE047" />
          </g>
        )}
        {character.accessory === 'acc-cat-ears' && (
          <g>
            <polygon points="44,39 39,17 59,30" fill={outfit} />
            <polygon points="46,35 43,23 55,31" fill="#FBCFE8" />
            <polygon points="96,39 101,17 81,30" fill={outfit} />
            <polygon points="94,35 97,23 85,31" fill="#FBCFE8" />
          </g>
        )}
        {character.accessory === 'acc-crown' && (
          <g>
            <polygon points="50,33 54,15 63,25 70,11 77,25 86,15 90,33" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
            <circle cx="70" cy="26" r="2.8" fill="#EC4899" />
          </g>
        )}
        {character.accessory === 'acc-wizard' && (
          <g>
            <ellipse cx="70" cy="33" rx="31" ry="6.5" fill="#4C1D95" />
            <polygon points="48,33 72,2 92,33" fill="#6D28D9" />
            <text x="70" y="25" textAnchor="middle" fontSize="11" fill="#FDE047">★</text>
          </g>
        )}
        {character.accessory === 'acc-chef' && (
          <g fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2">
            <rect x="52" y="22" width="36" height="13" rx="4" />
            <circle cx="57" cy="18" r="9" />
            <circle cx="70" cy="14" r="11" />
            <circle cx="83" cy="18" r="9" />
          </g>
        )}
      </svg>

      {/* Full-body SVG companion standing beside her feet */}
      {character.companion !== 'comp-none' && (
        <div
          className="companion-sidekick"
          style={{
            position: 'absolute',
            right: -Math.round(companionSize * 0.55),
            bottom: 0,
            width: companionSize,
            height: companionSize,
          }}
        >
          <CompanionSprite companionId={character.companion} size={companionSize} />
        </div>
      )}
    </div>
  );
};
