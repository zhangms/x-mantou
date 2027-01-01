import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './components/Icon';
import { Mascot } from './components/Mascot';
import { SceneBackground } from './components/SceneBackground';
import { SpaceBackground } from './components/SpaceBackground';
import { TOTAL_ITEMS } from './data/pinyin';
import {
  recordActiveSeconds,
  recordBlend,
  recordLearned,
  recordQuiz,
  recordSession,
} from './lib/metrics';
import { useProgress } from './lib/progress';
import { useSettings } from './lib/settings';
import { sfx } from './lib/sfx';
import { stopSpeech, unlockSpeech } from './lib/speech';
import { MapPage } from './pages/MapPage';
import { TonePage } from './pages/TonePage';
import { BlendPage } from './pages/BlendPage';
import { QuizPage } from './pages/QuizPage';

type ViewId = 'map' | 'tone' | 'blend' | 'quiz';
type ThemeId = 'candy' | 'space';

const THEME_KEY = 'pinyin.theme.v1';

const VIEWS: { id: ViewId; label: string; icon: IconName; pageTitle: string }[] = [
  { id: 'map', label: '闯关', icon: 'map', pageTitle: '闯关地图' },
  { id: 'tone', label: '声调', icon: 'music', pageTitle: '声调' },
  { id: 'blend', label: '拼一拼', icon: 'puzzle', pageTitle: '拼一拼' },
  { id: 'quiz', label: '练一练', icon: 'trophy', pageTitle: '练一练' },
];

