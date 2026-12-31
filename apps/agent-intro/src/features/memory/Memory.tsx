import { rgba, roundedRect } from '@/lib/canvas';
import {
  drawArrow,
  drawCard,
  drawPacket,
  drawPulse,
  type DiagramIcon,
} from '@/lib/diagram';
import { DIAGRAM_THEME } from '@/lib/diagramTheme';
import { useAnimatedCanvas } from '@/lib/useAnimatedCanvas';

const { tones, colors, fills, parts, stroke } = DIAGRAM_THEME;
const { rail, snippet, panel, graph } = parts;

const BASE_W = 560;
const BASE_H = 340;

const RAG_RELEVANCE = [0.92, 0.74, 0.56];

function quadraticPoint(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  u: number,
) {
  return {
    x: (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1,
    y: (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1,
  };
}

function drawRag(ctx: CanvasRenderingContext2D, time: number) {
  const accent = tones.focus;
  const sourceX = 12;
  const sourceW = 100;
  const sourceH = 42;
  const sourceCenters = [112, 170, 228];
  const busX = 136;
  const indexX = 154;
  const indexY = 136;
  const indexW = 108;
  const indexH = 68;
  const snippetX = 288;
  const snippetW = 108;
  const snippetH = 38;
  const snippetY = [99, 151, 203];
  const snippetCenters = snippetY.map((y) => y + snippetH / 2);
  const outputRailX = 412;
  const rowY = 170;
  const cx = 434;
  const cy = 66;
  const cw = 112;
  const ch = 208;

  const sources: { title: string; icon: DiagramIcon }[] = [
    { title: '代码库', icon: 'code' },
    { title: '规范文档', icon: 'doc' },
    { title: 'Git 历史', icon: 'git' },
  ];

  // Source bus: all three sources converge into one vertical rail.
  ctx.save();
  ctx.strokeStyle = rgba(accent, rail.lineOpacity);
  ctx.lineWidth = rail.lineWidth;
  ctx.beginPath();
  ctx.moveTo(busX, sourceCenters[0]);
  ctx.lineTo(busX, sourceCenters[sourceCenters.length - 1]);
  ctx.stroke();
  ctx.restore();

  sources.forEach((source, index) => {
    const centerY = sourceCenters[index];
    drawArrow(ctx, sourceX + sourceW, centerY, busX, centerY, accent);
    ctx.fillStyle = rgba(accent, rail.dotOpacity);
    ctx.beginPath();
    ctx.arc(busX, centerY, rail.dotRadius, 0, Math.PI * 2);
    ctx.fill();
    drawCard(ctx, {
      x: sourceX,
      y: centerY - sourceH / 2,
      w: sourceW,
      h: sourceH,
      title: source.title,
      rgb: accent,
      icon: source.icon,
      compact: true,
    });
  });

  drawArrow(ctx, busX, rowY, indexX, rowY, accent);
  ctx.fillStyle = rgba(accent, rail.dotOpacity);
  ctx.beginPath();
  ctx.arc(busX, rowY, rail.dotRadius, 0, Math.PI * 2);
  ctx.fill();

  drawCard(ctx, {
    x: indexX,
    y: indexY,
    w: indexW,
    h: indexH,
    title: 'RAG 索引',
    subtitle: '相似度召回',
    rgb: accent,
    icon: 'database',
    compact: true,
  });

  // Index fans out to the recalled snippets.
  snippetCenters.forEach((centerY, index) => {
    drawArrow(ctx, indexX + indexW, rowY, snippetX, centerY, accent);

    const y = snippetY[index];
    roundedRect(ctx, snippetX, y, snippetW, snippetH, snippet.radius);
    ctx.fillStyle = fills.card;
    ctx.fill();
    ctx.fillStyle = rgba(accent, snippet.fillTint);
    ctx.fill();
    ctx.strokeStyle = rgba(accent, snippet.borderOpacity);
    ctx.lineWidth = snippet.borderWidth;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(colors.textSoft, snippet.titleOpacity);
    ctx.font = snippet.titleFont;
    ctx.fillText(`片段 ${index + 1}`, snippetX + snippet.titleInsetX, y + snippet.titleOffsetY);

    ctx.textAlign = 'right';
    ctx.fillStyle = rgba(accent, snippet.pctOpacity);
    ctx.font = snippet.pctFont;
    ctx.fillText(
      `相关度 ${Math.round(RAG_RELEVANCE[index] * 100)}%`,
      snippetX + snippetW - snippet.pctInsetX,
      y + snippet.titleOffsetY,
    );

    const barX = snippetX + snippet.barInsetX;
    const barW = snippetW - snippet.barInsetX * 2;
    roundedRect(ctx, barX, y + snippet.barOffsetY, barW, snippet.barHeight, snippet.barRadius);
    ctx.fillStyle = rgba(colors.line, snippet.barTrackOpacity);
    ctx.fill();
    roundedRect(
      ctx,
      barX,
      y + snippet.barOffsetY,
      barW * RAG_RELEVANCE[index],
      snippet.barHeight,
      snippet.barRadius,
    );
    ctx.fillStyle = rgba(accent, snippet.barFillOpacity);
    ctx.fill();
  });

  // Snippet outputs merge into the context assembly panel.
  ctx.save();
  ctx.strokeStyle = rgba(colors.line, rail.softLineOpacity);
  ctx.lineWidth = stroke.hairline;
  ctx.beginPath();
  ctx.moveTo(outputRailX, snippetCenters[0]);
  ctx.lineTo(outputRailX, snippetCenters[snippetCenters.length - 1]);
  ctx.stroke();
  ctx.restore();
  snippetCenters.forEach((centerY) => {
    drawArrow(ctx, snippetX + snippetW, centerY, outputRailX, centerY, accent);
    ctx.fillStyle = rgba(accent, rail.dotOpacity);
    ctx.beginPath();
    ctx.arc(outputRailX, centerY, rail.dotRadius, 0, Math.PI * 2);
    ctx.fill();
  });
  drawArrow(ctx, outputRailX, rowY, cx, rowY, accent);
  ctx.fillStyle = rgba(accent, rail.dotOpacity);
  ctx.beginPath();
  ctx.arc(outputRailX, rowY, rail.dotRadius, 0, Math.PI * 2);
  ctx.fill();

  // Context assembly panel.
  roundedRect(ctx, cx, cy, cw, ch, panel.radius);
  ctx.fillStyle = fills.panel;
  ctx.fill();
  ctx.fillStyle = rgba(accent, panel.fillTint);
  ctx.fill();
  ctx.strokeStyle = rgba(accent, panel.borderOpacity);
  ctx.lineWidth = panel.borderWidth;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fills.text;
  ctx.font = panel.titleFont;
  ctx.fillText('上下文拼接', cx + panel.titleInsetX, cy + panel.titleOffsetY);

  const innerX = cx + panel.innerInsetX;
  const innerW = cw - panel.innerInsetX * 2;

  const taskY = cy + 32;
  roundedRect(ctx, innerX, taskY, innerW, panel.taskHeight, panel.boxRadius);
  ctx.fillStyle = rgba(colors.line, panel.taskFillOpacity);
  ctx.fill();
  ctx.strokeStyle = rgba(colors.line, panel.taskBorderOpacity);
  ctx.lineWidth = panel.boxBorderWidth;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = rgba(colors.textMuted, panel.taskOpacity);
  ctx.font = panel.taskFont;
  ctx.fillText('任务', innerX + innerW / 2, taskY + panel.taskTextOffsetY);

  const recallY = taskY + panel.taskHeight + 8;
  const recallH = panel.recallHeight;
  roundedRect(ctx, innerX, recallY, innerW, recallH, panel.boxRadius);
  ctx.fillStyle = rgba(accent, panel.recallFillOpacity);
  ctx.fill();
  ctx.strokeStyle = rgba(accent, panel.recallBorderOpacity);
  ctx.lineWidth = panel.boxBorderWidth;
  ctx.stroke();
  ctx.fillStyle = rgba(colors.textSoft, panel.recallLabelOpacity);
  ctx.font = panel.recallFont;
  ctx.fillText('召回片段 ×3', innerX + innerW / 2, recallY + panel.recallLabelOffsetY);

  const snippetBarX = innerX + panel.recallBarInsetX;
  const snippetBarW = innerW - panel.recallBarInsetX * 2;
  RAG_RELEVANCE.forEach((ratio, index) => {
    const barY = recallY + panel.recallBarOffsetY + index * panel.recallBarStepY;
    roundedRect(
      ctx,
      snippetBarX,
      barY,
      snippetBarW,
      panel.recallBarHeight,
      panel.recallBarRadius,
    );
    ctx.fillStyle = rgba(colors.line, panel.recallBarTrackOpacity);
    ctx.fill();
    roundedRect(
      ctx,
      snippetBarX,
      barY,
      snippetBarW * ratio,
      panel.recallBarHeight,
      panel.recallBarRadius,
    );
    ctx.fillStyle = rgba(
      accent,
      panel.recallBarFillOpacity - index * panel.recallBarOpacityStep,
    );
    ctx.fill();
  });

  const spareY = recallY + recallH + panel.spareGapY;
  ctx.save();
  ctx.setLineDash(panel.spareDash);
  roundedRect(ctx, innerX, spareY, innerW, panel.spareHeight, panel.boxRadius);
  ctx.fillStyle = rgba(colors.line, panel.spareFillOpacity);
  ctx.fill();
  ctx.strokeStyle = rgba(colors.line, panel.spareBorderOpacity);
  ctx.lineWidth = panel.boxBorderWidth;
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = rgba(colors.textMuted, panel.spareOpacity);
  ctx.font = panel.spareFont;
  ctx.fillText('余量', innerX + innerW / 2, spareY + panel.spareTextOffsetY);

  sourceCenters.forEach((centerY, index) => {
    drawPacket(
      ctx,
      sourceX + sourceW,
      centerY,
      busX,
      centerY,
      time,
      0.36,
      index * 0.3 + 0.05,
      accent,
    );
  });
  drawPacket(ctx, busX, rowY, indexX, rowY, time, 0.65, 0.2, accent);
  snippetCenters.forEach((centerY, index) => {
    drawPacket(
      ctx,
      indexX + indexW,
      rowY,
      snippetX,
      centerY,
      time,
      0.45,
      index * 0.3 + 0.12,
      accent,
    );
    drawPacket(
      ctx,
      snippetX + snippetW,
      centerY,
      outputRailX,
      centerY,
      time,
      0.55,
      index * 0.28 + 0.08,
      accent,
    );
  });
  drawPacket(ctx, outputRailX, rowY, cx, rowY, time, 0.6, 0.3, accent);
}

type GraphNode = {
  name: string;
  x: number;
  y: number;
  labelPosition: 'above' | 'below';
};

function drawGraph(ctx: CanvasRenderingContext2D, time: number) {
  const hubTone = tones.focus;
  const nodeTone = tones.flow;
  const linkTone = tones.insight;
  const hub = graph.hub;
  const cx = 280;
  const cy = 170;

  const baseNodes: GraphNode[] = [
    { name: '偏好', x: 148, y: 104, labelPosition: 'below' },
    { name: '关系', x: 412, y: 104, labelPosition: 'below' },
    { name: '重要日期', x: 482, y: 170, labelPosition: 'below' },
    { name: '长期目标', x: 412, y: 246, labelPosition: 'above' },
    { name: '活动记录', x: 148, y: 246, labelPosition: 'above' },
    { name: '地点', x: 78, y: 170, labelPosition: 'below' },
    { name: '邮件 / 群', x: 280, y: 76, labelPosition: 'below' },
  ];
  const nodes = baseNodes.map((node, index) => ({
    ...node,
    x: node.x + Math.cos(time * 0.26 + index * 1.3) * 2.4,
    y: node.y + Math.sin(time * 0.24 + index * 1.7) * 2.4,
  }));

  // Hub-to-node spokes.
  nodes.forEach((node) => {
    ctx.strokeStyle = rgba(colors.line, graph.spokeOpacity);
    ctx.lineWidth = graph.spokeWidth;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(node.x, node.y);
    ctx.stroke();
  });

  // Associative edges between concepts.
  const associations: [number, number][] = [
    [0, 5],
    [0, 4],
    [5, 4],
    [1, 2],
    [1, 6],
    [1, 3],
    [3, 4],
  ];
  associations.forEach(([from, to], pairIndex) => {
    const a = nodes[from];
    const b = nodes[to];
    const midX = (a.x + b.x) / 2 + (b.y - a.y) * 0.14;
    const midY = (a.y + b.y) / 2 - (b.x - a.x) * 0.14;
    ctx.save();
    ctx.strokeStyle = rgba(linkTone, graph.edgeOpacity);
    ctx.lineWidth = graph.edgeWidth;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.stroke();

    const u = ((time * 0.12 + pairIndex * 0.17) % 1 + 1) % 1;
    const packet = quadraticPoint(a.x, a.y, midX, midY, b.x, b.y, u);
    drawPulse(ctx, packet.x, packet.y, linkTone, graph.edgePulseRadius, Math.sin(Math.PI * u));
    ctx.restore();
  });

  // User hub with orbit guide rings.
  ctx.strokeStyle = rgba(hubTone, hub.outerRingOpacity);
  ctx.lineWidth = hub.ringWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, hub.outerRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fills.panel;
  ctx.beginPath();
  ctx.arc(cx, cy, hub.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(hubTone, hub.fillTint);
  ctx.fill();
  ctx.strokeStyle = rgba(hubTone, hub.borderOpacity);
  ctx.lineWidth = hub.borderWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, hub.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = rgba(hubTone, hub.innerRingOpacity);
  ctx.lineWidth = hub.ringWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, hub.innerRingRadius, 0, Math.PI * 2);
  ctx.stroke();

  const orbitAngle = time * 0.35;
  drawPulse(
    ctx,
    cx + Math.cos(orbitAngle) * hub.outerRadius,
    cy + Math.sin(orbitAngle) * hub.outerRadius,
    hubTone,
    hub.orbitRadius,
  );

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fills.text;
  ctx.font = hub.titleFont;
  ctx.fillText('用户', cx, cy + hub.titleOffsetY);

  // Concept nodes and label pills.
  nodes.forEach((node) => {
    ctx.fillStyle = fills.card;
    ctx.beginPath();
    ctx.arc(node.x, node.y, graph.nodeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(nodeTone, graph.nodeFillTint);
    ctx.fill();
    ctx.strokeStyle = rgba(nodeTone, graph.nodeBorderOpacity);
    ctx.lineWidth = graph.nodeBorderWidth;
    ctx.stroke();
    ctx.fillStyle = rgba(nodeTone, graph.nodeDotOpacity);
    ctx.beginPath();
    ctx.arc(node.x, node.y, graph.nodeDotRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = graph.labelFont;
    const textWidth = ctx.measureText(node.name).width;
    const pillW = textWidth + graph.labelPaddingX * 2;
    const pillH = graph.labelHeight;
    const pillX = node.x - pillW / 2;
    const pillY =
      node.labelPosition === 'above'
        ? node.y - graph.nodeRadius - graph.labelGap - pillH
        : node.y + graph.nodeRadius + graph.labelGap;

    roundedRect(ctx, pillX, pillY, pillW, pillH, graph.labelRadius);
    ctx.fillStyle = fills.card;
    ctx.fill();
    ctx.fillStyle = rgba(nodeTone, graph.labelFillTint);
    ctx.fill();
    ctx.strokeStyle = rgba(nodeTone, graph.labelBorderOpacity);
    ctx.lineWidth = graph.labelBorderWidth;
    ctx.stroke();

    ctx.fillStyle = rgba(colors.textSoft, graph.labelTextOpacity);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.name, node.x, pillY + pillH / 2 + 0.5);
  });
}

function MemoryCanvas({ kind, label }: { kind: 'rag' | 'graph'; label: string }) {
  const { stageRef, canvasRef } = useAnimatedCanvas(
    (ctx, time) => {
      if (kind === 'rag') drawRag(ctx, time);
      else drawGraph(ctx, time);
    },
    BASE_W,
    BASE_H,
    1.28,
  );

  return (
    <div className="memory-canvas" ref={stageRef}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
    </div>
  );
}

export function Memory() {
  return (
    <div className="diagram-grid">
      <article className="memory-panel">
        <header className="memory-panel__head">
          <span className="memory-panel__tag">Coding Agent</span>
          <h3>仓库级记忆 · RAG</h3>
        </header>

        <MemoryCanvas
          kind="rag"
          label="Coding Agent 的 RAG 记忆示意图：代码库、规范文档、Git 历史经 RAG 索引按相关度召回片段，并拼接到上下文中"
        />

        <p className="memory-panel__note">
          以仓库检索与上下文拼接为主
          <br />
          代码索引 / RAG 召回相关片段，满足大多数代码任务。
        </p>
      </article>

      <aside className="memory-example memory-example--rag" aria-label="RAG 检索示例">
        <header className="memory-example__head">
          <span>EXAMPLE · RAG</span>
          <h3>做一顿饭：从检索到上下文拼接</h3>
        </header>
        <ol className="memory-example__flow">
          <li>
            <em>01 · 问题</em>
            <strong>想在家做番茄牛腩</strong>
          </li>
          <li>
            <em>02 · 检索</em>
            <strong>从菜谱、食材知识、历史记录召回相关片段</strong>
          </li>
          <li>
            <em>03 · 拼接</em>
            <strong>把食材、步骤和忌口拼入上下文</strong>
          </li>
          <li>
            <em>04 · 生成</em>
            <strong>给出做法与调整建议</strong>
          </li>
        </ol>
        <p className="memory-example__note">
          RAG 通过相似度检索召回相关片段，再拼接到上下文中；适合针对具体问题的局部知识查找。
        </p>
      </aside>

      <article className="memory-panel memory-panel--personal">
        <header className="memory-panel__head">
          <span className="memory-panel__tag">Personal Agent</span>
          <h3>个性化记忆 · 时空 + 联想</h3>
        </header>

        <MemoryCanvas
          kind="graph"
          label="Personal Agent 的时空图谱记忆示意图：以用户为中心连接偏好、关系、重要日期、长期目标、活动记录、地点与邮件 / 群，并通过关联边进行联想"
        />

        <p className="memory-panel__note">
          时空记忆 + 联想：跨时间、跨应用关联人物与事件，
          <br />
          只靠静态 RAG 难以理解长期上下文。
        </p>
      </article>

      <aside className="memory-example" aria-label="时空记忆推理示例">
        <header className="memory-example__head">
          <span>EXAMPLE</span>
          <h3>炒股：从一条消息到最终决策</h3>
        </header>
        <ol className="memory-example__flow">
          <li>
            <em>01 · 消息</em>
            <strong>看到一条行业消息</strong>
          </li>
          <li>
            <em>02 · 空间联想</em>
            <strong>联想上下游产业链</strong>
          </li>
          <li>
            <em>03 · 时间推理</em>
            <strong>结合历史行情与事件时间线</strong>
          </li>
          <li>
            <em>04 · 决策</em>
            <strong>判断影响并形成最终决策</strong>
          </li>
        </ol>
        <p className="memory-example__note">
          空间维度关联产业链上下游，时间维度串联历史与事件演进——这类推理依赖时空记忆与联想，而不是单次 RAG
          相似片段检索。
        </p>
      </aside>
    </div>
  );
}
