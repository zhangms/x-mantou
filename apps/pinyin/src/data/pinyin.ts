export type GroupTone = 'blue' | 'orange' | 'pink' | 'purple' | 'green';

export interface PinyinExample {
  word: string;
  pinyin: string;
  emoji: string;
}

export interface PinyinItem {
  id: string;
  pinyin: string;
  /** Text handed to speech synthesis so the letter is read the way it is taught. */
  say: string;
  example: PinyinExample;
}

export interface PinyinGroup {
  id: string;
  title: string;
  hint: string;
  tone: GroupTone;
  items: PinyinItem[];
}

export type BlendGroup = 'simple' | 'compound' | 'nasal' | 'umlaut';

export interface Blend {
  id: string;
  initial: string;
  final: string;
  syllable: string;
  /** Single character that reads with the syllable; used for speech and the quiz. */
  char: string;
  word: string;
  emoji: string;
  group: BlendGroup;
  note?: string;
}

/** 声母的呼读音，和韵母拼读时用。 */
export const INITIAL_SAY: Record<string, string> = {
  b: '玻',
  p: '坡',
  m: '摸',
  f: '佛',
  d: '得',
  t: '特',
  n: '讷',
  l: '勒',
  g: '哥',
  k: '科',
  h: '喝',
  j: '基',
  q: '欺',
  x: '希',
  zh: '知',
  ch: '吃',
  sh: '诗',
  r: '日',
  z: '资',
  c: '雌',
  s: '思',
  y: '衣',
  w: '乌',
};

