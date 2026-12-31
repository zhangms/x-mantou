import type { FeatureSample, RegressionSample } from '../models/types';
import type { LinearRegressionModel } from '../models/linearRegression';
import type { PcaModel, PcaSample } from '../models/pca';
import type { GridWorld } from '../models/gridWorld';
import {
  predictMatrixFactorization,
  type MatrixFactorizationModel,
  type RatingRow,
} from '../models/matrixFactorization';
import {
  predictAutoencoder,
  type AutoencoderModel,
} from '../models/autoencoder';
import {
  predictGradientBoosting,
  type GradientBoostingModel,
} from '../models/gradientBoosting';
import {
  predictPolynomialRegression,
  type PolynomialRegressionModel,
} from '../models/polynomialRegression';
import type { PageRankModel } from '../models/pagerank';
import type { KalmanModel, KalmanRow } from '../models/kalman';
import type { Word2VecModel } from '../models/word2vec';
import {
  predictGaussianProcess,
  type GaussianProcessModel,
} from '../models/gaussianProcess';
import {
  predictBayesianRegression,
  type BayesianRegressionModel,
} from '../models/bayesianRegression';
import { predictKde, type KdeModel, type KdeRow } from '../models/kde';
import type { BanditModel } from '../models/bandit';
import type { SomModel, SomRow } from '../models/som';
import type { CnnModel, CnnRow } from '../models/cnn';
import type { ArRow } from '../models/autoregressive';
import type { HopfieldModel } from '../models/hopfield';
import { encodeVae, type VaeModel, type VaeRow } from '../models/vae';
import type { HierarchicalModel } from '../models/hierarchicalClustering';
import type { TopicModel } from '../models/topicModel';
import type { KernelPcaModel } from '../models/kernelPca';
import type { LvqModel, LvqRow } from '../models/lvq';

const CHART_WIDTH = 560;
const CHART_HEIGHT = 360;
const PADDING = { left: 46, right: 20, top: 20, bottom: 38 };

const colorFor = (index: number): string => {
  const colors = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
  return colors[Math.abs(index) % colors.length];
};

const scaleX = (value: number, min: number, max: number): number => {
  const span = max - min || 1;
  return PADDING.left + ((value - min) / span) * (CHART_WIDTH - PADDING.left - PADDING.right);
};

const scaleY = (value: number, min: number, max: number): number => {
  const span = max - min || 1;
  return PADDING.top + (1 - (value - min) / span) * (CHART_HEIGHT - PADDING.top - PADDING.bottom);
};

const ticks = (min: number, max: number, count = 4): number[] =>
  Array.from({ length: count }, (_, index) => min + ((max - min) * index) / (count - 1));

export type ClassifyResult = {
  label: number;
  confidence: number;
};

type ClassifiedPlotProps = {
  rows: FeatureSample[];
  classify: (x1: number, x2: number) => ClassifyResult;
  classes: number;
  domain: [number, number, number, number];
  ariaLabel: string;
};

export function ClassifiedPlot({
  rows,
  classify,
  classes,
  domain,
  ariaLabel,
}: ClassifiedPlotProps) {
  const [minX, maxX, minY, maxY] = domain;
  const columns = 44;
  const rowsCount = 30;
  const cells: Array<{ x: number; y: number; label: number; opacity: number }> = [];
  for (let row = 0; row < rowsCount; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x1 = minX + ((column + 0.5) / columns) * (maxX - minX);
      const x2 = maxY - ((row + 0.5) / rowsCount) * (maxY - minY);
      const result = classify(x1, x2);
      cells.push({
        x: column,
        y: row,
        label: result.label,
        opacity: 0.06 + Math.min(1, Math.max(0, result.confidence)) * 0.18,
      });
    }
  }
  const cellWidth = (CHART_WIDTH - PADDING.left - PADDING.right) / columns;
  const cellHeight = (CHART_HEIGHT - PADDING.top - PADDING.bottom) / rowsCount;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label={ariaLabel}>
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={PADDING.left + cell.x * cellWidth}
            y={PADDING.top + cell.y * cellHeight}
            width={cellWidth + 0.6}
            height={cellHeight + 0.6}
            fill={colorFor(cell.label)}
            fillOpacity={cell.opacity}
          />
        ))}
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="4"
            fill={colorFor(row.label)}
            stroke="var(--surface)"
            strokeWidth="1.2"
          />
        ))}
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
        <g className="chart-legend">
          {Array.from({ length: classes }, (_, index) => (
            <g key={index} transform={`translate(${PADDING.left + index * 76}, ${PADDING.top + 14})`}>
              <circle cx="0" cy="-4" r="4" fill={colorFor(index)} />
              <text x="10" y="0" className="chart-tick">
                类别 {index}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}

type RegressionChartProps = {
  rows: RegressionSample[];
  model: LinearRegressionModel;
};

export function RegressionChart({ rows, model }: RegressionChartProps) {
  const xs = rows.map((row) => row.x);
  const ys = rows.map((row) => row.y);
  const minX = Math.min(...xs) - 0.4;
  const maxX = Math.max(...xs) + 0.4;
  const predictedStart = model.weight * minX + model.bias;
  const predictedEnd = model.weight * maxX + model.bias;
  const allY = [...ys, predictedStart, predictedEnd];
  const minY = Math.min(...allY) - 1.5;
  const maxY = Math.max(...allY) + 1.5;

  return (
    <figure className="chart-figure">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-label="线性回归散点与拟合直线"
      >
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x, minX, maxX)}
            cy={scaleY(row.y, minY, maxY)}
            r="4"
            fill="var(--c1)"
            fillOpacity="0.72"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <line
          x1={scaleX(minX, minX, maxX)}
          y1={scaleY(predictedStart, minY, maxY)}
          x2={scaleX(maxX, minX, maxX)}
          y2={scaleY(predictedEnd, minY, maxY)}
          className="regression-line"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          面积 x
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          价格 y
        </text>
      </svg>
    </figure>
  );
}

type ClusterPlotProps = {
  rows: FeatureSample[];
  centroids: Array<{ x1: number; x2: number }>;
  assignments: number[];
};

