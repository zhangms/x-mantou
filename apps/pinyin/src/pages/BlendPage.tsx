import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { PageHero } from '../components/PageHero';
import { BLEND_SYLLABLES } from '../data/blendSyllables';
import { BLEND_WORDS } from '../data/blendWords';
import { INITIAL_SAY, type BlendGroup } from '../data/pinyin';
import { sfx } from '../lib/sfx';
import { speak, speakSequence, speechSupported, stopSpeech, type SpeechStep } from '../lib/speech';

const FILTERS: { id: BlendGroup | 'all'; label: string; icon?: IconName; glyph?: string }[] = [
  { id: 'simple', label: '单韵母', glyph: 'a' },
  { id: 'compound', label: '复韵母', glyph: 'ai' },
  { id: 'front-nasal', label: '前鼻韵母', glyph: 'an' },
  { id: 'back-nasal', label: '后鼻韵母', glyph: 'ang' },
  { id: 'three-part', label: '三拼音节', glyph: 'ia' },
  { id: 'umlaut', label: '小 ü 规则', glyph: 'ü' },
  { id: 'all', label: '全部音节', icon: 'star' },
];

const MEDIAL_SAY = { i: '衣', u: '乌', ü: '迂' } as const;

function listFor(filter: BlendGroup | 'all') {
  return filter === 'all'
    ? BLEND_SYLLABLES
    : BLEND_SYLLABLES.filter((blend) => blend.group === filter);
}

interface BlendPageProps {
  onBlend: () => void;
}

export function BlendPage({ onBlend }: BlendPageProps) {
  const [filter, setFilter] = useState<BlendGroup | 'all'>('simple');
  const [currentId, setCurrentId] = useState(BLEND_SYLLABLES[0].id);
  const [step, setStep] = useState<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const list = useMemo(() => listFor(filter), [filter]);
  const current = list.find((blend) => blend.id === currentId) ?? list[0];
  const currentWord = BLEND_WORDS[current.syllable] ?? current.word;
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
    const steps: SpeechStep[] = [];
    if (current.initial) {
      steps.push({
        text: INITIAL_SAY[current.initial] ?? current.initial,
        clipKey: current.initial,
        rate: 0.8,
        pauseAfter: 380,
      });
    }
    if (current.medial) {
      steps.push({
        text: MEDIAL_SAY[current.medial],
        clipKey: current.medial,
        rate: 0.75,
        pauseAfter: 340,
      });
    }
    if (current.initial || current.medial) {
      steps.push({ text: current.final, clipKey: current.final, rate: 0.6, pauseAfter: 320 });
    }
    steps.push({ text: current.syllable, clipKey: current.syllable, rate: 0.55, pauseAfter: 300 });
    stopRef.current = speakSequence(
      steps,
      (stepIndex) => setStep(stepIndex),
      () => {
        setStep(null);
        stopRef.current = null;
      },
    );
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

  const hasParts = Boolean(current.initial || current.medial);
  const initialStep = current.initial ? 0 : -1;
  let cursor = current.initial ? 1 : 0;
  const medialStep = current.medial ? cursor++ : -1;
  const finalStep = hasParts ? cursor++ : -1;
  const resultStep = cursor;
  const initialActive = initialStep >= 0 && step === initialStep;
  const medialActive = medialStep >= 0 && step === medialStep;
  const finalActive = finalStep >= 0 && step === finalStep;
  const syllableActive = step === resultStep;
  const equationParts: {
    key: string;
    className: string;
    pinyin: string;
    label: string;
    active: boolean;
  }[] = [];
  if (current.initial) {
    equationParts.push({
      key: 'initial',
      className: 'blend-part blend-part-initial',
      pinyin: current.initial,
      label: '声母',
      active: initialActive,
    });
  }
  if (current.medial) {
    equationParts.push({
      key: 'medial',
      className: 'blend-part blend-part-medial',
      pinyin: current.medial,
      label: '介母',
      active: medialActive,
    });
  }
  if (hasParts) {
    equationParts.push({
      key: 'final',
      className: 'blend-part blend-part-final',
      pinyin: current.final,
      label: '韵母',
      active: finalActive,
    });
  }
  equationParts.push({
    key: 'result',
    className: 'blend-part blend-part-result',
    pinyin: current.syllable,
    label: hasParts ? '音节' : '零声母',
    active: syllableActive,
  });
  const blendDescription = hasParts
    ? `拼读：${[current.initial, current.medial, current.final].filter(Boolean).join(' 加 ')} 等于 ${current.syllable}`
    : `零声母音节：${current.syllable}`;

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

      <section className="blend-stage" aria-label={blendDescription}>
        <div className="blend-equation" aria-hidden="true">
          {equationParts.map((part, partIndex) => (
            <Fragment key={part.key}>
              {partIndex > 0 && (
                <span className="blend-op">
                  {partIndex === equationParts.length - 1 ? '=' : '+'}
                </span>
              )}
              <div className={`${part.className}${part.active ? ' is-active' : ''}`}>
                <span className="part-pinyin">{part.pinyin}</span>
                <span className="part-label">{part.label}</span>
              </div>
            </Fragment>
          ))}
        </div>

        <div className="blend-example">
          <button
            type="button"
            className="blend-picture dialog-picture"
            aria-label={`点一点，听${currentWord}`}
            onClick={() => {
              sfx.tap();
              speak(currentWord);
            }}
          >
            <span className="dialog-emoji">
              <Illustration word={current.char} asTile />
            </span>
          </button>
          <p className="dialog-example blend-word-example">
            <strong>{currentWord}</strong>
            <span>{current.syllable}</span>
            <button
              type="button"
              className="example-speaker"
              aria-label={`听一听 ${currentWord}`}
              onClick={() => {
                sfx.tap();
                speak(currentWord);
              }}
            >
              <Icon name="speaker" />
            </button>
          </p>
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
                aria-label={`${blend.syllable}，${BLEND_WORDS[blend.syllable] ?? blend.word}`}
                onClick={() => chooseBlend(blend.id)}
              >
                <span className="blend-tile-word" aria-hidden="true">
                  {BLEND_WORDS[blend.syllable] ?? blend.word}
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
