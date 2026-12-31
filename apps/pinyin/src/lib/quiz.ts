import { BLENDS, PINYIN_GROUPS, type Blend } from '../data/pinyin';
import { toneVariants } from './tone';

export type QuizKind = 'picture-pinyin' | 'listen-picture' | 'fill-initial' | 'fill-final';

export interface QuizOption {
  id: string;
  label: string;
  /** Word whose illustration is shown for picture options. */
  word?: string;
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

function pictureChoices(blend: Blend, count: number): QuizOption[] {
  const usedIds = new Set([blend.id]);
  const usedWords = new Set([blend.word]);
  const distractors: Blend[] = [];
  for (const candidate of shuffle(BLENDS)) {
    if (distractors.length >= count - 1) break;
    if (usedIds.has(candidate.id) || usedWords.has(candidate.word)) continue;
    usedIds.add(candidate.id);
    usedWords.add(candidate.word);
    distractors.push(candidate);
  }
  return shuffle(
    [blend, ...distractors].map((item) => ({ id: item.id, label: item.word, word: item.word })),
  );
}

function questionFor(
  blend: Blend,
  kind: QuizKind,
  optionCount: number,
  fromReview: boolean,
): QuizQuestion {
  if (kind === 'listen-picture') {
    return {
      kind,
      blend,
      answer: blend.id,
      options: pictureChoices(blend, optionCount),
      prompt: `听一听，选出“${blend.word}”的图片`,
      fromReview,
    };
  }
  if (kind === 'fill-initial') {
    return {
      kind,
      blend,
      answer: blend.initial,
      options: shuffle([blend.initial, ...wrongChoices(blend.initial, INITIAL_POOL, optionCount - 1)]).map(
        (value) => ({ id: value, label: value }),
      ),
      prompt: `“${blend.word}”缺少的声母是哪一个？`,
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
      prompt: `“${blend.word}”缺少的韵母是哪一个？`,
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
    prompt: `“${blend.word}”的拼音是哪一个？`,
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
        'listen-picture',
        'listen-picture',
        'listen-picture',
        'listen-picture',
        'fill-initial',
        'fill-final',
      ])
    : shuffle([
        'picture-pinyin',
        'picture-pinyin',
        'picture-pinyin',
        'listen-picture',
        'listen-picture',
        'listen-picture',
        'fill-initial',
        'fill-initial',
        'fill-final',
        'fill-final',
      ]);

  return chosen.map((entry, index) =>
    questionFor(entry.blend, kinds[index], optionCount, entry.fromReview),
  );
}
