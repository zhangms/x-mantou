export type Rgb = readonly [number, number, number];

export type EffectPalette = {
  accent: string;
  accent2: string;
  text: string;
  warm: string;
  accentRgb: Rgb;
  accent2Rgb: Rgb;
  warmRgb: Rgb;
  dark: boolean;
};

function clamp(value: number, min: number, max: number) {
  return value < min ? min : value > max ? max : value;
}

function paint(color: Rgb) {
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}

function parseColor(value: string, fallback: Rgb): Rgb {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3,8})$/i.exec(text);
  if (hex) {
    const raw = hex[1] ?? '';
    const digits =
      raw.length === 3 || raw.length === 4
        ? raw
            .slice(0, 3)
            .split('')
            .map((part) => part + part)
            .join('')
        : raw.slice(0, 6);
    if (digits.length === 6) {
      const parsed = Number.parseInt(digits, 16);
      return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
    }
  }
  const rgb = /^rgba?\(([^)]+)\)$/i.exec(text);
  if (rgb) {
    const parts = (rgb[1] ?? '')
      .split(/[,\s/]+/)
      .filter(Boolean)
      .map(Number);
    if (parts.length >= 3 && parts.every(Number.isFinite)) {
      return [
        clamp(Math.round(parts[0]), 0, 255),
        clamp(Math.round(parts[1]), 0, 255),
        clamp(Math.round(parts[2]), 0, 255),
      ];
    }
  }
  return fallback;
}

export function readEffectPalette(element: HTMLElement): EffectPalette {
  const style = getComputedStyle(element);
  const accent = parseColor(style.getPropertyValue('--accent'), [0, 122, 204]);
  const accent2 = parseColor(style.getPropertyValue('--accent-2'), [78, 201, 176]);
  const text = parseColor(style.getPropertyValue('--text'), [212, 212, 212]);
  const warm = parseColor(style.getPropertyValue('--warm'), [206, 145, 120]);
  return {
    accent: paint(accent),
    accent2: paint(accent2),
    text: paint(text),
    warm: paint(warm),
    accentRgb: accent,
    accent2Rgb: accent2,
    warmRgb: warm,
    dark: !style.colorScheme.includes('light'),
  };
}

export function withAlpha(color: Rgb, alpha: number) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}
