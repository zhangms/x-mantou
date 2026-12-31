import { BLENDS, PINYIN_GROUPS, type Blend } from '../data/pinyin';
import { toneVariants } from './tone';

export type QuizKind = 'tone' | 'initial' | 'final';

export interface QuizQuestion {
  kind: QuizKind;
  blend: Blend;
  options: string[];
  answer: string;
  prompt: string;
}

export const QUIZ_LENGTH = 10;

const INITIAL_POOL = PINYIN_GROUPS.find((group) => group.id === 'initials')!.items.map((item) => item.pinyin);
const FINAL_POOL = [...new Set(BLENDS.map((blend) => blend.final))];

function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function wrongChoices(correct: string, pool: readonly string[], count: number): string[] {
  const candidates = shuffle([...new Set(pool)].filter((value) => value !== correct));
  return candidates.slice(0, count);
}

function questionFor(blend: Blend, kind: QuizKind): QuizQuestion {
  if (kind === 'initial') {
    return {
      kind,
      blend,
      answer: blend.initial,
      options: shuffle([blend.initial, ...wrongChoices(blend.initial, INITIAL_POOL, 3)]),
      prompt: `“${blend.char}” 的声母是哪一个？`,
    };
  }
  if (kind === 'final') {
    return {
      kind,
      blend,
      answer: blend.final,
      options: shuffle([blend.final, ...wrongChoices(blend.final, FINAL_POOL, 3)]),
      prompt: `“${blend.char}” 的韵母是哪一个？`,
    };
  }
  return {
    kind: 'tone',
    blend,
    answer: blend.syllable,
    options: shuffle(toneVariants(blend.syllable)),
    prompt: `“${blend.char}” 的拼音是哪一个？`,
  };
}

export function buildRound(): QuizQuestion[] {
  const blends = shuffle(BLENDS).slice(0, QUIZ_LENGTH);
  const kinds: QuizKind[] = shuffle([
    'tone', 'tone', 'tone', 'tone', 'tone', 'tone', 'tone', 'tone', 'initial', 'final',
  ]);
  return blends.map((blend, index) => questionFor(blend, kinds[index]));
}
