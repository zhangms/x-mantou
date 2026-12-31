import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { AGENTS, type Agent } from './agents';
import { FIT_SCALE_EVENT } from '@/lib/useFitScale';
import { createVisibilityGate } from '@/lib/visibilityGate';

function graphUnit(width: number) {
  return Math.min(Math.max(width / 620, 0.85), 2.2);
}

const COLORS = {
  domestic: '230, 180, 95',
  global: '120, 215, 194',
  text: '233, 239, 245',
  soft: '193, 204, 216',
  muted: '141, 155, 168',
  line: '220, 230, 240',
  warm: '216, 154, 107',
  bg: '7, 10, 14',
};

type Point = {
  x: number;
  y: number;
  scale: number;
  controlX: number;
  controlY: number;
  regionColor: string;
  angle: number;
};

function rgba(rgb: string, alpha: number) {
  return `rgba(${rgb}, ${alpha})`;
}

function drawRoundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function quadraticPoint(
  startX: number,
  startY: number,
  controlX: number,
  controlY: number,
  endX: number,
  endY: number,
  u: number,
) {
  const inverse = 1 - u;
  return {
    x: inverse * inverse * startX + 2 * inverse * u * controlX + u * u * endX,
    y: inverse * inverse * startY + 2 * inverse * u * controlY + u * u * endY,
  };
}

