import { rgba, roundedRect } from '@/lib/canvas';
import { DIAGRAM_THEME } from '@/lib/diagramTheme';

const {
  parts,
  fills,
  colors: { text: TEXT, textMuted: MUTED },
} = DIAGRAM_THEME;

export type DiagramPoint = [number, number];

export type DiagramIcon =
  | 'user'
  | 'agent'
  | 'mail'
  | 'calendar'
  | 'chat'
  | 'hub'
  | 'database'
  | 'code'
  | 'doc'
  | 'git';

type ArrowOptions = {
  dashed?: boolean;
  alpha?: number;
  width?: number;
  head?: number;
  headAlpha?: number;
};

export function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  rgb: string,
  alpha: number = parts.arrow.headAlpha,
  head: number = parts.arrow.head,
) {
  const spread = parts.arrow.headSpread;
  ctx.save();
  ctx.fillStyle = rgba(rgb, alpha);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - head * Math.cos(angle - spread), y - head * Math.sin(angle - spread));
  ctx.lineTo(x - head * Math.cos(angle + spread), y - head * Math.sin(angle + spread));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rgb: string,
  {
    dashed = false,
    alpha = parts.arrow.alpha,
    width = parts.arrow.width,
    head = parts.arrow.head,
    headAlpha = parts.arrow.headAlpha,
  }: ArrowOptions = {},
) {
  ctx.save();
  if (dashed) ctx.setLineDash(parts.arrow.dash);
  ctx.strokeStyle = rgba(rgb, alpha);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
  const angle = Math.atan2(y2 - y1, x2 - x1);
  drawArrowHead(ctx, x2, y2, angle, rgb, headAlpha, head);
}

export function drawPulse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rgb: string,
  radius: number = parts.pulse.radius,
  alpha = 1,
) {
  const strength = parts.pulse.alpha * alpha;
  if (strength <= 0.01) return;
  ctx.save();
  ctx.fillStyle = rgba(rgb, strength);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPacket(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  time: number,
  speed: number,
  phase: number,
  rgb: string,
  radius: number = parts.pulse.radius,
) {
  const u = ((time * speed + phase) % 1 + 1) % 1;
  drawPulse(ctx, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, rgb, radius, Math.sin(Math.PI * u));
}

export function drawPathPacket(
  ctx: CanvasRenderingContext2D,
  points: DiagramPoint[],
  time: number,
  speed: number,
  phase: number,
  rgb: string,
  radius: number = parts.pulse.radius,
) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += Math.hypot(
      points[index][0] - points[index - 1][0],
      points[index][1] - points[index - 1][1],
    );
  }
  if (total <= 0) return;

  const u = ((time * speed + phase) % 1 + 1) % 1;
  const alpha = Math.sin(Math.PI * u);
  let remaining = u * total;
  let x = points[0][0];
  let y = points[0][1];

  for (let index = 1; index < points.length; index += 1) {
    const [ax, ay] = points[index - 1];
    const [bx, by] = points[index];
    const segment = Math.hypot(bx - ax, by - ay);
    if (remaining <= segment) {
      const t = segment > 0 ? remaining / segment : 0;
      x = ax + (bx - ax) * t;
      y = ay + (by - ay) * t;
      break;
    }
    remaining -= segment;
    x = bx;
    y = by;
  }

  drawPulse(ctx, x, y, rgb, radius, alpha);
}

