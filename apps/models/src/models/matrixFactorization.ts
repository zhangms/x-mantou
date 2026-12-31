import type { LossPoint } from './types';

export type RatingRow = {
  user: number;
  item: number;
  rating: number;
};

export type MatrixFactorizationOptions = {
  factors?: number;
  learningRate?: number;
  epochs?: number;
  regularization?: number;
  seed?: number;
};

export type MatrixFactorizationModel = {
  userCount: number;
  itemCount: number;
  factors: number;
  userFactors: number[][];
  itemFactors: number[][];
  userBias: number[];
  itemBias: number[];
  globalMean: number;
  history: LossPoint[];
  learningRate: number;
  epochs: number;
  regularization: number;
};

export type RatingPrediction = {
  rating: number;
  raw: number;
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

const dotProduct = (left: number[], right: number[]): number => {
  let total = 0;
  for (let index = 0; index < left.length; index += 1) {
    total += left[index] * right[index];
  }
  return total;
};

const rawScore = (
  model: MatrixFactorizationModel,
  user: number,
  item: number,
): number =>
  model.globalMean +
  model.userBias[user] +
  model.itemBias[item] +
  dotProduct(model.userFactors[user], model.itemFactors[item]);

export function trainMatrixFactorization(
  rows: RatingRow[],
  options: MatrixFactorizationOptions = {},
): MatrixFactorizationModel {
  const factors = Math.max(1, Math.round(options.factors ?? 2));
  const learningRate = options.learningRate ?? 0.03;
  const epochs = Math.max(10, Math.round(options.epochs ?? 500));
  const regularization = options.regularization ?? 0.03;
  const random = createRandom(options.seed ?? 123);
  const userCount = Math.max(...rows.map((row) => row.user)) + 1;
  const itemCount = Math.max(...rows.map((row) => row.item)) + 1;
  const globalMean = rows.reduce((sum, row) => sum + row.rating, 0) / rows.length;
  const model: MatrixFactorizationModel = {
    userCount,
    itemCount,
    factors,
    userFactors: Array.from({ length: userCount }, () =>
      Array.from({ length: factors }, () => (random() * 2 - 1) * 0.1),
    ),
    itemFactors: Array.from({ length: itemCount }, () =>
      Array.from({ length: factors }, () => (random() * 2 - 1) * 0.1),
    ),
    userBias: new Array<number>(userCount).fill(0),
    itemBias: new Array<number>(itemCount).fill(0),
    globalMean,
    history: [],
    learningRate,
    epochs,
    regularization,
  };
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let squaredError = 0;
    for (const row of rows) {
      const prediction = rawScore(model, row.user, row.item);
      const error = row.rating - prediction;
      squaredError += error * error;
      model.userBias[row.user] +=
        learningRate * (error - regularization * model.userBias[row.user]);
      model.itemBias[row.item] +=
        learningRate * (error - regularization * model.itemBias[row.item]);
      for (let factor = 0; factor < factors; factor += 1) {
        const userValue = model.userFactors[row.user][factor];
        const itemValue = model.itemFactors[row.item][factor];
        model.userFactors[row.user][factor] +=
          learningRate * (error * itemValue - regularization * userValue);
        model.itemFactors[row.item][factor] +=
          learningRate * (error * userValue - regularization * itemValue);
      }
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({
        epoch,
        loss: Math.sqrt(squaredError / rows.length),
      });
    }
  }

  return model;
}

export function predictMatrixFactorization(
  model: MatrixFactorizationModel,
  user: number,
  item: number,
): RatingPrediction {
  const boundedUser = Math.min(model.userCount - 1, Math.max(0, Math.round(user)));
  const boundedItem = Math.min(model.itemCount - 1, Math.max(0, Math.round(item)));
  const raw = rawScore(model, boundedUser, boundedItem);
  return {
    rating: Math.min(5, Math.max(1, raw)),
    raw,
  };
}
