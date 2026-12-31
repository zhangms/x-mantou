import {
  Fragment,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  StarSystemI18nProvider,
  useI18n,
  type StarSystemLocale,
} from './i18n';
import styles from './StarSystemScene.module.css';
import { BodyInfoPanel } from './BodyInfoPanel';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Clock,
  ConeGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Object3D } from 'three';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';
import { moonPhaseKeys } from './spec';
import type { BodySpec, StarSystemSpec } from './spec';
import {
  AMBIENT_LIGHT_INTENSITY,
  ASTEROID_COUNT,
  ASTEROID_MOON_VIEW_SCALE,
  ASTEROID_SIZE,
  BODY_SCALE,
  CENTURY_DAYS,
  EMPTY_SYSTEM_FIT_SCALE,
  MOON_VIEW_PLANET_MAX_RADIUS_DEG,
  POLE_VIEW_TRANSITION_MS,
  ROTATION_AXIS_COLOR,
  ROTATION_AXIS_INNER,
  ROTATION_AXIS_OUTER,
  ROTATION_AXIS_SOUTH_COLOR,
  ROTATION_AXIS_TIP_HEIGHT,
  ROTATION_AXIS_TIP_RADIUS,
  STAR_COUNT,
  STAR_LIGHT_INTENSITY,
  STAR_RADIUS,
  SYSTEM_CAMERA_FOV,
  SYSTEM_CAMERA_MAX_DISTANCE,
  SYSTEM_CAMERA_MIN_DISTANCE,
  SYSTEM_CAMERA_NEAR,
  SYSTEM_CAMERA_POSITION,
  SYSTEM_VIEW_MIN_DISTANCE,
  TAU,
  VIEW_TRANSITION_MS,
} from './constants';
import { createStarSystemModel } from './model';
import type { BodyModel } from './model';
import {
  bodyOrientation,
  displayRadius,
  elementsFromSimpleOrbit,
  orbitPoints,
  positionAt,
  resolveOrbitScale,
} from './orbital';
import { makeRandom } from './random';
import {
  disposeScene,
  type BodyRuntime,
  type MoonPhaseState,
  type PoleViewTransition,
} from './scene';
import {
  createGlowTexture,
  createRingTexture,
  genericTextureProvider,
  type TextureProvider,
} from './textures';
import { attachTouchRoll } from './touch-roll';
import { createBodyPlugins, type BodyPlugin } from './body-plugin';
import { SimulationClock } from './simulation-clock';
import type { PagePlugin } from './page-plugin';

type CameraViewTransition = {
  startedAt: number;
  fromPosition: Vector3;
  focus?: Object3D;
  focusStart: Vector3;
  toPosition: Vector3;
  fromTarget: Vector3;
  toTarget: Vector3;
  fromDirection: Vector3;
  toDirection: Vector3;
  fromDistance: number;
  toDistance: number;
  fromUp: Vector3;
  toUp: Vector3;
};

type CameraResetTransition = {
  startedAt: number;
  fromTarget: Vector3;
  focus?: Object3D;
  focusStart: Vector3;
  toTarget: Vector3;
  fromDirection: Vector3;
  toDirection: Vector3;
  fromDistance: number;
  toDistance: number;
  fromUp: Vector3;
  toUp: Vector3;
  toPosition: Vector3;
};

export type StarSystemSceneProps = {
  className?: string;
  system: StarSystemSpec;
  focusId?: string;
  locale?: StarSystemLocale;
  pagePlugins?: readonly PagePlugin[];
  simulation?: SimulationClock;
  textures?: TextureProvider;
};

function sceneRadiusOf(spec: BodySpec) {
  if (spec.basic.type === 'star') {
    return spec.render.size ?? STAR_RADIUS;
  }
  if (spec.basic.type === 'belt') return 0;
  if (spec.basic.type === 'moon') {
    return (spec.render.size ?? 0.02) * BODY_SCALE;
  }
  return (
    (0.045 + Math.pow(spec.render.radiusEarth ?? 1, 0.4) * 0.12) *
    BODY_SCALE
  );
}

export function StarSystemScene(props: StarSystemSceneProps) {
  return (
    <StarSystemI18nProvider locale={props.locale ?? 'zh-CN'}>
      <StarSystemSceneInner {...props} />
    </StarSystemI18nProvider>
  );
}

