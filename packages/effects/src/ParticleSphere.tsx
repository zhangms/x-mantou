import { useEffect, useRef } from 'react';
import { readEffectPalette, withAlpha } from './palette';

type Particle = {
  x: number;
  y: number;
  z: number;
  size: number;
  tone: 0 | 1 | 2;
  plus: boolean;
  accent: boolean;
};

type Ripple = {
  x: number;
  y: number;
  z: number;
  start: number;
};

const PARTICLES = 1200;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TAU = Math.PI * 2;
const FOV = 3.2;
const FOV_SQ = FOV * FOV;
const RADIUS_RATIO = 0.39;
const MAX_PITCH = 1.15;
const AUTO_SPIN = 0.06;
const DRAG_YAW = 0.007;
const DRAG_PITCH = 0.006;
const RIPPLE_LIMIT = 1.6;
const HOVER_RADIUS = 150;

function clamp(value: number, min: number, max: number) {
  return value < min ? min : value > max ? max : value;
}

function buildParticles(): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < PARTICLES; i += 1) {
    const y = 1 - (i / (PARTICLES - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * GOLDEN_ANGLE;
    const plus = i % 8 === 0;
    const jitter = ((i * 37) % 97) / 97;
    particles.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
      size: plus ? 2.4 + jitter * 0.7 : 0.85 + jitter * 0.55,
      tone: (i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0) as 0 | 1 | 2,
      plus,
      accent: i % 37 === 0,
    });
  }
  return particles;
}

