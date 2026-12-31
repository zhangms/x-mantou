import type { LossPoint } from './types';

export type SentenceRow = {
  id: number;
  text: string;
};

export type Word2VecOptions = {
  window?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type Word2VecModel = {
  vocabulary: string[];
  embeddings: number[][];
  pairCount: number;
  window: number;
  learningRate: number;
  epochs: number;
  history: LossPoint[];
};

export type SimilarWord = {
  word: string;
  similarity: number;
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

export function trainWord2Vec(
  rows: SentenceRow[],
  options: Word2VecOptions = {},
): Word2VecModel {
  const window = Math.max(1, Math.round(options.window ?? 2));
  const learningRate = Math.max(0.005, options.learningRate ?? 0.06);
  const epochs = Math.max(10, Math.round(options.epochs ?? 120));
  const random = createRandom(options.seed ?? 7);
  const vocabulary: string[] = [];
  const wordIndex = new Map<string, number>();
  const sentenceIndices: number[][] = [];

  for (const row of rows) {
    const tokens = row.text.split(/\s+/).filter((token) => token.length > 0);
    const indices: number[] = [];
    for (const token of tokens) {
      let index = wordIndex.get(token);
      if (index === undefined) {
        index = vocabulary.length;
        vocabulary.push(token);
        wordIndex.set(token, index);
      }
      indices.push(index);
    }
    sentenceIndices.push(indices);
  }

  const pairs: Array<[number, number]> = [];
  for (const sentence of sentenceIndices) {
    for (let center = 0; center < sentence.length; center += 1) {
      const start = Math.max(0, center - window);
      const end = Math.min(sentence.length - 1, center + window);
      for (let context = start; context <= end; context += 1) {
        if (context !== center) {
          pairs.push([sentence[center], sentence[context]]);
        }
      }
    }
  }

  const initialize = (): number[][] =>
    Array.from({ length: vocabulary.length }, () => [
      (random() * 2 - 1) * 0.5,
      (random() * 2 - 1) * 0.5,
    ]);
  const inputVectors = initialize();
  const outputVectors = initialize();
  const history: LossPoint[] = [];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    let lossSum = 0;
    for (const [center, context] of pairs) {
      const centerVector = inputVectors[center];
      const scores = outputVectors.map(
        (vector) => vector[0] * centerVector[0] + vector[1] * centerVector[1],
      );
      const maxScore = Math.max(...scores);
      const exps = scores.map((score) => Math.exp(score - maxScore));
      const total = exps.reduce((sum, value) => sum + value, 0) || 1;
      const probabilities = exps.map((value) => value / total);
      lossSum += -Math.log(Math.max(1e-12, probabilities[context]));
      const errors = probabilities.map(
        (probability, index) => (index === context ? 1 : 0) - probability,
      );
      let gradient0 = 0;
      let gradient1 = 0;
      for (let index = 0; index < vocabulary.length; index += 1) {
        gradient0 += errors[index] * outputVectors[index][0];
        gradient1 += errors[index] * outputVectors[index][1];
      }
      for (let index = 0; index < vocabulary.length; index += 1) {
        outputVectors[index][0] += learningRate * errors[index] * centerVector[0];
        outputVectors[index][1] += learningRate * errors[index] * centerVector[1];
      }
      centerVector[0] += learningRate * gradient0;
      centerVector[1] += learningRate * gradient1;
    }
    history.push({
      epoch,
      loss: pairs.length === 0 ? 0 : lossSum / pairs.length,
    });
  }

  return {
    vocabulary,
    embeddings: inputVectors,
    pairCount: pairs.length,
    window,
    learningRate,
    epochs,
    history,
  };
}

export function similarWords(
  model: Word2VecModel,
  word: string,
  count = 5,
): SimilarWord[] {
  const targetIndex = model.vocabulary.indexOf(word);
  if (targetIndex < 0) {
    return [];
  }
  const target = model.embeddings[targetIndex];
  const targetNorm = Math.hypot(target[0], target[1]) || 1;
  return model.vocabulary
    .map((candidate, index) => {
      if (index === targetIndex) {
        return null;
      }
      const vector = model.embeddings[index];
      const norm = Math.hypot(vector[0], vector[1]) || 1;
      return {
        word: candidate,
        similarity: (target[0] * vector[0] + target[1] * vector[1]) / (targetNorm * norm),
      };
    })
    .filter((entry): entry is SimilarWord => entry !== null)
    .sort((left, right) => right.similarity - left.similarity)
    .slice(0, count);
}
