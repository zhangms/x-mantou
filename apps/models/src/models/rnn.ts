import type { LossPoint } from './types';

export type RnnRow = {
  id: number;
  text: string;
};

export type RnnOptions = {
  hiddenSize?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type RnnModel = {
  vocabulary: string[];
  hiddenSize: number;
  wx: number[][];
  wh: number[][];
  bh: number[];
  wy: number[][];
  by: number[];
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

const softmax = (logits: number[]): number[] => {
  const max = Math.max(...logits);
  const exps = logits.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
};

const stepHidden = (
  model: Pick<RnnModel, 'wx' | 'wh' | 'bh'>,
  inputIndex: number,
  previous: number[],
): number[] =>
  Array.from({ length: model.wx.length }, (_, row) => {
    let sum = model.bh[row] + model.wx[row][inputIndex];
    for (let column = 0; column < previous.length; column += 1) {
      sum += model.wh[row][column] * previous[column];
    }
    return Math.tanh(sum);
  });

const outputProbabilities = (
  model: Pick<RnnModel, 'wy' | 'by'>,
  hidden: number[],
): number[] =>
  softmax(
    model.wy.map((row, output) => {
      let sum = model.by[output];
      for (let column = 0; column < hidden.length; column += 1) {
        sum += row[column] * hidden[column];
      }
      return sum;
    }),
  );

export function trainRnn(rows: RnnRow[], options: RnnOptions = {}): RnnModel {
  const hiddenSize = Math.max(2, Math.round(options.hiddenSize ?? 6));
  const learningRate = Math.min(1, Math.max(0.01, options.learningRate ?? 0.3));
  const epochs = Math.max(20, Math.round(options.epochs ?? 300));
  const random = createRandom(options.seed ?? 23);
  const vocabulary: string[] = [];
  const wordIndex = new Map<string, number>();
  const sequences: number[][] = [];
  for (const row of rows) {
    const tokens = row.text.split(/\s+/).filter((token) => token.length > 0);
    const indices = tokens.map((token) => {
      let index = wordIndex.get(token);
      if (index === undefined) {
        index = vocabulary.length;
        vocabulary.push(token);
        wordIndex.set(token, index);
      }
      return index;
    });
    sequences.push(indices);
  }
  const vocabSize = Math.max(1, vocabulary.length);
  const weight = () => (random() * 2 - 1) * 0.6;
  const model: RnnModel = {
    vocabulary,
    hiddenSize,
    wx: Array.from({ length: hiddenSize }, () =>
      Array.from({ length: vocabSize }, weight),
    ),
    wh: Array.from({ length: hiddenSize }, () =>
      Array.from({ length: hiddenSize }, weight),
    ),
    bh: new Array<number>(hiddenSize).fill(0),
    wy: Array.from({ length: vocabSize }, () =>
      Array.from({ length: hiddenSize }, weight),
    ),
    by: new Array<number>(vocabSize).fill(0),
    learningRate,
    epochs,
    accuracy: 0,
    history: [],
  };

  let predictionCount = 0;
  for (const sequence of sequences) {
    predictionCount += Math.max(0, sequence.length - 1);
  }
  const divisor = Math.max(1, predictionCount);

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const dWx = Array.from({ length: hiddenSize }, () => new Array<number>(vocabSize).fill(0));
    const dWh = Array.from({ length: hiddenSize }, () => new Array<number>(hiddenSize).fill(0));
    const dWy = Array.from({ length: vocabSize }, () => new Array<number>(hiddenSize).fill(0));
    const dBh = new Array<number>(hiddenSize).fill(0);
    const dBy = new Array<number>(vocabSize).fill(0);
    let lossSum = 0;

    for (const sequence of sequences) {
      let previous = new Array<number>(hiddenSize).fill(0);
      const steps: Array<{
        inputIndex: number;
        previous: number[];
        hidden: number[];
        probabilities: number[];
        target: number;
      }> = [];
      for (let step = 0; step < sequence.length - 1; step += 1) {
        const inputIndex = sequence[step];
        const hidden = stepHidden(model, inputIndex, previous);
        const probabilities = outputProbabilities(model, hidden);
        const target = sequence[step + 1];
        lossSum += -Math.log(Math.max(1e-12, probabilities[target]));
        steps.push({ inputIndex, previous, hidden, probabilities, target });
        previous = hidden;
      }
      let dhNext = new Array<number>(hiddenSize).fill(0);
      for (let step = steps.length - 1; step >= 0; step -= 1) {
        const current = steps[step];
        const dLogits = current.probabilities.map(
          (probability, index) => probability - (index === current.target ? 1 : 0),
        );
        for (let output = 0; output < vocabSize; output += 1) {
          dBy[output] += dLogits[output];
          for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
            dWy[output][hidden] += dLogits[output] * current.hidden[hidden];
          }
        }
        const dHidden = Array.from({ length: hiddenSize }, (_, index) => {
          let sum = dhNext[index];
          for (let output = 0; output < vocabSize; output += 1) {
            sum += model.wy[output][index] * dLogits[output];
          }
          return sum;
        });
        const dRaw = dHidden.map(
          (value, index) => value * (1 - current.hidden[index] * current.hidden[index]),
        );
        for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
          dBh[hidden] += dRaw[hidden];
          dWx[hidden][current.inputIndex] += dRaw[hidden];
          for (let previousIndex = 0; previousIndex < hiddenSize; previousIndex += 1) {
            dWh[hidden][previousIndex] += dRaw[hidden] * current.previous[previousIndex];
          }
        }
        dhNext = Array.from({ length: hiddenSize }, (_, index) => {
          let sum = 0;
          for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
            sum += model.wh[hidden][index] * dRaw[hidden];
          }
          return sum;
        });
      }
    }

    const scale = learningRate / divisor;
    for (let row = 0; row < hiddenSize; row += 1) {
      model.bh[row] -= scale * dBh[row];
      for (let column = 0; column < vocabSize; column += 1) {
        model.wx[row][column] -= scale * dWx[row][column];
      }
      for (let column = 0; column < hiddenSize; column += 1) {
        model.wh[row][column] -= scale * dWh[row][column];
      }
    }
    for (let output = 0; output < vocabSize; output += 1) {
      model.by[output] -= scale * dBy[output];
      for (let column = 0; column < hiddenSize; column += 1) {
        model.wy[output][column] -= scale * dWy[output][column];
      }
    }
    model.history.push({ epoch, loss: lossSum / divisor });
  }

  let correct = 0;
  let total = 0;
  for (const sequence of sequences) {
    let previous = new Array<number>(hiddenSize).fill(0);
    for (let step = 0; step < sequence.length - 1; step += 1) {
      const hidden = stepHidden(model, sequence[step], previous);
      const probabilities = outputProbabilities(model, hidden);
      let best = 0;
      for (let index = 1; index < probabilities.length; index += 1) {
        if (probabilities[index] > probabilities[best]) {
          best = index;
        }
      }
      if (best === sequence[step + 1]) {
        correct += 1;
      }
      total += 1;
      previous = hidden;
    }
  }
  model.accuracy = total === 0 ? 0 : correct / total;
  return model;
}

