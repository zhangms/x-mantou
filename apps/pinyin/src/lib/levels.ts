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
    accent: '#ff8048',
    platformTop: '#ffd9b5',
    platformSide: '#da8959',
    foliage: ['#ff9f80', '#ffd166', '#7fd4a2'],
    flowers: ['#ff6fa3', '#ffd45e', '#ffffff'],
  },
  tones: {
    groupId: 'tones',
    worldName: '音阶花园',
    color: '#e8a23a',
    accent: '#e89a2c',
    platformTop: '#ffe7b3',
    platformSide: '#d7aa62',
    foliage: ['#ffd166', '#ffb37a', '#8fd6a2'],
    flowers: ['#ff8fb8', '#ffd45e', '#ffffff'],
  },
  'initials-bpmf': {
    groupId: 'initials-bpmf',
    worldName: '积木海湾',
    color: '#4aa3ff',
    accent: '#2f8cff',
    platformTop: '#c9e7ff',
    platformSide: '#6fa5d6',
    foliage: ['#6bbcff', '#8fe0c6', '#a996ff'],
    flowers: ['#ffd45e', '#ff8fb8', '#ffffff'],
  },
  initials: {
    groupId: 'initials',
    worldName: '积木海湾',
    color: '#4aa3ff',
    accent: '#2f8cff',
    platformTop: '#c9e7ff',
    platformSide: '#6fa5d6',
    foliage: ['#6bbcff', '#8fe0c6', '#a996ff'],
    flowers: ['#ffd45e', '#ff8fb8', '#ffffff'],
  },
  'compound-finals': {
    groupId: 'compound-finals',
    worldName: '彩虹花谷',
    color: '#ff6fae',
    accent: '#ff4f9e',
    platformTop: '#ffd0e6',
    platformSide: '#d97daf',
    foliage: ['#ff8fc4', '#ffc1dc', '#b29bff'],
    flowers: ['#ffe066', '#ffffff', '#8fd3ff'],
  },
  'front-nasal-finals': {
    groupId: 'front-nasal-finals',
    worldName: '云雾山谷',
    color: '#8b6ef7',
    accent: '#7555ff',
    platformTop: '#e0d5ff',
    platformSide: '#937bd6',
    foliage: ['#a996ff', '#c9baff', '#8fd3ff'],
    flowers: ['#ffd45e', '#ff9ecb', '#ffffff'],
  },
  'back-nasal-finals': {
    groupId: 'back-nasal-finals',
    worldName: '风铃森林',
    color: '#2aa6cf',
    accent: '#1e9bc6',
    platformTop: '#c5eff7',
    platformSide: '#62afc4',
    foliage: ['#58cfe8', '#7fe0bc', '#8fc9ff'],
    flowers: ['#ffd45e', '#ff8fb8', '#ffffff'],
  },
  'whole-syllables': {
    groupId: 'whole-syllables',
    worldName: '星光城堡',
    color: '#22b287',
    accent: '#1ba57a',
    platformTop: '#c8f3dd',
    platformSide: '#69ba99',
    foliage: ['#5fdfad', '#ffd166', '#ffa9d3'],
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
