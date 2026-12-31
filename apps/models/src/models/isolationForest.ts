import type { FeatureSample } from './types';

export type IsolationForestOptions = {
  trees?: number;
  sampleSize?: number;
  threshold?: number;
  seed?: number;
};

export type IsolationTreeNode = {
  size: number;
  feature?: 0 | 1;
  threshold?: number;
  left?: IsolationTreeNode;
  right?: IsolationTreeNode;
};

export type IsolationForestModel = {
  trees: IsolationTreeNode[];
  treeCount: number;
  sampleSize: number;
  threshold: number;
  scores: number[];
};

export type IsolationPrediction = {
  score: number;
  anomaly: boolean;
};

const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return (): number => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const harmonic = (value: number): number => Math.log(value) + 0.5772156649;

const averagePathLength = (size: number): number => {
  if (size <= 1) {
    return 0;
  }
  if (size === 2) {
    return 1;
  }
  return 2 * harmonic(size - 1) - (2 * (size - 1)) / size;
};

const buildTree = (
  samples: FeatureSample[],
  depth: number,
  maxDepth: number,
  random: () => number,
): IsolationTreeNode => {
  if (samples.length <= 1 || depth >= maxDepth) {
    return { size: samples.length };
  }
  const feature: 0 | 1 = random() < 0.5 ? 0 : 1;
  const values = samples.map((sample) => (feature === 0 ? sample.x1 : sample.x2));
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  if (maximum - minimum < 1e-9) {
    return { size: samples.length };
  }
  const threshold = minimum + random() * (maximum - minimum);
  const left: FeatureSample[] = [];
  const right: FeatureSample[] = [];
  for (let index = 0; index < samples.length; index += 1) {
    if (values[index] <= threshold) {
      left.push(samples[index]);
    } else {
      right.push(samples[index]);
    }
  }
  if (left.length === 0 || right.length === 0) {
    return { size: samples.length };
  }
  return {
    size: samples.length,
    feature,
    threshold,
    left: buildTree(left, depth + 1, maxDepth, random),
    right: buildTree(right, depth + 1, maxDepth, random),
  };
};

const pathLength = (node: IsolationTreeNode, x1: number, x2: number): number => {
  const value = node.feature === 0 ? x1 : x2;
  if (
    node.feature === undefined ||
    node.threshold === undefined ||
    !node.left ||
    !node.right
  ) {
    return averagePathLength(node.size);
  }
  return 1 + pathLength(value <= node.threshold ? node.left : node.right, x1, x2);
};

const forestScore = (
  model: Pick<IsolationForestModel, 'trees' | 'sampleSize'>,
  x1: number,
  x2: number,
): number => {
  const normalization = Math.max(1e-9, averagePathLength(model.sampleSize));
  let total = 0;
  for (const tree of model.trees) {
    total += pathLength(tree, x1, x2);
  }
  const normalizedPath = total / model.trees.length / normalization;
  return Math.pow(2, -normalizedPath);
};

export function trainIsolationForest(
  samples: FeatureSample[],
  options: IsolationForestOptions = {},
): IsolationForestModel {
  const random = createRandom(options.seed ?? 31);
  const treeCount = Math.max(1, Math.round(options.trees ?? 24));
  const sampleSize = Math.min(
    samples.length,
    Math.max(2, Math.round(options.sampleSize ?? 16)),
  );
  const threshold = Math.min(0.95, Math.max(0.3, options.threshold ?? 0.6));
  const maxDepth = Math.ceil(Math.log2(sampleSize));
  const trees: IsolationTreeNode[] = [];
  for (let tree = 0; tree < treeCount; tree += 1) {
    const subset: FeatureSample[] = [];
    for (let index = 0; index < sampleSize; index += 1) {
      subset.push(samples[Math.floor(random() * samples.length)]);
    }
    trees.push(buildTree(subset, 0, maxDepth, random));
  }
  const model: IsolationForestModel = {
    trees,
    treeCount,
    sampleSize,
    threshold,
    scores: [],
  };
  model.scores = samples.map((sample) => forestScore(model, sample.x1, sample.x2));
  return model;
}

export function predictIsolationForest(
  model: IsolationForestModel,
  x1: number,
  x2: number,
): IsolationPrediction {
  const score = forestScore(model, x1, x2);
  return {
    score,
    anomaly: score >= model.threshold,
  };
}
