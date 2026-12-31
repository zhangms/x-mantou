import type { FeatureSample } from './types';

export type KnnOptions = {
  k?: number;
};

export type KnnModel = {
  k: number;
  samples: FeatureSample[];
  classCount: number;
};

export type KnnPrediction = {
  label: number;
  confidence: number;
  neighborLabels: number[];
  neighborDistances: number[];
};

export function trainKnn(
  samples: FeatureSample[],
  options: KnnOptions = {},
): KnnModel {
  const requested = options.k ?? 5;
  const k = Math.min(samples.length, Math.max(1, Math.round(requested)));
  const classCount = Math.max(...samples.map((sample) => sample.label)) + 1;
  return {
    k,
    samples: samples.map((sample) => ({ ...sample })),
    classCount,
  };
}

export function predictKnn(model: KnnModel, x1: number, x2: number): KnnPrediction {
  const ranked = model.samples
    .map((sample) => ({
      label: sample.label,
      distance: Math.hypot(sample.x1 - x1, sample.x2 - x2),
    }))
    .sort((a, b) => a.distance - b.distance);
  const neighbors = ranked.slice(0, model.k);
  const votes = new Array<number>(model.classCount).fill(0);
  for (const neighbor of neighbors) {
    votes[neighbor.label] += 1;
  }
  let label = 0;
  for (let index = 1; index < votes.length; index += 1) {
    if (votes[index] > votes[label]) {
      label = index;
    }
  }
  return {
    label,
    confidence: neighbors.length === 0 ? 0 : votes[label] / neighbors.length,
    neighborLabels: neighbors.map((neighbor) => neighbor.label),
    neighborDistances: neighbors.map((neighbor) => neighbor.distance),
  };
}