export function AgentGraph() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const hoverRef = useRef(-1);
  const [hovered, setHovered] = useState<{
    index: number;
    x: number;
    y: number;
    scale: number;
    stageWidth: number;
    stageHeight: number;
    stageScale: number;
    stageLeft: number;
    stageTop: number;
  } | null>(null);
  const [displayed, setDisplayed] = useState<typeof hovered>(null);

  useEffect(() => {
    if (hovered) setDisplayed(hovered);
  }, [hovered]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const images = AGENTS.map((agent) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = agent.src;
      return image;
    });

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let points: Point[] = [];
    let visible = true;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      if (width <= 0 || height <= 0) return;
      context.clearRect(0, 0, width, height);

      const compact = width < 480;
      const unit = graphUnit(width);
      const centerX = width / 2;
      const centerY = height / 2;
      const radiusX = width * (compact ? 0.31 : 0.42);
      const radiusY = height * (compact ? 0.35 : 0.38);
      const iconBase = (compact ? 36 : 44) * unit;
      const labelFont = (compact ? 10 : 11) * unit;
      const count = AGENTS.length;
      const orbit = time * 0.032;

      points = AGENTS.map((agent, index) => {
        const baseAngle = -Math.PI / 2 + (index * Math.PI * 2) / count + orbit;
        const ring = index % 2 === 0 ? 1 : 0.84;
        const breathe = 1 + Math.sin(time * 0.55 + index * 1.7) * 0.022;
        const angle = baseAngle;
        const x = centerX + Math.cos(angle) * radiusX * ring * breathe;
        const y = centerY + Math.sin(angle) * radiusY * ring * breathe;
        const depth = 0.88 + ((Math.sin(angle) + 1) / 2) * 0.18;
        const distance = Math.hypot(x - centerX, y - centerY);
        const curve = (index % 2 === 0 ? 1 : -1) * distance * 0.12;
        const midX = centerX + (x - centerX) * 0.52;
        const midY = centerY + (y - centerY) * 0.52;
        const normalX = -(y - centerY) / (distance || 1);
        const normalY = (x - centerX) / (distance || 1);
        return {
          x,
          y,
          scale: depth,
          angle,
          controlX: midX + normalX * curve,
          controlY: midY + normalY * curve,
          regionColor: agent.region === '国内' ? COLORS.domestic : COLORS.global,
        };
      });

      // Ambient glow and orbit rings.
      const glow = context.createRadialGradient(centerX, centerY, 12, centerX, centerY, Math.max(width, height) * 0.44);
      glow.addColorStop(0, rgba(COLORS.global, 0.14));
      glow.addColorStop(0.55, rgba(COLORS.domestic, 0.04));
      glow.addColorStop(1, rgba(COLORS.global, 0));
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.save();
      context.strokeStyle = rgba(COLORS.line, 0.08);
      context.lineWidth = unit;
      context.setLineDash([3 * unit, 8 * unit]);
      context.beginPath();
      context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.ellipse(centerX, centerY, radiusX * 0.84, radiusY * 0.84, 0, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      // Links and traveling pulses.
      points.forEach((point, index) => {
        const hovered = hoverRef.current === index;
        const dimmed = hoverRef.current >= 0 && !hovered;
        const alpha = hovered ? 0.68 : dimmed ? 0.08 : 0.2;
        const gradient = context.createLinearGradient(centerX, centerY, point.x, point.y);
        gradient.addColorStop(0, rgba(point.regionColor, alpha * 0.55));
        gradient.addColorStop(1, rgba(point.regionColor, alpha));
        context.strokeStyle = gradient;
        context.lineWidth = (hovered ? 1.6 : 1) * unit;
        context.beginPath();
        context.moveTo(centerX, centerY);
        context.quadraticCurveTo(point.controlX, point.controlY, point.x, point.y);
        context.stroke();

        if (!reduced) {
          const pulseU = (time * 0.1 + index * 0.137) % 1;
          const pulse = quadraticPoint(
            centerX,
            centerY,
            point.controlX,
            point.controlY,
            point.x,
            point.y,
            pulseU,
          );
          const pulseAlpha = Math.sin(Math.PI * pulseU) * (hovered ? 0.95 : 0.55);
          context.fillStyle = rgba(point.regionColor, pulseAlpha * 0.24);
          context.beginPath();
          context.arc(pulse.x, pulse.y, 7 * unit, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = rgba(point.regionColor, pulseAlpha);
          context.beginPath();
          context.arc(pulse.x, pulse.y, 2.2 * unit, 0, Math.PI * 2);
          context.fill();
        }
      });

      // Realistic lensed black hole hub.
      const hubPulse = reduced ? 0 : Math.sin(time * 0.55) * 2.5;
      const hubRadius = ((compact ? 42 : 52) + (reduced ? 0 : Math.sin(time * 0.65) * 0.6)) * unit;
      const spin = reduced ? 0.6 : time * 0.14;
      const diskX = hubRadius * (compact ? 2.02 : 2.24);
      const diskY = hubRadius * (compact ? 0.48 : 0.54);
      const tilt = -0.22;

      const diskGradient = context.createLinearGradient(-diskX, 0, diskX, 0);
      diskGradient.addColorStop(0, 'rgba(255, 240, 210, 0.96)');
      diskGradient.addColorStop(0.2, 'rgba(245, 213, 150, 0.9)');
      diskGradient.addColorStop(0.46, 'rgba(230, 180, 95, 0.66)');
      diskGradient.addColorStop(0.72, 'rgba(181, 102, 58, 0.34)');
      diskGradient.addColorStop(1, 'rgba(90, 52, 30, 0.05)');

      // Distant side of the accretion disk.
      context.save();
      context.translate(centerX, centerY);
      context.rotate(tilt);
      context.lineCap = 'round';
      context.save();
      context.shadowColor = rgba(COLORS.domestic, 0.42);
      context.shadowBlur = (20 + hubPulse) * unit;
      context.strokeStyle = rgba(COLORS.warm, 0.28);
      context.lineWidth = (compact ? 6 : 8) * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, 0, Math.PI * 2);
      context.stroke();
      context.restore();
      context.strokeStyle = diskGradient;
      context.lineWidth = (compact ? 2 : 2.6) * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, 0, Math.PI * 2);
      context.stroke();
      context.save();
      context.shadowColor = 'rgba(255, 236, 198, 0.5)';
      context.shadowBlur = 12 * unit;
      context.strokeStyle = 'rgba(255, 236, 198, 0.46)';
      context.lineWidth = 1.2 * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, spin, spin + Math.PI * 0.72);
      context.stroke();
      context.restore();

      context.save();
      context.shadowColor = rgba(COLORS.global, 0.38);
      context.shadowBlur = 10 * unit;
      context.strokeStyle = rgba(COLORS.global, 0.28);
      context.lineWidth = 1.1 * unit;
      context.beginPath();
      context.ellipse(
        0,
        0,
        diskX * 0.96,
        diskY * 0.94,
        0,
        spin * 1.6 + 1.1,
        spin * 1.6 + 1.1 + Math.PI * 0.48,
      );
      context.stroke();
      context.restore();
      context.restore();

      // Event horizon shadow.
      context.fillStyle = '#000000';
      context.beginPath();
      context.arc(centerX, centerY, hubRadius, 0, Math.PI * 2);
      context.fill();

      // Thin photon ring: the only rim around the shadow.
      const photonRing = context.createLinearGradient(
        centerX - hubRadius,
        centerY,
        centerX + hubRadius,
        centerY,
      );
      photonRing.addColorStop(0, 'rgba(255, 244, 220, 0.94)');
      photonRing.addColorStop(0.42, 'rgba(230, 180, 95, 0.72)');
      photonRing.addColorStop(0.75, 'rgba(120, 215, 194, 0.36)');
      photonRing.addColorStop(1, 'rgba(120, 215, 194, 0.12)');
      context.save();
      context.globalAlpha = reduced ? 1 : 0.86 + Math.sin(time * 0.9) * 0.12;
      context.shadowColor = 'rgba(255, 225, 170, 0.42)';
      context.shadowBlur = (10 + hubPulse) * unit;
      context.strokeStyle = photonRing;
      context.lineWidth = (compact ? 1.4 : 1.8) * unit;
      context.beginPath();
      context.arc(centerX, centerY, hubRadius + 0.8, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      context.save();
      context.translate(centerX, centerY);
      context.shadowColor = 'rgba(255, 242, 214, 0.62)';
      context.shadowBlur = 8 * unit;
      context.strokeStyle = 'rgba(255, 242, 214, 0.58)';
      context.lineWidth = (compact ? 1.1 : 1.3) * unit;
      context.lineCap = 'round';
      context.beginPath();
      context.arc(0, 0, hubRadius + 1.4, spin * 1.65, spin * 1.65 + 0.9);
      context.stroke();
      context.restore();

      // Near side of the disk crosses in front of the shadow.
      context.save();
      context.translate(centerX, centerY);
      context.rotate(tilt);
      context.lineCap = 'round';
      context.save();
      context.shadowColor = rgba(COLORS.domestic, 0.58);
      context.shadowBlur = (18 + hubPulse) * unit;
      context.strokeStyle = rgba(COLORS.warm, 0.34);
      context.lineWidth = (compact ? 6.5 : 8.5) * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, 0.04, Math.PI - 0.04);
      context.stroke();
      context.restore();

      context.save();
      context.shadowColor = rgba(COLORS.domestic, 0.36);
      context.shadowBlur = 10 * unit;
      context.strokeStyle = diskGradient;
      context.lineWidth = (compact ? 3 : 3.8) * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, 0.04, Math.PI - 0.04);
      context.stroke();
      context.restore();

      const streakStart = 0.06 + ((time * 0.22 + (reduced ? 0.4 : 0)) % (Math.PI - 0.62));
      context.save();
      context.shadowColor = 'rgba(255, 238, 205, 0.6)';
      context.shadowBlur = (12 + hubPulse) * unit;
      context.strokeStyle = 'rgba(255, 240, 212, 0.74)';
      context.lineWidth = (compact ? 1.15 : 1.45) * unit;
      context.beginPath();
      context.ellipse(0, 0, diskX, diskY, 0, streakStart, streakStart + Math.PI * 0.42);
      context.stroke();
      context.restore();

      const shimmerStart = 0.1 + ((time * 0.13 + 1.3) % (Math.PI - 0.5));
      context.save();
      context.shadowColor = rgba(COLORS.global, 0.42);
      context.shadowBlur = 10 * unit;
      context.strokeStyle = rgba(COLORS.global, 0.4);
      context.lineWidth = (compact ? 0.9 : 1.1) * unit;
      context.beginPath();
      context.ellipse(
        0,
        0,
        diskX * 0.98,
        diskY * 0.96,
        0,
        shimmerStart,
        shimmerStart + Math.PI * 0.3,
      );
      context.stroke();
      context.restore();
      context.restore();

      // Spiraling sparks falling into the accretion disk.
      const sparkCount = compact ? 7 : 10;
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);
      context.save();
      for (let index = 0; index < sparkCount; index += 1) {
        const cycle = ((reduced ? 0.42 : time * 0.055) + index / sparkCount) % 1;
        const radial = 1.24 - cycle * 0.66;
        const angle =
          index * 2.399 +
          cycle * 2.6 +
          (reduced ? 0 : time * 0.32);
        const localX = Math.cos(angle) * diskX * radial;
        const localY = Math.sin(angle) * diskY * radial;
        const x = centerX + localX * cosTilt - localY * sinTilt;
        const y = centerY + localX * sinTilt + localY * cosTilt;
        const alpha = Math.sin(Math.PI * cycle) * 0.78;
        const isCyan = index % 3 === 0;
        context.fillStyle = isCyan
          ? rgba(COLORS.global, alpha)
          : rgba('255, 238, 205', alpha);
        context.shadowColor = isCyan
          ? rgba(COLORS.global, alpha * 0.8)
          : `rgba(255, 226, 170, ${alpha * 0.8})`;
        context.shadowBlur = 9 * unit;
        context.beginPath();
        context.arc(x, y, (isCyan ? 1.4 : 1.8) * unit, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();

      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = `rgb(${COLORS.text})`;
      context.font = `600 ${(compact ? 9.5 : 11) * unit}px "Noto Sans SC", "PingFang SC", sans-serif`;
      context.fillText('Personal Agent', centerX, centerY - (compact ? 6 : 9) * unit);
      context.fillStyle = rgba(COLORS.muted, 1);
      context.font = `500 ${(compact ? 9 : 10) * unit}px "Noto Sans SC", "PingFang SC", sans-serif`;
      context.fillText('2026', centerX, centerY + (compact ? 9 : 11) * unit);

      // Nodes, back to front.
      const order = points
        .map((point, index) => ({ point, index }))
        .sort((a, b) => {
          if (a.index === hoverRef.current) return 1;
          if (b.index === hoverRef.current) return -1;
          return a.point.y - b.point.y;
        });

      order.forEach(({ point, index }) => {
        const agent = AGENTS[index];
        const hovered = hoverRef.current === index;
        const dimmed = hoverRef.current >= 0 && !hovered;
        const scale = point.scale * (hovered ? 1.08 : 1);
        const iconSize = iconBase * scale;
        const half = iconSize / 2;
        const regionAlpha = hovered ? 0.9 : dimmed ? 0.22 : 0.46;

        context.save();
        if (dimmed) context.globalAlpha = 0.34;

        if (hovered) {
          context.strokeStyle = rgba(point.regionColor, 0.55);
          context.lineWidth = unit;
          context.beginPath();
          context.arc(point.x, point.y, half + 7 * unit, 0, Math.PI * 2);
          context.stroke();
        }

        context.save();
        context.shadowColor = 'rgba(0, 0, 0, 0.55)';
        context.shadowBlur = (hovered ? 24 : 14) * unit;
        context.shadowOffsetY = 7 * unit;
        context.fillStyle = rgba(COLORS.bg, 0.92);
        drawRoundRect(context, point.x - half, point.y - half, iconSize, iconSize, Math.max(8 * unit, 10 * scale * unit));
        context.fill();
        context.restore();

        context.save();
        drawRoundRect(context, point.x - half, point.y - half, iconSize, iconSize, Math.max(8 * unit, 10 * scale * unit));
        context.clip();
        context.drawImage(images[index], point.x - half, point.y - half, iconSize, iconSize);
        context.restore();

        context.strokeStyle = rgba(point.regionColor, hovered ? 0.75 : 0.25);
        context.lineWidth = (hovered ? 1.4 : 1) * unit;
        drawRoundRect(context, point.x - half, point.y - half, iconSize, iconSize, Math.max(8 * unit, 10 * scale * unit));
        context.stroke();

        context.font = `600 ${labelFont}px "Noto Sans SC", "PingFang SC", sans-serif`;
        const labelWidth = context.measureText(agent.name).width;
        const pillWidth = labelWidth + 16 * unit;
        const pillHeight = (compact ? 18 : 20) * unit;
        const pillX = point.x - pillWidth / 2;
        const pillY = point.y + half + (compact ? 5 : 7) * unit;

        context.fillStyle = rgba(COLORS.bg, 0.82);
        drawRoundRect(context, pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
        context.fill();
        context.strokeStyle = rgba(point.regionColor, regionAlpha * (hovered ? 1 : 0.55));
        context.lineWidth = unit;
        context.stroke();

        context.fillStyle = hovered ? `rgb(${COLORS.text})` : rgba(COLORS.soft, 1);
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(agent.name, point.x, pillY + pillHeight / 2 + 0.5 * unit);
        context.restore();
      });

    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const startLoop = () => {
      if (reduced || !visible || hoverRef.current >= 0) return;
      stop();
      last = performance.now();
      frame = requestAnimationFrame(animate);
    };

    const animate = (now: number) => {
      frame = 0;
      if (reduced || !visible) return;
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (hoverRef.current === -1) timeRef.current += delta;
      draw(timeRef.current);
      if (!reduced && visible && hoverRef.current === -1) {
        frame = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const unit = graphUnit(width);
      const stageScale = stage.clientWidth > 0 ? rect.width / stage.clientWidth : 1;
      let next = -1;
      let best = 36 * unit;
      points.forEach((point, index) => {
        const distance = Math.hypot(point.x - x, point.y - y);
        if (distance < best) {
          best = distance;
          next = index;
        }
      });
      if (next !== hoverRef.current) {
        hoverRef.current = next;
        if (next >= 0) {
          const point = points[next];
          setHovered({
            index: next,
            x: point.x,
            y: point.y,
            scale: point.scale,
            stageWidth: width,
            stageHeight: height,
            stageScale,
            stageLeft: rect.left,
            stageTop: rect.top,
          });
          stop();
        } else {
          setHovered(null);
        }
        draw(timeRef.current);
        if (next < 0) startLoop();
      }
    };

    const onPointerLeave = () => {
      if (hoverRef.current === -1) return;
      hoverRef.current = -1;
      setHovered(null);
      draw(timeRef.current);
      startLoop();
    };

    const onReducedChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      stop();
      if (reduced) {
        draw(timeRef.current);
      } else {
        startLoop();
      }
    };

    const gate = createVisibilityGate(stage, (active) => {
      visible = active;
      if (!visible) {
        stop();
        return;
      }
      if (reduced || hoverRef.current >= 0) {
        draw(timeRef.current);
      } else {
        startLoop();
      }
    });
    visible = gate.isActive();

    resize();
    images.forEach((image) => {
      image.addEventListener('load', () => {
        if (visible) draw(timeRef.current);
      });
    });
    const observer = new ResizeObserver(() => {
      resize();
      if (visible) draw(timeRef.current);
    });
    observer.observe(stage);

    const onFitResize = () => {
      resize();
      if (visible) draw(timeRef.current);
    };
    window.addEventListener(FIT_SCALE_EVENT, onFitResize);
    window.addEventListener('resize', onFitResize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    reducedQuery.addEventListener('change', onReducedChange);

    if (visible) {
      if (reduced) {
        draw(timeRef.current);
      } else {
        startLoop();
      }
    }

    return () => {
      gate.destroy();
      stop();
      observer.disconnect();
      window.removeEventListener(FIT_SCALE_EVENT, onFitResize);
      window.removeEventListener('resize', onFitResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      reducedQuery.removeEventListener('change', onReducedChange);
    };
  }, []);

  const shown = hovered ?? displayed;
  const cardVisible = hovered !== null;
  let card: { agent: Agent; style: CSSProperties; side: string } | null = null;
  if (shown) {
    const agent = AGENTS[shown.index];
    const compact = shown.stageWidth < 480;
    const unit = graphUnit(shown.stageWidth);
    const k = shown.stageScale || 1;
    const iconHalf = ((compact ? 36 : 44) * shown.scale * unit) / 2;
    const dx = shown.x - shown.stageWidth / 2;
    const dy = shown.y - shown.stageHeight / 2;
    let side: 'left' | 'right' | 'top' | 'bottom';
    if (Math.abs(dx) >= Math.abs(dy)) side = dx >= 0 ? 'right' : 'left';
    else side = dy >= 0 ? 'bottom' : 'top';

    const cardWidth = Math.min(Math.max(204, window.innerWidth * 0.15), 340);
    const cardHeight = 120 * unit;
    const visualCardWidth = cardWidth * k;
    const visualCardHeight = cardHeight * k;
    const margin = 12;
    const pageX = shown.stageLeft + shown.x;
    const pageY = shown.stageTop + shown.y;
    const fitsRight = pageX + iconHalf + 18 * unit + visualCardWidth <= window.innerWidth - margin;
    const fitsLeft = pageX - iconHalf - 18 * unit - visualCardWidth >= margin;
    if (side === 'right' && !fitsRight && fitsLeft) side = 'left';
    else if (side === 'left' && !fitsLeft && fitsRight) side = 'right';

    const fitsTop = pageY - iconHalf - 18 * unit - visualCardHeight >= margin;
    const fitsBottom = pageY + iconHalf + 40 * unit + visualCardHeight <= window.innerHeight - margin;
    if (side === 'top' && !fitsTop && fitsBottom) side = 'bottom';
    else if (side === 'bottom' && !fitsBottom && fitsTop) side = 'top';

    let left = shown.x;
    let top = shown.y;
    let transform = 'translate(-50%, 0)';

    if (side === 'right') {
      left = shown.x + iconHalf + 18 * unit;
      top = shown.y;
      transform = 'translate(0, -50%)';
    } else if (side === 'left') {
      left = shown.x - iconHalf - 18 * unit;
      top = shown.y;
      transform = 'translate(-100%, -50%)';
    } else if (side === 'top') {
      left = shown.x;
      top = shown.y - iconHalf - 18 * unit;
      transform = 'translate(-50%, -100%)';
    } else {
      left = shown.x;
      top = shown.y + iconHalf + (compact ? 36 : 40) * unit;
      transform = 'translate(-50%, 0)';
    }

    let boxLeft: number;
    let boxTop: number;
    if (side === 'right') {
      boxLeft = shown.stageLeft + left;
      boxTop = shown.stageTop + top - visualCardHeight / 2;
    } else if (side === 'left') {
      boxLeft = shown.stageLeft + left - visualCardWidth;
      boxTop = shown.stageTop + top - visualCardHeight / 2;
    } else if (side === 'top') {
      boxLeft = shown.stageLeft + left - visualCardWidth / 2;
      boxTop = shown.stageTop + top - visualCardHeight;
    } else {
      boxLeft = shown.stageLeft + left - visualCardWidth / 2;
      boxTop = shown.stageTop + top;
    }

    const shiftX =
      Math.min(0, window.innerWidth - margin - (boxLeft + visualCardWidth)) +
      Math.max(0, margin - boxLeft);
    const shiftY =
      Math.min(0, window.innerHeight - margin - (boxTop + visualCardHeight)) +
      Math.max(0, margin - boxTop);
    left += shiftX;
    top += shiftY;

    card = {
      agent,
      side,
      style: { left: left / k, top: top / k, transform },
    };
  }

  return (
    <div className="agent-graph">
      <div className="agent-graph__meta" />

      <div className="agent-graph__stage" ref={stageRef}>
        <canvas ref={canvasRef} role="img"           aria-label="已经出现的 Personal Agent 产品图谱" />
        <div
          className={`agent-graph__card${cardVisible ? ' is-visible' : ''}`}
          style={
            card
              ? {
                  ...card.style,
                  borderColor:
                    card.agent.region === '国内'
                      ? `rgba(${COLORS.domestic}, 0.52)`
                      : `rgba(${COLORS.global}, 0.52)`,
                }
              : undefined
          }
          data-side={card?.side}
          role="tooltip"
          aria-hidden={!cardVisible}
        >
          {card ? (
            <div className="agent-graph__card-content" key={card.agent.name}>
              <div className="agent-graph__card-head">
                <img src={card.agent.src} alt="" width={26} height={26} />
                <strong>{card.agent.name}</strong>
                <span>
                  {card.agent.company} · {card.agent.region}
                </span>
              </div>
              <p>{card.agent.summary}</p>
            </div>
          ) : null}
        </div>
      </div>

      <ul className="sr-only">
        {AGENTS.map((agent) => (
          <li key={agent.name}>
            {agent.name}（{agent.company} · {agent.region}）：{agent.summary}
          </li>
        ))}
      </ul>
    </div>
  );
}
