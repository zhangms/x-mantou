import { rgba, roundedRect } from '@/lib/canvas';
import { drawArrowHead, drawPacket, drawPathPacket, type DiagramPoint } from '@/lib/diagram';
import { DIAGRAM_THEME } from '@/lib/diagramTheme';
import { useAnimatedCanvas } from '@/lib/useAnimatedCanvas';

const BASE_W = 1200;
const BASE_H = 730;

const SANS =
  '"Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const MONO = '"SF Mono", "JetBrains Mono", Menlo, monospace';

const FONT = {
  groupTitle: `600 15px ${SANS}`,
  groupEn: `600 9.5px ${MONO}`,
  role: `500 10px ${SANS}`,
  panelTitle: `600 13px ${SANS}`,
  nodeTitle: `600 13.5px ${SANS}`,
  nodeTitleLg: `600 15px ${SANS}`,
  nodeLine: `500 10.5px ${SANS}`,
  nodeLineStrong: `600 10.5px ${SANS}`,
  innerTitle: `600 12px ${SANS}`,
  innerLine: `500 10px ${SANS}`,
  mono: `600 9.5px ${MONO}`,
  link: `500 9.5px ${SANS}`,
  legend: `500 10px ${SANS}`,
} as const;

const RGB = {
  // 语义色板：颜色只表示所属域，线型表示关系类型
  focus: DIAGRAM_THEME.tones.focus, // 感知层 / 接入域（金）
  flow: DIAGRAM_THEME.tones.flow, // 决策 + 执行层（青）
  insight: DIAGRAM_THEME.tones.insight, // 系统基座 · 调度 / 集群（紫）
  data: '216, 154, 107', // 数据层（暖橙）
  arrow: DIAGRAM_THEME.colors.line, // 关系统一中性色（灰蓝）
  text: DIAGRAM_THEME.colors.text,
  soft: DIAGRAM_THEME.colors.textSoft,
  muted: DIAGRAM_THEME.colors.textMuted,
  panel: DIAGRAM_THEME.colors.panel,
} as const;

type Rect = { x: number; y: number; w: number; h: number };

type NodeSpec = {
  title: string;
  lines: string[];
  rect: Rect;
  rgb: string;
};

const GROUPS: Array<{
  index: string;
  en: string;
  name: string;
  role: string;
  rect: Rect;
  rgb: string;
}> = [
  {
    index: '01',
    en: 'PERCEPTION',
    name: '感知层',
    role: '连接器拉取 / 接收消息，网关向用户推送事件',
    rect: { x: 150, y: 20, w: 290, h: 440 },
    rgb: RGB.focus,
  },
];

const FOUNDATION: Rect = { x: 150, y: 516, w: 1030, h: 194 };
const DATA_PANEL: Rect = { x: 168, y: 556, w: 240, h: 138 };
const CLUSTER_PANEL: Rect = { x: 426, y: 556, w: 240, h: 138 };
const SCHED_PANEL: Rect = { x: 684, y: 556, w: 478, h: 138 };
const RUNTIME: Rect = { x: 810, y: 20, w: 370, h: 440 };

