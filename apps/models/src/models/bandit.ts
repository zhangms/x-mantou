import type { LossPoint } from './types';

export type BanditRow = {
  arm: number;
  mean: number;
  std: number;
};

export type BanditOptions = {
  pulls?: number;
  exploration?: number;
  seed?: number;
};

export type BanditModel = {
  armCount: number;
  trueMeans: number[];
  trueStds: number[];
  pulls: number[];
  means: number[];
  totalPulls: number;
  exploration: number;
  bestArm: number;
  estimatedBestArm: number;
  totalRegret: number;
  history: LossPoint[];
};

export type BanditPrediction = {
  arm: number;
  score: number;
  mean: number;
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

export function trainUcbBandit(
  rows: BanditRow[],
  options: BanditOptions = {},
): BanditModel {
  const armCount = Math.max(...rows.map((row) => row.arm));
  const trueMeans = new Array<number>(armCount).fill(0);
  const trueStds = new Array<number>(armCount).fill(0.1);
  for (const row of rows) {
    trueMeans[row.arm - 1] = row.mean;
    trueStds[row.arm - 1] = row.std;
  }
  const pullsCount = Math.max(armCount, Math.round(options.pulls ?? 600));
  const exploration = Math.max(0, options.exploration ?? 0.8);
  const random = createRandom(options.seed ?? 17);
  const pulls = new Array<number>(armCount).fill(0);
  const means = new Array<number>(armCount).fill(0);
  const bestTrueMean = Math.max(...trueMeans);
  let totalRegret = 0;
  const history: LossPoint[] = [];
  const stride = Math.max(1, Math.floor(pullsCount / 80));

  for (let step = 0; step < pullsCount; step += 1) {
    let chosen = 0;
    if (step < armCount) {
      chosen = step;
    } else {
      let bestScore = Number.NEGATIVE_INFINITY;
      for (let arm = 0; arm < armCount; arm += 1) {
        const bonus =
          exploration * Math.sqrt(Math.log(step) / Math.max(1, pulls[arm]));
        const score = means[arm] + bonus;
        if (score > bestScore) {
          bestScore = score;
          chosen = arm;
        }
      }
    }
    const reward = trueMeans[chosen] + gaussian(random) * trueStds[chosen];
    pulls[chosen] += 1;
    means[chosen] += (reward - means[chosen]) / pulls[chosen];
    totalRegret += bestTrueMean - trueMeans[chosen];
    if (step === 0 || (step + 1) % stride === 0 || step === pullsCount - 1) {
      history.push({ epoch: step + 1, loss: totalRegret });
    }
  }

  let bestArm = 0;
  let estimatedBestArm = 0;
  for (let arm = 1; arm < armCount; arm += 1) {
    if (trueMeans[arm] > trueMeans[bestArm]) {
      bestArm = arm;
    }
    if (means[arm] > means[estimatedBestArm]) {
      estimatedBestArm = arm;
    }
  }

  return {
    armCount,
    trueMeans,
    trueStds,
    pulls,
    means,
    totalPulls: pullsCount,
    exploration,
    bestArm,
    estimatedBestArm,
    totalRegret,
    history,
  };
}

export function ucbScores(model: BanditModel, exploration: number): BanditPrediction[] {
  return Array.from({ length: model.armCount }, (_, arm) => {
    const bonus =
      exploration *
      Math.sqrt(Math.log(Math.max(2, model.totalPulls)) / Math.max(1, model.pulls[arm]));
    return {
      arm: arm + 1,
      score: model.means[arm] + bonus,
      mean: model.means[arm],
    };
  });
}

export function predictBandit(
  model: BanditModel,
  exploration: number,
): BanditPrediction {
  const scores = ucbScores(model, exploration);
  return scores.reduce((best, current) => (current.score > best.score ? current : best));
}
