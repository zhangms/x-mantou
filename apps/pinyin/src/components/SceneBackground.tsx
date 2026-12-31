export function SceneBackground() {
  return (
    <div className="scene" aria-hidden="true">
      <svg className="scene-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="scene-sun" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe27a" />
            <stop offset="1" stopColor="#ffb84d" />
          </linearGradient>
        </defs>

        <g className="scene-sun-group">
          <circle cx="1220" cy="146" r="70" fill="url(#scene-sun)" />
          <circle
            cx="1220"
            cy="146"
            r="96"
            fill="none"
            stroke="#ffd45e"
            strokeWidth="7"
            strokeDasharray="14 22"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>

        <g className="scene-rainbow" fill="none" strokeWidth="18" strokeLinecap="round">
          <path d="M60 640 A360 360 0 0 1 780 640" stroke="#ff8fb8" />
          <path d="M92 640 A328 328 0 0 1 748 640" stroke="#ffd45e" />
          <path d="M124 640 A296 296 0 0 1 716 640" stroke="#5cc8ff" />
          <path d="M156 640 A264 264 0 0 1 684 640" stroke="#3fd0b0" />
        </g>

        <g className="scene-cloud scene-cloud-1" fill="#fff">
          <ellipse cx="220" cy="110" rx="66" ry="30" />
          <ellipse cx="270" cy="92" rx="52" ry="28" />
          <ellipse cx="312" cy="112" rx="44" ry="22" />
        </g>
        <g className="scene-cloud scene-cloud-2" fill="#fff">
          <ellipse cx="1020" cy="330" rx="58" ry="26" />
          <ellipse cx="1064" cy="314" rx="46" ry="24" />
          <ellipse cx="1100" cy="332" rx="38" ry="20" />
        </g>
        <g className="scene-cloud scene-cloud-3" fill="#fff">
          <ellipse cx="520" cy="540" rx="52" ry="22" />
          <ellipse cx="558" cy="526" rx="40" ry="22" />
          <ellipse cx="590" cy="542" rx="34" ry="18" />
        </g>

        <g fill="#ffd45e">
          <path className="scene-twinkle t1" d="M140 250l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
          <path className="scene-twinkle t2" d="M940 180l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path className="scene-twinkle t3" d="M1300 430l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" />
          <path className="scene-twinkle t4" d="M330 420l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
        </g>

        <g className="scene-balloon b1">
          <ellipse cx="132" cy="720" rx="24" ry="30" fill="#ff8fb8" />
          <path d="M132 750q8 26-2 56" fill="none" stroke="#c9a6ff" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="scene-balloon b2">
          <ellipse cx="1312" cy="640" rx="20" ry="25" fill="#8ed8ff" />
          <path d="M1312 665q7 22-2 46" fill="none" stroke="#c9a6ff" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
