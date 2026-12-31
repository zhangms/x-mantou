import { useState } from 'react';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';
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

const TONES: ToneCard[] = [
  { id: 't1', pinyin: 'mā', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '妈', say: '妈', contour: 'M10 20 L90 20' },
  { id: 't2', pinyin: 'má', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '麻', say: '麻', contour: 'M10 42 L90 10' },
  { id: 't3', pinyin: 'mǎ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '马', say: '马', contour: 'M10 16 Q34 46 54 30 Q72 16 90 14' },
  { id: 't4', pinyin: 'mà', name: '第四声', sign: 'ˋ', shape: '往下落', word: '骂', say: '骂', contour: 'M10 10 L90 44' },
  { id: 't0', pinyin: 'ma', name: '轻声', sign: '·', shape: '又轻又短', word: '吗', say: '吗', contour: 'M36 28 L64 28' },
];

const RULES = [
  { title: '有 a 先找 a', examples: 'māo 猫、bān 斑' },
  { title: '没 a 找 o、e', examples: 'duō 多、hēi 黑' },
  { title: 'i、u 并排标在后', examples: 'liù 六、shuǐ 水' },
];

const PEEK_TONES = ['ā', 'á', 'ǎ', 'à'];

export function ToneSection() {
  const [playing, setPlaying] = useState<Record<string, number>>({});

  function playTone(id: string, say: string) {
    sfx.tap();
    setPlaying((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    speak(say);
  }

  return (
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
            <Illustration word="妈" />
          </span>
          <span className="group-peek-letters">
            {PEEK_TONES.map((tone) => (
              <span key={tone} className="peek-letter">
                {tone}
              </span>
            ))}
          </span>
        </span>
      </div>

      <div className="group-body">
        <ul className="tone-grid" role="list">
          {TONES.map((tone) => (
            <li key={tone.id}>
              <button
                type="button"
                className={`tone-card tone-card-${tone.id}`}
                aria-label={`${tone.name}，${tone.pinyin}，${tone.shape}，例子：${tone.word}`}
                onClick={() => playTone(tone.id, tone.say)}
              >
                <span className="tone-speaker" aria-hidden="true">
                  <Icon name="speaker" />
                </span>
                <span className="tone-pinyin">{tone.pinyin}</span>
                <span key={`contour-${tone.id}-${playing[tone.id] ?? 0}`} className="tone-contour-wrap">
                  <svg
                    className={`tone-contour${playing[tone.id] ? ' is-playing' : ''}`}
                    viewBox="0 0 100 54"
                    aria-hidden="true"
                  >
                    <path d={tone.contour} pathLength={100} />
                  </svg>
                </span>
                <span
                  key={`emoji-${tone.id}-${playing[tone.id] ?? 0}`}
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
  );
}
