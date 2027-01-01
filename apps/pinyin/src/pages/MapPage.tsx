import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GameMap } from '../components/GameMap';
import { Icon } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { LevelDialog } from '../components/LevelDialog';
import {
  findCurrentLevelIndex,
  isLevelUnlocked,
  isNextLevelUnlocked,
  LEVELS,
  REGION_TABS,
  TOTAL_LEVELS,
  type RegionTab,
} from '../lib/levels';
import { sfx } from '../lib/sfx';
import { stopSpeech, unlockSpeech } from '../lib/speech';

interface MapPageProps {
  learned: Set<string>;
  unlockAll: boolean;
  onComplete: (id: string) => void;
}

export function MapPage({ learned, unlockAll, onComplete }: MapPageProps) {
  const currentIndex = findCurrentLevelIndex(learned);
  const allCleared = currentIndex === -1;
  const currentLevel = LEVELS[currentIndex >= 0 ? currentIndex : TOTAL_LEVELS - 1];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusRequest, setFocusRequest] = useState({
    index: currentLevel.index,
    key: 0,
  });
  const [travelRequest, setTravelRequest] = useState({ from: 0, to: 0, key: 0 });
  const [visibleRegion, setVisibleRegion] = useState(currentLevel.group.id);
  const [webglFailed, setWebglFailed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const missionsRef = useRef<HTMLDivElement>(null);
  const pendingOpenRef = useRef<number | null>(null);
  const pendingTravelRef = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!missionsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!missionsRef.current?.contains(event.target as Node)) setMissionsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [missionsOpen]);

  function requestFocus(index: number) {
    setFocusRequest((previous) => ({ index, key: previous.key + 1 }));
  }

  function openLevel(index: number) {
    const level = LEVELS[index];
    if (!level) return;
    const current = findCurrentLevelIndex(learned);
    if (!unlockAll && !isLevelUnlocked(level, learned, current)) {
      sfx.tap();
      setToast(`先通过第 ${current + 1} 关才能解锁哦`);
      return;
    }
    unlockSpeech();
    stopSpeech();
    // A manual open cancels any pending next-level travel.
    pendingTravelRef.current = null;
    // First bring the map to the level's position, then open its dialog once
    // the camera has settled there.
    requestFocus(index);
    setVisibleRegion(level.group.id);
    if (webglFailed) {
      sfx.pop();
      setActiveIndex(index);
      return;
    }
    pendingOpenRef.current = index;
  }

  function openPendingLevel() {
    const index = pendingOpenRef.current;
    if (index === null) return;
    pendingOpenRef.current = null;
    sfx.pop();
    setActiveIndex(index);
  }

  function handleComplete(id: string) {
    onComplete(id);
  }

  function travelToNext(index: number) {
    const nextLevel = LEVELS[index];
    if (!nextLevel) return;
    const from = activeIndex ?? Math.max(0, index - 1);
    // Close the dialog first so the halo travel is visible on the map.
    setActiveIndex(null);
    if (webglFailed) {
      sfx.pop();
      setActiveIndex(index);
      return;
    }
    pendingOpenRef.current = null;
    pendingTravelRef.current = index;
    setTravelRequest((previous) => ({ from, to: index, key: previous.key + 1 }));
  }

  function handleTravelSettled() {
    const index = pendingTravelRef.current;
    if (index === null) return;
    pendingTravelRef.current = null;
    const level = LEVELS[index];
    if (level) setVisibleRegion(level.group.id);
    setActiveIndex(index);
  }

  function chooseRegion(tab: RegionTab) {
    const current = findCurrentLevelIndex(learned);
    let target = tab.start;
    if (current >= 0 && current >= tab.start && current <= tab.end) target = current;
    else if (current === -1 || current > tab.end) target = tab.end;
    requestFocus(target);
    setVisibleRegion(tab.group.id);
    setMissionsOpen(false);
    sfx.tap();
  }

  function jumpToCurrent() {
    requestFocus(currentLevel.index);
    setVisibleRegion(currentLevel.group.id);
    sfx.tap();
  }

  const activeLevel = activeIndex !== null ? LEVELS[activeIndex] ?? null : null;
  const activeRegionTab = REGION_TABS.find((tab) => tab.group.id === visibleRegion) ?? REGION_TABS[0];
  const activeRegionLevels = LEVELS.slice(activeRegionTab.start, activeRegionTab.end + 1);
  const activeRegionDone = activeRegionLevels.filter((level) => learned.has(level.id)).length;

  return (
    <>
      <section className="game-map" aria-label="拼音闯关地图">
        {!webglFailed ? (
          <GameMap
            levels={LEVELS}
            learned={learned}
            currentIndex={currentIndex}
            unlockAll={unlockAll}
            focusRequest={focusRequest}
            travelRequest={travelRequest}
            onLevelSelect={openLevel}
            onRegionChange={setVisibleRegion}
            onFocusSettled={openPendingLevel}
            onTravelSettled={handleTravelSettled}
            onError={() => setWebglFailed(true)}
          />
        ) : (
          <div className="map-fallback" aria-label="关卡列表">
            {REGION_TABS.map((tab) => (
              <section key={tab.group.id} className="map-fallback-region">
                <h3 style={{ color: tab.theme.color }}>{tab.group.title}</h3>
                <ul>
                  {LEVELS.slice(tab.start, tab.end + 1).map((level) => {
                    const cleared = learned.has(level.id);
                    const unlocked = unlockAll || isLevelUnlocked(level, learned, currentIndex);
                    return (
                      <li key={level.id}>
                        <button
                          type="button"
                          className={`map-fallback-level${cleared ? ' is-cleared' : ''}${level.index === currentIndex ? ' is-current' : ''}${unlocked ? '' : ' is-locked'}`}
                          aria-label={`第 ${level.index + 1} 关，${level.item.pinyin}${cleared ? '，已通关' : unlocked ? '' : '，未解锁'}`}
                          onClick={() => openLevel(level.index)}
                        >
                          <span>{level.item.pinyin}</span>
                          <small>
                            {cleared ? '★' : level.index === currentIndex ? '▶' : unlocked ? '' : '🔒'}
                          </small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        <div className="map-hud-top">
          <div className="map-missions" ref={missionsRef}>
            <button
              type="button"
              className={`map-missions-toggle${missionsOpen ? ' is-open' : ''}`}
              aria-expanded={missionsOpen}
              aria-controls="map-missions-panel"
              aria-label={`第 ${allCleared ? TOTAL_LEVELS : currentIndex + 1} / ${TOTAL_LEVELS} 关，${activeRegionTab.group.title} ${activeRegionDone}/${activeRegionLevels.length}，展开闯关任务区域`}
              onClick={() => {
                sfx.tap();
                setMissionsOpen((open) => !open);
              }}
            >
              <span className="map-missions-icon" aria-hidden="true">
                <Icon name="star" />
              </span>
              <span className="map-missions-copy">
                <span className="map-missions-level">
                  第 <strong>{allCleared ? TOTAL_LEVELS : currentIndex + 1}</strong> / {TOTAL_LEVELS} 关
                </span>
                <span className="map-missions-current">
                  <span
                    className="map-mission-dot"
                    style={{ background: activeRegionTab.theme.color }}
                    aria-hidden="true"
                  />
                  <span className="map-mission-current-name">{activeRegionTab.group.title}</span>
                  <span className="map-mission-count">
                    {activeRegionDone}/{activeRegionLevels.length}
                  </span>
                </span>
              </span>
              <Icon name="chevronDown" className="map-missions-chevron" />
            </button>

            {missionsOpen && (
              <div id="map-missions-panel" className="map-missions-panel" role="group" aria-label="选择关卡区域">
                {REGION_TABS.map((tab) => {
                  const regionLevels = LEVELS.slice(tab.start, tab.end + 1);
                  const done = regionLevels.filter((level) => learned.has(level.id)).length;
                  const total = regionLevels.length;
                  const active = visibleRegion === tab.group.id;
                  const complete = done === total;
                  return (
                    <button
                      key={tab.group.id}
                      type="button"
                      className={`map-mission${active ? ' is-active' : ''}${complete ? ' is-complete' : ''}`}
                      aria-current={active ? 'true' : undefined}
                      style={{ '--region-color': tab.theme.color } as CSSProperties}
                      onClick={() => chooseRegion(tab)}
                    >
                      <span className="map-mission-dot" aria-hidden="true" />
                      <span className="map-mission-text">
                        <span className="map-mission-name">{tab.group.title}</span>
                        <span className="map-mission-world">{tab.theme.worldName}</span>
                      </span>
                      <span className="map-mission-progress">
                        <span className="map-mission-count">
                          {done}/{total}
                        </span>
                        {complete ? (
                          <Icon name="check" className="map-mission-check" />
                        ) : (
                          <span className="map-mission-bar" aria-hidden="true">
                            <span
                              style={{
                                width: `${Math.round((done / total) * 100)}%`,
                                background: tab.theme.color,
                              }}
                            />
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            className="map-locate-button"
            onClick={jumpToCurrent}
            aria-label="回到当前"
            title="回到当前"
          >
            <Icon name="map" />
          </button>
        </div>

        {toast && (
          <div className="map-toast" role="status" aria-live="polite">
            <Icon name="lock" />
            {toast}
          </div>
        )}

        <div className="map-current-card">
          {allCleared ? (
            <>
              <div className="map-card-badge map-card-badge-complete" aria-hidden="true">
                <Icon name="trophy" />
              </div>
              <div className="map-card-copy">
                <p className="map-card-kicker">拼音小达人</p>
                <h2 className="map-card-title">全部通关啦！</h2>
                <p className="map-card-sub">
                  {TOTAL_LEVELS} 关全部点亮！可以自由复习啦。
                </p>
              </div>
              <button
                type="button"
                className="map-start-button"
                onClick={() => openLevel(currentLevel.index)}
              >
                再玩一次
                <Icon name="play" />
              </button>
            </>
          ) : (
            <>
              <div
                className="map-card-badge"
                style={{ '--region-color': currentLevel.theme.color } as CSSProperties}
              >
                <span
                  className={`map-card-pinyin${
                    currentLevel.item.pinyin.length >= 4 ? ' is-long' : ''
                  }`}
                >
                  {currentLevel.item.pinyin}
                </span>
                <span className="map-card-pic" aria-hidden="true">
                  <Illustration word={currentLevel.item.example.word} />
                </span>
              </div>
              <div className="map-card-copy">
                <p className="map-card-kicker">
                  第 {currentLevel.index + 1} 关 · {currentLevel.group.title} · {currentLevel.theme.worldName}
                </p>
                <h2 className="map-card-title">
                  {currentLevel.item.tone?.review
                    ? '声调大挑战'
                    : `认识 ${currentLevel.item.pinyin}`}
                </h2>
                <p className="map-card-sub">
                  {currentLevel.item.tone?.review ? (
                    '听一听读音，选出正确的声调'
                  ) : (
                    <>
                      例词：{currentLevel.item.example.word}
                      <span> {currentLevel.item.example.pinyin}</span>
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                className="map-start-button"
                onClick={() => openLevel(currentLevel.index)}
              >
                开始闯关
                <Icon name="arrowRight" />
              </button>
            </>
          )}
        </div>
      </section>

      {activeLevel && (
        <LevelDialog
          key={activeLevel.id}
          level={activeLevel}
          isCleared={learned.has(activeLevel.id)}
          nextUnlocked={unlockAll || isNextLevelUnlocked(activeLevel, learned)}
          allCleared={allCleared}
          onClose={() => setActiveIndex(null)}
          onComplete={handleComplete}
          onNext={travelToNext}
        />
      )}
    </>
  );
}
