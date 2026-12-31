import {
  createSolidTexture,
  loadTextureUrl,
  type TextureProvider,
} from '../textures';
import earthTextureUrl from './textures/earth_atmos_2048.jpg';
import jupiterTextureUrl from './textures/jupiter.jpg';
import marsTextureUrl from './textures/mars.jpg';
import mercuryTextureUrl from './textures/mercury.jpg';
import moonTextureUrl from './textures/moon_1024.jpg';
import neptuneTextureUrl from './textures/neptune.jpg';
import saturnTextureUrl from './textures/saturn.jpg';
import sunTextureUrl from './textures/sun.jpg';
import uranusTextureUrl from './textures/uranus.jpg';
import venusTextureUrl from './textures/venus.jpg';

const BODY_TEXTURE_URLS: Record<string, string> = {
  sun: sunTextureUrl,
  moon: moonTextureUrl,
  mercury: mercuryTextureUrl,
  venus: venusTextureUrl,
  earth: earthTextureUrl,
  mars: marsTextureUrl,
  jupiter: jupiterTextureUrl,
  saturn: saturnTextureUrl,
  uranus: uranusTextureUrl,
  neptune: neptuneTextureUrl,
};

function resolveTextureUrl(texture: string | undefined) {
  if (!texture) return undefined;
  return BODY_TEXTURE_URLS[texture] ?? texture;
}

export const solarTextureProvider: TextureProvider = {
  loadPlanetTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture);
    return url ? loadTextureUrl(url) : createSolidTexture(spec.render.color);
  },
  loadStarTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture) ?? sunTextureUrl;
    return loadTextureUrl(url);
  },
  loadMoonTexture: (spec) => {
    const url = resolveTextureUrl(spec.render.texture);
    return url ? loadTextureUrl(url) : null;
  },
};
