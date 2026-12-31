import { sigmoid, type FeatureSample, type LossPoint } from './types';

export type RbfOptions = {
  centers?: number;
  sigma?: number;
  learningRate?: number;
  epochs?: number;
};

export type RbfModel = {
  centers: Array<[number, number]>;
  sigma: number;
  weights: number[];
  bias: number;
  history: LossPoint[];
  learningRate: number;
  epochs: number;
};

export type RbfPrediction = {
  label: number;
  probability: number;
  activations: number[];
};

const radialFeatures = (
  model: Pick<RbfModel, 'centers' | 'sigma'>,
  x1: number,
  x2: number,
): number[] =>
  model.centers.map(([centerX, centerY]) => {
    const distanceSquared = (x1 - centerX) ** 2 + (x2 - centerY) ** 2;
    return Math.exp(-distanceSquared / (2 * model.sigma * model.sigma));
  });

const chooseCenters = (
  samples: FeatureSample[],
  count: number,
): Array<[number, number]> => {
  const centers: Array<[number, number]> = [
    [samples[0].x1, samples[0].x2],
  ];
  while (centers.length < count) {
    let best = samples[0];
    let bestDistance = -1;
    for (const sample of samples) {
      const distance = Math.min(
        ...centers.map(([cx, cy]) => (sample.x1 - cx) ** 2 + (sample.x2 - cy) ** 2),
      );
      if (distance > bestDistance) {
        bestDistance = distance;
        best = sample;
      }
    }
    centers.push([best.x1, best.x2]);
  }
  return centers;
};

const binaryCrossEntropy = (model: RbfModel, samples: FeatureSample[]): number => {
  const epsilon = 1e-9;
  let total = 0;
  for (const sample of samples) {
    const activations = radialFeatures(model, sample.x1, sample.x2);
    let logit = model.bias;
    for (let index = 0; index < activations.length; index += 1) {
      logit += model.weights[index] * activations[index];
    }
    const probability = sigmoid(logit);
    total -=
      sample.label * Math.log(probability + epsilon) +
      (1 - sample.label) * Math.log(1 - probability + epsilon);
  }
  return total / samples.length;
};

export function trainRbf(
  samples: FeatureSample[],
  options: RbfOptions = {},
): RbfModel {
  const requestedCenters = Math.max(1, Math.round(options.centers ?? 8));
  const centers = chooseCenters(samples, Math.min(requestedCenters, samples.length));
  const sigma = Math.max(0.05, options.sigma ?? 0.8);
  const learningRate = options.learningRate ?? 1.2;
  const epochs = Math.max(10, Math.round(options.epochs ?? 400));
  const model: RbfModel = {
    centers,
    sigma,
    weights: new Array<number>(centers.length).fill(0),
    bias: 0,
    history: [],
    learningRate,
    epochs,
  };
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const weightGradients = new Array<number>(centers.length).fill(0);
    let biasGradient = 0;
    for (const sample of samples) {
      const activations = radialFeatures(model, sample.x1, sample.x2);
      let logit = model.bias;
      for (let index = 0; index < activations.length; index += 1) {
        logit += model.weights[index] * activations[index];
      }
      const error = sigmoid(logit) - sample.label;
      biasGradient += error;
      for (let index = 0; index < activations.length; index += 1) {
        weightGradients[index] += error * activations[index];
      }
    }
    const scale = learningRate / samples.length;
    model.bias -= scale * biasGradient;
    for (let index = 0; index < model.weights.length; index += 1) {
      model.weights[index] -= scale * weightGradients[index];
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: binaryCrossEntropy(model, samples) });
    }
  }

  return model;
}

export function predictRbf(
  model: RbfModel,
  x1: number,
  x2: number,
): RbfPrediction {
  const activations = radialFeatures(model, x1, x2);
  let logit = model.bias;
  for (let index = 0; index < activations.length; index += 1) {
    logit += model.weights[index] * activations[index];
  }
  const probability = sigmoid(logit);
  return {
    label: probability >= 0.5 ? 1 : 0,
    probability,
    activations,
  };
}
