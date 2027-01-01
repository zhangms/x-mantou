import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import type { LevelDef } from '../lib/levels';
import { Illustration } from './Illustration';

interface GameMapProps {
  levels: LevelDef[];
  learned: Set<string>;
  currentIndex: number;
  unlockAll: boolean;
  focusRequest: { index: number; key: number };
  travelRequest: { from: number; to: number; key: number };
  onLevelSelect: (index: number) => void;
  onRegionChange: (groupId: string) => void;
  onFocusSettled?: () => void;
  onTravelSettled?: () => void;
  onError: () => void;
}

type NodeState = 'cleared' | 'current' | 'locked';

const PLATFORM_TOP = 0.12;
const FOV = 38;
const CAMERA_DIR_Y = 0.777;
const CAMERA_DIR_Z = 0.629;
const GRID_COL_OFFSET = 1.65;
const GRID_ROW_GAP = 2.95;
const GRID_REGION_GAP = 4.9;
const PATCH_WIDTH = 7.8;
const PATCH_MARGIN_Z = 2.0;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  points = 5,
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawLock(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string): void {
  ctx.save();
  ctx.lineCap = 'round';
  // White halo so the lock reads as a lock icon, never a round badge.
  ctx.shadowColor = 'rgba(45, 35, 80, 0.32)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(cx, cy - 9, 11, Math.PI, 0);
  ctx.stroke();
  roundRectPath(ctx, cx - 16, cy - 8, 32, 24, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy - 9, 11, Math.PI, 0);
  ctx.stroke();
  roundRectPath(ctx, cx - 16, cy - 8, 32, 24, 8);
  ctx.fill();
  ctx.restore();
}

const illustrationImagePromises = new Map<string, Promise<HTMLImageElement | null>>();
const illustrationImages = new Map<string, HTMLImageElement>();

function loadIllustrationImage(word: string): Promise<HTMLImageElement | null> {
  const existing = illustrationImages.get(word);
  if (existing) return Promise.resolve(existing);
  const pending = illustrationImagePromises.get(word);
  if (pending) return pending;
  const markup = renderToStaticMarkup(<Illustration word={word} />).replace(
    '<svg ',
    '<svg xmlns="http://www.w3.org/2000/svg" ',
  );
  const image = new Image();
  image.decoding = 'async';
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    image.onload = () => {
      illustrationImages.set(word, image);
      resolve(image);
    };
    image.onerror = () => resolve(null);
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
  illustrationImagePromises.set(word, promise);
  return promise;
}

const LEVEL_BACKDROPS: Record<string, string> = {
  b: '#bfe2ff',
  p: '#ffe6a8',
  m: '#ffd1dc',
  f: '#d9ccff',
};

const BACKDROP_CYCLE = [
  '#ffe6a8',
  '#ffd2d9',
  '#dcd2ff',
  '#c8e8ff',
  '#cdf1df',
  '#ffe1c2',
  '#f6d7ee',
  '#d6e8c9',
];

function mixHexWithWhite(hex: string, whiteRatio: number): string {
  const value = parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const mix = (channel: number) => Math.round(channel + (255 - channel) * whiteRatio);
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function nodeBackdropColor(level: LevelDef, state: NodeState): string {
  const base =
    LEVEL_BACKDROPS[level.item.pinyin] ?? BACKDROP_CYCLE[level.index % BACKDROP_CYCLE.length];
  // Locked stickers stay softer while still keeping their own colour.
  return state === 'locked' ? mixHexWithWhite(base, 0.34) : base;
}

function drawNodeToken(
  canvas: HTMLCanvasElement,
  level: LevelDef,
  state: NodeState,
  image: HTMLImageElement | null,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const palette =
    state === 'cleared'
      ? {
          pill: '#22b98f',
          pillStroke: '#ffffff',
          ink: '#ffffff',
          textShadow: 'rgba(7, 96, 72, 0.45)',
          markFill: '#ffc93c',
          markStroke: '#ffffff',
        }
      : state === 'current'
        ? {
            pill: '#ffb01f',
            pillStroke: '#fff8dc',
            ink: '#5a2d00',
            textShadow: 'rgba(255, 255, 255, 0.45)',
            markFill: '#ffffff',
            markStroke: '#7a4300',
          }
        : {
            pill: '#d7d0ea',
            pillStroke: '#ffffff',
            ink: '#625a7e',
            textShadow: 'rgba(255, 255, 255, 0.35)',
            markFill: '#8a82a3',
            markStroke: '#8a82a3',
          };
  const backdropColor = nodeBackdropColor(level, state);

  const cx = 144;
  const cy = 108;
  const drawScallop = (scale: number, color: string) => {
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(angle) * 42 * scale,
        cy + Math.sin(angle) * 42 * scale,
        42 * scale,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 68 * scale, 0, Math.PI * 2);
    ctx.fill();
  };

  // Cream flower/cloud sticker with a soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(45, 35, 80, 0.3)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 10;
  drawScallop(1, '#ffffff');
  ctx.restore();
  drawScallop(0.88, backdropColor);

  // Scalloped inner highlight
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Unique illustration for this level
  if (image) {
    ctx.save();
    ctx.globalAlpha = state === 'locked' ? 0.96 : 1;
    ctx.shadowColor = 'rgba(55, 40, 90, 0.24)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 4;
    ctx.drawImage(image, cx - 78, cy - 78, 156, 156);
    ctx.restore();
  } else {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffffff';
    drawStar(ctx, cx, cy, 48, 22);
    ctx.fill();
    ctx.restore();
  }

  // Tiny sparkle accents
  if (state !== 'locked') {
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#ffffff';
    drawStar(ctx, 52, 52, 11, 5);
    ctx.fill();
    drawStar(ctx, 236, 158, 8, 3.8);
    ctx.fill();
    ctx.restore();
  }

  // Pinyin ribbon under the illustration
  const pillX = 30;
  const pillY = 212;
  const pillW = 228;
  const pillH = 66;
  const pillR = 33;
  ctx.save();
  ctx.shadowColor = 'rgba(45, 35, 80, 0.26)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, pillR);
  ctx.fillStyle = palette.pill;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 7;
  ctx.strokeStyle = palette.pillStroke;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, pillR);
  ctx.stroke();

  const text = level.item.pinyin;
  let fontSize = 92;
  const fontFamily =
    '"Arial Rounded MT Bold", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  do {
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    fontSize -= 2;
  } while (ctx.measureText(text).width > 178 && fontSize > 48);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = palette.textShadow;
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = palette.ink;
  ctx.fillText(text, 144, 246);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // State mark at the top-right corner of the sticker, with no round badge.
  const markX = 236;
  const markY = 46;
  if (state === 'cleared') {
    ctx.save();
    ctx.shadowColor = 'rgba(45, 35, 80, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = palette.markFill;
    drawStar(ctx, markX, markY, 36, 16.2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = palette.markStroke;
    drawStar(ctx, markX, markY, 36, 16.2);
    ctx.stroke();
    ctx.restore();
  } else if (state === 'current') {
    const playPath = () => {
      ctx.beginPath();
      ctx.moveTo(markX - 14, markY - 20);
      ctx.lineTo(markX + 24, markY);
      ctx.lineTo(markX - 14, markY + 20);
      ctx.closePath();
    };
    // Soft white halo with shadow
    ctx.save();
    ctx.shadowColor = 'rgba(45, 35, 80, 0.32)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    playPath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Puffy golden play arrow with rounded corners
    ctx.save();
    const playGradient = ctx.createLinearGradient(markX - 18, markY - 24, markX + 22, markY + 22);
    playGradient.addColorStop(0, '#fff2a1');
    playGradient.addColorStop(0.45, '#ffd04a');
    playGradient.addColorStop(1, '#ff9a1f');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 15;
    ctx.fillStyle = playGradient;
    ctx.strokeStyle = playGradient;
    playPath();
    ctx.fill();
    ctx.stroke();
    // Glossy highlight along the upper edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(markX - 10, markY - 10);
    ctx.lineTo(markX + 6, markY - 2);
    ctx.stroke();
    ctx.restore();
  } else {
    drawLock(ctx, markX, markY + 6, palette.markStroke);
  }
}

function createLabelTexture(level: LevelDef, state: NodeState): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 288;
  canvas.height = 320;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const word = level.item.example.word;
  const cached = illustrationImages.get(word);
  if (cached) {
    drawNodeToken(canvas, level, state, cached);
  } else {
    drawNodeToken(canvas, level, state, null);
    void loadIllustrationImage(word).then((image) => {
      if (!image) return;
      drawNodeToken(canvas, level, state, image);
      texture.needsUpdate = true;
    });
  }
  return texture;
}