export function ClusterPlot({ rows, centroids, assignments }: ClusterPlotProps) {
  const xs = [...rows.map((row) => row.x1), ...centroids.map((c) => c.x1)];
  const ys = [...rows.map((row) => row.x2), ...centroids.map((c) => c.x2)];
  const minX = Math.min(...xs) - 0.8;
  const maxX = Math.max(...xs) + 0.8;
  const minY = Math.min(...ys) - 0.8;
  const maxY = Math.max(...ys) + 0.8;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="K-Means 聚类结果与簇中心">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="4"
            fill={colorFor(assignments[index])}
            fillOpacity="0.82"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        {centroids.map((centroid, index) => {
          const cx = scaleX(centroid.x1, minX, maxX);
          const cy = scaleY(centroid.x2, minY, maxY);
          return (
            <g key={index}>
              <circle cx={cx} cy={cy} r="10" fill="none" stroke={colorFor(index)} strokeWidth="2.5" />
              <line x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} stroke="var(--fg)" strokeWidth="2" />
              <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} stroke="var(--fg)" strokeWidth="2" />
            </g>
          );
        })}
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
        <g className="chart-legend">
          {centroids.map((_, index) => (
            <g key={index} transform={`translate(${PADDING.left + index * 86}, ${PADDING.top + 14})`}>
              <circle cx="0" cy="-4" r="4" fill={colorFor(index)} />
              <text x="10" y="0" className="chart-tick">
                簇 {index}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}
type PcaPlotProps = {
  rows: PcaSample[];
  model: PcaModel;
  input: PcaSample;
  reconstructed: [number, number];
};

export function PcaPlot({ rows, model, input, reconstructed }: PcaPlotProps) {
  const xs = [...rows.map((row) => row.x1), input.x1, reconstructed[0]];
  const ys = [...rows.map((row) => row.x2), input.x2, reconstructed[1]];
  const minX = Math.min(...xs) - 1;
  const maxX = Math.max(...xs) + 1;
  const minY = Math.min(...ys) - 1;
  const maxY = Math.max(...ys) + 1;
  const first = model.components[0];
  const axisLength = Math.max(maxX - minX, maxY - minY) * 0.55;
  const axisStart = {
    x1: model.mean[0] - first.x1 * axisLength,
    x2: model.mean[1] - first.x2 * axisLength,
  };
  const axisEnd = {
    x1: model.mean[0] + first.x1 * axisLength,
    x2: model.mean[1] + first.x2 * axisLength,
  };

  return (
    <figure className="chart-figure">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-label="PCA 点云、第一主成分方向与样本投影"
      >
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="4"
            fill="var(--c1)"
            fillOpacity="0.58"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <line
          x1={scaleX(axisStart.x1, minX, maxX)}
          y1={scaleY(axisStart.x2, minY, maxY)}
          x2={scaleX(axisEnd.x1, minX, maxX)}
          y2={scaleY(axisEnd.x2, minY, maxY)}
          className="pca-axis"
        />
        <line
          x1={scaleX(input.x1, minX, maxX)}
          y1={scaleY(input.x2, minY, maxY)}
          x2={scaleX(reconstructed[0], minX, maxX)}
          y2={scaleY(reconstructed[1], minY, maxY)}
          className="pca-projection"
        />
        <circle
          cx={scaleX(reconstructed[0], minX, maxX)}
          cy={scaleY(reconstructed[1], minY, maxY)}
          r="5"
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth="1.5"
        />
        <circle
          cx={scaleX(input.x1, minX, maxX)}
          cy={scaleY(input.x2, minY, maxY)}
          r="5"
          fill="var(--c2)"
          stroke="var(--surface)"
          strokeWidth="1.5"
        />
        <circle
          cx={scaleX(model.mean[0], minX, maxX)}
          cy={scaleY(model.mean[1], minY, maxY)}
          r="4"
          fill="var(--fg)"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
        <g className="chart-legend">
          <g transform={`translate(${PADDING.left}, ${PADDING.top + 14})`}>
            <circle cx="0" cy="-4" r="4" fill="var(--c1)" />
            <text x="10" y="0" className="chart-tick">
              样本
            </text>
          </g>
          <g transform={`translate(${PADDING.left + 74}, ${PADDING.top + 14})`}>
            <line x1="-6" y1="-4" x2="6" y2="-4" stroke="var(--accent)" strokeWidth="2.5" />
            <text x="12" y="0" className="chart-tick">
              主成分
            </text>
          </g>
          <g transform={`translate(${PADDING.left + 174}, ${PADDING.top + 14})`}>
            <circle cx="0" cy="-4" r="4" fill="var(--c2)" />
            <text x="10" y="0" className="chart-tick">
              输入与投影
            </text>
          </g>
        </g>
      </svg>
    </figure>
  );
}

type GridPolicyPlotProps = {
  world: GridWorld;
  values: number[][];
  path: Array<[number, number]>;
  label?: string;
};

export function GridPolicyPlot({
  world,
  values,
  path,
  label = '网格价值与策略路径',
}: GridPolicyPlotProps) {
  const cellSize = 52;
  const offset = 26;
  const width = world.cols * cellSize + offset * 2;
  const height = world.rows * cellSize + offset * 2;
  const maxAbs = Math.max(1, ...values.flat().map((value) => Math.abs(value)));
  const centerX = (col: number) => offset + col * cellSize + cellSize / 2;
  const centerY = (row: number) => offset + row * cellSize + cellSize / 2;
  const pathPoints = path
    .map(([row, col]) => `${centerX(col).toFixed(1)},${centerY(row).toFixed(1)}`)
    .join(' ');
  const pathSet = new Set(path.map(([row, col]) => `${row},${col}`));

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
        {Array.from({ length: world.rows }, (_, row) =>
          Array.from({ length: world.cols }, (__, col) => {
            const key = `${row},${col}`;
            const isWall = world.walls.has(key);
            const isTrap = world.traps.has(key);
            const isGoal = world.goal[0] === row && world.goal[1] === col;
            const isStart = world.start[0] === row && world.start[1] === col;
            const value = values[row][col];
            let fill = 'var(--surface-2)';
            let fillOpacity = 1;
            if (isWall) {
              fill = 'var(--border-strong)';
            } else if (isTrap) {
              fill = 'var(--c2)';
              fillOpacity = 0.45;
            } else if (isGoal) {
              fill = 'var(--c4)';
              fillOpacity = 0.4;
            } else {
              const strength = Math.min(1, Math.abs(value) / maxAbs);
              fill = value >= 0 ? 'var(--c4)' : 'var(--c2)';
              fillOpacity = 0.08 + strength * 0.42;
            }
            const x = offset + col * cellSize;
            const y = offset + row * cellSize;
            const mark = isWall
              ? '墙'
              : isTrap
                ? '陷'
                : isGoal
                  ? '终'
                  : isStart
                    ? '起'
                    : value.toFixed(1);
            return (
              <g key={key}>
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke="var(--border)"
                />
                {pathSet.has(key) && !isWall && (
                  <rect
                    x={x + 3}
                    y={y + 3}
                    width={cellSize - 6}
                    height={cellSize - 6}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                    rx="4"
                  />
                )}
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2 + 4}
                  textAnchor="middle"
                  className="chart-tick"
                  fill={isWall ? 'var(--muted)' : 'var(--fg)'}
                >
                  {mark}
                </text>
              </g>
            );
          }),
        )}
        {path.length > 1 && <polyline points={pathPoints} className="q-path" />}
        <circle cx={centerX(path[0][1])} cy={centerY(path[0][0])} r="4" fill="var(--c1)" />
        <circle
          cx={centerX(path[path.length - 1][1])}
          cy={centerY(path[path.length - 1][0])}
          r="4"
          fill="var(--accent)"
        />
      </svg>
    </figure>
  );
}

type RatingMatrixPlotProps = {
  model: MatrixFactorizationModel;
  rows: RatingRow[];
};

export function RatingMatrixPlot({ model, rows }: RatingMatrixPlotProps) {
  const cell = 54;
  const labelWidth = 48;
  const top = 28;
  const width = labelWidth + model.itemCount * cell + 16;
  const height = top + model.userCount * cell + 16;
  const observed = new Map(rows.map((row) => [`${row.user},${row.item}`, row.rating]));

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="用户物品评分矩阵与模型预测热力图">
        {Array.from({ length: model.itemCount }, (_, item) => (
          <text
            key={`item-${item}`}
            x={labelWidth + item * cell + cell / 2}
            y={18}
            textAnchor="middle"
            className="chart-tick"
          >
            物品 {item}
          </text>
        ))}
        {Array.from({ length: model.userCount }, (_, user) => (
          <text
            key={`user-${user}`}
            x={labelWidth - 10}
            y={top + user * cell + cell / 2 + 4}
            textAnchor="end"
            className="chart-tick"
          >
            用户 {user}
          </text>
        ))}
        {Array.from({ length: model.userCount }, (_, user) =>
          Array.from({ length: model.itemCount }, (__, item) => {
            const prediction = predictMatrixFactorization(model, user, item);
            const actual = observed.get(`${user},${item}`);
            const strength = (prediction.rating - 1) / 4;
            return (
              <g key={`${user}-${item}`}>
                <rect
                  x={labelWidth + item * cell}
                  y={top + user * cell}
                  width={cell}
                  height={cell}
                  fill="var(--c1)"
                  fillOpacity={0.08 + strength * 0.55}
                  stroke={actual === undefined ? 'var(--border)' : 'var(--accent)'}
                  strokeWidth={actual === undefined ? 1 : 2.5}
                />
                <text
                  x={labelWidth + item * cell + cell / 2}
                  y={top + user * cell + cell / 2 + (actual === undefined ? 4 : 0)}
                  textAnchor="middle"
                  className="chart-tick"
                  fill="var(--fg)"
                >
                  {prediction.rating.toFixed(1)}
                </text>
                {actual !== undefined && (
                  <text
                    x={labelWidth + item * cell + cell / 2}
                    y={top + user * cell + cell / 2 + 14}
                    textAnchor="middle"
                    className="chart-tick"
                    fill="var(--accent)"
                  >
                    实测 {actual.toFixed(1)}
                  </text>
                )}
                <title>
                  用户 {user} · 物品 {item} · 预测 {prediction.rating.toFixed(2)}
                  {actual === undefined ? '' : ` · 实测 ${actual.toFixed(1)}`}
                </title>
              </g>
            );
          }),
        )}
        <text x={labelWidth} y={height - 2} className="chart-tick chart-caption">
          金色边框表示训练集中的观测评分
        </text>
      </svg>
    </figure>
  );
}

type AutoencoderPlotProps = {
  rows: FeatureSample[];
  model: AutoencoderModel;
  input: [number, number];
  reconstructed: [number, number];
};

