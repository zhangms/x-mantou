import type { RegressionSample, LossPoint } from './types';

export type PolynomialRegressionOptions = {
  degree?: number;
  learningRate?: number;
  epochs?: number;
};

export type PolynomialRegressionModel = {
  degree: number;
  coefficients: number[];
  xMean: number;
  xStd: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

const normalization = (samples: RegressionSample[]): { mean: number; std: number } => {
  const mean = samples.reduce((sum, sample) => sum + sample.x, 0) / samples.length;
  const variance =
    samples.reduce((sum, sample) => sum + (sample.x - mean) ** 2, 0) / samples.length;
  return { mean, std: Math.sqrt(variance) || 1 };
};

const basis = (z: number, degree: number): number[] => {
  const values = [1];
  for (let power = 1; power <= degree; power += 1) {
    values.push(values[power - 1] * z);
  }
  return values;
};

const normalizedPredict = (model: PolynomialRegressionModel, x: number): number => {
  const z = (x - model.xMean) / model.xStd;
  const features = basis(z, model.degree);
  let prediction = 0;
  for (let index = 0; index < features.length; index += 1) {
    prediction += model.coefficients[index] * features[index];
  }
  return prediction;
};

const meanSquaredError = (model: PolynomialRegressionModel, samples: RegressionSample[]): number => {
  let total = 0;
  for (const sample of samples) {
    const error = normalizedPredict(model, sample.x) - sample.y;
    total += error * error;
  }
  return total / samples.length;
};

export function trainPolynomialRegression(
  samples: RegressionSample[],
  options: PolynomialRegressionOptions = {},
): PolynomialRegressionModel {
  const degree = Math.max(1, Math.round(options.degree ?? 3));
  const learningRate = options.learningRate ?? 0.08;
  const epochs = Math.max(20, Math.round(options.epochs ?? 900));
  const { mean: xMean, std: xStd } = normalization(samples);
  const model: PolynomialRegressionModel = {
    degree,
    coefficients: new Array<number>(degree + 1).fill(0),
    xMean,
    xStd,
    learningRate,
    epochs,
    history: [],
  };
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const gradients = new Array<number>(degree + 1).fill(0);
    for (const sample of samples) {
      const z = (sample.x - xMean) / xStd;
      const features = basis(z, degree);
      let prediction = 0;
      for (let index = 0; index < features.length; index += 1) {
        prediction += model.coefficients[index] * features[index];
      }
      const error = prediction - sample.y;
      for (let index = 0; index < features.length; index += 1) {
        gradients[index] += error * features[index];
      }
    }
    const scale = learningRate / samples.length;
    for (let index = 0; index < model.coefficients.length; index += 1) {
      model.coefficients[index] -= scale * gradients[index];
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: meanSquaredError(model, samples) });
    }
  }

  return model;
}

export function predictPolynomialRegression(
  model: PolynomialRegressionModel,
  x: number,
): number {
  return normalizedPredict(model, x);
}
