import { useEffect, useRef } from 'react';
import { FIT_SCALE_EVENT } from '@/lib/useFitScale';
import { createVisibilityGate } from '@/lib/visibilityGate';

export type AnimatedDraw = (
  ctx: CanvasRenderingContext2D,
  time: number,
  reduced: boolean,
) => void;

export function useAnimatedCanvas(
  draw: AnimatedDraw,
  baseWidth: number,
  baseHeight: number,
  overscan = 1,
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = 0;
    let time = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(rect.width, 1);
      const nextHeight = Math.max(rect.height, 1);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const render = (currentTime: number) => {
      if (!width || !height) return;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const containScale = Math.min(width / baseWidth, height / baseHeight);
      const scale = Math.min(width / baseWidth, containScale * overscan);
      const offsetX = (width - baseWidth * scale) / 2;
      const offsetY = (height - baseHeight * scale) / 2;
      context.save();
      context.translate(offsetX, offsetY);
      context.scale(scale, scale);
      drawRef.current(context, currentTime, reduced);
      context.restore();
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const animate = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += delta;
      render(time);
      frame = requestAnimationFrame(animate);
    };

    const start = () => {
      stop();
      if (reduced) {
        time = 0;
        if (visible) render(0);
        return;
      }
      if (!visible) return;
      last = performance.now();
      frame = requestAnimationFrame(animate);
    };

    const gate = createVisibilityGate(stage, (active) => {
      visible = active;
      if (visible) {
        start();
      } else {
        stop();
      }
    });
    visible = gate.isActive();

    const observer = new ResizeObserver(() => {
      resize();
      if (visible || reduced) render(time);
    });
    observer.observe(stage);

    const onFitResize = () => {
      resize();
      if (visible || reduced) render(time);
    };
    window.addEventListener(FIT_SCALE_EVENT, onFitResize);
    window.addEventListener('resize', onFitResize);

    const onReducedChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        stop();
        time = 0;
        if (visible) render(0);
      } else {
        start();
      }
    };
    reducedQuery.addEventListener('change', onReducedChange);

    resize();
    if (visible) {
      if (reduced) {
        render(0);
      } else {
        render(time);
        start();
      }
    }

    return () => {
      gate.destroy();
      stop();
      observer.disconnect();
      window.removeEventListener(FIT_SCALE_EVENT, onFitResize);
      window.removeEventListener('resize', onFitResize);
      reducedQuery.removeEventListener('change', onReducedChange);
    };
  }, [baseWidth, baseHeight, overscan]);

  return { stageRef, canvasRef };
}
