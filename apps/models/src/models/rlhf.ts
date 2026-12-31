import type { LossPoint } from './types';

export type RlhfRow = {
  id: number;
  prompt: string;
  chosen: string;
  rejected: string;
};

export type RlhfOptions = {
  epochs?: number;
  learningRate?: number;
  policySteps?: number;
  policyRate?: number;
  klBeta?: number;
};

export type RlhfModel = {
  styles: string[];
  features: number[][];
  weights: number[];
  rewardLoss: LossPoint[];
  preferenceAccuracy: number;
  policyLogits: number[];
  policy: number[];
  rewardScores: number[];
  policyHistory: LossPoint[];
  expectedReward: number;
  klDivergence: number;
  epochs: number;
  policySteps: number;
  learningRate: number;
  policyRate: number;
  klBeta: number;
};

const STYLE_FEATURES: Array<{ style: string; features: number[] }> = [
  { style: '准确详细', features: [1, 1, 0] },
  { style: '简洁直接', features: [0.9, 1, 1] },
  { style: '含糊敷衍', features: [0.2, 0.6, 1] },
  { style: '夸张冒险', features: [0.5, 0.1, 0] },
];

const softmax = (logits: number[]): number[] => {
  const max = Math.max(...logits);
  const exps = logits.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
};

const scoreOf = (weights: number[], features: number[]): number =>
  weights.reduce((sum, weight, index) => sum + weight * features[index], 0);

const sigmoid = (value: number): number => 1 / (1 + Math.exp(-value));

export function trainRlhf(
  rows: RlhfRow[],
  options: RlhfOptions = {},
): RlhfModel {
  const styles = STYLE_FEATURES.map((entry) => entry.style);
  const features = STYLE_FEATURES.map((entry) => entry.features);
  const styleIndex = new Map(styles.map((style, index) => [style, index]));
  const pairs = rows
    .map((row) => ({
      chosen: styleIndex.get(row.chosen),
      rejected: styleIndex.get(row.rejected),
    }))
    .filter(
      (pair): pair is { chosen: number; rejected: number } =>
        pair.chosen !== undefined && pair.rejected !== undefined && pair.chosen !== pair.rejected,
    );
  const epochs = Math.max(20, Math.round(options.epochs ?? 400));
  const learningRate = Math.min(2, Math.max(0.05, options.learningRate ?? 0.8));
  const policySteps = Math.max(20, Math.round(options.policySteps ?? 120));
  const policyRate = Math.min(1, Math.max(0.01, options.policyRate ?? 0.25));
  const klBeta = Math.max(0, options.klBeta ?? 0.05);
  const weights = new Array<number>(features[0].length).fill(0);
  const rewardLoss: LossPoint[] = [];
  const stride = Math.max(1, Math.floor(epochs / 80));

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const gradient = new Array<number>(weights.length).fill(0);
    let lossSum = 0;
    for (const pair of pairs) {
      const chosenScore = scoreOf(weights, features[pair.chosen]);
      const rejectedScore = scoreOf(weights, features[pair.rejected]);
      const preference = sigmoid(chosenScore - rejectedScore);
      lossSum += -Math.log(Math.max(1e-12, preference));
      const coefficient = preference - 1;
      for (let feature = 0; feature < weights.length; feature += 1) {
        gradient[feature] +=
          coefficient * (features[pair.chosen][feature] - features[pair.rejected][feature]);
      }
    }
    const divisor = Math.max(1, pairs.length);
    for (let feature = 0; feature < weights.length; feature += 1) {
      weights[feature] -= (learningRate * gradient[feature]) / divisor;
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      rewardLoss.push({ epoch, loss: lossSum / divisor });
    }
  }

  let correct = 0;
  for (const pair of pairs) {
    if (
      scoreOf(weights, features[pair.chosen]) >
      scoreOf(weights, features[pair.rejected])
    ) {
      correct += 1;
    }
  }
  const preferenceAccuracy = pairs.length === 0 ? 0 : correct / pairs.length;

  const rewardScores = features.map((row) => scoreOf(weights, row));
  let policyLogits = new Array<number>(styles.length).fill(0);
  const policyHistory: LossPoint[] = [];
  const clipEpsilon = 0.2;
  const reference = new Array<number>(styles.length).fill(1 / styles.length);

  for (let step = 1; step <= policySteps; step += 1) {
    const oldPolicy = softmax(policyLogits);
    const baseline = oldPolicy.reduce(
      (sum, probability, index) => sum + probability * rewardScores[index],
      0,
    );
    for (let inner = 0; inner < 4; inner += 1) {
      const policy = softmax(policyLogits);
      const surrogateGradient = new Array<number>(styles.length).fill(0);
      for (let action = 0; action < styles.length; action += 1) {
        const advantage = rewardScores[action] - baseline;
        const ratio = policy[action] / oldPolicy[action];
        const clipped =
          (advantage > 0 && ratio > 1 + clipEpsilon) ||
          (advantage < 0 && ratio < 1 - clipEpsilon);
        if (clipped) {
          continue;
        }
        for (let candidate = 0; candidate < styles.length; candidate += 1) {
          const indicator = candidate === action ? 1 : 0;
          surrogateGradient[candidate] +=
            policy[action] * advantage * (indicator - policy[candidate]);
        }
      }
      const kl = policy.reduce(
        (sum, probability, index) =>
          sum + probability * Math.log(probability / reference[index]),
        0,
      );
      const nextLogits = policyLogits.map((logit, index) => {
        const klGradient = policy[index] * (Math.log(policy[index] / reference[index]) - kl);
        return logit + policyRate * (surrogateGradient[index] - klBeta * klGradient);
      });
      policyLogits = nextLogits;
    }
    const probabilities = softmax(policyLogits);
    const expectedReward = probabilities.reduce(
      (sum, probability, index) => sum + probability * rewardScores[index],
      0,
    );
    const klDivergence = probabilities.reduce(
      (sum, probability, index) =>
        sum + probability * Math.log(probability / reference[index]),
      0,
    );
    if (step === 1 || step % Math.max(1, Math.floor(policySteps / 80)) === 0 || step === policySteps) {
      policyHistory.push({
        epoch: step,
        loss: expectedReward - klBeta * klDivergence,
      });
    }
  }

  const policy = softmax(policyLogits);
  const expectedReward = policy.reduce(
    (sum, probability, index) => sum + probability * rewardScores[index],
    0,
  );
  const klDivergence = policy.reduce(
    (sum, probability, index) =>
      sum + probability * Math.log(probability / reference[index]),
    0,
  );

  return {
    styles,
    features,
    weights,
    rewardLoss,
    preferenceAccuracy,
    policyLogits,
    policy,
    rewardScores,
    policyHistory,
    expectedReward,
    klDivergence,
    epochs,
    policySteps,
    learningRate,
    policyRate,
    klBeta,
  };
}

export function predictRlhf(model: RlhfModel): {
  probabilities: number[];
  bestStyle: string;
  bestIndex: number;
  expectedReward: number;
  klDivergence: number;
} {
  const probabilities = softmax(model.policyLogits);
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }
  const reference = new Array<number>(probabilities.length).fill(1 / probabilities.length);
  const expectedReward = probabilities.reduce(
    (sum, probability, index) => sum + probability * model.rewardScores[index],
    0,
  );
  const klDivergence = probabilities.reduce(
    (sum, probability, index) =>
      sum + probability * Math.log(probability / reference[index]),
    0,
  );
  return {
    probabilities,
    bestStyle: model.styles[bestIndex] ?? '',
    bestIndex,
    expectedReward,
    klDivergence,
  };
}
