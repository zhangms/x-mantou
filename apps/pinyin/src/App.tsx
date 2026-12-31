import { useEffect, useState } from 'react';
import { Icon, type IconName } from './components/Icon';
import { Mascot } from './components/Mascot';
import { SceneBackground } from './components/SceneBackground';
import { PINYIN_GROUPS, TOTAL_ITEMS } from './data/pinyin';
import { useProgress } from './lib/progress';
import { stopSpeech } from './lib/speech';
import { LearnPage } from './pages/LearnPage';
import { BlendPage } from './pages/BlendPage';
import { TonePage } from './pages/TonePage';
import { QuizPage } from './pages/QuizPage';

type ViewId = 'learn' | 'blend' | 'tone' | 'quiz';

const VIEWS: { id: ViewId; label: string; icon: IconName; pageTitle: string }[] = [
  { id: 'learn', label: '认一认', icon: 'book', pageTitle: '认一认' },
  { id: 'blend', label: '拼一拼', icon: 'puzzle', pageTitle: '拼一拼' },
  { id: 'tone', label: '声调', icon: 'music', pageTitle: '声调' },
  { id: 'quiz', label: '练一练', icon: 'trophy', pageTitle: '练一练' },
];

export function App() {
  const [view, setView] = useState<ViewId>('learn');
  const progress = useProgress();

  useEffect(() => {
    const current = VIEWS.find((item) => item.id === view)!;
    document.title = `${current.pageTitle} · 拼音小课堂`;
  }, [view]);

  useEffect(() => stopSpeech, [view]);

  return (
    <>
      <a className="skip-link" href="#content">
        跳到主要内容
      </a>
      <SceneBackground />
      <header className="app-header">
        <div className="header-row">
          <div className="brand">
            <span className="brand-mark">
              <Mascot />
            </span>
            <div>
              <h1>拼音小课堂</h1>
              <p className="brand-sub">听一听 · 读一读 · 拼一拼</p>
            </div>
          </div>
          <div className="progress-chip">
            <Icon name="star" />
            <span className="visually-hidden">
              已学会 {progress.learned.size} 个，共 {TOTAL_ITEMS} 个
            </span>
            <span aria-hidden="true">
              {progress.learned.size}/{TOTAL_ITEMS}
            </span>
          </div>
        </div>
        <nav className="view-nav" aria-label="学习模块">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn${view === item.id ? ' is-active' : ''}`}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => setView(item.id)}
            >
              <span className="nav-icon" aria-hidden="true">
                <Icon name={item.icon} />
              </span>
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <nav className="mobile-nav" aria-label="学习模块">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn${view === item.id ? ' is-active' : ''}`}
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => setView(item.id)}
          >
            <span className="nav-icon" aria-hidden="true">
              <Icon name={item.icon} />
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      <main id="content" className="page" tabIndex={-1}>
        {view === 'learn' && (
          <LearnPage
            groups={PINYIN_GROUPS}
            learned={progress.learned}
            onToggleLearned={progress.toggleLearned}
          />
        )}
        {view === 'blend' && <BlendPage />}
        {view === 'tone' && <TonePage />}
        {view === 'quiz' && (
          <QuizPage quizBest={progress.quizBest} onQuizComplete={progress.recordQuiz} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          <Mascot className="footer-mascot" />
          每天听一听、读一读，拼音很快就会啦！
        </p>
        <svg className="footer-scene" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 92C180 42 330 42 520 86C720 130 880 42 1080 68C1230 88 1340 62 1440 76V150H0Z"
            fill="#c9f3e7"
          />
          <path
            d="M0 118C200 86 380 122 560 114C780 104 920 134 1120 110C1260 94 1360 106 1440 114V150H0Z"
            fill="#b1ecdb"
            opacity="0.85"
          />
          <g fill="#ff9ec4">
            <circle cx="210" cy="116" r="7" />
            <circle cx="227" cy="107" r="6" />
            <circle cx="244" cy="116" r="7" />
            <circle cx="1150" cy="108" r="7" />
            <circle cx="1168" cy="99" r="6" />
            <circle cx="1186" cy="108" r="7" />
          </g>
          <g fill="#ffe27a">
            <circle cx="222" cy="124" r="4" />
            <circle cx="1162" cy="116" r="4" />
            <circle cx="690" cy="126" r="5" />
            <circle cx="706" cy="120" r="4" />
          </g>
        </svg>
      </footer>
    </>
  );
}
