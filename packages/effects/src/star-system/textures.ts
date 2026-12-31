import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from 'three';
import type { BodySpec } from './spec';
import { TAU } from './constants';
import { makeRandom } from './random';

export type TextureProvider = {
  loadPlanetTexture: (spec: BodySpec) => Texture;
  loadStarTexture: (spec: BodySpec) => Texture;
  loadMoonTexture: (spec: BodySpec) => Texture | null;
};

function resolveTextureUrl(texture: string | undefined) {
  if (!texture) return undefined;
  if (
    texture.startsWith('data:') ||
    texture.startsWith('blob:') ||
    texture.startsWith('http:') ||
    texture.startsWith('https:') ||
    texture.startsWith('/') ||
    texture.startsWith('./') ||
    texture.startsWith('../') ||
    /\.(png|jpe?g|webp|ktx2?)$/i.test(texture)
  ) {
    return texture;
  }
  return undefined;
}

export function loadTextureUrl(url: string): Texture {
  const texture = new TextureLoader().load(url);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createSolidTexture(color: number): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export const genericTextureProvider: TextureProvider = {
  loadPlanetTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture);
    return url ? loadTextureUrl(url) : createSolidTexture(spec.render.color);
  },
  loadStarTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture);
    return url ? loadTextureUrl(url) : createSolidTexture(spec.render.color);
  },
  loadMoonTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture);
    return url ? loadTextureUrl(url) : null;
  },
};

export function createGlowTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (!context) return texture;
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, 'rgba(255, 246, 220, 1)');
  gradient.addColorStop(0.18, 'rgba(255, 205, 120, 0.75)');
  gradient.addColorStop(0.45, 'rgba(255, 140, 50, 0.22)');
  gradient.addColorStop(1, 'rgba(255, 110, 20, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return texture;
}

export function createRingTexture(): CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  if (!context) return texture;
  context.translate(size / 2, size / 2);
  const random = makeRandom(0x51a7);
  const colors = ['#e8dcc0', '#cbb88f', '#f3ead0', '#b8a47c', '#d9c8a4'];
  for (let ratio = 0.57; ratio <= 1; ratio += 0.0022) {
    if (ratio > 0.74 && ratio < 0.79) continue;
    context.globalAlpha = MathUtils.clamp(
      (0.22 + random() * 0.45) *
        (1 - Math.max(0, ratio - 0.92) * 7),
      0,
      0.85,
    );
    context.strokeStyle =
      colors[Math.floor(random() * colors.length)] ?? '#d9c8a4';
    context.lineWidth = 1 + random() * 2.2;
    context.beginPath();
    context.arc(0, 0, ratio * (size / 2 - 2), 0, TAU);
    context.stroke();
  }
  context.globalAlpha = 1;
  return texture;
}
