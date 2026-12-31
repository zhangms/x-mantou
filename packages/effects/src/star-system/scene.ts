import { Texture } from 'three';
import type {
  BufferGeometry,
  Group,
  LineLoop,
  Material,
  Mesh,
  Object3D,
  Points,
  Quaternion,
  Vector3,
} from 'three';
import type { BodyOrbit, BodySpec, Elements } from './spec';
import type { BodyModel } from './model';

export type BodyRuntime = {
  spec: BodySpec;
  model: BodyModel;
  index: number;
  parent: BodyRuntime | null;
  frame: Group;
  node: Group;
  tilt: Group;
  mesh: Mesh | null;
  orbitLine: LineLoop | null;
  sceneRadius: number;
  orbitDistance: number;
  displayScale: number;
  elements?: Elements;
  motion: BodyOrbit;
  belt: Points | null;
  beltHit: Mesh | null;
  tidallyLocked: boolean;
  spinW0: number;
  spinRate: number;
  baseRotation: number;
  children: BodyRuntime[];
};

export type MoonPhaseState = {
  index: number;
  percent: number;
};

export type PoleViewTransition = {
  startedAt: number;
  target: Object3D;
  fromDir: Vector3;
  axis: Vector3;
  angle: number;
  fromDistance: number;
  toDistance: number;
  fromQuaternion: Quaternion;
  fromUp: Vector3;
};

export function disposeScene(root: Object3D) {
  root.traverse((object) => {
    const renderable = object as unknown as {
      geometry?: BufferGeometry;
      material?: Material | Material[];
    };
    renderable.geometry?.dispose();
    const materials = renderable.material
      ? Array.isArray(renderable.material)
        ? renderable.material
        : [renderable.material]
      : [];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) value.dispose();
      }
      material.dispose();
    }
  });
}
