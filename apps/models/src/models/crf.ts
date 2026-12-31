import type { LossPoint } from './types';

export type CrfRow = {
  id: number;
  observations: string;
  tags: string;
};

export type CrfOptions = {
  epochs?: number;
  learningRate?: number;
  l2?: number;
};

export type CrfModel = {
  observationCount: number;
  tagCount: number;
  transitions: number[][];
  emissions: number[][];
  history: LossPoint[];
  accuracy: number;
};

export type CrfDecodeResult = {
  tags: number[];
  score: number;
};

const logSumExp = (values: number[]): number => {
  const max = Math.max(...values);
  if (!Number.isFinite(max)) {
    return Number.NEGATIVE_INFINITY;
  }
  let sum = 0;
  for (const value of values) {
    sum += Math.exp(value - max);
  }
  return max + Math.log(sum || 1);
};

const parseSequence = (text: string): number[] =>
  text
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map((token) => Number(token))
    .filter((value) => Number.isFinite(value));

export function trainCrf(rows: CrfRow[], options: CrfOptions = {}): CrfModel {
  const epochs = Math.max(10, Math.round(options.epochs ?? 120));
  const learningRate = Math.min(1, Math.max(0.001, options.learningRate ?? 0.1));
  const l2 = Math.max(0, options.l2 ?? 0.001);
  const sequences = rows.map((row) => ({
    observations: parseSequence(row.observations),
    tags: parseSequence(row.tags),
  }));
  const maxObservation = Math.max(
    0,
    ...sequences.flatMap((sequence) => sequence.observations),
  );
  const maxTag = Math.max(0, ...sequences.flatMap((sequence) => sequence.tags));
  const observationCount = maxObservation + 1;
  const tagCount = maxTag + 1;
  const transitions = Array.from({ length: tagCount }, () =>
    new Array<number>(tagCount).fill(0),
  );
  const emissions = Array.from({ length: observationCount }, () =>
    new Array<number>(tagCount).fill(0),
  );
  const history: LossPoint[] = [];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const gTransitions = Array.from({ length: tagCount }, () =>
      new Array<number>(tagCount).fill(0),
    );
    const gEmissions = Array.from({ length: observationCount }, () =>
      new Array<number>(tagCount).fill(0),
    );
    let totalNll = 0;
    let totalTokens = 0;

    for (const sequence of sequences) {
      const length = sequence.observations.length;
      if (length === 0 || sequence.tags.length !== length) {
        continue;
      }
      totalTokens += length;
      const alpha = Array.from({ length }, () =>
        new Array<number>(tagCount).fill(0),
      );
      for (let tag = 0; tag < tagCount; tag += 1) {
        alpha[0][tag] = emissions[sequence.observations[0]][tag];
      }
      for (let step = 1; step < length; step += 1) {
        const observation = sequence.observations[step];
        for (let current = 0; current < tagCount; current += 1) {
          const candidates = Array.from(
            { length: tagCount },
            (_, previous) =>
              alpha[step - 1][previous] + transitions[previous][current],
          );
          alpha[step][current] = emissions[observation][current] + logSumExp(candidates);
        }
      }
      const logZ = logSumExp(alpha[length - 1]);
      let trueScore = 0;
      for (let step = 0; step < length; step += 1) {
        trueScore += emissions[sequence.observations[step]][sequence.tags[step]];
        if (step > 0) {
          trueScore += transitions[sequence.tags[step - 1]][sequence.tags[step]];
        }
      }
      totalNll += logZ - trueScore;
      const beta = Array.from({ length }, () =>
        new Array<number>(tagCount).fill(0),
      );
      for (let step = length - 2; step >= 0; step -= 1) {
        const nextObservation = sequence.observations[step + 1];
        for (let previous = 0; previous < tagCount; previous += 1) {
          const candidates = Array.from(
            { length: tagCount },
            (_, current) =>
              transitions[previous][current] +
              emissions[nextObservation][current] +
              beta[step + 1][current],
          );
          beta[step][previous] = logSumExp(candidates);
        }
      }
      for (let step = 0; step < length; step += 1) {
        const observation = sequence.observations[step];
        for (let tag = 0; tag < tagCount; tag += 1) {
          const marginal = Math.exp(
            alpha[step][tag] + beta[step][tag] - logZ,
          );
          gEmissions[observation][tag] +=
            (sequence.tags[step] === tag ? 1 : 0) - marginal;
        }
      }
      for (let step = 0; step < length - 1; step += 1) {
        const nextObservation = sequence.observations[step + 1];
        for (let previous = 0; previous < tagCount; previous += 1) {
          for (let current = 0; current < tagCount; current += 1) {
            const expected = Math.exp(
              alpha[step][previous] +
                transitions[previous][current] +
                emissions[nextObservation][current] +
                beta[step + 1][current] -
                logZ,
            );
            gTransitions[previous][current] -= expected;
          }
        }
        gTransitions[sequence.tags[step]][sequence.tags[step + 1]] += 1;
      }
    }

    const divisor = Math.max(1, totalTokens);
    for (let previous = 0; previous < tagCount; previous += 1) {
      for (let current = 0; current < tagCount; current += 1) {
        transitions[previous][current] +=
          learningRate *
          (gTransitions[previous][current] / divisor -
            l2 * transitions[previous][current]);
      }
    }
    for (let observation = 0; observation < observationCount; observation += 1) {
      for (let tag = 0; tag < tagCount; tag += 1) {
        emissions[observation][tag] +=
          learningRate *
          (gEmissions[observation][tag] / divisor -
            l2 * emissions[observation][tag]);
      }
    }
    history.push({ epoch, loss: totalNll / divisor });
  }

  const model: CrfModel = {
    observationCount,
    tagCount,
    transitions,
    emissions,
    history,
    accuracy: 0,
  };
  let correct = 0;
  let total = 0;
  for (const sequence of sequences) {
    const decoded = decodeCrf(model, sequence.observations);
    for (let index = 0; index < sequence.tags.length; index += 1) {
      if (decoded.tags[index] === sequence.tags[index]) {
        correct += 1;
      }
      total += 1;
    }
  }
  model.accuracy = total === 0 ? 0 : correct / total;
  return model;
}

