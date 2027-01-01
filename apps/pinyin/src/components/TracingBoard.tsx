import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { TRACE_GLYPHS } from '../data/traceGlyphs';
import { sfx } from '../lib/sfx';
import { speak, unlockSpeech } from '../lib/speech';
import { Icon } from './Icon';

const W = 320;
const H = 300;
const LINES = [38, 86, 198, 264];
const BASELINE = LINES[2];
const FONT_SIZE = 220;
const PEN_WIDTH = 12;
const GUIDE_COLOR = 'rgba(129, 104, 232, 0.24)';
const PASS_COVERAGE = 0.6;
const REVIEW_DELAY_MS = 1200;

interface Point {
  x: number;
  y: number;
}

type Stroke = Point[];

function pinyinFont(): string {
  const family =
    getComputedStyle(document.documentElement).getPropertyValue('--font-trace').trim() || 'sans-serif';
  return `900 ${FONT_SIZE}px ${family}`;
}

function drawBase(ctx: CanvasRenderingContext2D, pinyin: string) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#a9c9f2';
  for (const y of LINES) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(W - 16, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(169, 201, 242, 0.55)';
  ctx.setLineDash([4, 6]);
  for (const x of [28, W - 28]) {
    ctx.beginPath();
    ctx.moveTo(x, LINES[0]);
    ctx.lineTo(x, LINES[3]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const glyph = TRACE_GLYPHS[pinyin];
  if (!glyph) {
    // Future characters without stroke data still get a light letter guide.
    ctx.font = pinyinFont();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(129, 104, 232, 0.12)';
    ctx.fillText(pinyin, W / 2, BASELINE);
    ctx.restore();
    return;
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = PEN_WIDTH;
  ctx.strokeStyle = GUIDE_COLOR;
  ctx.fillStyle = GUIDE_COLOR;
  ctx.beginPath();
  for (const path of glyph.paths) {
    ctx.moveTo(path[0][0], path[0][1]);
    for (let index = 1; index < path.length; index += 1) {
      ctx.lineTo(path[index][0], path[index][1]);
    }
  }
  ctx.stroke();
  ctx.beginPath();
  for (const dot of glyph.dots) {
    ctx.moveTo(dot[0] + PEN_WIDTH / 2, dot[1]);
    ctx.arc(dot[0], dot[1], PEN_WIDTH / 2, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[]) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#6b4ce6';
  ctx.fillStyle = '#6b4ce6';
  ctx.lineWidth = PEN_WIDTH;
  for (const stroke of strokes) {
    if (stroke.length === 1) {
      ctx.beginPath();
      ctx.arc(stroke[0].x, stroke[0].y, PEN_WIDTH / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    for (let index = 1; index < stroke.length; index += 1) {
      ctx.lineTo(stroke[index].x, stroke[index].y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function traceCoverage(pinyin: string, strokes: Stroke[]): number {
  const target = document.createElement('canvas');
  target.width = W;
  target.height = H;
  const targetCtx = target.getContext('2d');
  const inked = document.createElement('canvas');
  inked.width = W;
  inked.height = H;
  const inkedCtx = inked.getContext('2d');
  if (!targetCtx || !inkedCtx) return 0;

  const glyph = TRACE_GLYPHS[pinyin];
  targetCtx.strokeStyle = '#000';
  targetCtx.fillStyle = '#000';
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';
  targetCtx.lineWidth = 40;
  if (glyph) {
    for (const path of glyph.paths) {
      targetCtx.beginPath();
      targetCtx.moveTo(path[0][0], path[0][1]);
      for (let index = 1; index < path.length; index += 1) {
        targetCtx.lineTo(path[index][0], path[index][1]);
      }
      targetCtx.stroke();
    }
    for (const dot of glyph.dots) {
      targetCtx.beginPath();
      targetCtx.arc(dot[0], dot[1], 20, 0, Math.PI * 2);
      targetCtx.fill();
    }
  } else {
    targetCtx.font = pinyinFont();
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'alphabetic';
    targetCtx.fillText(pinyin, W / 2, BASELINE);
  }
  const targetData = targetCtx.getImageData(0, 0, W, H).data;

  inkedCtx.lineCap = 'round';
  inkedCtx.lineJoin = 'round';
  inkedCtx.strokeStyle = '#000';
  inkedCtx.fillStyle = '#000';
  inkedCtx.lineWidth = 36;
  for (const stroke of strokes) {
    if (stroke.length === 1) {
      inkedCtx.beginPath();
      inkedCtx.arc(stroke[0].x, stroke[0].y, 18, 0, Math.PI * 2);
      inkedCtx.fill();
      continue;
    }
    inkedCtx.beginPath();
    inkedCtx.moveTo(stroke[0].x, stroke[0].y);
    for (let index = 1; index < stroke.length; index += 1) {
      inkedCtx.lineTo(stroke[index].x, stroke[index].y);
    }
    inkedCtx.stroke();
  }
  const inkedData = inkedCtx.getImageData(0, 0, W, H).data;

  let total = 0;
  let hit = 0;
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const offset = (y * W + x) * 4;
      if (targetData[offset + 3] > 100) {
        total += 1;
        if (inkedData[offset + 3] > 60) hit += 1;
      }
    }
  }
  return total > 0 ? hit / total : 0;
}

interface TracingBoardProps {
  pinyin: string;
  onBack: () => void;
}

export function TracingBoard({ pinyin, onBack }: TracingBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dprRef = useRef(1);
  const strokesRef = useRef<Stroke[]>([]);
  const drawingRef = useRef(false);
  const reviewTimerRef = useRef<number | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [passed, setPassed] = useState(false);

  function clearPendingReview() {
    if (reviewTimerRef.current === null) return;
    window.clearTimeout(reviewTimerRef.current);
    reviewTimerRef.current = null;
  }

  function redraw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
    drawBase(ctx, pinyin);
    drawStrokes(ctx, strokesRef.current);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    strokesRef.current = [];
    drawingRef.current = false;
    setHasInk(false);
    setPassed(false);
    let cancelled = false;
    const drawWhenReady = () => {
      if (!cancelled) redraw();
    };
    redraw();
    if (document.fonts) {
      document.fonts.load(pinyinFont()).then(drawWhenReady).catch(drawWhenReady);
    }
    return () => {
      cancelled = true;
      clearPendingReview();
    };
    // redraw depends only on pinyin and stable refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinyin]);

  function pointFrom(event: ReactPointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (passed) return;
    event.preventDefault();
    clearPendingReview();
    unlockSpeech();
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    strokesRef.current = [...strokesRef.current, [pointFrom(event)]];
    redraw();
  }

  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    event.preventDefault();
    const strokes = strokesRef.current;
    const stroke = strokes[strokes.length - 1];
    if (!stroke) return;
    const point = pointFrom(event);
    const last = stroke[stroke.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
    stroke.push(point);
    redraw();
  }

  function reviewStrokes() {
    reviewTimerRef.current = null;
    if (strokesRef.current.length === 0) return;
    const coverage = traceCoverage(pinyin, strokesRef.current);
    if (coverage >= PASS_COVERAGE) {
      setPassed(true);
      setHasInk(false);
      sfx.star();
      speak('真棒！写得真好！', 0.95);
    } else {
      setPassed(false);
      setHasInk(true);
      sfx.tap();
      speak('再描一描，沿着虚线写哦', 0.95);
    }
  }

  function finishStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    clearPendingReview();
    reviewTimerRef.current = window.setTimeout(reviewStrokes, REVIEW_DELAY_MS);
  }

  function clearBoard() {
    clearPendingReview();
    strokesRef.current = [];
    drawingRef.current = false;
    setHasInk(false);
    setPassed(false);
    sfx.pop();
    redraw();
  }

  const hint = passed
    ? '写得真棒！'
    : hasInk
      ? '再描一描，沿着虚线写哦'
      : '用手指沿着虚线描一描';

  return (
    <div className="tracing-board">
      <p className="trace-hint" role="status" aria-live="polite">
        {passed && (
          <span className="trace-hint-star" aria-hidden="true">
            <Icon name="star" />
          </span>
        )}
        {hint}
      </p>
      <div className={`trace-paper${passed ? ' is-passed' : ''}`}>
        <canvas
          ref={canvasRef}
          className="trace-canvas"
          aria-label={`四线三格描红：用手指写 ${pinyin}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
        {passed && (
          <span className="trace-reward" aria-hidden="true">
            <Icon name="star" />
          </span>
        )}
      </div>
      <p className="trace-caption">
        四线三格 · 沿着虚线写 <strong>{pinyin}</strong>
      </p>
      <div className="trace-actions">
        <button
          type="button"
          className="icon-action icon-action-collect"
          aria-label="重新写"
          onClick={clearBoard}
        >
          <Icon name="refresh" className="icon-glyph" />
          <span className="icon-caption" aria-hidden="true">
            再写一次
          </span>
        </button>
        <button
          type="button"
          className="icon-action icon-action-collect"
          aria-label="返回"
          onClick={onBack}
        >
          <Icon name="arrowLeft" className="icon-glyph" />
          <span className="icon-caption" aria-hidden="true">
            返回
          </span>
        </button>
      </div>
    </div>
  );
}
