import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { LevelDef } from '../lib/levels';

interface GameMapProps {
  levels: LevelDef[];
  learned: Set<string>;
  currentIndex: number;
  focusRequest: { index: number; key: number };
  onLevelSelect: (index: number) => void;
  onRegionChange: (groupId: string) => void;
  onError: () => void;
}

type NodeState = 'cleared' | 'current' | 'locked';

const Z_STEP = 3.15;
const PLATFORM_TOP = 0.12;
const FOV = 38;
const CAMERA_DIR_Y = 0.777;
const CAMERA_DIR_Z = 0.629;
const NODE_X_AMP = 2.25;
const NODE_STATE_COLORS: Record<NodeState, string> = {
  cleared: '#35c99f',
  current: '#ffb22c',
  locked: '#c9c4dd',
};

function levelX(index: number): number {
  return Math.sin(index * 0.9) * NODE_X_AMP + Math.sin(index * 0.3) * 0.16;
}

function levelZ(index: number): number {
  return -index * Z_STEP;
}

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
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 8, Math.PI, 0);
  ctx.stroke();
  roundRectPath(ctx, cx - 11, cy - 5, 22, 17, 5);
  ctx.fill();
}

function createLabelTexture(level: LevelDef, state: NodeState): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const bg = state === 'cleared' ? '#fff5dd' : state === 'current' ? '#fffdf2' : '#efecf7';
  const border = state === 'cleared' ? '#f2b33d' : state === 'current' ? '#ff9b3d' : '#c9c3dc';
  const ink = state === 'cleared' ? '#7a4a00' : state === 'current' ? '#3d3363' : '#8f88a8';

  ctx.save();
  ctx.shadowColor = 'rgba(61, 51, 99, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, 8, 8, 240, 140, 36);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = state === 'current' ? 8 : 6;
  ctx.strokeStyle = border;
  roundRectPath(ctx, 8, 8, 240, 140, 36);
  ctx.stroke();

  // Keep a white inner highlight along the top edge for a soft toy-card feel.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, 22);
  ctx.lineTo(222, 22);
  ctx.stroke();

  const text = level.item.pinyin;
  let fontSize = 86;
  const fontFamily =
    '"Arial Rounded MT Bold", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  do {
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    fontSize -= 2;
  } while (ctx.measureText(text).width > 184 && fontSize > 42);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 122, 64);

  const badgeX = 212;
  const badgeY = 118;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 23, 0, Math.PI * 2);
  ctx.fillStyle = state === 'cleared' ? '#ffd45e' : state === 'current' ? '#ff9b3d' : '#dcd7eb';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  if (state === 'cleared') {
    ctx.fillStyle = '#a86a00';
    drawStar(ctx, badgeX, badgeY + 1, 11, 5);
    ctx.fill();
  } else if (state === 'current') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(badgeX - 4, badgeY - 8);
    ctx.lineTo(badgeX + 8, badgeY);
    ctx.lineTo(badgeX - 4, badgeY + 8);
    ctx.closePath();
    ctx.fill();
  } else {
    drawLock(ctx, badgeX, badgeY + 1, '#8a82a3');
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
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

function createTerrainTexture(theme: LevelDef['theme']): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = theme.platformTop;
    ctx.fillRect(0, 0, 256, 256);
    const rng = mulberry32(theme.groupId.length * 131 + theme.groupId.charCodeAt(0) * 17);

    // Soft patches give the island top a hand-painted grassy feel.
    for (let i = 0; i < 16; i += 1) {
      const x = rng() * 256;
      const y = rng() * 256;
      const radius = 22 + rng() * 42;
      ctx.globalAlpha = i % 2 === 0 ? 0.2 : 0.12;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : theme.platformSide;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 85; i += 1) {
      const x = rng() * 256;
      const y = rng() * 256;
      const radius = 1.4 + rng() * 2.8;
      ctx.globalAlpha = 0.22 + rng() * 0.3;
      ctx.fillStyle =
        i % 3 === 0
          ? theme.flowers[Math.floor(rng() * theme.flowers.length)]
          : theme.foliage[Math.floor(rng() * theme.foliage.length)];
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // A few tiny finger-painted flowers.
    for (let i = 0; i < 9; i += 1) {
      const x = rng() * 256;
      const y = rng() * 256;
      const petal = theme.flowers[i % theme.flowers.length];
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = petal;
      for (let p = 0; p < 5; p += 1) {
        const angle = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(angle) * 5.5, y + Math.sin(angle) * 5.5, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#ffd45e';
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.17, 0.17);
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

function createRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  y: number,
  segments: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const tangent = new THREE.Vector3();

  for (let step = 0; step <= segments; step += 1) {
    const t = step / segments;
    const point = curve.getPoint(t);
    curve.getTangent(t, tangent);
    const nx = -tangent.z;
    const nz = tangent.x;
    const length = Math.hypot(nx, nz) || 1;
    const ox = (nx / length) * (width / 2);
    const oz = (nz / length) * (width / 2);
    positions.push(point.x + ox, y, point.z + oz, point.x - ox, y, point.z - oz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t, 1, t);
    if (step < segments) {
      const a = step * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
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
  focusRequest,
  onLevelSelect,
  onRegionChange,
  onError,
}: GameMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onLevelSelectRef = useRef(onLevelSelect);
  const onRegionChangeRef = useRef(onRegionChange);
  const onErrorRef = useRef(onError);
  const learnedRef = useRef(learned);
  const currentIndexRef = useRef(currentIndex);
  const updateNodesRef = useRef<((nextLearned: Set<string>, nextCurrent: number) => void) | null>(null);
  const focusOnRef = useRef<((index: number) => void) | null>(null);

  onLevelSelectRef.current = onLevelSelect;
  onRegionChangeRef.current = onRegionChange;
  onErrorRef.current = onError;
  learnedRef.current = learned;
  currentIndexRef.current = currentIndex;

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

    const matCache = new Map<string, THREE.MeshStandardMaterial>();
    const flatMaterial = (hex: string, roughness = 0.82): THREE.MeshStandardMaterial => {
      const key = `${hex}-${roughness}`;
      const cached = matCache.get(key);
      if (cached) return cached;
      const material = trackMaterial(
        new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness, metalness: 0 }),
      );
      matCache.set(key, material);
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
    const ringBaseGeo = trackGeometry(new THREE.CylinderGeometry(0.9, 0.94, 0.16, 28));
    const padGeo = trackGeometry(new THREE.CylinderGeometry(0.68, 0.74, 0.3, 28));
    const hitGeo = trackGeometry(new THREE.CylinderGeometry(1.14, 1.14, 3.1, 10));

    const platformTopY = PLATFORM_TOP;
    const padTopY = 0.33;
    const labelY = 1.62;

    // --- Path ribbon ------------------------------------------------------
    const pathPoints = levels.map((_, index) => new THREE.Vector3(levelX(index), 0, levelZ(index)));
    const curve = new THREE.CatmullRomCurve3(pathPoints, false, 'catmullrom', 0.5);
    const ribbonSegments = Math.max(32, (levels.length - 1) * 8);
    const outlineGeo = trackGeometry(createRibbonGeometry(curve, 1.4, 0.19, ribbonSegments));
    const ribbonGeo = trackGeometry(createRibbonGeometry(curve, 0.94, 0.215, ribbonSegments));
    const outline = new THREE.Mesh(
      outlineGeo,
      trackMaterial(new THREE.MeshStandardMaterial({ color: 0xcf8747, roughness: 1, side: THREE.DoubleSide })),
    );
    const ribbon = new THREE.Mesh(
      ribbonGeo,
      trackMaterial(new THREE.MeshStandardMaterial({ color: 0xfff8e3, roughness: 1, side: THREE.DoubleSide })),
    );
    scene.add(outline, ribbon);

    // --- Region platforms -------------------------------------------------
    const regions: { start: number; end: number; theme: LevelDef['theme']; group: LevelDef['group'] }[] = [];
    levels.forEach((level, index) => {
      const last = regions[regions.length - 1];
      if (last && last.group.id === level.group.id) last.end = index;
      else regions.push({ start: index, end: index, theme: level.theme, group: level.group });
    });

    // --- Winding land ribbon ---------------------------------------------
    // The ground follows the road curve like a floating island trail instead of a
    // rectangular slab. One extra control point on each end lets the rounded noses
    // wrap around the first and last levels.
    const extendedPoints = [
      new THREE.Vector3(levelX(-1), 0, levelZ(-1)),
      ...pathPoints,
      new THREE.Vector3(levelX(levels.length), 0, levelZ(levels.length)),
    ];
    const landCurve = new THREE.CatmullRomCurve3(extendedPoints, false, 'catmullrom', 0.5);
    const virtualToT = (virtualIndex: number) =>
      clamp((virtualIndex + 1) / (levels.length + 1), 0, 1);

    const LAND_HALF = 3.55;
    const LAND_EXTEND = 0.36;
    const LAND_CAP = 0.26;
    const landCrossSection: [number, number][] = [
      [-1, -0.2],
      [-0.9, -0.08],
      [-0.72, 0],
      [-0.36, 0],
      [0, 0],
      [0.36, 0],
      [0.72, 0],
      [0.9, -0.08],
      [1, -0.2],
    ];
    const landSamplePoint = new THREE.Vector3();
    const landSampleTangent = new THREE.Vector3();
    const landSamplePerp = new THREE.Vector3();

    const buildCliff = (
      samples: { center: THREE.Vector3; perp: THREE.Vector3; half: number }[],
      inset: number,
      topY: number,
      bottomY: number,
      material: THREE.Material,
    ) => {
      const positions: number[] = [];
      const normals: number[] = [];
      const indices: number[] = [];
      samples.forEach((sample, index) => {
        const half = sample.half * inset;
        const rx = sample.center.x + sample.perp.x * half;
        const rz = sample.center.z + sample.perp.z * half;
        const lx = sample.center.x - sample.perp.x * half;
        const lz = sample.center.z - sample.perp.z * half;
        positions.push(rx, topY, rz, rx, bottomY, rz, lx, topY, lz, lx, bottomY, lz);
        normals.push(
          sample.perp.x, 0, sample.perp.z,
          sample.perp.x, 0, sample.perp.z,
          -sample.perp.x, 0, -sample.perp.z,
          -sample.perp.x, 0, -sample.perp.z,
        );
        if (index < samples.length - 1) {
          const base = index * 4;
          const next = base + 4;
          indices.push(base, base + 1, next + 1, base, next + 1, next);
          indices.push(base + 2, next + 3, base + 3, base + 2, next + 2, next + 3);
        }
      });
      const geometry = trackGeometry(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setIndex(indices);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
    };

    for (let regionIndex = 0; regionIndex < regions.length; regionIndex += 1) {
      const region = regions[regionIndex];
      const v0 = region.start - LAND_EXTEND;
      const v1 = region.end + LAND_EXTEND;
      const samplesCount = Math.max(12, Math.ceil((v1 - v0) * 10));
      const cols = landCrossSection.length;
      const topPositions: number[] = [];
      const topUvs: number[] = [];
      const topIndices: number[] = [];
      const cliffSamples: { center: THREE.Vector3; perp: THREE.Vector3; half: number }[] = [];

      for (let s = 0; s <= samplesCount; s += 1) {
        const v = v0 + ((v1 - v0) * s) / samplesCount;
        const t = virtualToT(v);
        landCurve.getPoint(t, landSamplePoint);
        landCurve.getTangent(t, landSampleTangent);
        const nx = -landSampleTangent.z;
        const nz = landSampleTangent.x;
        const length = Math.hypot(nx, nz) || 1;
        landSamplePerp.set(nx / length, 0, nz / length);

        const edgeDistance = Math.min(v - v0, v1 - v);
        const noseF = clamp(edgeDistance / LAND_CAP, 0, 1);
        const nose = Math.sqrt(Math.max(0, 1 - (1 - noseF) * (1 - noseF)));
        const organic = 1 + 0.045 * Math.sin(v * 1.25 + regionIndex * 1.7);
        const half = LAND_HALF * organic * nose;

        for (let c = 0; c < cols; c += 1) {
          const [u, yOff] = landCrossSection[c];
          const wx = landSamplePoint.x + landSamplePerp.x * u * half;
          const wz = landSamplePoint.z + landSamplePerp.z * u * half;
          const wy = platformTopY + yOff;
          topPositions.push(wx, wy, wz);
          topUvs.push(wx, wz);
        }

        cliffSamples.push({
          center: new THREE.Vector3(landSamplePoint.x, 0, landSamplePoint.z),
          perp: new THREE.Vector3(landSamplePerp.x, 0, landSamplePerp.z),
          half,
        });

        if (s < samplesCount) {
          for (let c = 0; c < cols - 1; c += 1) {
            const a = s * cols + c;
            const b = a + 1;
            const d = (s + 1) * cols + c;
            const e = d + 1;
            topIndices.push(a, b, e, a, e, d);
          }
        }
      }

      const topGeo = trackGeometry(new THREE.BufferGeometry());
      topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPositions, 3));
      topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUvs, 2));
      topGeo.setIndex(topIndices);
      topGeo.computeVertexNormals();
      const terrainTexture = createTerrainTexture(region.theme);
      disposables.textures.push(terrainTexture);
      const terrainMat = trackMaterial(
        new THREE.MeshStandardMaterial({ map: terrainTexture, color: 0xffffff, roughness: 0.92 }),
      );
      scene.add(new THREE.Mesh(topGeo, terrainMat));

      const cliffMat = flatMaterial(region.theme.platformSide, 0.95);
      const underMat = trackMaterial(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(region.theme.platformSide).multiplyScalar(0.74),
          roughness: 1,
        }),
      );
      buildCliff(cliffSamples, 1, platformTopY - 0.2, -0.55, cliffMat);
      buildCliff(cliffSamples, 0.93, -0.55, -0.74, underMat);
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

    const addGrassTuft = (x: number, z: number, scale: number, colorA: string, colorB: string) => {
      addDeco(decoCones, x, P + 0.11 * scale, z, 0.07 * scale, 0.24 * scale, 0.07 * scale, colorA, 0, 0.3, 0);
      addDeco(
        decoCones,
        x + 0.09 * scale,
        P + 0.1 * scale,
        z + 0.04 * scale,
        0.06 * scale,
        0.2 * scale,
        0.06 * scale,
        colorB,
        0.12,
        0.8,
        0,
      );
      addDeco(
        decoCones,
        x - 0.08 * scale,
        P + 0.09 * scale,
        z - 0.05 * scale,
        0.05 * scale,
        0.18 * scale,
        0.05 * scale,
        colorB,
        -0.12,
        1.4,
        0,
      );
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

    const addFlag = (x: number, z: number, color: string, scale = 1) => {
      addDeco(decoCylinders, x, P + 0.7 * scale, z, 0.045 * scale, 1.4 * scale, 0.045 * scale, '#fff5df');
      addDeco(decoBoxes, x + 0.25 * scale, P + 1.15 * scale, z, 0.48 * scale, 0.28 * scale, 0.05 * scale, color, 0, 0.3, 0.12);
      addDeco(decoSpheres, x, P + 1.43 * scale, z, 0.07 * scale, 0.07 * scale, 0.07 * scale, '#ffd45e');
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

    const animated: { object: THREE.Object3D; baseY: number; phase: number; amplitude: number; speed: number }[] = [];
    const twinkles: { object: THREE.Object3D; baseY: number; phase: number; speed: number; spin: number }[] = [];

    const addFloatingStar = (x: number, y: number, z: number, scale: number, phase: number) => {
      const star = new THREE.Mesh(starGeo, starMat);
      star.scale.setScalar(scale);
      star.position.set(x, y, z);
      scene.add(star);
      twinkles.push({ object: star, baseY: y, phase, speed: 1.6 + (phase % 0.8), spin: 0.5 + (phase % 0.7) });
    };

    const cloudMat = trackMaterial(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.88 }),
    );
    const addCloud = (x: number, y: number, z: number, scale: number, phase: number) => {
      const group = new THREE.Group();
      const puffs: [number, number, number, number, number][] = [
        [0, 0, 0, 0.66, 0.4],
        [-0.58, -0.06, 0.04, 0.45, 0.29],
        [0.56, -0.08, -0.02, 0.48, 0.31],
        [0.18, 0.2, 0.05, 0.4, 0.32],
        [-0.18, 0.14, -0.04, 0.34, 0.26],
      ];
      for (const [px, py, pz, sx, sy] of puffs) {
        const puff = new THREE.Mesh(sphereGeo, cloudMat);
        puff.position.set(px, py, pz);
        puff.scale.set(sx, sy, sx * 0.85);
        group.add(puff);
      }
      group.position.set(x, y, z);
      group.scale.setScalar(scale);
      scene.add(group);
      animated.push({ object: group, baseY: y, phase, amplitude: 0.16, speed: 0.65 });
    };

    // Pebble dots along the road make the path read as a playful trail.
    const dotCount = Math.round((levels.length - 1) * 2.1);
    for (let i = 0; i <= dotCount; i += 1) {
      const point = curve.getPoint(i / Math.max(1, dotCount));
      addDeco(
        decoCylinders,
        point.x,
        0.228,
        point.z,
        0.105,
        0.026,
        0.105,
        i % 2 === 0 ? '#ffd27a' : '#ffe6ad',
      );
    }

    const regionKinds: Record<string, string> = {
      'simple-finals': 'meadow',
      initials: 'harbor',
      'compound-finals': 'valley',
      'front-nasal-finals': 'mountain',
      'back-nasal-finals': 'forest',
      'whole-syllables': 'castle',
    };
    const pondPalette: Record<string, [string, string]> = {
      meadow: ['#8fd8ff', '#d9f5ff'],
      harbor: ['#7fd4ff', '#d6f4ff'],
      valley: ['#a6d8ff', '#e3f6ff'],
      mountain: ['#9bd2ff', '#e2f4ff'],
      forest: ['#72cfe8', '#d4f6ff'],
      castle: ['#8fdcff', '#dff7ff'],
    };

    for (let regionIndex = 0; regionIndex < regions.length; regionIndex += 1) {
      const region = regions[regionIndex];
      const theme = region.theme;
      const kind = regionKinds[region.group.id] ?? 'meadow';
      const rng = mulberry32(101 + regionIndex * 733);
      const span = region.end - region.start;
      const pickColor = (list: string[]) => list[Math.floor(rng() * list.length)];

      // A little landmark near the middle of each region, placed opposite the road bend.
      const anchor = Math.min(region.end, region.start + Math.max(1, Math.min(2, Math.round(span * 0.32))));
      const landmarkSide = levelX(anchor) >= 0 ? -1 : 1;
      const lx = levelX(anchor) + landmarkSide * 2.55;
      const lz = levelZ(anchor) - 0.45;
      if (kind === 'meadow') addWindmill(lx, lz, 0.84, theme);
      else if (kind === 'harbor') addToyBlocks(lx, lz, 1.02, ['#ff8fb8', '#ffd45e', '#8fd3ff']);
      else if (kind === 'valley') addRainbow(lx, P + 0.06, lz, 0.88, ['#ff8fb8', '#ffd45e', '#8fd3ff', '#8ee3c1']);
      else if (kind === 'mountain') addMountains(lx, lz, 0.88, ['#b7a4ff', '#9b8cff', '#d4c4ff']);
      else if (kind === 'forest') {
        addPine(lx, lz, 1.18, '#259ec6', '#72d6e8');
        addPine(lx + 0.56, lz + 0.32, 0.88, '#2f948c', '#8ee3c1');
        addWindChime(lx - 0.72, lz - 0.3, 0.84);
      } else if (kind === 'castle') addCastle(lx, lz, 0.92, theme);

      // One pond per region adds a contrasting cool color to the warm ground.
      const pondAnchor = Math.min(region.end, region.start + Math.max(1, Math.round(span * 0.72)));
      const pondSide = levelX(pondAnchor) >= 0 ? -1 : 1;
      const pondColors = pondPalette[kind] ?? pondPalette.meadow;
      addPond(
        levelX(pondAnchor) + pondSide * 2.55,
        levelZ(pondAnchor) - 0.65,
        0.86,
        0.58,
        pondColors[0],
        pondColors[1],
      );

      addFlag(levelX(region.start) + 3.0, levelZ(region.start) - 0.25, theme.accent, 0.84);

      for (let i = region.start; i <= region.end; i += 1) {
        const pathX = levelX(i);
        const side = (i - region.start) % 2 === 0 ? 1 : -1;
        const x = pathX + side * (2.45 + rng() * 0.52);
        const z = levelZ(i) + (rng() - 0.5) * 1.3;
        const roll = rng();

        if (kind === 'meadow') {
          if (roll < 0.36) addTree(x, z, 0.78 + rng() * 0.32, pickColor(theme.foliage), pickColor(theme.foliage));
          else if (roll < 0.62) addFlowerPatch(x, z, 0.86 + rng() * 0.25, theme, rng);
          else if (roll < 0.82) addBush(x, z, 0.82 + rng() * 0.3, pickColor(theme.foliage), pickColor(theme.flowers));
          else addRock(x, z, 0.82 + rng() * 0.35, theme.platformSide);
        } else if (kind === 'harbor') {
          if (roll < 0.28) addToyBlocks(x, z, 0.52 + rng() * 0.2, ['#ff8fb8', '#ffd45e', '#8fd3ff']);
          else if (roll < 0.54) addTree(x, z, 0.8 + rng() * 0.25, pickColor(theme.foliage), pickColor(theme.foliage));
          else if (roll < 0.78) addFlowerPatch(x, z, 0.82 + rng() * 0.22, theme, rng);
          else addRock(x, z, 0.82 + rng() * 0.3, theme.platformSide);
        } else if (kind === 'valley') {
          if (roll < 0.42) addFlowerPatch(x, z, 0.94 + rng() * 0.32, theme, rng);
          else if (roll < 0.62) addMushroom(x, z, 0.82 + rng() * 0.28, pickColor(theme.flowers));
          else if (roll < 0.82) addBush(x, z, 0.82 + rng() * 0.28, pickColor(theme.foliage), pickColor(theme.foliage));
          else addTree(x, z, 0.76 + rng() * 0.25, pickColor(theme.foliage), pickColor(theme.foliage));
        } else if (kind === 'mountain') {
          if (roll < 0.34) addRock(x, z, 0.85 + rng() * 0.35, pickColor(theme.foliage), true);
          else if (roll < 0.58) addPine(x, z, 0.78 + rng() * 0.25, pickColor(theme.foliage), pickColor(theme.foliage));
          else if (roll < 0.8) addBush(x, z, 0.8 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.foliage));
          else addFlowerPatch(x, z, 0.78 + rng() * 0.22, theme, rng);
        } else if (kind === 'forest') {
          if (roll < 0.48) addPine(x, z, 0.82 + rng() * 0.32, theme.foliage[0], theme.foliage[1]);
          else if (roll < 0.7) addBush(x, z, 0.82 + rng() * 0.28, pickColor(theme.foliage), pickColor(theme.foliage));
          else if (roll < 0.86) addFlowerPatch(x, z, 0.78 + rng() * 0.22, theme, rng);
          else addRock(x, z, 0.82 + rng() * 0.3, theme.platformSide);
        } else {
          if (roll < 0.28) addRock(x, z, 0.85 + rng() * 0.35, theme.foliage[1], true);
          else if (roll < 0.5) addTree(x, z, 0.78 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.foliage));
          else if (roll < 0.7) addFlowerPatch(x, z, 0.86 + rng() * 0.25, theme, rng);
          else if (roll < 0.86) addBush(x, z, 0.8 + rng() * 0.26, pickColor(theme.foliage), pickColor(theme.foliage));
          else addRock(x, z, 0.8 + rng() * 0.3, theme.platformSide);
        }

        // Lighter filler props on the opposite side keep both edges alive.
        const fx = pathX - side * (2.4 + rng() * 0.45);
        const fz = levelZ(i) + (rng() - 0.5) * 1.4;
        const filler = rng();
        if (filler < 0.34) addFlowerPatch(fx, fz, 0.72 + rng() * 0.22, theme, rng);
        else if (filler < 0.6) addBush(fx, fz, 0.62 + rng() * 0.2, pickColor(theme.foliage), pickColor(theme.foliage));
        else addGrassTuft(fx, fz, 0.9 + rng() * 0.3, pickColor(theme.foliage), pickColor(theme.foliage));

        if (rng() < 0.72) {
          addGrassTuft(
            pathX + side * (2.95 + rng() * 0.32),
            levelZ(i) + (rng() - 0.5) * 1.5,
            0.75 + rng() * 0.25,
            pickColor(theme.foliage),
            pickColor(theme.foliage),
          );
        }
      }

      for (let i = 0; i < 3; i += 1) {
        const anchorIndex = region.start + Math.floor((span * (0.18 + i * 0.32)) % Math.max(1, span + 1));
        const side = i % 2 === 0 ? 1 : -1;
        addFloatingStar(
          levelX(anchorIndex) + side * (3.0 + rng() * 0.3),
          2.15 + rng() * 0.6,
          levelZ(anchorIndex) - 0.8,
          0.14 + rng() * 0.05,
          regionIndex + i * 1.7,
        );
      }

      addDeco(
        decoCylinders,
        levelX(region.start) - 2.85,
        P + 1.15,
        levelZ(region.start) - 0.35,
        0.055,
        2.3,
        0.055,
        '#caa27d',
      );

      const signTexture = createRegionTexture(levels[region.start]);
      disposables.textures.push(signTexture);
      const signMaterial = trackMaterial(
        new THREE.SpriteMaterial({ map: signTexture, transparent: true, depthWrite: false }),
      );
      const sign = new THREE.Sprite(signMaterial);
      sign.scale.set(2.65, 0.828, 1);
      sign.position.set(levelX(region.start) - 2.85, 2.86, levelZ(region.start) - 0.35);
      scene.add(sign);
      animated.push({
        object: sign,
        baseY: 2.86,
        phase: regionIndex * 1.4,
        amplitude: 0.08,
        speed: 0.8,
      });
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

    // Sky clouds drift behind the islands.
    const cloudSpots: [number, number, number, number][] = [
      [3.8, 4.9, -1.5, 1.05],
      [-3.9, 5.3, -9, 0.9],
      [3.6, 5.8, -18, 1.15],
      [-3.7, 5.1, -28, 0.95],
      [3.9, 5.4, -40, 1.1],
      [-3.6, 5.7, -53, 1.0],
      [3.6, 5.2, -68, 1.05],
      [-3.8, 5.6, -82, 0.92],
      [3.7, 5.5, -98, 1.1],
      [-3.7, 5.2, -116, 0.95],
      [3.8, 5.7, -134, 1.02],
      [-3.8, 5.3, -152, 0.92],
      [3.6, 5.5, -168, 1.0],
    ];
    cloudSpots.forEach(([x, y, z, scale], index) => {
      addCloud(x, y, z, scale, index * 1.1);
    });

    // --- Level nodes ------------------------------------------------------
    const ringMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0xfff8ea, roughness: 0.7 }));
    const padMaterials: Record<NodeState, THREE.MeshStandardMaterial> = {
      cleared: trackMaterial(new THREE.MeshStandardMaterial({ color: NODE_STATE_COLORS.cleared, roughness: 0.5 })),
      current: trackMaterial(
        new THREE.MeshStandardMaterial({
          color: NODE_STATE_COLORS.current,
          roughness: 0.42,
          emissive: 0x6a3a00,
          emissiveIntensity: 0.12,
        }),
      ),
      locked: trackMaterial(new THREE.MeshStandardMaterial({ color: NODE_STATE_COLORS.locked, roughness: 0.85 })),
    };
    const hitMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({ visible: false, transparent: true, opacity: 0, depthWrite: false }),
    );

    interface NodeRefs {
      group: THREE.Group;
      pad: THREE.Mesh;
      sprite: THREE.Sprite;
      texture: THREE.CanvasTexture;
      state: NodeState;
      index: number;
    }
    const nodes: NodeRefs[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    levels.forEach((level, index) => {
      const group = new THREE.Group();
      group.position.set(levelX(index), 0, levelZ(index));

      const baseRing = new THREE.Mesh(ringBaseGeo, ringMaterial);
      baseRing.position.y = 0.2;
      group.add(baseRing);

      const pad = new THREE.Mesh(padGeo, padMaterials.locked);
      pad.position.y = padTopY;
      group.add(pad);

      const texture = createLabelTexture(level, 'locked');
      disposables.textures.push(texture);
      const spriteMaterial = trackMaterial(
        new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
      );
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.y = labelY;
      sprite.scale.set(1.66, 1.0375, 1);
      group.add(sprite);

      const hit = new THREE.Mesh(hitGeo, hitMaterial);
      hit.position.y = 1.42;
      hit.visible = false;
      hit.userData.levelIndex = index;
      group.add(hit);
      hitMeshes.push(hit);

      scene.add(group);
      nodes.push({ group, pad, sprite, texture, state: 'locked', index });
    });

    // Pulsing ring for the current level.
    const currentRingGeo = trackGeometry(new THREE.TorusGeometry(1.02, 0.07, 8, 44));
    currentRingGeo.rotateX(-Math.PI / 2);
    const currentRingMat = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xffcf4a, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    const currentRing = new THREE.Mesh(currentRingGeo, currentRingMat);
    currentRing.position.y = 0.42;
    currentRing.visible = false;
    scene.add(currentRing);

    // Soft golden ground glow under the current node.
    const glowTexture = createGlowTexture();
    disposables.textures.push(glowTexture);
    const glowGeo = trackGeometry(new THREE.PlaneGeometry(3.6, 3.6));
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

    // Star buddy hovers next to the current node.
    const mascotParts = createMascot();
    disposables.geometries.push(...mascotParts.geometries);
    disposables.materials.push(...mascotParts.materials);
    const mascot = mascotParts.group;
    const mascotScale = 0.44;
    mascot.scale.setScalar(mascotScale);
    mascot.position.set(levelX(0) + 1.3, 0.85, levelZ(0) + 0.5);
    scene.add(mascot);

    let mascotTargetX = levelX(0) + 1.3;
    let mascotTargetZ = levelZ(0) + 0.5;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let dirty = true;

    // --- State updates ----------------------------------------------------
    const updateNodes = (nextLearned: Set<string>, nextCurrent: number) => {
      nodes.forEach((node, index) => {
        const level = levels[index];
        const state: NodeState = nextLearned.has(level.id)
          ? 'cleared'
          : index === nextCurrent
            ? 'current'
            : 'locked';
        if (node.state === state) return;
        node.state = state;
        node.pad.material = padMaterials[state];
        const nextTexture = createLabelTexture(level, state);
        disposables.textures.push(nextTexture);
        node.texture.dispose();
        node.texture = nextTexture;
        node.sprite.material.map = nextTexture;
        node.sprite.material.needsUpdate = true;
        const scale = state === 'current' ? 1.06 : state === 'locked' ? 0.86 : 1;
        node.sprite.scale.set(1.66 * scale, 1.0375 * scale, 1);
      });

      const anchorIndex = nextCurrent >= 0 ? nextCurrent : levels.length - 1;
      if (nextCurrent >= 0) {
        currentRing.visible = true;
        currentRing.position.set(levelX(nextCurrent), 0.42, levelZ(nextCurrent));
        currentGlow.visible = true;
        currentGlow.position.set(levelX(nextCurrent), 0.135, levelZ(nextCurrent));
      } else {
        currentRing.visible = false;
        currentGlow.visible = false;
      }
      mascotTargetX = levelX(anchorIndex) + 1.3;
      mascotTargetZ = levelZ(anchorIndex) + 0.5;
      if (reducedMotion) {
        mascot.position.x = mascotTargetX;
        mascot.position.z = mascotTargetZ;
      }
      dirty = true;
    };
    updateNodesRef.current = updateNodes;

    // --- Camera / interaction --------------------------------------------
    const maxIndex = Math.max(0, levels.length - 1);
    const initialFocus = clamp(focusRequest.index, 0, maxIndex);
    let targetFocus = initialFocus;
    let displayFocus = initialFocus;
    let lastGroupId: string | null = null;
    let width = 1;
    let height = 1;

    const cameraTarget = new THREE.Vector3();
    const updateCamera = (dt: number, immediate = false) => {
      if (reducedMotion || immediate) displayFocus = targetFocus;
      else displayFocus += (targetFocus - displayFocus) * Math.min(1, dt * 7.5);

      const centerZ = -displayFocus * Z_STEP;
      const centerX = levelX(clamp(displayFocus, 0, maxIndex));
      cameraTarget.set(centerX, 0.5, centerZ - 1.05);
      const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const aspect = width / Math.max(1, height);
      const distanceForWidth = 4.4 / Math.max(0.25, halfFov * aspect);
      const distance = Math.max(24.8, distanceForWidth);
      camera.position.set(
        centerX,
        cameraTarget.y + distance * CAMERA_DIR_Y,
        cameraTarget.z + distance * CAMERA_DIR_Z,
      );
      camera.lookAt(cameraTarget);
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
      dirty = true;
    };
    resize();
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
      if (reducedMotion) displayFocus = targetFocus;
      dirty = true;
    };
    motionQuery.addEventListener?.('change', onMotionChange);

    focusOnRef.current = (index: number) => {
      targetFocus = clamp(index, 0, maxIndex);
      if (reducedMotion) displayFocus = targetFocus;
      dirty = true;
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const canvas = renderer.domElement;
    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      scene.updateMatrixWorld(true);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const first = hits[0];
      if (!first) return;
      const index = first.object.userData.levelIndex;
      if (typeof index === 'number') onLevelSelectRef.current(index);
    };

    let pointerDownId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastY = 0;
    let startTime = 0;
    let moved = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerDownId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      lastY = event.clientY;
      startTime = performance.now();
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
      const pxPerLevel = Math.max(46, Math.min(132, height / 7.2));
      // Drag the map with the finger: pulling down brings future levels into view.
      targetFocus = clamp(targetFocus + deltaY / pxPerLevel, 0, maxIndex);
      if (reducedMotion) displayFocus = targetFocus;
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
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (pointerDownId !== event.pointerId) return;
      pointerDownId = null;
      canvas.style.cursor = '';
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 18 : event.deltaY;
      targetFocus = clamp(targetFocus + delta * 0.0035, 0, maxIndex);
      if (reducedMotion) displayFocus = targetFocus;
      dirty = true;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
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
        updateCamera(dt);
        animated.forEach((item) => {
          item.object.position.y = item.baseY + Math.sin(elapsed * item.speed + item.phase) * item.amplitude;
        });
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
        if (mascot) {
          mascot.position.x += (mascotTargetX - mascot.position.x) * Math.min(1, dt * 5);
          mascot.position.z += (mascotTargetZ - mascot.position.z) * Math.min(1, dt * 5);
          mascot.position.y = 0.85 + Math.sin(elapsed * 2.1) * 0.09;
          mascot.rotation.z = -0.08 + Math.sin(elapsed * 1.6) * 0.05;
        }
      } else {
        updateCamera(dt, true);
        mascot.position.x = mascotTargetX;
        mascot.position.z = mascotTargetZ;
        mascot.position.y = 0.85;
        if (!dirty) return;
      }

      dirty = false;
      const rounded = clamp(Math.round(displayFocus), 0, maxIndex);
      const groupId = levels[rounded].group.id;
      if (groupId !== lastGroupId) {
        lastGroupId = groupId;
        onRegionChangeRef.current(groupId);
      }

      renderer.render(scene, camera);
    };
    frameId = window.requestAnimationFrame(renderFrame);

    updateNodes(learnedRef.current, currentIndexRef.current);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motionQuery.removeEventListener?.('change', onMotionChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('wheel', onWheel);
      updateNodesRef.current = null;
      focusOnRef.current = null;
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
    updateNodesRef.current?.(learned, currentIndex);
  }, [learned, currentIndex]);

  useEffect(() => {
    focusOnRef.current?.(focusRequest.index);
  }, [focusRequest.index, focusRequest.key]);

  return <div ref={containerRef} className="map-canvas" />;
}
