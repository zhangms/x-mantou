import type { FeatureSample, LossPoint } from './types';
import {
  predictDecisionTree,
  trainDecisionTree,
  type DecisionTreeModel,
} from './decisionTree';

export type RandomForestOptions = {
  trees?: number;
  maxDepth?: number;
  minSamplesSplit?: number;
  seed?: number;
};

export type RandomForestModel = {
  trees: DecisionTreeModel[];
  treeCount: number;
  maxDepth: number;
  minSamplesSplit: number;
  oobAccuracy: number;
  history: LossPoint[];
};

export type RandomForestPrediction = {
  label: number;
  confidence: number;
  votes: number[];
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

export function trainRandomForest(
  samples: FeatureSample[],
  options: RandomForestOptions = {},
): RandomForestModel {
  const treeCount = Math.max(1, Math.round(options.trees ?? 7));
  const maxDepth = options.maxDepth ?? 5;
  const minSamplesSplit = options.minSamplesSplit ?? 4;
  const random = createRandom(options.seed ?? 77);
  const trees: DecisionTreeModel[] = [];
  const history: LossPoint[] = [];
  let oobCorrectTotal = 0;
  let oobTotal = 0;

  for (let treeIndex = 1; treeIndex <= treeCount; treeIndex += 1) {
    const bootstrap: FeatureSample[] = [];
    const inBag = new Set<number>();
    for (let index = 0; index < samples.length; index += 1) {
      const picked = Math.floor(random() * samples.length);
      bootstrap.push(samples[picked]);
      inBag.add(picked);
    }
    const tree = trainDecisionTree(bootstrap, { maxDepth, minSamplesSplit });
    trees.push(tree);

    let oobCorrect = 0;
    let oobCount = 0;
    for (let index = 0; index < samples.length; index += 1) {
      if (inBag.has(index)) {
        continue;
      }
      oobCount += 1;
      if (predictDecisionTree(tree, samples[index].x1, samples[index].x2).label === samples[index].label) {
        oobCorrect += 1;
      }
    }
    oobCorrectTotal += oobCorrect;
    oobTotal += oobCount;
    const treeOobAccuracy = oobCount === 0 ? 1 : oobCorrect / oobCount;
    history.push({ epoch: treeIndex, loss: 1 - treeOobAccuracy });
  }

  return {
    trees,
    treeCount,
    maxDepth,
    minSamplesSplit,
    oobAccuracy: oobTotal === 0 ? 1 : oobCorrectTotal / oobTotal,
    history,
  };
}

export function predictRandomForest(
  model: RandomForestModel,
  x1: number,
  x2: number,
): RandomForestPrediction {
  const classCount = Math.max(...model.trees.map((tree) => tree.classCount));
  const votes = new Array<number>(classCount).fill(0);
  for (const tree of model.trees) {
    votes[predictDecisionTree(tree, x1, x2).label] += 1;
  }
  let label = 0;
  for (let index = 1; index < votes.length; index += 1) {
    if (votes[index] > votes[label]) {
      label = index;
    }
  }
  return {
    label,
    confidence: model.trees.length === 0 ? 0 : votes[label] / model.trees.length,
    votes,
  };
}
