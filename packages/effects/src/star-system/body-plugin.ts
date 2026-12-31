import type { Vector3 } from 'three';
import type { BodyPluginSpec, BodySpec } from './spec';
import type { MoonPhaseState } from './scene';

export type BodyPluginContext = {
  body: BodySpec;
  starId: string;
  selectedMoonId: () => string | null;
  getWorldPosition: (id: string) => Vector3 | null;
  getWorldScale: (id: string) => number | null;
  getCameraPosition: () => Vector3;
  getStarRadius: () => number;
  isFocused: (id: string) => boolean;
  setStarVisualScale: (scale: number) => void;
  setMoonPhase: (phase: MoonPhaseState | null) => void;
  setBodyTint: (id: string, r: number, g: number, b: number) => void;
};

export type BodyPlugin = {
  update: () => void;
  dispose?: () => void;
};

export type BodyPluginFactory = (
  spec: BodyPluginSpec,
  context: BodyPluginContext,
) => BodyPlugin | null;

const factories = new Map<string, BodyPluginFactory>();

export function registerBodyPlugin(
  kind: string,
  factory: BodyPluginFactory,
) {
  factories.set(kind, factory);
}

export function createBodyPlugins(
  spec: BodySpec,
  context: BodyPluginContext,
): BodyPlugin[] {
  const plugins: BodyPlugin[] = [];
  for (const plugin of spec.plugins ?? []) {
    const key = plugin.kind === 'custom' ? plugin.id : plugin.kind;
    const factory = factories.get(key);
    if (!factory) continue;
    const instance = factory(plugin, context);
    if (instance) plugins.push(instance);
  }
  return plugins;
}

registerBodyPlugin('moon_phase', (plugin, context) => {
  if (plugin.kind !== 'moon_phase') return null;
  let lastKey = '';
  return {
    update: () => {
      const selectedMoonId = context.selectedMoonId();
      if (selectedMoonId !== context.body.id) {
        if (lastKey) {
          lastKey = '';
          context.setMoonPhase(null);
        }
        return;
      }
      const parentId = context.body.orbit?.parentId;
      if (!parentId) return;
      const parent = context.getWorldPosition(parentId);
      const moon = context.getWorldPosition(context.body.id);
      if (!parent || !moon) return;
      const sunLongitude = Math.atan2(parent.z, -parent.x);
      const moonLongitude = Math.atan2(
        -(moon.z - parent.z),
        moon.x - parent.x,
      );
      let elongation =
        ((moonLongitude - sunLongitude) * 180) / Math.PI;
      elongation = ((elongation + 540) % 360) - 180;
      const radians = (elongation * Math.PI) / 180;
      const percent = Math.round(
        ((1 - Math.cos(radians)) / 2) * 100,
      );
      const absolute = Math.abs(elongation);
      let phaseIndex = 4;
      if (absolute < 22.5) {
        phaseIndex = 0;
      } else if (absolute < 67.5) {
        phaseIndex = elongation >= 0 ? 1 : 7;
      } else if (absolute < 112.5) {
        phaseIndex = elongation >= 0 ? 2 : 6;
      } else if (absolute < 157.5) {
        phaseIndex = elongation >= 0 ? 3 : 5;
      }
      const key = `${phaseIndex}:${percent}`;
      if (key === lastKey) return;
      lastKey = key;
      context.setMoonPhase({ index: phaseIndex, percent });
    },
    dispose: () => {
      lastKey = '';
    },
  };
});
