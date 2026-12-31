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

export type SarsaOptions = {
  episodes?: number;
  alpha?: number;
  gamma?: number;
  epsilon?: number;
  seed?: number;
};

export type SarsaModel = {
  world: GridWorld;
  qTable: number[][][];
  history: LossPoint[];
  averageReward: number;
  alpha: number;
  gamma: number;
  epsilon: number;
  episodes: number;
};

export function trainSarsa(
  rows: GridRow[],
  options: SarsaOptions = {},
): SarsaModel {
  const world = parseGrid(rows);
  const episodes = Math.max(10, Math.round(options.episodes ?? 800));
  const alpha = options.alpha ?? 0.2;
  const gamma = options.gamma ?? 0.95;
  const baseEpsilon = options.epsilon ?? 0.3;
  const random = createRandom(options.seed ?? 42);
  const qTable = Array.from({ length: world.rows }, () =>
    Array.from({ length: world.cols }, () => [0, 0, 0, 0]),
  );
  const history: LossPoint[] = [];
  const maxSteps = world.rows * world.cols * 3;
  const window = Math.max(1, Math.floor(episodes / 80));
  let windowReward = 0;
  let totalReward = 0;

  for (let episode = 1; episode <= episodes; episode += 1) {
    const epsilon = Math.max(0.02, baseEpsilon * (1 - episode / episodes));
    const chooseAction = (row: number, col: number): number =>
      random() < epsilon
        ? Math.floor(random() * GRID_ACTIONS.length)
        : qTable[row][col].indexOf(Math.max(...qTable[row][col]));
    let [row, col] = world.start;
    let action = chooseAction(row, col);
    let rewardSum = 0;
    for (let step = 0; step < maxSteps; step += 1) {
      const result = stepGrid(world, row, col, action);
      const nextAction = result.done ? 0 : chooseAction(result.row, result.col);
      const nextValue = result.done
        ? 0
        : qTable[result.row][result.col][nextAction];
      const current = qTable[row][col][action];
      qTable[row][col][action] =
        current + alpha * (result.reward + gamma * nextValue - current);
      rewardSum += result.reward;
      row = result.row;
      col = result.col;
      action = nextAction;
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
    qTable,
    history,
    averageReward: totalReward / episodes,
    alpha,
    gamma,
    epsilon: baseEpsilon,
    episodes,
  };
}

export function predictSarsaRoute(
  model: SarsaModel,
  startRow: number,
  startCol: number,
): GridRoute {
  return followGridRoute(model.world, model.qTable, startRow, startCol);
}