export function AutoencoderPlot({
  rows,
  model,
  input,
  reconstructed,
}: AutoencoderPlotProps) {
  const reconstructions = rows.map((row) =>
    predictAutoencoder(model, row.x1, row.x2).reconstructed,
  );
  const xs = [
    ...rows.map((row) => row.x1),
    ...reconstructions.map((point) => point[0]),
    input[0],
    reconstructed[0],
  ];
  const ys = [
    ...rows.map((row) => row.x2),
    ...reconstructions.map((point) => point[1]),
    input[1],
    reconstructed[1],
  ];
  const minX = Math.min(...xs) - 0.4;
  const maxX = Math.max(...xs) + 0.4;
  const minY = Math.min(...ys) - 0.4;
  const maxY = Math.max(...ys) + 0.4;

  return (
    <figure className="chart-figure">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-label="自编码器原始样本、重构点与当前输入重构"
      >
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <line
            key={`line-${index}`}
            x1={scaleX(row.x1, minX, maxX)}
            y1={scaleY(row.x2, minY, maxY)}
            x2={scaleX(reconstructions[index][0], minX, maxX)}
            y2={scaleY(reconstructions[index][1], minY, maxY)}
            className="recon-link"
          />
        ))}
        {rows.map((row, index) => (
          <circle
            key={`raw-${index}`}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="5"
            fill="var(--c1)"
            fillOpacity="0.75"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        {reconstructions.map((point, index) => (
          <circle
            key={`recon-${index}`}
            cx={scaleX(point[0], minX, maxX)}
            cy={scaleY(point[1], minY, maxY)}
            r="3"
            fill="var(--accent)"
          />
        ))}
        <line
          x1={scaleX(input[0], minX, maxX)}
          y1={scaleY(input[1], minY, maxY)}
          x2={scaleX(reconstructed[0], minX, maxX)}
          y2={scaleY(reconstructed[1], minY, maxY)}
          className="pca-projection"
        />
        <circle
          cx={scaleX(input[0], minX, maxX)}
          cy={scaleY(input[1], minY, maxY)}
          r="5.5"
          fill="var(--c2)"
          stroke="var(--surface)"
          strokeWidth="1.5"
        />
        <circle
          cx={scaleX(reconstructed[0], minX, maxX)}
          cy={scaleY(reconstructed[1], minY, maxY)}
          r="5.5"
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth="1.5"
        />
        <g className="chart-legend">
          <g transform={`translate(${PADDING.left}, ${PADDING.top + 14})`}>
            <circle cx="0" cy="-4" r="4" fill="var(--c1)" />
            <text x="10" y="0" className="chart-tick">
              原始样本
            </text>
          </g>
          <g transform={`translate(${PADDING.left + 86}, ${PADDING.top + 14})`}>
            <circle cx="0" cy="-4" r="3" fill="var(--accent)" />
            <text x="10" y="0" className="chart-tick">
              重构点
            </text>
          </g>
          <g transform={`translate(${PADDING.left + 168}, ${PADDING.top + 14})`}>
            <circle cx="0" cy="-4" r="4" fill="var(--c2)" />
            <text x="10" y="0" className="chart-tick">
              当前输入
            </text>
          </g>
        </g>
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
      </svg>
    </figure>
  );
}

type DbscanPlotProps = {
  rows: FeatureSample[];
  assignments: number[];
  clusters: number;
};

export function DbscanPlot({ rows, assignments, clusters }: DbscanPlotProps) {
  const xs = rows.map((row) => row.x1);
  const ys = rows.map((row) => row.x2);
  const minX = Math.min(...xs) - 0.6;
  const maxX = Math.max(...xs) + 0.6;
  const minY = Math.min(...ys) - 0.6;
  const maxY = Math.max(...ys) + 0.6;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="DBSCAN 密度聚类结果与噪声点">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => {
          const cx = scaleX(row.x1, minX, maxX);
          const cy = scaleY(row.x2, minY, maxY);
          if (assignments[index] < 0) {
            return (
              <g key={index}>
                <line x1={cx - 4} y1={cy - 4} x2={cx + 4} y2={cy + 4} className="dbscan-noise" />
                <line x1={cx - 4} y1={cy + 4} x2={cx + 4} y2={cy - 4} className="dbscan-noise" />
              </g>
            );
          }
          return (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r="4.5"
              fill={colorFor(assignments[index])}
              fillOpacity="0.85"
              stroke="var(--surface)"
              strokeWidth="1"
            />
          );
        })}
        <g className="chart-legend">
          {Array.from({ length: clusters }, (_, index) => (
            <g key={index} transform={`translate(${PADDING.left + index * 74}, ${PADDING.top + 14})`}>
              <circle cx="0" cy="-4" r="4" fill={colorFor(index)} />
              <text x="10" y="0" className="chart-tick">
                簇 {index}
              </text>
            </g>
          ))}
          <g transform={`translate(${PADDING.left + clusters * 74}, ${PADDING.top + 14})`}>
            <line x1="-4" y1="-8" x2="4" y2="0" className="dbscan-noise" />
            <line x1="-4" y1="0" x2="4" y2="-8" className="dbscan-noise" />
            <text x="10" y="0" className="chart-tick">
              噪声
            </text>
          </g>
        </g>
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
      </svg>
    </figure>
  );
}

type CurvePlotProps = {
  rows: Array<{ x: number; y: number }>;
  predict: (x: number) => number;
  xLabel: string;
  yLabel: string;
  ariaLabel: string;
  curveClass?: string;
};

export function CurvePlot({
  rows,
  predict,
  xLabel,
  yLabel,
  ariaLabel,
  curveClass = 'regression-line',
}: CurvePlotProps) {
  const minX = Math.min(...rows.map((row) => row.x)) - 0.3;
  const maxX = Math.max(...rows.map((row) => row.x)) + 0.3;
  const samples = 140;
  const curve = Array.from({ length: samples }, (_, index) => {
    const x = minX + ((maxX - minX) * index) / (samples - 1);
    return { x, y: predict(x) };
  });
  const ys = [...rows.map((row) => row.y), ...curve.map((point) => point.y)];
  const minY = Math.min(...ys) - 0.8;
  const maxY = Math.max(...ys) + 0.8;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label={ariaLabel}>
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x, minX, maxX)}
            cy={scaleY(row.y, minY, maxY)}
            r="4"
            fill="var(--c1)"
            fillOpacity="0.72"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <polyline
          points={curve
            .map(
              (point) =>
                `${scaleX(point.x, minX, maxX).toFixed(1)},${scaleY(point.y, minY, maxY).toFixed(1)}`,
            )
            .join(' ')}
          className={curveClass}
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          {xLabel}
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          {yLabel}
        </text>
      </svg>
    </figure>
  );
}

export function BoostingPlot({
  rows,
  model,
}: {
  rows: Array<{ x: number; y: number }>;
  model: GradientBoostingModel;
}) {
  return (
    <CurvePlot
      rows={rows}
      predict={(x) => predictGradientBoosting(model, x)}
      xLabel="输入 x"
      yLabel="目标 y"
      ariaLabel="梯度提升树样本与分段预测曲线"
    />
  );
}

export function PolynomialPlot({
  rows,
  model,
}: {
  rows: Array<{ x: number; y: number }>;
  model: PolynomialRegressionModel;
}) {
  return (
    <CurvePlot
      rows={rows}
      predict={(x) => predictPolynomialRegression(model, x)}
      xLabel="输入 x"
      yLabel="目标 y"
      ariaLabel="多项式回归样本与拟合曲线"
    />
  );
}

type PageRankPlotProps = {
  model: PageRankModel;
  selectedNode: number;
};

export function PageRankPlot({ model, selectedNode }: PageRankPlotProps) {
  const width = 560;
  const height = 400;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 138;
  const maxScore = Math.max(...model.scores, 1e-9);
  const positions = model.scores.map((_, node) => {
    const angle = -Math.PI / 2 + (node * Math.PI * 2) / model.nodeCount;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="PageRank 有向链接图与节点重要性">
        <defs>
          <marker
            id="pagerank-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
          </marker>
        </defs>
        {model.edges.map((edge, index) => {
          const source = positions[edge.from];
          const target = positions[edge.to];
          const deltaX = target.x - source.x;
          const deltaY = target.y - source.y;
          const length = Math.hypot(deltaX, deltaY) || 1;
          const sourceRadius = 10 + (model.scores[edge.from] / maxScore) * 12;
          const targetRadius = 10 + (model.scores[edge.to] / maxScore) * 12;
          const startX = source.x + (deltaX / length) * sourceRadius;
          const startY = source.y + (deltaY / length) * sourceRadius;
          const endX = target.x - (deltaX / length) * (targetRadius + 4);
          const endY = target.y - (deltaY / length) * (targetRadius + 4);
          const bend = edge.from === edge.to ? 0 : 14;
          const controlX = (startX + endX) / 2 + (-deltaY / length) * (index % 2 === 0 ? bend : -bend);
          const controlY = (startY + endY) / 2 + (deltaX / length) * (index % 2 === 0 ? bend : -bend);
          return (
            <path
              key={index}
              d={`M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`}
              className="graph-edge"
              markerEnd="url(#pagerank-arrow)"
            />
          );
        })}
        {positions.map((position, node) => {
          const nodeRadius = 10 + (model.scores[node] / maxScore) * 12;
          const selected = node === selectedNode;
          return (
            <g key={node}>
              <circle
                cx={position.x}
                cy={position.y}
                r={nodeRadius}
                className={selected ? 'graph-node graph-node-selected' : 'graph-node'}
              />
              <text
                x={position.x}
                y={position.y + 4}
                textAnchor="middle"
                className="graph-label"
              >
                {node}
              </text>
            </g>
          );
        })}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          节点大小与颜色深浅表示 PageRank 分值，箭头表示链接方向
        </text>
      </svg>
    </figure>
  );
}

export function KalmanPlot({
  rows,
  model,
}: {
  rows: KalmanRow[];
  model: KalmanModel;
}) {
  const bands = model.estimates.map((estimate) => ({
    step: estimate.step,
    low: estimate.position - 2 * estimate.positionStd,
    high: estimate.position + 2 * estimate.positionStd,
  }));
  const yValues = [
    ...rows.flatMap((row) => [row.truePosition, row.measurement]),
    ...bands.flatMap((band) => [band.low, band.high]),
  ];
  const minX = rows[0].step;
  const maxX = rows[rows.length - 1].step;
  const minY = Math.min(...yValues) - 0.6;
  const maxY = Math.max(...yValues) + 0.6;
  const upper = bands
    .map((band) => `${scaleX(band.step, minX, maxX).toFixed(1)},${scaleY(band.high, minY, maxY).toFixed(1)}`)
    .join(' ');
  const lower = [...bands]
    .reverse()
    .map((band) => `${scaleX(band.step, minX, maxX).toFixed(1)},${scaleY(band.low, minY, maxY).toFixed(1)}`)
    .join(' ');

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="卡尔曼滤波位置轨迹与置信区间">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        <polygon points={`${upper} ${lower}`} className="kalman-band" />
        <polyline
          points={rows
            .map(
              (row) =>
                `${scaleX(row.step, minX, maxX).toFixed(1)},${scaleY(row.truePosition, minY, maxY).toFixed(1)}`,
            )
            .join(' ')}
          className="kalman-true"
        />
        {rows.map((row) => (
          <circle
            key={row.step}
            cx={scaleX(row.step, minX, maxX)}
            cy={scaleY(row.measurement, minY, maxY)}
            r="3"
            className="kalman-measure"
          />
        ))}
        <polyline
          points={model.estimates
            .map(
              (estimate) =>
                `${scaleX(estimate.step, minX, maxX).toFixed(1)},${scaleY(estimate.position, minY, maxY).toFixed(1)}`,
            )
            .join(' ')}
          className="kalman-estimate"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          时间步
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          位置
        </text>
      </svg>
    </figure>
  );
}

