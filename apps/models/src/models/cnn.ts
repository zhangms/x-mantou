import type { LossPoint } from './types';

export type CnnRow = {
  id: number;
  label: number;
  pixels: string;
};

export type CnnOptions = {
  filters?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type CnnModel = {
  filterCount: number;
  filters: number[][][];
  convBias: number[];
  denseWeights: number[][];
  denseBias: number[];
  learningRate: number;
  epochs: number;
  accuracy: number;
  history: LossPoint[];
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

const parseImage = (pixels: string): number[][] =>
  Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 8 }, (_, column) =>
      pixels[row * 8 + column] === '1' ? 1 : 0,
    ),
  );

const softmax = (logits: number[]): number[] => {
  const max = Math.max(...logits);
  const exps = logits.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
};

const convolve = (
  model: Pick<CnnModel, 'filters' | 'convBias'>,
  image: number[][],
): { features: number[]; preActivations: number[] } => {
  const features: number[] = [];
  const preActivations: number[] = [];
  for (let filter = 0; filter < model.filters.length; filter += 1) {
    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 6; column += 1) {
        let sum = model.convBias[filter];
        for (let kernelRow = 0; kernelRow < 3; kernelRow += 1) {
          for (let kernelColumn = 0; kernelColumn < 3; kernelColumn += 1) {
            sum +=
              model.filters[filter][kernelRow][kernelColumn] *
              image[row + kernelRow][column + kernelColumn];
          }
        }
        preActivations.push(sum);
        features.push(Math.max(0, sum));
      }
    }
  }
  return { features, preActivations };
};

const forwardLogits = (
  model: Pick<CnnModel, 'denseWeights' | 'denseBias'>,
  features: number[],
): number[] =>
  model.denseWeights.map(
    (row, output) =>
      model.denseBias[output] +
      row.reduce((sum, weight, index) => sum + weight * features[index], 0),
  );

export function trainCnn(rows: CnnRow[], options: CnnOptions = {}): CnnModel {
  const filterCount = Math.min(4, Math.max(1, Math.round(options.filters ?? 3)));
  const learningRate = Math.min(1, Math.max(0.01, options.learningRate ?? 0.25));
  const epochs = Math.max(20, Math.round(options.epochs ?? 120));
  const random = createRandom(options.seed ?? 53);
  const classCount = Math.max(...rows.map((row) => row.label)) + 1;
  const featureCount = filterCount * 36;
  const weight = () => (random() * 2 - 1) * 0.3;
  const model: CnnModel = {
    filterCount,
    filters: Array.from({ length: filterCount }, () =>
      Array.from({ length: 3 }, () => Array.from({ length: 3 }, weight)),
    ),
    convBias: new Array<number>(filterCount).fill(0),
    denseWeights: Array.from({ length: classCount }, () =>
      Array.from({ length: featureCount }, weight),
    ),
    denseBias: new Array<number>(classCount).fill(0),
    learningRate,
    epochs,
    accuracy: 0,
    history: [],
  };
  const dataset = rows.map((row) => ({
    label: row.label,
    image: parseImage(row.pixels),
  }));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const dFilters = Array.from({ length: filterCount }, () =>
      Array.from({ length: 3 }, () => new Array<number>(3).fill(0)),
    );
    const dConvBias = new Array<number>(filterCount).fill(0);
    const dDenseWeights = Array.from({ length: classCount }, () =>
      new Array<number>(featureCount).fill(0),
    );
    const dDenseBias = new Array<number>(classCount).fill(0);
    let lossSum = 0;

    for (const sample of dataset) {
      const { features, preActivations } = convolve(model, sample.image);
      const probabilities = softmax(forwardLogits(model, features));
      lossSum += -Math.log(Math.max(1e-12, probabilities[sample.label]));
      const dLogits = probabilities.map(
        (probability, index) => probability - (index === sample.label ? 1 : 0),
      );
      for (let output = 0; output < classCount; output += 1) {
        dDenseBias[output] += dLogits[output];
        for (let feature = 0; feature < featureCount; feature += 1) {
          dDenseWeights[output][feature] += dLogits[output] * features[feature];
        }
      }
      const dFeatures = new Array<number>(featureCount).fill(0);
      for (let feature = 0; feature < featureCount; feature += 1) {
        let sum = 0;
        for (let output = 0; output < classCount; output += 1) {
          sum += model.denseWeights[output][feature] * dLogits[output];
        }
        dFeatures[feature] = sum;
      }
      for (let filter = 0; filter < filterCount; filter += 1) {
        for (let row = 0; row < 6; row += 1) {
          for (let column = 0; column < 6; column += 1) {
            const index = filter * 36 + row * 6 + column;
            const dPre = dFeatures[index] * (preActivations[index] > 0 ? 1 : 0);
            dConvBias[filter] += dPre;
            for (let kernelRow = 0; kernelRow < 3; kernelRow += 1) {
              for (let kernelColumn = 0; kernelColumn < 3; kernelColumn += 1) {
                dFilters[filter][kernelRow][kernelColumn] +=
                  dPre * sample.image[row + kernelRow][column + kernelColumn];
              }
            }
          }
        }
      }
    }

    const scale = learningRate / Math.max(1, dataset.length);
    for (let filter = 0; filter < filterCount; filter += 1) {
      model.convBias[filter] -= scale * dConvBias[filter];
      for (let row = 0; row < 3; row += 1) {
        for (let column = 0; column < 3; column += 1) {
          model.filters[filter][row][column] -=
            scale * dFilters[filter][row][column];
        }
      }
    }
    for (let output = 0; output < classCount; output += 1) {
      model.denseBias[output] -= scale * dDenseBias[output];
      for (let feature = 0; feature < featureCount; feature += 1) {
        model.denseWeights[output][feature] -=
          scale * dDenseWeights[output][feature];
      }
    }
    model.history.push({ epoch, loss: lossSum / Math.max(1, dataset.length) });
  }

  let correct = 0;
  for (const row of rows) {
    if (predictCnn(model, row.pixels).label === row.label) {
      correct += 1;
    }
  }
  model.accuracy = rows.length === 0 ? 0 : correct / rows.length;
  return model;
}

export function predictCnn(
  model: CnnModel,
  pixels: string,
): { label: number; probabilities: number[] } {
  const { features } = convolve(model, parseImage(pixels));
  const probabilities = softmax(forwardLogits(model, features));
  let label = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[label]) {
      label = index;
    }
  }
  return { label, probabilities };
}
