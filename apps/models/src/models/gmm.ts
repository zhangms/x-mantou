import type { FeatureSample, LossPoint } from './types';

export type GmmOptions = {
  clusters?: number;
  maxIterations?: number;
  seed?: number;
  varianceFloor?: number;
};

export type GmmComponent = {
  weight: number;
  mean: [number, number];
  covariance: [[number, number], [number, number]];
};

export type GaussianMixtureModel = {
  components: GmmComponent[];
  assignments: number[];
  history: LossPoint[];
  iterations: number;
};

export type GmmPrediction = {
  cluster: number;
  probability: number;
  posteriors: number[];
};

const determinantAndInverse = (
  covariance: [[number, number], [number, number]],
  floor: number,
): { determinant: number; sumXX: number; sumXY: number; sumYY: number } => {
  const sumXX = covariance[0][0] + floor;
  const sumXY = covariance[0][1];
  const sumYY = covariance[1][1] + floor;
  const determinant = Math.max(floor, sumXX * sumYY - sumXY * sumXY);
  return { determinant, sumXX, sumXY, sumYY };
};

const componentDensity = (
  x1: number,
  x2: number,
  component: GmmComponent,
  floor: number,
): number => {
  const { determinant, sumXX, sumXY, sumYY } = determinantAndInverse(component.covariance, floor);
  const dx = x1 - component.mean[0];
  const dy = x2 - component.mean[1];
  const quadratic = (dx * dx * sumYY - 2 * dx * dy * sumXY + dy * dy * sumXX) / determinant;
  return (component.weight * Math.exp(-0.5 * quadratic)) / (2 * Math.PI * Math.sqrt(determinant));
};

const posteriorFor = (
  components: GmmComponent[],
  x1: number,
  x2: number,
  floor: number,
): number[] => {
  const densities = components.map((component) => componentDensity(x1, x2, component, floor));
  const total = densities.reduce((sum, value) => sum + value, 0) || 1;
  return densities.map((value) => value / total);
};

export function trainGaussianMixture(
  samples: FeatureSample[],
  options: GmmOptions = {},
): GaussianMixtureModel {
  const clusters = Math.max(1, Math.round(options.clusters ?? 3));
  const maxIterations = Math.max(1, Math.round(options.maxIterations ?? 60));
  const floor = options.varianceFloor ?? 1e-3;
  const means: Array<[number, number]> = [];
  const seedIndex = options.seed ?? 0;
  means.push([
    samples[seedIndex % samples.length].x1,
    samples[seedIndex % samples.length].x2,
  ]);
  while (means.length < clusters) {
    let farthest = samples[0];
    let farthestDistance = -1;
    for (const sample of samples) {
      const distance = Math.min(
        ...means.map((mean) => (sample.x1 - mean[0]) ** 2 + (sample.x2 - mean[1]) ** 2),
      );
      if (distance > farthestDistance) {
        farthestDistance = distance;
        farthest = sample;
      }
    }
    means.push([farthest.x1, farthest.x2]);
  }

  const components: GmmComponent[] = means.map((mean) => ({
    weight: 1 / clusters,
    mean,
    covariance: [
      [1, 0],
      [0, 1],
    ],
  }));
  const counts = new Array<number>(clusters).fill(0);
  for (const sample of samples) {
    counts[
      components.reduce(
        (best, component, index) =>
          (sample.x1 - component.mean[0]) ** 2 + (sample.x2 - component.mean[1]) ** 2 <
          (sample.x1 - components[best].mean[0]) ** 2 +
            (sample.x2 - components[best].mean[1]) ** 2
            ? index
            : best,
        0,
      )
    ] += 1;
  }
  components.forEach((component, index) => {
    component.weight = (counts[index] + 1) / (samples.length + clusters);
  });

  const history: LossPoint[] = [];
  let previousLikelihood = Number.NEGATIVE_INFINITY;
  let iterations = 0;
  const responsibilities = samples.map(() => new Array<number>(clusters).fill(0));

  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    iterations = iteration;
    let logLikelihood = 0;
    for (let sampleIndex = 0; sampleIndex < samples.length; sampleIndex += 1) {
      const sample = samples[sampleIndex];
      const posteriors = posteriorFor(components, sample.x1, sample.x2, floor);
      const densitySum =
        components.reduce(
          (sum, component) => sum + componentDensity(sample.x1, sample.x2, component, floor),
          0,
        ) || 1e-12;
      logLikelihood += Math.log(densitySum);
      posteriors.forEach((value, index) => {
        responsibilities[sampleIndex][index] = value;
      });
    }
    logLikelihood /= samples.length;
    history.push({ epoch: iteration, loss: -logLikelihood });
    if (Math.abs(logLikelihood - previousLikelihood) < 1e-6) {
      break;
    }
    previousLikelihood = logLikelihood;

    for (let cluster = 0; cluster < clusters; cluster += 1) {
      let totalWeight = 0;
      let meanX = 0;
      let meanY = 0;
      for (let sampleIndex = 0; sampleIndex < samples.length; sampleIndex += 1) {
        const weight = responsibilities[sampleIndex][cluster];
        totalWeight += weight;
        meanX += weight * samples[sampleIndex].x1;
        meanY += weight * samples[sampleIndex].x2;
      }
      if (totalWeight < 1e-9) {
        continue;
      }
      meanX /= totalWeight;
      meanY /= totalWeight;
      let covarianceXX = 0;
      let covarianceXY = 0;
      let covarianceYY = 0;
      for (let sampleIndex = 0; sampleIndex < samples.length; sampleIndex += 1) {
        const weight = responsibilities[sampleIndex][cluster];
        const dx = samples[sampleIndex].x1 - meanX;
        const dy = samples[sampleIndex].x2 - meanY;
        covarianceXX += weight * dx * dx;
        covarianceXY += weight * dx * dy;
        covarianceYY += weight * dy * dy;
      }
      covarianceXX /= totalWeight;
      covarianceXY /= totalWeight;
      covarianceYY /= totalWeight;
      components[cluster] = {
        weight: totalWeight / samples.length,
        mean: [meanX, meanY],
        covariance: [
          [covarianceXX, covarianceXY],
          [covarianceXY, covarianceYY],
        ],
      };
    }
  }

  const assignments = samples.map((sample) => {
    const posteriors = posteriorFor(components, sample.x1, sample.x2, floor);
    let best = 0;
    for (let index = 1; index < posteriors.length; index += 1) {
      if (posteriors[index] > posteriors[best]) {
        best = index;
      }
    }
    return best;
  });

  return { components, assignments, history, iterations };
}

export function predictGaussianMixture(
  model: GaussianMixtureModel,
  x1: number,
  x2: number,
): GmmPrediction {
  const posteriors = posteriorFor(model.components, x1, x2, 1e-3);
  let cluster = 0;
  for (let index = 1; index < posteriors.length; index += 1) {
    if (posteriors[index] > posteriors[cluster]) {
      cluster = index;
    }
  }
  return {
    cluster,
    probability: posteriors[cluster],
    posteriors,
  };
}