const NODES = {
  app: {
    title: '外部应用',
    lines: ['邮件 · 日历', '工作群等应用'],
    rect: { x: 8, y: 104, w: 104, h: 90 },
    rgb: RGB.focus,
  },
  connector: {
    title: '连接器服务',
    lines: [
      '统一管理各种连接器',
      '主动拉取 / 被动接收消息',
      '凭证管理：OAuth 授权 / Token 刷新',
    ],
    rect: { x: 168, y: 104, w: 254, h: 90 },
    rgb: RGB.focus,
  },
  bus: {
    title: '事件总线',
    lines: ['汇总所有连接器消息', '整合后推送到用户 Runtime'],
    rect: { x: 168, y: 237, w: 254, h: 86 },
    rgb: RGB.focus,
  },
  gateway: {
    title: '网关',
    lines: ['推送 Runtime 事件'],
    rect: { x: 168, y: 350, w: 254, h: 72 },
    rgb: RGB.focus,
  },
  user: {
    title: '用户',
    lines: ['接收推送消息'],
    rect: { x: 8, y: 350, w: 104, h: 72 },
    rgb: RGB.focus,
  },
  snapshotStore: {
    title: '快照存储',
    lines: ['Runtime 内存 / 文件 / 进程', '对象存储 · 快照恢复 / 唤醒'],
    rect: { x: 184, y: 594, w: 208, h: 72 },
    rgb: RGB.data,
  },
  clusterManager: {
    title: 'K8s 集群',
    lines: ['节点编排 · 预热池', '弹性伸缩 · 故障迁移'],
    rect: { x: 442, y: 594, w: 208, h: 72 },
    rgb: RGB.insight,
  },
  runtimeScheduler: {
    title: 'Runtime 调度器',
    lines: ['Runtime 不存在则创建', '快照恢复 · 休眠唤醒'],
    rect: { x: 700, y: 594, w: 200, h: 72 },
    rgb: RGB.insight,
  },
  cron: {
    title: '定时任务调度器',
    lines: ['Cron · 延迟队列 · 时间轮', '任务唤醒后交由 Runtime 调度器'],
    rect: { x: 946, y: 594, w: 200, h: 72 },
    rgb: RGB.insight,
  },
} satisfies Record<string, NodeSpec>;

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = 'left',
) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawGroupBox(
  ctx: CanvasRenderingContext2D,
  group: (typeof GROUPS)[number],
) {
  const { rect, rgb } = group;
  ctx.save();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = rgba(RGB.panel, 0.92);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = rgba(rgb, 0.035);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.strokeStyle = rgba(rgb, 0.32);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  const x = rect.x + 18;
  const y = rect.y + 23;
  drawText(ctx, group.index, x, y, FONT.mono, rgba(rgb, 1));
  ctx.save();
  ctx.font = FONT.mono;
  const indexWidth = ctx.measureText(group.index).width;
  ctx.restore();
  drawText(ctx, group.name, x + indexWidth + 8, y, FONT.groupTitle, rgba(RGB.text, 1));
  ctx.save();
  ctx.font = FONT.groupTitle;
  const nameWidth = ctx.measureText(group.name).width;
  ctx.restore();
  drawText(
    ctx,
    group.en,
    x + indexWidth + 8 + nameWidth + 9,
    y + 1,
    FONT.groupEn,
    rgba(RGB.muted, 0.9),
  );
  drawText(ctx, group.role, x, rect.y + 42, FONT.role, rgba(RGB.muted, 0.95));
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  rgb: string,
  name: string,
  en: string,
) {
  ctx.save();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = rgba(RGB.panel, 0.9);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = rgba(rgb, 0.04);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.strokeStyle = rgba(rgb, 0.32);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();

  const x = rect.x + 16;
  const y = rect.y + 20;
  drawText(ctx, name, x, y, FONT.panelTitle, rgba(RGB.text, 1));
  ctx.save();
  ctx.font = FONT.panelTitle;
  const nameWidth = ctx.measureText(name).width;
  ctx.restore();
  drawText(ctx, en, x + nameWidth + 8, y + 1, FONT.groupEn, rgba(RGB.muted, 0.9));
}

function drawFoundation(ctx: CanvasRenderingContext2D) {
  const { x, y, w, h } = FOUNDATION;
  ctx.save();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = rgba(RGB.panel, 0.94);
  ctx.fill();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = rgba(RGB.soft, 0.025);
  ctx.fill();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = rgba(RGB.soft, 0.22);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  drawText(ctx, '系统基座', x + 18, y + 22, FONT.groupTitle, rgba(RGB.text, 0.95));
  ctx.save();
  ctx.font = FONT.groupTitle;
  const nameWidth = ctx.measureText('系统基座').width;
  ctx.restore();
  drawText(ctx, 'FOUNDATION', x + 18 + nameWidth + 9, y + 23, FONT.groupEn, rgba(RGB.muted, 0.9));

  drawPanel(ctx, DATA_PANEL, RGB.data, '数据层', 'DATA');
  drawPanel(ctx, CLUSTER_PANEL, RGB.insight, '集群管理层', 'CLUSTER');
  drawPanel(ctx, SCHED_PANEL, RGB.insight, '调度层', 'SCHEDULING');
}

