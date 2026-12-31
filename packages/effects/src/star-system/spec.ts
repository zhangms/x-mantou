import type { MessageKey } from './i18n';

export type Pair = readonly [number, number];

export type Elements = {
  a: Pair;
  e: Pair;
  i: Pair;
  L: Pair;
  varpi: Pair;
  node: Pair;
};

export type BodyId = string;

export type BodyType = 'star' | 'planet' | 'moon' | 'belt';

export type BodyInfoValue =
  | { kind: 'key'; key: MessageKey }
  | { kind: 'text'; text: string }
  | {
      kind: 'number';
      value: number;
      unitKey?: MessageKey;
      suffix?: string;
      digits?: number;
    }
  | {
      kind: 'range';
      min: number;
      max: number;
      unitKey?: MessageKey;
      digits?: number;
    };

export type BodyInfoEntry = {
  key: MessageKey;
  value: BodyInfoValue;
};

export type RingSpec = {
  inner: number;
  outer: number;
  opacity: number;
  color: number;
  texture?: boolean;
};

export type AsteroidBeltSpec = {
  inner: number;
  outer: number;
  thickness?: number;
  particleSize?: number;
  opacity?: number;
  count?: number;
};

export type BodyOrbit = {
  parentId?: BodyId;
  elements?: Elements;
  displayRadius?: number;
  visualRadius?: number;
  semiMajorAxisKm?: number;
  eccentricity?: number;
  epochDays?: number;
  period?: number;
  meanAnomalyDeg?: number;
  argumentOfPeriapsis?: number;
  direction?: 1 | -1;
  inclination?: number;
  node?: number;
  frame?: 'ecliptic' | 'pole';
  framePole?: { ra: number; dec: number };
  showOrbit?: boolean;
};

export type BasicInfo = {
  type: BodyType;
  nameKey: MessageKey;
  englishNameKey: MessageKey;
  comment: string;
  massKg?: number;
  luminous: boolean;
};

export type RenderSpec = {
  texture?: string;
  color: number;
  size?: number;
  radiusEarth?: number;
  diameterKm?: number;
  shape?: 'sphere';
  roughness?: number;
  atmosphere?: { color: number; opacity: number; scale: number };
  ring?: RingSpec;
  belt?: AsteroidBeltSpec;
};

export type RotationSpec = {
  pole?: { ra: number; dec: number };
  rotation?: { w0: number; rate: number };
  tidallyLocked?: boolean;
};

export type BodyPluginSpec =
  | {
      kind: 'moon_phase';
      phaseKeys: readonly MessageKey[];
    }
  | {
      kind: 'custom';
      id: string;
      config?: Readonly<Record<string, unknown>>;
    };

export type BodySpec = {
  id: BodyId;
  basic: BasicInfo;
  render: RenderSpec;
  rotation: RotationSpec;
  orbit?: BodyOrbit;
  infos: readonly BodyInfoEntry[];
  plugins?: readonly BodyPluginSpec[];
};

export type SystemScaleSpec = {
  offset: number;
  scale: number;
  exponent: number;
  minClearance: number;
};

export type SystemTimeSpec = {
  epochDays?: number;
  daysPerSecond?: number;
  speeds?: readonly number[];
};

export type StarSystemSpec = {
  id: string;
  comment: string;
  defaultFocusId?: string;
  view?: {
    cameraPosition?: { x: number; y: number; z: number };
    cameraTarget?: { x: number; y: number; z: number };
  };
  scale?: Partial<SystemScaleSpec>;
  time?: SystemTimeSpec;
  bodies: readonly BodySpec[];
};

export function moonPhaseKeys(
  spec: BodySpec,
): readonly MessageKey[] | undefined {
  return spec.plugins?.find(
    (plugin) => plugin.kind === 'moon_phase',
  )?.phaseKeys;
}
