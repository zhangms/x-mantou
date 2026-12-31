import { PINYIN_GROUPS, type GroupTone, type PinyinGroup, type PinyinItem } from '../data/pinyin';

export interface RegionTheme {
  groupId: string;
  worldName: string;
  color: string;
  accent: string;
  platformTop: string;
  platformSide: string;
  foliage: string[];
  flowers: string[];
}

export const REGION_THEMES: Record<string, RegionTheme> = {
  'simple-finals': {
    groupId: 'simple-finals',
    worldName: '暖暖草原',
    color: '#ff9a63',
    accent: '#ff8a5b',
    platformTop: '#ffe6d3',
    platformSide: '#e3a077',
    foliage: ['#ffb199', '#ffd166', '#8ed6a8'],
    flowers: ['#ff8fb8', '#ffd45e', '#ffffff'],
  },
  initials: {
    groupId: 'initials',
    worldName: '积木海湾',
    color: '#4aa3ff',
    accent: '#3f8cff',
    platformTop: '#e0f0ff',
    platformSide: '#8ab9e4',
    foliage: ['#7fc8ff', '#9be3c8', '#b7a4ff'],
    flowers: ['#ffd45e', '#ff8fb8', '#ffffff'],
  },
  'compound-finals': {
    groupId: 'compound-finals',
    worldName: '彩虹花谷',
    color: '#ff6fae',
    accent: '#ff5f9e',
    platformTop: '#ffe2ef',
    platformSide: '#de8eb6',
    foliage: ['#ff9ecb', '#ffc7e0', '#b7a4ff'],
    flowers: ['#ffd45e', '#ffffff', '#8fd3ff'],
  },
  'front-nasal-finals': {
    groupId: 'front-nasal-finals',
    worldName: '云雾山谷',
    color: '#8b6ef7',
    accent: '#7c5cff',
    platformTop: '#ebe3ff',
    platformSide: '#a08bd9',
    foliage: ['#b7a4ff', '#d4c4ff', '#8fd3ff'],
    flowers: ['#ffd45e', '#ff9ecb', '#ffffff'],
  },
  'back-nasal-finals': {
    groupId: 'back-nasal-finals',
    worldName: '风铃森林',
    color: '#2aa6cf',
    accent: '#259ec6',
    platformTop: '#dcf4ff',
    platformSide: '#7fbfd4',
    foliage: ['#72d6e8', '#8ee3c1', '#9bd2ff'],
    flowers: ['#ffd45e', '#ff8fb8', '#ffffff'],
  },
  'whole-syllables': {
    groupId: 'whole-syllables',
    worldName: '星光城堡',
    color: '#22b287',
    accent: '#1fa87e',
    platformTop: '#dbf7e9',
    platformSide: '#7dc9ac',
    foliage: ['#6fe0b2', '#ffd166', '#ffb7d9'],
    flowers: ['#ffd45e', '#ffffff', '#8fd3ff'],
  },
};

export interface LevelDef {
  id: string;
  index: number;
  item: PinyinItem;
  group: PinyinGroup;
  theme: RegionTheme;
}

export const LEVELS: LevelDef[] = PINYIN_GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    id: item.id,
    item,
    group,
    theme: REGION_THEMES[group.id],
  })),
).map((entry, index) => ({ ...entry, index }));

export interface RegionTab {
  group: PinyinGroup;
  theme: RegionTheme;
  start: number;
  end: number;
}

export const REGION_TABS: RegionTab[] = PINYIN_GROUPS.map((group) => {
  const levels = LEVELS.filter((level) => level.group.id === group.id);
  return {
    group,
    theme: REGION_THEMES[group.id],
    start: levels[0].index,
    end: levels[levels.length - 1].index,
  };
});

export const TOTAL_LEVELS = LEVELS.length;

/** First level the child has not cleared yet, or -1 when every level is cleared. */
export function findCurrentLevelIndex(learned: Set<string>): number {
  return LEVELS.findIndex((level) => !learned.has(level.id));
}

export function isLevelUnlocked(
  level: LevelDef,
  learned: Set<string>,
  currentIndex = findCurrentLevelIndex(learned),
): boolean {
  if (learned.has(level.id)) return true;
  if (currentIndex === -1) return true;
  return level.index <= currentIndex;
}

/** Whether the next level will be playable once this level is completed. */
export function isNextLevelUnlocked(level: LevelDef, learned: Set<string>): boolean {
  const next = LEVELS[level.index + 1];
  if (!next) return false;
  const learnedAfter = new Set(learned);
  learnedAfter.add(level.id);
  return isLevelUnlocked(next, learnedAfter, findCurrentLevelIndex(learnedAfter));
}

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Three pinyin choices for the level challenge, always containing the answer. */
export function buildLevelOptions(level: LevelDef): string[] {
  const sameGroup = level.group.items
    .filter((item) => item.id !== level.id)
    .map((item) => item.pinyin);
  const pool =
    sameGroup.length >= 2
      ? sameGroup
      : LEVELS.filter((item) => item.id !== level.id).map((item) => item.item.pinyin);
  const distractors = shuffle([...new Set(pool)]).slice(0, 2);
  return shuffle([level.item.pinyin, ...distractors]);
}

export type { GroupTone };
