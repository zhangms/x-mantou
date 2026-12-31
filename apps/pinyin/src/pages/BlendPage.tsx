import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { PageHero } from '../components/PageHero';
import { BLENDS, INITIAL_SAY, type BlendGroup } from '../data/pinyin';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { speak, speakSequence, speechSupported, stopSpeech } from '../lib/speech';

const FILTERS: { id: BlendGroup | 'all'; label: string; icon?: IconName; glyph?: string }[] = [
  { id: 'simple', label: '单韵母', glyph: 'a' },
  { id: 'compound', label: '复韵母', glyph: 'ai' },
  { id: 'front-nasal', label: '前鼻韵母', glyph: 'an' },
  { id: 'back-nasal', label: '后鼻韵母', glyph: 'ang' },
  { id: 'umlaut', label: '小 ü 规则', glyph: 'ü' },
  { id: 'all', label: '全部音节', icon: 'star' },
];

function listFor(filter: BlendGroup | 'all') {
  return filter === 'all' ? BLENDS : BLENDS.filter((blend) => blend.group === filter);
}

interface BlendPageProps {
  onBlend: () => void;
}

export function BlendPage({ onBlend }: BlendPageProps) {
  const [filter, setFilter] = useState<BlendGroup | 'all'>('simple');
  const [currentId, setCurrentId] = useState(BLENDS[0].id);
  const [step, setStep] = useState<number | null>(null);
  const [motionTick, setMotionTick] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);

  const list = useMemo(() => listFor(filter), [filter]);
  const current = list.find((blend) => blend.id === currentId) ?? list[0];
  const index = list.indexOf(current);

  useEffect(() => stopSpeech, []);

  useEffect(() => {
    stopRef.current?.();
    stopRef.current = null;
    setStep(null);
  }, [current.id]);

  function chooseFilter(next: BlendGroup | 'all') {
    sfx.tap();
    setFilter(next);
    const nextList = listFor(next);
    if (!nextList.some((blend) => blend.id === current.id)) {
      setCurrentId(nextList[0].id);
    }
  }

  function move(delta: number) {
    sfx.tap();
    const next = list[(index + delta + list.length) % list.length];
    setCurrentId(next.id);
  }

  function playBlend() {
    stopRef.current?.();
    stopRef.current = null;
    sfx.pop();
    onBlend();
    const initialSay = INITIAL_SAY[current.initial] ?? current.initial;
    stopRef.current = speakSequence(
      [
        { text: initialSay, clipKey: current.initial, rate: 0.8, pauseAfter: 380 },
        { text: current.final, clipKey: current.final, rate: 0.6, pauseAfter: 320 },
        { text: current.char, rate: 0.55, pauseAfter: 300 },
      ],
      (stepIndex) => setStep(stepIndex),
      () => {
        setStep(null);
        stopRef.current = null;
      },
    );
  }

  function playWord() {
    stopRef.current?.();
    stopRef.current = null;
    setStep(null);
    setMotionTick((tick) => tick + 1);
    sfx.tap();
    speak(current.word);
  }

  function chooseBlend(id: string) {
    const next = list.find((blend) => blend.id === id);
    if (!next) return;
    stopRef.current?.();
    stopRef.current = null;
    setStep(null);
    setCurrentId(id);
    sfx.tap();
  }

  const initialActive = step === 0;
  const finalActive = step === 1 || step === 2;
  const syllableActive = step === 2;

  return (
    <>
      <PageHero
        theme="coral"
        icon="puzzle"
        title="拼一拼"
        art="blend"
      />
      {!speechSupported && (
        <p className="notice">当前浏览器不能朗读，可以看着拼音，自己大声拼一拼哦。</p>
      )}

      <div className="filter-row" role="group" aria-label="按韵母分类">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            aria-pressed={filter === item.id}
            aria-label={item.label}
            onClick={() => chooseFilter(item.id)}
          >
            {item.icon ? (
              <Icon name={item.icon} className="chip-icon" />
            ) : (
              <span aria-hidden="true">{item.glyph}</span>
            )}
          </button>
        ))}
      </div>

      <section
        className="blend-stage"
        aria-label={`拼读：${current.initial} 加 ${current.final} 等于 ${current.syllable}`}
      >
        <div className="blend-equation" aria-hidden="true">
          <div className={`blend-part blend-part-initial${initialActive ? ' is-active' : ''}`}>
            <span className="part-pinyin">{current.initial}</span>
            <span className="part-label">声母</span>
          </div>
          <span className="blend-op">+</span>
          <div className={`blend-part blend-part-final${finalActive ? ' is-active' : ''}`}>
            <span className="part-pinyin">{current.final}</span>
            <span className="part-label">韵母</span>
          </div>
          <span className="blend-op">=</span>
          <div className={`blend-part blend-part-result${syllableActive ? ' is-active' : ''}`}>
            <span className="part-pinyin">{current.syllable}</span>
            <span className="part-label">音节</span>
          </div>
        </div>

        <div className="blend-word">
          <button
            type="button"
            className="blend-picture"
            aria-label={`听词语：${current.word}`}
            onClick={playWord}
          >
            <span
              key={`${current.id}-${motionTick}`}
              className={`blend-emoji motion motion-${motionForWord(current.word)} is-playing`}
              aria-hidden="true"
            >
              <Illustration word={current.word} />
            </span>
            <span className="blend-picture-badge" aria-hidden="true">
              <Icon name="speaker" />
            </span>
          </button>
        </div>

        {current.note && <p className="blend-note">{current.note}</p>}

        <div className="blend-controls">
          <button
            type="button"
            className="icon-action icon-action-primary icon-action-xl"
            aria-label="拼一拼（听读音）"
            onClick={playBlend}
          >
            <Icon name="play" className="icon-glyph" />
            <span className="icon-caption" aria-hidden="true">
              拼一拼
            </span>
          </button>
        </div>

        <div className="blend-pager">
          <button
            type="button"
            className="icon-action blend-arrow"
            aria-label="上一个音节"
            onClick={() => move(-1)}
          >
            <Icon name="arrowLeft" className="icon-glyph" />
          </button>
          <span className="pager-count">
            {index + 1} / {list.length}
          </span>
          <button
            type="button"
            className="icon-action blend-arrow"
            aria-label="下一个音节"
            onClick={() => move(1)}
          >
            <Icon name="arrowRight" className="icon-glyph" />
          </button>
        </div>
      </section>

      <section className="blend-picker" aria-label="选一选">
        <h3 className="visually-hidden">选一选</h3>
        <ul className="blend-list" role="list">
          {list.map((blend) => (
            <li key={blend.id}>
              <button
                type="button"
                className={`blend-tile${blend.id === current.id ? ' is-current' : ''}`}
                aria-current={blend.id === current.id ? 'true' : undefined}
                aria-label={`${blend.syllable}，${blend.word}`}
                onClick={() => chooseBlend(blend.id)}
              >
                <span className="blend-tile-pic" aria-hidden="true">
                  <Illustration word={blend.word} />
                </span>
                <span className="blend-tile-syllable" aria-hidden="true">
                  {blend.syllable}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
