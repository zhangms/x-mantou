import type { LossPoint, RegressionSample } from './types';

export type LinearRegressionOptions = {
  learningRate?: number;
  epochs?: number;
};

export type LinearRegressionModel = {
  weight: number;
  bias: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

const meanSquaredError = (
  samples: RegressionSample[],
  weight: number,
  bias: number,
): number => {
  let total = 0;
  for (const sample of samples) {
    const error = weight * sample.x + bias - sample.y;
    total += error * error;
  }
  return total / samples.length;
};

export function trainLinearRegression(
  samples: RegressionSample[],
  options: LinearRegressionOptions = {},
): LinearRegressionModel {
  const learningRate = options.learningRate ?? 0.02;
  const epochs = options.epochs ?? 320;
  let weight = 0;
  let bias = 0;
  const history: LossPoint[] = [];
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let weightGradient = 0;
    let biasGradient = 0;
    for (const sample of samples) {
      const error = weight * sample.x + bias - sample.y;
      weightGradient += error * sample.x;
      biasGradient += error;
    }
    const scale = learningRate / samples.length;
    weight -= scale * weightGradient;
    bias -= scale * biasGradient;
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      history.push({
        epoch,
        loss: meanSquaredError(samples, weight, bias),
      });
    }
  }

  return {
    weight,
    bias,
    learningRate,
    epochs,
    history,
  };
}

export function predictLinearRegression(
  model: LinearRegressionModel,
  x: number,
): number {
  return model.weight * x + model.bias;
}
