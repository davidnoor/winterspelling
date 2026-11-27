import React from 'react';

interface CompanionSpriteProps {
  companionId: string;
  size?: number;
}

/**
 * Full-body SVG companion illustrations so every animal pal has a complete body,
 * legs/paws, and tail (never just a floating head).
 */
export const CompanionSprite: React.FC<CompanionSpriteProps> = ({
  companionId,
  size = 54,
}) => {
  if (companionId === 'comp-none') {
    return (
      <svg viewBox="0 0 80 80" width={size} height={size} aria-label="No companion">
        <text x="40" y="50" textAnchor="middle" fontSize="28" fill="#94A3B8">✨</text>
      </svg>
    );
  }

  if (companionId === 'comp-cat') {
    return (
      <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Mochi the Cat">
        <ellipse cx="40" cy="73" rx="22" ry="4.5" fill="#0F172A" opacity="0.16" />
        {/* Curled tail */}
        <path
          d="M55 62 C70 60, 72 42, 62 39"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Sitting body */}
        <ellipse cx="40" cy="56" rx="17" ry="16" fill="#FBBF24" />
        <ellipse cx="40" cy="59" rx="10" ry="11" fill="#FEF3C7" />
        {/* Front paws */}
        <ellipse cx="33" cy="69" rx="5.5" ry="4" fill="#FDE68A" />
        <ellipse cx="47" cy="69" rx="5.5" ry="4" fill="#FDE68A" />
        {/* Ears */}
        <polygon points="24,28 22,12 36,22" fill="#F59E0B" />
        <polygon points="25,25 24,16 33,22" fill="#FBCFE8" />
        <polygon points="56,28 58,12 44,22" fill="#F59E0B" />
        <polygon points="55,25 56,16 47,22" fill="#FBCFE8" />
        {/* Head */}
        <circle cx="40" cy="31" r="15" fill="#FBBF24" />
        {/* Eyes & face */}
        <circle cx="34" cy="30" r="2.6" fill="#1E293B" />
        <circle cx="46" cy="30" r="2.6" fill="#1E293B" />
        <circle cx="34.8" cy="29.2" r="0.9" fill="#FFFFFF" />
        <circle cx="46.8" cy="29.2" r="0.9" fill="#FFFFFF" />
        <polygon points="38,34 42,34 40,36.5" fill="#FB7185" />
        <path d="M36 38 Q40 41 44 38" fill="none" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (companionId === 'comp-owl') {
    return (
      <span
        role="img"
        aria-label="Pip the Owl"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          fontSize: Math.round(size * 0.82),
          lineHeight: 1,
        }}
      >
        🦉
      </span>
    );
  }

  if (companionId === 'comp-bunny') {
    return (
      <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Clover Bunny">
        <ellipse cx="40" cy="73" rx="22" ry="4.5" fill="#0F172A" opacity="0.16" />
        {/* Fluffy cotton tail */}
        <circle cx="57" cy="60" r="7" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Sitting body */}
        <ellipse cx="40" cy="56" rx="16" ry="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
        <ellipse cx="40" cy="58" rx="9" ry="10" fill="#FCE7F3" />
        {/* Feet & paws */}
        <ellipse cx="32" cy="69" rx="7" ry="4.2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <ellipse cx="48" cy="69" rx="7" ry="4.2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* Tall bunny ears */}
        <ellipse cx="32" cy="17" rx="5.5" ry="13" transform="rotate(-10 32 17)" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
        <ellipse cx="32" cy="18" rx="2.6" ry="8.5" transform="rotate(-10 32 18)" fill="#FBCFE8" />
        <ellipse cx="48" cy="17" rx="5.5" ry="13" transform="rotate(10 48 17)" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
        <ellipse cx="48" cy="18" rx="2.6" ry="8.5" transform="rotate(10 48 18)" fill="#FBCFE8" />
        {/* Head */}
        <circle cx="40" cy="34" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
        {/* Eyes & nose */}
        <circle cx="34.5" cy="33" r="2.5" fill="#1E293B" />
        <circle cx="45.5" cy="33" r="2.5" fill="#1E293B" />
        <circle cx="35.3" cy="32.2" r="0.9" fill="#FFFFFF" />
        <circle cx="46.3" cy="32.2" r="0.9" fill="#FFFFFF" />
        <ellipse cx="40" cy="37" rx="2.6" ry="1.8" fill="#FB7185" />
      </svg>
    );
  }

  if (companionId === 'comp-dragon') {
    return (
      <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Ember Dragon">
        <ellipse cx="40" cy="73" rx="23" ry="4.5" fill="#0F172A" opacity="0.16" />
        {/* Tail */}
        <path d="M54 62 Q70 60 72 46" fill="none" stroke="#10B981" strokeWidth="7" strokeLinecap="round" />
        <polygon points="72,42 77,48 68,48" fill="#F59E0B" />
        {/* Little dragon wings */}
        <path d="M26 48 Q10 36 16 54 Z" fill="#059669" />
        <path d="M54 48 Q70 36 64 54 Z" fill="#059669" />
        {/* Body */}
        <ellipse cx="40" cy="56" rx="16" ry="15" fill="#10B981" />
        <ellipse cx="40" cy="58" rx="9.5" ry="11" fill="#FDE68A" />
        {/* Legs */}
        <ellipse cx="32" cy="69" rx="6" ry="4.2" fill="#059669" />
        <ellipse cx="48" cy="69" rx="6" ry="4.2" fill="#059669" />
        {/* Horns */}
        <polygon points="29,22 25,11 35,19" fill="#F59E0B" />
        <polygon points="51,22 55,11 45,19" fill="#F59E0B" />
        {/* Head */}
        <circle cx="40" cy="32" r="14.5" fill="#10B981" />
        {/* Eyes & smile */}
        <circle cx="34" cy="30" r="2.8" fill="#1E293B" />
        <circle cx="46" cy="30" r="2.8" fill="#1E293B" />
        <circle cx="34.9" cy="29.2" r="1" fill="#FFFFFF" />
        <circle cx="46.9" cy="29.2" r="1" fill="#FFFFFF" />
        <path d="M35 37 Q40 41 45 37" fill="none" stroke="#064E3B" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // comp-unicorn (Nova Unicorn — full standing pony body!)
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Nova Unicorn">
      <ellipse cx="42" cy="73" rx="24" ry="4.5" fill="#0F172A" opacity="0.16" />
      {/* Flowing rainbow tail */}
      <path d="M58 50 Q73 48 70 64" fill="none" stroke="#EC4899" strokeWidth="6" strokeLinecap="round" />
      <path d="M58 52 Q70 53 67 65" fill="none" stroke="#A855F7" strokeWidth="3.5" strokeLinecap="round" />
      {/* Four legs with hooves */}
      <rect x="27" y="55" width="6.5" height="16" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <rect x="36" y="56" width="6.5" height="15" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <rect x="46" y="56" width="6.5" height="15" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <rect x="54" y="55" width="6.5" height="16" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <rect x="27" y="67" width="6.5" height="4" rx="1.5" fill="#C084FC" />
      <rect x="36" y="67" width="6.5" height="4" rx="1.5" fill="#C084FC" />
      <rect x="46" y="67" width="6.5" height="4" rx="1.5" fill="#C084FC" />
      <rect x="54" y="67" width="6.5" height="4" rx="1.5" fill="#C084FC" />
      {/* Pony body */}
      <ellipse cx="44" cy="51" rx="18" ry="11.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.6" />
      {/* Neck & Mane */}
      <path d="M32 45 L30 28 L41 32 L40 48 Z" fill="#FFFFFF" />
      <path d="M36 27 Q45 32 42 44" fill="none" stroke="#EC4899" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M37 31 Q43 35 41 43" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
      {/* Golden Horn */}
      <polygon points="27,20 22,6 33,17" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
      {/* Ear */}
      <polygon points="34,20 37,12 40,21" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      {/* Head */}
      <ellipse cx="28" cy="28" rx="12" ry="9.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.6" />
      <circle cx="25" cy="27" r="2.2" fill="#1E293B" />
      <circle cx="25.7" cy="26.3" r="0.8" fill="#FFFFFF" />
      <ellipse cx="19" cy="30" rx="2.5" ry="1.8" fill="#FBCFE8" />
    </svg>
  );
};
