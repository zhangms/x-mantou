import type { RegressionSample } from './types';

export type BayesianRegressionOptions = {
  samples?: number;
  proposalStd?: number;
  noiseSigma?: number;
  seed?: number;
};

export type PosteriorSample = {
  slope: number;
  intercept: number;
};

export type BayesianRegressionModel = {
  rows: RegressionSample[];
  samples: PosteriorSample[];
  meanSlope: number;
  meanIntercept: number;
  acceptanceRate: number;
  proposalStd: number;
  noiseSigma: number;
  sampleCount: number;
};

export type BayesianPrediction = {
  mean: number;
  low: number;
  high: number;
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

const gaussian = (random: () => number): number => {
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = random();
  }
  while (v === 0) {
    v = random();
  }
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const logPosterior = (
  rows: RegressionSample[],
  slope: number,
  intercept: number,
  noiseSigma: number,
): number => {
  let squaredError = 0;
  for (const row of rows) {
    const error = row.y - (slope * row.x + intercept);
    squaredError += error * error;
  }
  return -squaredError / (2 * noiseSigma * noiseSigma);
};

const quantile = (values: number[], ratio: number): number => {
  if (values.length === 0) {
    return 0;
  }
  const position = Math.min(values.length - 1, Math.max(0, (values.length - 1) * ratio));
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) {
    return values[lower];
  }
  return values[lower] + (values[upper] - values[lower]) * (position - lower);
};

export function trainBayesianRegression(
  rows: RegressionSample[],
  options: BayesianRegressionOptions = {},
): BayesianRegressionModel {
  const sampleCount = Math.max(200, Math.round(options.samples ?? 2000));
  const proposalStd = Math.min(0.8, Math.max(0.02, options.proposalStd ?? 0.25));
  const noiseSigma = Math.min(2, Math.max(0.1, options.noiseSigma ?? 0.6));
  const random = createRandom(options.seed ?? 101);
  const burnIn = Math.max(50, Math.floor(sampleCount * 0.2));
  const totalIterations = sampleCount + burnIn;
  let slope = 0;
  let intercept = rows.reduce((sum, row) => sum + row.y, 0) / Math.max(1, rows.length);
  let currentLogPosterior = logPosterior(rows, slope, intercept, noiseSigma);
  let accepted = 0;
  const kept: PosteriorSample[] = [];

  for (let iteration = 0; iteration < totalIterations; iteration += 1) {
    const candidateSlope = slope + gaussian(random) * proposalStd;
    const candidateIntercept = intercept + gaussian(random) * proposalStd;
    const candidateLogPosterior = logPosterior(
      rows,
      candidateSlope,
      candidateIntercept,
      noiseSigma,
    );
    if (Math.log(random()) < candidateLogPosterior - currentLogPosterior) {
      slope = candidateSlope;
      intercept = candidateIntercept;
      currentLogPosterior = candidateLogPosterior;
      accepted += 1;
    }
    if (iteration >= burnIn) {
      kept.push({ slope, intercept });
    }
  }

  const meanSlope = kept.reduce((sum, sample) => sum + sample.slope, 0) / kept.length;
  const meanIntercept =
    kept.reduce((sum, sample) => sum + sample.intercept, 0) / kept.length;
  return {
    rows: rows.map((row) => ({ ...row })),
    samples: kept,
    meanSlope,
    meanIntercept,
    acceptanceRate: accepted / totalIterations,
    proposalStd,
    noiseSigma,
    sampleCount,
  };
}

export function predictBayesianRegression(
  model: BayesianRegressionModel,
  x: number,
): BayesianPrediction {
  const predictions = model.samples
    .map((sample) => sample.slope * x + sample.intercept)
    .sort((left, right) => left - right);
  return {
    mean: model.meanSlope * x + model.meanIntercept,
    low: quantile(predictions, 0.025),
    high: quantile(predictions, 0.975),
  };
}