export const PINYIN_GROUPS: PinyinGroup[] = [
  {
    id: 'simple-finals',
    title: '单韵母',
    hint: '六个单韵母，嘴巴张一张，声音又响又亮。',
    tone: 'orange',
    items: [
      { id: 'final:a', pinyin: 'a', say: '啊', example: { word: '阿姨', pinyin: 'ā yí', emoji: '👩' } },
      { id: 'final:o', pinyin: 'o', say: '喔', example: { word: '我', pinyin: 'wǒ', emoji: '🙋' } },
      { id: 'final:e', pinyin: 'e', say: '鹅', example: { word: '鹅', pinyin: 'é', emoji: '🦢' } },
      { id: 'final:i', pinyin: 'i', say: '衣', example: { word: '衣服', pinyin: 'yī fu', emoji: '👕' } },
      { id: 'final:u', pinyin: 'u', say: '乌', example: { word: '乌龟', pinyin: 'wū guī', emoji: '🐢' } },
      { id: 'final:ü', pinyin: 'ü', say: '迂', example: { word: '鱼', pinyin: 'yú', emoji: '🐟' } },
    ],
  },
  {
    id: 'initials',
    title: '声母',
    hint: '声母读得又轻又短，和韵母手拉手，就能拼成音节。',
    tone: 'blue',
    items: [
      { id: 'initial:b', pinyin: 'b', say: '玻', example: { word: '笔', pinyin: 'bǐ', emoji: '✏️' } },
      { id: 'initial:p', pinyin: 'p', say: '坡', example: { word: '苹果', pinyin: 'píng guǒ', emoji: '🍎' } },
      { id: 'initial:m', pinyin: 'm', say: '摸', example: { word: '妈妈', pinyin: 'mā ma', emoji: '👩' } },
      { id: 'initial:f', pinyin: 'f', say: '佛', example: { word: '飞机', pinyin: 'fēi jī', emoji: '✈️' } },
      { id: 'initial:d', pinyin: 'd', say: '得', example: { word: '弟弟', pinyin: 'dì di', emoji: '👦' } },
      { id: 'initial:t', pinyin: 't', say: '特', example: { word: '兔子', pinyin: 'tù zi', emoji: '🐰' } },
      { id: 'initial:n', pinyin: 'n', say: '讷', example: { word: '鸟', pinyin: 'niǎo', emoji: '🐦' } },
      { id: 'initial:l', pinyin: 'l', say: '勒', example: { word: '梨', pinyin: 'lí', emoji: '🍐' } },
      { id: 'initial:g', pinyin: 'g', say: '哥', example: { word: '狗', pinyin: 'gǒu', emoji: '🐶' } },
      { id: 'initial:k', pinyin: 'k', say: '科', example: { word: '裤子', pinyin: 'kù zi', emoji: '👖' } },
      { id: 'initial:h', pinyin: 'h', say: '喝', example: { word: '花', pinyin: 'huā', emoji: '🌸' } },
      { id: 'initial:j', pinyin: 'j', say: '基', example: { word: '鸡', pinyin: 'jī', emoji: '🐔' } },
      { id: 'initial:q', pinyin: 'q', say: '欺', example: { word: '气球', pinyin: 'qì qiú', emoji: '🎈' } },
      { id: 'initial:x', pinyin: 'x', say: '希', example: { word: '西瓜', pinyin: 'xī guā', emoji: '🍉' } },
      { id: 'initial:zh', pinyin: 'zh', say: '知', example: { word: '猪', pinyin: 'zhū', emoji: '🐷' } },
      { id: 'initial:ch', pinyin: 'ch', say: '吃', example: { word: '车', pinyin: 'chē', emoji: '🚗' } },
      { id: 'initial:sh', pinyin: 'sh', say: '诗', example: { word: '狮子', pinyin: 'shī zi', emoji: '🦁' } },
      { id: 'initial:r', pinyin: 'r', say: '日', example: { word: '热', pinyin: 'rè', emoji: '🔥' } },
      { id: 'initial:z', pinyin: 'z', say: '资', example: { word: '早上', pinyin: 'zǎo shang', emoji: '🌅' } },
      { id: 'initial:c', pinyin: 'c', say: '雌', example: { word: '草', pinyin: 'cǎo', emoji: '🌿' } },
      { id: 'initial:s', pinyin: 's', say: '思', example: { word: '伞', pinyin: 'sǎn', emoji: '☂️' } },
      { id: 'initial:y', pinyin: 'y', say: '衣', example: { word: '鸭子', pinyin: 'yā zi', emoji: '🦆' } },
      { id: 'initial:w', pinyin: 'w', say: '乌', example: { word: '蜗牛', pinyin: 'wō niú', emoji: '🐌' } },
    ],
  },
  {
    id: 'compound-finals',
    title: '复韵母',
    hint: '两个韵母靠在一起，读的时候从前面滑到后面。',
    tone: 'pink',
    items: [
      { id: 'final:ai', pinyin: 'ai', say: '哀', example: { word: '爱', pinyin: 'ài', emoji: '❤️' } },
      { id: 'final:ei', pinyin: 'ei', say: '杯', example: { word: '杯子', pinyin: 'bēi zi', emoji: '🥛' } },
      { id: 'final:ui', pinyin: 'ui', say: '水', example: { word: '水', pinyin: 'shuǐ', emoji: '💧' } },
      { id: 'final:ao', pinyin: 'ao', say: '猫', example: { word: '猫', pinyin: 'māo', emoji: '🐱' } },
      { id: 'final:ou', pinyin: 'ou', say: '手', example: { word: '手', pinyin: 'shǒu', emoji: '✋' } },
      { id: 'final:iu', pinyin: 'iu', say: '牛', example: { word: '牛', pinyin: 'niú', emoji: '🐮' } },
      { id: 'final:ie', pinyin: 'ie', say: '叶', example: { word: '叶子', pinyin: 'yè zi', emoji: '🍃' } },
      { id: 'final:üe', pinyin: 'üe', say: '月', example: { word: '月亮', pinyin: 'yuè liang', emoji: '🌙' } },
      { id: 'final:er', pinyin: 'er', say: '耳', example: { word: '耳朵', pinyin: 'ěr duo', emoji: '👂' } },
    ],
  },
  {
    id: 'nasal-finals',
    title: '鼻韵母',
    hint: '声音从鼻子里出来：前鼻韵母有 n，后鼻韵母有 ng。',
    tone: 'purple',
    items: [
      { id: 'final:an', pinyin: 'an', say: '山', example: { word: '山', pinyin: 'shān', emoji: '⛰️' } },
      { id: 'final:en', pinyin: 'en', say: '门', example: { word: '门', pinyin: 'mén', emoji: '🚪' } },
      { id: 'final:in', pinyin: 'in', say: '心', example: { word: '心', pinyin: 'xīn', emoji: '💗' } },
      { id: 'final:un', pinyin: 'un', say: '春', example: { word: '春天', pinyin: 'chūn tiān', emoji: '🌸' } },
      { id: 'final:ün', pinyin: 'ün', say: '裙', example: { word: '裙子', pinyin: 'qún zi', emoji: '👗' } },
      { id: 'final:ang', pinyin: 'ang', say: '羊', example: { word: '羊', pinyin: 'yáng', emoji: '🐑' } },
      { id: 'final:eng', pinyin: 'eng', say: '灯', example: { word: '灯', pinyin: 'dēng', emoji: '💡' } },
      { id: 'final:ing', pinyin: 'ing', say: '星', example: { word: '星星', pinyin: 'xīng xing', emoji: '⭐' } },
      { id: 'final:ong', pinyin: 'ong', say: '红', example: { word: '红色', pinyin: 'hóng sè', emoji: '🔴' } },
    ],
  },
  {
    id: 'whole-syllables',
    title: '整体认读音节',
    hint: '这 16 个音节要整体记住，直接读出来，不用拼。',
    tone: 'green',
    items: [
      { id: 'whole:zhi', pinyin: 'zhi', say: '知', example: { word: '纸', pinyin: 'zhǐ', emoji: '📄' } },
      { id: 'whole:chi', pinyin: 'chi', say: '吃', example: { word: '吃', pinyin: 'chī', emoji: '🍚' } },
      { id: 'whole:shi', pinyin: 'shi', say: '诗', example: { word: '狮子', pinyin: 'shī zi', emoji: '🦁' } },
      { id: 'whole:ri', pinyin: 'ri', say: '日', example: { word: '日', pinyin: 'rì', emoji: '☀️' } },
      { id: 'whole:zi', pinyin: 'zi', say: '资', example: { word: '字', pinyin: 'zì', emoji: '🔤' } },
      { id: 'whole:ci', pinyin: 'ci', say: '雌', example: { word: '刺猬', pinyin: 'cì wei', emoji: '🦔' } },
      { id: 'whole:si', pinyin: 'si', say: '思', example: { word: '四', pinyin: 'sì', emoji: '4️⃣' } },
      { id: 'whole:yi', pinyin: 'yi', say: '衣', example: { word: '衣服', pinyin: 'yī fu', emoji: '👕' } },
      { id: 'whole:wu', pinyin: 'wu', say: '乌', example: { word: '乌鸦', pinyin: 'wū yā', emoji: '🐦' } },
      { id: 'whole:yu', pinyin: 'yu', say: '迂', example: { word: '雨', pinyin: 'yǔ', emoji: '🌧️' } },
      { id: 'whole:ye', pinyin: 'ye', say: '耶', example: { word: '叶子', pinyin: 'yè zi', emoji: '🍃' } },
      { id: 'whole:yue', pinyin: 'yue', say: '约', example: { word: '月亮', pinyin: 'yuè liang', emoji: '🌙' } },
      { id: 'whole:yuan', pinyin: 'yuan', say: '圆', example: { word: '圆形', pinyin: 'yuán xíng', emoji: '⭕' } },
      { id: 'whole:yin', pinyin: 'yin', say: '音', example: { word: '音乐', pinyin: 'yīn yuè', emoji: '🎵' } },
      { id: 'whole:yun', pinyin: 'yun', say: '云', example: { word: '白云', pinyin: 'bái yún', emoji: '☁️' } },
      { id: 'whole:ying', pinyin: 'ying', say: '鹰', example: { word: '老鹰', pinyin: 'lǎo yīng', emoji: '🦅' } },
    ],
  },
];

