export type HopfieldRow = {
  id: number;
  name: string;
  pixels: string;
};

export type HopfieldModel = {
  ids: number[];
  names: string[];
  patterns: number[][];
  size: number;
  weights: number[][];
};

export type HopfieldRecall = {
  state: number[];
  steps: number;
  energy: number;
  energies: number[];
  matchedIndex: number;
  matchedId: number;
  matchedName: string;
  distance: number;
  converged: boolean;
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

export function energyHopfield(model: HopfieldModel, state: number[]): number {
  let total = 0;
  for (let row = 0; row < model.size; row += 1) {
    for (let column = 0; column < model.size; column += 1) {
      total += model.weights[row][column] * state[row] * state[column];
    }
  }
  return -0.5 * total;
}

export function trainHopfield(rows: HopfieldRow[]): HopfieldModel {
  const size = rows[0]?.pixels.length ?? 36;
  const patterns = rows.map((row) =>
    Array.from({ length: size }, (_, index) => (row.pixels[index] === '1' ? 1 : -1)),
  );
  const weights = Array.from({ length: size }, () =>
    new Array<number>(size).fill(0),
  );
  for (const pattern of patterns) {
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        if (row !== column) {
          weights[row][column] += (pattern[row] * pattern[column]) / size;
        }
      }
    }
  }
  return {
    ids: rows.map((row) => row.id),
    names: rows.map((row) => row.name),
    patterns,
    size,
    weights,
  };
}

export function corruptHopfieldPattern(
  pattern: number[],
  noise: number,
  seed: number,
): number[] {
  const random = createRandom(seed);
  const clamped = Math.min(0.9, Math.max(0, noise));
  return pattern.map((value) => (random() < clamped ? -value : value));
}

export function recallHopfield(
  model: HopfieldModel,
  input: number[],
  maxSteps = 20,
): HopfieldRecall {
  const state = [...input];
  const energies = [energyHopfield(model, state)];
  let steps = 0;
  let converged = false;
  for (let step = 1; step <= maxSteps; step += 1) {
    let changed = false;
    for (let neuron = 0; neuron < model.size; neuron += 1) {
      let sum = 0;
      for (let other = 0; other < model.size; other += 1) {
        sum += model.weights[neuron][other] * state[other];
      }
      const next = sum >= 0 ? 1 : -1;
      if (next !== state[neuron]) {
        state[neuron] = next;
        changed = true;
      }
    }
    steps = step;
    energies.push(energyHopfield(model, state));
    if (!changed) {
      converged = true;
      break;
    }
  }
  let matchedIndex = 0;
  let distance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < model.patterns.length; index += 1) {
    let differences = 0;
    for (let neuron = 0; neuron < model.size; neuron += 1) {
      if (model.patterns[index][neuron] !== state[neuron]) {
        differences += 1;
      }
    }
    if (differences < distance) {
      distance = differences;
      matchedIndex = index;
    }
  }
  return {
    state,
    steps,
    energy: energyHopfield(model, state),
    energies,
    matchedIndex,
    matchedId: model.ids[matchedIndex] ?? 0,
    matchedName: model.names[matchedIndex] ?? '',
    distance,
    converged,
  };
}
