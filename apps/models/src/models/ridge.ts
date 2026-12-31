import { solveLinearSystem } from './linalg';

export type RidgeRow = {
  x1: number;
  x2: number;
  x3: number;
  x4: number;
  y: number;
};

export type RidgeOptions = {
  alpha?: number;
};

export type RidgeModel = {
  alpha: number;
  rawWeights: number[];
  intercept: number;
  rmse: number;
  l2Norm: number;
};

export function trainRidge(
  rows: RidgeRow[],
  options: RidgeOptions = {},
): RidgeModel {
  const alpha = Math.min(10, Math.max(0, options.alpha ?? 0.1));
  const featureCount = 4;
  const count = rows.length || 1;
  const columns: number[][] = [
    rows.map((row) => row.x1),
    rows.map((row) => row.x2),
    rows.map((row) => row.x3),
    rows.map((row) => row.x4),
  ];
  const means = columns.map(
    (column) => column.reduce((sum, value) => sum + value, 0) / count,
  );
  const stds = columns.map((column, index) => {
    const mean = means[index];
    const variance =
      column.reduce((sum, value) => sum + (value - mean) ** 2, 0) / count;
    return Math.sqrt(variance) || 1;
  });
  const yMean = rows.reduce((sum, row) => sum + row.y, 0) / count;
  const normalized = rows.map((row) => ({
    features: [row.x1, row.x2, row.x3, row.x4].map(
      (value, index) => (value - means[index]) / stds[index],
    ),
    target: row.y - yMean,
  }));
  const normalMatrix = Array.from({ length: featureCount }, () =>
    new Array<number>(featureCount).fill(0),
  );
  const normalVector = new Array<number>(featureCount).fill(0);
  for (const sample of normalized) {
    for (let row = 0; row < featureCount; row += 1) {
      normalVector[row] += sample.features[row] * sample.target;
      for (let column = 0; column < featureCount; column += 1) {
        normalMatrix[row][column] += sample.features[row] * sample.features[column];
      }
    }
  }
  for (let index = 0; index < featureCount; index += 1) {
    normalMatrix[index][index] += count * alpha + 1e-8;
  }
  const weights = solveLinearSystem(normalMatrix, normalVector);
  const rawWeights = weights.map((weight, index) => weight / stds[index]);
  let intercept = yMean;
  for (let feature = 0; feature < featureCount; feature += 1) {
    intercept -= rawWeights[feature] * means[feature];
  }
  let squaredError = 0;
  for (const row of rows) {
    const prediction =
      intercept +
      rawWeights[0] * row.x1 +
      rawWeights[1] * row.x2 +
      rawWeights[2] * row.x3 +
      rawWeights[3] * row.x4;
    squaredError += (prediction - row.y) ** 2;
  }
  return {
    alpha,
    rawWeights,
    intercept,
    rmse: Math.sqrt(squaredError / count),
    l2Norm: Math.sqrt(
      rawWeights.reduce((sum, weight) => sum + weight * weight, 0),
    ),
  };
}

export function predictRidge(
  model: RidgeModel,
  x1: number,
  x2: number,
  x3: number,
  x4: number,
): number {
  return (
    model.intercept +
    model.rawWeights[0] * x1 +
    model.rawWeights[1] * x2 +
    model.rawWeights[2] * x3 +
    model.rawWeights[3] * x4
  );
}
