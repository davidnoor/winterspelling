import React from 'react';

export type SceneId =
  | 'home'
  | 'cozy-magic'
  | 'nature-pals'
  | 'space-quest'
  | 'craft-bakery'
  | 'custom';

interface SceneBackdropProps {
  scene: SceneId | string;
  compact?: boolean; // true for ThemeMap card postcard headers
}

/**
 * Full-bleed illustrated SVG storybook worlds with subtle ambient motion
 * (twinkling stars, drifting clouds, glowing fireflies, nebulae, floating sprinkles).
 */
export const SceneBackdrop: React.FC<SceneBackdropProps> = ({ scene, compact = false }) => {
  const cls = compact ? 'scene-card-art' : 'scene-backdrop';

  if (scene === 'cozy-magic') {
    return (
      <div className={cls} aria-hidden="true">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="scene-svg">
          <defs>
            <linearGradient id="magicSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e1065" />
              <stop offset="48%" stopColor="#6d28d9" />
              <stop offset="82%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#fbcfe8" />
            </linearGradient>
            <linearGradient id="magicHill1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b21b6" />
              <stop offset="100%" stopColor="#3b0764" />
            </linearGradient>
            <linearGradient id="magicHill2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#magicSky)" />

          {/* Shimmering aurora ribbon */}
          <path
            d="M-50 220 Q280 90 600 180 T1250 120 L1250 210 Q900 280 580 230 T-50 290 Z"
            fill="#f0abfc"
            opacity="0.22"
            className="anim-drift-slow"
          />

          {/* Glowing crescent moon */}
          <circle cx="990" cy="125" r="56" fill="#fef08a" opacity="0.22" />
          <circle cx="990" cy="125" r="38" fill="#fef9c3" />
          <circle cx="1006" cy="116" r="32" fill="#4c1d95" />

          {/* Twinkling stars */}
          <g fill="#fef9c3">
            <circle cx="130" cy="85" r="3.5" className="anim-twinkle" />
            <circle cx="290" cy="140" r="2.8" className="anim-twinkle-delay" />
            <circle cx="480" cy="70" r="4" className="anim-twinkle" />
            <circle cx="670" cy="115" r="3" className="anim-twinkle-delay" />
            <circle cx="830" cy="65" r="3.8" className="anim-twinkle" />
            <circle cx="1110" cy="175" r="3" className="anim-twinkle-delay" />
            <text x="210" y="95" fontSize="22" className="anim-twinkle">✦</text>
            <text x="760" y="140" fontSize="18" className="anim-twinkle-delay">✦</text>
            <text x="560" y="130" fontSize="14" className="anim-twinkle">★</text>
          </g>

          {/* Soft pastel clouds */}
          <g fill="#f5d0fe" opacity="0.32" className="anim-drift-slow">
            <ellipse cx="220" cy="240" rx="110" ry="30" />
            <ellipse cx="270" cy="228" rx="70" ry="26" />
            <ellipse cx="900" cy="260" rx="125" ry="32" />
            <ellipse cx="840" cy="246" rx="75" ry="24" />
          </g>

          {/* Far misty hills */}
          <path d="M0 540 Q300 410 620 500 T1200 460 L1200 700 L0 700 Z" fill="url(#magicHill2)" opacity="0.7" />

          {/* Storybook Starlight Castle */}
          <g transform="translate(815, 290)">
            {/* Main wall */}
            <rect x="35" y="105" width="150" height="125" rx="6" fill="#4c1d95" />
            {/* Side towers */}
            <rect x="14" y="75" width="44" height="155" rx="4" fill="#5b21b6" />
            <rect x="162" y="75" width="44" height="155" rx="4" fill="#5b21b6" />
            {/* Center tall spire */}
            <rect x="82" y="42" width="56" height="188" rx="4" fill="#6d28d9" />
            {/* Conical roofs */}
            <polygon points="8,78 36,22 64,78" fill="#ec4899" />
            <polygon points="156,78 184,22 212,78" fill="#ec4899" />
            <polygon points="74,45 110,-18 146,45" fill="#f472b6" />
            {/* Little pennant flags */}
            <polygon points="110,-18 134,-10 110,-2" fill="#fde047" />
            <polygon points="36,22 54,28 36,34" fill="#fde047" />
            <polygon points="184,22 202,28 184,34" fill="#fde047" />
            {/* Warm glowing castle windows */}
            <rect x="99" y="72" width="22" height="32" rx="11" fill="#fef08a" />
            <rect x="28" y="106" width="16" height="24" rx="8" fill="#fef08a" />
            <rect x="176" y="106" width="16" height="24" rx="8" fill="#fef08a" />
            <path d="M90 230 L90 175 Q110 154 130 175 L130 230 Z" fill="#fef08a" opacity="0.9" />
          </g>

          {/* Foreground velvet hills */}
          <path d="M0 575 Q260 490 540 565 T1200 545 L1200 700 L0 700 Z" fill="url(#magicHill1)" />

          {/* Floating glowing sparkles */}
          <g fill="#fde047">
            <circle cx="190" cy="480" r="4.5" className="anim-float-firefly" />
            <circle cx="420" cy="430" r="3.5" className="anim-float-firefly-2" />
            <circle cx="690" cy="470" r="4" className="anim-float-firefly" />
            <circle cx="1050" cy="440" r="3.8" className="anim-float-firefly-2" />
          </g>
        </svg>
      </div>
    );
  }

  if (scene === 'nature-pals') {
    return (
      <div className={cls} aria-hidden="true">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="scene-svg">
          <defs>
            <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="52%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <linearGradient id="forestHill1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="forestHill2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#forestSky)" />

          {/* Warm morning sun + soft sunbeams */}
          <circle cx="210" cy="130" r="78" fill="#fef08a" opacity="0.35" />
          <circle cx="210" cy="130" r="46" fill="#fef9c3" />
          <polygon points="210,130 560,700 320,700" fill="#fef9c3" opacity="0.14" />
          <polygon points="210,130 920,700 720,700" fill="#fef9c3" opacity="0.1" />

          {/* Fluffy clouds */}
          <g fill="#ffffff" opacity="0.85" className="anim-drift-slow">
            <ellipse cx="480" cy="120" rx="75" ry="26" />
            <ellipse cx="520" cy="108" rx="52" ry="24" />
            <ellipse cx="930" cy="150" rx="88" ry="28" />
            <ellipse cx="975" cy="136" rx="56" ry="24" />
          </g>

          {/* Distant blue-green mountains */}
          <polygon points="0,480 260,280 540,480" fill="#6ee7b7" opacity="0.55" />
          <polygon points="400,480 760,240 1120,480" fill="#34d399" opacity="0.45" />

          {/* Midground rolling hills */}
          <path d="M0 470 Q320 380 640 455 T1200 420 L1200 700 L0 700 Z" fill="url(#forestHill1)" />

          {/* Pine trees silhouettes */}
          <g fill="#047857">
            <polygon points="85,510 130,360 175,510" />
            <polygon points="150,520 190,395 230,520" />
            <polygon points="940,500 995,340 1050,500" />
            <polygon points="1030,515 1085,375 1140,515" />
            <polygon points="860,515 900,405 940,515" />
          </g>

          {/* Winding sparkling stream */}
          <path
            d="M540 465 Q650 520 580 595 T670 700 L770 700 Q680 615 720 555 T620 465 Z"
            fill="#38bdf8"
            opacity="0.78"
          />

          {/* Foreground meadow */}
          <path d="M0 570 Q280 515 560 585 T1200 560 L1200 700 L0 700 Z" fill="url(#forestHill2)" />

          {/* Wildflowers & cute mushrooms */}
          <g>
            <circle cx="140" cy="615" r="7" fill="#fb7185" />
            <circle cx="140" cy="615" r="3" fill="#fef08a" />
            <circle cx="310" cy="635" r="6" fill="#fef08a" />
            <circle cx="960" cy="620" r="7" fill="#f472b6" />
            <circle cx="960" cy="620" r="3" fill="#ffffff" />
            {/* Storybook red toadstool */}
            <rect x="1062" y="618" width="14" height="22" rx="4" fill="#fef3c7" />
            <path d="M1046 620 Q1069 592 1092 620 Z" fill="#ef4444" />
            <circle cx="1062" cy="611" r="3" fill="#ffffff" />
            <circle cx="1076" cy="613" r="2.5" fill="#ffffff" />
          </g>

          {/* Glowing forest fireflies */}
          <g fill="#fef08a">
            <circle cx="290" cy="430" r="4.5" className="anim-float-firefly" />
            <circle cx="520" cy="390" r="3.8" className="anim-float-firefly-2" />
            <circle cx="790" cy="440" r="4.5" className="anim-float-firefly" />
            <circle cx="1010" cy="490" r="4" className="anim-float-firefly-2" />
          </g>
        </svg>
      </div>
    );
  }

  if (scene === 'space-quest') {
    return (
      <div className={cls} aria-hidden="true">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="scene-svg">
          <defs>
            <linearGradient id="spaceSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="48%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
            <radialGradient id="nebulaPink" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nebulaCyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#spaceSky)" />

          {/* Glowing nebulae */}
          <circle cx="300" cy="230" r="260" fill="url(#nebulaPink)" className="anim-drift-slow" />
          <circle cx="880" cy="410" r="290" fill="url(#nebulaCyan)" className="anim-drift-slow" />

          {/* Starfield */}
          <g fill="#ffffff">
            <circle cx="95" cy="90" r="2.5" className="anim-twinkle" />
            <circle cx="240" cy="160" r="3" className="anim-twinkle-delay" />
            <circle cx="410" cy="70" r="2.2" className="anim-twinkle" />
            <circle cx="580" cy="145" r="3.5" className="anim-twinkle-delay" />
            <circle cx="740" cy="85" r="2.6" className="anim-twinkle" />
            <circle cx="890" cy="135" r="3" className="anim-twinkle-delay" />
            <circle cx="1090" cy="95" r="2.8" className="anim-twinkle" />
            <circle cx="150" cy="420" r="2.5" className="anim-twinkle-delay" />
            <circle cx="650" cy="520" r="2.6" className="anim-twinkle" />
            <text x="510" y="95" fontSize="20" fill="#fde047" className="anim-twinkle">✦</text>
            <text x="1030" y="210" fontSize="18" fill="#bae6fd" className="anim-twinkle-delay">✦</text>
          </g>

          {/* Ringed pastel planet (Saturn) */}
          <g transform="translate(940, 175)" className="anim-float-firefly">
            <ellipse cx="0" cy="4" rx="108" ry="24" transform="rotate(-16)" fill="none" stroke="#fde68a" strokeWidth="11" opacity="0.65" />
            <circle cx="0" cy="0" r="56" fill="#fb923c" />
            <path d="M-52 -12 Q0 6 52 -12" fill="none" stroke="#fed7aa" strokeWidth="8" opacity="0.65" />
            <path d="M-54 12 Q0 28 54 12" fill="none" stroke="#f97316" strokeWidth="8" opacity="0.65" />
            <path d="M-102 18 Q0 42 102 -10" fill="none" stroke="#fef08a" strokeWidth="11" strokeLinecap="round" opacity="0.85" />
          </g>

          {/* Small turquoise moon */}
          <g transform="translate(190, 210)" className="anim-float-firefly-2">
            <circle cx="0" cy="0" r="36" fill="#38bdf8" />
            <circle cx="-11" cy="-8" r="7" fill="#0284c7" opacity="0.4" />
            <circle cx="12" cy="10" r="9" fill="#0284c7" opacity="0.35" />
          </g>

          {/* Lunar surface horizon */}
          <path d="M0 570 Q300 490 620 555 T1200 520 L1200 700 L0 700 Z" fill="#4338ca" opacity="0.7" />
          <path d="M0 615 Q340 560 720 625 T1200 595 L1200 700 L0 700 Z" fill="#312e81" />
          <ellipse cx="260" cy="645" rx="46" ry="13" fill="#1e1b4b" opacity="0.55" />
          <ellipse cx="860" cy="650" rx="58" ry="15" fill="#1e1b4b" opacity="0.55" />
        </svg>
      </div>
    );
  }

  if (scene === 'craft-bakery') {
    return (
      <div className={cls} aria-hidden="true">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="scene-svg">
          <defs>
            <linearGradient id="bakerySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="55%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#bakerySky)" />

          {/* Pastel rainbow arch */}
          <path d="M120 540 A480 420 0 0 1 1080 540" fill="none" stroke="#f9a8d4" strokeWidth="26" opacity="0.45" />
          <path d="M148 540 A452 392 0 0 1 1052 540" fill="none" stroke="#fde047" strokeWidth="26" opacity="0.45" />
          <path d="M176 540 A424 364 0 0 1 1024 540" fill="none" stroke="#6ee7b7" strokeWidth="26" opacity="0.42" />
          <path d="M204 540 A396 336 0 0 1 996 540" fill="none" stroke="#93c5fd" strokeWidth="26" opacity="0.42" />

          {/* Marshmallow clouds */}
          <g fill="#ffffff" opacity="0.88" className="anim-drift-slow">
            <ellipse cx="220" cy="140" rx="85" ry="30" />
            <ellipse cx="270" cy="126" rx="56" ry="26" />
            <ellipse cx="960" cy="130" rx="90" ry="32" />
            <ellipse cx="910" cy="118" rx="60" ry="26" />
          </g>

          {/* Rolling strawberry frosting hills */}
          <path d="M0 510 Q320 430 620 500 T1200 475 L1200 700 L0 700 Z" fill="#f9a8d4" opacity="0.72" />

          {/* Storybook Giant Cupcake House */}
          <g transform="translate(880, 345)">
            {/* Wrapper base */}
            <polygon points="25,105 165,105 148,195 42,195" fill="#f59e0b" />
            <line x1="55" y1="105" x2="62" y2="195" stroke="#d97706" strokeWidth="4" />
            <line x1="95" y1="105" x2="95" y2="195" stroke="#d97706" strokeWidth="4" />
            <line x1="135" y1="105" x2="128" y2="195" stroke="#d97706" strokeWidth="4" />
            {/* Frosting swirl roof */}
            <ellipse cx="95" cy="95" rx="82" ry="34" fill="#f472b6" />
            <ellipse cx="95" cy="68" rx="60" ry="28" fill="#f9a8d4" />
            <ellipse cx="95" cy="45" rx="34" ry="20" fill="#fbcfe8" />
            {/* Cherry on top */}
            <circle cx="95" cy="24" r="14" fill="#ef4444" />
            <circle cx="90" cy="20" r="4" fill="#ffffff" opacity="0.7" />
            {/* Cozy arched door */}
            <path d="M76 195 L76 146 Q95 130 114 146 L114 195 Z" fill="#fef3c7" />
          </g>

          {/* Foreground cream hills */}
          <path d="M0 580 Q280 520 580 585 T1200 565 L1200 700 L0 700 Z" fill="#f472b6" opacity="0.82" />

          {/* Floating colorful sprinkles */}
          <g className="anim-float-firefly">
            <rect x="180" y="340" width="16" height="6" rx="3" transform="rotate(28 180 340)" fill="#ec4899" />
            <rect x="430" y="250" width="16" height="6" rx="3" transform="rotate(-22 430 250)" fill="#38bdf8" />
            <rect x="700" y="310" width="16" height="6" rx="3" transform="rotate(42 700 310)" fill="#10b981" />
            <rect x="1080" y="290" width="16" height="6" rx="3" transform="rotate(-35 1080 290)" fill="#a855f7" />
          </g>
        </svg>
      </div>
    );
  }

  // 'home' or 'custom': Enchanted Storybook Sky Kingdom
  return (
    <div className={cls} aria-hidden="true">
      <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="scene-svg">
        <defs>
          <linearGradient id="homeSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={scene === 'custom' ? '#0f766e' : '#6366f1'} />
            <stop offset="48%" stopColor={scene === 'custom' ? '#5eead4' : '#c084fc'} />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
        </defs>
        <rect width="1200" height="700" fill="url(#homeSky)" />

        {/* Twinkling sky sparkles */}
        <g fill="#fef9c3">
          <text x="140" y="110" fontSize="24" className="anim-twinkle">✦</text>
          <text x="470" y="85" fontSize="18" className="anim-twinkle-delay">★</text>
          <text x="860" y="105" fontSize="22" className="anim-twinkle">✦</text>
          <circle cx="310" cy="130" r="3.5" className="anim-twinkle-delay" />
          <circle cx="700" cy="120" r="3.5" className="anim-twinkle" />
          <circle cx="1050" cy="140" r="4" className="anim-twinkle-delay" />
        </g>

        {/* Soft drifting clouds */}
        <g fill="#ffffff" opacity="0.65" className="anim-drift-slow">
          <ellipse cx="210" cy="210" rx="115" ry="34" />
          <ellipse cx="270" cy="195" rx="70" ry="28" />
          <ellipse cx="940" cy="220" rx="125" ry="34" />
          <ellipse cx="870" cy="204" rx="74" ry="26" />
        </g>

        {/* Soft rolling storybook hills */}
        <path
          d="M0 530 Q300 430 620 515 T1200 480 L1200 700 L0 700 Z"
          fill={scene === 'custom' ? '#14b8a6' : '#a78bfa'}
          opacity="0.55"
        />
        <path
          d="M0 590 Q340 520 680 590 T1200 560 L1200 700 L0 700 Z"
          fill={scene === 'custom' ? '#0d9488' : '#8b5cf6'}
          opacity="0.45"
        />
      </svg>
    </div>
  );
};
