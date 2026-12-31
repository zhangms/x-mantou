export type ToneNumber = 1 | 2 | 3 | 4;

const TONE_CHARTS: Record<string, readonly [string, string, string, string, string]> = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
  e: ['e', 'ē', 'é', 'ě', 'è'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
  ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
};

const PLAIN_VOWELS: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
  ē: 'e', é: 'e', ě: 'e', è: 'e',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
  ǖ: 'ü', ǘ: 'ü', ǚ: 'ü', ǜ: 'ü',
};

export function stripTone(syllable: string): string {
  return [...syllable].map((ch) => PLAIN_VOWELS[ch] ?? ch).join('');
}

/** Tone mark position: a > o > e > last of iu/ui > i > u > ü. */
function toneIndex(base: string): number {
  const a = base.indexOf('a');
  if (a !== -1) return a;
  const o = base.indexOf('o');
  if (o !== -1) return o;
  const e = base.indexOf('e');
  if (e !== -1) return e;
  const iu = base.indexOf('iu');
  if (iu !== -1) return iu + 1;
  const ui = base.indexOf('ui');
  if (ui !== -1) return ui + 1;
  const i = base.indexOf('i');
  if (i !== -1) return i;
  const u = base.indexOf('u');
  if (u !== -1) return u;
  return base.indexOf('ü');
}

export function applyTone(syllable: string, tone: ToneNumber): string {
  const base = stripTone(syllable);
  const index = toneIndex(base);
  if (index === -1) return base;
  const chart = TONE_CHARTS[base[index]];
  if (!chart) return base;
  return `${base.slice(0, index)}${chart[tone]}${base.slice(index + 1)}`;
}

export function toneVariants(syllable: string): string[] {
  return ([1, 2, 3, 4] as ToneNumber[]).map((tone) => applyTone(syllable, tone));
}
