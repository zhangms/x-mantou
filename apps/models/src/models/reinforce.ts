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

export type ReinforceOptions = {
  episodes?: number;
  learningRate?: number;
  gamma?: number;
  baselineRate?: number;
  seed?: number;
};

export type ReinforceModel = {
  world: GridWorld;
  logits: number[][][];
  history: LossPoint[];
  averageReward: number;
  learningRate: number;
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

export function trainReinforce(
  rows: GridRow[],
  options: ReinforceOptions = {},
): ReinforceModel {
  const world = parseGrid(rows);
  const episodes = Math.max(20, Math.round(options.episodes ?? 3000));
  const learningRate = options.learningRate ?? 0.01;
  const gamma = options.gamma ?? 0.95;
  const baselineRate = options.baselineRate ?? 0.05;
  const random = createRandom(options.seed ?? 11);
  const logits = Array.from({ length: world.rows }, () =>
    Array.from({ length: world.cols }, () => new Array<number>(GRID_ACTIONS.length).fill(0)),
  );
  const history: LossPoint[] = [];
  const maxSteps = world.rows * world.cols * 3;
  const window = Math.max(1, Math.floor(episodes / 80));
  let windowReward = 0;
  let totalReward = 0;
  let baseline = 0;

  for (let episode = 1; episode <= episodes; episode += 1) {
    const trajectory: Array<{
      row: number;
      col: number;
      action: number;
      probabilities: number[];
      reward: number;
    }> = [];
    let [row, col] = world.start;
    let rewardSum = 0;
    for (let step = 0; step < maxSteps; step += 1) {
      const probabilities = softmax(logits[row][col]);
      const action = sampleAction(probabilities, random);
      const result = stepGrid(world, row, col, action);
      trajectory.push({
        row,
        col,
        action,
        probabilities,
        reward: result.reward,
      });
      rewardSum += result.reward;
      row = result.row;
      col = result.col;
      if (result.done) {
        break;
      }
    }

    let returnValue = 0;
    const returns = new Array<number>(trajectory.length).fill(0);
    for (let index = trajectory.length - 1; index >= 0; index -= 1) {
      returnValue = trajectory[index].reward + gamma * returnValue;
      returns[index] = returnValue;
    }
    const scale = learningRate;
    for (let index = 0; index < trajectory.length; index += 1) {
      const step = trajectory[index];
      const advantage = returns[index] - baseline;
      for (let action = 0; action < GRID_ACTIONS.length; action += 1) {
        const indicator = action === step.action ? 1 : 0;
        logits[step.row][step.col][action] +=
          scale * advantage * (indicator - step.probabilities[action]);
      }
    }
    baseline += baselineRate * (rewardSum - baseline);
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
    history,
    averageReward: totalReward / episodes,
    learningRate,
    gamma,
    episodes,
  };
}

export function predictReinforceAction(
  model: ReinforceModel,
  row: number,
  col: number,
): { action: number; probabilities: number[] } {
  const boundedRow = Math.min(model.world.rows - 1, Math.max(0, Math.round(row)));
  const boundedCol = Math.min(model.world.cols - 1, Math.max(0, Math.round(col)));
  const probabilities = softmax(model.logits[boundedRow][boundedCol]);
  const action = probabilities.indexOf(Math.max(...probabilities));
  return { action, probabilities };
}

export function predictReinforceRoute(
  model: ReinforceModel,
  startRow: number,
  startCol: number,
): GridRoute {
  return followGridRoute(model.world, model.logits, startRow, startCol);
}
