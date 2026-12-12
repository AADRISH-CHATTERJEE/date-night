import React from 'react';

export const HeartIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="roseHeartGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F9C6CF" />
        <stop offset="0.55" stopColor="#F28B9C" />
        <stop offset="1" stopColor="#F5CFA0" />
      </linearGradient>
    </defs>
    <path
      d="M18 30.8C18 30.8 4.8 22.8 4.8 13.3C4.8 8.9 8.3 5.5 12.6 5.5C15.1 5.5 17.3 6.8 18 8.7C18.7 6.8 20.9 5.5 23.4 5.5C27.7 5.5 31.2 8.9 31.2 13.3C31.2 22.8 18 30.8 18 30.8Z"
      fill="url(#roseHeartGrad)"
      fillOpacity="0.92"
    />
    <path
      d="M11.5 10.5C10 11.4 9.2 13 9.4 14.8"
      stroke="#FFF7F9"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
  </svg>
);

export const PoisonCakeIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="cakeGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#F28B9C" stopOpacity="0.35" />
        <stop offset="1" stopColor="#F28B9C" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="frostGrad" x1="44" y1="26" x2="116" y2="66" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F9C6CF" />
        <stop offset="1" stopColor="#E57399" />
      </linearGradient>
      <linearGradient id="cupGrad" x1="50" y1="56" x2="110" y2="95" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F5CFA0" stopOpacity="0.32" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0.12" />
      </linearGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#cakeGlow)" />
    {/* Delicate sparkles */}
    <path d="M32 32L34 26L36 32L42 34L36 36L34 42L32 36L26 34L32 32Z" fill="#F5CFA0" fillOpacity="0.85" />
    <circle cx="128" cy="36" r="2.2" fill="#F9C6CF" />
    <circle cx="120" cy="24" r="1.4" fill="#F5CFA0" />
    {/* Cupcake wrapper */}
    <path
      d="M50 58L57 88C57.6 90.6 59.9 92.5 62.6 92.5H97.4C100.1 92.5 102.4 90.6 103 88L110 58H50Z"
      fill="url(#cupGrad)"
      stroke="#F5CFA0"
      strokeWidth="1.6"
      strokeOpacity="0.7"
    />
    <path d="M66 58L69 92M80 58V92M94 58L91 92" stroke="#F5CFA0" strokeWidth="1.2" strokeOpacity="0.45" />
    {/* Velvet frosting */}
    <path
      d="M44 58C44 49 51 44 59 44C59 34 67.5 27 80 27C92.5 27 101 34 101 44C109 44 116 49 116 58C116 63.5 111.5 67 105 67H55C48.5 67 44 63.5 44 58Z"
      fill="url(#frostGrad)"
      fillOpacity="0.9"
      stroke="#FFF7F9"
      strokeWidth="1.4"
      strokeOpacity="0.55"
    />
    {/* Glowing cherry */}
    <circle cx="80" cy="21" r="7" fill="#E84A6F" stroke="#FFF7F9" strokeWidth="1.4" strokeOpacity="0.7" />
    <path d="M82 14C85 9 90 8 93 9" stroke="#F5CFA0" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const ScribbleIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="scribbleGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#F5CFA0" stopOpacity="0.32" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ribbonGrad" x1="34" y1="68" x2="112" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F28B9C" />
        <stop offset="1" stopColor="#F5CFA0" />
      </linearGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#scribbleGlow)" />
    {/* Parchment frame */}
    <rect
      x="30"
      y="22"
      width="86"
      height="66"
      rx="14"
      fill="#FFF7F9"
      fillOpacity="0.08"
      stroke="#F5CFA0"
      strokeWidth="1.5"
      strokeOpacity="0.6"
    />
    {/* Flowing golden-rose stroke */}
    <path
      d="M44 66C54 42 68 42 72 57C76 72 90 66 102 44"
      stroke="url(#ribbonGrad)"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <circle cx="52" cy="39" r="5" fill="#F5CFA0" fillOpacity="0.85" />
    {/* Rose-gold quill/pen */}
    <g transform="rotate(-32 122 60)">
      <rect
        x="116"
        y="26"
        width="12"
        height="54"
        rx="6"
        fill="#F5CFA0"
        fillOpacity="0.9"
        stroke="#FFF7F9"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      <path d="M116 78L122 92L128 78H116Z" fill="#F9C6CF" />
    </g>
  </svg>
);

export const JinxIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="jinxGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#C8A2E8" stopOpacity="0.34" />
        <stop offset="1" stopColor="#C8A2E8" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#jinxGlow)" />
    {/* Overlapping moonlit orbs / thought bubbles */}
    <circle
      cx="62"
      cy="54"
      r="28"
      fill="#F28B9C"
      fillOpacity="0.22"
      stroke="#F9C6CF"
      strokeWidth="1.5"
      strokeOpacity="0.7"
    />
    <circle
      cx="98"
      cy="54"
      r="28"
      fill="#C8A2E8"
      fillOpacity="0.24"
      stroke="#F5CFA0"
      strokeWidth="1.5"
      strokeOpacity="0.7"
    />
    {/* Center star where minds meet */}
    <path
      d="M80 39L83.5 50.5L95 54L83.5 57.5L80 69L76.5 57.5L65 54L76.5 50.5L80 39Z"
      fill="#F5CFA0"
      fillOpacity="0.95"
    />
  </svg>
);

