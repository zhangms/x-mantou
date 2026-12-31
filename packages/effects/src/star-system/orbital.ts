import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import type { BodyOrbit, Elements, SystemScaleSpec } from './spec';
import {
  CENTURY_DAYS,
  ORBIT_DISTANCE_EXPONENT,
  ORBIT_DISTANCE_OFFSET,
  ORBIT_DISTANCE_SCALE,
  ORBIT_MIN_CLEARANCE,
  TAU,
} from './constants';

const OBLIQUITY = MathUtils.degToRad(23.4392911);
const ORBIT_SEGMENTS = 256;

export type OrbitScale = {
  offset: number;
  scale: number;
  exponent: number;
  minClearance: number;
};

export function resolveOrbitScale(
  scale?: Partial<SystemScaleSpec>,
): OrbitScale {
  return {
    offset: scale?.offset ?? ORBIT_DISTANCE_OFFSET,
    scale: scale?.scale ?? ORBIT_DISTANCE_SCALE,
    exponent: scale?.exponent ?? ORBIT_DISTANCE_EXPONENT,
    minClearance: scale?.minClearance ?? ORBIT_MIN_CLEARANCE,
  };
}

function equatorialToScene(x: number, y: number, z: number) {
  const eclipticY = y * Math.cos(OBLIQUITY) + z * Math.sin(OBLIQUITY);
  const eclipticZ = -y * Math.sin(OBLIQUITY) + z * Math.cos(OBLIQUITY);
  return new Vector3(x, eclipticZ, -eclipticY);
}

function scenePole(ra: number, dec: number) {
  const rightAscension = MathUtils.degToRad(ra);
  const declination = MathUtils.degToRad(dec);
  return equatorialToScene(
    Math.cos(declination) * Math.cos(rightAscension),
    Math.cos(declination) * Math.sin(rightAscension),
    Math.sin(declination),
  );
}

export function bodyOrientation(ra: number, dec: number) {
  const pole = scenePole(ra, dec).normalize();
  const rightAscension = MathUtils.degToRad(ra);
  const node = equatorialToScene(
    -Math.sin(rightAscension),
    Math.cos(rightAscension),
    0,
  );
  node.addScaledVector(pole, -node.dot(pole));
  if (node.lengthSq() < 1e-12) {
    node.set(1, 0, 0).addScaledVector(pole, -pole.x);
  }
  node.normalize();
  const third = new Vector3().crossVectors(node, pole).normalize();
  const basis = new Matrix4().makeBasis(node, pole, third);
  return new Quaternion().setFromRotationMatrix(basis);
}

export function displayRadius(radius: number, scale: OrbitScale) {
  return scale.offset + scale.scale * Math.pow(radius, scale.exponent);
}

function solveKepler(meanAnomaly: number, eccentricity: number) {
  let anomaly = meanAnomaly % TAU;
  if (anomaly > Math.PI) anomaly -= TAU;
  if (anomaly < -Math.PI) anomaly += TAU;
  let eccentricAnomaly = anomaly;
  for (let i = 0; i < 10; i += 1) {
    eccentricAnomaly -=
      (eccentricAnomaly -
        eccentricity * Math.sin(eccentricAnomaly) -
        anomaly) /
      (1 - eccentricity * Math.cos(eccentricAnomaly));
  }
  return eccentricAnomaly;
}

export function elementsFromSimpleOrbit(
  orbit: BodyOrbit,
  radius: number,
): Elements {
  const direction = orbit.direction ?? 1;
  const period = orbit.period && orbit.period !== 0 ? orbit.period : 1;
  const node = orbit.node ?? 0;
  const argumentOfPeriapsis = orbit.argumentOfPeriapsis ?? 0;
  const varpi = node + argumentOfPeriapsis;
  const rate = (360 / period) * direction;
  const epochDays = orbit.epochDays ?? 0;
  const meanAnomaly = orbit.meanAnomalyDeg ?? 0;
  return {
    a: [radius, 0],
    e: [orbit.eccentricity ?? 0, 0],
    i: [orbit.inclination ?? 0, 0],
    L: [meanAnomaly + varpi - rate * epochDays, rate * CENTURY_DAYS],
    varpi: [varpi, 0],
    node: [node, 0],
  };
}

export function positionAt(elements: Elements, centuries: number) {
  const a = elements.a[0] + elements.a[1] * centuries;
  const e = elements.e[0] + elements.e[1] * centuries;
  const inclination = MathUtils.degToRad(
    elements.i[0] + elements.i[1] * centuries,
  );
  const meanLongitude = MathUtils.degToRad(
    elements.L[0] + elements.L[1] * centuries,
  );
  const varpi = MathUtils.degToRad(
    elements.varpi[0] + elements.varpi[1] * centuries,
  );
  const node = MathUtils.degToRad(
    elements.node[0] + elements.node[1] * centuries,
  );
  const omega = varpi - node;
  const eccentricAnomaly = solveKepler(meanLongitude - varpi, e);
  const trueAnomaly = Math.atan2(
    Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly),
    Math.cos(eccentricAnomaly) - e,
  );
  const radius = a * (1 - e * Math.cos(eccentricAnomaly));
  const argument = trueAnomaly + omega;
  const cosNode = Math.cos(node);
  const sinNode = Math.sin(node);
  const cosArgument = Math.cos(argument);
  const sinArgument = Math.sin(argument);
  const cosInclination = Math.cos(inclination);
  return {
    x:
      radius *
      (cosNode * cosArgument - sinNode * sinArgument * cosInclination),
    y:
      radius *
      (sinNode * cosArgument + cosNode * sinArgument * cosInclination),
    z: radius * sinArgument * Math.sin(inclination),
    radius,
  };
}

export function orbitPoints(
  elements: Elements,
  centuries: number,
  displayScale: number,
): Vector3[] {
  const a = elements.a[0] + elements.a[1] * centuries;
  const e = elements.e[0] + elements.e[1] * centuries;
  const inclination = MathUtils.degToRad(
    elements.i[0] + elements.i[1] * centuries,
  );
  const varpi = MathUtils.degToRad(
    elements.varpi[0] + elements.varpi[1] * centuries,
  );
  const node = MathUtils.degToRad(
    elements.node[0] + elements.node[1] * centuries,
  );
  const omega = varpi - node;
  const cosNode = Math.cos(node);
  const sinNode = Math.sin(node);
  const cosInclination = Math.cos(inclination);
  const points: Vector3[] = [];
  for (let step = 0; step < ORBIT_SEGMENTS; step += 1) {
    const eccentricAnomaly = (step / ORBIT_SEGMENTS) * TAU;
    const radius = a * (1 - e * Math.cos(eccentricAnomaly));
    const trueAnomaly =
      2 *
      Math.atan2(
        Math.sqrt(1 + e) * Math.sin(eccentricAnomaly / 2),
        Math.sqrt(1 - e) * Math.cos(eccentricAnomaly / 2),
      );
    const argument = trueAnomaly + omega;
    const x =
      radius *
      (cosNode * Math.cos(argument) -
        sinNode * Math.sin(argument) * cosInclination);
    const y =
      radius *
      (sinNode * Math.cos(argument) +
        cosNode * Math.sin(argument) * cosInclination);
    const z = radius * Math.sin(argument) * Math.sin(inclination);
    points.push(
      new Vector3(x * displayScale, z * displayScale, -y * displayScale),
    );
  }
  return points;
}
