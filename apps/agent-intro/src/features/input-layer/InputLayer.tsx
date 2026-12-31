import { rgba } from '@/lib/canvas';
import {
  drawArrow,
  drawCard,
  drawPacket,
  drawPathPacket,
  drawTag,
  type DiagramIcon,
  type DiagramPoint,
} from '@/lib/diagram';
import { DIAGRAM_THEME } from '@/lib/diagramTheme';
import { useAnimatedCanvas } from '@/lib/useAnimatedCanvas';

const { tones, parts } = DIAGRAM_THEME;
const { rail } = parts;

const BASE_W = 560;
const BASE_H = 340;

type SourceMode = 'trigger' | 'push' | 'pull';

function modeBadge(mode: SourceMode) {
  if (mode === 'pull') return '拉取';
  if (mode === 'trigger') return '触发';
  return '推送';
}

function drawCoding(ctx: CanvasRenderingContext2D, time: number) {
  const cy = 170;

  drawCard(ctx, {
    x: 34,
    y: 128,
    w: 204,
    h: 84,
    title: '显式指令',
    subtitle: '任务 / 指令',
    rgb: tones.focus,
    icon: 'user',
  });
  drawCard(ctx, {
    x: 322,
    y: 128,
    w: 204,
    h: 84,
    title: '智能体',
    subtitle: '按需启动执行',
    rgb: tones.focus,
    icon: 'agent',
  });

  drawArrow(ctx, 238, cy, 322, cy, tones.focus);
  drawTag(ctx, '按需触发', 280, 146, tones.focus);
  drawPacket(ctx, 238, cy, 322, cy, time, 0.22, 0.15, tones.focus);
  drawPacket(ctx, 238, cy, 322, cy, time, 0.22, 0.65, tones.focus);
}

function drawPersonal(ctx: CanvasRenderingContext2D, time: number) {
  const sources: {
    label: string;
    rgb: string;
    mode: SourceMode;
    icon: DiagramIcon;
  }[] = [
    { label: '显式指令', rgb: tones.focus, mode: 'trigger', icon: 'user' },
    { label: '邮件', rgb: tones.flow, mode: 'pull', icon: 'mail' },
    { label: '日历', rgb: tones.flow, mode: 'push', icon: 'calendar' },
    { label: '工作群', rgb: tones.flow, mode: 'push', icon: 'chat' },
  ];
  const rowCenters = [83, 141, 199, 257];
  const sourceX = 20;
  const sourceW = 128;
  const sourceH = 42;
  const railX = 176;
  const hubX = 204;
  const hubY = 132;
  const hubW = 176;
  const hubH = 76;
  const agentX = 406;
  const agentY = 132;
  const agentW = 132;
  const agentH = 76;
  const centerY = 170;
  const activeIndex = Math.floor((time * 0.9) % sources.length);

  ctx.save();
  ctx.strokeStyle = rgba(tones.flow, rail.lineOpacity);
  ctx.lineWidth = rail.lineWidth;
  ctx.beginPath();
  ctx.moveTo(railX, rowCenters[0]);
  ctx.lineTo(railX, rowCenters[rowCenters.length - 1]);
  ctx.stroke();
  ctx.restore();

  drawArrow(ctx, railX, centerY, hubX, centerY, tones.flow);
  drawArrow(ctx, hubX + hubW, centerY, agentX, centerY, tones.flow);

  sources.forEach((source, index) => {
    const cy = rowCenters[index];
    const active = index === activeIndex;

    drawArrow(ctx, sourceX + sourceW, cy, railX - 3, cy, source.rgb, {
      dashed: source.mode === 'pull',
    });

    ctx.fillStyle = rgba(
      source.rgb,
      active ? rail.dotOpacityActive : rail.dotOpacity,
    );
    ctx.beginPath();
    ctx.arc(railX, cy, active ? rail.dotRadiusActive : rail.dotRadius, 0, Math.PI * 2);
    ctx.fill();

    drawCard(ctx, {
      x: sourceX,
      y: cy - sourceH / 2,
      w: sourceW,
      h: sourceH,
      title: source.label,
      rgb: source.rgb,
      icon: source.icon,
      badge: modeBadge(source.mode),
      badgeDashed: source.mode === 'pull',
      active,
      compact: true,
    });

    const path: DiagramPoint[] = [
      [sourceX + sourceW, cy],
      [railX, cy],
      [railX, centerY],
      [hubX, centerY],
    ];
    drawPathPacket(ctx, path, time, 0.24, index * 0.25 + 0.08, source.rgb);
  });

  drawCard(ctx, {
    x: hubX,
    y: hubY,
    w: hubW,
    h: hubH,
    title: '连接器 + 事件总线',
    subtitle: '推送 + 拉取',
    rgb: tones.flow,
    icon: 'hub',
  });
  drawCard(ctx, {
    x: agentX,
    y: agentY,
    w: agentW,
    h: agentH,
    title: '智能体',
    subtitle: '主动感知执行',
    rgb: tones.flow,
    icon: 'agent',
  });

  drawPacket(ctx, railX, centerY, hubX, centerY, time, 0.35, 0.2, tones.flow);
  drawPacket(ctx, hubX + hubW, centerY, agentX, centerY, time, 0.32, 0.1, tones.flow);
  drawPacket(ctx, hubX + hubW, centerY, agentX, centerY, time, 0.32, 0.6, tones.flow);
}

