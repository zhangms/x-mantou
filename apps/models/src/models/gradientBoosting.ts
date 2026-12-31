import type { LossPoint } from './types';

export type BoostingSample = {
  x: number;
  y: number;
};

export type RegressionTreeNode = {
  value: number;
  threshold?: number;
  left?: RegressionTreeNode;
  right?: RegressionTreeNode;
};

export type GradientBoostingOptions = {
  trees?: number;
  maxDepth?: number;
  learningRate?: number;
  minSamplesLeaf?: number;
};

export type GradientBoostingModel = {
  base: number;
  trees: RegressionTreeNode[];
  learningRate: number;
  maxDepth: number;
  minSamplesLeaf: number;
  treeCount: number;
  history: LossPoint[];
};

const meanSquaredError = (predictions: number[], targets: number[]): number => {
  let total = 0;
  for (let index = 0; index < targets.length; index += 1) {
    const error = predictions[index] - targets[index];
    total += error * error;
  }
  return total / targets.length;
};

const splitError = (
  xs: number[],
  residuals: number[],
  threshold: number,
  minSamplesLeaf: number,
): { error: number; leftSum: number; rightSum: number; leftCount: number; rightCount: number } | null => {
  let leftSum = 0;
  let leftCount = 0;
  let rightSum = 0;
  let rightCount = 0;
  for (let index = 0; index < xs.length; index += 1) {
    if (xs[index] <= threshold) {
      leftSum += residuals[index];
      leftCount += 1;
    } else {
      rightSum += residuals[index];
      rightCount += 1;
    }
  }
  if (leftCount < minSamplesLeaf || rightCount < minSamplesLeaf) {
    return null;
  }
  let error = 0;
  const leftMean = leftSum / leftCount;
  const rightMean = rightSum / rightCount;
  for (let index = 0; index < xs.length; index += 1) {
    const prediction = xs[index] <= threshold ? leftMean : rightMean;
    error += (residuals[index] - prediction) ** 2;
  }
  return { error, leftSum, rightSum, leftCount, rightCount };
};

const buildRegressionTree = (
  xs: number[],
  residuals: number[],
  depth: number,
  maxDepth: number,
  minSamplesLeaf: number,
): RegressionTreeNode => {
  const value = residuals.reduce((sum, residual) => sum + residual, 0) / residuals.length;
  if (depth >= maxDepth || xs.length < minSamplesLeaf * 2) {
    return { value };
  }
  const sortedUnique = [...new Set(xs)].sort((a, b) => a - b);
  let bestThreshold: number | undefined;
  let bestError = Number.POSITIVE_INFINITY;
  for (let index = 0; index < sortedUnique.length - 1; index += 1) {
    const threshold = (sortedUnique[index] + sortedUnique[index + 1]) / 2;
    const candidate = splitError(xs, residuals, threshold, minSamplesLeaf);
    if (candidate && candidate.error < bestError) {
      bestError = candidate.error;
      bestThreshold = threshold;
    }
  }
  if (bestThreshold === undefined) {
    return { value };
  }
  const leftXs: number[] = [];
  const leftResiduals: number[] = [];
  const rightXs: number[] = [];
  const rightResiduals: number[] = [];
  for (let index = 0; index < xs.length; index += 1) {
    if (xs[index] <= bestThreshold) {
      leftXs.push(xs[index]);
      leftResiduals.push(residuals[index]);
    } else {
      rightXs.push(xs[index]);
      rightResiduals.push(residuals[index]);
    }
  }
  return {
    value,
    threshold: bestThreshold,
    left: buildRegressionTree(leftXs, leftResiduals, depth + 1, maxDepth, minSamplesLeaf),
    right: buildRegressionTree(rightXs, rightResiduals, depth + 1, maxDepth, minSamplesLeaf),
  };
};

const predictTree = (node: RegressionTreeNode, x: number): number => {
  if (node.threshold === undefined || !node.left || !node.right) {
    return node.value;
  }
  return x <= node.threshold ? predictTree(node.left, x) : predictTree(node.right, x);
};

export function trainGradientBoosting(
  samples: BoostingSample[],
  options: GradientBoostingOptions = {},
): GradientBoostingModel {
  const treeCount = Math.max(1, Math.round(options.trees ?? 40));
  const maxDepth = Math.max(1, Math.round(options.maxDepth ?? 3));
  const learningRate = options.learningRate ?? 0.15;
  const minSamplesLeaf = Math.max(1, Math.round(options.minSamplesLeaf ?? 4));
  const base = samples.reduce((sum, sample) => sum + sample.y, 0) / samples.length;
  const xs = samples.map((sample) => sample.x);
  const targets = samples.map((sample) => sample.y);
  const predictions = new Array<number>(samples.length).fill(base);
  const trees: RegressionTreeNode[] = [];
  const history: LossPoint[] = [];

  for (let iteration = 1; iteration <= treeCount; iteration += 1) {
    const residuals = targets.map((target, index) => target - predictions[index]);
    const tree = buildRegressionTree(xs, residuals, 0, maxDepth, minSamplesLeaf);
    trees.push(tree);
    for (let index = 0; index < samples.length; index += 1) {
      predictions[index] += learningRate * predictTree(tree, xs[index]);
    }
    history.push({ epoch: iteration, loss: meanSquaredError(predictions, targets) });
  }

  return {
    base,
    trees,
    learningRate,
    maxDepth,
    minSamplesLeaf,
    treeCount,
    history,
  };
}

export function predictGradientBoosting(
  model: GradientBoostingModel,
  x: number,
): number {
  let prediction = model.base;
  for (const tree of model.trees) {
    prediction += model.learningRate * predictTree(tree, x);
  }
  return prediction;
}
