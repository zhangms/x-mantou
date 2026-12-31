import { solveLinearSystem } from './linalg';

export type ArRow = {
  step: number;
  value: number;
};

export type ArOptions = {
  order?: number;
};

export type ArModel = {
  order: number;
  coefficients: number[];
  intercept: number;
  lastValues: number[];
  trainingRmse: number;
};

export function trainAutoregression(
  rows: ArRow[],
  options: ArOptions = {},
): ArModel {
  const ordered = [...rows].sort((left, right) => left.step - right.step);
  const order = Math.max(1, Math.min(6, Math.round(options.order ?? 3)));
  const values = ordered.map((row) => row.value);
  const parameterCount = order + 1;
  const normalMatrix = Array.from({ length: parameterCount }, () =>
    new Array<number>(parameterCount).fill(0),
  );
  const normalVector = new Array<number>(parameterCount).fill(0);

  for (let index = order; index < values.length; index += 1) {
    const features = [1, ...Array.from({ length: order }, (_, lag) => values[index - lag - 1])];
    for (let row = 0; row < parameterCount; row += 1) {
      normalVector[row] += features[row] * values[index];
      for (let column = 0; column < parameterCount; column += 1) {
        normalMatrix[row][column] += features[row] * features[column];
      }
    }
  }
  for (let index = 0; index < parameterCount; index += 1) {
    normalMatrix[index][index] += 1e-6;
  }
  const parameters = solveLinearSystem(normalMatrix, normalVector);
  const intercept = parameters[0];
  const coefficients = parameters.slice(1);
  let squaredError = 0;
  let count = 0;
  for (let index = order; index < values.length; index += 1) {
    let prediction = intercept;
    for (let lag = 0; lag < order; lag += 1) {
      prediction += coefficients[lag] * values[index - lag - 1];
    }
    squaredError += (prediction - values[index]) ** 2;
    count += 1;
  }
  return {
    order,
    coefficients,
    intercept,
    lastValues: values.slice(-order),
    trainingRmse: Math.sqrt(squaredError / Math.max(1, count)),
  };
}

export function forecastAutoregression(model: ArModel, horizon: number): number[] {
  const history = [...model.lastValues];
  const forecasts: number[] = [];
  for (let step = 0; step < horizon; step += 1) {
    let prediction = model.intercept;
    for (let lag = 0; lag < model.order; lag += 1) {
      prediction += model.coefficients[lag] * history[history.length - lag - 1];
    }
    forecasts.push(prediction);
    history.push(prediction);
  }
  return forecasts;
}
