import React from 'react';

interface LevelMapArtProps {
  themeId: string;
}

/**
 * Rich, bespoke 1000x410 illustrated adventure-map artwork rendered directly
 * behind the curvy 10-circle pathway so each level feels like a living game board.
 */
export const LevelMapArt: React.FC<LevelMapArtProps> = ({ themeId }) => {
  if (themeId === 'cozy-magic') {
    return (
      <svg
        className="map-art-svg"
        viewBox="0 0 1000 410"
        width={1000}
        height={410}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mMagicBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="46%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#f5d0fe" />
          </linearGradient>
          <linearGradient id="mMagicMeadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
        </defs>

        {/* Enchanted sky & rolling velvet hills */}
        <rect width="1000" height="410" fill="url(#mMagicBg)" />
        <path d="M0 155 Q200 95 430 145 T840 120 T1000 140 L1000 410 L0 410 Z" fill="#a855f7" opacity="0.55" />
        <path d="M0 225 Q260 175 510 230 T1000 195 L1000 410 L0 410 Z" fill="url(#mMagicMeadow)" opacity="0.88" />
        <path d="M0 325 Q240 285 520 335 T1000 305 L1000 410 L0 410 Z" fill="#581c87" opacity="0.55" />

        {/* Glowing Moon & Stars */}
        <circle cx="88" cy="64" r="30" fill="#fef08a" opacity="0.25" />
        <circle cx="88" cy="64" r="20" fill="#fef9c3" />
        <circle cx="98" cy="58" r="17" fill="#5b21b6" />
        <g fill="#fef9c3">
          <text x="230" y="55" fontSize="18" className="anim-twinkle">✦</text>
          <text x="465" y="48" fontSize="15" className="anim-twinkle-delay">★</text>
          <text x="695" y="52" fontSize="19" className="anim-twinkle">✦</text>
          <circle cx="340" cy="40" r="2.8" className="anim-twinkle-delay" />
          <circle cx="590" cy="36" r="3" className="anim-twinkle" />
          <circle cx="810" cy="44" r="2.6" className="anim-twinkle-delay" />
        </g>

        {/* Crystal Clusters near Lesson 1-2 */}
        <g transform="translate(105, 315)">
          <polygon points="0,35 12,-5 24,35" fill="#38bdf8" />
          <polygon points="16,35 28,6 40,35" fill="#7dd3fc" />
          <polygon points="-14,35 -4,10 8,35" fill="#e879f9" />
          <polygon points="8,35 15,16 22,35" fill="#ffffff" opacity="0.55" />
        </g>

        {/* Enchanted Trees along the bends */}
        <g transform="translate(215, 72)">
          <rect x="16" y="42" width="10" height="28" rx="4" fill="#4c1d95" />
          <circle cx="21" cy="34" r="22" fill="#f472b6" />
          <circle cx="10" cy="42" r="15" fill="#ec4899" />
          <circle cx="33" cy="42" r="15" fill="#f9a8d4" />
        </g>
        <g transform="translate(565, 290)">
          <rect x="16" y="40" width="10" height="28" rx="4" fill="#4c1d95" />
          <circle cx="21" cy="32" r="22" fill="#c084fc" />
          <circle cx="9" cy="40" r="14" fill="#a855f7" />
          <circle cx="34" cy="40" r="14" fill="#e879f9" />
        </g>

        {/* Wizard Cottage near Lesson 4 */}
        <g transform="translate(385, 62)">
          <rect x="12" y="34" width="54" height="40" rx="5" fill="#fef3c7" />
          <polygon points="4,36 39,2 74,36" fill="#ec4899" />
          <path d="M31 74 L31 52 Q39 44 47 52 L47 74 Z" fill="#92400e" />
          <circle cx="22" cy="50" r="6" fill="#fde047" />
          <circle cx="56" cy="50" r="6" fill="#fde047" />
        </g>

        {/* Sparkling Wishing Pond near Lesson 5-6 */}
        <g transform="translate(490, 322)">
          <ellipse cx="0" cy="0" rx="68" ry="24" fill="#38bdf8" opacity="0.82" />
          <ellipse cx="-14" cy="-4" rx="42" ry="12" fill="#bae6fd" opacity="0.45" />
          <circle cx="22" cy="4" r="8" fill="#34d399" />
          <circle cx="22" cy="2" r="3.5" fill="#f472b6" />
        </g>

        {/* Glowing Mushrooms near Lesson 7-8 */}
        <g transform="translate(755, 318)">
          <rect x="8" y="18" width="9" height="18" rx="3" fill="#fef3c7" />
          <path d="M-2 20 Q12.5 0 27 20 Z" fill="#f472b6" />
          <circle cx="8" cy="13" r="2.4" fill="#fef08a" />
          <circle cx="17" cy="14" r="2" fill="#fef08a" />
          <rect x="30" y="24" width="7" height="13" rx="3" fill="#fef3c7" />
          <path d="M22 25 Q33.5 10 45 25 Z" fill="#38bdf8" />
        </g>

        {/* Grand Starlight Castle at Destination (Lesson 10) */}
        <g transform="translate(868, 28)">
          <rect x="22" y="60" width="84" height="72" rx="4" fill="#5b21b6" />
          <rect x="10" y="42" width="26" height="90" rx="3" fill="#6d28d9" />
          <rect x="92" y="42" width="26" height="90" rx="3" fill="#6d28d9" />
          <rect x="48" y="24" width="32" height="108" rx="3" fill="#7c3aed" />
          <polygon points="6,44 23,12 40,44" fill="#ec4899" />
          <polygon points="88,44 105,12 122,44" fill="#ec4899" />
          <polygon points="44,26 64,-8 84,26" fill="#f472b6" />
          <polygon points="64,-8 78,-3 64,2" fill="#fde047" />
          <rect x="57" y="42" width="14" height="20" rx="7" fill="#fef08a" />
          <rect x="18" y="60" width="10" height="15" rx="5" fill="#fef08a" />
          <rect x="100" y="60" width="10" height="15" rx="5" fill="#fef08a" />
          <path d="M52 132 L52 98 Q64 86 76 98 L76 132 Z" fill="#fef08a" />
        </g>

        {/* Floating magical fireflies */}
        <g fill="#fef08a">
          <circle cx="305" cy="145" r="4" className="anim-float-firefly" />
          <circle cx="620" cy="130" r="3.5" className="anim-float-firefly-2" />
          <circle cx="820" cy="150" r="4" className="anim-float-firefly" />
        </g>
      </svg>
    );
  }

  if (themeId === 'nature-pals') {
    return (
      <svg
        className="map-art-svg"
        viewBox="0 0 1000 410"
        width={1000}
        height={410}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mForestSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="35%" stopColor="#dcfce7" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
        </defs>

        <rect width="1000" height="410" fill="url(#mForestSky)" />

        {/* Distant mountains & fluffy clouds */}
        <polygon points="0,160 170,65 340,160" fill="#6ee7b7" opacity="0.65" />
        <polygon points="280,165 480,55 680,165" fill="#34d399" opacity="0.5" />
        <polygon points="620,165 820,60 1000,155" fill="#6ee7b7" opacity="0.6" />
        <g fill="#ffffff" opacity="0.85" className="anim-drift-slow">
          <ellipse cx="140" cy="48" rx="48" ry="16" />
          <ellipse cx="168" cy="40" rx="30" ry="14" />
          <ellipse cx="640" cy="44" rx="54" ry="16" />
          <ellipse cx="672" cy="36" rx="34" ry="14" />
        </g>

        {/* Sunlit meadow hills */}
        <path d="M0 140 Q260 95 520 140 T1000 120 L1000 410 L0 410 Z" fill="#4ade80" opacity="0.7" />
        <path d="M0 240 Q240 200 500 245 T1000 220 L1000 410 L0 410 Z" fill="#22c55e" opacity="0.65" />

        {/* Sparkling blue woodland river winding under the trail */}
        <path
          d="M465 115 C520 175, 415 245, 480 315 C515 355, 495 385, 510 410 L575 410 C555 375, 570 335, 535 295 C475 230, 565 170, 520 115 Z"
          fill="#38bdf8"
          opacity="0.88"
        />
        <path
          d="M490 135 C525 185, 450 240, 505 305"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Cute wooden bridge planks over river */}
        <g transform="translate(462, 222) rotate(-14)">
          <rect x="0" y="0" width="66" height="24" rx="5" fill="#b45309" />
          <line x1="12" y1="2" x2="12" y2="22" stroke="#78350f" strokeWidth="2.5" />
          <line x1="26" y1="2" x2="26" y2="22" stroke="#78350f" strokeWidth="2.5" />
          <line x1="40" y1="2" x2="40" y2="22" stroke="#78350f" strokeWidth="2.5" />
          <line x1="54" y1="2" x2="54" y2="22" stroke="#78350f" strokeWidth="2.5" />
        </g>

        {/* Lush pine & blossom trees */}
        <g>
          <polygon points="28,170 55,95 82,170" fill="#15803d" />
          <polygon points="75,180 98,118 121,180" fill="#166534" />
          <polygon points="255,148 282,78 309,148" fill="#15803d" />
          <polygon points="620,145 648,76 676,145" fill="#15803d" />
          <polygon points="665,152 688,96 711,152" fill="#166534" />
          <polygon points="885,355 918,265 951,355" fill="#15803d" />
          <polygon points="935,365 964,290 993,365" fill="#166534" />
        </g>

        {/* Pink cherry blossom tree near Lesson 3 */}
        <g transform="translate(185, 300)">
          <rect x="20" y="42" width="11" height="32" rx="4" fill="#78350f" />
          <circle cx="25" cy="34" r="24" fill="#f9a8d4" />
          <circle cx="10" cy="40" r="16" fill="#fbcfe8" />
          <circle cx="40" cy="40" r="16" fill="#f472b6" />
        </g>

        {/* Cozy woodland treehouse / cottage near Lesson 8 */}
        <g transform="translate(765, 290)">
          <rect x="14" y="34" width="52" height="40" rx="6" fill="#d97706" />
          <polygon points="6,36 40,6 74,36" fill="#15803d" />
          <circle cx="40" cy="52" r="10" fill="#fef08a" />
        </g>

        {/* Rainbow & waterfall near Lesson 10 */}
        <path d="M840 120 A75 75 0 0 1 975 120" fill="none" stroke="#fb7185" strokeWidth="6" opacity="0.7" />
        <path d="M846 120 A69 69 0 0 1 969 120" fill="none" stroke="#fde047" strokeWidth="6" opacity="0.7" />
        <path d="M852 120 A63 63 0 0 1 963 120" fill="none" stroke="#38bdf8" strokeWidth="6" opacity="0.7" />

        {/* Wildflowers & Toadstools */}
        <g>
          <circle cx="122" cy="355" r="7" fill="#fb7185" />
          <circle cx="122" cy="355" r="3" fill="#fef08a" />
          <circle cx="365" cy="348" r="7" fill="#fef08a" />
          <circle cx="675" cy="355" r="7" fill="#f472b6" />
          <circle cx="675" cy="355" r="3" fill="#ffffff" />
          <rect x="320" y="345" width="9" height="16" rx="3" fill="#fef3c7" />
          <path d="M310 347 Q324.5 328 339 347 Z" fill="#ef4444" />
          <circle cx="320" cy="340" r="2.2" fill="#ffffff" />
          <circle cx="329" cy="341" r="2" fill="#ffffff" />
        </g>

        {/* Drifting forest fireflies */}
        <g fill="#fef08a">
          <circle cx="330" cy="105" r="4" className="anim-float-firefly" />
          <circle cx="590" cy="335" r="4" className="anim-float-firefly-2" />
          <circle cx="815" cy="110" r="4" className="anim-float-firefly" />
        </g>
      </svg>
    );
  }

  if (themeId === 'space-quest') {
    return (
      <svg
        className="map-art-svg"
        viewBox="0 0 1000 410"
        width={1000}
        height={410}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mSpaceBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="50%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
          <radialGradient id="mNeb1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mNeb2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="410" fill="url(#mSpaceBg)" />
        <circle cx="240" cy="170" r="190" fill="url(#mNeb1)" />
        <circle cx="720" cy="240" r="210" fill="url(#mNeb2)" />

        {/* Twinkling starfield */}
        <g fill="#ffffff">
          <circle cx="65" cy="48" r="2.2" className="anim-twinkle" />
          <circle cx="195" cy="70" r="2.6" className="anim-twinkle-delay" />
          <circle cx="360" cy="42" r="2.4" className="anim-twinkle" />
          <circle cx="515" cy="75" r="3" className="anim-twinkle-delay" />
          <circle cx="670" cy="45" r="2.5" className="anim-twinkle" />
          <circle cx="835" cy="68" r="2.8" className="anim-twinkle-delay" />
          <circle cx="950" cy="40" r="2.4" className="anim-twinkle" />
          <circle cx="140" cy="365" r="2.5" className="anim-twinkle-delay" />
          <circle cx="430" cy="370" r="2.4" className="anim-twinkle" />
          <circle cx="780" cy="360" r="2.8" className="anim-twinkle-delay" />
          <text x="295" y="65" fontSize="16" fill="#fde047" className="anim-twinkle">✦</text>
          <text x="605" y="88" fontSize="18" fill="#bae6fd" className="anim-twinkle-delay">✦</text>
        </g>

        {/* Ringed Saturn near Lesson 3 */}
        <g transform="translate(215, 345)" className="anim-float-firefly">
          <ellipse cx="0" cy="2" rx="56" ry="13" transform="rotate(-14)" fill="none" stroke="#fde68a" strokeWidth="6" opacity="0.7" />
          <circle cx="0" cy="0" r="28" fill="#fb923c" />
          <path d="M-52 8 Q0 22 52 -6" fill="none" stroke="#fef08a" strokeWidth="6" strokeLinecap="round" />
        </g>

        {/* Turquoise Moon near Lesson 4-5 */}
        <g transform="translate(460, 96)" className="anim-float-firefly-2">
          <circle cx="0" cy="0" r="26" fill="#38bdf8" />
          <circle cx="-8" cy="-6" r="5" fill="#0284c7" opacity="0.4" />
          <circle cx="9" cy="7" r="6.5" fill="#0284c7" opacity="0.35" />
        </g>

        {/* Friendly UFO near Lesson 6 */}
        <g transform="translate(565, 336)" className="anim-float-firefly">
          <ellipse cx="0" cy="8" rx="34" ry="11" fill="#94a3b8" />
          <path d="M-16 4 Q0 -18 16 4 Z" fill="#7dd3fc" />
          <circle cx="-18" cy="8" r="3" fill="#fde047" />
          <circle cx="0" cy="11" r="3" fill="#f472b6" />
          <circle cx="18" cy="8" r="3" fill="#34d399" />
        </g>

        {/* Pink Spiral Planet near Lesson 8 */}
        <g transform="translate(775, 338)" className="anim-float-firefly-2">
          <circle cx="0" cy="0" r="30" fill="#ec4899" />
          <path d="M-26 -8 Q0 4 26 -8" fill="none" stroke="#fbcfe8" strokeWidth="5" opacity="0.7" />
          <path d="M-26 9 Q0 20 26 9" fill="none" stroke="#be185d" strokeWidth="5" opacity="0.55" />
        </g>

        {/* Space Station at Destination (Lesson 10) */}
        <g transform="translate(918, 72)">
          <rect x="-42" y="-8" width="24" height="16" rx="2" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
          <rect x="18" y="-8" width="24" height="16" rx="2" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
          <line x1="-18" y1="0" x2="18" y2="0" stroke="#e2e8f0" strokeWidth="5" />
          <circle cx="0" cy="0" r="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="6" fill="#fde047" />
        </g>
      </svg>
    );
  }

  if (themeId === 'mythical-skies') {
    return (
      <svg className="map-art-svg" viewBox="0 0 1000 410" width={1000} height={410} aria-hidden="true">
        <defs>
          <linearGradient id="mMythBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="52%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#fae8ff" />
          </linearGradient>
        </defs>
        <rect width="1000" height="410" fill="url(#mMythBg)" />
        {/* Rainbow bridge arc */}
        <path d="M120 350 A380 280 0 0 1 880 350" fill="none" stroke="#f9a8d4" strokeWidth="16" opacity="0.5" />
        <path d="M138 350 A362 262 0 0 1 862 350" fill="none" stroke="#fde047" strokeWidth="16" opacity="0.5" />
        <path d="M156 350 A344 244 0 0 1 844 350" fill="none" stroke="#38bdf8" strokeWidth="16" opacity="0.45" />
        {/* Floating Cloud Islands */}
        <g transform="translate(80, 315)">
          <polygon points="15,28 95,28 68,68 42,68" fill="#a78bfa" opacity="0.7" />
          <ellipse cx="55" cy="24" rx="50" ry="15" fill="#6ee7b7" />
        </g>
        <g transform="translate(465, 318)">
          <polygon points="15,28 105,28 74,72 46,72" fill="#c084fc" opacity="0.65" />
          <ellipse cx="60" cy="24" rx="56" ry="16" fill="#86efac" />
          <rect x="52" y="24" width="14" height="65" rx="6" fill="#7dd3fc" opacity="0.75" />
        </g>
        {/* Flying Skyship near Lesson 4 */}
        <g transform="translate(385, 68)" className="anim-float-firefly">
          <path d="M10 38 Q42 54 74 38 L64 26 L20 26 Z" fill="#92400e" />
          <line x1="42" y1="26" x2="42" y2="2" stroke="#78350f" strokeWidth="3" />
          <path d="M42 4 Q66 14 42 24 Z" fill="#f472b6" />
          <path d="M40 8 Q20 15 40 23 Z" fill="#fef08a" />
        </g>
        {/* Golden Sun Temple at Lesson 10 */}
        <g transform="translate(870, 36)">
          <ellipse cx="58" cy="108" rx="64" ry="18" fill="#ffffff" opacity="0.9" />
          <rect x="20" y="54" width="76" height="48" rx="4" fill="#fef9c3" />
          <polygon points="10,56 58,20 106,56" fill="#f59e0b" />
          <rect x="30" y="62" width="9" height="36" fill="#fde68a" />
          <rect x="54" y="62" width="9" height="36" fill="#fde68a" />
          <rect x="78" y="62" width="9" height="36" fill="#fde68a" />
        </g>
        {/* Fluffy clouds */}
        <g fill="#ffffff" opacity="0.88" className="anim-drift-slow">
          <ellipse cx="140" cy="60" rx="54" ry="18" />
          <ellipse cx="645" cy="56" rx="58" ry="18" />
          <ellipse cx="780" cy="348" rx="70" ry="22" />
        </g>
      </svg>
    );
  }

  if (themeId === 'coral-cove') {
    return (
      <svg className="map-art-svg" viewBox="0 0 1000 410" width={1000} height={410} aria-hidden="true">
        <defs>
          <linearGradient id="mCoralBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <rect width="1000" height="410" fill="url(#mCoralBg)" />
        {/* Sunbeams */}
        <polygon points="140,0 260,0 380,410 190,410" fill="#cffafe" opacity="0.14" />
        <polygon points="560,0 700,0 840,410 620,410" fill="#cffafe" opacity="0.12" />
        {/* Sandy reef floor */}
        <path d="M0 325 Q260 285 520 335 T1000 310 L1000 410 L0 410 Z" fill="#fde68a" opacity="0.85" />
        {/* Kelp forests */}
        <g fill="none" strokeLinecap="round">
          <path d="M55 375 Q40 310 65 250 T55 160" stroke="#10b981" strokeWidth="12" opacity="0.85" />
          <path d="M90 385 Q105 320 85 265" stroke="#34d399" strokeWidth="10" opacity="0.8" />
          <path d="M540 380 Q525 320 550 265" stroke="#10b981" strokeWidth="11" opacity="0.8" />
        </g>
        {/* Pink coral reef clusters */}
        <g fill="none" strokeLinecap="round">
          <path d="M210 365 Q195 325 215 295" stroke="#f472b6" strokeWidth="12" />
          <path d="M210 335 Q235 315 242 295" stroke="#fb7185" strokeWidth="9" />
          <path d="M775 360 Q760 320 785 290" stroke="#fb923c" strokeWidth="12" />
        </g>
        {/* Pearl Palace at Lesson 10 */}
        <g transform="translate(875, 36)">
          <rect x="20" y="54" width="76" height="62" rx="6" fill="#a5f3fc" />
          <circle cx="58" cy="46" r="28" fill="#cffafe" />
          <circle cx="24" cy="60" r="16" fill="#67e8f9" />
          <circle cx="92" cy="60" r="16" fill="#67e8f9" />
          <path d="M46 116 L46 82 Q58 70 70 82 L70 116 Z" fill="#fef08a" />
        </g>
        {/* Rising bubbles */}
        <g fill="none" stroke="#e0f2fe" strokeWidth="2.5" opacity="0.75">
          <circle cx="310" cy="115" r="9" className="anim-float-firefly" />
          <circle cx="485" cy="95" r="7" className="anim-float-firefly-2" />
          <circle cx="675" cy="120" r="10" className="anim-float-firefly" />
        </g>
      </svg>
    );
  }

  if (themeId === 'dino-valley') {
    return (
      <svg className="map-art-svg" viewBox="0 0 1000 410" width={1000} height={410} aria-hidden="true">
        <defs>
          <linearGradient id="mDinoBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="45%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
        </defs>
        <rect width="1000" height="410" fill="url(#mDinoBg)" />
        {/* Jungle hills */}
        <path d="M0 175 Q260 120 520 175 T1000 155 L1000 410 L0 410 Z" fill="#4ade80" opacity="0.72" />
        <path d="M0 295 Q280 255 560 305 T1000 280 L1000 410 L0 410 Z" fill="#16a34a" opacity="0.72" />
        {/* Smoking Volcano at Lesson 10 */}
        <g transform="translate(840, 26)">
          <ellipse cx="75" cy="4" rx="38" ry="14" fill="#e2e8f0" opacity="0.78" className="anim-drift-slow" />
          <polygon points="8,145 55,28 95,28 142,145" fill="#78350f" />
          <polygon points="55,28 95,28 86,50 75,38 64,52" fill="#f97316" />
        </g>
        {/* Prehistoric Lagoon near Lesson 5 */}
        <ellipse cx="485" cy="340" rx="76" ry="24" fill="#38bdf8" opacity="0.82" />
        {/* Giant Palm Trees & Ferns */}
        <g>
          <path d="M90 365 Q100 315 112 280" fill="none" stroke="#78350f" strokeWidth="10" strokeLinecap="round" />
          <path d="M112 280 Q80 268 68 292" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          <path d="M112 280 Q145 272 156 296" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          <path d="M760 360 Q750 312 738 282" fill="none" stroke="#78350f" strokeWidth="10" strokeLinecap="round" />
          <path d="M738 282 Q705 272 695 294" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          <path d="M738 282 Q770 274 780 296" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
        </g>
        {/* Giant Dino Egg Nest near Lesson 3 */}
        <g transform="translate(215, 342)">
          <ellipse cx="0" cy="10" rx="28" ry="10" fill="#a16207" />
          <ellipse cx="-9" cy="0" rx="9" ry="12" fill="#fef3c7" />
          <ellipse cx="8" cy="1" rx="9" ry="11" fill="#fde68a" />
        </g>
      </svg>
    );
  }

  // craft-bakery (Cupcake Studio Map)
  return (
    <svg
      className="map-art-svg"
      viewBox="0 0 1000 410"
      width={1000}
      height={410}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mBakeryBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="45%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fda4af" />
        </linearGradient>
      </defs>

      <rect width="1000" height="410" fill="url(#mBakeryBg)" />

      {/* Pastel rainbow arch */}
      <path d="M160 350 A340 270 0 0 1 840 350" fill="none" stroke="#f9a8d4" strokeWidth="18" opacity="0.45" />
      <path d="M180 350 A320 250 0 0 1 820 350" fill="none" stroke="#fde047" strokeWidth="18" opacity="0.45" />
      <path d="M200 350 A300 230 0 0 1 800 350" fill="none" stroke="#6ee7b7" strokeWidth="18" opacity="0.4" />

      {/* Marshmallow clouds */}
      <g fill="#ffffff" opacity="0.88" className="anim-drift-slow">
        <ellipse cx="135" cy="54" rx="52" ry="18" />
        <ellipse cx="165" cy="46" rx="34" ry="16" />
        <ellipse cx="640" cy="48" rx="56" ry="18" />
        <ellipse cx="672" cy="40" rx="36" ry="16" />
      </g>

      {/* Rolling frosting hills */}
      <path d="M0 205 Q250 155 510 205 T1000 185 L1000 410 L0 410 Z" fill="#f9a8d4" opacity="0.65" />
      <path d="M0 315 Q260 275 540 325 T1000 300 L1000 410 L0 410 Z" fill="#f472b6" opacity="0.58" />

      {/* Giant Swirly Lollipop Trees */}
      <g transform="translate(80, 315)">
        <rect x="13" y="24" width="6" height="42" rx="3" fill="#ffffff" />
        <circle cx="16" cy="20" r="20" fill="#ec4899" />
        <circle cx="16" cy="20" r="13" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="16 10" />
      </g>
      <g transform="translate(425, 76)">
        <rect x="13" y="24" width="6" height="40" rx="3" fill="#ffffff" />
        <circle cx="16" cy="20" r="19" fill="#38bdf8" />
        <circle cx="16" cy="20" r="12" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="14 9" />
      </g>
      <g transform="translate(755, 310)">
        <rect x="13" y="24" width="6" height="42" rx="3" fill="#ffffff" />
        <circle cx="16" cy="20" r="20" fill="#a855f7" />
        <circle cx="16" cy="20" r="13" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="16 10" />
      </g>

      {/* Stacked Macarons near Lesson 3 */}
      <g transform="translate(215, 336)">
        <ellipse cx="0" cy="14" rx="22" ry="9" fill="#34d399" />
        <rect x="-20" y="9" width="40" height="5" rx="2" fill="#ffffff" />
        <ellipse cx="0" cy="6" rx="22" ry="9" fill="#34d399" />
        <ellipse cx="4" cy="-6" rx="19" ry="8" fill="#fbbf24" />
        <rect x="-13" y="-10" width="34" height="4" rx="2" fill="#ffffff" />
        <ellipse cx="4" cy="-13" rx="19" ry="8" fill="#fbbf24" />
      </g>

      {/* Artist Paint Palette near Lesson 6 */}
      <g transform="translate(555, 338)">
        <ellipse cx="0" cy="0" rx="34" ry="22" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
        <circle cx="-15" cy="-6" r="5.5" fill="#ec4899" />
        <circle cx="-2" cy="-11" r="5.5" fill="#38bdf8" />
        <circle cx="12" cy="-7" r="5.5" fill="#10b981" />
        <circle cx="16" cy="6" r="5.5" fill="#a855f7" />
        <circle cx="-12" cy="8" r="5" fill="#f9a8d4" />
      </g>

      {/* Giant Cupcake Bakery House at Destination (Lesson 10) */}
      <g transform="translate(875, 42)">
        <polygon points="16,58 92,58 82,106 26,106" fill="#f59e0b" />
        <line x1="36" y1="58" x2="40" y2="106" stroke="#d97706" strokeWidth="3" />
        <line x1="54" y1="58" x2="54" y2="106" stroke="#d97706" strokeWidth="3" />
        <line x1="72" y1="58" x2="68" y2="106" stroke="#d97706" strokeWidth="3" />
        <ellipse cx="54" cy="52" rx="44" ry="18" fill="#f472b6" />
        <ellipse cx="54" cy="36" rx="32" ry="15" fill="#f9a8d4" />
        <ellipse cx="54" cy="24" rx="18" ry="11" fill="#fbcfe8" />
        <circle cx="54" cy="12" r="8" fill="#ef4444" />
        <path d="M44 106 L44 80 Q54 72 64 80 L64 106 Z" fill="#fef3c7" />
      </g>

      {/* Floating sprinkles */}
      <g className="anim-float-firefly">
        <rect x="295" y="108" width="14" height="5" rx="2.5" transform="rotate(24 295 108)" fill="#ec4899" />
        <rect x="520" y="110" width="14" height="5" rx="2.5" transform="rotate(-30 520 110)" fill="#38bdf8" />
        <rect x="740" y="102" width="14" height="5" rx="2.5" transform="rotate(35 740 102)" fill="#10b981" />
      </g>
    </svg>
  );
};
