import type { LossPoint } from './types';

export type ElasticNetRow = {
  x1: number;
  x2: number;
  x3: number;
  x4: number;
  y: number;
};

export type ElasticNetOptions = {
  alpha?: number;
  l1Ratio?: number;
  epochs?: number;
};

export type ElasticNetModel = {
  alpha: number;
  l1Ratio: number;
  epochs: number;
  rawWeights: number[];
  intercept: number;
  nonzeroCount: number;
  rmse: number;
  history: LossPoint[];
};

const featureMatrix = (rows: ElasticNetRow[]): number[][] => [
  rows.map((row) => row.x1),
  rows.map((row) => row.x2),
  rows.map((row) => row.x3),
  rows.map((row) => row.x4),
];

const softThreshold = (value: number, threshold: number): number => {
  if (Math.abs(value) <= threshold) {
    return 0;
  }
  return Math.sign(value) * (Math.abs(value) - threshold);
};

export function trainElasticNet(
  rows: ElasticNetRow[],
  options: ElasticNetOptions = {},
): ElasticNetModel {
  const alpha = Math.min(1, Math.max(0, options.alpha ?? 0.04));
  const l1Ratio = Math.min(1, Math.max(0, options.l1Ratio ?? 0.5));
  const epochs = Math.max(10, Math.round(options.epochs ?? 250));
  const featureCount = 4;
  const count = rows.length || 1;
  const columns = featureMatrix(rows);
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
  const weights = new Array<number>(featureCount).fill(0);
  const l1Penalty = alpha * l1Ratio;
  const l2Penalty = alpha * (1 - l1Ratio);
  const initialSquaredError = normalized.reduce(
    (sum, sample) => sum + sample.target * sample.target,
    0,
  );
  const history: LossPoint[] = [
    { epoch: 0, loss: initialSquaredError / (2 * count) },
  ];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    for (let feature = 0; feature < featureCount; feature += 1) {
      let correlation = 0;
      for (const sample of normalized) {
        let partial = sample.target;
        for (let other = 0; other < featureCount; other += 1) {
          if (other !== feature) {
            partial -= weights[other] * sample.features[other];
          }
        }
        correlation += sample.features[feature] * partial;
      }
      weights[feature] =
        softThreshold(correlation / count, l1Penalty) / (1 + l2Penalty);
    }
    let squaredError = 0;
    for (const sample of normalized) {
      let prediction = 0;
      for (let feature = 0; feature < featureCount; feature += 1) {
        prediction += weights[feature] * sample.features[feature];
      }
      squaredError += (sample.target - prediction) ** 2;
    }
    let penalty = 0;
    for (const weight of weights) {
      penalty += l1Penalty * Math.abs(weight) + 0.5 * l2Penalty * weight * weight;
    }
    history.push({ epoch, loss: squaredError / (2 * count) + penalty });
  }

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
    l1Ratio,
    epochs,
    rawWeights,
    intercept,
    nonzeroCount: rawWeights.filter((weight) => Math.abs(weight) > 1e-4).length,
    rmse: Math.sqrt(squaredError / count),
    history,
  };
}

export function predictElasticNet(
  model: ElasticNetModel,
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