function createRegionTexture(level: LevelDef): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.save();
  ctx.shadowColor = 'rgba(61, 51, 99, 0.25)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  roundRectPath(ctx, 10, 10, 492, 140, 56);
  ctx.fillStyle = level.theme.accent;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#ffffff';
  roundRectPath(ctx, 10, 10, 492, 140, 56);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  ctx.fillText(level.group.title, 256, 60);
  ctx.font = '800 26px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillText(`第 ${level.index + 1} 关起 · ${level.theme.worldName}`, 256, 108);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);
    const rng = mulberry32(9182);
    // Soft watercolour meadow washes
    for (let i = 0; i < 11; i += 1) {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = i % 3 === 0 ? '#e3ecd9' : i % 3 === 1 ? '#eef1e4' : '#dfe8d6';
      ctx.beginPath();
      ctx.ellipse(
        rng() * 256,
        rng() * 256,
        26 + rng() * 46,
        16 + rng() * 30,
        rng() * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    // Short grass tufts
    for (let i = 0; i < 32; i += 1) {
      const x = rng() * 256;
      const y = rng() * 256;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 0.22 + rng() * 0.22;
      ctx.strokeStyle = i % 2 === 0 ? '#c9dabb' : '#d3dfc6';
      ctx.lineWidth = 1.6 + rng() * 1.2;
      ctx.lineCap = 'round';
      for (let b = 0; b < 3; b += 1) {
        const offset = (b - 1) * 3;
        const length = 5 + rng() * 6;
        ctx.beginPath();
        ctx.moveTo(x + offset, y);
        ctx.quadraticCurveTo(x + offset + (rng() - 0.5) * 4, y - length * 0.6, x + offset + (rng() - 0.5) * 5, y - length);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(52, 80);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createTerrainTexture(
  theme: LevelDef['theme'],
  groupId: string,
  planeWidth: number,
  planeLength: number,
): THREE.CanvasTexture {
  const pxPerUnit = 40;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(64, Math.round(planeWidth * pxPerUnit));
  canvas.height = Math.max(64, Math.round(planeLength * pxPerUnit));
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const palettes: Record<
      string,
      { base: string[]; wash: string[]; grass: string[]; flowers: string[]; earth: string }
    > = {
      'simple-finals': {
        base: ['#f6e5bd', '#efd4a1', '#e6c58c'],
        wash: ['#fff4d8', '#ffd7ad', '#f9c193'],
        grass: ['#92bd68', '#7fb05c', '#a8cc7b'],
        flowers: ['#ff9cb4', '#ffd45e', '#fff7ee', '#ffb06b'],
        earth: '#d9b47d',
      },
      'initials-bpmf': {
        base: ['#d6ebd0', '#c5e3c8', '#b9dccb'],
        wash: ['#f8ecd2', '#c9e8e3', '#e8f5dd'],
        grass: ['#7fb56b', '#6ea867', '#9cc97f'],
        flowers: ['#ff99ad', '#ffd45e', '#ffffff', '#84c8ff'],
        earth: '#ead3a8',
      },
      initials: {
        base: ['#d6ebd0', '#c5e3c8', '#b9dccb'],
        wash: ['#f8ecd2', '#c9e8e3', '#e8f5dd'],
        grass: ['#7fb56b', '#6ea867', '#9cc97f'],
        flowers: ['#ff99ad', '#ffd45e', '#ffffff', '#84c8ff'],
        earth: '#ead3a8',
      },
      tones: {
        base: ['#f7e9bb', '#f0db9f', '#e8cf92'],
        wash: ['#fff6d4', '#ffe2ac', '#f9dec4'],
        grass: ['#93bd64', '#80ae5e', '#a6cb7c'],
        flowers: ['#ff9fb8', '#ffd45e', '#ffffff', '#8fc9ff'],
        earth: '#dfc38d',
      },
      'compound-finals': {
        base: ['#e2efc8', '#d7e8bc', '#e6e2c2'],
        wash: ['#ffd8e4', '#ffe5c6', '#f9cfe0'],
        grass: ['#88ba6e', '#75ae64', '#a3cc80'],
        flowers: ['#ff81a9', '#ffb36b', '#ffe06a', '#ffffff'],
        earth: '#dcc39a',
      },
      'front-nasal-finals': {
        base: ['#dce0ce', '#d7e2d4', '#d6d9e7'],
        wash: ['#e7def7', '#cfe3ea', '#fff2e3'],
        grass: ['#8ab181', '#7ba87e', '#9fc093'],
        flowers: ['#bda2f3', '#ffb3ca', '#ffffff', '#ffd45e'],
        earth: '#cbc2ae',
      },
      'back-nasal-finals': {
        base: ['#cbe5c4', '#bfdfc7', '#c4e3d4'],
        wash: ['#ebf5df', '#b2dbd1', '#f3e8c3'],
        grass: ['#72aa63', '#619b67', '#8cbe74'],
        flowers: ['#ffa089', '#ffd45e', '#ffffff', '#96ccff'],
        earth: '#cbb68b',
      },
      'whole-syllables': {
        base: ['#d5efdb', '#c8e8d3', '#dcefca'],
        wash: ['#fff1cd', '#e9dfff', '#d6f2ee'],
        grass: ['#7fb876', '#6fa870', '#9dca8a'],
        flowers: ['#ffd45e', '#ffa3b8', '#ffffff', '#bea9ff'],
        earth: '#d7c99f',
      },
    };
    const palette = palettes[groupId] ?? {
      base: [theme.platformTop, theme.platformTop, theme.platformSide],
      wash: ['#ffffff'],
      grass: theme.foliage,
      flowers: theme.flowers,
      earth: '#d8c39c',
    };
    const flowerPalette = [...palette.flowers, ...theme.flowers];

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.max(48, (planeWidth / 2 - 0.55) * pxPerUnit);
    const ry = Math.max(48, (planeLength / 2 - 0.55) * pxPerUnit);
    const rng = mulberry32(groupId.length * 131 + groupId.charCodeAt(0) * 17);
    const rgba = (hex: string, alpha: number) => {
      const value = parseInt(hex.slice(1), 16);
      const r = (value >> 16) & 255;
      const g = (value >> 8) & 255;
      const b = value & 255;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    const softBlob = (
      x: number,
      y: number,
      radiusX: number,
      radiusY: number,
      color: string,
      alpha: number,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, radiusY / radiusX);
      const gradient = ctx.createRadialGradient(0, 0, radiusX * 0.2, 0, 0, radiusX);
      gradient.addColorStop(0, rgba(color, alpha));
      gradient.addColorStop(0.62, rgba(color, alpha * 0.92));
      gradient.addColorStop(0.86, rgba(color, alpha * 0.5));
      gradient.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, radiusX, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Organic meadow clearing: soft lobes with feathered edges, no slab/tile.
    for (let i = 0; i < 7; i += 1) {
      const angle = (i / 7) * Math.PI * 2 + rng() * 0.5;
      softBlob(
        cx + Math.cos(angle) * rx * 0.64,
        cy + Math.sin(angle) * ry * 0.68,
        rx * 0.44,
        ry * 0.32,
        palette.base[2],
        0.34,
      );
    }
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + rng() * 0.7;
      softBlob(
        cx + Math.cos(angle) * rx * 0.54,
        cy + Math.sin(angle) * ry * 0.58,
        rx * 0.5,
        ry * 0.36,
        palette.base[i % 2 === 0 ? 1 : 0],
        0.52,
      );
    }
    softBlob(cx, cy, rx, ry, palette.base[0], 0.96);
    softBlob(cx, cy, rx * 0.8, ry * 0.86, palette.base[0], 0.35);

    // Wavy side lobes so tall regions never read as a straight vertical strip.
    const sideLobes = 3 + Math.round(planeLength / 8);
    const lobeRadiusY = clamp(ry * 0.18, 40, 145);
    for (let i = 0; i < sideLobes; i += 1) {
      const t = (i + 0.5) / sideLobes;
      const y = cy + (t - 0.5) * ry * 1.28 + (rng() - 0.5) * 24;
      for (const side of [-1, 1]) {
        if (rng() < 0.14) continue;
        softBlob(
          cx + side * rx * (0.56 + (rng() - 0.5) * 0.12),
          y,
          rx * (0.32 + rng() * 0.1),
          lobeRadiusY * (0.8 + rng() * 0.5),
          palette.base[(i + (side > 0 ? 1 : 0)) % 2 === 0 ? 1 : 2],
          0.38,
        );
      }
    }

    // Painted texture and botanical details inside the clearing.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.86, ry * 0.9, 0, 0, Math.PI * 2);
    ctx.clip();

    for (let i = 0; i < 8; i += 1) {
      const x = cx + (rng() * 2 - 1) * rx * 0.66;
      const y = cy + (rng() * 2 - 1) * ry * 0.74;
      softBlob(
        x,
        y,
        (54 + rng() * 72) * 1,
        (32 + rng() * 44) * 1,
        palette.wash[i % palette.wash.length],
        0.24,
      );
    }

    const spreadX = rx * 0.8;
    const spreadY = ry * 0.84;
    const area = w * h;

    // Grass tufts (short curved strokes, not round dots).
    const tuftCount = Math.max(14, Math.round(area / 4300));
    for (let i = 0; i < tuftCount; i += 1) {
      const x = cx + (rng() * 2 - 1) * spreadX;
      const y = cy + (rng() * 2 - 1) * spreadY;
      const bladeCount = 3 + Math.floor(rng() * 3);
      const color = palette.grass[Math.floor(rng() * palette.grass.length)];
      ctx.save();
      ctx.globalAlpha = 0.3 + rng() * 0.32;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 + rng() * 1.3;
      ctx.lineCap = 'round';
      for (let b = 0; b < bladeCount; b += 1) {
        const offset = (b - (bladeCount - 1) / 2) * (3.2 + rng() * 1.8);
        const length = 7 + rng() * 9;
        const lean = (rng() - 0.5) * 7;
        ctx.beginPath();
        ctx.moveTo(x + offset, y);
        ctx.quadraticCurveTo(x + offset + lean * 0.4, y - length * 0.6, x + offset + lean, y - length);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Clover / leaf patches.
    const cloverCount = Math.max(5, Math.round(area / 19000));
    for (let i = 0; i < cloverCount; i += 1) {
      const x = cx + (rng() * 2 - 1) * spreadX;
      const y = cy + (rng() * 2 - 1) * spreadY;
      const color = palette.grass[Math.floor(rng() * palette.grass.length)];
      const size = 3.2 + rng() * 2.2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI * 2);
      ctx.globalAlpha = 0.42 + rng() * 0.25;
      ctx.fillStyle = color;
      for (let leaf = 0; leaf < 3; leaf += 1) {
        const angle = (leaf / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(angle) * size, Math.sin(angle) * size, size * 0.95, size * 0.62, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Wildflower clusters.
    const flowerCount = Math.max(6, Math.round(area / 17000));
    for (let i = 0; i < flowerCount; i += 1) {
      const fx = cx + (rng() * 2 - 1) * spreadX;
      const fy = cy + (rng() * 2 - 1) * spreadY;
      const cluster = 1 + Math.floor(rng() * 1.6);
      for (let f = 0; f < cluster; f += 1) {
        const x = fx + (rng() - 0.5) * 30;
        const y = fy + (rng() - 0.5) * 26;
        const petalColor = flowerPalette[Math.floor(rng() * flowerPalette.length)];
        const scale = 0.62 + rng() * 0.42;
        ctx.save();
        ctx.translate(x, y);
        // Small leaf pair under the bloom
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = palette.grass[Math.floor(rng() * palette.grass.length)];
        ctx.beginPath();
        ctx.ellipse(-5 * scale, 5 * scale, 5 * scale, 2.4 * scale, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(5 * scale, 5 * scale, 5 * scale, 2.4 * scale, 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(rng() * Math.PI);
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = petalColor;
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (petal / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 5.6 * scale, Math.sin(angle) * 5.6 * scale, 3.6 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#ffd45e';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Soft soil and tiny stone accents near the edges.
    const earthCount = Math.max(2, Math.round(area / 70000));
    for (let i = 0; i < earthCount; i += 1) {
      const angle = rng() * Math.PI * 2;
      const x = cx + Math.cos(angle) * rx * (0.56 + rng() * 0.22);
      const y = cy + Math.sin(angle) * ry * (0.56 + rng() * 0.24);
      softBlob(x, y, 26 + rng() * 26, 14 + rng() * 14, palette.earth, 0.25);
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gradient.addColorStop(0, 'rgba(255, 232, 150, 0.95)');
    gradient.addColorStop(0.45, 'rgba(255, 214, 110, 0.42)');
    gradient.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFinishFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cell = 64;
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#ff6b7a' : '#fffaf0';
        ctx.fillRect(col * cell, row * cell, cell, cell);
      }
    }
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(6, 6, 500, 308);

    roundRectPath(ctx, 100, 102, 312, 116, 58);
    ctx.fillStyle = '#fff8e7';
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#ffb02e';
    ctx.stroke();

    ctx.fillStyle = '#ffb02e';
    drawStar(ctx, 130, 160, 21, 9.5);
    ctx.fill();
    drawStar(ctx, 382, 160, 21, 9.5);
    ctx.fill();

    ctx.fillStyle = '#7a3a00';
    ctx.font = '900 64px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('你真棒', 256, 162);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createStageFlagTexture(color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 168;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 168);
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(248, 12);
    ctx.lineTo(214, 84);
    ctx.lineTo(248, 156);
    ctx.lineTo(8, 156);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(26, 34);
    ctx.lineTo(226, 34);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(84, 84, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#fff8e7';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = color;
    drawStar(ctx, 84, 85, 18, 8);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createStarShape(outer = 1, inner = 0.46): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createMascot(): { group: THREE.Group; geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const group = new THREE.Group();

  const bodyGeo = new THREE.ExtrudeGeometry(createStarShape(1, 0.47), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 6,
  });
  bodyGeo.center();
  geometries.push(bodyGeo);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffd45e, roughness: 0.45 });
  materials.push(bodyMat);
  group.add(new THREE.Mesh(bodyGeo, bodyMat));

  const eyeGeo = new THREE.SphereGeometry(0.09, 10, 8);
  geometries.push(eyeGeo);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x3d3363, roughness: 0.35 });
  materials.push(eyeMat);
  for (const x of [-0.2, 0.2]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, 0.08, 0.3);
    eye.scale.set(1, 1.2, 0.55);
    group.add(eye);
  }

  const shineGeo = new THREE.SphereGeometry(0.03, 8, 6);
  geometries.push(shineGeo);
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  materials.push(shineMat);
  for (const x of [-0.18, 0.22]) {
    const shine = new THREE.Mesh(shineGeo, shineMat);
    shine.position.set(x, 0.12, 0.36);
    group.add(shine);
  }

  const cheekGeo = new THREE.SphereGeometry(0.11, 10, 8);
  geometries.push(cheekGeo);
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff9ebb, transparent: true, opacity: 0.7 });
  materials.push(cheekMat);
  for (const x of [-0.38, 0.38]) {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(x, -0.05, 0.3);
    cheek.scale.set(1, 0.62, 0.35);
    group.add(cheek);
  }

  const smileGeo = new THREE.TorusGeometry(0.17, 0.035, 8, 18, Math.PI);
  geometries.push(smileGeo);
  const smileMat = new THREE.MeshBasicMaterial({ color: 0x3d3363 });
  materials.push(smileMat);
  const smile = new THREE.Mesh(smileGeo, smileMat);
  smile.position.set(0, -0.13, 0.32);
  smile.rotation.z = Math.PI;
  group.add(smile);

  return { group, geometries, materials };
}

export function GameMap({
  levels,
  learned,
  currentIndex,
  unlockAll,
  focusRequest,
  travelRequest,
  onLevelSelect,
  onRegionChange,
  onFocusSettled,
  onTravelSettled,
  onError,
}: GameMapProps) {
  const onFocusSettledRef = useRef(onFocusSettled);
  onFocusSettledRef.current = onFocusSettled;
  const onTravelSettledRef = useRef(onTravelSettled);
  onTravelSettledRef.current = onTravelSettled;
  const containerRef = useRef<HTMLDivElement>(null);
  const onLevelSelectRef = useRef(onLevelSelect);
  const onRegionChangeRef = useRef(onRegionChange);
  const onErrorRef = useRef(onError);
  const learnedRef = useRef(learned);
  const currentIndexRef = useRef(currentIndex);
  const unlockAllRef = useRef(unlockAll);
  const updateNodesRef = useRef<
    ((nextLearned: Set<string>, nextCurrent: number, nextUnlockAll: boolean) => void) | null
  >(null);
  const focusOnRef = useRef<((index: number) => void) | null>(null);
  const travelOnRef = useRef<((from: number, to: number) => void) | null>(null);

  onLevelSelectRef.current = onLevelSelect;
  onRegionChangeRef.current = onRegionChange;
  onErrorRef.current = onError;
  learnedRef.current = learned;
  currentIndexRef.current = currentIndex;
  unlockAllRef.current = unlockAll;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onErrorRef.current();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', '3D 拼音闯关地图，拖动查看关卡，点击关卡开始闯关');
    container.appendChild(renderer.domElement);

    const disposables = {
      geometries: [] as THREE.BufferGeometry[],
      materials: [] as THREE.Material[],
      textures: [] as THREE.Texture[],
    };
    const trackGeometry = <T extends THREE.BufferGeometry>(geometry: T): T => {
      disposables.geometries.push(geometry);
      return geometry;
    };
    const trackMaterial = <T extends THREE.Material>(material: T): T => {
      disposables.materials.push(material);
      return material;
    };

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8c8ff, 1.45);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff3d9, 1.8);
    sun.position.set(5, 12, 8);
    scene.add(sun);

    // Shared primitive geometries keep the mobile scene light.
    const sphereGeo = trackGeometry(new THREE.SphereGeometry(1, 9, 7));
    const cylinderGeo = trackGeometry(new THREE.CylinderGeometry(1, 1, 1, 7));
    const dodecaGeo = trackGeometry(new THREE.DodecahedronGeometry(1, 0));
    const octaGeo = trackGeometry(new THREE.OctahedronGeometry(1, 0));
    const coneGeo = trackGeometry(new THREE.ConeGeometry(1, 1, 8));
    const boxGeo = trackGeometry(new THREE.BoxGeometry(1, 1, 1));
    const hitGeo = trackGeometry(new THREE.CylinderGeometry(0.98, 0.98, 2.05, 10));

    const platformTopY = PLATFORM_TOP;

    // --- Region definitions + serpentine grid layout ---------------------
    const regions: { start: number; end: number; theme: LevelDef['theme']; group: LevelDef['group'] }[] = [];
    levels.forEach((level, index) => {
      const last = regions[regions.length - 1];
      if (last && last.group.id === level.group.id) last.end = index;
      else regions.push({ start: index, end: index, theme: level.theme, group: level.group });
    });

    // Layout formula: 2 buttons per row (x = ±1.65), serpentine alternating
    // direction; an odd leftover sits centred at x = 0. No road needed.
    interface LayoutRow {
      z: number;
      slots: number[];
      indices: number[];
      count: number;
    }
    interface RegionLayout {
      start: number;
      end: number;
      theme: LevelDef['theme'];
      group: LevelDef['group'];
      firstRowZ: number;
      lastRowZ: number;
      centerZ: number;
      rows: LayoutRow[];
    }
    const layoutPositions: { x: number; z: number; regionIndex: number; row: number }[] = [];
    const regionLayouts: RegionLayout[] = [];
    const twoItemSlots = [-GRID_COL_OFFSET, GRID_COL_OFFSET];
    let previousLastRowZ = 0;

    regions.forEach((region, regionIndex) => {
      const count = region.end - region.start + 1;
      const rowCount = Math.ceil(count / 2);
      const firstRowZ = regionIndex === 0 ? 0 : previousLastRowZ - GRID_REGION_GAP;
      const rows: LayoutRow[] = [];
      let levelCursor = region.start;

      for (let row = 0; row < rowCount; row += 1) {
        const rowZ = firstRowZ - row * GRID_ROW_GAP;
        const itemCount = row === rowCount - 1 && count % 2 === 1 ? 1 : 2;
        const baseSlots = itemCount === 2 ? twoItemSlots : [0];
        const orderedSlots = row % 2 === 1 ? [...baseSlots].reverse() : baseSlots;
        const indices: number[] = [];
        for (let j = 0; j < itemCount; j += 1) {
          const levelIndex = levelCursor;
          levelCursor += 1;
          layoutPositions[levelIndex] = {
            x: orderedSlots[j],
            z: rowZ,
            regionIndex,
            row,
          };
          indices.push(levelIndex);
        }
        rows.push({ z: rowZ, slots: baseSlots, indices, count: itemCount });
      }

      const lastRowZ = firstRowZ - (rowCount - 1) * GRID_ROW_GAP;
      regionLayouts.push({
        ...region,
        firstRowZ,
        lastRowZ,
        centerZ: (firstRowZ + lastRowZ) / 2,
        rows,
      });
      previousLastRowZ = lastRowZ;
    });

    const levelPos = (index: number) => layoutPositions[clamp(index, 0, levels.length - 1)];

    const regionGroupAtZ = (z: number) => {
      for (let index = 0; index < regionLayouts.length; index += 1) {
        const next = regionLayouts[index + 1];
        if (!next) return regionLayouts[index].group.id;
        const boundary = (regionLayouts[index].lastRowZ + next.firstRowZ) / 2;
        if (z >= boundary) return regionLayouts[index].group.id;
      }
      return regionLayouts[regionLayouts.length - 1].group.id;
    };

    // --- Continuous meadow ground + regional garden patches --------------
    const groundTexture = createGroundTexture();
    disposables.textures.push(groundTexture);
    const groundMat = trackMaterial(
      new THREE.MeshStandardMaterial({ map: groundTexture, color: 0xdcebc9, roughness: 1 }),
    );
    const groundGeo = trackGeometry(new THREE.PlaneGeometry(900, 1500));
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, 0.095, -190);
    scene.add(ground);

    const patchMaterials: THREE.MeshBasicMaterial[] = [];
    const applyGroundTheme = () => {
      const isSpace = document.documentElement.dataset.theme === 'space';
      groundMat.color.set(isSpace ? '#2e3870' : '#dcebc9');
      // Moonlit meadow clearing in space theme; bright pastel in candy theme.
      for (const material of patchMaterials) {
        material.color.set(isSpace ? '#cbc7e6' : '#ffffff');
      }
    };
    applyGroundTheme();
    const themeObserver = new MutationObserver(applyGroundTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    for (const layout of regionLayouts) {
      const topZ = layout.firstRowZ + PATCH_MARGIN_Z;
      const bottomZ = layout.lastRowZ - PATCH_MARGIN_Z;
      const length = Math.max(GRID_ROW_GAP + PATCH_MARGIN_Z * 2, topZ - bottomZ);
      const centerZ = (topZ + bottomZ) / 2;
      const planeWidth = PATCH_WIDTH + 3.2;
      const planeLength = length + 2.4;

      const terrainTexture = createTerrainTexture(
        layout.theme,
        layout.group.id,
        planeWidth,
        planeLength,
      );
      disposables.textures.push(terrainTexture);
      const terrainMat = trackMaterial(
        new THREE.MeshBasicMaterial({
          map: terrainTexture,
          transparent: true,
          depthWrite: false,
        }),
      );
      terrainMat.color.set(document.documentElement.dataset.theme === 'space' ? '#cbc7e6' : '#ffffff');
      patchMaterials.push(terrainMat);
      const patchGeo = trackGeometry(new THREE.PlaneGeometry(planeWidth, planeLength));
      patchGeo.rotateX(-Math.PI / 2);
      const patch = new THREE.Mesh(patchGeo, terrainMat);
      patch.position.set(0, 0.112, centerZ);
      patch.renderOrder = -2;
      scene.add(patch);
    }

    // --- Instanced decorations -------------------------------------------
    interface DecoInstance {
      matrix: THREE.Matrix4;
      color: string;
    }
    const decoSpheres: DecoInstance[] = [];
    const decoCylinders: DecoInstance[] = [];
    const decoDodecas: DecoInstance[] = [];
    const decoOctas: DecoInstance[] = [];
    const decoCones: DecoInstance[] = [];
    const decoBoxes: DecoInstance[] = [];
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3();

    const addDeco = (
      list: DecoInstance[],
      x: number,
      y: number,
      z: number,
      sx: number,
      sy: number,
      sz: number,
      color: string,
      rx = 0,
      ry = 0,
      rz = 0,
    ) => {
      tmpPos.set(x, y, z);
      tmpEuler.set(rx, ry, rz);
      tmpQuat.setFromEuler(tmpEuler);
      tmpScale.set(sx, sy, sz);
      list.push({
        matrix: new THREE.Matrix4().compose(tmpPos, tmpQuat, tmpScale),
        color,
      });
    };

    const P = platformTopY;
    const TAU = Math.PI * 2;

    const addTree = (x: number, z: number, scale: number, crownA: string, crownB: string) => {
      addDeco(decoCylinders, x, P + 0.25 * scale, z, 0.11 * scale, 0.5 * scale, 0.11 * scale, '#b98262');
      addDeco(decoSpheres, x, P + 0.72 * scale, z, 0.4 * scale, 0.44 * scale, 0.4 * scale, crownA);
      addDeco(
        decoSpheres,
        x + 0.26 * scale,
        P + 0.54 * scale,
        z + 0.05 * scale,
        0.27 * scale,
        0.28 * scale,
        0.27 * scale,
        crownB,
      );
      addDeco(
        decoSpheres,
        x - 0.24 * scale,
        P + 0.52 * scale,
        z - 0.05 * scale,
        0.23 * scale,
        0.24 * scale,
        0.23 * scale,
        crownA,
      );
    };

    const addPine = (x: number, z: number, scale: number, colorA: string, colorB: string) => {
      addDeco(decoCylinders, x, P + 0.18 * scale, z, 0.08 * scale, 0.36 * scale, 0.08 * scale, '#9a6b4f');
      addDeco(decoCones, x, P + 0.58 * scale, z, 0.42 * scale, 0.5 * scale, 0.42 * scale, colorA);
      addDeco(decoCones, x, P + 0.94 * scale, z, 0.32 * scale, 0.42 * scale, 0.32 * scale, colorB);
      addDeco(decoCones, x, P + 1.25 * scale, z, 0.22 * scale, 0.34 * scale, 0.22 * scale, colorA);
    };

    const addBush = (x: number, z: number, scale: number, colorA: string, colorB: string) => {
      addDeco(decoSpheres, x, P + 0.2 * scale, z, 0.36 * scale, 0.26 * scale, 0.32 * scale, colorA);
      addDeco(decoSpheres, x + 0.27 * scale, P + 0.15 * scale, z + 0.06 * scale, 0.25 * scale, 0.19 * scale, 0.23 * scale, colorB);
    };

    const mixColor = (a: string, b: string, t: number) =>
      `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;

    const addMound = (x: number, z: number, scale: number, color: string) => {
      addDeco(decoSpheres, x, P - 0.015, z, 1.25 * scale, 0.34 * scale, scale, color);
    };

    const addFlower = (x: number, z: number, scale: number, petal: string) => {
      addDeco(decoCylinders, x, P + 0.16 * scale, z, 0.028 * scale, 0.32 * scale, 0.028 * scale, '#67b888');
      for (let p = 0; p < 5; p += 1) {
        const angle = (p / 5) * TAU;
        addDeco(
          decoSpheres,
          x + Math.cos(angle) * 0.11 * scale,
          P + 0.36 * scale,
          z + Math.sin(angle) * 0.11 * scale,
          0.085 * scale,
          0.055 * scale,
          0.085 * scale,
          petal,
        );
      }
      addDeco(decoSpheres, x, P + 0.37 * scale, z, 0.07 * scale, 0.07 * scale, 0.07 * scale, '#ffd45e');
    };

    const addFlowerPatch = (
      x: number,
      z: number,
      scale: number,
      theme: LevelDef['theme'],
      rng: () => number,
    ) => {
      for (let i = 0; i < 3; i += 1) {
        addFlower(
          x + (rng() - 0.5) * 0.6 * scale,
          z + (rng() - 0.5) * 0.6 * scale,
          scale * (0.72 + rng() * 0.34),
          theme.flowers[Math.floor(rng() * theme.flowers.length)],
        );
      }
    };

    const addRock = (x: number, z: number, scale: number, color: string, crystal = false) => {
      addDeco(
        crystal ? decoOctas : decoDodecas,
        x,
        P + (crystal ? 0.32 : 0.16) * scale,
        z,
        (crystal ? 0.19 : 0.26) * scale,
        (crystal ? 0.42 : 0.2) * scale,
        (crystal ? 0.19 : 0.24) * scale,
        color,
        0,
        scale * 2.1,
        crystal ? 0.14 : 0,
      );
    };

    const addPond = (
      x: number,
      z: number,
      rx: number,
      rz: number,
      water: string,
      highlight: string,
    ) => {
      addDeco(decoCylinders, x, P + 0.02, z, rx * 1.1, 0.03, rz * 1.1, '#fff3d6');
      addDeco(decoCylinders, x, P + 0.045, z, rx, 0.035, rz, water);
      addDeco(decoCylinders, x - rx * 0.16, P + 0.066, z - rz * 0.12, rx * 0.26, 0.02, rz * 0.15, highlight);
      addDeco(decoCylinders, x + rx * 0.3, P + 0.066, z + rz * 0.18, rx * 0.12, 0.02, rz * 0.09, highlight);
      // Lily pads and tiny blossoms make ponds feel alive.
      addDeco(decoCylinders, x + rx * 0.38, P + 0.072, z - rz * 0.22, 0.18, 0.018, 0.13, '#7fe0b0');
      addDeco(decoSpheres, x + rx * 0.38, P + 0.095, z - rz * 0.22, 0.055, 0.035, 0.055, '#ffd9ea');
      addDeco(decoCylinders, x - rx * 0.42, P + 0.07, z + rz * 0.16, 0.13, 0.015, 0.1, '#6fd4a4');
    };

    const addBoat = (x: number, z: number, scale: number, hull: string, sail: string) => {
      addDeco(decoBoxes, x, P + 0.15 * scale, z, 0.75 * scale, 0.22 * scale, 0.34 * scale, hull, 0, 0.16, 0);
      addDeco(decoCylinders, x + 0.02 * scale, P + 0.5 * scale, z, 0.035 * scale, 0.75 * scale, 0.035 * scale, '#b98262');
      addDeco(decoBoxes, x + 0.2 * scale, P + 0.63 * scale, z, 0.36 * scale, 0.48 * scale, 0.05 * scale, sail, 0, 0.12, 0.08);
      addDeco(decoBoxes, x - 0.16 * scale, P + 0.56 * scale, z, 0.26 * scale, 0.36 * scale, 0.05 * scale, '#ffd45e', 0, -0.1, -0.08);
    };

    const addSheep = (x: number, z: number, scale: number) => {
      const wool = '#fffaf2';
      const dark = '#4b4058';
      addDeco(decoSpheres, x, P + 0.34 * scale, z, 0.34 * scale, 0.28 * scale, 0.3 * scale, wool);
      addDeco(decoSpheres, x + 0.33 * scale, P + 0.43 * scale, z + 0.03 * scale, 0.18 * scale, 0.17 * scale, 0.17 * scale, wool);
      addDeco(decoSpheres, x + 0.46 * scale, P + 0.4 * scale, z + 0.04 * scale, 0.1 * scale, 0.09 * scale, 0.085 * scale, dark);
      for (const dx of [-0.16, 0.16]) {
        for (const dz of [-0.1, 0.1]) {
          addDeco(decoCylinders, x + dx * scale, P + 0.1 * scale, z + dz * scale, 0.035 * scale, 0.22 * scale, 0.035 * scale, dark);
        }
      }
    };

    const addMushroom = (x: number, z: number, scale: number, cap: string) => {
      addDeco(decoCylinders, x, P + 0.18 * scale, z, 0.09 * scale, 0.34 * scale, 0.09 * scale, '#fff3e4');
      addDeco(decoSpheres, x, P + 0.39 * scale, z, 0.25 * scale, 0.18 * scale, 0.25 * scale, cap);
      addDeco(decoSpheres, x + 0.1 * scale, P + 0.46 * scale, z, 0.05 * scale, 0.035 * scale, 0.05 * scale, '#ffffff');
    };

    const addToyBlocks = (x: number, z: number, scale: number, colors: string[]) => {
      const s = 0.48 * scale;
      addDeco(decoBoxes, x, P + s / 2, z, s, s, s, colors[0], 0, 0.18, 0);
      addDeco(decoBoxes, x + s * 0.74, P + s * 0.4, z + 0.05 * scale, s * 0.8, s * 0.8, s * 0.8, colors[1], 0, -0.28, 0);
      addDeco(decoBoxes, x + s * 0.26, P + s * 1.26, z, s * 0.85, s * 0.85, s * 0.85, colors[2], 0, 0.4, 0);
      addDeco(decoSpheres, x + s * 0.26, P + s * 1.8, z, 0.1 * scale, 0.1 * scale, 0.1 * scale, '#ffd45e');
    };

    const flagAuras: { mesh: THREE.Mesh; baseScale: number; phase: number }[] = [];
    const flagAuraTexture = createGlowTexture();
    disposables.textures.push(flagAuraTexture);
    const flagAuraGeo = trackGeometry(new THREE.PlaneGeometry(3.2, 3.2));
    flagAuraGeo.rotateX(-Math.PI / 2);
    const flagAuraMat = trackMaterial(
      new THREE.MeshBasicMaterial({
        map: flagAuraTexture,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const addFlagAura = (x: number, z: number, scale: number, phase: number) => {
      const mesh = new THREE.Mesh(flagAuraGeo, flagAuraMat);
      mesh.position.set(x, P + 0.133, z);
      mesh.scale.set(scale, 1, scale);
      scene.add(mesh);
      flagAuras.push({ mesh, baseScale: scale, phase });
    };

    interface WavingFlag {
      geometry: THREE.BufferGeometry;
      base: Float32Array;
      width: number;
      amp: number;
      phase: number;
      speed: number;
    }
    const wavingFlags: WavingFlag[] = [];
    interface Sparkle {
      mesh: THREE.Mesh;
      center: THREE.Vector3;
      radius: number;
      speed: number;
      phase: number;
      baseY: number;
      amp: number;
      scale: number;
    }
    const sparkles: Sparkle[] = [];
    const sparkleMatCache = new Map<string, THREE.MeshBasicMaterial>();
    const getSparkleMaterial = (color: string) => {
      const cached = sparkleMatCache.get(color);
      if (cached) return cached;
      const material = trackMaterial(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 }));
      sparkleMatCache.set(color, material);
      return material;
    };
    const spawnSparkles = (
      cx: number,
      cy: number,
      cz: number,
      count: number,
      spread: number,
      colors: string[],
    ) => {
      for (let i = 0; i < count; i += 1) {
        const scale = 0.085 + (i % 3) * 0.03;
        const mesh = new THREE.Mesh(octaGeo, getSparkleMaterial(colors[i % colors.length]));
        const radius = spread * (0.55 + (i % 4) * 0.16);
        const phase = i * 1.37 + cx * 0.41;
        const baseY = cy + ((i % 3) - 1) * spread * 0.42;
        mesh.scale.setScalar(scale);
        mesh.position.set(
          cx + Math.cos(phase) * radius,
          baseY + Math.sin(phase * 1.7) * 0.1,
          cz + Math.sin(phase) * radius * 0.65,
        );
        scene.add(mesh);
        sparkles.push({
          mesh,
          center: new THREE.Vector3(cx, cy, cz),
          radius,
          speed: 0.65 + (i % 5) * 0.16,
          phase,
          baseY,
          amp: 0.1 + (i % 3) * 0.06,
          scale,
        });
      }
    };

    const addStageFlag = (x: number, z: number, color: string, scale: number, phase: number) => {
      addDeco(decoCylinders, x, P + 1.18 * scale, z, 0.055 * scale, 2.36 * scale, 0.055 * scale, '#fff5df');
      addDeco(decoSpheres, x, P + 2.4 * scale, z, 0.1 * scale, 0.1 * scale, 0.1 * scale, '#ffd45e');

      const flagWidth = 1.26 * scale;
      const flagHeight = 0.83 * scale;
      const texture = createStageFlagTexture(color);
      disposables.textures.push(texture);
      const geometry = trackGeometry(new THREE.PlaneGeometry(flagWidth, flagHeight, 8, 4));
      const base = new Float32Array(geometry.attributes.position.array as Float32Array);
      const material = trackMaterial(
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.05,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(flagWidth / 2 + 0.04 * scale, 0, 0);
      const group = new THREE.Group();
      group.position.set(x + 0.02 * scale, P + 1.94 * scale, z + 0.07);
      group.add(mesh);
      scene.add(group);
      wavingFlags.push({
        geometry,
        base,
        width: flagWidth,
        amp: 0.075 * scale,
        phase,
        speed: 2.4,
      });
      addFlagAura(x, z, 1.0, phase);
      spawnSparkles(
        x + 0.45 * scale,
        P + 2.12 * scale,
        z,
        4,
        0.68 * scale,
        ['#ffd45e', '#fff7d6', color, '#ff9ecb'],
      );
    };

    const addWindmill = (x: number, z: number, scale: number, theme: LevelDef['theme']) => {
      addDeco(decoCylinders, x, P + 0.14 * scale, z, 0.48 * scale, 0.28 * scale, 0.48 * scale, theme.platformSide);
      addDeco(decoCylinders, x, P + 0.66 * scale, z, 0.36 * scale, 1.08 * scale, 0.36 * scale, '#fff1d6');
      addDeco(decoCones, x, P + 1.44 * scale, z, 0.48 * scale, 0.52 * scale, 0.48 * scale, theme.accent);
      const hubY = P + 1.1 * scale;
      addDeco(decoSpheres, x, hubY, z + 0.34 * scale, 0.12 * scale, 0.12 * scale, 0.1 * scale, '#ffd45e');
      for (let i = 0; i < 4; i += 1) {
        const angle = i * (Math.PI / 2) + 0.35;
        addDeco(
          decoBoxes,
          x - Math.sin(angle) * 0.42 * scale,
          hubY + Math.cos(angle) * 0.42 * scale,
          z + 0.31 * scale,
          0.1 * scale,
          0.82 * scale,
          0.05 * scale,
          '#ffffff',
          0,
          0,
          angle,
        );
      }
    };

    const addRainbow = (x: number, y: number, z: number, scale: number, colors: string[]) => {
      const radii = [0.55, 0.72, 0.89, 1.06];
      colors.slice(0, 4).forEach((color, index) => {
        const arcGeo = trackGeometry(new THREE.TorusGeometry(radii[index] * scale, 0.07 * scale, 7, 26, Math.PI));
        const arcMat = trackMaterial(new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
        const arc = new THREE.Mesh(arcGeo, arcMat);
        arc.position.set(x, y, z);
        scene.add(arc);
      });
    };

    const addMountains = (x: number, z: number, scale: number, colors: string[]) => {
      const peaks: [number, number, number, number][] = [
        [0, 0.82, 1.5, 0],
        [0.74, 0.56, 1.05, 0.24],
        [-0.64, 0.48, 0.9, -0.2],
      ];
      peaks.forEach(([dx, radius, height, dz], index) => {
        addDeco(
          decoCones,
          x + dx * scale,
          P + (height * scale) / 2,
          z + dz * scale,
          radius * scale,
          height * scale,
          radius * scale,
          colors[index % colors.length],
        );
        addDeco(
          decoCones,
          x + dx * scale,
          P + height * scale - 0.14 * scale,
          z + dz * scale,
          radius * 0.5 * scale,
          0.38 * scale,
          radius * 0.5 * scale,
          '#ffffff',
        );
      });
    };

    const addCastle = (x: number, z: number, scale: number, theme: LevelDef['theme']) => {
      addDeco(decoBoxes, x, P + 0.36 * scale, z, 1.3 * scale, 0.72 * scale, 0.92 * scale, '#f9f1ff', 0, 0.05, 0);
      const towers: [number, number, number, number][] = [
        [-0.46, 0.27, 1.18, 0],
        [0.08, 0.34, 1.68, 0.25],
        [0.5, 0.25, 1.04, 0],
      ];
      towers.forEach(([dx, radius, height, dz], index) => {
        addDeco(
          decoCylinders,
          x + dx * scale,
          P + (height * scale) / 2,
          z + dz * scale,
          radius * scale,
          height * scale,
          radius * scale,
          '#fff8ef',
        );
        addDeco(
          decoCones,
          x + dx * scale,
          P + height * scale + 0.22 * scale,
          z + dz * scale,
          radius * 1.45 * scale,
          0.46 * scale,
          radius * 1.45 * scale,
          index === 1 ? '#ff8fb8' : '#8fd3ff',
        );
        addDeco(
          decoCylinders,
          x + dx * scale,
          P + height * scale + 0.55 * scale,
          z + dz * scale,
          0.025 * scale,
          0.35 * scale,
          0.025 * scale,
          '#b98262',
        );
        addDeco(
          decoBoxes,
          x + dx * scale + 0.14 * scale,
          P + height * scale + 0.66 * scale,
          z + dz * scale,
          0.27 * scale,
          0.16 * scale,
          0.03 * scale,
          theme.accent,
        );
      });
      addDeco(decoSpheres, x + 0.08 * scale, P + 1.95 * scale, z, 0.16 * scale, 0.16 * scale, 0.16 * scale, '#ffd45e');
    };

    const addWindChime = (x: number, z: number, scale: number) => {
      addDeco(decoCylinders, x, P + 0.8 * scale, z, 0.045 * scale, 1.6 * scale, 0.045 * scale, '#b98262');
      addDeco(decoCylinders, x, P + 1.55 * scale, z, 0.04 * scale, 0.78 * scale, 0.04 * scale, '#b98262', 0, 0, Math.PI / 2);
      const chimeColors = ['#8fd3ff', '#ffd45e', '#ff9ecb'];
      chimeColors.forEach((color, index) => {
        addDeco(
          decoCylinders,
          x + (index - 1) * 0.22 * scale,
          P + (1.22 + index * 0.02) * scale,
          z + 0.02,
          0.045 * scale,
          (0.3 + index * 0.08) * scale,
          0.045 * scale,
          color,
        );
      });
    };

    const starGeo = trackGeometry(
      new THREE.ExtrudeGeometry(createStarShape(1, 0.46), {
        depth: 0.16,
        bevelEnabled: false,
        curveSegments: 4,
      }),
    );
    starGeo.center();
    const starMat = trackMaterial(new THREE.MeshStandardMaterial({ color: 0xffd45e, roughness: 0.45 }));

    const twinkles: { object: THREE.Object3D; baseY: number; phase: number; speed: number; spin: number }[] = [];

    const addFloatingStar = (x: number, y: number, z: number, scale: number, phase: number) => {
      const star = new THREE.Mesh(starGeo, starMat);
      star.scale.setScalar(scale);
      star.position.set(x, y, z);
      scene.add(star);
      twinkles.push({ object: star, baseY: y, phase, speed: 1.6 + (phase % 0.8), spin: 0.5 + (phase % 0.7) });
    };

    let finishFlagGroup: THREE.Group | null = null;
    let finishGlow: THREE.Mesh | null = null;
    let finishRing: THREE.Mesh | null = null;

    const regionKinds: Record<string, string> = {
      'simple-finals': 'meadow',
      'initials-bpmf': 'harbor',
      tones: 'tones',
      initials: 'harbor',
      'compound-finals': 'valley',
      'front-nasal-finals': 'mountain',
      'back-nasal-finals': 'forest',
      'whole-syllables': 'castle',
    };
    const pondPalette: Record<string, [string, string]> = {
      meadow: ['#8fd8ff', '#d9f5ff'],
      tones: ['#9fe7d8', '#e5fbf5'],
      harbor: ['#7fd4ff', '#d6f4ff'],
      valley: ['#a6d8ff', '#e3f6ff'],
      mountain: ['#9bd2ff', '#e2f4ff'],
      forest: ['#72cfe8', '#d4f6ff'],
      castle: ['#8fdcff', '#dff7ff'],
    };

    for (let regionIndex = 0; regionIndex < regionLayouts.length; regionIndex += 1) {
      const region = regionLayouts[regionIndex];
      const theme = region.theme;
      const kind = regionKinds[region.group.id] ?? 'meadow';
      const rng = mulberry32(101 + regionIndex * 733);
      const pickColor = (list: string[]) => list[Math.floor(rng() * list.length)];

      // Entrance: a flat garden nameplate at the head of the patch + a stage flag.
      const entranceZ = region.firstRowZ + 1.16;
      addStageFlag(3.05, entranceZ, theme.accent, 1.04, regionIndex * 1.1);

      const signTexture = createRegionTexture(levels[region.start]);
      disposables.textures.push(signTexture);
      const signGeo = trackGeometry(new THREE.PlaneGeometry(2.5, 0.78));
      signGeo.rotateX(-Math.PI / 2);
      const signMat = trackMaterial(
        new THREE.MeshBasicMaterial({
          map: signTexture,
          transparent: true,
          alphaTest: 0.04,
          side: THREE.DoubleSide,
        }),
      );
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(0, 0.126, region.firstRowZ + 1.5);
      scene.add(sign);

      // Landmark + pond sit between the first two rows on opposite sides.
      const sideZ = region.firstRowZ - GRID_ROW_GAP * 0.52;
      const landmarkSide = regionIndex % 2 === 0 ? -1 : 1;
      const lx = landmarkSide * 3.55;
      const lz = sideZ;
      if (kind === 'meadow') addWindmill(lx, lz, 0.88, theme);
      else if (kind === 'tones') {
        addRainbow(lx, P + 0.06, lz, 0.86, ['#ff8fb8', '#ffd45e', '#8fd3ff', '#8ee3c1']);
        addWindChime(lx + 0.25, lz + 0.35, 0.82);
      } else if (kind === 'harbor') addToyBlocks(lx, lz, 1.02, ['#ff8fb8', '#ffd45e', '#8fd3ff']);
      else if (kind === 'valley') addRainbow(lx, P + 0.06, lz, 0.9, ['#ff8fb8', '#ffd45e', '#8fd3ff', '#8ee3c1']);
      else if (kind === 'mountain') addMountains(lx, lz, 0.9, ['#b7a4ff', '#9b8cff', '#d4c4ff']);
      else if (kind === 'forest') {
        addPine(lx, lz, 1.18, '#259ec6', '#72d6e8');
        addPine(lx + 0.46, lz + 0.3, 0.9, '#2f948c', '#8ee3c1');
        addWindChime(lx - 0.42, lz - 0.35, 0.84);
      } else if (kind === 'castle') addCastle(lx, lz, 0.92, theme);

      const pondSide = -landmarkSide;
      const pondX = pondSide * 3.28;
      const pondZ = sideZ;
      const pondColors = pondPalette[kind] ?? pondPalette.meadow;
      addPond(pondX, pondZ, 0.52, 0.32, pondColors[0], pondColors[1]);
      if (kind === 'harbor') addBoat(pondX + 0.04, pondZ, 0.62, '#ff9f5a', '#ffffff');
      if (kind === 'meadow' || kind === 'tones' || kind === 'valley' || kind === 'forest' || kind === 'castle') {
        addSheep(pondSide * 2.68, pondZ, 0.68);
      }

      for (let rowIndex = 0; rowIndex < region.rows.length; rowIndex += 1) {
        const row = region.rows[rowIndex];
        // Sparse side props: one small prop every other row, alternating sides.
        if (rowIndex % 2 === 0) {
          const side = (rowIndex / 2 + regionIndex) % 2 === 0 ? -1 : 1;
          const sx = side * (3.68 + rng() * 0.32);
          const sz = row.z + (rng() - 0.5) * 0.6;
          const roll = rng();
          if (kind === 'forest' || (kind === 'mountain' && roll < 0.45)) {
            addPine(sx, sz, 0.86 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.foliage));
          } else if (kind === 'valley' && roll < 0.24) {
            addMushroom(sx, sz, 0.74 + rng() * 0.3, pickColor(theme.flowers));
          } else if (roll < 0.4) {
            addTree(sx, sz, 0.86 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.foliage));
          } else if (roll < 0.68) {
            addBush(sx, sz, 0.82 + rng() * 0.22, pickColor(theme.foliage), pickColor(theme.flowers));
          } else if (roll < 0.88) {
            addFlowerPatch(sx, sz, 0.74 + rng() * 0.18, theme, rng);
          } else {
            addRock(sx, sz, 0.78 + rng() * 0.24, pickColor(theme.foliage), kind === 'castle' || kind === 'mountain');
          }
        }

        // Sparse countryside beyond the patch on odd rows only.
        if (rowIndex % 2 === 1) {
          const outerSide = (rowIndex + regionIndex) % 2 === 0 ? -1 : 1;
          const outerX = outerSide * (4.9 + rng() * 0.7);
          const outerZ = row.z + (rng() - 0.5) * 0.7;
          const outerRoll = rng();
          if (outerRoll < 0.45) {
            addTree(outerX, outerZ, 0.95 + rng() * 0.3, pickColor(theme.foliage), pickColor(theme.foliage));
          } else if (outerRoll < 0.75) {
            addBush(outerX, outerZ, 0.88 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.flowers));
          } else {
            addFlowerPatch(outerX, outerZ, 0.82 + rng() * 0.2, theme, rng);
          }
          if (rng() < 0.18) {
            addMound(
              outerSide * (5.3 + rng() * 1.1),
              row.z + (rng() - 0.5) * 0.9,
              1.0 + rng() * 0.45,
              mixColor(theme.platformTop, theme.platformSide, 0.16),
            );
          }
        }
      }

      // Large outer meadow clusters for wide screens (off-screen on phones).
      {
        const span = Math.max(1, region.firstRowZ - region.lastRowZ);
        const wideProps: [number, number, number][] = [
          [-(7.3 + rng() * 1.3), region.firstRowZ - span * 0.3, 1.15 + rng() * 0.25],
          [7.3 + rng() * 1.3, region.firstRowZ - span * 0.72, 1.15 + rng() * 0.25],
        ];
        for (const [wx, wz, wscale] of wideProps) {
          if (kind === 'forest' || kind === 'mountain') {
            addPine(wx, wz, wscale, pickColor(theme.foliage), pickColor(theme.foliage));
          } else {
            addTree(wx, wz, wscale, pickColor(theme.foliage), pickColor(theme.foliage));
          }
          addBush(
            wx + (wx < 0 ? 0.85 : -0.85),
            wz + 0.55,
            wscale * 0.68,
            pickColor(theme.foliage),
            pickColor(theme.flowers),
          );
        }
      }

      // One floating star accent per region.
      {
        const anchorLevel =
          region.start + Math.min(region.end - region.start, Math.floor((region.end - region.start) * 0.45));
        const anchorPos = levelPos(anchorLevel);
        const side = regionIndex % 2 === 0 ? 1 : -1;
        addFloatingStar(
          anchorPos.x + side * (3.45 + rng() * 0.3),
          2.0 + rng() * 0.45,
          anchorPos.z - 0.55,
          0.14 + rng() * 0.04,
          regionIndex * 1.7,
        );
      }
    }

    // Big finish flag just after the last garden patch.
    {
      const lastLayout = regionLayouts[regionLayouts.length - 1];
      const finishX = -1.38;
      const finishZ = lastLayout.lastRowZ - 3.2;
      const finishTheme = lastLayout.theme;
      addDeco(decoCylinders, finishX, P + 0.12, finishZ, 0.64, 0.2, 0.64, '#fff7e6');
      addDeco(decoCylinders, finishX, P + 2.42, finishZ, 0.1, 4.55, 0.1, '#fffaf0');
      for (const bandY of [0.7, 1.45, 2.2, 2.95]) {
        addDeco(decoCylinders, finishX, P + bandY, finishZ, 0.12, 0.16, 0.12, finishTheme.accent);
      }
      addDeco(decoSpheres, finishX, P + 4.84, finishZ, 0.24, 0.24, 0.24, '#ffd45e');
      addDeco(decoSpheres, finishX - 0.12, P + 4.92, finishZ + 0.16, 0.08, 0.08, 0.08, '#fff8e7');

      const finishTexture = createFinishFlagTexture();
      disposables.textures.push(finishTexture);
      const finishGeo = trackGeometry(new THREE.PlaneGeometry(2.8, 1.75, 22, 10));
      const finishBase = new Float32Array(finishGeo.attributes.position.array as Float32Array);
      const finishMat = trackMaterial(
        new THREE.MeshBasicMaterial({ map: finishTexture, side: THREE.DoubleSide }),
      );
      const finishMesh = new THREE.Mesh(finishGeo, finishMat);
      finishMesh.position.set(1.44, 0, 0);
      const group = new THREE.Group();
      group.position.set(finishX, P + 3.4, finishZ + 0.06);
      group.add(finishMesh);
      scene.add(group);
      finishFlagGroup = group;
      wavingFlags.push({
        geometry: finishGeo,
        base: finishBase,
        width: 2.8,
        amp: 0.16,
        phase: 0.4,
        speed: 2.05,
      });

      const finishGlowTexture = createGlowTexture();
      disposables.textures.push(finishGlowTexture);
      const finishGlowGeo = trackGeometry(new THREE.PlaneGeometry(5.6, 5.6));
      finishGlowGeo.rotateX(-Math.PI / 2);
      const finishGlowMat = trackMaterial(
        new THREE.MeshBasicMaterial({
          map: finishGlowTexture,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      finishGlow = new THREE.Mesh(finishGlowGeo, finishGlowMat);
      finishGlow.position.set(finishX, P + 0.135, finishZ);
      scene.add(finishGlow);

      const finishRingGeo = trackGeometry(new THREE.TorusGeometry(1.0, 0.075, 8, 44));
      finishRingGeo.rotateX(-Math.PI / 2);
      const finishRingMat = trackMaterial(
        new THREE.MeshBasicMaterial({ color: 0xffd45e, transparent: true, opacity: 0.8, depthWrite: false }),
      );
      finishRing = new THREE.Mesh(finishRingGeo, finishRingMat);
      finishRing.position.set(finishX, P + 0.28, finishZ);
      scene.add(finishRing);

      spawnSparkles(
        finishX + 1.15,
        P + 3.45,
        finishZ,
        18,
        1.75,
        ['#ffd45e', '#fff7d6', '#ff9ecb', '#8fd3ff'],
      );
    }

    // Build one InstancedMesh per primitive type.
    const decoMaterial = trackMaterial(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0 }),
    );
    const instancedMeshes: THREE.InstancedMesh[] = [];
    const buildInstances = (geometry: THREE.BufferGeometry, items: DecoInstance[]) => {
      if (items.length === 0) return;
      const mesh = new THREE.InstancedMesh(geometry, decoMaterial, items.length);
      const color = new THREE.Color();
      items.forEach((item, index) => {
        mesh.setMatrixAt(index, item.matrix);
        color.set(item.color);
        mesh.setColorAt(index, color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      instancedMeshes.push(mesh);
    };
    buildInstances(sphereGeo, decoSpheres);
    buildInstances(cylinderGeo, decoCylinders);
    buildInstances(dodecaGeo, decoDodecas);
    buildInstances(octaGeo, decoOctas);
    buildInstances(coneGeo, decoCones);
    buildInstances(boxGeo, decoBoxes);

    // --- Level nodes ------------------------------------------------------
    const hitMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({ visible: false, transparent: true, opacity: 0, depthWrite: false }),
    );

    interface NodeRefs {
      group: THREE.Group;
      sprite: THREE.Sprite;
      texture: THREE.CanvasTexture;
      state: NodeState;
      index: number;
    }
    const nodes: NodeRefs[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    levels.forEach((level, index) => {
      const group = new THREE.Group();
      const position = levelPos(index);
      group.position.set(position.x, platformTopY, position.z);

      const texture = createLabelTexture(level, 'locked');
      disposables.textures.push(texture);
      const spriteMaterial = trackMaterial(
        new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
      );
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.y = 0.75;
      sprite.scale.set(1.755, 1.95, 1);
      group.add(sprite);

      const hit = new THREE.Mesh(hitGeo, hitMaterial);
      hit.position.y = 0.95;
      hit.visible = false;
      hit.userData.levelIndex = index;
      group.add(hit);
      hitMeshes.push(hit);

      scene.add(group);
      nodes.push({ group, sprite, texture, state: 'locked', index });
    });

    // Soft feathered contact shadows under every level sticker.
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext('2d');
    if (shadowCtx) {
      const gradient = shadowCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
      gradient.addColorStop(0, 'rgba(45, 35, 80, 0.55)');
      gradient.addColorStop(0.55, 'rgba(45, 35, 80, 0.26)');
      gradient.addColorStop(1, 'rgba(45, 35, 80, 0)');
      shadowCtx.fillStyle = gradient;
      shadowCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    shadowTexture.colorSpace = THREE.SRGBColorSpace;
    disposables.textures.push(shadowTexture);
    const shadowGeo = trackGeometry(new THREE.PlaneGeometry(2.1, 1.75));
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = trackMaterial(
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    const shadowMesh = new THREE.InstancedMesh(shadowGeo, shadowMat, levels.length);
    const shadowMatrix = new THREE.Matrix4();
    levels.forEach((_, index) => {
      const position = levelPos(index);
      shadowMatrix.makeTranslation(position.x, 0.126, position.z);
      shadowMesh.setMatrixAt(index, shadowMatrix);
    });
    shadowMesh.instanceMatrix.needsUpdate = true;
    shadowMesh.frustumCulled = false;
    scene.add(shadowMesh);
    instancedMeshes.push(shadowMesh);

    // Pulsing ring for the current level.
    const currentRingGeo = trackGeometry(new THREE.TorusGeometry(1.02, 0.06, 8, 44));
    currentRingGeo.rotateX(-Math.PI / 2);
    const currentRingMat = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xffcf4a, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    const currentRing = new THREE.Mesh(currentRingGeo, currentRingMat);
    currentRing.position.y = 0.17;
    currentRing.visible = false;
    scene.add(currentRing);

    // Soft golden ground glow under the current node.
    const glowTexture = createGlowTexture();
    disposables.textures.push(glowTexture);
    const glowGeo = trackGeometry(new THREE.PlaneGeometry(3.9, 3.9));
    glowGeo.rotateX(-Math.PI / 2);
    const glowMat = trackMaterial(
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const currentGlow = new THREE.Mesh(glowGeo, glowMat);
    currentGlow.position.y = 0.135;
    currentGlow.visible = false;
    scene.add(currentGlow);

    // Traveling halo that sweeps from the cleared level to the next level.
    const travelGroup = new THREE.Group();
    const travelGlowMat = trackMaterial(
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const travelGlow = new THREE.Mesh(glowGeo, travelGlowMat);
    travelGlow.position.y = 0.14;
    travelGroup.add(travelGlow);
    const travelRingGeo = trackGeometry(new THREE.TorusGeometry(0.96, 0.075, 10, 48));
    travelRingGeo.rotateX(-Math.PI / 2);
    const travelRingMat = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: 0, depthWrite: false }),
    );
    const travelRing = new THREE.Mesh(travelRingGeo, travelRingMat);
    travelRing.position.y = 0.19;
    travelGroup.add(travelRing);
    const travelInnerGeo = trackGeometry(new THREE.TorusGeometry(0.84, 0.038, 8, 44));
    travelInnerGeo.rotateX(-Math.PI / 2);
    const travelInnerMat = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xfff9d6, transparent: true, opacity: 0, depthWrite: false }),
    );
    const travelInner = new THREE.Mesh(travelInnerGeo, travelInnerMat);
    travelInner.position.y = 0.2;
    travelGroup.add(travelInner);
    travelGroup.visible = false;
    scene.add(travelGroup);

    // Star buddy hovers next to the current node.
    const mascotParts = createMascot();
    disposables.geometries.push(...mascotParts.geometries);
    disposables.materials.push(...mascotParts.materials);
    const mascot = mascotParts.group;
    const mascotScale = 0.44;
    mascot.scale.setScalar(mascotScale);
    const mascotStartPos = levelPos(0);
    mascot.position.set(mascotStartPos.x + 1.3, 0.85, mascotStartPos.z + 0.5);
    scene.add(mascot);

    let mascotTargetX = mascotStartPos.x + 1.3;
    let mascotTargetZ = mascotStartPos.z + 0.5;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let dirty = true;
    let activeSprite: THREE.Sprite | null = null;
    let activeNodeGroup: THREE.Group | null = null;

    // --- State updates ----------------------------------------------------
    const updateNodes = (
      nextLearned: Set<string>,
      nextCurrent: number,
      nextUnlockAll: boolean,
    ) => {
      nodes.forEach((node, index) => {
        const level = levels[index];
        const state: NodeState = nextLearned.has(level.id)
          ? 'cleared'
          : nextUnlockAll || index === nextCurrent
            ? 'current'
            : 'locked';
        if (node.state === state) return;
        node.state = state;
        const nextTexture = createLabelTexture(level, state);
        disposables.textures.push(nextTexture);
        node.texture.dispose();
        node.texture = nextTexture;
        const material = node.sprite.material as THREE.SpriteMaterial;
        material.map = nextTexture;
        material.needsUpdate = true;
        node.sprite.scale.set(1.755, 1.95, 1);
      });

      const anchorIndex = nextCurrent >= 0 ? nextCurrent : levels.length - 1;
      if (activeNodeGroup) activeNodeGroup.position.y = 0;
      activeSprite = nextCurrent >= 0 ? nodes[nextCurrent]?.sprite ?? null : null;
      activeNodeGroup = nextCurrent >= 0 ? nodes[nextCurrent]?.group ?? null : null;
      const currentPosition = levelPos(nextCurrent >= 0 ? nextCurrent : anchorIndex);
      const anchorPosition = levelPos(anchorIndex);
      if (nextCurrent >= 0) {
        currentRing.visible = true;
        currentRing.position.set(currentPosition.x, 0.17, currentPosition.z);
        currentGlow.visible = true;
        currentGlow.position.set(currentPosition.x, 0.135, currentPosition.z);
      } else {
        currentRing.visible = false;
        currentGlow.visible = false;
      }
      mascotTargetX = anchorPosition.x + 1.3;
      mascotTargetZ = anchorPosition.z + 0.5;
      if (reducedMotion) {
        mascot.position.x = mascotTargetX;
        mascot.position.z = mascotTargetZ;
      }
      dirty = true;
    };
    updateNodesRef.current = updateNodes;

    // --- Camera / interaction --------------------------------------------
    const firstRowZ = regionLayouts[0].firstRowZ;
    const lastRowZ = regionLayouts[regionLayouts.length - 1].lastRowZ;
    const minCameraZ = lastRowZ - 3.6;
    const maxCameraZ = firstRowZ + 0.6;
    const cameraZForLevel = (index: number) =>
      clamp(levelPos(index).z - 0.85, minCameraZ, maxCameraZ);
    let targetCameraZ = cameraZForLevel(focusRequest.index);
    let displayCameraZ = targetCameraZ;
    let focusSettling = false;
    interface TravelAnim {
      elapsed: number;
      duration: number;
      fromX: number;
      fromZ: number;
      toX: number;
      toZ: number;
      camStart: number;
      camEnd: number;
    }
    let travel: TravelAnim | null = null;
    let lastGroupId: string | null = null;
    let width = 1;
    let height = 1;
    let worldPerPx = 0.03;

    const cameraDistance = () => {
      const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const aspect = width / Math.max(1, height);
      const distanceForWidth = 4.6 / Math.max(0.25, halfFov * aspect);
      return Math.max(21.5, distanceForWidth);
    };

    const updateWorldPerPixel = () => {
      const distance = cameraDistance();
      const zSpan =
        (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / CAMERA_DIR_Y;
      worldPerPx = zSpan / Math.max(1, height);
    };

    const cameraTarget = new THREE.Vector3();
    const placeCamera = () => {
      cameraTarget.set(0, 0.5, displayCameraZ);
      const distance = cameraDistance();
      camera.position.set(
        0,
        cameraTarget.y + distance * CAMERA_DIR_Y,
        cameraTarget.z + distance * CAMERA_DIR_Z,
      );
      camera.lookAt(cameraTarget);
    };

    const updateCamera = (dt: number, immediate = false) => {
      if (reducedMotion || immediate) displayCameraZ = targetCameraZ;
      else {
        // Focus jumps travel a little faster so the level dialog doesn't wait long.
        const smoothing = focusSettling ? 13 : 7.5;
        displayCameraZ += (targetCameraZ - displayCameraZ) * Math.min(1, dt * smoothing);
      }
      placeCamera();
    };

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const updateTravel = (dt: number) => {
      if (!travel) return;
      travel.elapsed += dt;
      const moveT = Math.min(1, travel.elapsed / travel.duration);
      const ease = easeInOutCubic(moveT);
      const x = THREE.MathUtils.lerp(travel.fromX, travel.toX, ease);
      const z = THREE.MathUtils.lerp(travel.fromZ, travel.toZ, ease);
      displayCameraZ = THREE.MathUtils.lerp(travel.camStart, travel.camEnd, ease);
      travelGroup.position.set(x, 0, z);
      if (moveT < 1) {
        const popIn = Math.min(1, travel.elapsed * 8);
        const pulse = (0.7 + popIn * 0.3) * (1 + Math.sin(travel.elapsed * 16) * 0.05);
        travelGroup.visible = true;
        travelGroup.scale.setScalar(pulse);
        travelRingMat.opacity = 0.95;
        travelInnerMat.opacity = 0.95;
        travelGlowMat.opacity = 0.7 + Math.sin(travel.elapsed * 12) * 0.12;
        dirty = true;
        return;
      }
      // Arrival bloom at the next level, then hand control back.
      const settleT = Math.min(1, (travel.elapsed - travel.duration) / 0.2);
      const bloom = 1 + easeInOutCubic(settleT) * 0.65;
      travelGroup.scale.setScalar(bloom);
      const fade = 1 - settleT;
      travelRingMat.opacity = 0.95 * fade;
      travelInnerMat.opacity = 0.95 * fade;
      travelGlowMat.opacity = 0.8 * fade;
      dirty = true;
      if (settleT >= 1 && travel) {
        const finished = travel;
        travel = null;
        travelGroup.visible = false;
        targetCameraZ = finished.camEnd;
        displayCameraZ = finished.camEnd;
        onTravelSettledRef.current?.();
      }
    };

    const startTravel = (from: number, to: number) => {
      flingVelocityZ = 0;
      const fromPos = levelPos(from);
      const toPos = levelPos(to);
      const distance = Math.hypot(toPos.x - fromPos.x, toPos.z - fromPos.z);
      focusSettling = false;
      targetCameraZ = cameraZForLevel(to);
      travel = {
        elapsed: 0,
        duration: clamp(0.52 + distance * 0.07, 0.68, 1.05),
        fromX: fromPos.x,
        fromZ: fromPos.z,
        toX: toPos.x,
        toZ: toPos.z,
        camStart: displayCameraZ,
        camEnd: targetCameraZ,
      };
      travelGroup.position.set(fromPos.x, 0, fromPos.z);
      travelGroup.scale.setScalar(0.7);
      travelGroup.visible = true;
      travelRingMat.opacity = 0.95;
      travelInnerMat.opacity = 0.95;
      travelGlowMat.opacity = 0.7;
      dirty = true;
    };

    const notifyFocusSettled = () => {
      if (!focusSettling) return;
      if (Math.abs(targetCameraZ - displayCameraZ) > 0.03) return;
      focusSettling = false;
      displayCameraZ = targetCameraZ;
      updateCamera(0, true);
      onFocusSettledRef.current?.();
    };

    const resize = () => {
      const nextWidth = container.clientWidth;
      const nextHeight = container.clientHeight;
      if (!nextWidth || !nextHeight) return;
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      updateWorldPerPixel();
      dirty = true;
    };
    resize();
    updateWorldPerPixel();
    updateCamera(1, true);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) dirty = true;
      },
      { threshold: 0.02 },
    );
    visibilityObserver.observe(container);

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        displayCameraZ = targetCameraZ;
        flingVelocityZ = 0;
        if (activeNodeGroup) activeNodeGroup.position.y = 0;
        if (activeSprite) activeSprite.scale.set(1.755, 1.95, 1);
      }
      dirty = true;
    };
    motionQuery.addEventListener?.('change', onMotionChange);

    focusOnRef.current = (index: number) => {
      flingVelocityZ = 0;
      if (travel) {
        travel = null;
        travelGroup.visible = false;
      }
      targetCameraZ = cameraZForLevel(index);
      focusSettling = true;
      if (reducedMotion) displayCameraZ = targetCameraZ;
      dirty = true;
    };
    travelOnRef.current = (from: number, to: number) => {
      if (reducedMotion) {
        travel = null;
        travelGroup.visible = false;
        targetCameraZ = cameraZForLevel(to);
        displayCameraZ = targetCameraZ;
        updateCamera(0, true);
        onTravelSettledRef.current?.();
        return;
      }
      startTravel(from, to);
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const canvas = renderer.domElement;
    const findHitIndex = (clientX: number, clientY: number): number | null => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      scene.updateMatrixWorld(true);
      const first = raycaster.intersectObjects(hitMeshes, false)[0];
      if (!first) return null;
      const index = first.object.userData.levelIndex;
      return typeof index === 'number' ? index : null;
    };

    const pick = (clientX: number, clientY: number) => {
      const index = findHitIndex(clientX, clientY);
      if (index !== null) onLevelSelectRef.current(index);
    };

    let pointerDownId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastY = 0;
    let lastMoveTime = 0;
    let flingVelocityZ = 0;
    let startTime = 0;
    let moved = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerDownId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      lastY = event.clientY;
      startTime = performance.now();
      lastMoveTime = startTime;
      flingVelocityZ = 0;
      moved = false;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is optional; dragging still works without it.
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerDownId !== event.pointerId) return;
      const deltaY = event.clientY - lastY;
      lastY = event.clientY;
      if (!moved && Math.hypot(event.clientX - startX, event.clientY - startY) > 6) {
        moved = true;
        canvas.style.cursor = 'grabbing';
      }
      if (!moved) return;
      // Drag the map with the finger: pulling down brings future levels into view.
      const deltaZ = -deltaY * worldPerPx;
      const now = performance.now();
      targetCameraZ = clamp(targetCameraZ + deltaZ, minCameraZ, maxCameraZ);
      const moveDt = Math.max(8, now - lastMoveTime) / 1000;
      lastMoveTime = now;
      flingVelocityZ = clamp(deltaZ / moveDt, -70, 70);
      if (reducedMotion) displayCameraZ = targetCameraZ;
      dirty = true;
      event.preventDefault();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (pointerDownId !== event.pointerId) return;
      pointerDownId = null;
      canvas.style.cursor = '';
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if the pointer was already released.
      }
      if (!moved && performance.now() - startTime < 700) {
        pick(event.clientX, event.clientY);
      }
      // Quick flick after dragging keeps gliding briefly.
      if (!moved || reducedMotion || performance.now() - lastMoveTime > 90) {
        flingVelocityZ = 0;
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (pointerDownId !== event.pointerId) return;
      pointerDownId = null;
      flingVelocityZ = 0;
      canvas.style.cursor = '';
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      flingVelocityZ = 0;
      const delta = event.deltaMode === 1 ? event.deltaY * 18 : event.deltaY;
      targetCameraZ = clamp(targetCameraZ - delta * 0.012, minCameraZ, maxCameraZ);
      if (reducedMotion) displayCameraZ = targetCameraZ;
      dirty = true;
    };

    const onHoverMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || pointerDownId !== null) return;
      canvas.style.cursor = findHitIndex(event.clientX, event.clientY) !== null ? 'pointer' : '';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointermove', onHoverMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    // --- Animation loop ---------------------------------------------------
    const clockStart = performance.now();
    let frameId = 0;
    let lastFrame = clockStart;

    const renderFrame = (now: number) => {
      frameId = window.requestAnimationFrame(renderFrame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      if (document.hidden || !isVisible) return;

      const elapsed = (now - clockStart) / 1000;

      if (!reducedMotion) {
        if (!travel && pointerDownId === null && flingVelocityZ !== 0) {
          targetCameraZ = clamp(targetCameraZ + flingVelocityZ * dt, minCameraZ, maxCameraZ);
          flingVelocityZ *= Math.exp(-dt * 8.5);
          if (
            Math.abs(flingVelocityZ) < 0.6 ||
            targetCameraZ <= minCameraZ ||
            targetCameraZ >= maxCameraZ
          ) {
            flingVelocityZ = 0;
          }
          dirty = true;
        }
        if (travel) {
          updateTravel(dt);
          placeCamera();
        } else {
          updateCamera(dt);
          notifyFocusSettled();
        }
        twinkles.forEach((item) => {
          item.object.position.y = item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.12;
          item.object.rotation.y = elapsed * item.spin + item.phase;
        });
        if (currentRing.visible) {
          const pulse = 1 + Math.sin(elapsed * 3.2) * 0.08;
          currentRing.scale.set(pulse, 1, pulse);
          const material = currentRing.material as THREE.MeshBasicMaterial;
          material.opacity = 0.62 + Math.sin(elapsed * 3.2) * 0.25;
        }
        if (currentGlow.visible) {
          const glowPulse = 1 + Math.sin(elapsed * 2.4) * 0.06;
          currentGlow.scale.set(glowPulse, 1, glowPulse);
          const material = currentGlow.material as THREE.MeshBasicMaterial;
          material.opacity = 0.44 + Math.sin(elapsed * 2.4) * 0.15;
        }
        if (activeSprite) {
          const spritePulse = 1 + Math.sin(elapsed * 2.8) * 0.028;
          activeSprite.scale.set(1.755 * spritePulse, 1.95 * spritePulse, 1);
        }
        if (activeNodeGroup) {
          activeNodeGroup.position.y = Math.sin(elapsed * 2.6) * 0.055;
        }
        for (const flag of wavingFlags) {
          const position = flag.geometry.attributes.position as THREE.BufferAttribute;
          const array = position.array as Float32Array;
          for (let i = 0; i < array.length; i += 3) {
            const x = flag.base[i];
            const y = flag.base[i + 1];
            const localX = x + flag.width / 2;
            const weight = clamp(localX / flag.width, 0, 1);
            array[i + 2] =
              (Math.sin(localX * 6 + elapsed * flag.speed + flag.phase) +
                0.35 * Math.sin(localX * 11 - elapsed * flag.speed * 1.4 + flag.phase)) *
              flag.amp *
              weight;
            array[i + 1] =
              y +
              Math.sin(localX * 4 + elapsed * flag.speed * 0.7 + flag.phase) *
                flag.amp *
                0.22 *
                weight;
          }
          position.needsUpdate = true;
        }
        if (finishFlagGroup) {
          finishFlagGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.05;
        }
        flagAuraMat.opacity = 0.28 + Math.sin(elapsed * 2.0) * 0.1;
        for (const aura of flagAuras) {
          const auraScale = aura.baseScale * (1 + Math.sin(elapsed * 2.1 + aura.phase) * 0.09);
          aura.mesh.scale.set(auraScale, 1, auraScale);
        }
        if (finishGlow) {
          const glowPulse = 1 + Math.sin(elapsed * 2.2) * 0.08;
          finishGlow.scale.set(glowPulse, 1, glowPulse);
          const material = finishGlow.material as THREE.MeshBasicMaterial;
          material.opacity = 0.4 + Math.sin(elapsed * 2.2) * 0.14;
        }
        if (finishRing) {
          const ringPulse = 1 + Math.sin(elapsed * 2.6) * 0.1;
          finishRing.scale.set(ringPulse, 1, ringPulse);
          const material = finishRing.material as THREE.MeshBasicMaterial;
          material.opacity = 0.55 + Math.sin(elapsed * 2.6) * 0.25;
        }
        for (const sparkle of sparkles) {
          const angle = elapsed * sparkle.speed + sparkle.phase;
          sparkle.mesh.position.x = sparkle.center.x + Math.cos(angle) * sparkle.radius;
          sparkle.mesh.position.z = sparkle.center.z + Math.sin(angle) * sparkle.radius * 0.65;
          sparkle.mesh.position.y =
            sparkle.baseY + Math.sin(elapsed * 1.9 + sparkle.phase * 1.7) * sparkle.amp;
          sparkle.mesh.rotation.y = elapsed * 2.2 + sparkle.phase;
          sparkle.mesh.rotation.x = elapsed * 1.5 + sparkle.phase * 0.6;
          const twinkle = sparkle.scale * (0.7 + 0.35 * Math.sin(elapsed * 3.4 + sparkle.phase * 2.1));
          sparkle.mesh.scale.setScalar(twinkle);
        }
        if (mascot) {
          mascot.position.x += (mascotTargetX - mascot.position.x) * Math.min(1, dt * 5);
          mascot.position.z += (mascotTargetZ - mascot.position.z) * Math.min(1, dt * 5);
          mascot.position.y = 0.85 + Math.sin(elapsed * 2.1) * 0.09;
          mascot.rotation.z = -0.08 + Math.sin(elapsed * 1.6) * 0.05;
        }
      } else {
        updateCamera(dt, true);
        notifyFocusSettled();
        mascot.position.x = mascotTargetX;
        mascot.position.z = mascotTargetZ;
        mascot.position.y = 0.85;
        if (!dirty) return;
      }

      dirty = false;
      const groupId = regionGroupAtZ(displayCameraZ);
      if (groupId !== lastGroupId) {
        lastGroupId = groupId;
        onRegionChangeRef.current(groupId);
      }

      renderer.render(scene, camera);
    };
    frameId = window.requestAnimationFrame(renderFrame);

    updateNodes(learnedRef.current, currentIndexRef.current, unlockAllRef.current);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener?.('change', onMotionChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointermove', onHoverMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('wheel', onWheel);
      updateNodesRef.current = null;
      focusOnRef.current = null;
      travelOnRef.current = null;
      instancedMeshes.forEach((mesh) => mesh.dispose());
      disposables.textures.forEach((texture) => texture.dispose());
      disposables.geometries.forEach((geometry) => geometry.dispose());
      disposables.materials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Scene setup only needs to run once; state changes flow through refs/effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levels]);

  useEffect(() => {
    updateNodesRef.current?.(learned, currentIndex, unlockAll);
  }, [learned, currentIndex, unlockAll]);

  useEffect(() => {
    focusOnRef.current?.(focusRequest.index);
  }, [focusRequest.index, focusRequest.key]);

  useEffect(() => {
    if (travelRequest.key === 0) return;
    travelOnRef.current?.(travelRequest.from, travelRequest.to);
  }, [travelRequest.from, travelRequest.to, travelRequest.key]);

  return <div ref={containerRef} className="map-canvas" />;
}