function drawNode(ctx: CanvasRenderingContext2D, node: NodeSpec) {
  const { rect, rgb } = node;
  ctx.save();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = rgba(RGB.panel, 0.95);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = rgba(rgb, 0.07);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.strokeStyle = rgba(rgb, 0.42);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = rgba(rgb, 0.78);
  roundedRect(ctx, rect.x + 1, rect.y + 12, 2.5, rect.h - 24, 1.25);
  ctx.fill();
  ctx.restore();

  drawText(ctx, node.title, rect.x + 14, rect.y + 22, FONT.nodeTitle, rgba(RGB.text, 1));
  const startY = node.lines.length > 2 ? 43 : 46;
  node.lines.forEach((line, index) => {
    drawText(
      ctx,
      line,
      rect.x + 14,
      rect.y + startY + index * 15,
      FONT.nodeLine,
      rgba(RGB.soft, 0.92),
    );
  });
}

function drawInnerBox(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  rgb: string,
  title: string,
  lines: string[],
  emphasize = false,
  tag?: string,
) {
  ctx.save();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fillStyle = rgba(rgb, emphasize ? 0.11 : 0.05);
  ctx.fill();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.strokeStyle = rgba(rgb, emphasize ? 0.62 : 0.26);
  ctx.lineWidth = emphasize ? 1.3 : 1;
  ctx.stroke();
  ctx.restore();

  const startY = lines.length > 1 ? rect.y + 44 : rect.y + 41;
  drawText(
    ctx,
    title,
    rect.x + 16,
    rect.y + 22,
    FONT.innerTitle,
    rgba(emphasize ? RGB.text : RGB.soft, emphasize ? 1 : 0.95),
  );
  lines.forEach((line, index) => {
    drawText(
      ctx,
      line,
      rect.x + 16,
      startY + index * 16,
      emphasize && index === lines.length - 1 ? FONT.nodeLineStrong : FONT.innerLine,
      rgba(emphasize ? RGB.text : RGB.soft, emphasize ? 0.95 : 0.86),
    );
  });
  if (tag) {
    drawText(ctx, tag, rect.x + rect.w - 16, rect.y + 22, FONT.mono, rgba(rgb, 0.9), 'right');
  }
}

function drawRuntimeBox(ctx: CanvasRenderingContext2D) {
  const { x, y, w, h } = RUNTIME;
  ctx.save();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = rgba(RGB.panel, 0.94);
  ctx.fill();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = rgba(RGB.flow, 0.06);
  ctx.fill();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = rgba(RGB.flow, 0.55);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  const headerX = x + 18;
  const headerY = y + 23;
  drawText(ctx, '02', headerX, headerY, FONT.mono, rgba(RGB.flow, 1));
  ctx.save();
  ctx.font = FONT.mono;
  const indexWidth = ctx.measureText('02').width;
  ctx.restore();
  const title = '决策 + 执行层';
  drawText(ctx, title, headerX + indexWidth + 8, headerY, FONT.groupTitle, rgba(RGB.text, 1));
  ctx.save();
  ctx.font = FONT.groupTitle;
  const titleWidth = ctx.measureText(title).width;
  ctx.restore();
  drawText(
    ctx,
    'DECISION + EXECUTION',
    headerX + indexWidth + 8 + titleWidth + 9,
    headerY + 1,
    FONT.groupEn,
    rgba(RGB.muted, 0.9),
  );
  drawText(
    ctx,
    '用户 Runtime · 每用户隔离 · Agent Loop 决策，工具执行',
    headerX,
    y + 42,
    FONT.role,
    rgba(RGB.muted, 0.95),
  );

  const innerX = x + 16;
  const innerW = w - 32;
  drawInnerBox(
    ctx,
    { x: innerX, y: y + 74, w: innerW, h: 108 },
    RGB.flow,
    'Agent Loop harness',
    [
      '接收消息 → 推理规划 → 调用工具 → 观察',
      '用户所有推理任务都在 Runtime 内执行',
    ],
    true,
    '决策',
  );
  drawInnerBox(
    ctx,
    { x: innerX, y: y + 194, w: innerW, h: 100 },
    RGB.flow,
    '内置工具',
    ['Shell · 文件 · 浏览器 · 后台任务'],
    false,
    '执行',
  );
  drawInnerBox(
    ctx,
    { x: innerX, y: y + 306, w: innerW, h: 100 },
    RGB.flow,
    '连接器工具',
    ['通过连接器服务获取 · 如查询机票'],
    false,
    '执行',
  );
}

