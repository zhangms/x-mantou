import { useEffect, useRef, useState } from 'react';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { CARD_SPEAK_DELAY_MS, speak } from '../lib/speech';
import { Icon } from './Icon';
import { Illustration } from './Illustration';

interface ToneCard {
  id: string;
  pinyin: string;
  name: string;
  sign: string;
  shape: string;
  word: string;
  say: string;
  contour: string;
}

interface ToneSet {
  id: string;
  cards: ToneCard[];
}

const CONTOURS = {
  t1: 'M10 20 L90 20',
  t2: 'M10 42 L90 10',
  t3: 'M10 16 Q34 46 54 30 Q72 16 90 14',
  t4: 'M10 10 L90 44',
};

const TONE_SETS: ToneSet[] = [
  {
    id: 'ma',
    cards: [
      { id: 't1', pinyin: 'mā', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '妈', say: '妈', contour: CONTOURS.t1 },
      { id: 't2', pinyin: 'má', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '麻', say: '麻', contour: CONTOURS.t2 },
      { id: 't3', pinyin: 'mǎ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '马', say: '马', contour: CONTOURS.t3 },
      { id: 't4', pinyin: 'mà', name: '第四声', sign: 'ˋ', shape: '往下落', word: '骂', say: '骂', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'mi',
    cards: [
      { id: 't1', pinyin: 'mī', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '咪', say: '咪', contour: CONTOURS.t1 },
      { id: 't2', pinyin: 'mí', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '谜', say: '谜', contour: CONTOURS.t2 },
      { id: 't3', pinyin: 'mǐ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '米', say: '米', contour: CONTOURS.t3 },
      { id: 't4', pinyin: 'mì', name: '第四声', sign: 'ˋ', shape: '往下落', word: '蜜', say: '蜜', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'hu',
    cards: [
      { id: 't1', pinyin: 'hū', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '呼', say: '呼', contour: CONTOURS.t1 },
      { id: 't2', pinyin: 'hú', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '湖', say: '湖', contour: CONTOURS.t2 },
      { id: 't3', pinyin: 'hǔ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '虎', say: '虎', contour: CONTOURS.t3 },
      { id: 't4', pinyin: 'hù', name: '第四声', sign: 'ˋ', shape: '往下落', word: '户', say: '户', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'qi',
    cards: [
      { id: 't1', pinyin: 'qī', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '七', say: '七', contour: CONTOURS.t1 },
      { id: 't2', pinyin: 'qí', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '旗', say: '旗', contour: CONTOURS.t2 },
      { id: 't3', pinyin: 'qǐ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '起', say: '起', contour: CONTOURS.t3 },
      { id: 't4', pinyin: 'qì', name: '第四声', sign: 'ˋ', shape: '往下落', word: '气', say: '气', contour: CONTOURS.t4 },
    ],
  },
];

const RULES = [
  { title: '有 a 先找 a', examples: 'māo 猫、bān 斑' },
  { title: '没 a 找 o、e', examples: 'duō 多、hēi 黑' },
  { title: 'i、u 并排标在后', examples: 'liù 六、shuǐ 水' },
];

export function ToneSection() {
  const [setId, setSetId] = useState(TONE_SETS[0].id);
  const [playing, setPlaying] = useState<Record<string, number>>({});
  const [selectedTone, setSelectedTone] = useState<ToneCard | null>(null);
  const [dialogTick, setDialogTick] = useState(0);
  const [motionTick, setMotionTick] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const speakTimerRef = useRef<number | null>(null);
  const currentSet = TONE_SETS.find((set) => set.id === setId) ?? TONE_SETS[0];

  function clearPendingSpeak() {
    if (speakTimerRef.current === null) return;
    window.clearTimeout(speakTimerRef.current);
    speakTimerRef.current = null;
  }

  useEffect(() => clearPendingSpeak, []);

  function chooseSet(id: string) {
    sfx.tap();
    setSetId(id);
    setPlaying({});
  }

  function replayTone(tone: ToneCard) {
    sfx.tap();
    setPlaying((prev) => ({ ...prev, [tone.id]: (prev[tone.id] ?? 0) + 1 }));
    setDialogTick((tick) => tick + 1);
    speak(tone.say);
  }

  function openTone(tone: ToneCard) {
    clearPendingSpeak();
    setSelectedTone(tone);
    setPlaying((prev) => ({ ...prev, [tone.id]: (prev[tone.id] ?? 0) + 1 }));
    setDialogTick((tick) => tick + 1);
    speakTimerRef.current = window.setTimeout(() => {
      speakTimerRef.current = null;
      speak(tone.say);
    }, CARD_SPEAK_DELAY_MS);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function closeDialog() {
    clearPendingSpeak();
    dialogRef.current?.close();
  }

  return (
    <>
      <section
        id="group-panel-tone"
        className="group tone-group tone-green"
        aria-labelledby="tone-group-title"
      >
      <div className="group-head">
        <h3 id="tone-group-title" className="group-title">
          <span className="group-title-text">声调</span>
        </h3>
        <span className="group-peek" aria-hidden="true">
          <span className="group-peek-pic">
            <Illustration word={currentSet.cards[0].word} />
          </span>
          <span className="group-peek-letters">
            {currentSet.cards.map((tone) => (
              <span key={tone.id} className="peek-letter">
                {tone.pinyin}
              </span>
            ))}
          </span>
        </span>
      </div>

      <div className="group-body">
        <div className="filter-row tone-sets" role="group" aria-label="换一组声母韵母">
          {TONE_SETS.map((set) => (
            <button
              key={set.id}
              type="button"
              className="chip"
              aria-pressed={setId === set.id}
              aria-label={`${set.id} 四声`}
              onClick={() => chooseSet(set.id)}
            >
              <span aria-hidden="true">{set.id}</span>
            </button>
          ))}
        </div>

        <ul className="tone-grid" role="list">
          {currentSet.cards.map((tone) => (
            <li key={`${setId}-${tone.id}`}>
              <button
                type="button"
                className={`tone-card tone-card-${tone.id}`}
                aria-label={`${tone.name}，${tone.pinyin}，${tone.shape}，例子：${tone.word}`}
                onClick={() => openTone(tone)}
              >
                <span className="tone-pinyin">{tone.pinyin}</span>
                <span key={`contour-${setId}-${tone.id}-${playing[tone.id] ?? 0}`} className="tone-contour-wrap">
                  <svg
                    className={`tone-contour${playing[tone.id] ? ' is-playing' : ''}`}
                    viewBox="0 0 100 54"
                    aria-hidden="true"
                  >
                    <path d={tone.contour} pathLength={100} />
                  </svg>
                </span>
                <span
                  key={`emoji-${setId}-${tone.id}-${playing[tone.id] ?? 0}`}
                  className={`tone-emoji motion motion-${motionForWord(tone.word)}${playing[tone.id] ? ' is-playing' : ''}`}
                  aria-hidden="true"
                >
                  <Illustration word={tone.word} />
                </span>
                <span className="tone-name" aria-hidden="true">
                  {tone.name}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <details className="parent-notes">
          <summary>
            <Icon name="book" className="summary-icon" />
            给爸爸妈妈的标调口诀
          </summary>
          <ol className="rule-list" role="list">
            {RULES.map((rule) => (
              <li key={rule.title}>
                <strong>{rule.title}</strong>
                <span>{rule.examples}</span>
              </li>
            ))}
          </ol>
        </details>
      </div>
      </section>

      <dialog
        ref={dialogRef}
        className="learn-dialog tone-dialog tone-green"
        aria-labelledby="tone-dialog-title"
        onClose={() => {
          clearPendingSpeak();
          setSelectedTone(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        {selectedTone && (
          <div className="dialog-body">
            <button type="button" className="dialog-close" onClick={closeDialog} aria-label="关闭">
              <Icon name="close" />
            </button>
            <h2 id="tone-dialog-title" className="dialog-label">
              声调 · {selectedTone.name}
            </h2>
            <p className="dialog-pinyin">{selectedTone.pinyin}</p>
            <div className={`tone-dialog-contour tone-card-${selectedTone.id}`}>
              <span className="tone-dialog-shape">{selectedTone.name} · {selectedTone.shape}</span>
              <span
                key={`dialog-contour-${selectedTone.id}-${dialogTick}`}
                className="tone-contour-wrap"
              >
                <svg
                  className="tone-contour is-playing"
                  viewBox="0 0 100 54"
                  aria-hidden="true"
                >
                  <path d={selectedTone.contour} pathLength={100} />
                </svg>
              </span>
            </div>
            <button
              type="button"
              className="dialog-picture"
              aria-label={`点一点，听${selectedTone.word}`}
              onClick={() => {
                clearPendingSpeak();
                setMotionTick((tick) => tick + 1);
                sfx.tap();
                speak(selectedTone.say);
              }}
            >
              <span
                key={`dialog-pic-${selectedTone.id}-${motionTick}`}
                className={`dialog-emoji motion motion-${motionForWord(selectedTone.word)} is-playing`}
                aria-hidden="true"
              >
                <Illustration word={selectedTone.word} />
              </span>
              <span className="dialog-picture-badge" aria-hidden="true">
                <Icon name="speaker" />
              </span>
            </button>
            <p className="dialog-example">
              <strong>{selectedTone.word}</strong>
              <span>{selectedTone.pinyin}</span>
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="icon-action icon-action-primary icon-action-xl"
                aria-label={`听一听 ${selectedTone.pinyin}`}
                onClick={() => {
                  clearPendingSpeak();
                  replayTone(selectedTone);
                }}
              >
                <Icon name="speaker" className="icon-glyph" />
                <span className="icon-caption" aria-hidden="true">
                  听一听
                </span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
