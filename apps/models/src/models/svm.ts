import type { FeatureSample, LossPoint } from './types';

export type SvmOptions = {
  learningRate?: number;
  epochs?: number;
  regularization?: number;
};

export type SvmModel = {
  weight1: number;
  weight2: number;
  bias: number;
  learningRate: number;
  epochs: number;
  regularization: number;
  history: LossPoint[];
};

export type SvmPrediction = {
  label: number;
  score: number;
  margin: number;
};

const hingeObjective = (samples: FeatureSample[], model: SvmModel): number => {
  const regularization = 0.5 * model.regularization * (model.weight1 ** 2 + model.weight2 ** 2);
  let hinge = 0;
  for (const sample of samples) {
    const target = sample.label === 1 ? 1 : -1;
    const score = model.weight1 * sample.x1 + model.weight2 * sample.x2 + model.bias;
    hinge += Math.max(0, 1 - target * score);
  }
  return regularization + hinge / samples.length;
};

export function trainSvm(
  samples: FeatureSample[],
  options: SvmOptions = {},
): SvmModel {
  const learningRate = options.learningRate ?? 0.15;
  const epochs = options.epochs ?? 360;
  const regularization = options.regularization ?? 0.02;
  const model: SvmModel = {
    weight1: 0,
    weight2: 0,
    bias: 0,
    learningRate,
    epochs,
    regularization,
    history: [],
  };
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let gradient1 = 0;
    let gradient2 = 0;
    let biasGradient = 0;
    for (const sample of samples) {
      const target = sample.label === 1 ? 1 : -1;
      const score = model.weight1 * sample.x1 + model.weight2 * sample.x2 + model.bias;
      if (target * score < 1) {
        gradient1 -= target * sample.x1;
        gradient2 -= target * sample.x2;
        biasGradient -= target;
      }
    }
    const scale = learningRate / samples.length;
    model.weight1 -= scale * (regularization * model.weight1 + gradient1);
    model.weight2 -= scale * (regularization * model.weight2 + gradient2);
    model.bias -= scale * biasGradient;
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: hingeObjective(samples, model) });
    }
  }
  return model;
}

export function predictSvm(model: SvmModel, x1: number, x2: number): SvmPrediction {
  const score = model.weight1 * x1 + model.weight2 * x2 + model.bias;
  return {
    label: score >= 0 ? 1 : 0,
    score,
    margin: Math.abs(score),
  };
}
