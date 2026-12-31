import type { LossPoint } from './types';
import {
  GRID_ACTIONS,
  followGridRoute,
  parseGrid,
  stepGrid,
  type GridRoute,
  type GridRow,
  type GridWorld,
} from './gridWorld';

export type ValueIterationOptions = {
  gamma?: number;
  iterations?: number;
};

export type ValueIterationModel = {
  world: GridWorld;
  qTable: number[][][];
  values: number[][];
  history: LossPoint[];
  gamma: number;
  iterations: number;
  converged: boolean;
};

export function trainValueIteration(
  rows: GridRow[],
  options: ValueIterationOptions = {},
): ValueIterationModel {
  const world = parseGrid(rows);
  const gamma = options.gamma ?? 0.95;
  const maxIterations = Math.max(1, Math.round(options.iterations ?? 120));
  const terminal = new Set<string>([
    `${world.goal[0]},${world.goal[1]}`,
    ...world.traps,
  ]);
  const qTable = Array.from({ length: world.rows }, () =>
    Array.from({ length: world.cols }, () => new Array<number>(GRID_ACTIONS.length).fill(0)),
  );
  let values = Array.from({ length: world.rows }, () =>
    new Array<number>(world.cols).fill(0),
  );
  const history: LossPoint[] = [];
  let iterations = 0;
  let converged = false;

  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    iterations = iteration;
    const next = values.map((row) => [...row]);
    let maxDelta = 0;
    for (let row = 0; row < world.rows; row += 1) {
      for (let col = 0; col < world.cols; col += 1) {
        const key = `${row},${col}`;
        if (world.walls.has(key) || terminal.has(key)) {
          next[row][col] = 0;
          continue;
        }
        let best = Number.NEGATIVE_INFINITY;
        for (let action = 0; action < GRID_ACTIONS.length; action += 1) {
          const result = stepGrid(world, row, col, action);
          const nextValue = result.done ? 0 : values[result.row][result.col];
          const value = result.reward + gamma * nextValue;
          qTable[row][col][action] = value;
          best = Math.max(best, value);
        }
        next[row][col] = best;
        maxDelta = Math.max(maxDelta, Math.abs(best - values[row][col]));
      }
    }
    values = next;
    history.push({ epoch: iteration, loss: maxDelta });
    if (maxDelta < 1e-7) {
      converged = true;
      break;
    }
  }

  return {
    world,
    qTable,
    values,
    history,
    gamma,
    iterations,
    converged,
  };
}

export function predictValueIterationAction(
  model: ValueIterationModel,
  row: number,
  col: number,
): number {
  const boundedRow = Math.min(model.world.rows - 1, Math.max(0, Math.round(row)));
  const boundedCol = Math.min(model.world.cols - 1, Math.max(0, Math.round(col)));
  const actions = model.qTable[boundedRow][boundedCol];
  return actions.indexOf(Math.max(...actions));
}

export function predictValueIterationRoute(
  model: ValueIterationModel,
  startRow: number,
  startCol: number,
): GridRoute {
  return followGridRoute(model.world, model.qTable, startRow, startCol);
}