export const TOTAL_ITEMS = PINYIN_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

export const BLENDS: Blend[] = [
  // 单韵母
  { id: 'b-a-1', initial: 'b', final: 'ā', syllable: 'bā', char: '八', word: '八', emoji: '8️⃣', group: 'simple' },
  { id: 'b-a-4', initial: 'b', final: 'à', syllable: 'bà', char: '爸', word: '爸爸', emoji: '👨', group: 'simple' },
  { id: 'm-a-1', initial: 'm', final: 'ā', syllable: 'mā', char: '妈', word: '妈妈', emoji: '👩', group: 'simple' },
  { id: 'm-a-3', initial: 'm', final: 'ǎ', syllable: 'mǎ', char: '马', word: '马', emoji: '🐴', group: 'simple' },
  { id: 'p-o-2', initial: 'p', final: 'ó', syllable: 'pó', char: '婆', word: '外婆', emoji: '👵', group: 'simple' },
  { id: 'd-a-4', initial: 'd', final: 'à', syllable: 'dà', char: '大', word: '大象', emoji: '🐘', group: 'simple' },
  { id: 't-u-4', initial: 't', final: 'ù', syllable: 'tù', char: '兔', word: '兔子', emoji: '🐰', group: 'simple' },
  { id: 'n-i-3', initial: 'n', final: 'ǐ', syllable: 'nǐ', char: '你', word: '你', emoji: '👋', group: 'simple' },
  { id: 'l-i-2', initial: 'l', final: 'í', syllable: 'lí', char: '梨', word: '梨', emoji: '🍐', group: 'simple' },
  { id: 'g-e-1', initial: 'g', final: 'ē', syllable: 'gē', char: '哥', word: '哥哥', emoji: '👦', group: 'simple' },
  { id: 'h-u-3', initial: 'h', final: 'ǔ', syllable: 'hǔ', char: '虎', word: '老虎', emoji: '🐯', group: 'simple' },
  { id: 'j-i-1', initial: 'j', final: 'ī', syllable: 'jī', char: '鸡', word: '公鸡', emoji: '🐔', group: 'simple' },
  { id: 'q-i-1', initial: 'q', final: 'ī', syllable: 'qī', char: '七', word: '七', emoji: '7️⃣', group: 'simple' },
  { id: 'x-i-1', initial: 'x', final: 'ī', syllable: 'xī', char: '西', word: '西瓜', emoji: '🍉', group: 'simple' },
  { id: 'zh-u-1', initial: 'zh', final: 'ū', syllable: 'zhū', char: '猪', word: '小猪', emoji: '🐷', group: 'simple' },
  { id: 'ch-e-1', initial: 'ch', final: 'ē', syllable: 'chē', char: '车', word: '汽车', emoji: '🚗', group: 'simple' },
  { id: 'sh-u-1', initial: 'sh', final: 'ū', syllable: 'shū', char: '书', word: '书本', emoji: '📖', group: 'simple' },
  { id: 'r-e-4', initial: 'r', final: 'è', syllable: 'rè', char: '热', word: '热', emoji: '🔥', group: 'simple' },
  { id: 'y-a-1', initial: 'y', final: 'ā', syllable: 'yā', char: '鸭', word: '鸭子', emoji: '🦆', group: 'simple' },
  { id: 'w-u-1', initial: 'w', final: 'ū', syllable: 'wū', char: '屋', word: '屋子', emoji: '🏠', group: 'simple' },

  // 复韵母
  { id: 'p-ao-3', initial: 'p', final: 'ǎo', syllable: 'pǎo', char: '跑', word: '跑步', emoji: '🏃', group: 'compound' },
  { id: 'm-ao-1', initial: 'm', final: 'āo', syllable: 'māo', char: '猫', word: '小猫', emoji: '🐱', group: 'compound' },
  { id: 'f-ei-1', initial: 'f', final: 'ēi', syllable: 'fēi', char: '飞', word: '飞机', emoji: '✈️', group: 'compound' },
  { id: 'd-ou-4', initial: 'd', final: 'òu', syllable: 'dòu', char: '豆', word: '豆子', emoji: '🫘', group: 'compound' },
  { id: 't-ou-2', initial: 't', final: 'óu', syllable: 'tóu', char: '头', word: '头', emoji: '👤', group: 'compound' },
  { id: 'n-iu-2', initial: 'n', final: 'iú', syllable: 'niú', char: '牛', word: '小牛', emoji: '🐮', group: 'compound' },
  { id: 'l-iu-4', initial: 'l', final: 'iù', syllable: 'liù', char: '六', word: '六', emoji: '6️⃣', group: 'compound' },
  { id: 'g-ou-3', initial: 'g', final: 'ǒu', syllable: 'gǒu', char: '狗', word: '小狗', emoji: '🐶', group: 'compound' },
  { id: 'sh-ui-3', initial: 'sh', final: 'uǐ', syllable: 'shuǐ', char: '水', word: '水', emoji: '💧', group: 'compound' },
  { id: 'x-ie-2', initial: 'x', final: 'ié', syllable: 'xié', char: '鞋', word: '鞋子', emoji: '👟', group: 'compound' },
  { id: 'q-iu-2', initial: 'q', final: 'iú', syllable: 'qiú', char: '球', word: '皮球', emoji: '⚽', group: 'compound' },
  { id: 'z-ao-3', initial: 'z', final: 'ǎo', syllable: 'zǎo', char: '早', word: '早上', emoji: '🌅', group: 'compound' },

  // 鼻韵母
  { id: 'b-an-1', initial: 'b', final: 'ān', syllable: 'bān', char: '斑', word: '斑马', emoji: '🦓', group: 'nasal' },
  { id: 'd-an-4', initial: 'd', final: 'àn', syllable: 'dàn', char: '蛋', word: '鸡蛋', emoji: '🥚', group: 'nasal' },
  { id: 'n-an-2', initial: 'n', final: 'án', syllable: 'nán', char: '男', word: '男孩', emoji: '👦', group: 'nasal' },
  { id: 'j-in-1', initial: 'j', final: 'īn', syllable: 'jīn', char: '金', word: '金币', emoji: '🪙', group: 'nasal' },
  { id: 'x-in-1', initial: 'x', final: 'īn', syllable: 'xīn', char: '心', word: '爱心', emoji: '💗', group: 'nasal' },
  { id: 'sh-an-1', initial: 'sh', final: 'ān', syllable: 'shān', char: '山', word: '大山', emoji: '⛰️', group: 'nasal' },
  { id: 'r-en-2', initial: 'r', final: 'én', syllable: 'rén', char: '人', word: '人', emoji: '🧑', group: 'nasal' },
  { id: 's-an-1', initial: 's', final: 'ān', syllable: 'sān', char: '三', word: '三', emoji: '3️⃣', group: 'nasal' },
  { id: 'y-an-2', initial: 'y', final: 'án', syllable: 'yán', char: '盐', word: '盐', emoji: '🧂', group: 'nasal' },
  { id: 'd-eng-1', initial: 'd', final: 'ēng', syllable: 'dēng', char: '灯', word: '台灯', emoji: '💡', group: 'nasal' },
  { id: 'f-eng-1', initial: 'f', final: 'ēng', syllable: 'fēng', char: '风', word: '风', emoji: '🌬️', group: 'nasal' },
  { id: 'l-eng-3', initial: 'l', final: 'ěng', syllable: 'lěng', char: '冷', word: '冷', emoji: '🥶', group: 'nasal' },
  { id: 'x-ing-1', initial: 'x', final: 'īng', syllable: 'xīng', char: '星', word: '星星', emoji: '⭐', group: 'nasal' },
  { id: 'q-ing-1', initial: 'q', final: 'īng', syllable: 'qīng', char: '青', word: '青蛙', emoji: '🐸', group: 'nasal' },
  { id: 'l-ong-2', initial: 'l', final: 'óng', syllable: 'lóng', char: '龙', word: '龙', emoji: '🐉', group: 'nasal' },
  { id: 'h-ong-2', initial: 'h', final: 'óng', syllable: 'hóng', char: '红', word: '红色', emoji: '🔴', group: 'nasal' },
  { id: 't-ang-2', initial: 't', final: 'áng', syllable: 'táng', char: '糖', word: '糖果', emoji: '🍬', group: 'nasal' },
  { id: 'sh-ang-4', initial: 'sh', final: 'àng', syllable: 'shàng', char: '上', word: '上', emoji: '⬆️', group: 'nasal' },
  { id: 'y-ang-2', initial: 'y', final: 'áng', syllable: 'yáng', char: '羊', word: '小羊', emoji: '🐑', group: 'nasal' },
  { id: 'd-ong-1', initial: 'd', final: 'ōng', syllable: 'dōng', char: '冬', word: '冬天', emoji: '❄️', group: 'nasal' },
  { id: 's-ong-4', initial: 's', final: 'òng', syllable: 'sòng', char: '送', word: '送礼', emoji: '🎁', group: 'nasal' },

  // 小 ü 规则
  {
    id: 'q-u-4',
    initial: 'q',
    final: 'ü',
    syllable: 'qù',
    char: '去',
    word: '去',
    emoji: '🚶',
    group: 'umlaut',
    note: '小 ü 见到 q，去掉两点还读 ü：q + ü → qu',
  },
  {
    id: 'x-ue-2',
    initial: 'x',
    final: 'üé',
    syllable: 'xué',
    char: '学',
    word: '学习',
    emoji: '📚',
    group: 'umlaut',
    note: '小 ü 见到 x，去掉两点还读 ü：x + üé → xué',
  },
];
