import type { FeatureSample, LossPoint } from './types';

export type AutoencoderOptions = {
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type AutoencoderModel = {
  encoderWeights: number[][];
  encoderBiases: number[];
  bottleneckWeights: number[];
  bottleneckBias: number;
  decoderWeights: number[][];
  decoderBiases: number[];
  outputWeights: number[][];
  outputBiases: number[];
  history: LossPoint[];
  learningRate: number;
  epochs: number;
};

export type AutoencoderPrediction = {
  latent: number;
  reconstructed: [number, number];
  error: number;
};

const HIDDEN_SIZE = 3;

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

const randomMatrix = (random: () => number, rows: number, cols: number, scale: number): number[][] =>
  Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (random() * 2 - 1) * scale),
  );

const forward = (model: AutoencoderModel, x1: number, x2: number) => {
  const hidden1 = model.encoderWeights.map(
    (weights, index) =>
      Math.tanh(weights[0] * x1 + weights[1] * x2 + model.encoderBiases[index]),
  );
  let latent = model.bottleneckBias;
  for (let index = 0; index < HIDDEN_SIZE; index += 1) {
    latent += model.bottleneckWeights[index] * hidden1[index];
  }
  const hidden2 = model.decoderWeights.map(
    (weights, index) => Math.tanh(weights[0] * latent + model.decoderBiases[index]),
  );
  const output = model.outputWeights.map(
    (weights, index) =>
      weights[0] * hidden2[0] +
      weights[1] * hidden2[1] +
      weights[2] * hidden2[2] +
      model.outputBiases[index],
  );
  return { hidden1, latent, hidden2, output };
};

const reconstructionLoss = (model: AutoencoderModel, samples: FeatureSample[]): number => {
  let total = 0;
  for (const sample of samples) {
    const { output } = forward(model, sample.x1, sample.x2);
    const error1 = output[0] - sample.x1;
    const error2 = output[1] - sample.x2;
    total += 0.5 * (error1 * error1 + error2 * error2);
  }
  return total / samples.length;
};

export function trainAutoencoder(
  samples: FeatureSample[],
  options: AutoencoderOptions = {},
): AutoencoderModel {
  const learningRate = options.learningRate ?? 0.08;
  const epochs = Math.max(10, Math.round(options.epochs ?? 600));
  const random = createRandom(options.seed ?? 321);
  const model: AutoencoderModel = {
    encoderWeights: randomMatrix(random, HIDDEN_SIZE, 2, 0.7),
    encoderBiases: new Array<number>(HIDDEN_SIZE).fill(0),
    bottleneckWeights: Array.from({ length: HIDDEN_SIZE }, () => (random() * 2 - 1) * 0.7),
    bottleneckBias: 0,
    decoderWeights: Array.from({ length: HIDDEN_SIZE }, () => [(random() * 2 - 1) * 0.7]),
    decoderBiases: new Array<number>(HIDDEN_SIZE).fill(0),
    outputWeights: randomMatrix(random, 2, HIDDEN_SIZE, 0.7),
    outputBiases: new Array<number>(2).fill(0),
    history: [],
    learningRate,
    epochs,
  };

  const stride = Math.max(1, Math.floor(epochs / 80));
  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const gradW1 = Array.from({ length: HIDDEN_SIZE }, () => [0, 0]);
    const gradB1 = new Array<number>(HIDDEN_SIZE).fill(0);
    const gradW2 = new Array<number>(HIDDEN_SIZE).fill(0);
    let gradB2 = 0;
    const gradW3 = Array.from({ length: HIDDEN_SIZE }, () => [0]);
    const gradB3 = new Array<number>(HIDDEN_SIZE).fill(0);
    const gradW4 = Array.from({ length: 2 }, () => [0, 0, 0]);
    const gradB4 = new Array<number>(2).fill(0);

    for (const sample of samples) {
      const { hidden1, latent, hidden2, output } = forward(model, sample.x1, sample.x2);
      const dOutput = [output[0] - sample.x1, output[1] - sample.x2];
      for (let out = 0; out < 2; out += 1) {
        gradB4[out] += dOutput[out];
        for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
          gradW4[out][hidden] += dOutput[out] * hidden2[hidden];
        }
      }
      const dHidden2 = Array.from({ length: HIDDEN_SIZE }, (_, hidden) => {
        let sum = 0;
        for (let out = 0; out < 2; out += 1) {
          sum += dOutput[out] * model.outputWeights[out][hidden];
        }
        return sum * (1 - hidden2[hidden] * hidden2[hidden]);
      });
      let dLatent = 0;
      for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
        gradB3[hidden] += dHidden2[hidden];
        gradW3[hidden][0] += dHidden2[hidden] * latent;
        dLatent += dHidden2[hidden] * model.decoderWeights[hidden][0];
      }
      gradB2 += dLatent;
      for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
        gradW2[hidden] += dLatent * hidden1[hidden];
      }
      const dHidden1 = Array.from({ length: HIDDEN_SIZE }, (_, hidden) => {
        return dLatent * model.bottleneckWeights[hidden] * (1 - hidden1[hidden] * hidden1[hidden]);
      });
      for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
        gradB1[hidden] += dHidden1[hidden];
        gradW1[hidden][0] += dHidden1[hidden] * sample.x1;
        gradW1[hidden][1] += dHidden1[hidden] * sample.x2;
      }
    }

    const scale = learningRate / samples.length;
    for (let out = 0; out < 2; out += 1) {
      model.outputBiases[out] -= scale * gradB4[out];
      for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
        model.outputWeights[out][hidden] -= scale * gradW4[out][hidden];
      }
    }
    for (let hidden = 0; hidden < HIDDEN_SIZE; hidden += 1) {
      model.decoderBiases[hidden] -= scale * gradB3[hidden];
      model.decoderWeights[hidden][0] -= scale * gradW3[hidden][0];
      model.bottleneckWeights[hidden] -= scale * gradW2[hidden];
      model.encoderBiases[hidden] -= scale * gradB1[hidden];
      model.encoderWeights[hidden][0] -= scale * gradW1[hidden][0];
      model.encoderWeights[hidden][1] -= scale * gradW1[hidden][1];
    }
    model.bottleneckBias -= scale * gradB2;

    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: reconstructionLoss(model, samples) });
    }
  }

  return model;
}

export function predictAutoencoder(
  model: AutoencoderModel,
  x1: number,
  x2: number,
): AutoencoderPrediction {
  const { latent, output } = forward(model, x1, x2);
  const error1 = output[0] - x1;
  const error2 = output[1] - x2;
  return {
    latent,
    reconstructed: [output[0], output[1]],
    error: Math.sqrt(error1 * error1 + error2 * error2),
  };
}