function InputCanvas({ kind, label }: { kind: 'coding' | 'personal'; label: string }) {
  const { stageRef, canvasRef } = useAnimatedCanvas(
    (ctx, time) => {
      if (kind === 'coding') drawCoding(ctx, time);
      else drawPersonal(ctx, time);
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

export function InputLayer() {
  return (
    <div className="diagram-grid">
      <article className="memory-panel">
          <header className="memory-panel__head">
            <span className="memory-panel__tag">Coding Agent</span>
            <h3>显式指令输入</h3>
          </header>

          <InputCanvas
            kind="coding"
            label="Coding Agent 输入感知示意图：显式指令进入智能体"
          />

          <p className="memory-panel__note">
            任务触发 · 按需执行：显式指令作为触发入口（可来自用户或其他 Agent），智能体无需持续监听。
          </p>
        </article>

        <aside className="memory-example memory-example--coding" aria-label="Coding Agent 输入示例">
          <header className="memory-example__head">
            <span>EXAMPLE · CODING</span>
            <h3>提交任务：显式指令触发执行</h3>
          </header>
          <ol className="memory-example__flow">
            <li>
              <em>01 · 输入</em>
              <strong>用户提交“修复登录超时 BUG”</strong>
            </li>
            <li>
              <em>02 · 触发</em>
              <strong>智能体按需启动任务，不持续监听其他来源</strong>
            </li>
            <li>
              <em>03 · 执行</em>
              <strong>读取代码、调用工具并返回任务结果</strong>
            </li>
          </ol>
        <p className="memory-example__note">输入来源集中在显式提交的任务指令，按需触发执行。</p>
      </aside>

      <article className="memory-panel memory-panel--personal">
          <header className="memory-panel__head">
            <span className="memory-panel__tag">Personal Agent</span>
            <h3>多源输入感知</h3>
          </header>

          <InputCanvas
            kind="personal"
            label="Personal Agent 输入感知示意图：显式指令、邮件、日历、工作群等多源输入接入连接器与事件总线，外部推送与主动拉取结合，再由智能体处理执行"
          />

          <p className="memory-panel__note">
            多源事件 · 推拉结合：通过连接器与事件总线持续监听外部事件，
            <br />
            主动拉取所需信息，敏感信息读取需用户授权。
          </p>
        </article>

        <aside className="memory-example" aria-label="Personal Agent 输入示例">
          <header className="memory-example__head">
            <span>EXAMPLE · PERSONAL</span>
            <h3>航班变动：从工作群消息到行程确认</h3>
          </header>
          <ol className="memory-example__flow">
            <li>
              <em>01 · 外部推送</em>
              <strong>工作群出现航班延误消息，事件总线收到推送</strong>
            </li>
            <li>
              <em>02 · 主动拉取</em>
              <strong>按需拉取邮件与日历，确认行程信息</strong>
            </li>
            <li>
              <em>03 · 授权确认</em>
              <strong>敏感信息读取与改签等动作需用户授权</strong>
            </li>
            <li>
              <em>04 · 行动</em>
              <strong>智能体给出改签或通知建议</strong>
            </li>
          </ol>
        <p className="memory-example__note">持续监听外部事件，推拉结合地把相关输入汇聚给智能体。</p>
      </aside>
    </div>
  );
}