type LinkSpec = {
  points: DiagramPoint[];
  label: string;
  labelPos: DiagramPoint;
  align?: CanvasTextAlign;
  rgb: string;
  bi?: boolean;
  pulse?: boolean;
  kind?: 'data' | 'call';
  biLabels?: {
    forward: string;
    backward: string;
  };
  biLabelPos?: {
    forward: DiagramPoint;
    backward: DiagramPoint;
  };
};

function drawLink(ctx: CanvasRenderingContext2D, link: LinkSpec, time: number, reduced: boolean) {
  const { points, rgb } = link;
  const start = points[0];
  const end = points[points.length - 1];

  ctx.save();
  ctx.strokeStyle = rgba(rgb, 0.82);
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (link.kind === 'call') ctx.setLineDash([5, 4]);
  ctx.beginPath();
  points.forEach(([px, py], index) => {
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.restore();

  const endAngle = Math.atan2(
    end[1] - points[points.length - 2][1],
    end[0] - points[points.length - 2][0],
  );
  drawArrowHead(ctx, end[0], end[1], endAngle, rgb, 1, 7);
  if (link.bi) {
    const startAngle = Math.atan2(start[1] - points[1][1], start[0] - points[1][0]);
    drawArrowHead(ctx, start[0], start[1], startAngle, rgb, 1, 7);
  }

  if (link.pulse !== false && !reduced) {
    if (points.length > 2) {
      drawPathPacket(ctx, points, time, 0.18, 0.15, rgb, 2.4);
      if (link.bi) {
        drawPathPacket(ctx, [...points].reverse(), time, 0.18, 0.65, rgb, 2.4);
      }
    } else {
      drawPacket(ctx, start[0], start[1], end[0], end[1], time, 0.18, 0.15, rgb, 2.4);
      if (link.bi) {
        drawPacket(ctx, end[0], end[1], start[0], start[1], time, 0.18, 0.65, rgb, 2.4);
      }
    }
  }

  if (link.bi && link.biLabels) {
    if (link.biLabelPos) {
      drawText(
        ctx,
        link.biLabels.forward,
        link.biLabelPos.forward[0],
        link.biLabelPos.forward[1],
        FONT.link,
        rgba(RGB.soft, 0.88),
        'center',
      );
      drawText(
        ctx,
        link.biLabels.backward,
        link.biLabelPos.backward[0],
        link.biLabelPos.backward[1],
        FONT.link,
        rgba(RGB.soft, 0.88),
        'center',
      );
    } else {
      const dx = end[0] - start[0];
      const dy = end[1] - start[1];
      const midX = (start[0] + end[0]) / 2;
      const midY = (start[1] + end[1]) / 2;
      if (Math.abs(dx) >= Math.abs(dy)) {
        drawText(
          ctx,
          link.biLabels.forward,
          midX,
          midY - 11,
          FONT.link,
          rgba(RGB.soft, 0.88),
          'center',
        );
        drawText(
          ctx,
          link.biLabels.backward,
          midX,
          midY + 12,
          FONT.link,
          rgba(RGB.soft, 0.88),
          'center',
        );
      } else {
        drawText(
          ctx,
          link.biLabels.forward,
          midX - 8,
          midY,
          FONT.link,
          rgba(RGB.soft, 0.88),
          'right',
        );
        drawText(
          ctx,
          link.biLabels.backward,
          midX + 8,
          midY,
          FONT.link,
          rgba(RGB.soft, 0.88),
          'left',
        );
      }
    }
  }

  if (link.label) {
    drawText(
      ctx,
      link.label,
      link.labelPos[0],
      link.labelPos[1],
      FONT.link,
      rgba(RGB.soft, 0.88),
      link.align ?? 'center',
    );
  }
}

const LINKS: LinkSpec[] = [
  // 1. 外部应用 ⇄ 连接器服务：推送 / 拉取
  {
    points: [
      [112, 149],
      [168, 149],
    ],
    label: '',
    labelPos: [140, 137],
    align: 'center',
    rgb: RGB.arrow,
    bi: true,
    biLabels: { forward: '推送', backward: '拉取' },
  },
  // 2. 连接器服务 → 事件总线：汇总消息
  {
    points: [
      [295, 194],
      [295, 237],
    ],
    label: '汇总消息',
    labelPos: [309, 215],
    align: 'left',
    rgb: RGB.arrow,
  },
  // 3. 事件总线 → 用户 Runtime：整合消息直接投递
  {
    points: [
      [422, 280],
      [810, 280],
    ],
    label: '整合消息 → 直接投递到用户 Runtime',
    labelPos: [616, 292],
    rgb: RGB.arrow,
  },
  // 4. 定时任务调度器 → Runtime 调度器：任务唤醒（调用）
  {
    points: [
      [946, 630],
      [900, 630],
    ],
    label: '任务唤醒',
    labelPos: [923, 618],
    rgb: RGB.arrow,
    kind: 'call',
  },
  // 6. 用户 Runtime → 定时任务调度器：定时任务工具（调用）
  {
    points: [
      [1080, 460],
      [1080, 594],
    ],
    label: '定时任务工具',
    labelPos: [1092, 490],
    align: 'left',
    rgb: RGB.arrow,
    kind: 'call',
  },
  // 7. 用户 Runtime → 连接器服务：获取连接器工具（调用）
  {
    points: [
      [810, 149],
      [422, 149],
    ],
    label: '获取连接器工具（如查询机票）',
    labelPos: [616, 137],
    rgb: RGB.arrow,
    kind: 'call',
  },
  // 8. 用户 Runtime ⇄ 网关：出站事件 / 入站消息
  {
    points: [
      [810, 386],
      [422, 386],
    ],
    label: '',
    labelPos: [616, 390],
    rgb: RGB.arrow,
    bi: true,
    biLabels: { forward: '出站事件', backward: '入站消息' },
  },
  // 9. 用户 ⇄ 网关：出站消息 / 入站指令
  {
    points: [
      [168, 386],
      [112, 386],
    ],
    label: '',
    labelPos: [140, 390],
    rgb: RGB.arrow,
    bi: true,
    biLabels: { forward: '出站消息', backward: '入站指令' },
  },
  // 10. 用户 Runtime ⇄ 数据层：保存快照 / 快照恢复
  {
    points: [
      [810, 432],
      [350, 432],
      [350, 594],
    ],
    label: '',
    labelPos: [700, 420],
    rgb: RGB.arrow,
    bi: true,
    biLabels: { forward: '保存快照', backward: '快照恢复' },
    biLabelPos: { forward: [700, 420], backward: [700, 444] },
  },
  // 12. Runtime 调度器 → 集群管理层：容器编排 / 资源调度（调用）
  {
    points: [
      [700, 630],
      [650, 630],
    ],
    label: '容器编排',
    labelPos: [675, 618],
    rgb: RGB.arrow,
    kind: 'call',
  },
  // 13. 集群管理层 → 用户 Runtime：创建 / 快照恢复（调用）
  {
    points: [
      [600, 594],
      [600, 490],
      [900, 490],
      [900, 460],
    ],
    label: '创建 / 快照恢复',
    labelPos: [912, 475],
    align: 'left',
    rgb: RGB.arrow,
    kind: 'call',
  },
];

function drawLegendSample(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dashed: boolean,
  label: string,
) {
  ctx.save();
  ctx.strokeStyle = rgba(RGB.arrow, 0.9);
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 28, y);
  ctx.stroke();
  ctx.restore();
  drawArrowHead(ctx, x + 30, y, 0, RGB.arrow, 0.95, 6);
  drawText(ctx, label, x + 38, y + 0.5, FONT.legend, rgba(RGB.muted, 0.95));
}

function drawLegendSwatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rgb: string,
  label: string,
) {
  ctx.save();
  roundedRect(ctx, x, y - 4, 8, 8, 2);
  ctx.fillStyle = rgba(rgb, 1);
  ctx.fill();
  ctx.restore();
  drawText(ctx, label, x + 13, y + 0.5, FONT.legend, rgba(RGB.soft, 0.9));
  ctx.save();
  ctx.font = FONT.legend;
  const width = ctx.measureText(label).width;
  ctx.restore();
  return x + 13 + width + 16;
}

