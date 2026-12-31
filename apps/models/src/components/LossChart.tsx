import { useId } from 'react';
import type { LossPoint } from '../models/types';

type LossChartProps = {
  history: LossPoint[];
  label?: string;
};

export function LossChart({ history, label = '训练损失曲线' }: LossChartProps) {
  const gradientId = useId();
  const width = 320;
  const height = 132;
  const padding = { left: 12, right: 12, top: 12, bottom: 22 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const losses = history.map((point) => point.loss);
  const minLoss = losses.length > 0 ? Math.min(...losses) : 0;
  const maxLoss = losses.length > 0 ? Math.max(...losses) : 1;
  const span = maxLoss - minLoss || 1;
  const maxEpoch = history.length > 0 ? history[history.length - 1].epoch : 1;
  const points = history.map((point) => {
    const x =
      padding.left +
      (maxEpoch <= 1 ? 0 : ((point.epoch - history[0].epoch) / (maxEpoch - history[0].epoch)) * plotWidth);
    const y =
      padding.top +
      plotHeight -
      ((point.loss - minLoss) / span) * plotHeight;
    return { x, y };
  });
  const linePoints = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const areaPoints = points.length > 1
    ? `${padding.left},${padding.top + plotHeight} ${linePoints} ${points[points.length - 1].x.toFixed(1)},${padding.top + plotHeight}`
    : '';
  const finalLoss = losses.length > 0 ? losses[losses.length - 1] : 0;

  return (
    <figure className="loss-chart">
      <figcaption>
        <span>{label}</span>
        <strong>{finalLoss.toFixed(3)}</strong>
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label}，最终值 ${finalLoss.toFixed(3)}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--c1)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--c1)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line
          x1={padding.left}
          y1={padding.top + plotHeight}
          x2={width - padding.right}
          y2={padding.top + plotHeight}
          className="chart-axis"
        />
        {points.length > 1 && (
          <>
            <polygon points={areaPoints} fill={`url(#${gradientId})`} />
            <polyline points={linePoints} className="loss-line" />
            <circle
              cx={points[points.length - 1].x}
              cy={points[points.length - 1].y}
              r="3.5"
              className="loss-dot"
            />
          </>
        )}
        <text x={padding.left} y={height - 5} className="chart-tick">
          第 {history[0]?.epoch ?? 1} 轮
        </text>
        <text x={width - padding.right} y={height - 5} textAnchor="end" className="chart-tick">
          第 {maxEpoch} 轮
        </text>
      </svg>
    </figure>
  );
}