export function Word2VecPlot({
  model,
  selectedWord,
}: {
  model: Word2VecModel;
  selectedWord: string;
}) {
  const width = 560;
  const height = 380;
  const padding = 48;
  const xs = model.embeddings.map((vector) => vector[0]);
  const ys = model.embeddings.map((vector) => vector[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const mapX = (value: number) =>
    padding + ((value - minX) / spanX) * (width - padding * 2);
  const mapY = (value: number) =>
    height - padding - ((value - minY) / spanY) * (height - padding * 2);

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Word2Vec 词向量二维分布与最近邻">
        <rect
          x={padding - 12}
          y={padding - 12}
          width={width - padding * 2 + 24}
          height={height - padding * 2 + 24}
          className="chart-bg"
        />
        {model.vocabulary.map((word, index) => {
          const vector = model.embeddings[index];
          const selected = word === selectedWord;
          return (
            <g key={word}>
              <circle
                cx={mapX(vector[0])}
                cy={mapY(vector[1])}
                r={selected ? 7 : 5}
                className={selected ? 'embedding-dot embedding-dot-selected' : 'embedding-dot'}
              />
              <text
                x={mapX(vector[0])}
                y={mapY(vector[1]) - 11}
                textAnchor="middle"
                className={
                  selected ? 'embedding-label embedding-label-selected' : 'embedding-label'
                }
              >
                {word}
              </text>
            </g>
          );
        })}
        <text x={width - padding} y={height - 14} textAnchor="end" className="chart-tick">
          维度 1
        </text>
        <text x={16} y={padding - 20} className="chart-tick">
          维度 2
        </text>
      </svg>
    </figure>
  );
}

export function GaussianProcessPlot({
  rows,
  model,
  queryX,
}: {
  rows: RegressionSample[];
  model: GaussianProcessModel;
  queryX: number;
}) {
  const minX = Math.min(...rows.map((row) => row.x)) - 0.4;
  const maxX = Math.max(...rows.map((row) => row.x)) + 0.4;
  const samples = 120;
  const curve = Array.from({ length: samples }, (_, index) => {
    const x = minX + ((maxX - minX) * index) / (samples - 1);
    const prediction = predictGaussianProcess(model, x);
    return {
      x,
      mean: prediction.mean,
      low: prediction.mean - 2 * prediction.std,
      high: prediction.mean + 2 * prediction.std,
    };
  });
  const query = predictGaussianProcess(model, queryX);
  const yValues = [
    ...rows.map((row) => row.y),
    ...curve.flatMap((point) => [point.low, point.high]),
    query.mean,
  ];
  const minY = Math.min(...yValues) - 0.3;
  const maxY = Math.max(...yValues) + 0.3;
  const upperPoints = curve
    .map((point) => `${scaleX(point.x, minX, maxX).toFixed(1)},${scaleY(point.high, minY, maxY).toFixed(1)}`)
    .join(' ');
  const lowerPoints = [...curve]
    .reverse()
    .map((point) => `${scaleX(point.x, minX, maxX).toFixed(1)},${scaleY(point.low, minY, maxY).toFixed(1)}`)
    .join(' ');

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="高斯过程回归后验均值与置信区间">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        <polygon points={`${upperPoints} ${lowerPoints}`} className="gp-band" />
        <polyline
          points={curve
            .map(
              (point) =>
                `${scaleX(point.x, minX, maxX).toFixed(1)},${scaleY(point.mean, minY, maxY).toFixed(1)}`,
            )
            .join(' ')}
          className="gp-mean"
        />
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x, minX, maxX)}
            cy={scaleY(row.y, minY, maxY)}
            r="4"
            fill="var(--c1)"
            fillOpacity="0.8"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <line
          x1={scaleX(queryX, minX, maxX)}
          y1={PADDING.top}
          x2={scaleX(queryX, minX, maxX)}
          y2={CHART_HEIGHT - PADDING.bottom}
          className="gp-query-line"
        />
        <circle
          cx={scaleX(queryX, minX, maxX)}
          cy={scaleY(query.mean, minY, maxY)}
          r="4.5"
          className="gp-query-dot"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          输入 x
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          输出 y
        </text>
      </svg>
    </figure>
  );
}

export function SpectralPlot({
  rows,
  assignments,
}: {
  rows: Array<{ x1: number; x2: number }>;
  assignments: number[];
}) {
  const xs = rows.map((row) => row.x1);
  const ys = rows.map((row) => row.x2);
  const minX = Math.min(...xs) - 0.2;
  const maxX = Math.max(...xs) + 0.2;
  const minY = Math.min(...ys) - 0.2;
  const maxY = Math.max(...ys) + 0.2;
  const clusters = Math.max(1, ...assignments.map((assignment) => assignment + 1));

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="谱聚类图切分结果与双月样本">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="4.5"
            fill={colorFor(assignments[index])}
            fillOpacity="0.85"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <g className="chart-legend">
          {Array.from({ length: clusters }, (_, cluster) => (
            <g key={cluster} transform={`translate(${PADDING.left + 8 + cluster * 72}, ${PADDING.top + 14})`}>
              <circle cx="5" cy="-4" r="4" fill={colorFor(cluster)} />
              <text x="14" y="0" className="chart-tick">
                簇 {cluster}
              </text>
            </g>
          ))}
        </g>
        <text x={CHART_WIDTH - PADDING.right} y={CHART_HEIGHT - 6} textAnchor="end" className="chart-tick">
          x1
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
      </svg>
    </figure>
  );
}

export function AnomalyPlot({
  rows,
  scores,
  threshold,
}: {
  rows: Array<{ x1: number; x2: number }>;
  scores: number[];
  threshold: number;
}) {
  const xs = rows.map((row) => row.x1);
  const ys = rows.map((row) => row.x2);
  const minX = Math.min(...xs) - 0.4;
  const maxX = Math.max(...xs) + 0.4;
  const minY = Math.min(...ys) - 0.4;
  const maxY = Math.max(...ys) + 0.4;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="孤立森林异常分数分布与判定结果">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => {
          const anomalous = scores[index] >= threshold;
          return (
            <circle
              key={index}
              cx={scaleX(row.x1, minX, maxX)}
              cy={scaleY(row.x2, minY, maxY)}
              r={anomalous ? 5 : 4}
              fill={anomalous ? 'var(--c2)' : 'var(--c1)'}
              fillOpacity={anomalous ? 0.95 : 0.55}
              stroke={anomalous ? 'var(--fg)' : 'var(--surface)'}
              strokeWidth={anomalous ? 1.4 : 1}
            />
          );
        })}
        <g className="chart-legend" transform={`translate(${PADDING.left + 8}, ${PADDING.top + 16})`}>
          <circle cx="5" cy="-4" r="4" fill="var(--c1)" fillOpacity="0.55" />
          <text x="14" y="0" className="chart-tick">
            正常
          </text>
          <circle cx="64" cy="-4" r="4" fill="var(--c2)" />
          <text x="73" y="0" className="chart-tick">
            异常（阈值 {threshold.toFixed(2)}）
          </text>
        </g>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          x2
        </text>
      </svg>
    </figure>
  );
}

export function CoefficientPlot({
  labels,
  weights,
}: {
  labels: string[];
  weights: number[];
}) {
  const width = 560;
  const height = 300;
  const padding = { left: 70, right: 70, top: 40, bottom: 34 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const maxAbs = Math.max(1e-6, ...weights.map((weight) => Math.abs(weight)));
  const zeroX = padding.left + plotWidth / 2;
  const scale = plotWidth / 2 / maxAbs;
  const rowHeight = plotHeight / Math.max(1, labels.length);

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Lasso 回归各特征系数条形图">
        <rect
          x={padding.left}
          y={padding.top}
          width={plotWidth}
          height={plotHeight}
          className="chart-bg"
        />
        <line
          x1={zeroX}
          y1={padding.top}
          x2={zeroX}
          y2={padding.top + plotHeight}
          className="coef-zero"
        />
        <text x={zeroX} y={padding.top - 12} textAnchor="middle" className="chart-tick">
          0
        </text>
        {labels.map((label, index) => {
          const weight = weights[index] ?? 0;
          const centerY = padding.top + rowHeight * index + rowHeight / 2;
          const barWidth = Math.abs(weight) * scale;
          const barX = weight >= 0 ? zeroX : zeroX - barWidth;
          const valueX = weight >= 0 ? zeroX + barWidth + 8 : zeroX - barWidth - 8;
          return (
            <g key={label}>
              <text
                x={padding.left - 12}
                y={centerY + 4}
                textAnchor="end"
                className="chart-tick"
              >
                {label}
              </text>
              <rect
                x={barX}
                y={centerY - 14}
                width={Math.max(0, barWidth)}
                height={28}
                rx="5"
                className={weight >= 0 ? 'coef-bar-positive' : 'coef-bar-negative'}
              />
              <text
                x={valueX}
                y={centerY + 4}
                textAnchor={weight >= 0 ? 'start' : 'end'}
                className="coef-value"
              >
                {weight.toFixed(3)}
              </text>
            </g>
          );
        })}
        <text x={width - 12} y={height - 10} textAnchor="end" className="chart-tick">
          原始尺度系数 β
        </text>
      </svg>
    </figure>
  );
}

