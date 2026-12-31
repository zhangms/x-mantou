import { MathUtils, Vector3 } from 'three';
import { registerBodyPlugin } from '../body-plugin';
import { ECLIPSE_LATITUDE_LIMIT } from '../constants';

registerBodyPlugin('eclipse_tint', (plugin, context) => {
  if (plugin.kind !== 'custom') return null;
  const strengthValue = plugin.config?.strength;
  const strength = typeof strengthValue === 'number' ? strengthValue : 1;
  const parentId = context.body.orbit?.parentId;
  if (!parentId) return null;
  const parentPosition = new Vector3();
  const moonPosition = new Vector3();
  const starPosition = new Vector3();
  const relative = new Vector3();
  const antiSun = new Vector3();
  let lastTint = '';
  return {
    update: () => {
      const parent = context.getWorldPosition(parentId);
      const moon = context.getWorldPosition(context.body.id);
      const star = context.getWorldPosition(context.starId);
      if (!parent || !moon || !star) {
        context.setBodyTint(context.body.id, 1, 1, 1);
        lastTint = '';
        return;
      }
      parentPosition.copy(parent);
      moonPosition.copy(moon);
      starPosition.copy(star);
      relative.copy(moonPosition).sub(parentPosition);
      const distance = relative.length();
      if (distance <= 1e-6) {
        context.setBodyTint(context.body.id, 1, 1, 1);
        lastTint = '';
        return;
      }
      antiSun.copy(parentPosition).sub(starPosition);
      const antiSunLength = antiSun.length();
      const latitude = Math.asin(
        MathUtils.clamp(relative.y / distance, -1, 1),
      );
      const alignment =
        antiSunLength <= 1e-6
          ? 0
          : relative.dot(antiSun) / (distance * antiSunLength);
      const nodeStart = Math.PI * (0.5 / 180);
      const node = 1 - MathUtils.clamp(
        (Math.abs(latitude) - nodeStart) /
          (ECLIPSE_LATITUDE_LIMIT - nodeStart),
        0,
        1,
      );
      const full = MathUtils.clamp((alignment - 0.99) / 0.01, 0, 1);
      const eclipse = node * full * strength;
      const tint = `${eclipse.toFixed(3)}`;
      if (tint === lastTint) return;
      lastTint = tint;
      context.setBodyTint(
        context.body.id,
        1 - 0.55 * eclipse,
        1 - 0.8 * eclipse,
        1 - 0.88 * eclipse,
      );
    },
    dispose: () => {
      context.setBodyTint(context.body.id, 1, 1, 1);
      lastTint = '';
    },
  };
});

registerBodyPlugin('eclipse_view_scale', (plugin, context) => {
  if (plugin.kind !== 'custom') return null;
  const parentId = context.body.orbit?.parentId;
  if (!parentId) return null;
  let lastScale = 1;
  return {
    update: () => {
      const active =
        context.isFocused(parentId) ||
        context.isFocused(context.body.id);
      if (!active) {
        if (lastScale !== 1) {
          lastScale = 1;
          context.setStarVisualScale(1);
        }
        return;
      }
      const moon = context.getWorldPosition(context.body.id);
      const star = context.getWorldPosition(context.starId);
      const moonRadius = context.getWorldScale(context.body.id);
      const starRadius = context.getStarRadius();
      const camera = context.getCameraPosition();
      if (
        !moon ||
        !star ||
        moonRadius === null ||
        moonRadius <= 0 ||
        starRadius <= 0
      ) {
        return;
      }
      const moonDistance = camera.distanceTo(moon);
      const starDistance = camera.distanceTo(star);
      if (moonDistance <= 1e-6 || starDistance <= 1e-6) return;
      const moonAngularRadius = Math.atan(moonRadius / moonDistance);
      const scale = MathUtils.clamp(
        (Math.tan(moonAngularRadius) * starDistance) / starRadius,
        0.02,
        1,
      );
      if (Math.abs(scale - lastScale) < 0.001) return;
      lastScale = scale;
      context.setStarVisualScale(scale);
    },
    dispose: () => {
      context.setStarVisualScale(1);
      lastScale = 1;
    },
  };
});
