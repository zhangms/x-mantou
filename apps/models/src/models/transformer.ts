import type { LossPoint } from './types';

export type TransformerRow = {
  id: number;
  text: string;
};

export type TransformerOptions = {
  dModel?: number;
  heads?: number;
  hiddenSize?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type TransformerModel = {
  vocabulary: string[];
  dModel: number;
  heads: number;
  headSize: number;
  hiddenSize: number;
  maxLength: number;
  embeddings: number[][];
  positions: number[][];
  queryWeights: number[][][];
  keyWeights: number[][][];
  valueWeights: number[][][];
  outputWeights: number[][];
  ffnInputWeights: number[][];
  ffnInputBias: number[];
  ffnOutputWeights: number[][];
  ffnOutputBias: number[];
  outputHeadWeights: number[][];
  outputHeadBias: number[];
  learningRate: number;
  epochs: number;
  accuracy: number;
  history: LossPoint[];
};

export type TransformerAttention = {
  tokens: string[];
  weights: number[][];
};

type HeadCache = {
  query: number[][];
  key: number[][];
  value: number[][];
  attention: number[][];
};

type SequenceCache = {
  input: number[][];
  heads: HeadCache[];
  concatenated: number[][];
  residual: number[][];
  hiddenPre: number[][];
  hidden: number[][];
  block: number[][];
  probabilities: number[][];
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

const matrix = (rows: number, columns: number, fill: () => number): number[][] =>
  Array.from({ length: rows }, () => Array.from({ length: columns }, fill));

const cube = (
  depth: number,
  rows: number,
  columns: number,
  fill: () => number,
): number[][][] =>
  Array.from({ length: depth }, () => matrix(rows, columns, fill));

const softmax = (logits: number[]): number[] => {
  const max = Math.max(...logits);
  const exps = logits.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
};

const softmaxRow = (scores: number[], length: number): number[] => {
  const row = new Array<number>(length).fill(0);
  const active = scores.slice(0, length);
  const max = Math.max(...active);
  const exps = active.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  for (let index = 0; index < length; index += 1) {
    row[index] = exps[index] / total;
  }
  return row;
};

const project = (
  input: number[][],
  weights: number[][],
  columns: number,
): number[][] =>
  input.map((row) => {
    const output = new Array<number>(columns).fill(0);
    for (let source = 0; source < row.length; source += 1) {
      const value = row[source];
      for (let column = 0; column < columns; column += 1) {
        output[column] += value * weights[source][column];
      }
    }
    return output;
  });

const forwardSequence = (
  model: TransformerModel,
  indices: number[],
): SequenceCache => {
  const length = indices.length;
  const dimension = model.dModel;
  const headSize = model.headSize;
  const scale = 1 / Math.sqrt(headSize);
  const input = indices.map((token, position) =>
    Array.from(
      { length: dimension },
      (_, column) => model.embeddings[token][column] + model.positions[position][column],
    ),
  );
  const concatenated = matrix(length, dimension, () => 0);
  const heads: HeadCache[] = [];
  for (let head = 0; head < model.heads; head += 1) {
    const query = project(input, model.queryWeights[head], headSize);
    const key = project(input, model.keyWeights[head], headSize);
    const value = project(input, model.valueWeights[head], headSize);
    const attention = matrix(length, length, () => 0);
    for (let row = 0; row < length; row += 1) {
      const scores = new Array<number>(row + 1).fill(0);
      for (let column = 0; column <= row; column += 1) {
        let sum = 0;
        for (let latent = 0; latent < headSize; latent += 1) {
          sum += query[row][latent] * key[column][latent];
        }
        scores[column] = sum * scale;
      }
      const probabilities = softmaxRow(scores, row + 1);
      for (let column = 0; column <= row; column += 1) {
        attention[row][column] = probabilities[column];
      }
    }
    heads.push({ query, key, value, attention });
    for (let row = 0; row < length; row += 1) {
      for (let latent = 0; latent < headSize; latent += 1) {
        let sum = 0;
        for (let column = 0; column <= row; column += 1) {
          sum += attention[row][column] * value[column][latent];
        }
        concatenated[row][head * headSize + latent] = sum;
      }
    }
  }
  const attentionOutput = project(concatenated, model.outputWeights, dimension);
  const residual = input.map((row, position) =>
    row.map((value, column) => value + attentionOutput[position][column]),
  );
  const hiddenPre = residual.map((row) =>
    Array.from({ length: model.hiddenSize }, (_, hidden) => {
      let sum = model.ffnInputBias[hidden];
      for (let column = 0; column < dimension; column += 1) {
        sum += row[column] * model.ffnInputWeights[column][hidden];
      }
      return sum;
    }),
  );
  const hidden = hiddenPre.map((row) =>
    row.map((value) => (value > 0 ? value : 0)),
  );
  const ffnOutput = hidden.map((row) =>
    Array.from({ length: dimension }, (_, column) => {
      let sum = model.ffnOutputBias[column];
      for (let inner = 0; inner < model.hiddenSize; inner += 1) {
        sum += row[inner] * model.ffnOutputWeights[inner][column];
      }
      return sum;
    }),
  );
  const block = residual.map((row, position) =>
    row.map((value, column) => value + ffnOutput[position][column]),
  );
  const probabilities = block.map((row) => {
    const logits = model.outputHeadWeights.map((weights, token) => {
      let sum = model.outputHeadBias[token];
      for (let column = 0; column < dimension; column += 1) {
        sum += weights[column] * row[column];
      }
      return sum;
    });
    return softmax(logits);
  });
  return {
    input,
    heads,
    concatenated,
    residual,
    hiddenPre,
    hidden,
    block,
    probabilities,
  };
};

const parseTokens = (model: TransformerModel, text: string): number[] =>
  text
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map((token) => model.vocabulary.indexOf(token))
    .filter((index) => index >= 0)
    .slice(0, model.maxLength);

export function trainTransformer(
  rows: TransformerRow[],
  options: TransformerOptions = {},
): TransformerModel {
  const dModel = Math.max(4, Math.min(16, Math.round(options.dModel ?? 8)));
  let heads = Math.max(1, Math.min(dModel, Math.round(options.heads ?? 2)));
  while (heads > 1 && dModel % heads !== 0) {
    heads -= 1;
  }
  const headSize = dModel / heads;
  const hiddenSize = Math.max(4, Math.min(32, Math.round(options.hiddenSize ?? 16)));
  const learningRate = Math.min(1, Math.max(0.01, options.learningRate ?? 0.2));
  const epochs = Math.max(20, Math.round(options.epochs ?? 320));
  const random = createRandom(options.seed ?? 37);
  const vocabulary: string[] = [];
  for (const row of rows) {
    for (const token of row.text.split(/\s+/).filter((item) => item.length > 0)) {
      if (!vocabulary.includes(token)) {
        vocabulary.push(token);
      }
    }
  }
  const vocabSize = Math.max(1, vocabulary.length);
  const maxLength = Math.max(
    2,
    ...rows.map((row) => row.text.split(/\s+/).filter((item) => item.length > 0).length),
  );
  const weight = () => (random() * 2 - 1) * 0.45;
  const model: TransformerModel = {
    vocabulary,
    dModel,
    heads,
    headSize,
    hiddenSize,
    maxLength,
    embeddings: matrix(vocabSize, dModel, weight),
    positions: matrix(maxLength, dModel, () => (random() * 2 - 1) * 0.1),
    queryWeights: cube(heads, dModel, headSize, weight),
    keyWeights: cube(heads, dModel, headSize, weight),
    valueWeights: cube(heads, dModel, headSize, weight),
    outputWeights: matrix(dModel, dModel, weight),
    ffnInputWeights: matrix(dModel, hiddenSize, weight),
    ffnInputBias: new Array<number>(hiddenSize).fill(0),
    ffnOutputWeights: matrix(hiddenSize, dModel, weight),
    ffnOutputBias: new Array<number>(dModel).fill(0),
    outputHeadWeights: matrix(vocabSize, dModel, weight),
    outputHeadBias: new Array<number>(vocabSize).fill(0),
    learningRate,
    epochs,
    accuracy: 0,
    history: [],
  };
  const sequences = rows
    .map((row) => parseTokens(model, row.text))
    .filter((indices) => indices.length > 1);
  let predictionCount = 0;
  for (const indices of sequences) {
    predictionCount += indices.length - 1;
  }
  const divisor = Math.max(1, predictionCount);
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const dEmbeddings = matrix(vocabSize, dModel, () => 0);
    const dPositions = matrix(maxLength, dModel, () => 0);
    const dQuery = cube(heads, dModel, headSize, () => 0);
    const dKey = cube(heads, dModel, headSize, () => 0);
    const dValue = cube(heads, dModel, headSize, () => 0);
    const dOutput = matrix(dModel, dModel, () => 0);
    const dFfnInput = matrix(dModel, hiddenSize, () => 0);
    const dFfnInputBias = new Array<number>(hiddenSize).fill(0);
    const dFfnOutput = matrix(hiddenSize, dModel, () => 0);
    const dFfnOutputBias = new Array<number>(dModel).fill(0);
    const dHeadWeights = matrix(vocabSize, dModel, () => 0);
    const dHeadBias = new Array<number>(vocabSize).fill(0);
    let lossSum = 0;

    for (const indices of sequences) {
      const cache = forwardSequence(model, indices);
      const length = indices.length;
      const scale = 1 / Math.sqrt(headSize);
      const dInput = matrix(length, dModel, () => 0);
      const dResidual = matrix(length, dModel, () => 0);
      const dBlock = matrix(length, dModel, () => 0);

      for (let position = 0; position < length - 1; position += 1) {
        const probabilities = cache.probabilities[position];
        const target = indices[position + 1];
        lossSum += -Math.log(Math.max(1e-12, probabilities[target]));
        const dLogits = probabilities.map((probability, token) =>
          probability - (token === target ? 1 : 0),
        );
        const blockRow = cache.block[position];
        for (let token = 0; token < vocabSize; token += 1) {
          const gradient = dLogits[token];
          dHeadBias[token] += gradient;
          for (let column = 0; column < dModel; column += 1) {
            dHeadWeights[token][column] += gradient * blockRow[column];
          }
        }
        for (let column = 0; column < dModel; column += 1) {
          let sum = 0;
          for (let token = 0; token < vocabSize; token += 1) {
            sum += dLogits[token] * model.outputHeadWeights[token][column];
          }
          dBlock[position][column] = sum;
          dResidual[position][column] = sum;
        }
      }

      for (let position = 0; position < length; position += 1) {
        const dHidden = new Array<number>(hiddenSize).fill(0);
        for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
          if (cache.hiddenPre[position][hidden] <= 0) {
            continue;
          }
          let sum = 0;
          for (let column = 0; column < dModel; column += 1) {
            sum += dBlock[position][column] * model.ffnOutputWeights[hidden][column];
          }
          dHidden[hidden] = sum;
          dFfnInputBias[hidden] += sum;
          for (let column = 0; column < dModel; column += 1) {
            dFfnInput[column][hidden] += cache.residual[position][column] * sum;
          }
        }
        for (let column = 0; column < dModel; column += 1) {
          dFfnOutputBias[column] += dBlock[position][column];
          for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
            dFfnOutput[hidden][column] +=
              cache.hidden[position][hidden] * dBlock[position][column];
          }
        }
        for (let column = 0; column < dModel; column += 1) {
          let sum = 0;
          for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
            sum += dHidden[hidden] * model.ffnInputWeights[column][hidden];
          }
          dResidual[position][column] += sum;
        }
      }

      const dConcatenated = matrix(length, dModel, () => 0);
      for (let position = 0; position < length; position += 1) {
        const concatenatedRow = cache.concatenated[position];
        for (let source = 0; source < dModel; source += 1) {
          for (let column = 0; column < dModel; column += 1) {
            dOutput[source][column] +=
              concatenatedRow[source] * dResidual[position][column];
          }
        }
        for (let source = 0; source < dModel; source += 1) {
          let sum = 0;
          for (let column = 0; column < dModel; column += 1) {
            sum += dResidual[position][column] * model.outputWeights[source][column];
          }
          dConcatenated[position][source] = sum;
        }
        for (let column = 0; column < dModel; column += 1) {
          dInput[position][column] += dResidual[position][column];
        }
      }

      for (let head = 0; head < model.heads; head += 1) {
        const headCache = cache.heads[head];
        const offset = head * headSize;
        const dContext = matrix(length, headSize, () => 0);
        for (let position = 0; position < length; position += 1) {
          for (let latent = 0; latent < headSize; latent += 1) {
            dContext[position][latent] = dConcatenated[position][offset + latent];
          }
        }
        const dQueryHead = matrix(length, headSize, () => 0);
        const dKeyHead = matrix(length, headSize, () => 0);
        const dValueHead = matrix(length, headSize, () => 0);
        for (let row = 0; row < length; row += 1) {
          const dAttention = new Array<number>(row + 1).fill(0);
          for (let column = 0; column <= row; column += 1) {
            let sum = 0;
            for (let latent = 0; latent < headSize; latent += 1) {
              sum += dContext[row][latent] * headCache.value[column][latent];
            }
            dAttention[column] = sum;
            for (let latent = 0; latent < headSize; latent += 1) {
              dValueHead[column][latent] +=
                headCache.attention[row][column] * dContext[row][latent];
            }
          }
          let weighted = 0;
          for (let column = 0; column <= row; column += 1) {
            weighted += headCache.attention[row][column] * dAttention[column];
          }
          for (let column = 0; column <= row; column += 1) {
            const gradient =
              headCache.attention[row][column] * (dAttention[column] - weighted) * scale;
            for (let latent = 0; latent < headSize; latent += 1) {
              dQueryHead[row][latent] += gradient * headCache.key[column][latent];
              dKeyHead[column][latent] += gradient * headCache.query[row][latent];
            }
          }
        }
        for (let position = 0; position < length; position += 1) {
          const inputRow = cache.input[position];
          for (let column = 0; column < dModel; column += 1) {
            for (let latent = 0; latent < headSize; latent += 1) {
              const q = dQueryHead[position][latent];
              const k = dKeyHead[position][latent];
              const v = dValueHead[position][latent];
              dQuery[head][column][latent] += inputRow[column] * q;
              dKey[head][column][latent] += inputRow[column] * k;
              dValue[head][column][latent] += inputRow[column] * v;
              dInput[position][column] +=
                q * model.queryWeights[head][column][latent] +
                k * model.keyWeights[head][column][latent] +
                v * model.valueWeights[head][column][latent];
            }
          }
        }
      }

      for (let position = 0; position < length; position += 1) {
        const token = indices[position];
        for (let column = 0; column < dModel; column += 1) {
          dEmbeddings[token][column] += dInput[position][column];
          dPositions[position][column] += dInput[position][column];
        }
      }
    }

    const step = learningRate / divisor;
    for (let row = 0; row < vocabSize; row += 1) {
      for (let column = 0; column < dModel; column += 1) {
        model.embeddings[row][column] -= step * dEmbeddings[row][column];
        model.outputHeadWeights[row][column] -= step * dHeadWeights[row][column];
      }
      model.outputHeadBias[row] -= step * dHeadBias[row];
    }
    for (let row = 0; row < maxLength; row += 1) {
      for (let column = 0; column < dModel; column += 1) {
        model.positions[row][column] -= step * dPositions[row][column];
      }
    }
    for (let head = 0; head < heads; head += 1) {
      for (let row = 0; row < dModel; row += 1) {
        for (let column = 0; column < headSize; column += 1) {
          model.queryWeights[head][row][column] -= step * dQuery[head][row][column];
          model.keyWeights[head][row][column] -= step * dKey[head][row][column];
          model.valueWeights[head][row][column] -= step * dValue[head][row][column];
        }
      }
    }
    for (let row = 0; row < dModel; row += 1) {
      for (let column = 0; column < dModel; column += 1) {
        model.outputWeights[row][column] -= step * dOutput[row][column];
      }
    }
    for (let row = 0; row < dModel; row += 1) {
      for (let column = 0; column < hiddenSize; column += 1) {
        model.ffnInputWeights[row][column] -= step * dFfnInput[row][column];
      }
    }
    for (let hidden = 0; hidden < hiddenSize; hidden += 1) {
      model.ffnInputBias[hidden] -= step * dFfnInputBias[hidden];
      for (let column = 0; column < dModel; column += 1) {
        model.ffnOutputWeights[hidden][column] -= step * dFfnOutput[hidden][column];
      }
    }
    for (let column = 0; column < dModel; column += 1) {
      model.ffnOutputBias[column] -= step * dFfnOutputBias[column];
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      model.history.push({ epoch, loss: lossSum / divisor });
    }
  }

  let correct = 0;
  let total = 0;
  for (const indices of sequences) {
    const cache = forwardSequence(model, indices);
    for (let position = 0; position < indices.length - 1; position += 1) {
      const probabilities = cache.probabilities[position];
      let best = 0;
      for (let token = 1; token < probabilities.length; token += 1) {
        if (probabilities[token] > probabilities[best]) {
          best = token;
        }
      }
      if (best === indices[position + 1]) {
        correct += 1;
      }
      total += 1;
    }
  }
  model.accuracy = total === 0 ? 0 : correct / total;
  return model;
}