function drawLegend(ctx: CanvasRenderingContext2D) {
  let x = GROUPS[0].rect.x + 4;
  x = drawLegendSwatch(ctx, x, 11, RGB.focus, '感知层');
  x = drawLegendSwatch(ctx, x, 11, RGB.flow, '决策 + 执行层');
  x = drawLegendSwatch(ctx, x, 11, RGB.insight, '系统基座 · 调度 / 集群');
  drawLegendSwatch(ctx, x, 11, RGB.data, '数据层');
  drawLegendSample(ctx, 930, 11, false, '数据流');
  drawLegendSample(ctx, 1040, 11, true, '调用方向');
}

function drawArchitecture(ctx: CanvasRenderingContext2D, time: number, reduced: boolean) {
  drawLegend(ctx);
  GROUPS.forEach((group) => drawGroupBox(ctx, group));
  drawFoundation(ctx);
  LINKS.forEach((link) => drawLink(ctx, link, time, reduced));
  drawRuntimeBox(ctx);
  Object.values(NODES).forEach((node) => drawNode(ctx, node));
}

export function OverallArchitecture() {
  const { stageRef, canvasRef } = useAnimatedCanvas(drawArchitecture, BASE_W, BASE_H, 1);

  return (
    <div className="svc-canvas-wrap">
      <div className="svc-canvas" ref={stageRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Personal Agent 简化服务架构图：最左侧与用户同一列为外部应用，二者都在感知层框外；感知层包含连接器服务、事件总线与网关，连接器服务统一管理各种连接器与凭证，主动拉取或被动接收外部应用消息并汇总到事件总线，网关与用户双向收发消息；右侧为用户 Runtime，其本身就是决策 + 执行层，不再有外层框：Agent Loop harness 负责决策与推理，内置工具与连接器工具负责执行，所有用户推理任务都在 Runtime 内完成，事件总线整合消息后直接投递到用户 Runtime；系统基座位于最下方，直接包含集群管理层，并包含调度层与数据层：集群管理层负责 K8s 集群节点编排、预热池、弹性伸缩与故障迁移，并直接创建或快照恢复用户 Runtime；调度层有定时任务调度器与 Runtime 调度器，Runtime 通过定时任务工具调用定时任务调度器，Runtime 调度器通过集群管理层做容器编排并管理 Runtime；数据层主要用于存储 Runtime 快照，用户 Runtime 将快照保存到数据层，并可从数据层恢复快照。"
        />
      </div>
    </div>
  );
}
