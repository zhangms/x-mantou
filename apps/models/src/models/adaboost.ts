import type { LossPoint } from './types';

export type AdaBoostRow = {
  x1: number;
  x2: number;
  label: number;
};

export type AdaBoostOptions = {
  rounds?: number;
};

export type AdaBoostStump = {
  feature: 0 | 1;
  threshold: number;
  polarity: 1 | -1;
  alpha: number;
  weightedError: number;
};

export type AdaBoostModel = {
  stumps: AdaBoostStump[];
  rounds: number;
  trainingAccuracy: number;
  history: LossPoint[];
};

export type AdaBoostPrediction = {
  label: number;
  score: number;
  confidence: number;
};

const stumpValue = (stump: AdaBoostStump, x1: number, x2: number): number =>
  (stump.feature === 0 ? x1 : x2) <= stump.threshold ? stump.polarity : -stump.polarity;

export function trainAdaBoost(
  rows: AdaBoostRow[],
  options: AdaBoostOptions = {},
): AdaBoostModel {
  const maxRounds = Math.max(1, Math.round(options.rounds ?? 30));
  const targets = rows.map((row) => (row.label === 1 ? 1 : -1));
  const weights = new Array<number>(rows.length).fill(1 / Math.max(1, rows.length));
  const stumps: AdaBoostStump[] = [];
  const history: LossPoint[] = [];

  for (let round = 1; round <= maxRounds; round += 1) {
    let best: AdaBoostStump | null = null;
    for (const feature of [0, 1] as const) {
      const values = rows.map((row) => (feature === 0 ? row.x1 : row.x2));
      const sorted = [...new Set(values)].sort((left, right) => left - right);
      const thresholds: number[] = [];
      for (let index = 0; index < sorted.length - 1; index += 1) {
        thresholds.push((sorted[index] + sorted[index + 1]) / 2);
      }
      if (thresholds.length === 0) {
        thresholds.push(sorted[0] ?? 0);
      }
      for (const threshold of thresholds) {
        let errorPositive = 0;
        for (let index = 0; index < rows.length; index += 1) {
          const prediction = values[index] <= threshold ? 1 : -1;
          if (prediction !== targets[index]) {
            errorPositive += weights[index];
          }
        }
        const errorNegative = 1 - errorPositive;
        const polarity: 1 | -1 = errorPositive <= errorNegative ? 1 : -1;
        const error = polarity === 1 ? errorPositive : errorNegative;
        if (!best || error < best.weightedError) {
          best = {
            feature,
            threshold,
            polarity,
            alpha: 0,
            weightedError: error,
          };
        }
      }
    }
    if (!best || best.weightedError >= 0.5 - 1e-9) {
      break;
    }
    const clippedError = Math.min(1 - 1e-6, Math.max(1e-6, best.weightedError));
    best.alpha = 0.5 * Math.log((1 - clippedError) / clippedError);
    stumps.push(best);

    let weightSum = 0;
    for (let index = 0; index < rows.length; index += 1) {
      const prediction = stumpValue(best, rows[index].x1, rows[index].x2);
      weights[index] *= Math.exp(-best.alpha * targets[index] * prediction);
      weightSum += weights[index];
    }
    for (let index = 0; index < weights.length; index += 1) {
      weights[index] /= weightSum || 1;
    }

    let incorrect = 0;
    for (let index = 0; index < rows.length; index += 1) {
      const score = stumps.reduce(
        (sum, stump) =>
          sum + stump.alpha * stumpValue(stump, rows[index].x1, rows[index].x2),
        0,
      );
      const predicted = score >= 0 ? 1 : -1;
      if (predicted !== targets[index]) {
        incorrect += 1;
      }
    }
    history.push({ epoch: round, loss: incorrect / Math.max(1, rows.length) });
    if (best.weightedError < 1e-9) {
      break;
    }
  }

  const model: AdaBoostModel = {
    stumps,
    rounds: stumps.length,
    trainingAccuracy: 0,
    history,
  };
  let correct = 0;
  for (const row of rows) {
    if (predictAdaBoost(model, row.x1, row.x2).label === row.label) {
      correct += 1;
    }
  }
  model.trainingAccuracy = rows.length === 0 ? 0 : correct / rows.length;
  return model;
}

export function predictAdaBoost(
  model: AdaBoostModel,
  x1: number,
  x2: number,
): AdaBoostPrediction {
  let score = 0;
  let totalAlpha = 0;
  for (const stump of model.stumps) {
    score += stump.alpha * stumpValue(stump, x1, x2);
    totalAlpha += stump.alpha;
  }
  return {
    label: score >= 0 ? 1 : 0,
    score,
    confidence: totalAlpha <= 0 ? 0 : Math.min(1, Math.abs(score) / totalAlpha),
  };
}