const resolveSeed = (model: TransformerModel, seedTokens: string[]): number[] => {
  const indices = seedTokens
    .map((token) => model.vocabulary.indexOf(token))
    .filter((index) => index >= 0)
    .slice(-model.maxLength);
  return indices.length > 0 ? indices : [0];
};

export function predictNextTransformer(
  model: TransformerModel,
  seedTokens: string[],
): number[] {
  const indices = resolveSeed(model, seedTokens);
  const cache = forwardSequence(model, indices);
  return cache.probabilities[indices.length - 1];
}

export function transformerAttention(
  model: TransformerModel,
  seedTokens: string[],
): TransformerAttention[] {
  const indices = resolveSeed(model, seedTokens);
  const cache = forwardSequence(model, indices);
  const tokens = indices.map((index) => model.vocabulary[index] ?? '');
  return cache.heads.map((head) => ({
    tokens,
    weights: head.attention,
  }));
}

export function generateTransformer(
  model: TransformerModel,
  seedTokens: string[],
  length: number,
): { tokens: string[]; probabilities: number[] } {
  const indices = [...resolveSeed(model, seedTokens)];
  const tokens: string[] = [];
  const probabilities: number[] = [];
  for (let step = 0; step < length; step += 1) {
    const window = indices.slice(-model.maxLength);
    const cache = forwardSequence(model, window);
    const distribution = cache.probabilities[window.length - 1];
    let best = 0;
    for (let token = 1; token < distribution.length; token += 1) {
      if (distribution[token] > distribution[best]) {
        best = token;
      }
    }
    tokens.push(model.vocabulary[best] ?? '');
    probabilities.push(distribution[best] ?? 0);
    indices.push(best);
  }
  return { tokens, probabilities };
}
