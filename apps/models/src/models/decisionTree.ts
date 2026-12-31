import type { FeatureSample } from './types';

export type DecisionTreeOptions = {
  maxDepth?: number;
  minSamplesSplit?: number;
};

export type DecisionTreeNode = {
  samples: number;
  impurity: number;
  counts: number[];
  label: number;
  feature?: 0 | 1;
  threshold?: number;
  left?: DecisionTreeNode;
  right?: DecisionTreeNode;
};

export type DecisionTreeModel = {
  root: DecisionTreeNode;
  classCount: number;
  maxDepth: number;
  minSamplesSplit: number;
  nodeCount: number;
};

export type DecisionTreePrediction = {
  label: number;
  confidence: number;
  path: string[];
};

const gini = (counts: number[], total: number): number => {
  if (total === 0) {
    return 0;
  }
  let impurity = 1;
  for (const count of counts) {
    const probability = count / total;
    impurity -= probability * probability;
  }
  return impurity;
};

const countLabels = (samples: FeatureSample[], classCount: number): number[] => {
  const counts = new Array<number>(classCount).fill(0);
  for (const sample of samples) {
    counts[sample.label] += 1;
  }
  return counts;
};

const majority = (counts: number[]): number => {
  let label = 0;
  for (let index = 1; index < counts.length; index += 1) {
    if (counts[index] > counts[label]) {
      label = index;
    }
  }
  return label;
};

type Split = {
  feature: 0 | 1;
  threshold: number;
  impurity: number;
};

const findBestSplit = (
  samples: FeatureSample[],
  classCount: number,
): Split | null => {
  let best: Split | null = null;
  for (const feature of [0, 1] as const) {
    const values = samples
      .map((sample) => (feature === 0 ? sample.x1 : sample.x2))
      .sort((a, b) => a - b);
    const thresholds: number[] = [];
    for (let index = 0; index < values.length - 1; index += 1) {
      if (values[index] !== values[index + 1]) {
        thresholds.push((values[index] + values[index + 1]) / 2);
      }
    }
    for (const threshold of thresholds) {
      const left: FeatureSample[] = [];
      const right: FeatureSample[] = [];
      for (const sample of samples) {
        const value = feature === 0 ? sample.x1 : sample.x2;
        if (value <= threshold) {
          left.push(sample);
        } else {
          right.push(sample);
        }
      }
      if (left.length === 0 || right.length === 0) {
        continue;
      }
      const leftCounts = countLabels(left, classCount);
      const rightCounts = countLabels(right, classCount);
      const impurity =
        (left.length * gini(leftCounts, left.length) +
          right.length * gini(rightCounts, right.length)) /
        samples.length;
      if (best === null || impurity < best.impurity) {
        best = { feature, threshold, impurity };
      }
    }
  }
  return best;
};

type BuildState = {
  classCount: number;
  maxDepth: number;
  minSamplesSplit: number;
  nodeCount: number;
};

const buildNode = (
  samples: FeatureSample[],
  depth: number,
  state: BuildState,
): DecisionTreeNode => {
  state.nodeCount += 1;
  const counts = countLabels(samples, state.classCount);
  const impurity = gini(counts, samples.length);
  const label = majority(counts);
  const base = { samples: samples.length, impurity, counts, label };
  if (
    depth >= state.maxDepth ||
    samples.length < state.minSamplesSplit ||
    impurity === 0
  ) {
    return base;
  }
  const split = findBestSplit(samples, state.classCount);
  if (split === null || split.impurity >= impurity - 1e-9) {
    return base;
  }
  const leftSamples: FeatureSample[] = [];
  const rightSamples: FeatureSample[] = [];
  for (const sample of samples) {
    const value = split.feature === 0 ? sample.x1 : sample.x2;
    if (value <= split.threshold) {
      leftSamples.push(sample);
    } else {
      rightSamples.push(sample);
    }
  }
  return {
    ...base,
    feature: split.feature,
    threshold: split.threshold,
    left: buildNode(leftSamples, depth + 1, state),
    right: buildNode(rightSamples, depth + 1, state),
  };
};

export function trainDecisionTree(
  samples: FeatureSample[],
  options: DecisionTreeOptions = {},
): DecisionTreeModel {
  const classCount = Math.max(...samples.map((sample) => sample.label)) + 1;
  const maxDepth = options.maxDepth ?? 4;
  const minSamplesSplit = options.minSamplesSplit ?? 5;
  const state: BuildState = {
    classCount,
    maxDepth,
    minSamplesSplit,
    nodeCount: 0,
  };
  const root = buildNode(samples, 0, state);
  return {
    root,
    classCount,
    maxDepth,
    minSamplesSplit,
    nodeCount: state.nodeCount,
  };
}

export function predictDecisionTree(
  model: DecisionTreeModel,
  x1: number,
  x2: number,
): DecisionTreePrediction {
  let node = model.root;
  const path: string[] = [];
  while (node.left && node.right && node.feature !== undefined && node.threshold !== undefined) {
    const featureName = node.feature === 0 ? 'x1' : 'x2';
    const value = node.feature === 0 ? x1 : x2;
    if (value <= node.threshold) {
      path.push(`${featureName} <= ${node.threshold.toFixed(2)}`);
      node = node.left;
    } else {
      path.push(`${featureName} > ${node.threshold.toFixed(2)}`);
      node = node.right;
    }
  }
  return {
    label: node.label,
    confidence: node.samples === 0 ? 0 : node.counts[node.label] / node.samples,
    path,
  };
}