const seedIndices = (model: RnnModel, seedTokens: string[]): number[] =>
  seedTokens
    .map((token) => model.vocabulary.indexOf(token))
    .filter((index) => index >= 0);

const runHidden = (model: RnnModel, indices: number[]): number[] => {
  let hidden = new Array<number>(model.hiddenSize).fill(0);
  for (const index of indices) {
    hidden = stepHidden(model, index, hidden);
  }
  return hidden;
};

export function predictNextRnn(model: RnnModel, seedTokens: string[]): number[] {
  const hidden = runHidden(model, seedIndices(model, seedTokens));
  return outputProbabilities(model, hidden);
}

export function generateRnn(
  model: RnnModel,
  seedTokens: string[],
  length: number,
): { tokens: string[]; probabilities: number[] } {
  let hidden = runHidden(model, seedIndices(model, seedTokens));
  const tokens: string[] = [];
  const probabilities: number[] = [];
  for (let step = 0; step < length; step += 1) {
    const probs = outputProbabilities(model, hidden);
    let best = 0;
    for (let index = 1; index < probs.length; index += 1) {
      if (probs[index] > probs[best]) {
        best = index;
      }
    }
    tokens.push(model.vocabulary[best]);
    probabilities.push(probs[best]);
    hidden = stepHidden(model, best, hidden);
  }
  return { tokens, probabilities };
}
