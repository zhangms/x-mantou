import { sigmoid, type FeatureSample, type LossPoint } from './types';

export type LogisticRegressionOptions = {
  learningRate?: number;
  epochs?: number;
};

export type LogisticRegressionModel = {
  weight1: number;
  weight2: number;
  bias: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

export type LogisticPrediction = {
  label: number;
  probability: number;
};

const binaryCrossEntropy = (
  samples: FeatureSample[],
  weight1: number,
  weight2: number,
  bias: number,
): number => {
  const epsilon = 1e-9;
  let total = 0;
  for (const sample of samples) {
    const probability = sigmoid(
      weight1 * sample.x1 + weight2 * sample.x2 + bias,
    );
    const target = sample.label;
    total -=
      target * Math.log(probability + epsilon) +
      (1 - target) * Math.log(1 - probability + epsilon);
  }
  return total / samples.length;
};

export function trainLogisticRegression(
  samples: FeatureSample[],
  options: LogisticRegressionOptions = {},
): LogisticRegressionModel {
  const learningRate = options.learningRate ?? 0.35;
  const epochs = options.epochs ?? 420;
  let weight1 = 0;
  let weight2 = 0;
  let bias = 0;
  const history: LossPoint[] = [];
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let gradient1 = 0;
    let gradient2 = 0;
    let biasGradient = 0;
    for (const sample of samples) {
      const probability = sigmoid(
        weight1 * sample.x1 + weight2 * sample.x2 + bias,
      );
      const error = probability - sample.label;
      gradient1 += error * sample.x1;
      gradient2 += error * sample.x2;
      biasGradient += error;
    }
    const scale = learningRate / samples.length;
    weight1 -= scale * gradient1;
    weight2 -= scale * gradient2;
    bias -= scale * biasGradient;
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      history.push({
        epoch,
        loss: binaryCrossEntropy(samples, weight1, weight2, bias),
      });
    }
  }

  return {
    weight1,
    weight2,
    bias,
    learningRate,
    epochs,
    history,
  };
}

export function predictLogisticRegression(
  model: LogisticRegressionModel,
  x1: number,
  x2: number,
): LogisticPrediction {
  const probability = sigmoid(
    model.weight1 * x1 + model.weight2 * x2 + model.bias,
  );
  return {
    label: probability >= 0.5 ? 1 : 0,
    probability,
  };
}
