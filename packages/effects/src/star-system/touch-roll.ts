import { Vector3 } from 'three';
import type { PerspectiveCamera } from 'three';

type TouchRollControls = {
  target: Vector3;
  enabled: boolean;
};

type TouchRollOptions = {
  canvas: HTMLCanvasElement;
  camera: PerspectiveCamera;
  controls: TouchRollControls;
  onRender: () => void;
};

const FULL_TURN = Math.PI * 2;
const ROLL_EPSILON = 0.0005;

export function attachTouchRoll({
  canvas,
  camera,
  controls,
  onRender,
}: TouchRollOptions) {
  const pointers = new Map<number, { x: number; y: number }>();
  const view = new Vector3();
  let active = false;
  let lastAngle = 0;

  const angle = () => {
    const iterator = pointers.values();
    const first = iterator.next().value;
    const second = iterator.next().value;
    if (!first || !second) return 0;
    return Math.atan2(second.y - first.y, second.x - first.x);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return;
    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointers.size >= 2) {
      active = true;
      lastAngle = angle();
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!active || pointers.size < 2 || !controls.enabled) {
      if (pointers.size >= 2) lastAngle = angle();
      return;
    }
    const current = angle();
    let delta = current - lastAngle;
    if (delta > Math.PI) delta -= FULL_TURN;
    if (delta < -Math.PI) delta += FULL_TURN;
    lastAngle = current;
    if (Math.abs(delta) < ROLL_EPSILON) return;
    view.subVectors(camera.position, controls.target).normalize();
    camera.up.applyAxisAngle(view, delta).normalize();
    camera.lookAt(controls.target);
    onRender();
  };

  const onPointerEnd = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) active = false;
    else lastAngle = angle();
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerEnd);
  canvas.addEventListener('pointercancel', onPointerEnd);
  canvas.addEventListener('lostpointercapture', onPointerEnd);

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerEnd);
    canvas.removeEventListener('pointercancel', onPointerEnd);
    canvas.removeEventListener('lostpointercapture', onPointerEnd);
  };
}
