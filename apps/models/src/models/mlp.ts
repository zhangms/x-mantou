import { sigmoid, type FeatureSample, type LossPoint } from './types';

export type MlpOptions = {
  learningRate?: number;
  epochs?: number;
  hiddenSize?: number;
  seed?: number;
};

export type MlpModel = {
  hiddenSize: number;
  inputWeights: number[][];
  hiddenBiases: number[];
  outputWeights: number[];
  outputBias: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

export type MlpPrediction = {
  label: number;
  probability: number;
  hidden: number[];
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

const binaryCrossEntropy = (samples: FeatureSample[], model: MlpModel): number => {
  const epsilon = 1e-9;
  let total = 0;
  for (const sample of samples) {
    const hidden = model.hiddenBiases.map((bias, index) => {
      const weights = model.inputWeights[index];
      return Math.tanh(weights[0] * sample.x1 + weights[1] * sample.x2 + bias);
    });
    let logit = model.outputBias;
    for (let index = 0; index < hidden.length; index += 1) {
      logit += model.outputWeights[index] * hidden[index];
    }
    const probability = sigmoid(logit);
    total -=
      sample.label * Math.log(probability + epsilon) +
      (1 - sample.label) * Math.log(1 - probability + epsilon);
  }
  return total / samples.length;
};

export function trainMlp(
  samples: FeatureSample[],
  options: MlpOptions = {},
): MlpModel {
  const learningRate = options.learningRate ?? 0.6;
  const epochs = options.epochs ?? 520;
  const hiddenSize = options.hiddenSize ?? 8;
  const random = createRandom(options.seed ?? 42);
  const initScale = Math.sqrt(6 / (2 + hiddenSize));
  const model: MlpModel = {
    hiddenSize,
    inputWeights: Array.from({ length: hiddenSize }, () => [
      (random() * 2 - 1) * initScale,
      (random() * 2 - 1) * initScale,
    ]),
    hiddenBiases: Array.from({ length: hiddenSize }, () => 0),
    outputWeights: Array.from(
      { length: hiddenSize },
      () => (random() * 2 - 1) * initScale,
    ),
    outputBias: 0,
    learningRate,
    epochs,
    history: [],
  };

  const stride = Math.max(1, Math.floor(epochs / 80));
  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const inputGradients = Array.from({ length: hiddenSize }, () => [0, 0]);
    const hiddenBiasGradients = Array.from({ length: hiddenSize }, () => 0);
    const outputGradients = Array.from({ length: hiddenSize }, () => 0);
    let outputBiasGradient = 0;

    for (const sample of samples) {
      const hidden = Array.from({ length: hiddenSize }, (_, index) => {
        const weights = model.inputWeights[index];
        return Math.tanh(
          weights[0] * sample.x1 +
            weights[1] * sample.x2 +
            model.hiddenBiases[index],
        );
      });
      let logit = model.outputBias;
      for (let index = 0; index < hiddenSize; index += 1) {
        logit += model.outputWeights[index] * hidden[index];
      }
      const outputDelta = sigmoid(logit) - sample.label;
      outputBiasGradient += outputDelta;
      for (let index = 0; index < hiddenSize; index += 1) {
        outputGradients[index] += outputDelta * hidden[index];
        const hiddenDelta =
          outputDelta *
          model.outputWeights[index] *
          (1 - hidden[index] * hidden[index]);
        hiddenBiasGradients[index] += hiddenDelta;
        inputGradients[index][0] += hiddenDelta * sample.x1;
        inputGradients[index][1] += hiddenDelta * sample.x2;
      }
    }

    const scale = learningRate / samples.length;
    model.outputBias -= scale * outputBiasGradient;
    for (let index = 0; index < hiddenSize; index += 1) {
      model.outputWeights[index] -= scale * outputGradients[index];
      model.hiddenBiases[index] -= scale * hiddenBiasGradients[index];
      model.inputWeights[index][0] -= scale * inputGradients[index][0];
      model.inputWeights[index][1] -= scale * inputGradients[index][1];
    }

    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({
        epoch,
        loss: binaryCrossEntropy(samples, model),
      });
    }
  }

  return model;
}

export function predictMlp(model: MlpModel, x1: number, x2: number): MlpPrediction {
  const hidden = model.inputWeights.map((weights, index) =>
    Math.tanh(weights[0] * x1 + weights[1] * x2 + model.hiddenBiases[index]),
  );
  let logit = model.outputBias;
  for (let index = 0; index < hidden.length; index += 1) {
    logit += model.outputWeights[index] * hidden[index];
  }
  const probability = sigmoid(logit);
  return {
    label: probability >= 0.5 ? 1 : 0,
    probability,
    hidden,
  };
}
