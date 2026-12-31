export type TopicRow = {
  id: number;
  text: string;
};

export type TopicOptions = {
  topics?: number;
  alpha?: number;
  beta?: number;
  iterations?: number;
  seed?: number;
};

export type TopicModel = {
  vocabulary: string[];
  topics: number;
  topicWordDist: number[][];
  docTopicDist: number[][];
  alpha: number;
  beta: number;
  iterations: number;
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

export function trainTopicModel(
  rows: TopicRow[],
  options: TopicOptions = {},
): TopicModel {
  const topicCount = Math.min(6, Math.max(2, Math.round(options.topics ?? 3)));
  const alpha = Math.max(0.01, options.alpha ?? 0.1);
  const beta = Math.max(0.001, options.beta ?? 0.02);
  const iterations = Math.max(10, Math.round(options.iterations ?? 300));
  const random = createRandom(options.seed ?? 21);
  const vocabulary: string[] = [];
  const wordIndex = new Map<string, number>();
  const documents = rows.map((row) =>
    row.text
      .split(/\s+/)
      .filter((token) => token.length > 0)
      .map((token) => {
        let index = wordIndex.get(token);
        if (index === undefined) {
          index = vocabulary.length;
          vocabulary.push(token);
          wordIndex.set(token, index);
        }
        return index;
      }),
  );
  const vocabularySize = Math.max(1, vocabulary.length);
  const assignments = documents.map((document) =>
    document.map(() => Math.floor(random() * topicCount)),
  );
  const docTopicCounts = documents.map(() => new Array<number>(topicCount).fill(0));
  const topicWordCounts = Array.from({ length: topicCount }, () =>
    new Array<number>(vocabularySize).fill(0),
  );
  const topicTotals = new Array<number>(topicCount).fill(0);

  for (let doc = 0; doc < documents.length; doc += 1) {
    for (let position = 0; position < documents[doc].length; position += 1) {
      const topic = assignments[doc][position];
      const word = documents[doc][position];
      docTopicCounts[doc][topic] += 1;
      topicWordCounts[topic][word] += 1;
      topicTotals[topic] += 1;
    }
  }

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let doc = 0; doc < documents.length; doc += 1) {
      for (let position = 0; position < documents[doc].length; position += 1) {
        const word = documents[doc][position];
        let topic = assignments[doc][position];
        docTopicCounts[doc][topic] -= 1;
        topicWordCounts[topic][word] -= 1;
        topicTotals[topic] -= 1;
        const weights = new Array<number>(topicCount).fill(0);
        let total = 0;
        for (let candidate = 0; candidate < topicCount; candidate += 1) {
          const weight =
            (docTopicCounts[doc][candidate] + alpha) *
            ((topicWordCounts[candidate][word] + beta) /
              (topicTotals[candidate] + vocabularySize * beta));
          weights[candidate] = weight;
          total += weight;
        }
        let threshold = random() * (total || 1);
        let chosen = topicCount - 1;
        for (let candidate = 0; candidate < topicCount; candidate += 1) {
          threshold -= weights[candidate];
          if (threshold <= 0) {
            chosen = candidate;
            break;
          }
        }
        topic = chosen;
        assignments[doc][position] = topic;
        docTopicCounts[doc][topic] += 1;
        topicWordCounts[topic][word] += 1;
        topicTotals[topic] += 1;
      }
    }
  }

  return {
    vocabulary,
    topics: topicCount,
    topicWordDist: topicWordCounts.map((counts, topic) =>
      counts.map(
        (count) =>
          (count + beta) / (topicTotals[topic] + vocabularySize * beta),
      ),
    ),
    docTopicDist: docTopicCounts.map((counts, doc) => {
      const length = Math.max(1, documents[doc].length);
      return counts.map(
        (count) => (count + alpha) / (length + topicCount * alpha),
      );
    }),
    alpha,
    beta,
    iterations,
  };
}

export function inferTopics(model: TopicModel, text: string): number[] {
  const tokens = text
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map((token) => model.vocabulary.indexOf(token))
    .filter((index) => index >= 0);
  if (tokens.length === 0) {
    return new Array<number>(model.topics).fill(1 / model.topics);
  }
  const logScores = Array.from({ length: model.topics }, (_, topic) => {
    let sum = 0;
    for (const word of tokens) {
      sum += Math.log(Math.max(1e-12, model.topicWordDist[topic][word]));
    }
    return sum;
  });
  const maxScore = Math.max(...logScores);
  const exps = logScores.map((score) => Math.exp(score - maxScore));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
}