export function BayesianRegressionPlot({
  model,
  queryX,
}: {
  model: BayesianRegressionModel;
  queryX: number;
}) {
  const rows = model.rows;
  const minX = Math.min(...rows.map((row) => row.x)) - 0.3;
  const maxX = Math.max(...rows.map((row) => row.x)) + 0.3;
  const stride = Math.max(1, Math.floor(model.samples.length / 60));
  const drawn = model.samples.filter((_, index) => index % stride === 0);
  const yValues = [
    ...rows.map((row) => row.y),
    ...drawn.flatMap((sample) => [
      sample.slope * minX + sample.intercept,
      sample.slope * maxX + sample.intercept,
    ]),
  ];
  const minY = Math.min(...yValues) - 0.4;
  const maxY = Math.max(...yValues) + 0.4;
  const meanLeft = model.meanSlope * minX + model.meanIntercept;
  const meanRight = model.meanSlope * maxX + model.meanIntercept;
  const query = predictBayesianRegression(model, queryX);

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="贝叶斯线性回归后验采样直线与均值回归线">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {drawn.map((sample, index) => (
          <line
            key={index}
            x1={scaleX(minX, minX, maxX)}
            y1={scaleY(sample.slope * minX + sample.intercept, minY, maxY)}
            x2={scaleX(maxX, minX, maxX)}
            y2={scaleY(sample.slope * maxX + sample.intercept, minY, maxY)}
            className="bayes-line"
          />
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x, minX, maxX)}
            cy={scaleY(row.y, minY, maxY)}
            r="4"
            fill="var(--c1)"
            fillOpacity="0.75"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <line
          x1={scaleX(minX, minX, maxX)}
          y1={scaleY(meanLeft, minY, maxY)}
          x2={scaleX(maxX, minX, maxX)}
          y2={scaleY(meanRight, minY, maxY)}
          className="bayes-mean-line"
        />
        <line
          x1={scaleX(queryX, minX, maxX)}
          y1={PADDING.top}
          x2={scaleX(queryX, minX, maxX)}
          y2={CHART_HEIGHT - PADDING.bottom}
          className="bayes-query-line"
        />
        <circle
          cx={scaleX(queryX, minX, maxX)}
          cy={scaleY(query.mean, minY, maxY)}
          r="4.5"
          className="bayes-query-dot"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          输入 x
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          目标 y
        </text>
      </svg>
    </figure>
  );
}

export function KdePlot({
  rows,
  model,
  queryX,
}: {
  rows: KdeRow[];
  model: KdeModel;
  queryX: number;
}) {
  const xs = rows.map((row) => row.x);
  const minX = Math.min(...xs) - 0.6;
  const maxX = Math.max(...xs) + 0.6;
  const bins = 20;
  const binWidth = (maxX - minX) / bins;
  const counts = new Array<number>(bins).fill(0);
  for (const value of xs) {
    const bin = Math.min(bins - 1, Math.max(0, Math.floor((value - minX) / binWidth)));
    counts[bin] += 1;
  }
  const binDensities = counts.map((count) => count / (xs.length * binWidth));
  const curve = Array.from({ length: 120 }, (_, index) => {
    const x = minX + ((maxX - minX) * index) / 119;
    return { x, density: predictKde(model, x) };
  });
  const queryDensity = predictKde(model, queryX);
  const maxDensity = Math.max(...binDensities, ...curve.map((point) => point.density)) * 1.15;
  const minY = 0;
  const maxY = maxDensity || 1;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="核密度估计直方图与连续密度曲线">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(2)}
            </text>
          </g>
        ))}
        {binDensities.map((density, index) => {
          const left = minX + index * binWidth;
          const right = left + binWidth;
          return (
            <rect
              key={index}
              x={scaleX(left, minX, maxX)}
              y={scaleY(density, minY, maxY)}
              width={Math.max(0, scaleX(right, minX, maxX) - scaleX(left, minX, maxX))}
              height={Math.max(0, scaleY(0, minY, maxY) - scaleY(density, minY, maxY))}
              className="kde-bar"
            />
          );
        })}
        <polyline
          points={curve
            .map(
              (point) =>
                `${scaleX(point.x, minX, maxX).toFixed(1)},${scaleY(point.density, minY, maxY).toFixed(1)}`,
            )
            .join(' ')}
          className="kde-curve"
        />
        <line
          x1={scaleX(queryX, minX, maxX)}
          y1={PADDING.top}
          x2={scaleX(queryX, minX, maxX)}
          y2={CHART_HEIGHT - PADDING.bottom}
          className="kde-query"
        />
        <circle
          cx={scaleX(queryX, minX, maxX)}
          cy={scaleY(queryDensity, minY, maxY)}
          r="4.5"
          className="kde-query-dot"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          样本值 x
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          密度
        </text>
      </svg>
    </figure>
  );
}

export function BanditPlot({ model }: { model: BanditModel }) {
  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const slot = innerWidth / model.armCount;
  const barWidth = Math.min(46, slot * 0.55);
  const upperBounds = model.means.map((mean, arm) => {
    const bonus =
      model.exploration *
      Math.sqrt(Math.log(Math.max(2, model.totalPulls)) / Math.max(1, model.pulls[arm]));
    return mean + bonus;
  });
  const maxValue =
    Math.max(...upperBounds, ...model.trueMeans, ...model.means) * 1.15 || 1;
  const minValue = 0;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="多臂老虎机各拉杆估计均值、UCB 上界与真实均值">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={innerWidth}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minValue, maxValue).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minValue, maxValue)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minValue, maxValue)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minValue, maxValue) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(2)}
            </text>
          </g>
        ))}
        <line
          x1={PADDING.left}
          y1={PADDING.top}
          x2={PADDING.left}
          y2={CHART_HEIGHT - PADDING.bottom}
          className="chart-axis"
        />
        {model.means.map((mean, arm) => {
          const centerX = PADDING.left + slot * (arm + 0.5);
          const upperY = scaleY(upperBounds[arm], minValue, maxValue);
          const lowerY = scaleY(mean, minValue, maxValue);
          const trueY = scaleY(model.trueMeans[arm], minValue, maxValue);
          return (
            <g key={arm}>
              <rect
                x={centerX - barWidth / 2}
                y={lowerY}
                width={barWidth}
                height={Math.max(0, scaleY(0, minValue, maxValue) - lowerY)}
                rx="5"
                className="bandit-bar"
              />
              <line
                x1={centerX}
                y1={lowerY}
                x2={centerX}
                y2={upperY}
                className="bandit-whisker"
              />
              <line
                x1={centerX - 8}
                y1={upperY}
                x2={centerX + 8}
                y2={upperY}
                className="bandit-whisker"
              />
              <line
                x1={centerX - barWidth / 2}
                y1={trueY}
                x2={centerX + barWidth / 2}
                y2={trueY}
                className="bandit-true"
              />
              <text
                x={centerX}
                y={upperY - 8}
                textAnchor="middle"
                className="bandit-value"
              >
                {mean.toFixed(2)}
              </text>
              <text
                x={centerX}
                y={CHART_HEIGHT - PADDING.bottom + 18}
                textAnchor="middle"
                className="chart-tick"
              >
                拉杆 {arm + 1}
              </text>
            </g>
          );
        })}
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          奖励
        </text>
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick chart-caption"
        >
          柱=估计均值 · 竖线=UCB 上界 · 横杠=真实均值
        </text>
      </svg>
    </figure>
  );
}

export function SequenceProbPlot({
  vocabulary,
  probabilities,
}: {
  vocabulary: string[];
  probabilities: number[];
}) {
  const width = 560;
  const height = 300;
  const padding = { left: 70, right: 70, top: 30, bottom: 30 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const rowHeight = plotHeight / Math.max(1, vocabulary.length);
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="循环神经网络下一个符号概率分布">
        <rect
          x={padding.left}
          y={padding.top}
          width={plotWidth}
          height={plotHeight}
          className="chart-bg"
        />
        {vocabulary.map((token, index) => {
          const probability = probabilities[index] ?? 0;
          const centerY = padding.top + rowHeight * index + rowHeight / 2;
          const barWidth = Math.max(0, Math.min(1, probability)) * plotWidth;
          return (
            <g key={token}>
              <text
                x={padding.left - 12}
                y={centerY + 4}
                textAnchor="end"
                className="chart-tick"
              >
                {token}
              </text>
              <rect
                x={padding.left}
                y={centerY - 11}
                width={plotWidth}
                height={22}
                rx="5"
                className="prob-track"
              />
              <rect
                x={padding.left}
                y={centerY - 11}
                width={barWidth}
                height={22}
                rx="5"
                className={index === bestIndex ? 'prob-bar prob-bar-max' : 'prob-bar'}
              />
              <text
                x={padding.left + plotWidth + 10}
                y={centerY + 4}
                textAnchor="start"
                className="coef-value"
              >
                {(probability * 100).toFixed(1)}%
              </text>
            </g>
          );
        })}
        <text x={width - 12} y={height - 10} textAnchor="end" className="chart-tick">
          下一个符号概率
        </text>
      </svg>
    </figure>
  );
}

