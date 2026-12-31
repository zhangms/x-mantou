import type { BodySpec, SystemScaleSpec } from './spec';
import { displayRadius, resolveOrbitScale } from './orbital';

type OrbitLayoutEntry = {
  displayRadius: number;
  displayScale: number;
};

type OrbitLayout = ReadonlyMap<string, OrbitLayoutEntry>;

export function createOrbitLayout(
  bodies: readonly BodySpec[],
  scaleSpec?: Partial<SystemScaleSpec>,
  centuries = 0,
): OrbitLayout {
  const scale = resolveOrbitScale(scaleSpec);
  const groups = new Map<string, BodySpec[]>();
  const entries = new Map<string, OrbitLayoutEntry>();
  for (const body of bodies) {
    const orbit = body.orbit;
    if (!orbit?.elements) continue;
    const semiMajorAxis =
      orbit.elements.a[0] + orbit.elements.a[1] * centuries;
    if (orbit.displayRadius !== undefined) {
      entries.set(body.id, {
        displayRadius: orbit.displayRadius,
        displayScale: orbit.displayRadius / semiMajorAxis,
      });
      continue;
    }
    const key = orbit.parentId ?? '';
    const group = groups.get(key);
    if (group) {
      group.push(body);
    } else {
      groups.set(key, [body]);
    }
  }
  for (const group of groups.values()) {
    group.sort((left, right) => {
      const leftElements = left.orbit!.elements!;
      const rightElements = right.orbit!.elements!;
      return (
        leftElements.a[0] +
        leftElements.a[1] * centuries -
        (rightElements.a[0] + rightElements.a[1] * centuries)
      );
    });
    const displayRadii = group.map((body) =>
      displayRadius(
        body.orbit!.elements!.a[0] +
          body.orbit!.elements!.a[1] * centuries,
        scale,
      ),
    );
    for (let index = 1; index < displayRadii.length; index += 1) {
      const inner = group[index - 1];
      const current = group[index];
      if (!inner || !current) continue;
      const innerEccentricity =
        inner.orbit!.elements!.e[0] + inner.orbit!.elements!.e[1] * centuries;
      const eccentricity =
        current.orbit!.elements!.e[0] +
        current.orbit!.elements!.e[1] * centuries;
      const innerAphelion = (displayRadii[index - 1] ?? 0) * (1 + innerEccentricity);
      const minimum =
        (innerAphelion + scale.minClearance) / (1 - eccentricity);
      displayRadii[index] = Math.max(displayRadii[index] ?? 0, minimum);
    }
    group.forEach((body, index) => {
      const semiMajorAxis =
        body.orbit!.elements!.a[0] +
        body.orbit!.elements!.a[1] * centuries;
      const radius = displayRadii[index] ?? semiMajorAxis;
      entries.set(body.id, {
        displayRadius: radius,
        displayScale: radius / semiMajorAxis,
      });
    });
  }
  return entries;
}