export function decodeCrf(
  model: CrfModel,
  observations: number[],
): CrfDecodeResult {
  if (observations.length === 0) {
    return { tags: [], score: 0 };
  }
  const bounded = observations.map((value) =>
    Math.min(model.observationCount - 1, Math.max(0, Math.round(value))),
  );
  const length = bounded.length;
  const scores = Array.from({ length }, () =>
    new Array<number>(model.tagCount).fill(Number.NEGATIVE_INFINITY),
  );
  const backpointers = Array.from({ length }, () =>
    new Array<number>(model.tagCount).fill(0),
  );
  for (let tag = 0; tag < model.tagCount; tag += 1) {
    scores[0][tag] = model.emissions[bounded[0]][tag];
  }
  for (let step = 1; step < length; step += 1) {
    for (let current = 0; current < model.tagCount; current += 1) {
      let bestPrevious = 0;
      let bestScore = Number.NEGATIVE_INFINITY;
      for (let previous = 0; previous < model.tagCount; previous += 1) {
        const candidate =
          scores[step - 1][previous] + model.transitions[previous][current];
        if (candidate > bestScore) {
          bestScore = candidate;
          bestPrevious = previous;
        }
      }
      scores[step][current] =
        bestScore + model.emissions[bounded[step]][current];
      backpointers[step][current] = bestPrevious;
    }
  }
  let bestTag = 0;
  for (let tag = 1; tag < model.tagCount; tag += 1) {
    if (scores[length - 1][tag] > scores[length - 1][bestTag]) {
      bestTag = tag;
    }
  }
  const tags = new Array<number>(length).fill(bestTag);
  for (let step = length - 1; step > 0; step -= 1) {
    tags[step - 1] = backpointers[step][tags[step]];
  }
  return { tags, score: scores[length - 1][bestTag] };
}
