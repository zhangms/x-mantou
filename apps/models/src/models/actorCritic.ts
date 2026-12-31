import type { LossPoint } from './types';
import {
  GRID_ACTIONS,
  createRandom,
  followGridRoute,
  parseGrid,
  stepGrid,
  type GridRoute,
  type GridRow,
  type GridWorld,
} from './gridWorld';

export type ActorCriticOptions = {
  episodes?: number;
  actorRate?: number;
  criticRate?: number;
  gamma?: number;
  seed?: number;
};

export type ActorCriticModel = {
  world: GridWorld;
  logits: number[][][];
  values: number[][];
  history: LossPoint[];
  averageReward: number;
  actorRate: number;
  criticRate: number;
  gamma: number;
  episodes: number;
};

const softmax = (logits: number[]): number[] => {
  const max = Math.max(...logits);
  const exps = logits.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
};

const sampleAction = (probabilities: number[], random: () => number): number => {
  const threshold = random();
  let cumulative = 0;
  for (let action = 0; action < probabilities.length; action += 1) {
    cumulative += probabilities[action];
    if (threshold <= cumulative) {
      return action;
    }
  }
  return probabilities.length - 1;
};

export function trainActorCritic(
  rows: GridRow[],
  options: ActorCriticOptions = {},
): ActorCriticModel {
  const world = parseGrid(rows);
  const episodes = Math.max(20, Math.round(options.episodes ?? 2000));
  const actorRate = options.actorRate ?? 0.08;
  const criticRate = options.criticRate ?? 0.15;
  const gamma = options.gamma ?? 0.95;
  const random = createRandom(options.seed ?? 17);
  const logits = Array.from({ length: world.rows }, () =>
    Array.from({ length: world.cols }, () => new Array<number>(GRID_ACTIONS.length).fill(0)),
  );
  const values = Array.from({ length: world.rows }, () =>
    new Array<number>(world.cols).fill(0),
  );
  const history: LossPoint[] = [];
  const maxSteps = world.rows * world.cols * 3;
  const window = Math.max(1, Math.floor(episodes / 80));
  let windowReward = 0;
  let totalReward = 0;

  for (let episode = 1; episode <= episodes; episode += 1) {
    let [row, col] = world.start;
    let rewardSum = 0;
    for (let step = 0; step < maxSteps; step += 1) {
      const probabilities = softmax(logits[row][col]);
      const action = sampleAction(probabilities, random);
      const result = stepGrid(world, row, col, action);
      const nextValue = result.done ? 0 : values[result.row][result.col];
      const tdError = result.reward + gamma * nextValue - values[row][col];
      values[row][col] += criticRate * tdError;
      for (let candidate = 0; candidate < GRID_ACTIONS.length; candidate += 1) {
        const indicator = candidate === action ? 1 : 0;
        logits[row][col][candidate] +=
          actorRate * tdError * (indicator - probabilities[candidate]);
      }
      rewardSum += result.reward;
      row = result.row;
      col = result.col;
      if (result.done) {
        break;
      }
    }
    windowReward += rewardSum;
    totalReward += rewardSum;
    if (episode % window === 0 || episode === episodes) {
      history.push({ epoch: episode, loss: windowReward / window });
      windowReward = 0;
    }
  }

  return {
    world,
    logits,
    values,
    history,
    averageReward: totalReward / episodes,
    actorRate,
    criticRate,
    gamma,
    episodes,
  };
}

export function predictActorCriticAction(
  model: ActorCriticModel,
  row: number,
  col: number,
): { action: number; probabilities: number[] } {
  const boundedRow = Math.min(model.world.rows - 1, Math.max(0, Math.round(row)));
  const boundedCol = Math.min(model.world.cols - 1, Math.max(0, Math.round(col)));
  const probabilities = softmax(model.logits[boundedRow][boundedCol]);
  const action = probabilities.indexOf(Math.max(...probabilities));
  return { action, probabilities };
}

export function predictActorCriticRoute(
  model: ActorCriticModel,
  startRow: number,
  startCol: number,
): GridRoute {
  return followGridRoute(model.world, model.logits, startRow, startCol);
}