export function AttentionPlot({
  tokens,
  weights,
  title,
}: {
  tokens: string[];
  weights: number[][];
  title: string;
}) {
  const width = 560;
  const height = 420;
  const labelSpace = 52;
  const size = Math.min(
    width - labelSpace - 24,
    height - labelSpace - 24,
  );
  const count = Math.max(1, tokens.length);
  const cell = size / count;
  const originX = labelSpace;
  const originY = labelSpace;
  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        <text x={labelSpace} y={22} className="chart-tick">
          注意力权重
        </text>
        {tokens.map((token, column) => (
          <text
            key={`column-${column}`}
            x={originX + cell * column + cell / 2}
            y={originY - 12}
            textAnchor="middle"
            className="chart-tick"
          >
            {token}
          </text>
        ))}
        {tokens.map((token, row) => (
          <g key={`row-${row}`}>
            <text
              x={originX - 12}
              y={originY + cell * row + cell / 2 + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {token}
            </text>
            {tokens.map((_, column) => {
              const weight = weights[row]?.[column] ?? 0;
              return (
                <g key={`cell-${row}-${column}`}>
                  <rect
                    x={originX + cell * column + 1}
                    y={originY + cell * row + 1}
                    width={cell - 2}
                    height={cell - 2}
                    rx="4"
                    className="chart-bg"
                  />
                  <rect
                    x={originX + cell * column + 1}
                    y={originY + cell * row + 1}
                    width={cell - 2}
                    height={cell - 2}
                    rx="4"
                    fill="var(--c1)"
                    fillOpacity={Math.min(1, Math.max(0, weight))}
                  >
                    <title>
                      {tokens[row]} → {tokens[column]}：{(weight * 100).toFixed(1)}%
                    </title>
                  </rect>
                  {weight > 0.05 && (
                    <text
                      x={originX + cell * column + cell / 2}
                      y={originY + cell * row + cell / 2 + 4}
                      textAnchor="middle"
                      className="chart-tick"
                    >
                      {(weight * 100).toFixed(0)}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        <text x={width - 16} y={height - 12} textAnchor="end" className="chart-tick chart-caption">
          行：当前符号，列：被关注的上下文符号
        </text>
      </svg>
    </figure>
  );
}

export function SomPlot({
  rows,
  model,
}: {
  rows: SomRow[];
  model: SomModel;
}) {
  const width = 560;
  const height = 380;
  const padding = 46;
  const xs = [...rows.map((row) => row.x1), ...model.neurons.map((neuron) => neuron.x1)];
  const ys = [...rows.map((row) => row.x2), ...model.neurons.map((neuron) => neuron.x2)];
  const minX = Math.min(...xs) - 0.3;
  const maxX = Math.max(...xs) + 0.3;
  const minY = Math.min(...ys) - 0.3;
  const maxY = Math.max(...ys) + 0.3;
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const mapX = (value: number) =>
    padding + ((value - minX) / spanX) * (width - padding * 2);
  const mapY = (value: number) =>
    height - padding - ((value - minY) / spanY) * (height - padding * 2);
  const neuronAt = (row: number, col: number) =>
    model.neurons[row * model.gridSize + col];

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="自组织映射神经元网格与样本拓扑分布">
        <rect
          x={padding - 12}
          y={padding - 12}
          width={width - padding * 2 + 24}
          height={height - padding * 2 + 24}
          className="chart-bg"
        />
        {model.neurons.map((neuron, index) => (
          <g key={index}>
            {neuron.col + 1 < model.gridSize && (
              <line
                x1={mapX(neuron.x1)}
                y1={mapY(neuron.x2)}
                x2={mapX(neuronAt(neuron.row, neuron.col + 1).x1)}
                y2={mapY(neuronAt(neuron.row, neuron.col + 1).x2)}
                className="som-link"
              />
            )}
            {neuron.row + 1 < model.gridSize && (
              <line
                x1={mapX(neuron.x1)}
                y1={mapY(neuron.x2)}
                x2={mapX(neuronAt(neuron.row + 1, neuron.col).x1)}
                y2={mapY(neuronAt(neuron.row + 1, neuron.col).x2)}
                className="som-link"
              />
            )}
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={mapX(row.x1)}
            cy={mapY(row.x2)}
            r="3.5"
            fill={colorFor(model.assignments[index])}
            fillOpacity="0.68"
            stroke="var(--surface)"
            strokeWidth="0.8"
          />
        ))}
        {model.neurons.map((neuron, index) => (
          <circle
            key={`neuron-${index}`}
            cx={mapX(neuron.x1)}
            cy={mapY(neuron.x2)}
            r="6"
            className="som-neuron"
          />
        ))}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          金色圆点=神经元原型 · 网格连线=拓扑邻接 · 散点=样本按最近神经元着色
        </text>
      </svg>
    </figure>
  );
}

export function BayesNetPlot() {
  const width = 560;
  const height = 380;
  const nodes = [
    { id: 'cloudy', label: '多云', x: 280, y: 62 },
    { id: 'rain', label: '下雨', x: 145, y: 195 },
    { id: 'sprinkler', label: '洒水', x: 415, y: 195 },
    { id: 'wet', label: '草地湿', x: 280, y: 318 },
  ];
  const position = (id: string) => nodes.find((node) => node.id === id)!;
  const edges: Array<[string, string]> = [
    ['cloudy', 'rain'],
    ['cloudy', 'sprinkler'],
    ['rain', 'wet'],
    ['sprinkler', 'wet'],
  ];
  const radius = 38;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="天气与草地湿润贝叶斯网络有向无环图">
        <defs>
          <marker
            id="bayesnet-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
          </marker>
        </defs>
        {edges.map(([from, to]) => {
          const source = position(from);
          const target = position(to);
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const length = Math.hypot(dx, dy) || 1;
          const startX = source.x + (dx / length) * radius;
          const startY = source.y + (dy / length) * radius;
          const endX = target.x - (dx / length) * (radius + 5);
          const endY = target.y - (dy / length) * (radius + 5);
          return (
            <line
              key={`${from}-${to}`}
              x1={startX}
              y1={startY}
              x2={endX}
              y2={endY}
              className="bn-edge"
              markerEnd="url(#bayesnet-arrow)"
            />
          );
        })}
        {nodes.map((node) => (
          <g key={node.id}>
            <circle cx={node.x} cy={node.y} r={radius} className="bn-node" />
            <text x={node.x} y={node.y + 4} textAnchor="middle" className="bn-label">
              {node.label}
            </text>
          </g>
        ))}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          有向边表示条件依赖 · 推理时对未观测变量枚举求和
        </text>
      </svg>
    </figure>
  );
}

export function CnnPlot({
  sample,
  model,
  probabilities,
  labels,
}: {
  sample: CnnRow;
  model: CnnModel;
  probabilities: number[];
  labels: string[];
}) {
  const width = 560;
  const height = 380;
  const imageCell = 22;
  const imageOriginX = 30;
  const imageOriginY = 84;
  const filterCell = 14;
  const maxFilterWeight = Math.max(
    1e-6,
    ...model.filters.flatMap((filter) => filter.flat().map((value) => Math.abs(value))),
  );
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="卷积神经网络输入图像、卷积核与类别概率">
        <text x={imageOriginX} y={58} className="chart-tick">
          输入样本 8×8
        </text>
        {Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 8 }, (__, column) => {
            const pixel = sample.pixels[row * 8 + column] === '1';
            return (
              <rect
                key={`${row}-${column}`}
                x={imageOriginX + column * imageCell}
                y={imageOriginY + row * imageCell}
                width={imageCell}
                height={imageCell}
                fill={pixel ? 'var(--accent)' : 'var(--surface-2)'}
                fillOpacity={pixel ? 0.85 : 1}
                stroke="var(--border)"
              />
            );
          }),
        )}
        <text x={250} y={46} className="chart-tick">
          学习到的 3×3 卷积核
        </text>
        {model.filters.map((filter, filterIndex) => {
          const originX = 250 + filterIndex * 72;
          return (
            <g key={filterIndex}>
              <text
                x={originX + (filterCell * 3) / 2}
                y={68}
                textAnchor="middle"
                className="chart-tick"
              >
                核 {filterIndex + 1}
              </text>
              {filter.flatMap((filterRow, row) =>
                filterRow.map((value, column) => {
                  const magnitude = Math.min(1, Math.abs(value) / maxFilterWeight);
                  return (
                    <rect
                      key={`${row}-${column}`}
                      x={originX + column * filterCell}
                      y={82 + row * filterCell}
                      width={filterCell}
                      height={filterCell}
                      fill={value >= 0 ? 'var(--accent)' : 'var(--c2)'}
                      fillOpacity={0.12 + 0.85 * magnitude}
                      stroke="var(--border)"
                    />
                  );
                }),
              )}
            </g>
          );
        })}
        <text x={250} y={148} className="chart-tick">
          输出类别概率
        </text>
        {labels.map((label, index) => {
          const probability = probabilities[index] ?? 0;
          const centerY = 176 + index * 48;
          const barWidth = Math.max(0, Math.min(1, probability)) * 240;
          return (
            <g key={label}>
              <text
                x={242}
                y={centerY + 4}
                textAnchor="end"
                className="chart-tick"
              >
                {label}
              </text>
              <rect
                x={250}
                y={centerY - 11}
                width={240}
                height={22}
                rx="5"
                className="prob-track"
              />
              <rect
                x={250}
                y={centerY - 11}
                width={barWidth}
                height={22}
                rx="5"
                className={index === bestIndex ? 'prob-bar prob-bar-max' : 'prob-bar'}
              />
              <text
                x={500}
                y={centerY + 4}
                textAnchor="start"
                className="coef-value"
              >
                {(probability * 100).toFixed(1)}%
              </text>
            </g>
          );
        })}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          金色=像素/正权重 · 蓝色=负权重 · 高亮条=预测类别
        </text>
      </svg>
    </figure>
  );
}

export function TimeSeriesPlot({
  rows,
  forecasts,
}: {
  rows: ArRow[];
  forecasts: number[];
}) {
  const lastStep = rows[rows.length - 1].step;
  const minX = rows[0].step;
  const maxX = lastStep + Math.max(1, forecasts.length);
  const values = [...rows.map((row) => row.value), ...forecasts];
  const minY = Math.min(...values) - 0.4;
  const maxY = Math.max(...values) + 0.4;
  const historyPoints = rows
    .map(
      (row) =>
        `${scaleX(row.step, minX, maxX).toFixed(1)},${scaleY(row.value, minY, maxY).toFixed(1)}`,
    )
    .join(' ');
  const forecastPoints = [
    { step: lastStep, value: rows[rows.length - 1].value },
    ...forecasts.map((value, index) => ({ step: lastStep + index + 1, value })),
  ]
    .map(
      (point) =>
        `${scaleX(point.step, minX, maxX).toFixed(1)},${scaleY(point.value, minY, maxY).toFixed(1)}`,
    )
    .join(' ');

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="自回归模型历史序列与未来多步预测">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        <line
          x1={scaleX(lastStep, minX, maxX)}
          y1={PADDING.top}
          x2={scaleX(lastStep, minX, maxX)}
          y2={CHART_HEIGHT - PADDING.bottom}
          className="series-divider"
        />
        <polyline points={historyPoints} className="series-line" />
        {forecasts.length > 0 && (
          <polyline points={forecastPoints} className="series-forecast" />
        )}
        <circle
          cx={scaleX(lastStep, minX, maxX)}
          cy={scaleY(rows[rows.length - 1].value, minY, maxY)}
          r="4"
          fill="var(--accent)"
        />
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          时间步
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          取值
        </text>
      </svg>
    </figure>
  );
}

export function HopfieldPlot({
  model,
  query,
  recovered,
  matchedIndex,
}: {
  model: HopfieldModel;
  query: number[];
  recovered: number[];
  matchedIndex: number;
}) {
  const width = 560;
  const height = 380;
  const gridSize = Math.round(Math.sqrt(model.size));
  const topCell = gridSize <= 6 ? 16 : 14;
  const topGridSize = gridSize * topCell;
  const gap = 24;
  const topStartX = (width - (topGridSize * 3 + gap * 2)) / 2;
  const topY = 78;
  const bottomCell = gridSize <= 6 ? 10 : 8;
  const bottomGridSize = gridSize * bottomCell;
  const bottomGap = 30;
  const bottomStartX =
    (width - (bottomGridSize * model.patterns.length + bottomGap * (model.patterns.length - 1))) /
    2;
  const bottomY = 242;
  const topGrids = [
    { values: query, label: '带噪输入' },
    { values: recovered, label: '迭代恢复' },
    {
      values: model.patterns[matchedIndex] ?? [],
      label: `匹配模式：${model.names[matchedIndex] ?? ''}`,
    },
  ];

  const drawGrid = (
    values: number[],
    originX: number,
    originY: number,
    cell: number,
    key: string,
  ) => (
    <g key={key}>
      {Array.from({ length: gridSize }, (_, row) =>
        Array.from({ length: gridSize }, (__, column) => {
          const value = values[row * gridSize + column] ?? -1;
          return (
            <rect
              key={`${row}-${column}`}
              x={originX + column * cell}
              y={originY + row * cell}
              width={cell}
              height={cell}
              fill={value > 0 ? 'var(--accent)' : 'var(--surface-2)'}
              fillOpacity={value > 0 ? 0.88 : 1}
              stroke="var(--border)"
            />
          );
        }),
      )}
    </g>
  );

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Hopfield 网络带噪输入、迭代恢复与存储模式">
        {topGrids.map((grid, index) => {
          const originX = topStartX + index * (topGridSize + gap);
          return (
            <g key={grid.label}>
              <text
                x={originX + topGridSize / 2}
                y={topY - 12}
                textAnchor="middle"
                className="chart-tick"
              >
                {grid.label}
              </text>
              {drawGrid(grid.values, originX, topY, topCell, `top-${index}`)}
            </g>
          );
        })}
        <text x={topStartX} y={bottomY - 16} className="chart-tick chart-caption">
          已记忆的存储模式（高亮为本次匹配）
        </text>
        {model.patterns.map((pattern, index) => {
          const originX = bottomStartX + index * (bottomGridSize + bottomGap);
          const matched = index === matchedIndex;
          return (
            <g key={index}>
              {drawGrid(pattern, originX, bottomY, bottomCell, `bottom-${index}`)}
              {matched && (
                <rect
                  x={originX - 3}
                  y={bottomY - 3}
                  width={bottomGridSize + 6}
                  height={bottomGridSize + 6}
                  fill="none"
                  stroke="var(--c2)"
                  strokeWidth="2"
                />
              )}
              <text
                x={originX + bottomGridSize / 2}
                y={bottomY + bottomGridSize + 16}
                textAnchor="middle"
                className="chart-tick"
              >
                {model.names[index]}
              </text>
            </g>
          );
        })}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          金色=1 · 深色=-1 · 迭代更新使能量下降并收敛到某个存储模式
        </text>
      </svg>
    </figure>
  );
}

export function VaePlot({
  rows,
  model,
}: {
  rows: VaeRow[];
  model: VaeModel;
}) {
  const width = 560;
  const height = 360;
  const encoded = rows.map((row) => ({
    row,
    ...encodeVae(model, row.x1, row.x2),
  }));
  const left = { x: 24, y: 48, width: 236, height: 270 };
  const right = { x: 300, y: 48, width: 236, height: 270 };
  const dataValues = encoded.flatMap((entry) => [
    entry.row.x1,
    entry.row.x2,
    entry.reconstructed[0],
    entry.reconstructed[1],
  ]);
  const minData = Math.min(...dataValues) - 0.25;
  const maxData = Math.max(...dataValues) + 0.25;
  const spanData = maxData - minData || 1;
  const mapLeftX = (value: number) =>
    left.x + ((value - minData) / spanData) * left.width;
  const mapLeftY = (value: number) =>
    left.y + left.height - ((value - minData) / spanData) * left.height;

  const muX = encoded.map((entry) => entry.mu[0]);
  const muY = encoded.map((entry) => entry.mu[1]);
  const minMuX = Math.min(...muX) - 0.25;
  const maxMuX = Math.max(...muX) + 0.25;
  const minMuY = Math.min(...muY) - 0.25;
  const maxMuY = Math.max(...muY) + 0.25;
  const spanMuX = maxMuX - minMuX || 1;
  const spanMuY = maxMuY - minMuY || 1;
  const mapRightX = (value: number) =>
    right.x + ((value - minMuX) / spanMuX) * right.width;
  const mapRightY = (value: number) =>
    right.y + right.height - ((value - minMuY) / spanMuY) * right.height;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="变分自编码器重构对比与二维隐空间分布">
        <text x={left.x} y={34} className="chart-tick chart-caption">
          重构对比（蓝=原始 · 金=重构）
        </text>
        <text x={right.x} y={34} className="chart-tick">
          隐空间均值 μ 分布
        </text>
        <rect x={left.x} y={left.y} width={left.width} height={left.height} className="chart-bg" />
        <rect x={right.x} y={right.y} width={right.width} height={right.height} className="chart-bg" />
        {encoded.map((entry, index) => (
          <line
            key={`line-${index}`}
            x1={mapLeftX(entry.row.x1)}
            y1={mapLeftY(entry.row.x2)}
            x2={mapLeftX(entry.reconstructed[0])}
            y2={mapLeftY(entry.reconstructed[1])}
            className="vae-line"
          />
        ))}
        {encoded.map((entry, index) => (
          <circle
            key={`orig-${index}`}
            cx={mapLeftX(entry.row.x1)}
            cy={mapLeftY(entry.row.x2)}
            r="3"
            fill="var(--c1)"
            fillOpacity="0.85"
          />
        ))}
        {encoded.map((entry, index) => (
          <circle
            key={`recon-${index}`}
            cx={mapLeftX(entry.reconstructed[0])}
            cy={mapLeftY(entry.reconstructed[1])}
            r="2.4"
            fill="var(--accent)"
            fillOpacity="0.85"
          />
        ))}
        {minMuX <= 0 && maxMuX >= 0 && (
          <line
            x1={mapRightX(0)}
            y1={right.y}
            x2={mapRightX(0)}
            y2={right.y + right.height}
            className="vae-axis"
          />
        )}
        {minMuY <= 0 && maxMuY >= 0 && (
          <line
            x1={right.x}
            y1={mapRightY(0)}
            x2={right.x + right.width}
            y2={mapRightY(0)}
            className="vae-axis"
          />
        )}
        {encoded.map((entry, index) => (
          <circle
            key={`mu-${index}`}
            cx={mapRightX(entry.mu[0])}
            cy={mapRightY(entry.mu[1])}
            r="3"
            fill="var(--c2)"
            fillOpacity="0.8"
          />
        ))}
        <text x={16} y={height - 12} className="chart-tick chart-caption">
          左：样本重构误差连线 · 右：编码器把样本压缩到二维隐空间
        </text>
      </svg>
    </figure>
  );
}

