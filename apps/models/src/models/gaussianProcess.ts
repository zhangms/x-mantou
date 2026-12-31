import type { LossPoint, RegressionSample } from './types';

export type GaussianProcessOptions = {
  lengthScale?: number;
  signalVariance?: number;
  noise?: number;
  optimize?: boolean;
};

export type GaussianProcessModel = {
  rows: RegressionSample[];
  lengthScale: number;
  signalVariance: number;
  noise: number;
  cholesky: number[][];
  alpha: number[];
  logMarginalLikelihood: number;
  rmse: number;
  history: LossPoint[];
};

export type GaussianProcessPrediction = {
  mean: number;
  std: number;
};

const kernel = (
  left: number,
  right: number,
  lengthScale: number,
  signalVariance: number,
): number => {
  const distance = left - right;
  return signalVariance * Math.exp(-(distance * distance) / (2 * lengthScale * lengthScale));
};

const choleskyDecompose = (matrix: number[][]): number[][] => {
  const size = matrix.length;
  const lower = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      let sum = matrix[row][column];
      for (let step = 0; step < column; step += 1) {
        sum -= lower[row][step] * lower[column][step];
      }
      if (row === column) {
        lower[row][column] = Math.sqrt(Math.max(sum, 1e-10));
      } else {
        lower[row][column] = sum / lower[column][column];
      }
    }
  }
  return lower;
};

const forwardSolve = (lower: number[][], values: number[]): number[] => {
  const result = new Array<number>(values.length).fill(0);
  for (let row = 0; row < values.length; row += 1) {
    let sum = values[row];
    for (let column = 0; column < row; column += 1) {
      sum -= lower[row][column] * result[column];
    }
    result[row] = sum / lower[row][row];
  }
  return result;
};

const backwardSolve = (lower: number[][], values: number[]): number[] => {
  const result = new Array<number>(values.length).fill(0);
  for (let row = values.length - 1; row >= 0; row -= 1) {
    let sum = values[row];
    for (let column = row + 1; column < values.length; column += 1) {
      sum -= lower[column][row] * result[column];
    }
    result[row] = sum / lower[row][row];
  }
  return result;
};

type CoreFit = {
  lengthScale: number;
  noise: number;
  cholesky: number[][];
  alpha: number[];
  logMarginalLikelihood: number;
};

const fitCore = (
  rows: RegressionSample[],
  lengthScale: number,
  signalVariance: number,
  noise: number,
): CoreFit => {
  const size = rows.length;
  const matrix = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) =>
      kernel(rows[row].x, rows[column].x, lengthScale, signalVariance) +
      (row === column ? noise * noise : 0),
    ),
  );
  const cholesky = choleskyDecompose(matrix);
  const targets = rows.map((row) => row.y);
  const alpha = backwardSolve(cholesky, forwardSolve(cholesky, targets));
  let quadratic = 0;
  for (let index = 0; index < size; index += 1) {
    quadratic += targets[index] * alpha[index];
  }
  let logDeterminant = 0;
  for (let index = 0; index < size; index += 1) {
    logDeterminant += Math.log(cholesky[index][index]);
  }
  return {
    lengthScale,
    noise,
    cholesky,
    alpha,
    logMarginalLikelihood:
      -0.5 * quadratic - logDeterminant - 0.5 * size * Math.log(2 * Math.PI),
  };
};

export function trainGaussianProcess(
  rows: RegressionSample[],
  options: GaussianProcessOptions = {},
): GaussianProcessModel {
  const baseLengthScale = Math.min(3, Math.max(0.2, options.lengthScale ?? 0.8));
  const baseNoise = Math.min(1, Math.max(0.02, options.noise ?? 0.2));
  const signalVariance = Math.max(0.01, options.signalVariance ?? 1);
  const optimize = options.optimize ?? true;
  const lengthMultipliers = optimize
    ? [0.4, 0.65, 0.85, 1, 1.25, 1.6, 2.2]
    : [1];
  const noiseMultipliers = optimize ? [0.3, 0.55, 0.8, 1, 1.4, 2] : [1];
  const candidates: Array<[number, number]> = [];
  for (const lengthMultiplier of lengthMultipliers) {
    for (const noiseMultiplier of noiseMultipliers) {
      candidates.push([
        Math.min(3, Math.max(0.1, baseLengthScale * lengthMultiplier)),
        Math.min(1.5, Math.max(0.01, baseNoise * noiseMultiplier)),
      ]);
    }
  }

  let best: CoreFit | null = null;
  let bestNegativeLikelihood = Number.POSITIVE_INFINITY;
  const history: LossPoint[] = [];
  for (let index = 0; index < candidates.length; index += 1) {
    const [lengthScale, noise] = candidates[index];
    const fit = fitCore(rows, lengthScale, signalVariance, noise);
    if (!best || fit.logMarginalLikelihood > best.logMarginalLikelihood) {
      best = fit;
    }
    bestNegativeLikelihood = Math.min(bestNegativeLikelihood, -fit.logMarginalLikelihood);
    history.push({ epoch: index + 1, loss: bestNegativeLikelihood });
  }

  const selected = best as CoreFit;
  const model: GaussianProcessModel = {
    rows: rows.map((row) => ({ ...row })),
    lengthScale: selected.lengthScale,
    signalVariance,
    noise: selected.noise,
    cholesky: selected.cholesky,
    alpha: selected.alpha,
    logMarginalLikelihood: selected.logMarginalLikelihood,
    rmse: 0,
    history,
  };
  let squaredError = 0;
  for (const row of rows) {
    const error = predictGaussianProcess(model, row.x).mean - row.y;
    squaredError += error * error;
  }
  model.rmse = Math.sqrt(squaredError / Math.max(1, rows.length));
  return model;
}

export function predictGaussianProcess(
  model: GaussianProcessModel,
  x: number,
): GaussianProcessPrediction {
  const cross = model.rows.map((row) =>
    kernel(x, row.x, model.lengthScale, model.signalVariance),
  );
  const projected = forwardSolve(model.cholesky, cross);
  let mean = 0;
  for (let index = 0; index < cross.length; index += 1) {
    mean += cross[index] * model.alpha[index];
  }
  let squaredNorm = 0;
  for (let index = 0; index < projected.length; index += 1) {
    squaredNorm += projected[index] * projected[index];
  }
  const variance = Math.max(
    0,
    model.signalVariance - squaredNorm,
  );
  return {
    mean,
    std: Math.sqrt(variance),
  };
}