export function drawDiagramIcon(
  ctx: CanvasRenderingContext2D,
  icon: DiagramIcon,
  cx: number,
  cy: number,
  rgb: string,
  active: boolean,
) {
  const style = parts.icon;
  const alpha = active ? style.opacity.active : style.opacity.rest;
  ctx.save();
  ctx.strokeStyle = rgba(rgb, alpha);
  ctx.fillStyle = rgba(rgb, alpha);
  ctx.lineWidth = style.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (icon) {
    case 'user': {
      ctx.beginPath();
      ctx.arc(cx, cy - 3.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy + 8);
      ctx.quadraticCurveTo(cx - 7, cy + 2, cx, cy + 2);
      ctx.quadraticCurveTo(cx + 7, cy + 2, cx + 7, cy + 8);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'agent': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.quadraticCurveTo(cx + 1.5, cy - 1.5, cx + 8, cy);
      ctx.quadraticCurveTo(cx + 1.5, cy + 1.5, cx, cy + 8);
      ctx.quadraticCurveTo(cx - 1.5, cy + 1.5, cx - 8, cy);
      ctx.quadraticCurveTo(cx - 1.5, cy - 1.5, cx, cy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 5.8, cy - 5.8, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'mail': {
      roundedRect(ctx, cx - 8, cy - 5.5, 16, 11, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 6.5, cy - 4);
      ctx.lineTo(cx, cy + 1);
      ctx.lineTo(cx + 6.5, cy - 4);
      ctx.stroke();
      break;
    }
    case 'calendar': {
      roundedRect(ctx, cx - 7.5, cy - 6, 15, 12.5, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 7.5, cy - 2.5);
      ctx.lineTo(cx + 7.5, cy - 2.5);
      ctx.moveTo(cx - 3.5, cy - 8.5);
      ctx.lineTo(cx - 3.5, cy - 5);
      ctx.moveTo(cx + 3.5, cy - 8.5);
      ctx.lineTo(cx + 3.5, cy - 5);
      ctx.stroke();
      for (const dx of [-3.4, 0, 3.4]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + 2.6, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'chat': {
      roundedRect(ctx, cx - 8, cy - 7, 16, 11.5, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 3.8, cy + 4.5);
      ctx.lineTo(cx - 3.8, cy + 8.5);
      ctx.lineTo(cx + 0.8, cy + 4.5);
      ctx.stroke();
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 1.2, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'hub': {
      ctx.beginPath();
      ctx.moveTo(cx - 2.6, cy - 8.5);
      ctx.lineTo(cx - 2.6, cy - 4.5);
      ctx.moveTo(cx + 2.6, cy - 8.5);
      ctx.lineTo(cx + 2.6, cy - 4.5);
      ctx.stroke();
      roundedRect(ctx, cx - 5.5, cy - 4.5, 11, 9, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 4.5);
      ctx.lineTo(cx, cy + 8.5);
      ctx.stroke();
      break;
    }
    case 'database': {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 5.5, 7.5, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 7.5, cy - 5.5);
      ctx.lineTo(cx - 7.5, cy + 5.5);
      ctx.moveTo(cx + 7.5, cy - 5.5);
      ctx.lineTo(cx + 7.5, cy + 5.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.5, 3, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5.5, 7.5, 3, 0, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 'code': {
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, cy - 4);
      ctx.lineTo(cx - 8, cy);
      ctx.lineTo(cx - 4.5, cy + 4);
      ctx.moveTo(cx + 4.5, cy - 4);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 4.5, cy + 4);
      ctx.moveTo(cx + 1.5, cy - 5.5);
      ctx.lineTo(cx - 1.5, cy + 5.5);
      ctx.stroke();
      break;
    }
    case 'doc': {
      roundedRect(ctx, cx - 6, cy - 8, 12, 16, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 3.4, cy - 3.4);
      ctx.lineTo(cx + 3.4, cy - 3.4);
      ctx.moveTo(cx - 3.4, cy + 0.2);
      ctx.lineTo(cx + 3.4, cy + 0.2);
      ctx.moveTo(cx - 3.4, cy + 3.8);
      ctx.lineTo(cx + 1.4, cy + 3.8);
      ctx.stroke();
      break;
    }
    case 'git': {
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 4.5, 2.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 4, cy + 4.5, 2.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 4, cy, 2.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 2.4);
      ctx.lineTo(cx - 4, cy + 2.4);
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx + 1.9, cy);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

export function drawBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  rgb: string,
  { active = false, dashed = false }: { active?: boolean; dashed?: boolean } = {},
) {
  const style = parts.badge;
  ctx.save();
  ctx.font = style.font;
  const width = ctx.measureText(text).width + style.paddingX * 2;
  roundedRect(ctx, x, y, width, style.height, style.radius);
  ctx.fillStyle = rgba(rgb, active ? style.fillOpacity.active : style.fillOpacity.rest);
  ctx.fill();
  ctx.save();
  if (dashed) ctx.setLineDash(style.dash);
  ctx.strokeStyle = rgba(rgb, active ? style.borderOpacity.active : style.borderOpacity.rest);
  ctx.lineWidth = style.borderWidth;
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(rgb, active ? style.textOpacity.active : style.textOpacity.rest);
  ctx.fillText(text, x + width / 2, y + style.height / 2 + 0.5);
  ctx.restore();
  return width;
}

export function drawTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rgb: string,
) {
  const style = parts.tag;
  ctx.save();
  ctx.font = style.font;
  const width = ctx.measureText(text).width + style.paddingX * 2;
  roundedRect(ctx, cx - width / 2, cy - style.height / 2, width, style.height, style.radius);
  ctx.fillStyle = style.fill;
  ctx.fill();
  ctx.fillStyle = rgba(rgb, style.fillTint);
  ctx.fill();
  ctx.strokeStyle = rgba(rgb, style.borderOpacity);
  ctx.lineWidth = style.borderWidth;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(rgb, style.textOpacity);
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

export type DiagramCardOptions = {
  x: number;
  y: number;
  w: number;
  h: number;
  rgb: string;
  title: string;
  subtitle?: string;
  icon?: DiagramIcon;
  chipLabel?: string;
  badge?: string;
  badgeDashed?: boolean;
  active?: boolean;
  compact?: boolean;
};

export function drawCard(
  ctx: CanvasRenderingContext2D,
  {
    x,
    y,
    w,
    h,
    rgb,
    title,
    subtitle,
    icon,
    chipLabel,
    badge,
    badgeDashed = false,
    active = false,
    compact = false,
  }: DiagramCardOptions,
) {
  const style = parts.card;
  const padX = compact ? style.compactPaddingX : style.paddingX;
  const chip = compact ? style.compactChipSize : style.chipSize;

  ctx.save();

  roundedRect(ctx, x, y, w, h, style.radius);
  ctx.fillStyle = fills.card;
  ctx.fill();
  roundedRect(ctx, x, y, w, h, style.radius);
  ctx.fillStyle = rgba(rgb, active ? style.tint.active : style.tint.rest);
  ctx.fill();
  roundedRect(ctx, x, y, w, h, style.radius);
  ctx.strokeStyle = rgba(rgb, active ? style.borderOpacity.active : style.borderOpacity.rest);
  ctx.lineWidth = active ? style.borderWidth.active : style.borderWidth.rest;
  ctx.stroke();

  const chipX = x + padX;
  const chipY = y + (h - chip) / 2;
  roundedRect(ctx, chipX, chipY, chip, chip, style.chipRadius);
  ctx.fillStyle = rgba(rgb, active ? style.chipFillOpacity.active : style.chipFillOpacity.rest);
  ctx.fill();
  ctx.strokeStyle = rgba(
    rgb,
    active ? style.chipBorderOpacity.active : style.chipBorderOpacity.rest,
  );
  ctx.lineWidth = style.chipBorderWidth;
  ctx.stroke();

  if (icon) {
    drawDiagramIcon(ctx, icon, chipX + chip / 2, chipY + chip / 2, rgb, active);
  } else if (chipLabel) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(rgb, active ? style.chipLabelOpacity.active : style.chipLabelOpacity.rest);
    ctx.font = compact ? style.chipLabelFont.compact : style.chipLabelFont.normal;
    ctx.fillText(chipLabel, chipX + chip / 2, chipY + chip / 2 + 0.5);
  }

  const textX = chipX + chip + (compact ? style.compactGap : style.gap);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(TEXT, active ? style.titleOpacity.active : style.titleOpacity.rest);
  ctx.font = compact ? style.titleFont.compact : style.titleFont.normal;
  ctx.fillText(
    title,
    textX,
    y + h / 2 + (subtitle ? style.titleOffset.withSubtitle : style.titleOffset.centered),
  );

  if (subtitle) {
    ctx.fillStyle = rgba(MUTED, style.subtitleOpacity);
    ctx.font = style.subtitleFont;
    ctx.fillText(subtitle, textX, y + h / 2 + style.subtitleOffset);
  }

  if (badge) {
    ctx.font = parts.badge.font;
    const badgeWidth = ctx.measureText(badge).width + parts.badge.paddingX * 2;
    const badgeX = x + w - padX - badgeWidth;
    drawBadge(ctx, badge, badgeX, y + h / 2 - parts.badge.height / 2, rgb, {
      active,
      dashed: badgeDashed,
    });
  }

  ctx.restore();
}