export function App() {
  const [view, setView] = useState<ViewId>('map');
  // Tabs stay mounted after first visit so switching never reloads or resets them.
  const [loadedViews, setLoadedViews] = useState<Set<ViewId>>(() => new Set<ViewId>(['map']));
  const stageRefs = useRef<Partial<Record<ViewId, HTMLDivElement | null>>>({});
  const previousViewRef = useRef<ViewId>('map');
  const hasAnimatedViewRef = useRef(false);
  const { settings, updateSettings } = useSettings();
  const progress = useProgress();
  const sessionRecorded = useRef(false);
  const previousLearnedSize = useRef(progress.learned.size);
  const theme: ThemeId = settings.themeMode;

  useEffect(() => {
    if (sessionRecorded.current) return;
    sessionRecorded.current = true;
    recordSession();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') recordActiveSeconds(15);
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const previous = previousLearnedSize.current;
    if (progress.learned.size > previous) recordLearned(progress.learned.size - previous);
    previousLearnedSize.current = progress.learned.size;
  }, [progress.learned.size]);

  useEffect(() => {
    const current = VIEWS.find((item) => item.id === view)!;
    document.title = `${current.pageTitle} · 拼音小课堂`;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [view]);

  // Animate the newly shown tab in place without remounting it.
  useEffect(() => {
    const previousIndex = VIEWS.findIndex((item) => item.id === previousViewRef.current);
    const nextIndex = VIEWS.findIndex((item) => item.id === view);
    previousViewRef.current = view;
    if (!hasAnimatedViewRef.current) {
      hasAnimatedViewRef.current = true;
      return;
    }
    const stage = stageRefs.current[view];
    if (!stage) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const direction = nextIndex >= previousIndex ? 1 : -1;
    stage.animate(
      [
        { opacity: 0, transform: `translateX(${direction * 14}px) translateY(4px)` },
        { opacity: 1, transform: 'translateX(0) translateY(0)' },
      ],
      { duration: 230, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' },
    );
  }, [view]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'space' ? '#0c1230' : '#fff8ea');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage may be unavailable; the theme still applies for this session.
    }
  }, [theme]);

  useEffect(() => stopSpeech, [view]);

  // Developer-only switch: call `__pinyinUnlockAll()` in the console (no UI).
  useEffect(() => {
    type DevWindow = Window & { __pinyinUnlockAll?: (enabled?: boolean) => void };
    const devWindow = window as DevWindow;
    devWindow.__pinyinUnlockAll = (enabled) => {
      updateSettings({
        unlockAll: typeof enabled === 'boolean' ? enabled : !settings.unlockAll,
      });
    };
    return () => {
      delete devWindow.__pinyinUnlockAll;
    };
  }, [settings.unlockAll, updateSettings]);

  // Android hardware/gesture back: close dialogs, leave sub pages, then exit.
  useEffect(() => {
    type BackWindow = Window & { __pinyinHandleBack?: () => boolean };
    const backWindow = window as BackWindow;
    const handleBack = (): boolean => {
      const openDialog = document.querySelector<HTMLDialogElement>('dialog[open]');
      if (openDialog) {
        const closeButton = openDialog.querySelector<HTMLButtonElement>('.dialog-close');
        if (closeButton) closeButton.click();
        else openDialog.close();
        return true;
      }
      if (view !== 'map') {
        setView('map');
        return true;
      }
      const openPanel = document.querySelector<HTMLButtonElement>(
        '.map-missions-toggle[aria-expanded="true"]',
      );
      if (openPanel) {
        openPanel.click();
        return true;
      }
      return false;
    };
    backWindow.__pinyinHandleBack = handleBack;
    return () => {
      if (backWindow.__pinyinHandleBack === handleBack) {
        delete backWindow.__pinyinHandleBack;
      }
    };
  }, [view]);

  function toggleTheme() {
    sfx.pop();
    updateSettings({ themeMode: theme === 'candy' ? 'space' : 'candy' });
  }

  function selectView(next: ViewId) {
    unlockSpeech();
    setLoadedViews((previous) => {
      if (previous.has(next)) return previous;
      const updated = new Set(previous);
      updated.add(next);
      return updated;
    });
    setView(next);
  }

  const isSpace = theme === 'space';

  return (
    <>
      <a className="skip-link" href="#content">
        跳到主要内容
      </a>
      {isSpace ? <SpaceBackground /> : <SceneBackground />}
      <header className="app-header">
        <div className="header-row">
          <div className="brand">
            <span className="brand-mark">
              {isSpace ? <Icon name="rocket" /> : <Mascot />}
            </span>
            <div>
              <h1>拼音小课堂</h1>
              <p className="brand-sub">拼音大冒险 · 闯关 · 听读 · 拼一拼</p>
            </div>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              aria-label={isSpace ? '切换到糖果主题' : '切换到太空主题'}
              onClick={toggleTheme}
            >
              <Icon name={isSpace ? 'candy' : 'rocket'} />
              <span className="theme-toggle-label" aria-hidden="true">
                {isSpace ? '糖果' : '太空'}
              </span>
            </button>
            <div className="progress-chip">
              <Icon name="star" />
              <span className="visually-hidden">
                已学会 {progress.learned.size} 个，共 {TOTAL_ITEMS} 个
              </span>
              <span key={progress.learned.size} className="progress-count" aria-hidden="true">
                {progress.learned.size}/{TOTAL_ITEMS}
              </span>
            </div>
          </div>
        </div>
        <nav className="view-nav" aria-label="学习模块">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn${view === item.id ? ' is-active' : ''}`}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => selectView(item.id)}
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
            onClick={() => selectView(item.id)}
          >
            <span className="nav-icon" aria-hidden="true">
              <Icon name={item.icon} />
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      <main id="content" className={view === 'map' ? 'page page-map' : 'page'} tabIndex={-1}>
        {VIEWS.map((item) => {
          if (!loadedViews.has(item.id)) return null;
          const isActive = view === item.id;
          return (
            <div
              key={item.id}
              ref={(node) => {
                stageRefs.current[item.id] = node;
              }}
              className={`view-stage${item.id === 'map' ? ' view-stage-map' : ''}`}
              hidden={!isActive}
            >
              {item.id === 'map' && (
                <MapPage
                  learned={progress.learned}
                  unlockAll={settings.unlockAll}
                  onComplete={progress.markLearned}
                />
              )}
              {item.id === 'tone' && <TonePage />}
              {item.id === 'blend' && <BlendPage onBlend={() => recordBlend()} />}
              {item.id === 'quiz' && (
                <QuizPage
                  quizBest={progress.quizBest}
                  recentScores={progress.quizRecent}
                  onQuizComplete={(score, total) => {
                    progress.recordQuiz(score);
                    recordQuiz(score, total);
                  }}
                />
              )}
            </div>
          );
        })}
      </main>

    </>
  );
}
