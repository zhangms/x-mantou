import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type HeroTheme = 'sky' | 'coral' | 'mint' | 'grape';
type HeroArt = 'learn' | 'blend' | 'tone' | 'quiz';

interface PageHeroProps {
  theme: HeroTheme;
  icon: IconName;
  title: string;
  subtitle: string;
  art: HeroArt;
  titleId?: string;
}

const ART: Record<HeroArt, ReactNode> = {
  learn: (
    <svg viewBox="0 0 260 160" fill="none">
      <circle cx="70" cy="60" r="40" fill="#fff" opacity="0.95" />
      <text
        x="70"
        y="74"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="42"
        fontWeight="900"
        fill="#5f43d6"
      >
        a
      </text>
      <circle cx="152" cy="42" r="28" fill="#fff3cf" />
      <text
        x="152"
        y="54"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="34"
        fontWeight="900"
        fill="#b3401f"
      >
        o
      </text>
      <circle cx="188" cy="104" r="34" fill="#ffe0ec" />
      <text
        x="188"
        y="117"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="38"
        fontWeight="900"
        fill="#c2255c"
      >
        e
      </text>
      <circle cx="104" cy="122" r="24" fill="#d6fff4" />
      <text
        x="104"
        y="132"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="30"
        fontWeight="900"
        fill="#0b7a68"
      >
        i
      </text>
      <path
        d="M224 22l3.2 7.4 7.8 3.4-7.8 3.4-3.2 7.4-3.2-7.4-7.8-3.4 7.8-3.4z"
        fill="#fff"
        opacity="0.9"
      />
      <circle cx="34" cy="120" r="6" fill="#fff" opacity="0.55" />
      <circle cx="236" cy="132" r="5" fill="#fff" opacity="0.5" />
      <circle cx="28" cy="28" r="4" fill="#fff" opacity="0.5" />
    </svg>
  ),
  blend: (
    <svg viewBox="0 0 280 160" fill="none">
      <rect x="14" y="42" width="70" height="78" rx="22" fill="#fff" opacity="0.96" />
      <text
        x="49"
        y="94"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="36"
        fontWeight="900"
        fill="#5f43d6"
      >
        b
      </text>
      <text
        x="96"
        y="90"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="28"
        fontWeight="900"
        fill="#fff"
        opacity="0.85"
      >
        +
      </text>
      <rect x="108" y="42" width="70" height="78" rx="22" fill="#fff3cf" />
      <text
        x="143"
        y="94"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="36"
        fontWeight="900"
        fill="#b3401f"
      >
        ā
      </text>
      <text
        x="188"
        y="90"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="28"
        fontWeight="900"
        fill="#fff"
        opacity="0.85"
      >
        =
      </text>
      <rect x="202" y="42" width="70" height="78" rx="22" fill="#ffe0ec" />
      <text
        x="237"
        y="92"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="32"
        fontWeight="900"
        fill="#c2255c"
      >
        bā
      </text>
      <path
        d="M40 20l2.6 6 6.4 2.8-6.4 2.8-2.6 6-2.6-6-6.4-2.8 6.4-2.8z"
        fill="#fff"
        opacity="0.85"
      />
      <circle cx="250" cy="24" r="5" fill="#fff" opacity="0.6" />
      <circle cx="150" cy="138" r="5" fill="#fff" opacity="0.5" />
      <circle cx="228" cy="140" r="3.5" fill="#fff" opacity="0.5" />
    </svg>
  ),
  tone: (
    <svg viewBox="0 0 260 160" fill="none">
      <circle cx="72" cy="80" r="52" fill="#fff" opacity="0.95" />
      <text
        x="72"
        y="94"
        textAnchor="middle"
        fontFamily="Arial Rounded MT Bold, Arial, sans-serif"
        fontSize="42"
        fontWeight="900"
        fill="#0b7a68"
      >
        mā
      </text>
      <path d="M146 32h82" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M146 66c20 0 30-10 42-22h40"
        stroke="#ffe27a"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M146 96c14 0 18 16 32 14c14-2 20-20 50-22"
        stroke="#ffd0e4"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M150 112l72 32"
        stroke="#bfeaff"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M226 70l2.6 6 6.4 2.8-6.4 2.8-2.6 6-2.6-6-6.4-2.8 6.4-2.8z"
        fill="#fff"
        opacity="0.85"
      />
      <circle cx="30" cy="30" r="5" fill="#fff" opacity="0.5" />
      <circle cx="232" cy="138" r="4" fill="#fff" opacity="0.5" />
    </svg>
  ),
  quiz: (
    <div className="hero-art-quiz">
      <span className="hero-circle">
        <Icon name="trophy" />
      </span>
      <span className="hero-dot hero-dot-1" />
      <span className="hero-dot hero-dot-2" />
      <span className="hero-dot hero-dot-3" />
      <span className="hero-dot hero-dot-4" />
    </div>
  ),
};

export function PageHero({ theme, icon, title, subtitle, art, titleId }: PageHeroProps) {
  return (
    <section className={`page-hero hero-${theme}`}>
      <span className="hero-sticker sticker-star" aria-hidden="true" />
      <span className="hero-sticker sticker-ring" aria-hidden="true" />
      <div className="hero-copy">
        <span className="hero-badge" aria-hidden="true">
          <Icon name={icon} />
        </span>
        <h2 id={titleId} className="hero-title">
          {title}
        </h2>
        <p className="hero-sub">{subtitle}</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        {ART[art]}
      </div>
      <svg className="hero-wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 38C160 78 320 6 520 30C720 54 860 12 1040 30C1220 48 1330 20 1440 34V80H0Z"
          fill="rgba(255,255,255,0.16)"
        />
      </svg>
    </section>
  );
}
