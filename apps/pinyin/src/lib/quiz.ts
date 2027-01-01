import { BLENDS, PINYIN_GROUPS, type Blend } from '../data/pinyin';
import { toneVariants } from './tone';

export type QuizKind = 'picture-pinyin' | 'fill-initial' | 'fill-final';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  kind: QuizKind;
  blend: Blend;
  options: QuizOption[];
  answer: string;
  prompt: string;
  fromReview: boolean;
}

export const QUIZ_LENGTH = 10;

const INITIAL_POOL = PINYIN_GROUPS.filter(
  (group) => group.id === 'initials' || group.id === 'initials-bpmf',
).flatMap((group) => group.items.map((item) => item.pinyin));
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

function questionFor(
  blend: Blend,
  kind: QuizKind,
  optionCount: number,
  fromReview: boolean,
): QuizQuestion {
  if (kind === 'fill-initial') {
    return {
      kind,
      blend,
      answer: blend.initial,
      options: shuffle([blend.initial, ...wrongChoices(blend.initial, INITIAL_POOL, optionCount - 1)]).map(
        (value) => ({ id: value, label: value }),
      ),
      prompt: `“${blend.char}”缺少的声母是哪一个？`,
      fromReview,
    };
  }
  if (kind === 'fill-final') {
    return {
      kind,
      blend,
      answer: blend.final,
      options: shuffle([blend.final, ...wrongChoices(blend.final, FINAL_POOL, optionCount - 1)]).map(
        (value) => ({ id: value, label: value }),
      ),
      prompt: `“${blend.char}”缺少的韵母是哪一个？`,
      fromReview,
    };
  }
  return {
    kind: 'picture-pinyin',
    blend,
    answer: blend.syllable,
    options: shuffle([
      blend.syllable,
      ...wrongChoices(blend.syllable, toneVariants(blend.syllable), optionCount - 1),
    ]).map((value) => ({ id: value, label: value })),
    prompt: `“${blend.char}”的拼音是哪一个？`,
    fromReview,
  };
}

export interface BuildRoundOptions {
  reviewIds?: string[];
  easy?: boolean;
}

export function buildRound({ reviewIds = [], easy = false }: BuildRoundOptions = {}): QuizQuestion[] {
  const optionCount = easy ? 3 : 4;

  const reviewBlends: Blend[] = [];
  const seenReview = new Set<string>();
  for (const id of reviewIds) {
    if (seenReview.has(id)) continue;
    const blend = BLENDS.find((item) => item.id === id);
    if (!blend) continue;
    seenReview.add(id);
    reviewBlends.push(blend);
    if (reviewBlends.length >= 4) break;
  }

  const chosen: { blend: Blend; fromReview: boolean }[] = reviewBlends.map((blend) => ({
    blend,
    fromReview: true,
  }));
  const pool = shuffle(BLENDS.filter((blend) => !seenReview.has(blend.id)));
  for (const blend of pool) {
    if (chosen.length >= QUIZ_LENGTH) break;
    chosen.push({ blend, fromReview: false });
  }

  const kinds: QuizKind[] = easy
    ? shuffle([
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'fill-initial',
        'fill-initial',
        'fill-final',
        'fill-final',
      ])
    : shuffle([
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'fill-initial',
        'fill-initial',
        'fill-initial',
        'fill-final',
        'fill-final',
        'fill-final',
        'picture-pinyin',
      ]);

  return chosen.map((entry, index) =>
    questionFor(entry.blend, kinds[index], optionCount, entry.fromReview),
  );
}
