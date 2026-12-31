import type { BodySpec, Elements, StarSystemSpec } from './spec';
import { CENTURY_DAYS } from './constants';
import { createOrbitLayout } from './layout';

export type BodyModel = {
  id: string;
  type: BodySpec['basic']['type'];
  comment: string;
  parentId?: string;
  parent?: BodyModel;
  depth: number;
  luminous: boolean;
  massKg?: number;
  radiusKm?: number;
  elements?: Elements;
  displayRadius?: number;
  displayScale: number;
  orbitRadius?: number;
  orbitalPeriodDays?: number;
  angularSpeedDegPerDay?: number;
  meanAnomalyDeg?: number;
  argumentOfPeriapsis?: number;
  inclination?: number;
  node?: number;
  spec: BodySpec;
  children: BodyModel[];
};

export type StarSystemModel = {
  id: string;
  comment: string;
  roots: readonly BodyModel[];
  stars: readonly BodyModel[];
  planets: readonly BodyModel[];
  moons: readonly BodyModel[];
  belts: readonly BodyModel[];
  bodies: readonly BodyModel[];
  primaryStar: BodyModel;
  byId: ReadonlyMap<string, BodyModel>;
};

export function createStarSystemModel(
  system: StarSystemSpec,
  centuries = 0,
): StarSystemModel {
  const byId = new Map<string, BodyModel>();
  const layout = createOrbitLayout(system.bodies, system.scale, centuries);
  const radiusOf = (spec: BodySpec) => {
    if (spec.render.diameterKm !== undefined) {
      return spec.render.diameterKm / 2;
    }
    if (spec.render.radiusEarth !== undefined) {
      return spec.render.radiusEarth * 6_371;
    }
    return undefined;
  };
  const bodies = system.bodies.map((spec) => {
    if (byId.has(spec.id)) {
      throw new Error(`duplicate body id: ${spec.id}`);
    }
    const children: BodyModel[] = [];
    const motion = spec.orbit;
    const angularSpeedDegPerDay =
      motion?.period !== undefined && motion.period !== 0
        ? 360 / motion.period
        : motion?.elements !== undefined
          ? motion.elements.L[1] / CENTURY_DAYS
          : undefined;
    const layoutEntry = layout.get(spec.id);
    const body: BodyModel = {
      id: spec.id,
      type: spec.basic.type,
      comment: spec.basic.comment,
      parentId: motion?.parentId,
      depth: 0,
      luminous: spec.basic.luminous,
      massKg: spec.basic.massKg,
      radiusKm: radiusOf(spec),
      elements: motion?.elements,
      displayRadius: layoutEntry?.displayRadius ?? motion?.displayRadius,
      displayScale: layoutEntry?.displayScale ?? 1,
      orbitRadius: motion?.displayRadius,
      orbitalPeriodDays:
        motion?.period ??
        (angularSpeedDegPerDay
          ? 360 / Math.abs(angularSpeedDegPerDay)
          : undefined),
      angularSpeedDegPerDay,
      meanAnomalyDeg: motion?.meanAnomalyDeg,
      argumentOfPeriapsis: motion?.argumentOfPeriapsis,
      inclination: motion?.inclination,
      node: motion?.node,
      spec,
      children,
    };
    byId.set(body.id, body);
    return body;
  });
  for (const body of bodies) {
    if (!body.parentId) continue;
    const parent = byId.get(body.parentId);
    if (!parent) {
      throw new Error(
        `unknown parent ${body.parentId} for body ${body.id}`,
      );
    }
    parent.children.push(body);
    body.parent = parent;
  }
  for (const body of bodies) {
    let current: BodyModel | undefined = body;
    let steps = 0;
    while (current?.parent) {
      current = current.parent;
      steps += 1;
      if (steps > bodies.length) {
        throw new Error(
          `system ${system.id} has a parent cycle at ${body.id}`,
        );
      }
    }
  }
  const roots = bodies.filter((body) => !body.parent);
  if (roots.length === 0) {
    throw new Error(`system ${system.id} has no root body`);
  }
  const stars = bodies.filter((body) => body.type === 'star');
  const planets = bodies.filter((body) => body.type === 'planet');
  const moons = bodies.filter((body) => body.type === 'moon');
  const belts = bodies.filter((body) => body.type === 'belt');
  const primaryStar =
    stars.find((body) => !body.parent) ?? stars[0];
  if (!primaryStar) {
    throw new Error(`system ${system.id} has no star`);
  }
  const setDepth = (body: BodyModel, depth: number) => {
    body.depth = depth;
    for (const child of body.children) setDepth(child, depth + 1);
  };
  for (const root of roots) setDepth(root, 0);
  return {
    id: system.id,
    comment: system.comment,
    roots,
    stars,
    planets,
    moons,
    belts,
    bodies,
    primaryStar,
    byId,
  };
}
