export type MotionKind =
  | 'swim'
  | 'fly'
  | 'flutter'
  | 'hop'
  | 'waddle'
  | 'drive'
  | 'crawl'
  | 'spin'
  | 'sway'
  | 'bounce'
  | 'roar'
  | 'float'
  | 'wiggle'
  | 'flip'
  | 'gallop'
  | 'swoop'
  | 'roll'
  | 'wave'
  | 'shake'
  | 'twinkle'
  | 'beat'
  | 'flicker';

const MOTION_BY_EMOJI: Record<string, MotionKind> = {
  // People and gestures
  '👩': 'wave',
  '👨': 'wave',
  '👦': 'wave',
  '👵': 'wave',
  '🧑': 'wave',
  '🙋': 'wave',
  '👋': 'wave',
  '✋': 'wave',
  '👂': 'wiggle',
  '🚪': 'flip',
  '🚶': 'gallop',
  '🏃': 'gallop',
  '👤': 'wiggle',
  // Animals
  '🐟': 'swim',
  '🐠': 'swim',
  '🐢': 'swim',
  '🦢': 'swim',
  '🦆': 'waddle',
  '🐌': 'crawl',
  '🐰': 'hop',
  '🐸': 'hop',
  '🐑': 'hop',
  '🐶': 'hop',
  '🐱': 'hop',
  '🐔': 'hop',
  '👟': 'hop',
  '🐯': 'roar',
  '🦁': 'roar',
  '🐴': 'gallop',
  '🦓': 'gallop',
  '🐮': 'sway',
  '🐷': 'wiggle',
  '🐘': 'shake',
  '🐉': 'swoop',
  '🦅': 'swoop',
  '🐦': 'flutter',
  '🦔': 'roll',
  // Things that move through the air or along the road
  '✈': 'fly',
  '🚗': 'drive',
  '🚀': 'fly',
  '🚲': 'drive',
  // Nature
  '☀': 'spin',
  '⭐': 'twinkle',
  '❄': 'twinkle',
  '🌙': 'float',
  '☁': 'float',
  '🌅': 'float',
  '🌧': 'float',
  '🎈': 'float',
  '🎵': 'float',
  '🎶': 'float',
  '⬆': 'float',
  '💧': 'bounce',
  '🔥': 'flicker',
  '🌬': 'sway',
  '⛰': 'shake',
  '🌈': 'sway',
  // Plants, food and round things
  '🌸': 'sway',
  '🌿': 'sway',
  '🍃': 'sway',
  '🍎': 'bounce',
  '🍐': 'bounce',
  '🍉': 'bounce',
  '🍬': 'bounce',
  '🍚': 'bounce',
  '🥚': 'bounce',
  '🫘': 'bounce',
  '🥛': 'bounce',
  '🎁': 'bounce',
  '⚽': 'bounce',
  '🔴': 'bounce',
  '🏠': 'bounce',
  '❓': 'bounce',
  '❔': 'bounce',
  // Objects and symbols
  '✏': 'wiggle',
  '👕': 'wiggle',
  '👖': 'wiggle',
  '🔤': 'wiggle',
  '📖': 'flip',
  '📚': 'flip',
  '📄': 'flutter',
  '👗': 'sway',
  '🧂': 'shake',
  '💡': 'sway',
  '☂': 'spin',
  '⭕': 'spin',
  '🪙': 'spin',
  '❤': 'beat',
  '💗': 'beat',
  '💖': 'beat',
  '😠': 'shake',
  '🥶': 'shake',
};

for (let digit = 0; digit <= 9; digit += 1) {
  MOTION_BY_EMOJI[`${digit}\u20E3`] = 'spin';
}

export function motionFor(emoji: string): MotionKind {
  const base = [...emoji].filter((char) => char !== '\uFE0F').join('');
  return MOTION_BY_EMOJI[base] ?? 'bounce';
}
