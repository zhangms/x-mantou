import type { LossPoint } from './types';

export type VaeRow = {
  x1: number;
  x2: number;
};

export type VaeOptions = {
  hiddenSize?: number;
  learningRate?: number;
  beta?: number;
  epochs?: number;
  seed?: number;
};

export type VaeModel = {
  hiddenSize: number;
  learningRate: number;
  beta: number;
  epochs: number;
  encoderW: number[][];
  encoderB: number[];
  muW: number[][];
  muB: number[];
  logvarW: number[][];
  logvarB: number[];
  decoderW: number[][];
  decoderB: number[];
  outputW: number[][];
  outputB: number[];
  rmse: number;
  meanKl: number;
  history: LossPoint[];
};

export type VaeEncoding = {
  mu: [number, number];
  logvar: [number, number];
  reconstructed: [number, number];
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

const gaussian = (random: () => number): number => {
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = random();
  }
  while (v === 0) {
    v = random();
  }
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const matVec = (weights: number[][], bias: number[], input: number[]): number[] =>
  weights.map(
    (row, index) =>
      bias[index] +
      row.reduce((sum, weight, column) => sum + weight * input[column], 0),
  );

const decodeLatent = (
  model: Pick<VaeModel, 'decoderW' | 'decoderB' | 'outputW' | 'outputB'>,
  z1: number,
  z2: number,
): [number, number] => {
  const hidden = matVec(model.decoderW, model.decoderB, [z1, z2]).map(Math.tanh);
  const output = matVec(model.outputW, model.outputB, hidden);
  return [output[0] ?? 0, output[1] ?? 0];
};

export function trainVae(rows: VaeRow[], options: VaeOptions = {}): VaeModel {
  const hiddenSize = Math.max(4, Math.round(options.hiddenSize ?? 10));
  const learningRate = Math.min(0.3, Math.max(0.005, options.learningRate ?? 0.04));
  const beta = Math.min(3, Math.max(0, options.beta ?? 0.2));
  const epochs = Math.max(50, Math.round(options.epochs ?? 400));
  const random = createRandom(options.seed ?? 71);
  const weight = () => (random() * 2 - 1) * 0.3;
  const matrix = (rowsCount: number, columns: number) =>
    Array.from({ length: rowsCount }, () =>
      Array.from({ length: columns }, weight),
    );
  const model: VaeModel = {
    hiddenSize,
    learningRate,
    beta,
    epochs,
    encoderW: matrix(hiddenSize, 2),
    encoderB: new Array<number>(hiddenSize).fill(0),
    muW: matrix(2, hiddenSize),
    muB: [0, 0],
    logvarW: matrix(2, hiddenSize),
    logvarB: [0, 0],
    decoderW: matrix(hiddenSize, 2),
    decoderB: new Array<number>(hiddenSize).fill(0),
    outputW: matrix(2, hiddenSize),
    outputB: [0, 0],
    rmse: 0,
    meanKl: 0,
    history: [],
  };
  const count = Math.max(1, rows.length);
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const dEncoderW = matrix(hiddenSize, 2).map((row) => row.map(() => 0));
    const dEncoderB = new Array<number>(hiddenSize).fill(0);
    const dMuW = matrix(2, hiddenSize).map((row) => row.map(() => 0));
    const dMuB = [0, 0];
    const dLogvarW = matrix(2, hiddenSize).map((row) => row.map(() => 0));
    const dLogvarB = [0, 0];
    const dDecoderW = matrix(hiddenSize, 2).map((row) => row.map(() => 0));
    const dDecoderB = new Array<number>(hiddenSize).fill(0);
    const dOutputW = matrix(2, hiddenSize).map((row) => row.map(() => 0));
    const dOutputB = [0, 0];
    let totalLoss = 0;

    for (const row of rows) {
      const input = [row.x1, row.x2];
      const encodedHidden = matVec(model.encoderW, model.encoderB, input).map(Math.tanh);
      const muRaw = matVec(model.muW, model.muB, encodedHidden);
      const logvarRaw = matVec(model.logvarW, model.logvarB, encodedHidden);
      const mu = [muRaw[0] ?? 0, muRaw[1] ?? 0];
      const logvar = [
        Math.max(-8, Math.min(8, logvarRaw[0] ?? 0)),
        Math.max(-8, Math.min(8, logvarRaw[1] ?? 0)),
      ];
      const std = [Math.exp(0.5 * logvar[0]), Math.exp(0.5 * logvar[1])];
      const eps = [gaussian(random), gaussian(random)];
      const latent = [mu[0] + std[0] * eps[0], mu[1] + std[1] * eps[1]];
      const decoderHidden = matVec(model.decoderW, model.decoderB, latent).map(Math.tanh);
      const reconstructed = matVec(model.outputW, model.outputB, decoderHidden);
      const reconError = [
        (reconstructed[0] ?? 0) - row.x1,
        (reconstructed[1] ?? 0) - row.x2,
      ];
      const reconLoss = 0.5 * (reconError[0] ** 2 + reconError[1] ** 2);
      const klLoss = [0, 1].reduce(
        (sum, index) =>
          sum +
          0.5 *
            (mu[index] * mu[index] +
              Math.exp(logvar[index]) -
              1 -
              logvar[index]),
        0,
      );
      totalLoss += reconLoss + beta * klLoss;

      for (let output = 0; output < 2; output += 1) {
        dOutputB[output] += reconError[output];
        for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
          dOutputW[output][hidden] += reconError[output] * decoderHidden[hidden];
        }
      }
      const dDecoderHidden = new Array<number>(hiddenSize).fill(0);
      for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
        let sum = 0;
        for (let output = 0; output < 2; output += 1) {
          sum += model.outputW[output][hidden] * reconError[output];
        }
        dDecoderHidden[hidden] = sum;
      }
      const dDecoderRaw = dDecoderHidden.map(
        (value, index) => value * (1 - decoderHidden[index] * decoderHidden[index]),
      );
      const dLatent = [0, 0];
      for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
        dDecoderB[hidden] += dDecoderRaw[hidden];
        for (let latentIndex = 0; latentIndex < 2; latentIndex += 1) {
          dDecoderW[hidden][latentIndex] += dDecoderRaw[hidden] * latent[latentIndex];
        }
      }
      for (let latentIndex = 0; latentIndex < 2; latentIndex += 1) {
        let sum = 0;
        for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
          sum += model.decoderW[hidden][latentIndex] * dDecoderRaw[hidden];
        }
        dLatent[latentIndex] = sum;
      }
      const dMu = [
        dLatent[0] + beta * mu[0],
        dLatent[1] + beta * mu[1],
      ];
      const dLogvar = [
        dLatent[0] * eps[0] * 0.5 * std[0] +
          beta * 0.5 * (Math.exp(logvar[0]) - 1),
        dLatent[1] * eps[1] * 0.5 * std[1] +
          beta * 0.5 * (Math.exp(logvar[1]) - 1),
      ];
      for (let latentIndex = 0; latentIndex < 2; latentIndex += 1) {
        dMuB[latentIndex] += dMu[latentIndex];
        dLogvarB[latentIndex] += dLogvar[latentIndex];
        for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
          dMuW[latentIndex][hidden] += dMu[latentIndex] * encodedHidden[hidden];
          dLogvarW[latentIndex][hidden] +=
            dLogvar[latentIndex] * encodedHidden[hidden];
        }
      }
      const dEncodedHidden = new Array<number>(hiddenSize).fill(0);
      for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
        let sum = 0;
        for (let latentIndex = 0; latentIndex < 2; latentIndex += 1) {
          sum +=
            model.muW[latentIndex][hidden] * dMu[latentIndex] +
            model.logvarW[latentIndex][hidden] * dLogvar[latentIndex];
        }
        dEncodedHidden[hidden] = sum;
      }
      const dEncodedRaw = dEncodedHidden.map(
        (value, index) => value * (1 - encodedHidden[index] * encodedHidden[index]),
      );
      for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
        dEncoderB[hidden] += dEncodedRaw[hidden];
        for (let inputIndex = 0; inputIndex < 2; inputIndex += 1) {
          dEncoderW[hidden][inputIndex] += dEncodedRaw[hidden] * input[inputIndex];
        }
      }
    }

    const scale = learningRate / count;
    const apply = (
      target: number[][],
      gradient: number[][],
    ): void => {
      for (let row = 0; row < target.length; row += 1) {
        for (let column = 0; column < target[row].length; column += 1) {
          target[row][column] -= scale * gradient[row][column];
        }
      }
    };
    const applyVector = (target: number[], gradient: number[]): void => {
      for (let index = 0; index < target.length; index += 1) {
        target[index] -= scale * gradient[index];
      }
    };
    apply(model.encoderW, dEncoderW);
    applyVector(model.encoderB, dEncoderB);
    apply(model.muW, dMuW);
    applyVector(model.muB, dMuB);
    apply(model.logvarW, dLogvarW);
    applyVector(model.logvarB, dLogvarB);
    apply(model.decoderW, dDecoderW);
    applyVector(model.decoderB, dDecoderB);
    apply(model.outputW, dOutputW);
    applyVector(model.outputB, dOutputB);

    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: totalLoss / count });
    }
  }

  let squaredError = 0;
  let klSum = 0;
  for (const row of rows) {
    const encoding = encodeVae(model, row.x1, row.x2);
    squaredError +=
      (encoding.reconstructed[0] - row.x1) ** 2 +
      (encoding.reconstructed[1] - row.x2) ** 2;
    klSum += encoding.logvar.reduce(
      (sum, value, index) =>
        sum +
        0.5 *
          (encoding.mu[index] * encoding.mu[index] +
            Math.exp(value) -
            1 -
            value),
      0,
    );
  }
  model.rmse = Math.sqrt(squaredError / Math.max(1, rows.length));
  model.meanKl = klSum / Math.max(1, rows.length);
  return model;
}

export function encodeVae(
  model: Pick<VaeModel, 'encoderW' | 'encoderB' | 'muW' | 'muB' | 'logvarW' | 'logvarB' | 'decoderW' | 'decoderB' | 'outputW' | 'outputB'>,
  x1: number,
  x2: number,
): VaeEncoding {
  const hidden = matVec(model.encoderW, model.encoderB, [x1, x2]).map(Math.tanh);
  const muRaw = matVec(model.muW, model.muB, hidden);
  const logvarRaw = matVec(model.logvarW, model.logvarB, hidden);
  const mu: [number, number] = [muRaw[0] ?? 0, muRaw[1] ?? 0];
  const logvar: [number, number] = [
    Math.max(-8, Math.min(8, logvarRaw[0] ?? 0)),
    Math.max(-8, Math.min(8, logvarRaw[1] ?? 0)),
  ];
  return {
    mu,
    logvar,
    reconstructed: decodeLatent(model, mu[0], mu[1]),
  };
}

