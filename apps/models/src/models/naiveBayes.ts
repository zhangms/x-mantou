import type { FeatureSample } from './types';

export type NaiveBayesOptions = {
  varianceSmoothing?: number;
};

export type GaussianClassStats = {
  prior: number;
  mean: [number, number];
  variance: [number, number];
};

export type GaussianNaiveBayesModel = {
  classes: GaussianClassStats[];
  varianceSmoothing: number;
};

export type NaiveBayesPrediction = {
  label: number;
  probability: number;
  posteriors: number[];
};

export function trainGaussianNaiveBayes(
  samples: FeatureSample[],
  options: NaiveBayesOptions = {},
): GaussianNaiveBayesModel {
  const varianceSmoothing = options.varianceSmoothing ?? 0.2;
  const classCount = Math.max(...samples.map((sample) => sample.label)) + 1;
  const groups = Array.from({ length: classCount }, () => [] as FeatureSample[]);
  for (const sample of samples) {
    groups[sample.label].push(sample);
  }
  const classes = groups.map((group) => {
    const count = group.length || 1;
    const meanX = group.reduce((sum, sample) => sum + sample.x1, 0) / count;
    const meanY = group.reduce((sum, sample) => sum + sample.x2, 0) / count;
    const varianceX =
      group.reduce((sum, sample) => sum + (sample.x1 - meanX) ** 2, 0) / count +
      varianceSmoothing;
    const varianceY =
      group.reduce((sum, sample) => sum + (sample.x2 - meanY) ** 2, 0) / count +
      varianceSmoothing;
    return {
      prior: group.length / samples.length,
      mean: [meanX, meanY] as [number, number],
      variance: [varianceX, varianceY] as [number, number],
    };
  });
  return { classes, varianceSmoothing };
}

const gaussianLogDensity = (value: number, mean: number, variance: number): number =>
  -0.5 * Math.log(2 * Math.PI * variance) - ((value - mean) ** 2) / (2 * variance);

export function predictGaussianNaiveBayes(
  model: GaussianNaiveBayesModel,
  x1: number,
  x2: number,
): NaiveBayesPrediction {
  const logScores = model.classes.map(
    (stats) =>
      Math.log(stats.prior + 1e-12) +
      gaussianLogDensity(x1, stats.mean[0], stats.variance[0]) +
      gaussianLogDensity(x2, stats.mean[1], stats.variance[1]),
  );
  const maxScore = Math.max(...logScores);
  const exps = logScores.map((score) => Math.exp(score - maxScore));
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
  };
}
