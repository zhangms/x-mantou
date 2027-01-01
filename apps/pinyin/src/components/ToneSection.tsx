import { useEffect, useRef, useState } from 'react';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { CARD_SPEAK_DELAY_MS, speak } from '../lib/speech';
import { Icon } from './Icon';
import { Illustration } from './Illustration';
import { TONE_SETS, type ToneCard } from '../data/tones';

const RULES = [
  {
    title: '有 a 先找 a',
    examples: [
      { pinyin: 'tāo', word: '涛' },
      { pinyin: 'tào', word: '套' },
    ],
  },
  {
    title: '没 a 找 o、e',
    examples: [
      { pinyin: 'guō', word: '锅' },
      { pinyin: 'wēi', word: '微' },
    ],
  },
  {
    title: 'i、u 并排标在后',
    examples: [
      { pinyin: 'liù', word: '六' },
      { pinyin: 'huì', word: '会' },
    ],
  },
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

  function playToneWord(tone: ToneCard) {
    clearPendingSpeak();
    setMotionTick((tick) => tick + 1);
    sfx.tap();
    speak(tone.word);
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
            <Illustration word={currentSet.cards[0].char} />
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
                  className={`tone-emoji motion motion-${motionForWord(tone.char)}${playing[tone.id] ? ' is-playing' : ''}`}
                  aria-hidden="true"
                >
                  <Illustration word={tone.char} />
                </span>
                <span className="tone-name" aria-hidden="true">
                  {tone.name}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <details className="parent-notes" open>
          <summary>
            <Icon name="book" className="summary-icon" />
            给爸爸妈妈的标调口诀
          </summary>
          <ol className="rule-list" role="list">
            {RULES.map((rule, ruleIndex) => (
              <li key={rule.title} className={currentSet.rule === ruleIndex ? 'is-active' : undefined}>
                <strong>{rule.title}</strong>
                <div className="rule-examples">
                  {rule.examples.map((example) => (
                    <button
                      key={example.pinyin}
                      type="button"
                      className="rule-example"
                      aria-label={`听一听 ${example.pinyin}，${example.word}`}
                      onClick={() => {
                        sfx.tap();
                        speak(example.word, undefined, example.pinyin);
                      }}
                    >
                      <span className="rule-example-pinyin">{example.pinyin}</span>
                      <span className="rule-example-word">{example.word}</span>
                    </button>
                  ))}
                </div>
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
              onClick={() => playToneWord(selectedTone)}
            >
              <span
                key={`dialog-pic-${selectedTone.id}-${motionTick}`}
                className={`dialog-emoji motion motion-${motionForWord(selectedTone.char)} is-playing`}
                aria-hidden="true"
              >
                <Illustration word={selectedTone.char} />
              </span>
            </button>
            <p className="dialog-example">
              <strong>{selectedTone.word}</strong>
              <span>{selectedTone.pinyin}</span>
              <button
                type="button"
                className="example-speaker"
                aria-label={`听一听 ${selectedTone.word}`}
                onClick={() => playToneWord(selectedTone)}
              >
                <Icon name="speaker" />
              </button>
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
