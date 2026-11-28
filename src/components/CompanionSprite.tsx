import React from 'react';

interface CompanionSpriteProps {
  companionId: string;
  size?: number;
}

/**
 * Richly shaded, full-body companion illustrations so every animal pal has
 * lush 3D gradients, layered fur/scales/mane details, and glossy expressive eyes.
 */
export const CompanionSprite: React.FC<CompanionSpriteProps> = ({
  companionId,
  size = 54,
}) => {
  if (companionId === 'comp-none') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="No companion">
        <text x="50" y="62" textAnchor="middle" fontSize="34" fill="#94A3B8">✨</text>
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
          fontSize: Math.round(size * 0.84),
          lineHeight: 1,
        }}
      >
        🦉
      </span>
    );
  }

  if (companionId === 'comp-cat') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mochi the Cat">
        <defs>
          <radialGradient id="catFur" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
          <radialGradient id="catHead" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
          <linearGradient id="catBelly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
          <linearGradient id="catEarIn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="48" cy="91" rx="30" ry="6.5" fill="#0f172a" opacity="0.2" />

        {/* Plush curled striped tail */}
        <path
          d="M66 78 C88 76, 93 52, 80 44 C73 40, 70 46, 75 51"
          fill="none"
          stroke="url(#catFur)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M78 72 L83 68 M84 62 L89 60 M84 52 L88 49"
          stroke="#92400e"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Sitting body with rich radial shading */}
        <ellipse cx="48" cy="70" rx="23" ry="21" fill="url(#catFur)" />
        {/* Soft cream chest & belly fluff */}
        <path
          d="M34 62 Q48 54 62 62 Q64 80 48 86 Q32 80 34 62 Z"
          fill="url(#catBelly)"
        />
        {/* Subtle tabby side stripes */}
        <path d="M27 68 Q32 69 35 67 M28 75 Q33 76 36 74" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
        <path d="M69 68 Q64 69 61 67 M68 75 Q63 76 60 74" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />

        {/* Back haunches & front paws with cute toe lines */}
        <ellipse cx="38" cy="86" rx="8" ry="5.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
        <ellipse cx="58" cy="86" rx="8" ry="5.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
        <path d="M36 88 L36 85 M40 88 L40 85 M56 88 L56 85 M60 88 L60 85" stroke="#d97706" strokeWidth="1.3" strokeLinecap="round" />

        {/* Sculpted ears */}
        <path d="M25 38 Q22 14 33 13 Q42 20 43 32 Z" fill="url(#catHead)" stroke="#b45309" strokeWidth="1.2" />
        <path d="M28 34 Q27 20 33 18 Q38 23 39 31 Z" fill="url(#catEarIn)" />
        <path d="M71 38 Q74 14 63 13 Q54 20 53 32 Z" fill="url(#catHead)" stroke="#b45309" strokeWidth="1.2" />
        <path d="M68 34 Q69 20 63 18 Q58 23 57 31 Z" fill="url(#catEarIn)" />

        {/* Head */}
        <ellipse cx="48" cy="40" rx="22" ry="19" fill="url(#catHead)" />
        {/* Forehead tabby M markings */}
        <path d="M44 23 L45 29 M48 22 L48 30 M52 23 L51 29" stroke="#b45309" strokeWidth="2.3" strokeLinecap="round" opacity="0.7" />
        {/* Soft cream muzzle & cheeks */}
        <ellipse cx="43" cy="46" rx="7.5" ry="5.5" fill="#fffbeb" opacity="0.92" />
        <ellipse cx="53" cy="46" rx="7.5" ry="5.5" fill="#fffbeb" opacity="0.92" />
        <ellipse cx="33" cy="44" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.4" />
        <ellipse cx="63" cy="44" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.4" />

        {/* Glossy emerald-amber eyes with catchlights */}
        <ellipse cx="39" cy="39" rx="4.6" ry="5.2" fill="#064e3b" />
        <ellipse cx="57" cy="39" rx="4.6" ry="5.2" fill="#064e3b" />
        <ellipse cx="39" cy="39.5" rx="3.4" ry="4" fill="#10b981" />
        <ellipse cx="57" cy="39.5" rx="3.4" ry="4" fill="#10b981" />
        <ellipse cx="39" cy="39.5" rx="1.9" ry="2.8" fill="#0f172a" />
        <ellipse cx="57" cy="39.5" rx="1.9" ry="2.8" fill="#0f172a" />
        <circle cx="40.5" cy="37.2" r="1.5" fill="#ffffff" />
        <circle cx="58.5" cy="37.2" r="1.5" fill="#ffffff" />
        <circle cx="37.6" cy="41.4" r="0.8" fill="#ffffff" opacity="0.85" />
        <circle cx="55.6" cy="41.4" r="0.8" fill="#ffffff" opacity="0.85" />

        {/* Pink nose & sweet smile */}
        <path d="M45 43.5 Q48 42.5 51 43.5 L48 47 Z" fill="#f43f5e" />
        <path d="M48 47 Q45 50.5 41.5 48.5 M48 47 Q51 50.5 54.5 48.5" fill="none" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />

        {/* Delicate whiskers */}
        <g stroke="#78350f" strokeWidth="1.2" strokeLinecap="round" opacity="0.65">
          <line x1="20" y1="42" x2="32" y2="44" />
          <line x1="19" y1="47" x2="32" y2="47" />
          <line x1="76" y1="42" x2="64" y2="44" />
          <line x1="77" y1="47" x2="64" y2="47" />
        </g>
      </svg>
    );
  }

  if (companionId === 'comp-bunny') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Clover Bunny">
        <defs>
          <radialGradient id="bunnyBody" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>
          <linearGradient id="bunnyEarIn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbcfe8" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>

        <ellipse cx="48" cy="91" rx="28" ry="6.2" fill="#0f172a" opacity="0.18" />

        {/* Fluffy cotton-ball tail */}
        <circle cx="71" cy="75" r="10.5" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.4" />
        <circle cx="74" cy="72" r="5" fill="#ffffff" opacity="0.8" />

        {/* Sitting plush body */}
        <ellipse cx="48" cy="71" rx="21" ry="19" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.4" />
        {/* Rosy soft tummy */}
        <ellipse cx="48" cy="73" rx="12" ry="12" fill="#fdf2f8" />
        {/* Fluffy chest tuft */}
        <path d="M38 58 Q48 64 58 58 Q53 67 48 64 Q43 67 38 58 Z" fill="#ffffff" />

        {/* Soft bunny feet & front paws */}
        <ellipse cx="36" cy="86" rx="10" ry="5.5" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.3" />
        <ellipse cx="60" cy="86" rx="10" ry="5.5" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.3" />
        <ellipse cx="42" cy="79" rx="5.5" ry="4.2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <ellipse cx="54" cy="79" rx="5.5" ry="4.2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />

        {/* Sculpted tall bunny ears */}
        <g transform="rotate(-11 38 30)">
          <ellipse cx="38" cy="21" rx="7.8" ry="19" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.4" />
          <ellipse cx="38" cy="22" rx="4" ry="13" fill="url(#bunnyEarIn)" />
        </g>
        <g transform="rotate(11 58 30)">
          <ellipse cx="58" cy="21" rx="7.8" ry="19" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.4" />
          <ellipse cx="58" cy="22" rx="4" ry="13" fill="url(#bunnyEarIn)" />
        </g>

        {/* Round plush head */}
        <ellipse cx="48" cy="44" rx="20" ry="17.5" fill="url(#bunnyBody)" stroke="#cbd5e1" strokeWidth="1.4" />
        {/* Fluffy cheek puffs */}
        <ellipse cx="34" cy="49" rx="5" ry="3.2" fill="#fda4af" opacity="0.45" />
        <ellipse cx="62" cy="49" rx="5" ry="3.2" fill="#fda4af" opacity="0.45" />

        {/* Big glossy eyes */}
        <ellipse cx="40" cy="43" rx="4.2" ry="4.8" fill="#1e293b" />
        <ellipse cx="56" cy="43" rx="4.2" ry="4.8" fill="#1e293b" />
        <circle cx="41.4" cy="41.2" r="1.6" fill="#ffffff" />
        <circle cx="57.4" cy="41.2" r="1.6" fill="#ffffff" />
        <circle cx="38.8" cy="45" r="0.8" fill="#ffffff" opacity="0.8" />
        <circle cx="54.8" cy="45" r="0.8" fill="#ffffff" opacity="0.8" />

        {/* Cute pink nose & smile */}
        <ellipse cx="48" cy="48.5" rx="3.5" ry="2.4" fill="#fb7185" />
        <path d="M48 51 Q45.5 54 43 52.5 M48 51 Q50.5 54 53 52.5" fill="none" stroke="#64748b" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  if (companionId === 'comp-dragon') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Ember Dragon">
        <defs>
          <radialGradient id="dragonSkin" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="55%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </radialGradient>
          <linearGradient id="dragonBelly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id="dragonWing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>

        <ellipse cx="48" cy="91" rx="30" ry="6.2" fill="#0f172a" opacity="0.2" />

        {/* Sweeping dragon tail with golden spade tip */}
        <path
          d="M62 78 C84 78, 92 60, 86 46"
          fill="none"
          stroke="url(#dragonSkin)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <polygon points="86,38 94,49 79,48" fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" />

        {/* Layered dragon wings with veins */}
        <path d="M30 58 Q6 36 12 66 Q22 68 32 66 Z" fill="url(#dragonWing)" stroke="#047857" strokeWidth="2.2" />
        <path d="M29 60 L15 51 M29 63 L14 61" stroke="#b45309" strokeWidth="1.4" opacity="0.7" />
        <path d="M66 58 Q90 36 84 66 Q74 68 64 66 Z" fill="url(#dragonWing)" stroke="#047857" strokeWidth="2.2" />
        <path d="M67 60 L81 51 M67 63 L82 61" stroke="#b45309" strokeWidth="1.4" opacity="0.7" />

        {/* Shaded body & ribbed golden belly */}
        <ellipse cx="48" cy="70" rx="21" ry="20" fill="url(#dragonSkin)" />
        <ellipse cx="48" cy="72" rx="12.5" ry="14" fill="url(#dragonBelly)" />
        <path d="M38 66 Q48 69 58 66 M37 73 Q48 76 59 73 M39 80 Q48 83 57 80" fill="none" stroke="#d97706" strokeWidth="1.6" opacity="0.6" />

        {/* Sturdy dragon feet with little cream claws */}
        <ellipse cx="37" cy="86" rx="9" ry="5.5" fill="#059669" />
        <ellipse cx="59" cy="86" rx="9" ry="5.5" fill="#059669" />
        <circle cx="32" cy="88" r="2" fill="#fef3c7" />
        <circle cx="37" cy="89" r="2" fill="#fef3c7" />
        <circle cx="59" cy="89" r="2" fill="#fef3c7" />
        <circle cx="64" cy="88" r="2" fill="#fef3c7" />

        {/* Curved ivory-gold horns & ear fins */}
        <path d="M34 26 Q26 12 31 9 Q39 14 42 24 Z" fill="url(#dragonBelly)" stroke="#b45309" strokeWidth="1.2" />
        <path d="M62 26 Q70 12 65 9 Q57 14 54 24 Z" fill="url(#dragonBelly)" stroke="#b45309" strokeWidth="1.2" />
        <polygon points="27,38 17,32 25,45" fill="#059669" />
        <polygon points="69,38 79,32 71,45" fill="#059669" />

        {/* Sculpted dragon head */}
        <ellipse cx="48" cy="39" rx="20" ry="17.5" fill="url(#dragonSkin)" />
        <ellipse cx="48" cy="46" rx="14" ry="8.5" fill="#6ee7b7" opacity="0.5" />

        {/* Glossy golden-amber dragon eyes */}
        <ellipse cx="39" cy="37" rx="4.8" ry="5.4" fill="#92400e" />
        <ellipse cx="57" cy="37" rx="4.8" ry="5.4" fill="#92400e" />
        <ellipse cx="39" cy="37.4" rx="3.5" ry="4.2" fill="#fbbf24" />
        <ellipse cx="57" cy="37.4" rx="3.5" ry="4.2" fill="#fbbf24" />
        <ellipse cx="39" cy="37.5" rx="1.8" ry="3" fill="#0f172a" />
        <ellipse cx="57" cy="37.5" rx="1.8" ry="3" fill="#0f172a" />
        <circle cx="40.5" cy="35.2" r="1.6" fill="#ffffff" />
        <circle cx="58.5" cy="35.2" r="1.6" fill="#ffffff" />

        {/* Cute nostrils & cheerful smile */}
        <circle cx="44" cy="45" r="1.5" fill="#064e3b" />
        <circle cx="52" cy="45" r="1.5" fill="#064e3b" />
        <path d="M40 49.5 Q48 55 56 49.5" fill="none" stroke="#064e3b" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // comp-unicorn (Nova Unicorn — luminous pearl-white standing pony with spiraled golden horn & pastel rainbow mane!)
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Nova Unicorn">
      <defs>
        <radialGradient id="uniCoat" cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#ddd6fe" />
        </radialGradient>
        <linearGradient id="uniMane" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="50%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="uniHorn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      <ellipse cx="52" cy="91" rx="31" ry="6" fill="#0f172a" opacity="0.18" />

      {/* Flowing pastel rainbow tail */}
      <path d="M74 62 C92 58, 95 76, 86 84" fill="none" stroke="#f472b6" strokeWidth="9" strokeLinecap="round" />
      <path d="M74 65 C89 64, 90 78, 82 85" fill="none" stroke="#a855f7" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M75 68 C85 69, 86 78, 80 83" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />

      {/* Four sculpted legs with lilac hooves */}
      <g stroke="#c4b5fd" strokeWidth="1.2">
        <rect x="33" y="68" width="8.5" height="21" rx="4" fill="url(#uniCoat)" />
        <rect x="44" y="69" width="8.5" height="20" rx="4" fill="url(#uniCoat)" />
        <rect x="58" y="69" width="8.5" height="20" rx="4" fill="url(#uniCoat)" />
        <rect x="68" y="68" width="8.5" height="21" rx="4" fill="url(#uniCoat)" />
      </g>
      <rect x="33" y="83" width="8.5" height="6" rx="2" fill="#a855f7" />
      <rect x="44" y="83" width="8.5" height="6" rx="2" fill="#a855f7" />
      <rect x="58" y="83" width="8.5" height="6" rx="2" fill="#a855f7" />
      <rect x="68" y="83" width="8.5" height="6" rx="2" fill="#a855f7" />

      {/* Pearl-white pony body */}
      <ellipse cx="55" cy="63" rx="23" ry="14.5" fill="url(#uniCoat)" stroke="#c4b5fd" strokeWidth="1.4" />
      {/* Little golden star flank mark */}
      <text x="64" y="66" fontSize="11" fill="#fbbf24">★</text>

      {/* Graceful arched neck */}
      <path d="M36 58 Q33 40 38 28 L52 34 Q49 48 52 60 Z" fill="url(#uniCoat)" stroke="#c4b5fd" strokeWidth="1.3" />

      {/* Lush flowing rainbow mane */}
      <path d="M44 24 C58 28, 62 42, 54 56" fill="none" stroke="url(#uniMane)" strokeWidth="10" strokeLinecap="round" />
      <path d="M42 22 C35 20, 31 24, 33 29" fill="none" stroke="#f472b6" strokeWidth="5.5" strokeLinecap="round" />

      {/* Magical glowing spiraled golden horn */}
      <circle cx="29" cy="14" r="10" fill="#fef08a" opacity="0.28" />
      <polygon points="32,24 23,4 40,20" fill="url(#uniHorn)" stroke="#d97706" strokeWidth="1.2" />
      <path d="M27 12 L34 15 M29 17 L37 20" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />

      {/* Ear */}
      <path d="M41 23 L45 11 L50 24 Z" fill="url(#uniCoat)" stroke="#c4b5fd" strokeWidth="1.3" />
      <path d="M43 22 L45.5 14.5 L48 22.5 Z" fill="#fbcfe8" />

      {/* Sculpted pony head & rosy muzzle */}
      <ellipse cx="33" cy="34" rx="15.5" ry="12" fill="url(#uniCoat)" stroke="#c4b5fd" strokeWidth="1.4" />
      <ellipse cx="21" cy="36.5" rx="6" ry="4.5" fill="#fce7f3" />
      <circle cx="20" cy="35.5" r="1.3" fill="#ec4899" />

      {/* Glossy violet-sapphire eye with sparkle */}
      <ellipse cx="32" cy="32.5" rx="3.8" ry="4.4" fill="#4c1d95" />
      <ellipse cx="32" cy="32.8" rx="2.6" ry="3.2" fill="#8b5cf6" />
      <circle cx="32" cy="32.8" r="1.5" fill="#0f172a" />
      <circle cx="33.2" cy="31" r="1.3" fill="#ffffff" />
      <path d="M25 40 Q29 43 34 40.5" fill="none" stroke="#9d174d" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};
