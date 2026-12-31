export type GridRow = {
  kind: string;
  row: number;
  col: number;
};

export type GridWorld = {
  rows: number;
  cols: number;
  start: [number, number];
  goal: [number, number];
  walls: Set<string>;
  traps: Set<string>;
};

export type GridStep = {
  row: number;
  col: number;
  reward: number;
  done: boolean;
  hitWall: boolean;
  reachedGoal: boolean;
  hitTrap: boolean;
};

export type GridRoute = {
  path: Array<[number, number]>;
  reward: number;
  reachedGoal: boolean;
};

export const GRID_ACTIONS: Array<[number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

export const gridKey = (row: number, col: number): string => `${row},${col}`;

export const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return (): number => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

export function parseGrid(rows: GridRow[]): GridWorld {
  const maxRow = Math.max(...rows.map((row) => row.row));
  const maxCol = Math.max(...rows.map((row) => row.col));
  const world: GridWorld = {
    rows: maxRow + 1,
    cols: maxCol + 1,
    start: [0, 0],
    goal: [maxRow, maxCol],
    walls: new Set<string>(),
    traps: new Set<string>(),
  };
  for (const cell of rows) {
    if (cell.kind === 'wall') {
      world.walls.add(gridKey(cell.row, cell.col));
    } else if (cell.kind === 'trap') {
      world.traps.add(gridKey(cell.row, cell.col));
    } else if (cell.kind === 'start') {
      world.start = [cell.row, cell.col];
    } else if (cell.kind === 'goal') {
      world.goal = [cell.row, cell.col];
    }
  }
  return world;
}

export function stepGrid(
  world: GridWorld,
  row: number,
  col: number,
  action: number,
): GridStep {
  const [deltaRow, deltaCol] = GRID_ACTIONS[action];
  let nextRow = row + deltaRow;
  let nextCol = col + deltaCol;
  if (
    nextRow < 0 ||
    nextRow >= world.rows ||
    nextCol < 0 ||
    nextCol >= world.cols ||
    world.walls.has(gridKey(nextRow, nextCol))
  ) {
    return {
      row,
      col,
      reward: -0.2,
      done: false,
      hitWall: true,
      reachedGoal: false,
      hitTrap: false,
    };
  }
  const nextKey = gridKey(nextRow, nextCol);
  const reachedGoal = nextKey === gridKey(...world.goal);
  const hitTrap = world.traps.has(nextKey);
  const reward = reachedGoal ? 10 : hitTrap ? -5 : -0.05;
  return {
    row: nextRow,
    col: nextCol,
    reward,
    done: reachedGoal || hitTrap,
    hitWall: false,
    reachedGoal,
    hitTrap,
  };
}

export function followGridRoute(
  world: GridWorld,
  qTable: number[][][],
  startRow: number,
  startCol: number,
): GridRoute {
  const row = Math.min(world.rows - 1, Math.max(0, Math.round(startRow)));
  const col = Math.min(world.cols - 1, Math.max(0, Math.round(startCol)));
  const path: Array<[number, number]> = [[row, col]];
  let currentRow = row;
  let currentCol = col;
  let reward = 0;
  let reachedGoal = false;
  const visited = new Set<string>([gridKey(row, col)]);
  if (gridKey(row, col) === gridKey(...world.goal)) {
    return { path, reward: 0, reachedGoal: true };
  }
  if (world.walls.has(gridKey(row, col)) || world.traps.has(gridKey(row, col))) {
    return { path, reward: 0, reachedGoal: false };
  }
  for (let step = 0; step < world.rows * world.cols * 2; step += 1) {
    const action = qTable[currentRow][currentCol].indexOf(
      Math.max(...qTable[currentRow][currentCol]),
    );
    const result = stepGrid(world, currentRow, currentCol, action);
    reward += result.reward;
    if (result.hitWall) {
      continue;
    }
    currentRow = result.row;
    currentCol = result.col;
    path.push([currentRow, currentCol]);
    if (result.reachedGoal) {
      reachedGoal = true;
      break;
    }
    if (result.hitTrap) {
      break;
    }
    const nextKey = gridKey(currentRow, currentCol);
    if (visited.has(nextKey)) {
      break;
    }
    visited.add(nextKey);
  }
  return { path, reward, reachedGoal };
}
