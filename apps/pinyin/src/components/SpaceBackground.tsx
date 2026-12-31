export function SpaceBackground() {
  return (
    <div className="scene space-scene" aria-hidden="true">
      <svg className="scene-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="space-planet" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#9bd4ff" />
            <stop offset="0.5" stopColor="#4f8dff" />
            <stop offset="1" stopColor="#2a4cc4" />
          </radialGradient>
          <radialGradient id="space-moon" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#fff6d8" />
            <stop offset="1" stopColor="#ffd98a" />
          </radialGradient>
          <linearGradient id="space-rocket-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c7d8ff" />
          </linearGradient>
        </defs>

        <g fill="#cfe2ff">
          <circle cx="120" cy="90" r="2.2" opacity="0.65" />
          <circle cx="430" cy="80" r="2.4" opacity="0.6" />
          <circle cx="780" cy="60" r="2" opacity="0.55" />
          <circle cx="1090" cy="90" r="2.6" opacity="0.65" />
          <circle cx="360" cy="430" r="2.2" opacity="0.5" />
          <circle cx="720" cy="470" r="2" opacity="0.5" />
          <circle cx="1000" cy="420" r="2.4" opacity="0.6" />
          <circle cx="1280" cy="520" r="1.8" opacity="0.45" />
          <circle cx="180" cy="600" r="1.8" opacity="0.45" />
          <circle cx="520" cy="700" r="2.2" opacity="0.5" />
          <circle cx="1120" cy="760" r="2.4" opacity="0.55" />
          <circle cx="1360" cy="690" r="1.8" opacity="0.45" />
        </g>

        <g className="space-twinkle" fill="#ffe9a8">
          <path d="M340 260l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path d="M900 130l3.4 8 8 3.4-8 3.4-3.4 8-3.4-8-8-3.4 8-3.4z" />
          <path d="M1230 610l2.8 6.4 6.4 2.8-6.4 2.8-2.8 6.4-2.8-6.4-6.4-2.8 6.4-2.8z" />
        </g>

        <g className="space-moon-group">
          <circle cx="96" cy="170" r="58" fill="url(#space-moon)" />
          <circle cx="76" cy="154" r="9" fill="#f2c86a" opacity="0.5" />
          <circle cx="118" cy="188" r="12" fill="#f2c86a" opacity="0.42" />
          <circle cx="106" cy="140" r="6" fill="#f2c86a" opacity="0.5" />
        </g>

        <g className="space-planet-group">
          <circle cx="1236" cy="486" r="82" fill="url(#space-planet)" />
          <path
            d="M1100 522c54-26 214-58 268-30"
            fill="none"
            stroke="#ffd47a"
            strokeWidth="9"
            strokeLinecap="round"
            opacity="0.55"
          />
          <ellipse
            cx="1236"
            cy="486"
            rx="132"
            ry="28"
            fill="none"
            stroke="#9bd4ff"
            strokeWidth="5"
            opacity="0.5"
            transform="rotate(-17 1236 486)"
          />
        </g>

        <g className="space-rocket-group" transform="translate(1224 706) rotate(28)">
          <path
            d="M0 -44c18 14 30 34 30 58 0 12-5 24-12 33H-18c-7-9-12-21-12-33 0-24 12-44 30-58z"
            fill="url(#space-rocket-body)"
            stroke="#8fb4ff"
            strokeWidth="3"
          />
          <circle cx="0" cy="-6" r="9" fill="#4f8dff" stroke="#eaf2ff" strokeWidth="3" />
          <path d="M-18 34l-18 24 18-4" fill="#ff8a4c" stroke="#ff8a4c" strokeWidth="3" strokeLinejoin="round" />
          <path d="M18 34l18 24-18-4" fill="#ff8a4c" stroke="#ff8a4c" strokeWidth="3" strokeLinejoin="round" />
          <path
            d="M-9 48c2 12 6 20 9 26 3-6 7-14 9-26"
            fill="none"
            stroke="#ffcf5c"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