export function DendrogramPlot({ model }: { model: HierarchicalModel }) {
  const leafCount = model.leafCount;
  const mergeByNode = new Map(model.merges.map((merge) => [merge.nodeId, merge]));
  const parent = new Map<number, number>();
  const heightByNode = new Map<number, number>();
  for (let leaf = 0; leaf < leafCount; leaf += 1) {
    heightByNode.set(leaf, 0);
  }
  for (const merge of model.merges) {
    parent.set(merge.left, merge.nodeId);
    parent.set(merge.right, merge.nodeId);
    heightByNode.set(merge.nodeId, merge.distance);
  }
  const allNodes = [
    ...Array.from({ length: leafCount }, (_, index) => index),
    ...model.merges.map((merge) => merge.nodeId),
  ];
  const roots = allNodes.filter((node) => !parent.has(node));
  const xByNode = new Map<number, number>();
  let nextLeaf = 0;
  const layout = (node: number): number => {
    if (node < leafCount) {
      const position = nextLeaf;
      nextLeaf += 1;
      xByNode.set(node, position);
      return position;
    }
    const merge = mergeByNode.get(node);
    if (!merge) {
      xByNode.set(node, nextLeaf);
      return nextLeaf;
    }
    const leftX = layout(merge.left);
    const rightX = layout(merge.right);
    const center = (leftX + rightX) / 2;
    xByNode.set(node, center);
    return center;
  };
  for (const root of roots) {
    layout(root);
  }
  const maxDistance = Math.max(1e-6, ...model.merges.map((merge) => merge.distance));
  const totalLeaves = Math.max(1, leafCount - 1);
  const mapX = (position: number) =>
    PADDING.left +
    (position / totalLeaves) * (CHART_WIDTH - PADDING.left - PADDING.right);
  const mapY = (value: number) =>
    CHART_HEIGHT -
    PADDING.bottom -
    (value / maxDistance) * (CHART_HEIGHT - PADDING.top - PADDING.bottom);

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="凝聚层次聚类树状图">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(0, maxDistance).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={mapY(value)}
              x2={CHART_WIDTH - PADDING.right}
              y2={mapY(value)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={mapY(value) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(2)}
            </text>
          </g>
        ))}
        {model.merges.map((merge) => {
          const leftX = mapX(xByNode.get(merge.left) ?? 0);
          const rightX = mapX(xByNode.get(merge.right) ?? 0);
          const leftY = mapY(heightByNode.get(merge.left) ?? 0);
          const rightY = mapY(heightByNode.get(merge.right) ?? 0);
          const parentY = mapY(merge.distance);
          return (
            <path
              key={merge.nodeId}
              d={`M ${leftX.toFixed(1)} ${leftY.toFixed(1)} V ${parentY.toFixed(1)} H ${rightX.toFixed(1)} V ${rightY.toFixed(1)}`}
              className="dendro-line"
            />
          );
        })}
        {Array.from({ length: leafCount }, (_, leaf) => (
          <circle
            key={leaf}
            cx={mapX(xByNode.get(leaf) ?? leaf)}
            cy={mapY(0)}
            r="2.4"
            fill="var(--c1)"
          />
        ))}
        <text
          x={CHART_WIDTH - PADDING.right}
          y={CHART_HEIGHT - 6}
          textAnchor="end"
          className="chart-tick"
        >
          样本叶子
        </text>
        <text x={10} y={PADDING.top + 2} className="chart-tick">
          合并距离
        </text>
      </svg>
    </figure>
  );
}

