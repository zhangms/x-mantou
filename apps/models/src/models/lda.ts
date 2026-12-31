import type { FeatureSample } from './types';

export type LdaClassStats = {
  label: number;
  prior: number;
  mean: [number, number];
  weights: [number, number];
  intercept: number;
};

export type LdaModel = {
  classes: LdaClassStats[];
  covariance: [[number, number], [number, number]];
  inverseCovariance: [[number, number], [number, number]];
};

export type LdaPrediction = {
  label: number;
  probability: number;
  posteriors: number[];
  scores: number[];
};

export function trainLda(samples: FeatureSample[]): LdaModel {
  const classCount = Math.max(...samples.map((sample) => sample.label)) + 1;
  const groups = Array.from({ length: classCount }, () => [] as FeatureSample[]);
  for (const sample of samples) {
    groups[sample.label].push(sample);
  }
  const means = groups.map((group) => {
    const count = group.length || 1;
    return [
      group.reduce((sum, sample) => sum + sample.x1, 0) / count,
      group.reduce((sum, sample) => sum + sample.x2, 0) / count,
    ] as [number, number];
  });

  let covarianceXX = 0;
  let covarianceXY = 0;
  let covarianceYY = 0;
  for (let label = 0; label < classCount; label += 1) {
    const mean = means[label];
    for (const sample of groups[label]) {
      const dx = sample.x1 - mean[0];
      const dy = sample.x2 - mean[1];
      covarianceXX += dx * dx;
      covarianceXY += dx * dy;
      covarianceYY += dy * dy;
    }
  }
  const count = samples.length || 1;
  covarianceXX = covarianceXX / count + 1e-4;
  covarianceXY /= count;
  covarianceYY = covarianceYY / count + 1e-4;
  const determinant = covarianceXX * covarianceYY - covarianceXY * covarianceXY;
  const inverseCovariance: [[number, number], [number, number]] = [
    [covarianceYY / determinant, -covarianceXY / determinant],
    [-covarianceXY / determinant, covarianceXX / determinant],
  ];

  const classes = groups.map((group, label) => {
    const mean = means[label];
    const weights: [number, number] = [
      inverseCovariance[0][0] * mean[0] + inverseCovariance[0][1] * mean[1],
      inverseCovariance[1][0] * mean[0] + inverseCovariance[1][1] * mean[1],
    ];
    const quadratic = mean[0] * weights[0] + mean[1] * weights[1];
    return {
      label,
      prior: group.length / samples.length,
      mean,
      weights,
      intercept: -0.5 * quadratic + Math.log((group.length || 1) / samples.length),
    };
  });

  return {
    classes,
    covariance: [
      [covarianceXX, covarianceXY],
      [covarianceXY, covarianceYY],
    ],
    inverseCovariance,
  };
}

export function predictLda(model: LdaModel, x1: number, x2: number): LdaPrediction {
  const scores = model.classes.map(
    (stats) => stats.weights[0] * x1 + stats.weights[1] * x2 + stats.intercept,
  );
  const maxScore = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - maxScore));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  const posteriors = exps.map((value) => value / total);
  let label = 0;
  for (let index = 1; index < posteriors.length; index += 1) {
    if (posteriors[index] > posteriors[label]) {
      label = index;
    }
  }
  return {
    label,
    probability: posteriors[label],
    posteriors,
    scores,
  };
}
