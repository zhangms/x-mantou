import type { LossPoint } from './types';

export type LassoRow = {
  x1: number;
  x2: number;
  x3: number;
  y: number;
};

export type LassoOptions = {
  alpha?: number;
  epochs?: number;
};

export type LassoModel = {
  alpha: number;
  epochs: number;
  rawWeights: number[];
  intercept: number;
  nonzeroCount: number;
  rmse: number;
  history: LossPoint[];
};

const featureColumns = (rows: LassoRow[]): number[][] => [
  rows.map((row) => row.x1),
  rows.map((row) => row.x2),
  rows.map((row) => row.x3),
];

const softThreshold = (value: number, threshold: number): number => {
  if (Math.abs(value) <= threshold) {
    return 0;
  }
  return Math.sign(value) * (Math.abs(value) - threshold);
};

export function trainLasso(
  rows: LassoRow[],
  options: LassoOptions = {},
): LassoModel {
  const alpha = Math.min(1, Math.max(0, options.alpha ?? 0.05));
  const epochs = Math.max(10, Math.round(options.epochs ?? 200));
  const count = rows.length || 1;
  const columns = featureColumns(rows);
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
    features: [row.x1, row.x2, row.x3].map(
      (value, index) => (value - means[index]) / stds[index],
    ),
    target: row.y - yMean,
  }));
  const weights = new Array<number>(3).fill(0);
  const initialSquaredError = normalized.reduce(
    (sum, sample) => sum + sample.target * sample.target,
    0,
  );
  const history: LossPoint[] = [
    { epoch: 0, loss: initialSquaredError / (2 * count) },
  ];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    for (let feature = 0; feature < 3; feature += 1) {
      let correlation = 0;
      for (const sample of normalized) {
        let partial = sample.target;
        for (let other = 0; other < 3; other += 1) {
          if (other !== feature) {
            partial -= weights[other] * sample.features[other];
          }
        }
        correlation += sample.features[feature] * partial;
      }
      weights[feature] = softThreshold(correlation / count, alpha);
    }
    let squaredError = 0;
    for (const sample of normalized) {
      let prediction = 0;
      for (let feature = 0; feature < 3; feature += 1) {
        prediction += weights[feature] * sample.features[feature];
      }
      squaredError += (sample.target - prediction) ** 2;
    }
    const l1Penalty = weights.reduce((sum, weight) => sum + Math.abs(weight), 0);
    history.push({
      epoch,
      loss: squaredError / (2 * count) + alpha * l1Penalty,
    });
  }

  const rawWeights = weights.map((weight, index) => weight / stds[index]);
  let intercept = yMean;
  for (let feature = 0; feature < 3; feature += 1) {
    intercept -= rawWeights[feature] * means[feature];
  }
  let squaredError = 0;
  for (const row of rows) {
    const prediction =
      intercept + rawWeights[0] * row.x1 + rawWeights[1] * row.x2 + rawWeights[2] * row.x3;
    squaredError += (prediction - row.y) ** 2;
  }

  return {
    alpha,
    epochs,
    rawWeights,
    intercept,
    nonzeroCount: rawWeights.filter((weight) => Math.abs(weight) > 1e-6).length,
    rmse: Math.sqrt(squaredError / count),
    history,
  };
}

export function predictLasso(
  model: LassoModel,
  x1: number,
  x2: number,
  x3: number,
): number {
  return (
    model.intercept +
    model.rawWeights[0] * x1 +
    model.rawWeights[1] * x2 +
    model.rawWeights[2] * x3
  );
}