export const ThisOrThatIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="totGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#F28B9C" stopOpacity="0.3" />
        <stop offset="1" stopColor="#F28B9C" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#totGlow)" />
    {/* Left tarot-style card */}
    <g transform="rotate(-9 56 56)">
      <rect
        x="30"
        y="22"
        width="50"
        height="66"
        rx="12"
        fill="#F28B9C"
        fillOpacity="0.22"
        stroke="#F9C6CF"
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />
      <circle cx="55" cy="48" r="10" fill="#F9C6CF" fillOpacity="0.8" />
      <path d="M43 69H67" stroke="#FFF7F9" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.6" />
    </g>
    {/* Right tarot-style card */}
    <g transform="rotate(9 104 56)">
      <rect
        x="80"
        y="22"
        width="50"
        height="66"
        rx="12"
        fill="#F5CFA0"
        fillOpacity="0.18"
        stroke="#F5CFA0"
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />
      <path
        d="M105 39L107.8 46.2L115 49L107.8 51.8L105 59L102.2 51.8L95 49L102.2 46.2L105 39Z"
        fill="#F5CFA0"
      />
      <path d="M93 69H117" stroke="#FFF7F9" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.6" />
    </g>
  </svg>
);

export const GuessPinIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="pinGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#F5CFA0" stopOpacity="0.34" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lockBody" x1="50" y1="44" x2="110" y2="96" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F9C6CF" stopOpacity="0.34" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0.18" />
      </linearGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#pinGlow)" />
    {/* Padlock shackle */}
    <path
      d="M62 46V35C62 25.1 70.1 17 80 17C89.9 17 98 25.1 98 35V46"
      stroke="#F5CFA0"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Padlock body */}
    <rect
      x="48"
      y="45"
      width="64"
      height="50"
      rx="14"
      fill="url(#lockBody)"
      stroke="#F9C6CF"
      strokeWidth="1.8"
      strokeOpacity="0.8"
    />
    {/* Pair dots inside lock */}
    <circle cx="67" cy="64" r="3.5" fill="#F5CFA0" />
    <circle cx="77" cy="64" r="3.5" fill="#F5CFA0" />
    <circle cx="87" cy="64" r="3.5" fill="#F9C6CF" />
    <circle cx="97" cy="64" r="3.5" fill="#F9C6CF" />
    {/* Tiny heart keyhole */}
    <path
      d="M80 84C80 84 73 79.6 73 75.5C73 73.5 74.6 72 76.5 72C77.8 72 79 72.7 79.5 73.7C80 72.7 81.2 72 82.5 72C84.4 72 86 73.5 86 75.5C86 79.6 80 84 80 84Z"
      fill="#F28B9C"
    />
  </svg>
);

export const TriviaIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="triviaGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#C8A2E8" stopOpacity="0.34" />
        <stop offset="1" stopColor="#C8A2E8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="cardGrad" x1="42" y1="20" x2="118" y2="94" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F9C6CF" stopOpacity="0.35" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0.18" />
      </linearGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#triviaGlow)" />
    <rect
      x="42"
      y="20"
      width="76"
      height="72"
      rx="14"
      fill="url(#cardGrad)"
      stroke="#F5CFA0"
      strokeWidth="1.8"
      strokeOpacity="0.8"
    />
    <circle cx="80" cy="46" r="14" fill="#F28B9C" fillOpacity="0.85" />
    <text
      x="80"
      y="52"
      textAnchor="middle"
      fill="#FFF7F9"
      fontSize="18"
      fontWeight="700"
      fontFamily="Cormorant Garamond, Georgia, serif"
    >
      ?
    </text>
    <path d="M56 72H104" stroke="#FFF7F9" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.45" />
    <path d="M62 82H98" stroke="#FFF7F9" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.3" />
  </svg>
);

export const MeOrYouIllustration: React.FC<{ className?: string }> = ({ className = 'w-32 h-24' }) => (
  <svg viewBox="0 0 160 110" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="meyouGlow" cx="50%" cy="50%" r="50%">
        <stop stopColor="#F5CFA0" stopOpacity="0.32" />
        <stop offset="1" stopColor="#F5CFA0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="80" cy="56" r="50" fill="url(#meyouGlow)" />
    {/* Left person orb */}
    <circle
      cx="58"
      cy="54"
      r="26"
      fill="#F28B9C"
      fillOpacity="0.28"
      stroke="#F9C6CF"
      strokeWidth="1.6"
    />
    <circle cx="58" cy="46" r="8" fill="#FFF7F9" fillOpacity="0.85" />
    <path
      d="M42 68C44 58 50 54 58 54C66 54 72 58 74 68"
      stroke="#FFF7F9"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
    {/* Right person orb */}
    <circle
      cx="102"
      cy="54"
      r="26"
      fill="#F5CFA0"
      fillOpacity="0.22"
      stroke="#F5CFA0"
      strokeWidth="1.6"
    />
    <circle cx="102" cy="46" r="8" fill="#FFF7F9" fillOpacity="0.85" />
    <path
      d="M86 68C88 58 94 54 102 54C110 54 116 58 118 68"
      stroke="#FFF7F9"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
    {/* VS spark */}
    <circle cx="80" cy="54" r="11" fill="#1C101C" stroke="#F5CFA0" strokeWidth="1.4" />
    <text
      x="80"
      y="58"
      textAnchor="middle"
      fill="#F5CFA0"
      fontSize="9"
      fontWeight="700"
      fontFamily="Outfit, sans-serif"
    >
      OR
    </text>
  </svg>
);