function StarSystemSceneInner({
  className,
  system,
  focusId,
  pagePlugins = [],
  simulation: simulationProp,
  textures: textureProvider = genericTextureProvider,
}: StarSystemSceneProps) {
  const [internalSimulation] = useState(
    () =>
      new SimulationClock({
        ...(system.time?.epochDays !== undefined
          ? { days: system.time.epochDays }
          : {}),
        ...(system.time?.daysPerSecond !== undefined
          ? { daysPerSecond: system.time.daysPerSecond }
          : {}),
        ...(system.time?.speeds !== undefined
          ? { speeds: system.time.speeds }
          : {}),
      }),
  );
  const simulation = simulationProp ?? internalSimulation;
  const systemModel = createStarSystemModel(
    system,
    simulation.days / CENTURY_DAYS,
  );
  const bodySpecs = systemModel.bodies.map((body) => body.spec);
  const bodyIndexById = new Map(
    systemModel.bodies.map((body, index) => [body.id, index]),
  );
  const primaryStar = systemModel.primaryStar.spec;
  const targetFocusId =
    focusId ?? system.defaultFocusId ?? primaryStar.id;
  const { t } = useI18n();
  const [selectedBody, setSelectedBody] = useState<number | null>(null);
  const [moonPhase, setMoonPhase] = useState<MoonPhaseState | null>(null);
  const [subsystemView, setSubsystemView] = useState(false);
  const [bodyFocusActive, setBodyFocusActive] = useState(false);
  const [viewBodyId, setViewBodyId] = useState<string | null>(null);
  const [showAxis, setShowAxis] = useState(false);
  const selectedBodyRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const longitudeRef = useRef<HTMLElement>(null);
  const subsystemHandlerRef = useRef<() => void>(() => {});
  const resetViewHandlerRef = useRef<() => void>(() => {});
  const enterViewHandlerRef = useRef<() => void>(() => {});
  const poleViewHandlerRef = useRef<(north: boolean) => void>(
    () => {},
  );
  const showAxisHandlerRef = useRef<(visible: boolean) => void>(
    () => {},
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    selectedBodyRef.current = null;
    setSelectedBody(null);
    setSubsystemView(false);
    setBodyFocusActive(false);
    setViewBodyId(primaryStar.id);
    setShowAxis(false);
    setMoonPhase(null);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new Scene();
    const rootNode = new Group();
    scene.add(rootNode);
    const rotationAxis = new Group();
    const northAxisLine = new LineSegments(
      new BufferGeometry().setFromPoints([
        new Vector3(0, ROTATION_AXIS_INNER, 0),
        new Vector3(0, ROTATION_AXIS_OUTER, 0),
      ]),
      new LineBasicMaterial({
        color: ROTATION_AXIS_COLOR,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    const southAxisLine = new LineSegments(
      new BufferGeometry().setFromPoints([
        new Vector3(0, -ROTATION_AXIS_INNER, 0),
        new Vector3(0, -ROTATION_AXIS_OUTER, 0),
      ]),
      new LineBasicMaterial({
        color: ROTATION_AXIS_SOUTH_COLOR,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    const northAxisTip = new Mesh(
      new ConeGeometry(
        ROTATION_AXIS_TIP_RADIUS,
        ROTATION_AXIS_TIP_HEIGHT,
        16,
      ),
      new MeshBasicMaterial({
        color: ROTATION_AXIS_COLOR,
        toneMapped: false,
      }),
    );
    northAxisTip.position.y = ROTATION_AXIS_OUTER;
    const southAxisTip = new Mesh(
      new ConeGeometry(
        ROTATION_AXIS_TIP_RADIUS,
        ROTATION_AXIS_TIP_HEIGHT,
        16,
      ),
      new MeshBasicMaterial({
        color: ROTATION_AXIS_SOUTH_COLOR,
        toneMapped: false,
      }),
    );
    southAxisTip.position.y = -ROTATION_AXIS_OUTER;
    southAxisTip.rotation.z = Math.PI;
    rotationAxis.add(
      northAxisLine,
      southAxisLine,
      northAxisTip,
      southAxisTip,
    );
    rotationAxis.visible = false;
    scene.add(rotationAxis);

    const sphereGeometry = new SphereGeometry(1, 48, 32);
    const orbitScale = resolveOrbitScale(system.scale);
    const runtimes: BodyRuntime[] = [];
    const runtimeById = new Map<string, BodyRuntime>();
    const runtimeByIndex = new Map<number, BodyRuntime>();
    let primaryStarRuntime: BodyRuntime | null = null;
    let primaryGlow: Sprite | null = null;
    let primaryHalo: Sprite | null = null;
    let primaryGlowScale = 0;

    const buildBody = (
      bodyModel: BodyModel,
      parent: BodyRuntime | null,
    ) => {
      const spec = bodyModel.spec;
      const sceneRadius = sceneRadiusOf(spec);
      const frame = new Group();
      (parent ? parent.node : rootNode).add(frame);
      const motion = spec.orbit ?? {};
      const eclipticFrame =
        motion.frame === 'ecliptic' ||
        !parent ||
        parent.spec.basic.type === 'star';
      if (!eclipticFrame) {
        const pole = motion.framePole ?? parent.spec.rotation.pole;
        if (pole) {
          const angularMomentumPole =
            motion.framePole === undefined && parent.spinRate < 0;
          frame.quaternion.copy(
            angularMomentumPole
              ? bodyOrientation(pole.ra + 180, -pole.dec)
              : bodyOrientation(pole.ra, pole.dec),
          );
        }
      }
      const node = new Group();
      frame.add(node);
      const tilt = new Group();
      if (spec.rotation.pole) {
        tilt.quaternion.copy(
          bodyOrientation(
            spec.rotation.pole.ra,
            spec.rotation.pole.dec,
          ),
        );
      }
      node.add(tilt);
      let orbitDistance = 0;
      let displayScale = 1;
      let elements = bodyModel.elements;
      if (elements) {
        orbitDistance =
          bodyModel.displayRadius ??
          displayRadius(elements.a[0], orbitScale);
        displayScale = bodyModel.displayScale;
      } else if (
        motion.period !== undefined &&
        (motion.displayRadius !== undefined ||
          motion.visualRadius !== undefined)
      ) {
        orbitDistance =
          motion.displayRadius ??
          (parent ? parent.sceneRadius * (motion.visualRadius ?? 1) : 0);
        elements = elementsFromSimpleOrbit(motion, orbitDistance);
      }
      const runtime: BodyRuntime = {
        spec,
        model: bodyModel,
        index: bodyIndexById.get(spec.id) ?? -1,
        parent,
        frame,
        node,
        tilt,
        mesh: null,
        orbitLine: null,
        sceneRadius,
        orbitDistance,
        displayScale,
        elements,
        motion,
        tidallyLocked: spec.rotation.tidallyLocked === true,
        spinW0: spec.rotation.rotation?.w0 ?? 0,
        spinRate: spec.rotation.rotation?.rate ?? 0,
        baseRotation: 0,
        belt: null,
        beltHit: null,
        children: [],
      };
      if (spec.basic.type === 'belt') {
        const belt = spec.render.belt;
        const beltCount = belt?.count ?? ASTEROID_COUNT;
        const beltInner = displayRadius(
          belt?.inner ?? 1,
          orbitScale,
        );
        const beltOuter = displayRadius(
          belt?.outer ?? 1.1,
          orbitScale,
        );
        const beltThickness = belt?.thickness ?? 0.12;
        const beltColor = spec.render.color;
        const beltRed = ((beltColor >> 16) & 0xff) / 255;
        const beltGreen = ((beltColor >> 8) & 0xff) / 255;
        const beltBlue = (beltColor & 0xff) / 255;
        const random = makeRandom(0xa57e);
        const positions = new Float32Array(beltCount * 3);
        const colors = new Float32Array(beltCount * 3);
        for (let index = 0; index < beltCount; index += 1) {
          const radius =
            beltInner + random() * (beltOuter - beltInner);
          const angle = random() * TAU;
          positions[index * 3] = Math.cos(angle) * radius;
          positions[index * 3 + 1] =
            (random() - 0.5) * beltThickness;
          positions[index * 3 + 2] = Math.sin(angle) * radius;
          const shade = 0.6 + random() * 0.4;
          colors[index * 3] = beltRed * shade;
          colors[index * 3 + 1] = beltGreen * shade;
          colors[index * 3 + 2] = beltBlue * shade;
        }
        const geometry = new BufferGeometry();
        geometry.setAttribute(
          'position',
          new BufferAttribute(positions, 3),
        );
        geometry.setAttribute('color', new BufferAttribute(colors, 3));
        const beltPoints = new Points(
          geometry,
          new PointsMaterial({
            size: belt?.particleSize ?? ASTEROID_SIZE,
            vertexColors: true,
            transparent: true,
            opacity: belt?.opacity ?? 0.85,
            depthWrite: false,
            sizeAttenuation: true,
          }),
        );
        frame.add(beltPoints);
        const hitGeometry = new RingGeometry(
          beltInner - 0.04,
          beltOuter + 0.04,
          128,
          1,
        );
        hitGeometry.rotateX(-Math.PI / 2);
        const hitMesh = new Mesh(
          hitGeometry,
          new MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            side: DoubleSide,
            depthWrite: false,
            colorWrite: false,
          }),
        );
        frame.add(hitMesh);
        runtime.belt = beltPoints;
        runtime.beltHit = hitMesh;
      } else {
        const isStar = spec.basic.type === 'star';
        const moonTexture =
          spec.basic.type === 'moon'
            ? textureProvider.loadMoonTexture(spec)
            : null;
        const planetTexture = isStar
          ? textureProvider.loadStarTexture(spec)
          : moonTexture ??
            textureProvider.loadPlanetTexture(spec);
        const material = isStar
          ? new MeshBasicMaterial({
              map: planetTexture,
              toneMapped: false,
            })
          : new MeshStandardMaterial({
              map: planetTexture,
              color: 0xffffff,
              roughness: spec.render.roughness ?? 0.92,
              metalness: 0.02,
              emissive: moonTexture ? 0x000000 : spec.render.color,
              emissiveIntensity: moonTexture ? 0 : 0.04,
            });
        const mesh = new Mesh(sphereGeometry, material);
        if (material instanceof MeshStandardMaterial) {
          mesh.userData.baseColor = material.color.clone();
        }
        if (moonTexture) {
          mesh.rotation.y = Math.PI;
          runtime.baseRotation = Math.PI;
        }
        mesh.scale.setScalar(sceneRadius);
        tilt.add(mesh);
        runtime.mesh = mesh;
        if (spec.render.atmosphere) {
          const atmosphere = new Mesh(
            sphereGeometry,
            new MeshBasicMaterial({
              color: spec.render.atmosphere.color,
              transparent: true,
              opacity: spec.render.atmosphere.opacity,
              side: BackSide,
              blending: AdditiveBlending,
              depthWrite: false,
            }),
          );
          atmosphere.scale.setScalar(
            sceneRadius * spec.render.atmosphere.scale,
          );
          tilt.add(atmosphere);
        }
        if (spec.render.ring) {
          const ring = spec.render.ring;
          const ringGeometry = new RingGeometry(
            sceneRadius * ring.inner,
            sceneRadius * ring.outer,
            128,
            1,
          );
          ringGeometry.rotateX(-Math.PI / 2);
          const ringMaterial = new MeshBasicMaterial({
            color: ring.color,
            transparent: true,
            opacity: ring.opacity,
            side: DoubleSide,
            depthWrite: false,
          });
          if (ring.texture) {
            ringMaterial.map = createRingTexture();
          }
          tilt.add(new Mesh(ringGeometry, ringMaterial));
        }
      }
      if (elements) {
        const points = orbitPoints(
          elements,
          simulation.days / CENTURY_DAYS,
          displayScale,
        );
        const orbitLineMaterial = new LineBasicMaterial({
          color: spec.render.color,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          toneMapped: false,
        });
        const orbitLine = new LineLoop(
          new BufferGeometry().setFromPoints(points),
          orbitLineMaterial,
        );
        orbitLine.userData.baseOpacity = orbitLineMaterial.opacity;
        orbitLine.userData.targetVisible = true;
        frame.add(orbitLine);
        runtime.orbitLine = orbitLine;
      }
      runtimes.push(runtime);
      if (runtime.index >= 0) runtimeByIndex.set(runtime.index, runtime);
      runtimeById.set(spec.id, runtime);
      if (parent) parent.children.push(runtime);
      for (const child of bodyModel.children) {
        buildBody(child, runtime);
      }
    };
    for (const root of systemModel.roots) buildBody(root, null);
    primaryStarRuntime = runtimeById.get(primaryStar.id) ?? null;

    const starRuntimes = runtimes.filter(
      (runtime) => runtime.spec.basic.luminous,
    );
    for (const star of starRuntimes) {
      const light = new PointLight(
        0xfff0d0,
        STAR_LIGHT_INTENSITY / Math.max(1, starRuntimes.length),
        0,
        0,
      );
      star.node.add(light);
      const glowTexture = createGlowTexture();
      const glow = new Sprite(
        new SpriteMaterial({
          map: glowTexture,
          color: 0xffd9a0,
          transparent: true,
          blending: AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      const glowScale = star.sceneRadius * 5.625;
      glow.scale.set(glowScale, glowScale, 1);
      star.node.add(glow);
      const haloMaterial = new SpriteMaterial({
        map: glowTexture,
        color: 0xffd9a0,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      haloMaterial.opacity = 0.28;
      const halo = new Sprite(haloMaterial);
      halo.scale.set(glowScale * 2, glowScale * 2, 1);
      star.node.add(halo);
      if (star === runtimeById.get(primaryStar.id)) {
        primaryGlow = glow;
        primaryHalo = halo;
        primaryGlowScale = glowScale;
      }
    }
    scene.add(
      new AmbientLight(0x22304a, AMBIENT_LIGHT_INTENSITY),
    );

    const starRandom = makeRandom(0x57a4);
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starPalette = [
      [1, 1, 1],
      [0.72, 0.86, 1],
      [1, 0.86, 0.66],
    ] as const;
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const radius = 35 + starRandom() * 25;
      const theta = starRandom() * TAU;
      const cosPhi = starRandom() * 2 - 1;
      const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
      starPositions[i * 3] = radius * sinPhi * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * cosPhi;
      starPositions[i * 3 + 2] = radius * sinPhi * Math.sin(theta);
      const color =
        starPalette[Math.floor(starRandom() * starPalette.length)] ??
        starPalette[0];
      starColors[i * 3] = color[0];
      starColors[i * 3 + 1] = color[1];
      starColors[i * 3 + 2] = color[2];
    }
    const starGeometry = new BufferGeometry();
    starGeometry.setAttribute(
      'position',
      new BufferAttribute(starPositions, 3),
    );
    starGeometry.setAttribute('color', new BufferAttribute(starColors, 3));
    const stars = new Points(
      starGeometry,
      new PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    scene.add(stars);

    const overviewPosition = new Vector3(
      system.view?.cameraPosition?.x ?? SYSTEM_CAMERA_POSITION.x,
      system.view?.cameraPosition?.y ?? SYSTEM_CAMERA_POSITION.y,
      system.view?.cameraPosition?.z ?? SYSTEM_CAMERA_POSITION.z,
    );
    const overviewTarget = new Vector3(
      system.view?.cameraTarget?.x ?? 0,
      system.view?.cameraTarget?.y ?? 0,
      system.view?.cameraTarget?.z ?? 0,
    );
    const systemExtent = Math.max(
      ...runtimes.map(
        (runtime) => runtime.orbitDistance + runtime.sceneRadius,
      ),
      (primaryStarRuntime?.sceneRadius ?? STAR_RADIUS) * 4,
      1,
    );
    if (!system.view) {
      const distance = Math.max(systemExtent * 2.6, 6);
      overviewPosition.set(0, distance * 0.32, distance * 1.45);
      overviewTarget.set(0, 0, 0);
    }
    const overviewMaxDistance = system.view
      ? SYSTEM_CAMERA_MAX_DISTANCE
      : Math.max(SYSTEM_CAMERA_MAX_DISTANCE, systemExtent * 3);
    const overviewMinDistance = Math.min(
      SYSTEM_CAMERA_MIN_DISTANCE,
      systemExtent * 0.5,
    );
    const camera = new PerspectiveCamera(
      SYSTEM_CAMERA_FOV,
      1,
      SYSTEM_CAMERA_NEAR,
      Math.max(200, systemExtent * 8),
    );
    camera.position.copy(overviewPosition);
    camera.lookAt(overviewTarget);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const controls = new TrackballControls(camera, canvas);
    controls.target.copy(overviewTarget);
    controls.noPan = true;
    controls.minDistance = overviewMinDistance;
    controls.maxDistance = overviewMaxDistance;
    controls.rotateSpeed = 1;
    controls.zoomSpeed = 1;
    controls.staticMoving = false;
    controls.dynamicDampingFactor = 0.08;
    controls.update();

    const bodyObjects = new Map<string, Object3D>();
    for (const runtime of runtimes) {
      if (runtime.mesh) bodyObjects.set(runtime.spec.id, runtime.mesh);
    }
    const selectedBodyId = () => {
      const index = selectedBodyRef.current;
      return index === null
        ? null
        : bodySpecs[index]?.id ?? null;
    };
    let starVisualScale = 1;
    const bodyPlugins: BodyPlugin[] = [];
    for (const model of systemModel.bodies) {
      const spec = model.spec;
      if (!spec.plugins || spec.plugins.length === 0) continue;
      bodyPlugins.push(
        ...createBodyPlugins(spec, {
          body: spec,
          starId: primaryStar.id,
          selectedMoonId: selectedBodyId,
          setMoonPhase,
          getWorldPosition: (id) => {
            const object = bodyObjects.get(id);
            return object ? object.getWorldPosition(new Vector3()) : null;
          },
          getWorldScale: (id) => {
            const object = bodyObjects.get(id);
            return object
              ? object.getWorldScale(new Vector3()).x
              : null;
          },
          getCameraPosition: () => camera.position.clone(),
          getStarRadius: () =>
            primaryStarRuntime?.sceneRadius ?? STAR_RADIUS,
          isFocused: (id) => {
            const target = resolveBodyViewTarget();
            return target?.spec.id === id;
          },
          setStarVisualScale: (scale) => {
            starVisualScale = scale;
          },
          setBodyTint: (id, r, g, b) => {
            const object = bodyObjects.get(id);
            if (!(object instanceof Mesh)) return;
            const material = object.material;
            if (material instanceof MeshStandardMaterial) {
              const base = object.userData.baseColor as
                | { r: number; g: number; b: number }
                | undefined;
              material.color.setRGB(
                (base?.r ?? 1) * r,
                (base?.g ?? 1) * g,
                (base?.b ?? 1) * b,
              );
            }
          },
        }),
      );
    }
    const updateBodyPlugins = () => {
      for (const plugin of bodyPlugins) plugin.update();
    };
    const updateStarVisuals = (pulse = 1) => {
      const starRuntime = runtimeById.get(primaryStar.id);
      if (!starRuntime?.mesh) return;
      starRuntime.mesh.scale.setScalar(
        starRuntime.sceneRadius * starVisualScale,
      );
      const glowScale =
        (primaryGlowScale || starRuntime.sceneRadius * 5.625) *
        starVisualScale;
      primaryGlow?.scale.set(
        glowScale * pulse,
        glowScale * pulse,
        1,
      );
      primaryHalo?.scale.set(
        glowScale * 2 * pulse,
        glowScale * 2 * pulse,
        1,
      );
    };

    let viewWidth = 0;
    let viewHeight = 0;
    let longitudeElement: HTMLElement | null = null;
    let longitudeText = '';
    const projected = new Vector3();
    const pickWorld = new Vector3();
    const pointerNdc = new Vector2();
    const raycaster = new Raycaster();
    let selectableViewBody: BodyRuntime | null = null;
    const isSelectable = (runtime: BodyRuntime) => {
      if (!selectableViewBody) return runtime.model.depth <= 1;
      return (
        runtime === selectableViewBody ||
        runtime.parent === selectableViewBody
      );
    };
    const pickMeshIndices = new Map<Object3D, number>();
    for (const runtime of runtimes) {
      if (runtime.mesh) pickMeshIndices.set(runtime.mesh, runtime.index);
    }
    const beltHits = runtimes.filter(
      (runtime) => runtime.beltHit !== null,
    );
    const pickMeshTargets = [...pickMeshIndices.keys()];

    const pickBodyByMesh = (x: number, y: number) => {
      if (!viewWidth || !viewHeight) return null;
      pointerNdc.set(
        (x / viewWidth) * 2 - 1,
        -(y / viewHeight) * 2 + 1,
      );
      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickMeshTargets, false);
      for (const hit of hits) {
        const index = pickMeshIndices.get(hit.object);
        if (index === undefined) continue;
        const runtime = runtimeByIndex.get(index);
        if (runtime && isSelectable(runtime)) return index;
      }
      return null;
    };

    const pickBody = (x: number, y: number) => {
      if (!viewWidth || !viewHeight) return -1;
      const meshIndex = pickBodyByMesh(x, y);
      if (meshIndex !== null) return meshIndex;
      camera.updateMatrixWorld();
      let nearest = -1;
      let nearestDistance = 30;
      for (const runtime of runtimes) {
        if (!runtime.mesh || !isSelectable(runtime)) continue;
        runtime.node.getWorldPosition(pickWorld);
        projected.copy(pickWorld).project(camera);
        if (projected.z < -1 || projected.z > 1) continue;
        const screenX = (projected.x * 0.5 + 0.5) * viewWidth;
        const screenY = (-projected.y * 0.5 + 0.5) * viewHeight;
        const distance = Math.hypot(screenX - x, screenY - y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = runtime.index;
        }
      }
      if (nearest >= 0) return nearest;
      pointerNdc.set(
        (x / viewWidth) * 2 - 1,
        -(y / viewHeight) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      for (const runtime of beltHits) {
        if (!isSelectable(runtime)) continue;
        if (
          runtime.beltHit &&
          raycaster.intersectObject(runtime.beltHit, false).length > 0
        ) {
          return runtime.index;
        }
      }
      return -1;
    };

    const selectBody = (index: number) => {
      if (index < 0 || index >= bodySpecs.length) return;
      const runtime = runtimeByIndex.get(index);
      if (!runtime || !isSelectable(runtime)) return;
      if (selectedBodyRef.current === index) {
        updateOrbitVisibility();
        return;
      }
      selectedBodyRef.current = index;
      setSelectedBody(index);
      requestAnimationFrame(updateLongitude);
      updateOrbitVisibility();
    };

    let pressX = 0;
    let pressY = 0;
    let pressAt = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const rect = canvas.getBoundingClientRect();
      pressX = event.clientX - rect.left;
      pressY = event.clientY - rect.top;
      pressAt = performance.now();
    };

    const clearSelection = () => {
      selectedBodyRef.current = null;
      setSelectedBody(null);
      axisVisible = false;
      setShowAxis(false);
      updateRotationAxis();
      updateOrbitVisibility();
      updateBodyPlugins();
      if (reduced) renderScene();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (performance.now() - pressAt > 600) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (Math.hypot(x - pressX, y - pressY) > 8) return;
      const index = pickBody(x, y);
      if (index < 0) {
        clearSelection();
      } else {
        selectBody(index);
      }
    };

    const applyPositions = (centuries: number) => {
      for (const runtime of runtimes) {
        if (!runtime.elements) continue;
        const position = positionAt(runtime.elements, centuries);
        runtime.node.position.set(
          position.x * runtime.displayScale,
          position.z * runtime.displayScale,
          -position.y * runtime.displayScale,
        );
      }
    };

    const tiltQuaternion = new Quaternion();
    const parentWorld = new Vector3();
    const bodyWorld = new Vector3();
    const lockDirection = new Vector3();
    const applyRotation = (daysSinceJ2000: number) => {
      scene.updateMatrixWorld(true);
      for (const runtime of runtimes) {
        if (runtime.belt) {
          const period = runtime.motion.period ?? 4.6 * 365.25;
          runtime.belt.rotation.y = ((daysSinceJ2000 / period) % 1) * TAU;
          continue;
        }
        if (!runtime.mesh) continue;
        if (runtime.tidallyLocked && runtime.parent) {
          runtime.tilt.getWorldQuaternion(tiltQuaternion).invert();
          runtime.parent.node.getWorldPosition(parentWorld);
          runtime.node.getWorldPosition(bodyWorld);
          lockDirection
            .subVectors(parentWorld, bodyWorld)
            .applyQuaternion(tiltQuaternion);
          lockDirection.y = 0;
          if (lockDirection.lengthSq() > 1e-12) {
            lockDirection.normalize();
            runtime.mesh.rotation.y = Math.atan2(
              -lockDirection.z,
              lockDirection.x,
            );
          }
        } else {
          runtime.mesh.rotation.y =
            runtime.baseRotation +
            MathUtils.degToRad(
              (runtime.spinW0 + runtime.spinRate * daysSinceJ2000) % 360,
            );
        }
      }
    };

    const renderScene = () => {
      renderer.render(scene, camera);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      viewWidth = width;
      viewHeight = height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      controls.handleResize();
      if (reduced) {
        controls.update();
        renderScene();
      }
    };

    const reduceQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let reduced = reduceQuery.matches;
    if (reduced) simulation.setRunning(false);
    const disposeTouchRoll = attachTouchRoll({
      canvas,
      camera,
      controls,
      onRender: () => {
        if (reduced) renderScene();
      },
    });
    let visible = true;
    let frame = 0;
    let subsystemActive = false;
    let subsystemIndex = -1;
    let focusedIndex: number | null = null;
    let viewTransition: CameraViewTransition | null = null;
    let cameraResetTransition: CameraResetTransition | null = null;
    const resetTargetPoint = new Vector3();
    const resetDirection = new Vector3();
    const viewTargetPoint = new Vector3();
    const viewDirection = new Vector3();
    const viewFocusPosition = new Vector3();
    const viewFocusDelta = new Vector3();
    const resetFocusPosition = new Vector3();
    const resetFocusDelta = new Vector3();
    const systemDelta = new Vector3();
    const lastSystemPosition = new Vector3();
    const lastFocusPosition = new Vector3();
    const focusPosition = new Vector3();
    const systemViewDirection = new Vector3();
    const poleViewPole = new Vector3();
    const poleTargetPosition = new Vector3();
    const poleTransitionDir = new Vector3();
    const poleTransitionQuaternion = new Quaternion();
    const bodyPole = new Vector3();
    const bodyQuaternion = new Quaternion();
    const worldPosition = new Vector3();
    const primaryWorldPosition = new Vector3();
    let axisVisible = false;
    let poleTransition: PoleViewTransition | null = null;
    const clock = new Clock();

    const runtimeOf = (index: number | null) =>
      index === null ? null : runtimeByIndex.get(index) ?? null;

    const updateSubsystemScales = () => {
      const maxRadius = Math.tan(
        MathUtils.degToRad(MOON_VIEW_PLANET_MAX_RADIUS_DEG),
      );
      if (!subsystemActive) {
        for (const runtime of runtimes) {
          runtime.node.scale.setScalar(1);
          runtime.frame.scale.setScalar(1);
        }
        for (const runtime of runtimes) {
          if (runtime.belt) {
            (runtime.belt.material as PointsMaterial).size =
              runtime.spec.render.belt?.particleSize ?? ASTEROID_SIZE;
          }
        }
        return;
      }
      const keep = new Set<string>();
      const subsystem = runtimeOf(subsystemIndex);
      if (subsystem) {
        let current: BodyRuntime | null = subsystem;
        while (current) {
          keep.add(current.spec.id);
          current = current.parent;
        }
        const addSubtree = (runtime: BodyRuntime) => {
          keep.add(runtime.spec.id);
          for (const child of runtime.children) addSubtree(child);
        };
        addSubtree(subsystem);
      }
      for (const runtime of runtimes) {
        if (keep.has(runtime.spec.id)) {
          runtime.node.scale.setScalar(1);
          runtime.frame.scale.setScalar(1);
          continue;
        }
        const parentKeeps = runtime.parent
          ? keep.has(runtime.parent.spec.id)
          : true;
        if (!parentKeeps) continue;
        runtime.node.getWorldPosition(worldPosition);
        const distance = camera.position.distanceTo(worldPosition);
        const radius = Math.max(runtime.sceneRadius, 1e-4);
        const factor = Math.min(
          1,
          (maxRadius * distance) / radius,
        );
        if (runtime.belt) {
          runtime.frame.scale.setScalar(factor);
        } else {
          runtime.node.scale.setScalar(factor);
        }
      }
      for (const runtime of runtimes) {
        if (runtime.belt) {
          (runtime.belt.material as PointsMaterial).size =
            (runtime.spec.render.belt?.particleSize ?? ASTEROID_SIZE) *
            ASTEROID_MOON_VIEW_SCALE;
        }
      }
    };

    const resolveBodyViewTarget = () => {
      const focused = runtimeOf(focusedIndex);
      if (focused) return focused;
      const subsystem = runtimeOf(
        subsystemActive ? subsystemIndex : null,
      );
      if (subsystem) return subsystem;
      return runtimeById.get(primaryStar.id) ?? null;
    };

    const updateRotationAxis = () => {
      if (!axisVisible) {
        rotationAxis.visible = false;
        return;
      }
      const target = resolveBodyViewTarget();
      if (!target) {
        rotationAxis.visible = false;
        return;
      }
      target.tilt.getWorldQuaternion(bodyQuaternion);
      target.node.getWorldPosition(bodyWorld);
      rotationAxis.quaternion.copy(bodyQuaternion);
      rotationAxis.position.copy(bodyWorld);
      rotationAxis.scale.setScalar(Math.max(target.sceneRadius, 0.001));
      rotationAxis.visible = true;
    };

    showAxisHandlerRef.current = (visible) => {
      axisVisible = visible;
      updateRotationAxis();
      if (reduced) renderScene();
    };

    controls.staticMoving = reduced;
    applyPositions(simulation.days / CENTURY_DAYS);
    applyRotation(simulation.days);
    controls.update();

    const onControlsChange = () => {
      if (reduced) {
        renderScene();
      }
    };
    controls.addEventListener('change', onControlsChange);

    const updateLongitude = () => {
      const element = longitudeRef.current;
      if (element !== longitudeElement) {
        longitudeElement = element;
        longitudeText = '';
      }
      if (!element) return;
      const runtime = runtimeOf(selectedBodyRef.current);
      if (!runtime || runtime.parent?.spec.basic.type !== 'star') {
        if (longitudeText !== '—') {
          element.textContent = '—';
          longitudeText = '—';
        }
        return;
      }
      runtime.node.getWorldPosition(worldPosition);
      const primaryRuntime = runtimeById.get(primaryStar.id);
      if (!primaryRuntime) return;
      primaryRuntime.node.getWorldPosition(primaryWorldPosition);
      const x = worldPosition.x - primaryWorldPosition.x;
      const z = worldPosition.z - primaryWorldPosition.z;
      const longitude =
        ((Math.atan2(-z, x) * 180) / Math.PI + 360) % 360;
      const text = `${longitude.toFixed(1)}°`;
      if (text !== longitudeText) {
        element.textContent = text;
        longitudeText = text;
      }
    };

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      simulation.advance(dt);
      applyPositions(simulation.days / CENTURY_DAYS);
      applyRotation(simulation.days);
      updateRotationAxis();
      updateOrbitVisibility();
      fadeOrbitLines(dt);
      const resetAnimating = updateCameraResetTransition();
      const viewAnimating = updateViewTransition();
      if (
        !viewAnimating &&
        !resetAnimating &&
        subsystemActive &&
        focusedIndex !== null
      ) {
        const runtime = runtimeOf(focusedIndex);
        if (runtime) {
          runtime.node.getWorldPosition(focusPosition);
          systemDelta
            .copy(focusPosition)
            .sub(lastFocusPosition);
          camera.position.add(systemDelta);
          controls.target.copy(focusPosition);
          lastFocusPosition.copy(focusPosition);
        }
      } else if (
        !viewAnimating &&
        !resetAnimating &&
        subsystemActive
      ) {
        const focused = runtimeOf(subsystemIndex);
        if (focused) {
          focused.node.getWorldPosition(focusPosition);
          systemDelta.copy(focusPosition).sub(lastSystemPosition);
          camera.position.add(systemDelta);
          controls.target.copy(focusPosition);
          lastSystemPosition.copy(focusPosition);
        }
      }
      if (subsystemActive) {
        updateSubsystemScales();
      }
      const poleAnimating = updatePoleViewTransition();
      updateBodyPlugins();
      updateStarVisuals(
        1 + Math.sin(clock.elapsedTime * 0.7) * 0.02,
      );
      if (!poleAnimating && !viewAnimating && !resetAnimating) {
        controls.update();
      }
      updateLongitude();
      renderScene();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!visible) return;
      if (reduced) {
        applyPositions(simulation.days / CENTURY_DAYS);
        applyRotation(simulation.days);
        updateRotationAxis();
        controls.update();
        if (subsystemActive) {
          updateSubsystemScales();
        }
        updateLongitude();
        updateBodyPlugins();
        updateStarVisuals();
        renderScene();
        return;
      }
      clock.start();
      frame = requestAnimationFrame(animate);
    };

    const aimSystemViewDirection = (position: Vector3) => {
      systemViewDirection.copy(position);
      if (systemViewDirection.lengthSq() <= 1e-8) {
        systemViewDirection.set(0, 1, 0);
        return;
      }
      systemViewDirection.normalize();
      systemViewDirection.y += 0.35;
      systemViewDirection.normalize();
    };

    const fitSystemView = (bodyIndex: number) => {
      const runtime = runtimeOf(bodyIndex);
      if (!runtime) return;
      let fitRadius = runtime.sceneRadius;
      let childCount = 0;
      for (const child of runtime.children) {
        childCount += 1;
        fitRadius = Math.max(
          fitRadius,
          child.orbitDistance + child.sceneRadius,
        );
      }
      if (childCount === 0) {
        fitRadius = runtime.sceneRadius * EMPTY_SYSTEM_FIT_SCALE;
      }
      const tangent = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const aspect = Math.max(camera.aspect, 0.1);
      const distance =
        Math.max(
          fitRadius / tangent,
          fitRadius / (tangent * aspect),
        ) * 1.1;
      runtime.node.getWorldPosition(worldPosition);
      aimSystemViewDirection(worldPosition);
      controls.target.copy(worldPosition);
      camera.position
        .copy(worldPosition)
        .addScaledVector(systemViewDirection, distance);
      lastSystemPosition.copy(worldPosition);
      controls.update();
    };

    const targetOrbitLine = (line: LineLoop, visible: boolean) => {
      const data = line.userData as {
        baseOpacity?: number;
        targetVisible?: boolean;
      };
      if (data.baseOpacity === undefined) {
        data.baseOpacity = (line.material as LineBasicMaterial).opacity;
      }
      data.targetVisible = visible;
    };

    const fadeOrbitLines = (dt: number) => {
      const factor = 1 - Math.exp(-dt * 12);
      for (const runtime of runtimes) {
        const line = runtime.orbitLine;
        if (!line) continue;
        const data = line.userData as {
          baseOpacity?: number;
          targetVisible?: boolean;
        };
        const material = line.material as LineBasicMaterial;
        const baseOpacity = data.baseOpacity ?? material.opacity;
        const target = data.targetVisible === false ? 0 : baseOpacity;
        material.opacity += (target - material.opacity) * factor;
        line.visible = material.opacity > 0.001;
      }
    };

    function updateOrbitVisibility() {
      let selected: BodyRuntime | null = runtimeOf(
        selectedBodyRef.current,
      );
      for (const runtime of runtimes) {
        if (runtime.orbitLine) targetOrbitLine(runtime.orbitLine, false);
      }
      if (!selected) {
        if (subsystemActive) {
          const focused = runtimeOf(subsystemIndex);
          if (focused?.orbitLine) {
            targetOrbitLine(focused.orbitLine, true);
          }
          for (const runtime of runtimes) {
            if (
              runtime.orbitLine &&
              runtime.parent?.spec.id === focused?.spec.id
            ) {
              targetOrbitLine(runtime.orbitLine, true);
            }
          }
        } else {
          for (const runtime of runtimes) {
            if (!runtime.orbitLine) continue;
            if (!runtime.parent) {
              targetOrbitLine(runtime.orbitLine, true);
            } else {
              targetOrbitLine(
                runtime.orbitLine,
                runtime.motion.showOrbit === true,
              );
            }
          }
        }
        return;
      }
      if (selected.orbitLine) targetOrbitLine(selected.orbitLine, true);
      for (const child of selected.children) {
        if (child.orbitLine) targetOrbitLine(child.orbitLine, true);
      }
    }

    const enterPoleView = (north: boolean) => {
      viewTransition = null;
      cameraResetTransition = null;
      const target = resolveBodyViewTarget();
      if (!target) return;
      target.node.getWorldPosition(poleTargetPosition);
      const distance = camera.position.distanceTo(poleTargetPosition);
      target.tilt.getWorldQuaternion(bodyQuaternion);
      bodyPole.set(0, 1, 0).applyQuaternion(bodyQuaternion).normalize();
      poleViewPole.copy(bodyPole);
      if (!north) poleViewPole.negate();
      const targetPosition = poleTargetPosition
        .clone()
        .addScaledVector(poleViewPole, distance);
      const fromOffset = camera.position
        .clone()
        .sub(poleTargetPosition);
      const toOffset = targetPosition
        .clone()
        .sub(poleTargetPosition);
      const fromDir = fromOffset.clone().normalize();
      const toDir = toOffset.clone().normalize();
      const axis = new Vector3().crossVectors(fromDir, toDir);
      let angle = Math.acos(
        MathUtils.clamp(fromDir.dot(toDir), -1, 1),
      );
      if (axis.lengthSq() < 1e-8) {
        if (angle < 1e-4) {
          angle = 0;
          axis.set(0, 0, 1);
        } else {
          axis.set(1, 0, 0).applyQuaternion(camera.quaternion);
          axis.addScaledVector(fromDir, -axis.dot(fromDir));
          if (axis.lengthSq() < 1e-8) {
            axis.set(0, 0, 1);
            axis.addScaledVector(fromDir, -axis.dot(fromDir));
          }
          axis.normalize();
        }
      } else {
        axis.normalize();
      }
      const fromQuaternion = camera.quaternion.clone();
      const fromUp = camera.up.clone().normalize();
      if (reduced) {
        poleTransitionQuaternion.setFromAxisAngle(axis, angle);
        camera.position.copy(targetPosition);
        camera.quaternion
          .copy(fromQuaternion)
          .premultiply(poleTransitionQuaternion);
        camera.up
          .copy(fromUp)
          .applyQuaternion(poleTransitionQuaternion)
          .normalize();
        controls.target.copy(poleTargetPosition);
        controls.enabled = true;
        controls.update();
        renderScene();
        return;
      }
      poleTransition = {
        startedAt: performance.now(),
        target: target.tilt,
        fromDir,
        axis,
        angle,
        fromDistance: fromOffset.length(),
        toDistance: toOffset.length(),
        fromQuaternion,
        fromUp,
      };
      controls.enabled = false;
      controls.target.copy(poleTargetPosition);
    };

    const updatePoleViewTransition = () => {
      if (!poleTransition) return false;
      poleTransition.target.getWorldPosition(poleTargetPosition);
      const elapsed = performance.now() - poleTransition.startedAt;
      const t = MathUtils.clamp(
        elapsed / POLE_VIEW_TRANSITION_MS,
        0,
        1,
      );
      const eased =
        t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      poleTransitionQuaternion.setFromAxisAngle(
        poleTransition.axis,
        poleTransition.angle * eased,
      );
      poleTransitionDir
        .copy(poleTransition.fromDir)
        .applyQuaternion(poleTransitionQuaternion);
      const distance =
        poleTransition.fromDistance +
        (poleTransition.toDistance - poleTransition.fromDistance) * eased;
      camera.position
        .copy(poleTargetPosition)
        .addScaledVector(poleTransitionDir, distance);
      camera.quaternion
        .copy(poleTransition.fromQuaternion)
        .premultiply(poleTransitionQuaternion);
      controls.target.copy(poleTargetPosition);
      if (t >= 1) {
        poleTransitionQuaternion.setFromAxisAngle(
          poleTransition.axis,
          poleTransition.angle,
        );
        camera.up
          .copy(poleTransition.fromUp)
          .applyQuaternion(poleTransitionQuaternion)
          .normalize();
        poleTransition = null;
        controls.enabled = true;
        controls.update();
        return false;
      }
      return true;
    };

    poleViewHandlerRef.current = enterPoleView;

    const enterSystemView = (bodyIndex: number) => {
      const runtime = runtimeOf(bodyIndex);
      if (!runtime) return;
      subsystemIndex = bodyIndex;
      subsystemActive = true;
      selectableViewBody = runtime;
      focusedIndex = null;
      setBodyFocusActive(false);
      poleTransition = null;
      axisVisible = false;
      setShowAxis(false);
      controls.enabled = true;
      controls.minDistance = SYSTEM_VIEW_MIN_DISTANCE;
      controls.maxDistance = SYSTEM_CAMERA_MAX_DISTANCE;
      camera.near = SYSTEM_CAMERA_NEAR;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
      applyPositions(simulation.days / CENTURY_DAYS);
      fitSystemView(bodyIndex);
      updateSubsystemScales();
      updateRotationAxis();
      setSubsystemView(true);
      setViewBodyId(runtime.spec.id);
      updateOrbitVisibility();
      if (reduced) renderScene();
    };

    const focusBody = (bodyIndex: number) => {
      const runtime = runtimeOf(bodyIndex);
      if (!runtime || runtime.spec.basic.type === 'belt') return;
      if (runtime.children.length > 0) {
        enterSystemView(bodyIndex);
      } else if (runtime.parent) {
        enterSystemView(runtime.parent.index);
      } else {
        enterSystemView(bodyIndex);
      }
      setBodyFocusActive(true);
      setViewBodyId(runtime.spec.id);
      focusedIndex = bodyIndex;
      runtime.node.getWorldPosition(focusPosition);
      aimSystemViewDirection(focusPosition);
      const radius = Math.max(runtime.sceneRadius, 0.005);
      const distance = Math.max(radius * 8, 0.12);
      camera.position
        .copy(focusPosition)
        .addScaledVector(systemViewDirection, distance);
      controls.target.copy(focusPosition);
      controls.minDistance = Math.max(radius * 1.2, 0.02);
      controls.maxDistance = Math.max(radius * 40, 1);
      controls.update();
      lastFocusPosition.copy(focusPosition);
      selectedBodyRef.current = bodyIndex;
      setSelectedBody(bodyIndex);
      updateOrbitVisibility();
      if (reduced) renderScene();
    };

    const exitSystemView = () => {
      subsystemActive = false;
      subsystemIndex = -1;
      selectableViewBody = null;
      focusedIndex = null;
      setBodyFocusActive(false);
      poleTransition = null;
      axisVisible = false;
      setShowAxis(false);
      selectedBodyRef.current = null;
      setSelectedBody(null);
      updateRotationAxis();
      controls.enabled = true;
      controls.minDistance = overviewMinDistance;
      controls.maxDistance = overviewMaxDistance;
      camera.near = SYSTEM_CAMERA_NEAR;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
      updateSubsystemScales();
      applyPositions(simulation.days / CENTURY_DAYS);
      controls.target.copy(overviewTarget);
      camera.position.copy(overviewPosition);
      camera.lookAt(overviewTarget);
      controls.target.copy(overviewTarget);
      controls.update();
      setSubsystemView(false);
      setViewBodyId(primaryStar.id);
      updateOrbitVisibility();
      if (reduced) renderScene();
    };

    const startSmoothViewTransition = (apply: () => void) => {
      if (reduced) {
        apply();
        renderScene();
        return;
      }
      const fromPosition = camera.position.clone();
      const fromTarget = controls.target.clone();
      const fromUp = camera.up.clone();
      poleTransition = null;
      viewTransition = null;
      cameraResetTransition = null;
      apply();
      const toPosition = camera.position.clone();
      const toTarget = controls.target.clone();
      const toUp = camera.up.clone();
      const focus =
        focusedIndex !== null
          ? runtimeOf(focusedIndex)?.node
          : subsystemActive
            ? runtimeOf(subsystemIndex)?.node
            : undefined;
      const fromOffset = fromPosition.clone().sub(fromTarget);
      const toOffset = toPosition.clone().sub(toTarget);
      const fromDistance = fromOffset.length();
      const toDistance = toOffset.length();
      const fromDirection =
        fromDistance > 1e-6
          ? fromOffset.normalize()
          : toOffset.clone().normalize();
      const toDirection =
        toDistance > 1e-6
          ? toOffset.clone().normalize()
          : fromDirection.clone();
      camera.position.copy(fromPosition);
      camera.up.copy(fromUp);
      controls.target.copy(fromTarget);
      camera.lookAt(controls.target);
      viewTransition = {
        startedAt: performance.now(),
        ...(focus ? { focus } : {}),
        focusStart: focus
          ? focus.getWorldPosition(new Vector3())
          : toTarget.clone(),
        fromPosition,
        toPosition,
        fromTarget,
        toTarget,
        fromDirection,
        toDirection,
        fromDistance,
        toDistance,
        fromUp,
        toUp,
      };
      controls.enabled = false;
    };

    const updateViewTransition = () => {
      if (!viewTransition) return false;
      const elapsed = performance.now() - viewTransition.startedAt;
      const t = MathUtils.clamp(elapsed / VIEW_TRANSITION_MS, 0, 1);
      const eased =
        t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      viewTargetPoint.lerpVectors(
        viewTransition.fromTarget,
        viewTransition.toTarget,
        eased,
      );
      viewFocusDelta.set(0, 0, 0);
      if (viewTransition.focus) {
        viewTransition.focus.getWorldPosition(viewFocusPosition);
        viewFocusDelta.subVectors(
          viewFocusPosition,
          viewTransition.focusStart,
        );
        viewTargetPoint.add(viewFocusDelta);
      }
      viewDirection.lerpVectors(
        viewTransition.fromDirection,
        viewTransition.toDirection,
        eased,
      );
      if (viewDirection.lengthSq() < 1e-8) {
        viewDirection.copy(viewTransition.toDirection);
      }
      viewDirection.normalize();
      const distance =
        viewTransition.fromDistance +
        (viewTransition.toDistance - viewTransition.fromDistance) *
          eased;
      camera.position
        .copy(viewTargetPoint)
        .addScaledVector(viewDirection, distance);
      controls.target.copy(viewTargetPoint);
      camera.up.lerpVectors(
        viewTransition.fromUp,
        viewTransition.toUp,
        eased,
      );
      if (camera.up.lengthSq() < 1e-8) {
        camera.up.copy(
          eased < 0.5
            ? viewTransition.fromUp
            : viewTransition.toUp,
        );
      }
      camera.up.normalize();
      camera.lookAt(controls.target);
      if (t >= 1) {
        camera.position
          .copy(viewTransition.toPosition)
          .add(viewFocusDelta);
        camera.up.copy(viewTransition.toUp).normalize();
        controls.target
          .copy(viewTransition.toTarget)
          .add(viewFocusDelta);
        camera.lookAt(controls.target);
        if (viewTransition.focus) {
          if (focusedIndex !== null) {
            lastFocusPosition.copy(viewFocusPosition);
          } else {
            lastSystemPosition.copy(viewFocusPosition);
          }
        }
        viewTransition = null;
        controls.enabled = true;
        controls.update();
      }
      return true;
    };

    const startCameraTransition = (
      toPosition: Vector3,
      toTarget: Vector3,
      toUp: Vector3,
      focus?: Object3D,
      fromPosition = camera.position.clone(),
      fromTarget = controls.target.clone(),
      fromUp = camera.up.clone(),
    ) => {
      if (reduced) {
        camera.position.copy(toPosition);
        camera.up.copy(toUp);
        controls.target.copy(toTarget);
        camera.lookAt(toTarget);
        controls.enabled = true;
        controls.update();
        renderScene();
        return;
      }
      const fromOffset = fromPosition.clone().sub(fromTarget);
      const toOffset = toPosition.clone().sub(toTarget);
      const fromDistance = fromOffset.length();
      const toDistance = toOffset.length();
      const fromDirection =
        fromDistance > 1e-6
          ? fromOffset.normalize()
          : toOffset.clone().normalize();
      const toDirection =
        toDistance > 1e-6
          ? toOffset.clone().normalize()
          : fromDirection.clone();
      viewTransition = null;
      poleTransition = null;
      camera.position.copy(fromPosition);
      camera.up.copy(fromUp);
      controls.target.copy(fromTarget);
      camera.lookAt(fromTarget);
      cameraResetTransition = {
        startedAt: performance.now(),
        ...(focus ? { focus } : {}),
        focusStart: focus
          ? focus.getWorldPosition(new Vector3())
          : toTarget.clone(),
        fromTarget: fromTarget.clone(),
        toTarget: toTarget.clone(),
        fromDirection,
        toDirection,
        fromDistance,
        toDistance,
        fromUp: fromUp.clone(),
        toUp: toUp.clone(),
        toPosition: toPosition.clone(),
      };
      controls.enabled = false;
    };

    const updateCameraResetTransition = () => {
      if (!cameraResetTransition) return false;
      const elapsed =
        performance.now() - cameraResetTransition.startedAt;
      const t = MathUtils.clamp(elapsed / VIEW_TRANSITION_MS, 0, 1);
      const eased =
        t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      resetTargetPoint.lerpVectors(
        cameraResetTransition.fromTarget,
        cameraResetTransition.toTarget,
        eased,
      );
      resetFocusDelta.set(0, 0, 0);
      if (cameraResetTransition.focus) {
        cameraResetTransition.focus.getWorldPosition(
          resetFocusPosition,
        );
        resetFocusDelta.subVectors(
          resetFocusPosition,
          cameraResetTransition.focusStart,
        );
        resetTargetPoint.add(resetFocusDelta);
      }
      resetDirection.lerpVectors(
        cameraResetTransition.fromDirection,
        cameraResetTransition.toDirection,
        eased,
      );
      if (resetDirection.lengthSq() < 1e-8) {
        resetDirection.copy(cameraResetTransition.toDirection);
      }
      resetDirection.normalize();
      const distance =
        cameraResetTransition.fromDistance +
        (cameraResetTransition.toDistance -
          cameraResetTransition.fromDistance) *
          eased;
      camera.position
        .copy(resetTargetPoint)
        .addScaledVector(resetDirection, distance);
      controls.target.copy(resetTargetPoint);
      camera.up.lerpVectors(
        cameraResetTransition.fromUp,
        cameraResetTransition.toUp,
        eased,
      );
      if (camera.up.lengthSq() < 1e-8) {
        camera.up.copy(
          eased < 0.5
            ? cameraResetTransition.fromUp
            : cameraResetTransition.toUp,
        );
      }
      camera.up.normalize();
      camera.lookAt(controls.target);
      if (t >= 1) {
        camera.position
          .copy(cameraResetTransition.toPosition)
          .add(resetFocusDelta);
        controls.target
          .copy(cameraResetTransition.toTarget)
          .add(resetFocusDelta);
        camera.up.copy(cameraResetTransition.toUp).normalize();
        camera.lookAt(controls.target);
        if (cameraResetTransition.focus) {
          if (focusedIndex !== null) {
            lastFocusPosition.copy(resetFocusPosition);
          } else {
            lastSystemPosition.copy(resetFocusPosition);
          }
        }
        cameraResetTransition = null;
        controls.enabled = true;
        controls.update();
      }
      return true;
    };

    enterViewHandlerRef.current = () => {
      const selectedIndex = selectedBodyRef.current;
      if (selectedIndex === null) return;
      const runtime = runtimeOf(selectedIndex);
      if (!runtime) return;
      if (runtime.spec.basic.type === 'belt') return;
      if (runtime.children.length > 0) {
        startSmoothViewTransition(() => {
          selectedBodyRef.current = selectedIndex;
          setSelectedBody(selectedIndex);
          enterSystemView(selectedIndex);
        });
        return;
      }
      startSmoothViewTransition(() => {
        selectedBodyRef.current = selectedIndex;
        setSelectedBody(selectedIndex);
        focusBody(selectedIndex);
      });
    };

    subsystemHandlerRef.current = () => {
      if (!subsystemActive) return;
      if (focusedIndex !== null) {
        const focused = runtimeOf(focusedIndex);
        const parent = focused?.parent;
        if (parent && parent.parent) {
          const parentIndex = parent.index;
          startSmoothViewTransition(() => {
            focusedIndex = null;
            setBodyFocusActive(false);
            selectedBodyRef.current = parentIndex;
            setSelectedBody(parentIndex);
            enterSystemView(parentIndex);
          });
          return;
        }
        startSmoothViewTransition(() => exitSystemView());
        return;
      }
      const subsystem = runtimeOf(subsystemIndex);
      const parent = subsystem?.parent;
      if (parent && parent.parent) {
        const parentIndex = parent.index;
        startSmoothViewTransition(() => {
          selectedBodyRef.current = parentIndex;
          setSelectedBody(parentIndex);
          enterSystemView(parentIndex);
        });
        return;
      }
      startSmoothViewTransition(() => exitSystemView());
    };

    resetViewHandlerRef.current = () => {
      if (focusedIndex !== null) {
        const runtime = runtimeOf(focusedIndex);
        if (runtime) {
          runtime.node.getWorldPosition(focusPosition);
          const target = focusPosition.clone();
          const radius = Math.max(runtime.sceneRadius, 0.005);
          const distance = Math.max(radius * 8, 0.12);
          const position = target
            .clone()
            .addScaledVector(systemViewDirection, distance);
          lastFocusPosition.copy(target);
          startCameraTransition(
            position,
            target,
            new Vector3(0, 1, 0),
            runtime.node,
          );
          return;
        }
      }
      if (subsystemActive) {
        const bodyIndex = subsystemIndex;
        const fromPosition = camera.position.clone();
        const fromTarget = controls.target.clone();
        const fromUp = camera.up.clone();
        fitSystemView(bodyIndex);
        startCameraTransition(
          camera.position.clone(),
          controls.target.clone(),
          new Vector3(0, 1, 0),
          runtimeOf(bodyIndex)?.node,
          fromPosition,
          fromTarget,
          fromUp,
        );
        return;
      }
      startCameraTransition(
        overviewPosition.clone(),
        overviewTarget.clone(),
        new Vector3(0, 1, 0),
      );
    };

    const onReducedChange = () => {
      reduced = reduceQuery.matches;
      controls.staticMoving = reduced;
      if (reduced) {
        cancelAnimationFrame(frame);
        frame = 0;
        applyPositions(simulation.days / CENTURY_DAYS);
        applyRotation(simulation.days);
        updateRotationAxis();
        controls.update();
        if (subsystemActive) {
          updateSubsystemScales();
        }
        updateLongitude();
        updateBodyPlugins();
        updateStarVisuals();
        renderScene();
      } else {
        start();
      }
    };

    const unsubscribeSimulation = simulation.subscribe(() => {
      if (!reduced) return;
      applyPositions(simulation.days / CENTURY_DAYS);
      applyRotation(simulation.days);
      updateRotationAxis();
      updateOrbitVisibility();
      if (subsystemActive) {
        updateSubsystemScales();
      }
      updateBodyPlugins();
      updateLongitude();
      updateStarVisuals();
      renderScene();
    });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      visible = entry.isIntersecting;
      if (visible) {
        start();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibilityObserver.observe(canvas);
    reduceQuery.addEventListener('change', onReducedChange);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    resize();
    start();
    const initialFocus =
      systemModel.byId.get(targetFocusId) ?? systemModel.primaryStar;
    const initialIndex = bodyIndexById.get(initialFocus.id);
    if (initialIndex !== undefined && initialFocus.parent) {
      if (initialFocus.children.length > 0) {
        startSmoothViewTransition(() => {
          enterSystemView(initialIndex);
          selectedBodyRef.current = initialIndex;
          setSelectedBody(initialIndex);
        });
      } else {
        startSmoothViewTransition(() => focusBody(initialIndex));
      }
    }

    return () => {
      unsubscribeSimulation();
      disposeTouchRoll();
      for (const plugin of bodyPlugins) plugin.dispose?.();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceQuery.removeEventListener('change', onReducedChange);
      disposeScene(scene);
      renderer.dispose();
    };
  }, [system, focusId, simulation, textureProvider]);

  const selectedBodySpec =
    selectedBody === null ? null : bodySpecs[selectedBody] ?? null;
  const selectedRuntime =
    selectedBody === null ? null : systemModel.bodies[selectedBody] ?? null;
  const parentModel = selectedRuntime?.parentId
    ? systemModel.byId.get(selectedRuntime.parentId) ?? null
    : null;
  const info = selectedBodySpec?.infos ?? null;
  const phaseKeys = selectedBodySpec
    ? moonPhaseKeys(selectedBodySpec)
    : undefined;
  const retrograde =
    selectedRuntime?.spec.orbit &&
    parentModel &&
    parentModel.type !== 'star'
      ? Math.cos(
          ((selectedRuntime.spec.orbit.inclination ?? 0) * Math.PI) /
            180,
        ) *
          (selectedRuntime.spec.orbit.direction ?? 1) <
        0
      : null;
  const localizedName = selectedBodySpec
    ? t(selectedBodySpec.basic.nameKey)
    : '';
  const englishName = selectedBodySpec
    ? t(selectedBodySpec.basic.englishNameKey)
    : '';
  const title =
    localizedName === englishName
      ? localizedName
      : `${localizedName} ${englishName}`;
  const currentViewBodyId = viewBodyId ?? primaryStar.id;
  const isCurrentViewBody =
    selectedBodySpec !== null &&
    selectedBodySpec.id === currentViewBodyId;
  const showCurrentControls =
    isCurrentViewBody &&
    selectedBodySpec !== null &&
    selectedBodySpec.basic.type !== 'belt';
  const canEnterSelectedView =
    selectedBodySpec !== null &&
    !isCurrentViewBody &&
    selectedBodySpec.basic.type !== 'belt';
  const showLongitude =
    selectedRuntime?.elements !== undefined &&
    parentModel?.type === 'star';
  const selectedViewName = selectedBodySpec
    ? t(selectedBodySpec.basic.nameKey)
    : '';
  const enterViewLabel = canEnterSelectedView
    ? t('starSystem.action.enterBodyView', { name: selectedViewName })
    : '';
  const viewModel = systemModel.byId.get(currentViewBodyId) ?? null;
  const backTarget = bodyFocusActive
    ? parentModel
    : subsystemView
      ? viewModel?.parent ?? null
      : null;
  const backLabel = backTarget?.parentId
    ? t('starSystem.action.backPlanetSystem', {
        name: t(backTarget.spec.basic.nameKey),
      })
    : t('starSystem.action.rootSystem');
  const handleAxisToggle = () => {
    const next = !showAxis;
    setShowAxis(next);
    showAxisHandlerRef.current(next);
  };

  return (
    <div className={`${styles.root}${className ? ` ${className}` : ''}`}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {pagePlugins.map((plugin) => (
        <Fragment key={plugin.id}>
          {plugin.render({ simulation })}
        </Fragment>
      ))}
      <BodyInfoPanel
        info={info}
        title={title}
        parentNameKey={parentModel?.spec.basic.nameKey ?? null}
        retrograde={retrograde}
        phaseKeys={phaseKeys}
        moonPhase={moonPhase}
        canEnterSelectedView={canEnterSelectedView}
        showCurrentControls={showCurrentControls}
        showLongitude={showLongitude}
        showAxis={showAxis}
        subsystemView={subsystemView}
        enterViewLabel={enterViewLabel}
        backLabel={backLabel}
        longitudeRef={longitudeRef}
        onEnterView={() => enterViewHandlerRef.current()}
        onExitSystem={() => subsystemHandlerRef.current()}
        onResetView={() => resetViewHandlerRef.current()}
        onNorthPole={() => poleViewHandlerRef.current(true)}
        onSouthPole={() => poleViewHandlerRef.current(false)}
        onToggleAxis={handleAxisToggle}
      />
    </div>
  );
}
