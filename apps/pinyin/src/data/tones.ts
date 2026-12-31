import { applyTone, type ToneNumber } from '../lib/tone';

export interface ToneCard {
  id: string;
  tone: ToneNumber;
  pinyin: string;
  name: string;
  sign: string;
  shape: string;
  word: string;
  say: string;
  contour: string;
}

export interface ToneSet {
  id: string;
  cards: ToneCard[];
}

const CONTOURS = {
  t1: 'M10 20 L90 20',
  t2: 'M10 42 L90 10',
  t3: 'M10 16 Q34 46 54 30 Q72 16 90 14',
  t4: 'M10 10 L90 44',
};

export interface ToneOption {
  id: string;
  tone: ToneNumber;
  pinyin: string;
  name: string;
  sign: string;
  shape: string;
  contour: string;
}

export const TONE_META: Omit<ToneOption, 'pinyin'>[] = [
  { id: 't1', tone: 1, name: '第一声', sign: 'ˉ', shape: '又平又长', contour: CONTOURS.t1 },
  { id: 't2', tone: 2, name: '第二声', sign: 'ˊ', shape: '往上扬', contour: CONTOURS.t2 },
  { id: 't3', tone: 3, name: '第三声', sign: 'ˇ', shape: '拐个弯', contour: CONTOURS.t3 },
  { id: 't4', tone: 4, name: '第四声', sign: 'ˋ', shape: '往下落', contour: CONTOURS.t4 },
];

/** Four tone choices for a base syllable such as ba or ma. */
export function buildToneOptions(base: string): ToneOption[] {
  return TONE_META.map((meta) => ({ ...meta, pinyin: applyTone(base, meta.tone) }));
}

export const TONE_SETS: ToneSet[] = [
  {
    id: 'ma',
    cards: [
      { id: 't1', tone: 1, pinyin: 'mā', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '妈', say: '妈', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'má', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '麻', say: '麻', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'mǎ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '马', say: '马', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'mà', name: '第四声', sign: 'ˋ', shape: '往下落', word: '骂', say: '骂', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'mi',
    cards: [
      { id: 't1', tone: 1, pinyin: 'mī', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '咪', say: '咪', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'mí', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '谜', say: '谜', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'mǐ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '米', say: '米', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'mì', name: '第四声', sign: 'ˋ', shape: '往下落', word: '蜜', say: '蜜', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'hu',
    cards: [
      { id: 't1', tone: 1, pinyin: 'hū', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '呼', say: '呼', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'hú', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '湖', say: '湖', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'hǔ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '虎', say: '虎', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'hù', name: '第四声', sign: 'ˋ', shape: '往下落', word: '户', say: '户', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'qi',
    cards: [
      { id: 't1', tone: 1, pinyin: 'qī', name: '第一声', sign: 'ˉ', shape: '又平又长', word: '七', say: '七', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'qí', name: '第二声', sign: 'ˊ', shape: '往上扬', word: '旗', say: '旗', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'qǐ', name: '第三声', sign: 'ˇ', shape: '拐个弯', word: '起', say: '起', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'qì', name: '第四声', sign: 'ˋ', shape: '往下落', word: '气', say: '气', contour: CONTOURS.t4 },
    ],
  },
];

export function toneSetById(id: string): ToneSet | undefined {
  return TONE_SETS.find((set) => set.id === id);
}

export interface ToneReviewWord {
  pinyin: string;
  say: string;
  word: string;
  wordPinyin: string;
}

/** Every ba/ma tone example, used by the mixed tone challenge level. */
export const TONE_REVIEW_WORDS: Record<string, ToneReviewWord> = {
  'ba-1': { pinyin: 'bā', say: '八', word: '八', wordPinyin: 'bā' },
  'ba-2': { pinyin: 'bá', say: '拔', word: '拔', wordPinyin: 'bá' },
  'ba-3': { pinyin: 'bǎ', say: '把', word: '火把', wordPinyin: 'huǒ bǎ' },
  'ba-4': { pinyin: 'bà', say: '爸', word: '爸爸', wordPinyin: 'bà ba' },
  'ma-1': { pinyin: 'mā', say: '妈', word: '妈妈', wordPinyin: 'mā ma' },
  'ma-2': { pinyin: 'má', say: '麻', word: '麻', wordPinyin: 'má' },
  'ma-3': { pinyin: 'mǎ', say: '马', word: '马', wordPinyin: 'mǎ' },
  'ma-4': { pinyin: 'mà', say: '骂', word: '骂', wordPinyin: 'mà' },
};

export function randomReviewTone(): { base: 'ba' | 'ma'; tone: ToneNumber } {
  const bases: ('ba' | 'ma')[] = ['ba', 'ma'];
  const base = bases[Math.floor(Math.random() * bases.length)];
  const tone = (1 + Math.floor(Math.random() * 4)) as ToneNumber;
  return { base, tone };
}
