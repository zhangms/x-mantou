import { useEffect, useRef } from 'react';
import { rgba } from '@/lib/canvas';
import { drawArrowHead, drawCard, drawPulse } from '@/lib/diagram';
import { DIAGRAM_THEME } from '@/lib/diagramTheme';
import { FIT_SCALE_EVENT } from '@/lib/useFitScale';
import { createVisibilityGate } from '@/lib/visibilityGate';

const { tones, colors, parts } = DIAGRAM_THEME;
const LOOP = parts.agentLoop;

const WIDTH = 560;
const HEIGHT = 580;

type Point = [number, number];

type NodeBox = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  step: string;
  title: string;
  subtitle: string;
  color: string;
};

type Edge = {
  id: string;
  from: string;
  to: string;
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  points?: Point[];
  color: string;
  label?: string;
  labelX?: number;
  labelY?: number;
  labelRotate?: number;
};

const MAIN_X = 130;
const MAIN_W = 220;
const MAIN_CX = MAIN_X + MAIN_W / 2;

const NODES: NodeBox[] = [
  {
    id: 'goal',
    x: MAIN_X,
    y: 40,
    w: MAIN_W,
    h: 54,
    step: '01',
    title: '输入',
    subtitle: 'Perception / Prompt',
    color: tones.flow,
  },
  {
    id: 'context',
    x: MAIN_X,
    y: 116,
    w: MAIN_W,
    h: 58,
    step: '02',
    title: '上下文组装',
    subtitle: 'System · Memory · History',
    color: tones.flow,
  },
  {
    id: 'model',
    x: MAIN_X,
    y: 196,
    w: MAIN_W,
    h: 68,
    step: '03',
    title: '决策：LLM 推理',
    subtitle: 'Thought → Next Action',
    color: tones.focus,
  },
  {
    id: 'toolcall',
    x: MAIN_X,
    y: 332,
    w: MAIN_W,
    h: 58,
    step: '04',
    title: '执行：工具调用',
    subtitle: 'Browser · Bash · API · Search',
    color: tones.flow,
  },
  {
    id: 'observation',
    x: MAIN_X,
    y: 460,
    w: MAIN_W,
    h: 60,
    step: '05',
    title: '工具输出',
    subtitle: 'Observation',
    color: tones.insight,
  },
  {
    id: 'final',
    x: 400,
    y: 200,
    w: 136,
    h: 60,
    step: '06',
    title: '最终回答',
    subtitle: 'Final Answer',
    color: tones.focus,
  },
];

const EDGES: Edge[] = [
  {
    id: 'goal-context',
    from: 'goal',
    to: 'context',
    p0: [MAIN_CX, 94],
    p1: [MAIN_CX, 102],
    p2: [MAIN_CX, 108],
    p3: [MAIN_CX, 116],
    color: tones.flow,
  },
  {
    id: 'context-model',
    from: 'context',
    to: 'model',
    p0: [MAIN_CX, 174],
    p1: [MAIN_CX, 182],
    p2: [MAIN_CX, 188],
    p3: [MAIN_CX, 196],
    color: tones.flow,
  },
  {
    id: 'model-toolcall',
    from: 'model',
    to: 'toolcall',
    p0: [MAIN_CX, 264],
    p1: [MAIN_CX, 288],
    p2: [MAIN_CX, 312],
    p3: [MAIN_CX, 332],
    color: tones.focus,
  },
  {
    id: 'toolcall-observation',
    from: 'toolcall',
    to: 'observation',
    p0: [MAIN_CX, 390],
    p1: [MAIN_CX, 418],
    p2: [MAIN_CX, 438],
    p3: [MAIN_CX, 460],
    color: tones.flow,
  },
  {
    id: 'observation-context',
    from: 'observation',
    to: 'context',
    p0: [MAIN_X, 490],
    p1: [64, 490],
    p2: [64, 145],
    p3: [MAIN_X, 145],
    points: [
      [MAIN_X, 490],
      [64, 490],
      [64, 145],
      [MAIN_X, 145],
    ],
    color: tones.insight,
    label: 'Observation 回填上下文',
    labelX: 55,
    labelY: 318,
    labelRotate: -Math.PI / 2,
  },
  {
    id: 'model-final',
    from: 'model',
    to: 'final',
    p0: [MAIN_X + MAIN_W, 230],
    p1: [366, 230],
    p2: [382, 230],
    p3: [400, 230],
    color: tones.focus,
  },
];

const LOOP_EDGE_IDS = [
  'context-model',
  'model-toolcall',
  'toolcall-observation',
  'observation-context',
];

