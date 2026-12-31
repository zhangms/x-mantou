import { useState } from 'react';
import { Icon } from '../components/Icon';
import { PageHero } from '../components/PageHero';
import { motionFor } from '../lib/motion';
import { sfx } from '../lib/sfx';
import { speak, speechSupported } from '../lib/speech';

interface ToneCard {
  id: string;
  pinyin: string;
  name: string;
  sign: string;
  shape: string;
  word: string;
  say: string;
  emoji: string;
  contour: string;
}

const TONES: ToneCard[] = [
  { id: 't1', pinyin: 'mā', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '妈', say: '妈', emoji: '👩', contour: 'M10 20 L90 20' },
  { id: 't2', pinyin: 'má', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '麻', say: '麻', emoji: '🌿', contour: 'M10 42 L90 10' },
  { id: 't3', pinyin: 'mǎ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '马', say: '马', emoji: '🐴', contour: 'M10 16 Q34 46 54 30 Q72 16 90 14' },
  { id: 't4', pinyin: 'mà', name: '第四声', sign: 'ˋ', shape: '往下落', word: '骂', say: '骂', emoji: '😠', contour: 'M10 10 L90 44' },
  { id: 't0', pinyin: 'ma', name: '轻声', sign: '·', shape: '又轻又短', word: '吗', say: '吗', emoji: '❓', contour: 'M36 28 L64 28' },
];

const RULES = [
  { title: '有 a 先找 a', examples: 'māo 猫、bān 斑' },
  { title: '没 a 找 o、e', examples: 'duō 多、hēi 黑' },
  { title: 'i、u 并排标在后', examples: 'liù 六、shuǐ 水' },
];

export function TonePage() {
  const [playing, setPlaying] = useState<Record<string, number>>({});

  function playTone(id: string, say: string) {
    sfx.tap();
    setPlaying((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    speak(say);
  }

  return (
    <>
      <PageHero
        theme="mint"
        icon="music"
        title="声调"
        subtitle="点卡片听读音 · 跟着线条画一画"
        art="tone"
      />
      {!speechSupported && (
        <p className="notice">当前浏览器不能朗读，可以看着声调的样子，跟爸爸妈妈一起读哦。</p>
      )}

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
              <svg className="tone-contour" viewBox="0 0 100 54" aria-hidden="true">
                <path d={tone.contour} />
              </svg>
              <span
                key={`${tone.id}-${playing[tone.id] ?? 0}`}
                className={`tone-emoji motion motion-${motionFor(tone.emoji)}${playing[tone.id] ? ' is-playing' : ''}`}
                aria-hidden="true"
              >
                {tone.emoji}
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
    </>
  );
}
