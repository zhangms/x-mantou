import { useEffect, useRef } from 'react';
import { readEffectPalette } from './palette';

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  tone: 0 | 1 | 2 | 3;
  plus: boolean;
  phase: number;
};

type Dust = {
  x: number;
  y: number;
  z: number;
  size: number;
  tone: 0 | 1 | 2 | 3;
  strength: number;
};

type Ripple = {
  x: number;
  y: number;
  start: number;
};

const STAR_COUNT = 1450;
const DUST_COUNT = 220;
const ARMS = 3;
const ARM_TWIST = 5.2;
const TAU = Math.PI * 2;
const FOV = 3.4;
const RADIUS_RATIO = 0.34;
const MIN_PITCH = 0.24;
const MAX_PITCH = 1.46;
const AUTO_SPIN = 0.05;
const DRAG_YAW = 0.0065;
const DRAG_PITCH = 0.005;
const RIPPLE_LIMIT = 1.6;
const HOVER_RADIUS = 140;

function clamp(value: number, min: number, max: number) {
  return value < min ? min : value > max ? max : value;
}

function makeRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleGaussian(random: () => number) {
  const a = Math.max(random(), 1e-6);
  const b = random();
  return Math.sqrt(-2 * Math.log(a)) * Math.cos(TAU * b);
}

function buildGalaxy(): { stars: Star[]; dust: Dust[] } {
  const random = makeRandom(0x51a7c0de);
  const stars: Star[] = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    const radius = Math.min(1.06, Math.pow(random(), 1.35));
    const bulge = radius < 0.22;
    const inArm = !bulge && random() < 0.78;
    const theta =
      bulge || !inArm
        ? random() * TAU
        : (i % ARMS) * (TAU / ARMS) +
          radius * ARM_TWIST +
          sampleGaussian(random) * (0.05 + radius * 0.08);
    const r = clamp(
      radius + sampleGaussian(random) * (0.01 + radius * 0.03),
      0.004,
      1.08,
    );
    const y =
      sampleGaussian(random) * (0.012 + 0.13 * Math.exp(-radius * 4.2));
    const bright = i % 23 === 0;
    let tone: 0 | 1 | 2 | 3;
    if (radius < 0.2) {
      tone = random() < 0.7 ? 3 : 2;
    } else if (radius > 0.62) {
      tone = random() < 0.72 ? 0 : 1;
    } else {
      tone = random() < 0.6 ? 1 : 2;
    }
    stars.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      size: bright
        ? 1.9 + random() * 1.1
        : 0.65 + random() * (bulge ? 1.1 : 0.9),
      tone,
      plus: bright,
      phase: random() * TAU,
    });
  }
  const dust: Dust[] = [];
  for (let i = 0; i < DUST_COUNT; i += 1) {
    const radius = 0.08 + Math.pow(random(), 0.9) * 0.95;
    const theta =
      (i % ARMS) * (TAU / ARMS) +
      radius * ARM_TWIST +
      sampleGaussian(random) * (0.1 + radius * 0.14);
    const r = clamp(
      radius + sampleGaussian(random) * (0.02 + radius * 0.04),
      0.02,
      1.1,
    );
    let tone: 0 | 1 | 2 | 3 = 0;
    if (radius < 0.45) {
      tone = 3;
    } else if (random() < 0.5) {
      tone = 1;
    }
    dust.push({
      x: Math.cos(theta) * r,
      y: sampleGaussian(random) * 0.014,
      z: Math.sin(theta) * r,
      size: 2.5 + random() * 7,
      tone,
      strength: 0.55 + random() * 0.45,
    });
  }
  return { stars, dust };
}

