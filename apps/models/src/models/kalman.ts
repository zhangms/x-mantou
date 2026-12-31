import type { LossPoint } from './types';

export type KalmanRow = {
  step: number;
  truePosition: number;
  measurement: number;
};

export type KalmanOptions = {
  processNoise?: number;
  measurementNoise?: number;
};

export type KalmanEstimate = {
  step: number;
  position: number;
  velocity: number;
  positionStd: number;
  velocityStd: number;
};

export type KalmanModel = {
  estimates: KalmanEstimate[];
  processNoise: number;
  measurementNoise: number;
  rmse: number;
  finalPosition: number;
  finalVelocity: number;
  history: LossPoint[];
};

export function trainKalman(
  rows: KalmanRow[],
  options: KalmanOptions = {},
): KalmanModel {
  const processNoise = Math.max(1e-6, options.processNoise ?? 0.01);
  const measurementNoise = Math.max(1e-4, options.measurementNoise ?? 1);
  const estimates: KalmanEstimate[] = [];
  const history: LossPoint[] = [];
  let position = rows[0].measurement;
  let velocity = 0;
  let p00 = measurementNoise;
  let p01 = 0;
  let p11 = 1;
  let squaredError = 0;

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (index > 0) {
      const predictedPosition = position + velocity;
      const predictedP00 = p00 + 2 * p01 + p11 + 0.25 * processNoise;
      const predictedP01 = p01 + p11 + 0.5 * processNoise;
      const predictedP11 = p11 + processNoise;
      const innovation = row.measurement - predictedPosition;
      const innovationVariance = predictedP00 + measurementNoise;
      const gainPosition = predictedP00 / innovationVariance;
      const gainVelocity = predictedP01 / innovationVariance;
      position = predictedPosition + gainPosition * innovation;
      velocity += gainVelocity * innovation;
      p00 = Math.max(1e-9, (1 - gainPosition) * predictedP00);
      p01 = (1 - gainPosition) * predictedP01;
      p11 = Math.max(1e-9, predictedP11 - gainVelocity * predictedP01);
    }
    const error = position - row.truePosition;
    squaredError += error * error;
    estimates.push({
      step: row.step,
      position,
      velocity,
      positionStd: Math.sqrt(Math.max(0, p00)),
      velocityStd: Math.sqrt(Math.max(0, p11)),
    });
    history.push({ epoch: index + 1, loss: Math.abs(error) });
  }

  return {
    estimates,
    processNoise,
    measurementNoise,
    rmse: Math.sqrt(squaredError / rows.length),
    finalPosition: position,
    finalVelocity: velocity,
    history,
  };
}