const STEP_LABELS = ['THINK', 'TOOL CALL / SANDBOX', 'OBSERVE', 'CONTEXT UPDATE'];

function edgePoint(edge: Edge, u: number): Point {
  if (edge.points && edge.points.length > 1) {
    const segments = edge.points.length - 1;
    const clamped = Math.min(0.999999, Math.max(0, u));
    const position = clamped * segments;
    const index = Math.min(segments - 1, Math.floor(position));
    const local = position - index;
    const start = edge.points[index];
    const end = edge.points[index + 1];
    return [start[0] + (end[0] - start[0]) * local, start[1] + (end[1] - start[1]) * local];
  }

  const inverse = 1 - u;
  const x =
    inverse * inverse * inverse * edge.p0[0] +
    3 * inverse * inverse * u * edge.p1[0] +
    3 * inverse * u * u * edge.p2[0] +
    u * u * u * edge.p3[0];
  const y =
    inverse * inverse * inverse * edge.p0[1] +
    3 * inverse * inverse * u * edge.p1[1] +
    3 * inverse * u * u * edge.p2[1] +
    u * u * u * edge.p3[1];
  return [x, y];
}

function traceEdge(context: CanvasRenderingContext2D, edge: Edge) {
  context.beginPath();
  context.moveTo(edge.p0[0], edge.p0[1]);
  if (edge.points && edge.points.length > 1) {
    edge.points.slice(1).forEach((point) => context.lineTo(point[0], point[1]));
  } else {
    context.bezierCurveTo(edge.p1[0], edge.p1[1], edge.p2[0], edge.p2[1], edge.p3[0], edge.p3[1]);
  }
}

function drawEdgeArrowHead(
  context: CanvasRenderingContext2D,
  edge: Edge,
  rgb: string,
  alpha: number,
) {
  const last = edge.points ? edge.points[edge.points.length - 1] : edge.p3;
  const previous = edge.points ? edge.points[edge.points.length - 2] : edge.p2;
  const angle = Math.atan2(last[1] - previous[1], last[0] - previous[0]);
  drawArrowHead(context, last[0], last[1], angle, rgb, alpha);
}