export function ParticleGalaxy({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true,
    });
    if (!context) return;

    const { stars, dust } = buildGalaxy();
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const starX = new Float32Array(STAR_COUNT);
    const starY = new Float32Array(STAR_COUNT);
    const starDepth = new Float32Array(STAR_COUNT);
    const starAlpha = new Float32Array(STAR_COUNT);
    const starSize = new Float32Array(STAR_COUNT);
    const starPaint = new Uint8Array(STAR_COUNT);
    const ripples: Ripple[] = [];

    let reduced = reduceQuery.matches;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let lastFrame = performance.now();
    let introStart = performance.now();
    let palette = readEffectPalette(canvas);
    let paints = [palette.accent, palette.accent2, palette.text, palette.warm];
    let yaw = 0.5;
    let pitch = 1.02;
    let velocityYaw = 0;
    let velocityPitch = 0;
    let hoverYaw = 0;
    let hoverPitch = 0;
    let hoverTargetYaw = 0;
    let hoverTargetPitch = 0;
    let pointerX = 0;
    let pointerY = 0;
    let pointerInside = false;
    let dragging = false;
    let pointerId = -1;
    let lastX = 0;
    let lastY = 0;
    let lastMove = 0;
    let moved = 0;

    const updateHoverTargets = () => {
      if (reduced || dragging || !pointerInside || !width || !height) {
        hoverTargetYaw = 0;
        hoverTargetPitch = 0;
        return;
      }
      hoverTargetYaw = (pointerX / width - 0.5) * 0.7;
      hoverTargetPitch = (pointerY / height - 0.5) * -0.2;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = rect.width;
      const nextHeight = rect.height;
      if (!nextWidth || !nextHeight) return;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextDeviceWidth = Math.round(nextWidth * nextDpr);
      const nextDeviceHeight = Math.round(nextHeight * nextDpr);
      const changed =
        width !== nextWidth ||
        height !== nextHeight ||
        dpr !== nextDpr ||
        canvas.width !== nextDeviceWidth ||
        canvas.height !== nextDeviceHeight;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      if (!changed) return;
      canvas.width = nextDeviceWidth;
      canvas.height = nextDeviceHeight;
    };

    const ripplePulse = (
      x: number,
      y: number,
      seconds: number,
      radius: number,
    ) => {
      let pulse = 0;
      for (let i = 0; i < ripples.length; i += 1) {
        const ripple = ripples[i];
        const age = seconds - ripple.start;
        if (age < 0 || age > RIPPLE_LIMIT) continue;
        const dx = x - ripple.x;
        const dy = y - ripple.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const ring = age * radius * 2.2;
        const band = radius * 0.12 + ring * 0.1;
        const delta = distance - ring;
        let wave = Math.exp(-(delta * delta) / (band * band));
        const echo = delta - band * 1.4;
        wave += 0.35 * Math.exp(-(echo * echo) / (band * band * 0.8));
        pulse += wave * Math.exp(-age * 1.7);
      }
      return pulse;
    };

    const simulate = (dt: number) => {
      if (reduced) return;
      yaw += AUTO_SPIN * dt;
      if (!dragging) {
        yaw += velocityYaw * dt;
        pitch += velocityPitch * dt;
        const damping = Math.exp(-3.2 * dt);
        velocityYaw *= damping;
        velocityPitch *= damping;
        if (Math.abs(velocityYaw) < 0.002) velocityYaw = 0;
        if (Math.abs(velocityPitch) < 0.002) velocityPitch = 0;
      }
      pitch = clamp(pitch, MIN_PITCH, MAX_PITCH);
      const ease = 1 - Math.exp(-8 * dt);
      hoverYaw += (hoverTargetYaw - hoverYaw) * ease;
      hoverPitch += (hoverTargetPitch - hoverPitch) * ease;
    };

    const draw = (now: number) => {
      if (!width || !height) {
        resize();
        if (!width || !height) return;
      }

      const seconds = now / 1000;
      const introProgress = reduced ? 1 : clamp((now - introStart) / 900, 0, 1);
      const intro = introProgress * introProgress * (3 - 2 * introProgress);
      const introScale = 0.84 + 0.16 * intro;
      const rotationYaw = yaw + hoverYaw + (1 - intro) * 1.15;
      const rotationPitch = clamp(
        pitch + hoverPitch,
        MIN_PITCH,
        MAX_PITCH,
      );
      const cosY = Math.cos(rotationYaw);
      const sinY = Math.sin(rotationYaw);
      const cosX = Math.cos(rotationPitch);
      const sinX = Math.sin(rotationPitch);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * RADIUS_RATIO;
      const hoverSize = Math.min(HOVER_RADIUS, Math.min(width, height) * 0.3);
      const hoverSizeSq = hoverSize * hoverSize;
      const hovering = pointerInside && !reduced;

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.lineCap = 'round';
      context.lineJoin = 'round';

      for (let i = 0; i < dust.length; i += 1) {
        const mote = dust[i];
        const x1 = mote.x * cosY + mote.z * sinY;
        const z1 = -mote.x * sinY + mote.z * cosY;
        const y1 = mote.y * cosX - z1 * sinX;
        const z2 = mote.y * sinX + z1 * cosX;
        const perspective = FOV / (FOV - z2);
        const sx = cx + x1 * radius * perspective * introScale;
        const sy = cy + y1 * radius * perspective * introScale;
        const depth = (z2 + 1) * 0.5;
        const pulse = ripplePulse(sx, sy, seconds, radius);
        const alpha =
          (0.03 + depth * 0.055) * mote.strength * intro + pulse * 0.03;
        if (alpha < 0.008) continue;
        const size = mote.size * (0.7 + depth * 0.5) * (1 + pulse * 0.15);
        context.globalAlpha = Math.min(0.35, alpha);
        context.fillStyle = paints[mote.tone];
        context.beginPath();
        context.arc(sx, sy, size, 0, TAU);
        context.fill();
      }

      for (let i = 0; i < STAR_COUNT; i += 1) {
        const star = stars[i];
        const x1 = star.x * cosY + star.z * sinY;
        const z1 = -star.x * sinY + star.z * cosY;
        const y1 = star.y * cosX - z1 * sinX;
        const z2 = star.y * sinX + z1 * cosX;
        const perspective = FOV / (FOV - z2);
        const sx = cx + x1 * radius * perspective * introScale;
        const sy = cy + y1 * radius * perspective * introScale;
        const depth = (z2 + 1) * 0.5;
        const pulse = ripplePulse(sx, sy, seconds, radius);
        let alpha = (0.3 + depth * 0.7) * intro;
        let size = star.size * (0.68 + depth * 0.55) * perspective;
        let paintIndex: number = star.tone;
        let hover = 0;

        if (star.plus) {
          alpha *= 0.9 + 0.1 * Math.sin(seconds * 1.6 + star.phase);
        }
        if (pulse > 0.001) {
          alpha += pulse * 0.5;
          size *= 1 + pulse * 0.45;
        }
        if (hovering) {
          const dx = sx - pointerX;
          const dy = sy - pointerY;
          const distance = dx * dx + dy * dy;
          if (distance < hoverSizeSq) {
            hover = 1 - Math.sqrt(distance) / hoverSize;
            alpha += hover * 0.4;
            size *= 1 + hover * 0.25;
          }
        }
        if (pulse > 0.3 || hover > 0.55) paintIndex = 3;

        starX[i] = sx;
        starY[i] = sy;
        starDepth[i] = z2;
        starAlpha[i] = Math.min(1, alpha);
        starSize[i] = Math.max(0.45, size);
        starPaint[i] = paintIndex;
      }

      for (let pass = 0; pass < 2; pass += 1) {
        const front = pass === 1;
        for (let i = 0; i < STAR_COUNT; i += 1) {
          if ((starDepth[i] >= 0) !== front) continue;
          const alpha = starAlpha[i];
          if (alpha < 0.015) continue;
          const x = starX[i];
          const y = starY[i];
          const size = starSize[i];
          const star = stars[i];
          const color = paints[starPaint[i]];
          context.fillStyle = color;
          if (star.plus) {
            context.globalAlpha = alpha * 0.16;
            context.beginPath();
            context.arc(x, y, size * 2.6, 0, TAU);
            context.fill();
            context.globalAlpha = alpha;
            context.strokeStyle = color;
            context.lineWidth = size > 2 ? 1.5 : 1.1;
            context.beginPath();
            context.moveTo(x - size * 1.5, y);
            context.lineTo(x + size * 1.5, y);
            context.moveTo(x, y - size * 1.5);
            context.lineTo(x, y + size * 1.5);
            context.stroke();
          } else {
            context.globalAlpha = alpha;
            context.beginPath();
            context.arc(x, y, size, 0, TAU);
            context.fill();
          }
        }
      }

      for (let i = 0; i < ripples.length; i += 1) {
        const ripple = ripples[i];
        const age = seconds - ripple.start;
        if (age < 0 || age > RIPPLE_LIMIT) continue;
        const ring = age * radius * 2.2;
        const fade = Math.exp(-age * 2.1);
        if (fade < 0.02) continue;
        context.globalAlpha = Math.min(0.2, fade * 0.2);
        context.strokeStyle = paints[1];
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(ripple.x, ripple.y, ring, 0, TAU);
        context.stroke();
      }
      context.globalAlpha = 1;

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        if (ripple && seconds - ripple.start > RIPPLE_LIMIT) ripples.splice(i, 1);
      }
    };

    const updatePointer = (event: PointerEvent) => {
      pointerX = event.offsetX;
      pointerY = event.offsetY;
      pointerInside =
        pointerX >= 0 &&
        pointerX <= width &&
        pointerY >= 0 &&
        pointerY <= height;
      updateHoverTargets();
    };

    const addRipple = (event: PointerEvent) => {
      if (!width || !height) return;
      const radius = Math.min(width, height) * RADIUS_RATIO;
      const dx = event.offsetX - width / 2;
      const dy = event.offsetY - height / 2;
      if (dx * dx + dy * dy > radius * radius * 2.9) return;
      ripples.push({
        x: event.offsetX,
        y: event.offsetY,
        start: performance.now() / 1000,
      });
      if (ripples.length > 3) ripples.shift();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduced || dragging || event.button !== 0) return;
      event.preventDefault();
      pointerId = event.pointerId;
      dragging = true;
      moved = 0;
      velocityYaw = 0;
      velocityPitch = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      lastMove = performance.now();
      updatePointer(event);
      canvas.setPointerCapture(event.pointerId);
      canvas.dataset.dragging = 'true';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId === -1 || event.pointerId === pointerId) {
        updatePointer(event);
      }
      if (reduced || !dragging || event.pointerId !== pointerId) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (!dx && !dy) return;
      lastX = event.clientX;
      lastY = event.clientY;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastMove) / 1000);
      lastMove = now;
      const deltaYaw = dx * DRAG_YAW;
      const deltaPitch = -dy * DRAG_PITCH;
      yaw += deltaYaw;
      pitch = clamp(pitch + deltaPitch, MIN_PITCH, MAX_PITCH);
      moved += Math.hypot(dx, dy);
      const blend = 1 - Math.exp(-20 * dt);
      velocityYaw = clamp(
        velocityYaw + (deltaYaw / dt - velocityYaw) * blend,
        -7,
        7,
      );
      velocityPitch = clamp(
        velocityPitch + (deltaPitch / dt - velocityPitch) * blend,
        -7,
        7,
      );
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = -1;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      delete canvas.dataset.dragging;
      if (performance.now() - lastMove > 90) {
        velocityYaw = 0;
        velocityPitch = 0;
      }
      updatePointer(event);
      if (moved < 6) {
        velocityYaw = 0;
        velocityPitch = 0;
        addRipple(event);
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = -1;
      velocityYaw = 0;
      velocityPitch = 0;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      delete canvas.dataset.dragging;
      updatePointer(event);
    };

    const onPointerLeave = () => {
      if (dragging) return;
      pointerInside = false;
      updateHoverTargets();
    };

    const resetMotion = () => {
      velocityYaw = 0;
      velocityPitch = 0;
      hoverYaw = 0;
      hoverPitch = 0;
      hoverTargetYaw = 0;
      hoverTargetPitch = 0;
      pointerInside = false;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.034, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      simulate(dt);
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = performance.now();
      if (!visible) return;
      if (reduced) {
        draw(performance.now());
        return;
      }
      frame = requestAnimationFrame(loop);
    };

    const refreshPalette = () => {
      palette = readEffectPalette(canvas);
      paints = [palette.accent, palette.accent2, palette.text, palette.warm];
      if (reduced) draw(performance.now());
    };

    const onReducedChange = () => {
      reduced = reduceQuery.matches;
      if (reduced) {
        cancelAnimationFrame(frame);
        frame = 0;
        resetMotion();
        draw(performance.now());
      } else {
        introStart = performance.now();
        start();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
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
    const themeObserver = new MutationObserver(refreshPalette);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    reduceQuery.addEventListener('change', onReducedChange);

    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      reduceQuery.removeEventListener('change', onReducedChange);
      if (pointerId !== -1 && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
      delete canvas.dataset.dragging;
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
