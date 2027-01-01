import { applyTone, type ToneNumber } from '../lib/tone';

export interface ToneCard {
  id: string;
  tone: ToneNumber;
  pinyin: string;
  name: string;
  sign: string;
  shape: string;
  char: string;
  word: string;
  say: string;
  contour: string;
}

export interface ToneSet {
  id: string;
  /** Index of the matching tone-placement rule shown in the mnemonic. */
  rule: number;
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
    id: 'a',
    rule: 0,
    cards: [
      { id: 't1', tone: 1, pinyin: 'ā', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '阿', word: '阿姨', say: 'ā', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'á', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '啊', word: '啊？', say: 'á', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'ǎ', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '啊', word: '啊？', say: 'ǎ', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'à', name: '第四声', sign: 'ˋ', shape: '往下落', char: '啊', word: '啊！', say: 'à', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'tao',
    rule: 0,
    cards: [
      { id: 't1', tone: 1, pinyin: 'tāo', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '涛', word: '波涛', say: 'tāo', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'táo', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '桃', word: '桃子', say: 'táo', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'tǎo', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '讨', word: '讨论', say: 'tǎo', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'tào', name: '第四声', sign: 'ˋ', shape: '往下落', char: '套', word: '手套', say: 'tào', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'guo',
    rule: 1,
    cards: [
      { id: 't1', tone: 1, pinyin: 'guō', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '锅', word: '火锅', say: 'guō', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'guó', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '国', word: '中国', say: 'guó', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'guǒ', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '果', word: '水果', say: 'guǒ', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'guò', name: '第四声', sign: 'ˋ', shape: '往下落', char: '过', word: '过年', say: 'guò', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'wei',
    rule: 1,
    cards: [
      { id: 't1', tone: 1, pinyin: 'wēi', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '微', word: '微笑', say: 'wēi', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'wéi', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '为', word: '成为', say: 'wéi', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'wěi', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '伟', word: '伟大', say: 'wěi', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'wèi', name: '第四声', sign: 'ˋ', shape: '往下落', char: '味', word: '味道', say: 'wèi', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'liu',
    rule: 2,
    cards: [
      { id: 't1', tone: 1, pinyin: 'liū', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '溜', word: '溜冰', say: 'liū', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'liú', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '流', word: '流水', say: 'liú', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'liǔ', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '柳', word: '柳树', say: 'liǔ', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'liù', name: '第四声', sign: 'ˋ', shape: '往下落', char: '六', word: '六月', say: 'liù', contour: CONTOURS.t4 },
    ],
  },
  {
    id: 'hui',
    rule: 2,
    cards: [
      { id: 't1', tone: 1, pinyin: 'huī', name: '第一声', sign: 'ˉ', shape: '又平又长', char: '灰', word: '灰色', say: 'huī', contour: CONTOURS.t1 },
      { id: 't2', tone: 2, pinyin: 'huí', name: '第二声', sign: 'ˊ', shape: '往上扬', char: '回', word: '回家', say: 'huí', contour: CONTOURS.t2 },
      { id: 't3', tone: 3, pinyin: 'huǐ', name: '第三声', sign: 'ˇ', shape: '拐个弯', char: '悔', word: '悔改', say: 'huǐ', contour: CONTOURS.t3 },
      { id: 't4', tone: 4, pinyin: 'huì', name: '第四声', sign: 'ˋ', shape: '往下落', char: '会', word: '开会', say: 'huì', contour: CONTOURS.t4 },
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
  'ba-1': { pinyin: 'bā', say: '八', word: '八月', wordPinyin: 'bā yuè' },
  'ba-2': { pinyin: 'bá', say: '拔', word: '拔河', wordPinyin: 'bá hé' },
  'ba-3': { pinyin: 'bǎ', say: '把', word: '火把', wordPinyin: 'huǒ bǎ' },
  'ba-4': { pinyin: 'bà', say: '爸', word: '爸爸', wordPinyin: 'bà ba' },
  'mi-1': { pinyin: 'mī', say: '咪', word: '猫咪', wordPinyin: 'māo mī' },
  'mi-2': { pinyin: 'mí', say: '谜', word: '谜语', wordPinyin: 'mí yǔ' },
  'mi-3': { pinyin: 'mǐ', say: '米', word: '大米', wordPinyin: 'dà mǐ' },
  'mi-4': { pinyin: 'mì', say: '蜜', word: '蜂蜜', wordPinyin: 'fēng mì' },
};

export function randomReviewTone(): { base: 'ba' | 'mi'; tone: ToneNumber } {
  const bases: ('ba' | 'mi')[] = ['ba', 'mi'];
  const base = bases[Math.floor(Math.random() * bases.length)];
  const tone = (1 + Math.floor(Math.random() * 4)) as ToneNumber;
  return { base, tone };
}
