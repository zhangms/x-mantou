import type { FeatureSample, LossPoint } from './types';

export type PerceptronOptions = {
  learningRate?: number;
  epochs?: number;
};

export type PerceptronModel = {
  weight1: number;
  weight2: number;
  bias: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

export type PerceptronPrediction = {
  label: number;
  score: number;
  margin: number;
};

export function trainPerceptron(
  samples: FeatureSample[],
  options: PerceptronOptions = {},
): PerceptronModel {
  const learningRate = options.learningRate ?? 0.1;
  const epochs = options.epochs ?? 30;
  let weight1 = 0;
  let weight2 = 0;
  let bias = 0;
  const history: LossPoint[] = [];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let mistakes = 0;
    for (const sample of samples) {
      const target = sample.label === 1 ? 1 : -1;
      const score = weight1 * sample.x1 + weight2 * sample.x2 + bias;
      if (target * score <= 0) {
        weight1 += learningRate * target * sample.x1;
        weight2 += learningRate * target * sample.x2;
        bias += learningRate * target;
        mistakes += 1;
      }
    }
    history.push({ epoch, loss: mistakes });
    if (mistakes === 0) {
      break;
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

export function predictPerceptron(
  model: PerceptronModel,
  x1: number,
  x2: number,
): PerceptronPrediction {
  const score = model.weight1 * x1 + model.weight2 * x2 + model.bias;
  return {
    label: score >= 0 ? 1 : 0,
    score,
    margin: Math.abs(score),
  };
}