export function AgentLoop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let time = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (currentTime: number) => {
      if (width <= 0 || height <= 0) return;
      context.clearRect(0, 0, width, height);

      const scale = Math.min(width / WIDTH, height / HEIGHT);
      const offsetX = (width - WIDTH * scale) / 2;
      const offsetY = (height - HEIGHT * scale) / 2;

      context.save();
      context.translate(offsetX, offsetY);
      context.scale(scale, scale);

      const cycle = reduced ? 0.34 : (currentTime * 0.1) % 1;
      const loopEnd = 0.84;
      let activeEdgeId = '';
      let activeNodeId = '';
      let activeLabel = '';
      let pulseU = 0;

      if (cycle < loopEnd) {
        const loopPosition = (cycle / loopEnd) * LOOP_EDGE_IDS.length;
        const edgeIndex = Math.min(LOOP_EDGE_IDS.length - 1, Math.floor(loopPosition));
        pulseU = loopPosition - edgeIndex;
        activeEdgeId = LOOP_EDGE_IDS[edgeIndex];
        const edge = EDGES.find((item) => item.id === activeEdgeId);
        activeNodeId = edge?.to ?? '';
        activeLabel = STEP_LABELS[edgeIndex] ?? '';
      } else {
        pulseU = (cycle - loopEnd) / (1 - loopEnd);
        activeEdgeId = 'model-final';
        activeNodeId = 'final';
        activeLabel = 'FINAL ANSWER';
      }

      // Header annotations.
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillStyle = rgba(colors.textMuted, LOOP.headerOpacity);
      context.font = LOOP.headerFont;
      context.fillText('AGENT LOOP / REACT', 24, 18);

      context.textAlign = 'right';
      context.fillStyle = rgba(tones.focus, LOOP.statusOpacity);
      context.fillText(`STEP · ${activeLabel}`, WIDTH - 24, 18);

      // Sandbox container around the tool call.
      const sandbox = LOOP.sandbox;
      const sandboxActive = activeNodeId === 'toolcall';
      context.save();
      context.fillStyle = rgba(
        tones.flow,
        sandboxActive ? sandbox.fillOpacity.active : sandbox.fillOpacity.rest,
      );
      context.strokeStyle = rgba(
        tones.flow,
        sandboxActive ? sandbox.borderOpacity.active : sandbox.borderOpacity.rest,
      );
      context.lineWidth = sandboxActive ? sandbox.lineWidth.active : sandbox.lineWidth.rest;
      context.setLineDash(sandbox.dash);
      context.beginPath();
      context.roundRect(106, 306, 268, 100, sandbox.radius);
      context.fill();
      context.stroke();
      context.setLineDash([]);
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillStyle = rgba(
        tones.flow,
        sandboxActive ? sandbox.labelOpacity.active : sandbox.labelOpacity.rest,
      );
      context.font = sandbox.labelFont;
      context.fillText('SANDBOX', 120, 320);
      context.fillStyle = rgba(colors.textMuted, sandbox.noteOpacity);
      context.font = sandbox.noteFont;
      context.fillText('隔离执行环境', 174, 320);
      context.restore();

      // Edges.
      EDGES.forEach((edge) => {
        const active = edge.id === activeEdgeId;
        const lineColor = active ? edge.color : colors.line;
        context.save();
        context.strokeStyle = rgba(
          lineColor,
          active ? LOOP.edgeOpacity.active : LOOP.edgeOpacity.rest,
        );
        context.lineWidth = active ? LOOP.edgeWidth.active : LOOP.edgeWidth.rest;
        context.lineJoin = 'round';
        context.lineCap = 'round';
        traceEdge(context, edge);
        context.stroke();
        context.restore();
        drawEdgeArrowHead(
          context,
          edge,
          active ? edge.color : colors.line,
          active ? LOOP.edgeArrowAlpha.active : LOOP.edgeArrowAlpha.rest,
        );

        if (edge.label && edge.labelX !== undefined && edge.labelY !== undefined) {
          context.save();
          context.translate(edge.labelX, edge.labelY);
          context.rotate(edge.labelRotate ?? 0);
          context.textAlign = 'center';
          context.textBaseline = 'middle';
          context.font = LOOP.edgeLabelFont;
          context.fillStyle = active
            ? rgba(edge.color, LOOP.edgeLabelOpacity.active)
            : rgba(colors.textMuted, LOOP.edgeLabelOpacity.rest);
          context.fillText(edge.label, 0, 0);
          context.restore();
        }
      });

      // Active pulse.
      const activeEdge = EDGES.find((edge) => edge.id === activeEdgeId);
      if (activeEdge) {
        const [pulseX, pulseY] = edgePoint(activeEdge, pulseU);
        drawPulse(
          context,
          pulseX,
          pulseY,
          activeEdge.color,
          parts.pulse.activeRadius,
          Math.sin(Math.PI * pulseU),
        );
      }

      // Nodes.
      NODES.forEach((node) => {
        drawCard(context, {
          x: node.x,
          y: node.y,
          w: node.w,
          h: node.h,
          rgb: node.color,
          title: node.title,
          subtitle: node.subtitle,
          chipLabel: node.step,
          active: node.id === activeNodeId,
        });
      });

      context.restore();
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const animate = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) time += delta;
      draw(time);
      if (!reduced) frame = requestAnimationFrame(animate);
    };

    const start = () => {
      stop();
      if (reduced) {
        if (visible) draw(time);
        return;
      }
      if (!visible) return;
      last = performance.now();
      frame = requestAnimationFrame(animate);
    };

    const onReducedChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        stop();
        if (visible) draw(time);
      } else {
        start();
      }
    };

    const gate = createVisibilityGate(canvas, (active) => {
      visible = active;
      if (visible) {
        start();
      } else {
        stop();
      }
    });
    visible = gate.isActive();

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (visible || reduced) draw(time);
    });
    observer.observe(canvas);

    const onFitResize = () => {
      resize();
      if (visible || reduced) draw(time);
    };
    window.addEventListener(FIT_SCALE_EVENT, onFitResize);
    window.addEventListener('resize', onFitResize);
    reducedQuery.addEventListener('change', onReducedChange);

    if (reduced) {
      draw(time);
    } else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }

    return () => {
      gate.destroy();
      stop();
      observer.disconnect();
      window.removeEventListener(FIT_SCALE_EVENT, onFitResize);
      window.removeEventListener('resize', onFitResize);
      reducedQuery.removeEventListener('change', onReducedChange);
    };
  }, []);

  return (
    <div className="agent-loop">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Agent Loop ReAct 纵向时间轴流程：输入、上下文组装、决策：LLM 推理、执行：工具调用（Sandbox 内隔离执行，Browser、Bash、API、Search）、Observation 回填上下文，以及最终回答分支"
      />
      <span className="sr-only">
        Agent Loop ReAct 纵向流程：输入进入上下文组装，LLM 推理产生 Thought 和 Action；Action 在 Sandbox 中隔离执行
        Browser、Bash、API 等工具调用，Observation 回填上下文，循环执行直到输出 Final Answer。
      </span>
    </div>
  );
}
