import type { LossPoint } from './types';
import {
  GRID_ACTIONS,
  followGridRoute,
  gridKey,
  parseGrid,
  type GridRoute,
  type GridRow,
  type GridWorld,
} from './gridWorld';

export type QLearningOptions = {
  episodes?: number;
  alpha?: number;
  gamma?: number;
  epsilon?: number;
  seed?: number;
};

export type QLearningModel = {
  world: GridWorld;
  qTable: number[][][];
  history: LossPoint[];
  averageReward: number;
  alpha: number;
  gamma: number;
  epsilon: number;
  episodes: number;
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

const maxActionValue = (qTable: number[][][], row: number, col: number): number =>
  Math.max(...qTable[row][col]);

export function trainQLearning(
  rows: GridRow[],
  options: QLearningOptions = {},
): QLearningModel {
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
    let [row, col] = world.start;
    let rewardSum = 0;
    for (let step = 0; step < maxSteps; step += 1) {
      const stateKey = gridKey(row, col);
      if (stateKey === gridKey(...world.goal)) {
        break;
      }
      const action =
        random() < epsilon
          ? Math.floor(random() * GRID_ACTIONS.length)
          : qTable[row][col].indexOf(maxActionValue(qTable, row, col));
      const [deltaRow, deltaCol] = GRID_ACTIONS[action];
      let nextRow = row + deltaRow;
      let nextCol = col + deltaCol;
      let reward = -0.05;
      if (
        nextRow < 0 ||
        nextRow >= world.rows ||
        nextCol < 0 ||
        nextCol >= world.cols ||
        world.walls.has(gridKey(nextRow, nextCol))
      ) {
        nextRow = row;
        nextCol = col;
        reward = -0.2;
      } else if (world.traps.has(gridKey(nextRow, nextCol))) {
        reward = -5;
      } else if (gridKey(nextRow, nextCol) === gridKey(...world.goal)) {
        reward = 10;
      }
      const current = qTable[row][col][action];
      const target = qTable[nextRow][nextCol];
      const nextMax =
        gridKey(nextRow, nextCol) === gridKey(...world.goal) ||
        world.traps.has(gridKey(nextRow, nextCol))
          ? 0
          : Math.max(...target);
      qTable[row][col][action] = current + alpha * (reward + gamma * nextMax - current);
      rewardSum += reward;
      row = nextRow;
      col = nextCol;
      if (
        gridKey(row, col) === gridKey(...world.goal) ||
        world.traps.has(gridKey(row, col))
      ) {
        break;
      }
    }
    windowReward += rewardSum;
    totalReward += rewardSum;
    if (episode % window === 0 || episode === episodes) {
      history.push({
        epoch: episode,
        loss: windowReward / window,
      });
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

export function bestAction(model: QLearningModel, row: number, col: number): number {
  return model.qTable[row][col].indexOf(maxActionValue(model.qTable, row, col));
}

export function solveQRoute(
  model: QLearningModel,
  startRow: number,
  startCol: number,
): GridRoute {
  return followGridRoute(model.world, model.qTable, startRow, startCol);
}