export function ParticleSphere({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true,
    });
    if (!context) return;

    const particles = buildParticles();
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const screenX = new Float32Array(PARTICLES);
    const screenY = new Float32Array(PARTICLES);
    const depthZ = new Float32Array(PARTICLES);
    const alphas = new Float32Array(PARTICLES);
    const sizes = new Float32Array(PARTICLES);
    const paints = new Uint8Array(PARTICLES);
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
    let paintList = [
      palette.accent2,
      palette.accent,
      palette.text,
      palette.warm,
      palette.accent,
    ];
    let backdrop: HTMLCanvasElement | null = null;
    let yaw = 0.35;
    let pitch = -0.18;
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
      hoverTargetYaw = (pointerX / width - 0.5) * 0.55;
      hoverTargetPitch = (pointerY / height - 0.5) * -0.4;
    };

    const drawBackdrop = () => {
      if (!width || !height) return;
      if (!backdrop) backdrop = document.createElement('canvas');
      backdrop.width = canvas.width;
      backdrop.height = canvas.height;
      const bg = backdrop.getContext('2d');
      if (!bg) return;
      bg.setTransform(dpr, 0, 0, dpr, 0, 0);
      bg.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * RADIUS_RATIO;
      const glow = bg.createRadialGradient(
        cx,
        cy,
        radius * 0.05,
        cx,
        cy,
        radius * 1.45,
      );
      glow.addColorStop(0, withAlpha(palette.accent2Rgb, palette.dark ? 0.14 : 0.08));
      glow.addColorStop(0.52, withAlpha(palette.accentRgb, palette.dark ? 0.08 : 0.045));
      glow.addColorStop(1, withAlpha(palette.accentRgb, 0));
      bg.fillStyle = glow;
      bg.beginPath();
      bg.arc(cx, cy, radius * 1.45, 0, TAU);
      bg.fill();
      bg.strokeStyle = withAlpha(palette.accent2Rgb, palette.dark ? 0.26 : 0.18);
      bg.lineWidth = 1;
      bg.setLineDash([2, 10]);
      bg.beginPath();
      bg.arc(cx, cy, radius * 1.16, 0, TAU);
      bg.stroke();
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
      drawBackdrop();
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
      pitch = clamp(pitch, -MAX_PITCH, MAX_PITCH);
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
      const rotationYaw = yaw + hoverYaw;
      const rotationPitch = clamp(pitch + hoverPitch, -MAX_PITCH, MAX_PITCH);
      const cosY = Math.cos(rotationYaw);
      const sinY = Math.sin(rotationYaw);
      const cosX = Math.cos(rotationPitch);
      const sinX = Math.sin(rotationPitch);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * RADIUS_RATIO;
      const introProgress = reduced ? 1 : clamp((now - introStart) / 800, 0, 1);
      const intro = introProgress * introProgress * (3 - 2 * introProgress);
      const introScale = 0.92 + 0.08 * intro;
      const hoverSize = Math.min(HOVER_RADIUS, Math.min(width, height) * 0.34);
      const hoverSizeSq = hoverSize * hoverSize;
      const hovering = pointerInside && !reduced;

      for (let i = 0; i < PARTICLES; i += 1) {
        const particle = particles[i];
        let pulse = 0;

        for (let r = 0; r < ripples.length; r += 1) {
          const ripple = ripples[r];
          const age = seconds - ripple.start;
          if (age < 0 || age > RIPPLE_LIMIT) continue;
          const dot = clamp(
            particle.x * ripple.x + particle.y * ripple.y + particle.z * ripple.z,
            -1,
            1,
          );
          const angle = Math.acos(dot);
          const delta = angle - age * 2.3;
          let wave = Math.exp(-(delta * delta) / 0.05);
          const echoA = delta + 0.55;
          wave += 0.45 * Math.exp(-(echoA * echoA) / 0.05);
          const echoB = delta + 1.1;
          wave += 0.2 * Math.exp(-(echoB * echoB) / 0.05);
          pulse += wave * Math.exp(-age * 1.8);
        }

        const bulge = 1 + pulse * 0.035;
        const px = particle.x * bulge;
        const py = particle.y * bulge;
        const pz = particle.z * bulge;
        const x1 = px * cosY + pz * sinY;
        const z1 = -px * sinY + pz * cosY;
        const y1 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;
        const perspective = FOV / (FOV - z2);
        const sx = cx + x1 * radius * perspective * introScale;
        const sy = cy + y1 * radius * perspective * introScale;
        const depth = (z2 + 1) * 0.5;
        let alpha = (0.16 + depth * 0.82) * intro;
        let size = particle.size * (0.65 + depth * 0.65) * perspective;
        let paintIndex = particle.accent ? 3 : particle.tone;
        let hover = 0;

        if (hovering) {
          const dx = sx - pointerX;
          const dy = sy - pointerY;
          const distance = dx * dx + dy * dy;
          if (distance < hoverSizeSq) {
            hover = 1 - Math.sqrt(distance) / hoverSize;
            alpha += hover * 0.42;
            size *= 1 + hover * 0.3;
          }
        }

        if (pulse > 0.28 || hover > 0.55) paintIndex = 4;

        screenX[i] = sx;
        screenY[i] = sy;
        depthZ[i] = z2;
        alphas[i] = Math.min(1, alpha);
        sizes[i] = Math.max(0.55, size);
        paints[i] = paintIndex;
      }

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (backdrop) {
        context.globalAlpha = intro;
        context.drawImage(backdrop, 0, 0);
        context.globalAlpha = 1;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.lineCap = 'round';

      for (let pass = 0; pass < 2; pass += 1) {
        const front = pass === 1;
        for (let i = 0; i < PARTICLES; i += 1) {
          if ((depthZ[i] >= 0) !== front) continue;
          const alpha = alphas[i];
          if (alpha < 0.02) continue;
          const x = screenX[i];
          const y = screenY[i];
          const size = sizes[i];
          const particle = particles[i];
          context.globalAlpha = alpha;
          context.fillStyle = paintList[paints[i]];
          if (particle.plus) {
            context.strokeStyle = paintList[paints[i]];
            context.lineWidth = size > 2.4 ? 1.6 : 1.2;
            context.beginPath();
            context.moveTo(x - size, y);
            context.lineTo(x + size, y);
            context.moveTo(x, y - size);
            context.lineTo(x, y + size);
            context.stroke();
          } else {
            context.beginPath();
            context.arc(x, y, size, 0, TAU);
            context.fill();
          }
        }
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
      const u = (event.offsetX - width / 2) / radius;
      const v = (event.offsetY - height / 2) / radius;
      const planar = u * u + v * v;
      if (planar > FOV_SQ / (FOV_SQ - 1)) return;
      const k =
        (FOV_SQ + Math.sqrt(FOV_SQ - planar * (FOV_SQ - 1))) / (FOV_SQ - 1);
      const viewX = u / k;
      const viewY = v / k;
      const viewZ = FOV - FOV / k;
      const rotationYaw = yaw + hoverYaw;
      const rotationPitch = clamp(pitch + hoverPitch, -MAX_PITCH, MAX_PITCH);
      const cosY = Math.cos(rotationYaw);
      const sinY = Math.sin(rotationYaw);
      const cosX = Math.cos(rotationPitch);
      const sinX = Math.sin(rotationPitch);
      const y = viewY * cosX + viewZ * sinX;
      const z1 = -viewY * sinX + viewZ * cosX;
      const x = viewX * cosY - z1 * sinY;
      const z = viewX * sinY + z1 * cosY;
      ripples.push({ x, y, z, start: performance.now() / 1000 });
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
      pitch = clamp(pitch + deltaPitch, -MAX_PITCH, MAX_PITCH);
      moved += Math.hypot(dx, dy);
      const blend = 1 - Math.exp(-20 * dt);
      velocityYaw = clamp(
        velocityYaw + (deltaYaw / dt - velocityYaw) * blend,
        -8,
        8,
      );
      velocityPitch = clamp(
        velocityPitch + (deltaPitch / dt - velocityPitch) * blend,
        -8,
        8,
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
      paintList = [
        palette.accent2,
        palette.accent,
        palette.text,
        palette.warm,
        palette.accent,
      ];
      drawBackdrop();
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