export function TopicPlot({ model }: { model: TopicModel }) {
  const width = 560;
  const height = 360;
  const padding = { left: 64, right: 20, top: 30, bottom: 74 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const columns = Math.max(1, model.vocabulary.length);
  const rowsCount = Math.max(1, model.topics);
  const cellWidth = plotWidth / columns;
  const cellHeight = plotHeight / rowsCount;
  const maxProbability = Math.max(
    1e-6,
    ...model.topicWordDist.flat(),
  );

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="LDA 主题词分布热力图">
        <rect
          x={padding.left}
          y={padding.top}
          width={plotWidth}
          height={plotHeight}
          className="chart-bg"
        />
        {model.topicWordDist.map((distribution, topic) =>
          distribution.map((probability, word) => {
            const intensity = Math.min(1, probability / maxProbability);
            return (
              <rect
                key={`${topic}-${word}`}
                x={padding.left + word * cellWidth}
                y={padding.top + topic * cellHeight}
                width={cellWidth}
                height={cellHeight}
                fill="var(--accent)"
                fillOpacity={0.06 + 0.9 * intensity}
                stroke="var(--border)"
              />
            );
          }),
        )}
        {model.topicWordDist.map((_, topic) => (
          <text
            key={`row-${topic}`}
            x={padding.left - 10}
            y={padding.top + topic * cellHeight + cellHeight / 2 + 4}
            textAnchor="end"
            className="chart-tick"
          >
            主题 {topic + 1}
          </text>
        ))}
        {model.vocabulary.map((word, index) => (
          <text
            key={word}
            x={padding.left + index * cellWidth + cellWidth / 2}
            y={padding.top + plotHeight + 12}
            textAnchor="end"
            transform={`rotate(-45 ${padding.left + index * cellWidth + cellWidth / 2} ${padding.top + plotHeight + 12})`}
            className="topic-label"
          >
            {word}
          </text>
        ))}
        <text x={16} y={height - 10} className="chart-tick chart-caption">
          颜色越深表示在该主题下该词的条件概率 P(词 | 主题) 越高
        </text>
      </svg>
    </figure>
  );
}

export function KernelPcaPlot({
  rows,
  model,
  query,
}: {
  rows: FeatureSample[];
  model: KernelPcaModel;
  query: [number, number];
}) {
  const padding = 46;
  const width = 560;
  const height = 360;
  const xs = [...model.projections.map((projection) => projection[0]), query[0]];
  const ys = [...model.projections.map((projection) => projection[1]), query[1]];
  const minX = Math.min(...xs) - 0.4;
  const maxX = Math.max(...xs) + 0.4;
  const minY = Math.min(...ys) - 0.4;
  const maxY = Math.max(...ys) + 0.4;
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const mapX = (value: number) =>
    padding + ((value - minX) / spanX) * (width - padding * 2);
  const mapY = (value: number) =>
    height - padding - ((value - minY) / spanY) * (height - padding * 2);

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="核主成分分析二维投影与同心圆样本分布">
        <rect
          x={padding - 12}
          y={padding - 12}
          width={width - padding * 2 + 24}
          height={height - padding * 2 + 24}
          className="chart-bg"
        />
        {minX <= 0 && maxX >= 0 && (
          <line
            x1={mapX(0)}
            y1={padding - 12}
            x2={mapX(0)}
            y2={height - padding + 12}
            className="kpca-axis"
          />
        )}
        {minY <= 0 && maxY >= 0 && (
          <line
            x1={padding - 12}
            y1={mapY(0)}
            x2={width - padding + 12}
            y2={mapY(0)}
            className="kpca-axis"
          />
        )}
        {model.projections.map((projection, index) => (
          <circle
            key={index}
            cx={mapX(projection[0])}
            cy={mapY(projection[1])}
            r="4"
            fill={colorFor(rows[index]?.label ?? 0)}
            fillOpacity="0.82"
            stroke="var(--surface)"
            strokeWidth="1"
          />
        ))}
        <circle
          cx={mapX(query[0])}
          cy={mapY(query[1])}
          r="6"
          className="kpca-query"
        />
        <g className="chart-legend" transform={`translate(${padding + 4}, ${padding + 2})`}>
          <circle cx="5" cy="-4" r="4" fill={colorFor(0)} />
          <text x="14" y="0" className="chart-tick">
            类别 0
          </text>
          <circle cx="74" cy="-4" r="4" fill={colorFor(1)} />
          <text x="83" y="0" className="chart-tick">
            类别 1
          </text>
          <circle cx="154" cy="-4" r="5" className="kpca-query" />
          <text x="164" y="0" className="chart-tick">
            查询投影
          </text>
        </g>
        <text
          x={width - padding}
          y={height - 14}
          textAnchor="end"
          className="chart-tick"
        >
          第一核主成分 PC1
        </text>
        <text x={16} y={padding - 20} className="chart-tick">
          第二核主成分 PC2
        </text>
      </svg>
    </figure>
  );
}

export function LvqPlot({
  rows,
  model,
}: {
  rows: LvqRow[];
  model: LvqModel;
}) {
  const xs = [...rows.map((row) => row.x1), ...model.prototypes.map((prototype) => prototype.x1)];
  const ys = [...rows.map((row) => row.x2), ...model.prototypes.map((prototype) => prototype.x2)];
  const minX = Math.min(...xs) - 0.4;
  const maxX = Math.max(...xs) + 0.4;
  const minY = Math.min(...ys) - 0.4;
  const maxY = Math.max(...ys) + 0.4;

  return (
    <figure className="chart-figure">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label="学习矢量量化样本分布与受监督原型">
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={CHART_WIDTH - PADDING.left - PADDING.right}
          height={CHART_HEIGHT - PADDING.top - PADDING.bottom}
          className="chart-bg"
        />
        {ticks(minX, maxX).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={scaleX(value, minX, maxX)}
              y1={PADDING.top}
              x2={scaleX(value, minX, maxX)}
              y2={CHART_HEIGHT - PADDING.bottom}
              className="chart-grid"
            />
            <text
              x={scaleX(value, minX, maxX)}
              y={CHART_HEIGHT - PADDING.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {ticks(minY, maxY).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={PADDING.left}
              y1={scaleY(value, minY, maxY)}
              x2={CHART_WIDTH - PADDING.right}
              y2={scaleY(value, minY, maxY)}
              className="chart-grid"
            />
            <text
              x={PADDING.left - 10}
              y={scaleY(value, minY, maxY) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => (
          <circle
            key={index}
            cx={scaleX(row.x1, minX, maxX)}
            cy={scaleY(row.x2, minY, maxY)}
            r="3.6"
            fill={colorFor(row.label)}
            fillOpacity="0.62"
            stroke="var(--surface)"
            strokeWidth="0.8"
          />
        ))}
        {model.prototypes.map((prototype, index) => (
          <circle
            key={`prototype-${index}`}
            cx={scaleX(prototype.x1, minX, maxX)}
            cy={scaleY(prototype.x2, minY, maxY)}
            r="8"
            fill={colorFor(prototype.label)}
            fillOpacity="0.95"
            className="lvq-prototype"
          />
        ))}
        <text x={16} y={CHART_HEIGHT - 12} className="chart-tick chart-caption">
          散点=训练样本（颜色=真实类别）· 大圆=学习到的类原型
        </text>
      </svg>
    </figure>
  );
}
