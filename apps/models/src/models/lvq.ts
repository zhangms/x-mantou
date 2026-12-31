import type { LossPoint } from './types';

export type LvqRow = {
  x1: number;
  x2: number;
  label: number;
};

export type LvqOptions = {
  prototypesPerClass?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type LvqPrototype = {
  x1: number;
  x2: number;
  label: number;
};

export type LvqModel = {
  prototypes: LvqPrototype[];
  classes: number;
  prototypesPerClass: number;
  learningRate: number;
  epochs: number;
  accuracy: number;
  history: LossPoint[];
};

export type LvqPrediction = {
  label: number;
  distance: number;
  prototypeIndex: number;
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

const nearestPrototype = (
  prototypes: LvqPrototype[],
  x1: number,
  x2: number,
): { index: number; distance: number } => {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < prototypes.length; index += 1) {
    const distance = Math.hypot(prototypes[index].x1 - x1, prototypes[index].x2 - x2);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  return { index: bestIndex, distance: bestDistance };
};

export function trainLvq(rows: LvqRow[], options: LvqOptions = {}): LvqModel {
  const classes = Math.max(...rows.map((row) => row.label)) + 1;
  const prototypesPerClass = Math.min(
    4,
    Math.max(1, Math.round(options.prototypesPerClass ?? 2)),
  );
  const learningRate = Math.min(1, Math.max(0.01, options.learningRate ?? 0.1));
  const epochs = Math.max(20, Math.round(options.epochs ?? 160));
  const random = createRandom(options.seed ?? 29);
  const minX = Math.min(...rows.map((row) => row.x1)) - 0.2;
  const maxX = Math.max(...rows.map((row) => row.x1)) + 0.2;
  const minY = Math.min(...rows.map((row) => row.x2)) - 0.2;
  const maxY = Math.max(...rows.map((row) => row.x2)) + 0.2;
  const prototypes: LvqPrototype[] = [];
  for (let label = 0; label < classes; label += 1) {
    for (let index = 0; index < prototypesPerClass; index += 1) {
      prototypes.push({
        x1: minX + random() * (maxX - minX),
        x2: minY + random() * (maxY - minY),
        label,
      });
    }
  }
  const order = rows.map((_, index) => index);
  const history: LossPoint[] = [];

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const progress = (epoch - 1) / Math.max(1, epochs - 1);
    const currentRate = learningRate * (0.05 + 0.95 * (1 - progress));
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      const temporary = order[index];
      order[index] = order[swapIndex];
      order[swapIndex] = temporary;
    }
    for (const sampleIndex of order) {
      const sample = rows[sampleIndex];
      const winnerIndex = nearestPrototype(prototypes, sample.x1, sample.x2).index;
      const prototype = prototypes[winnerIndex];
      const direction = sample.label === prototype.label ? 1 : -1;
      prototype.x1 += direction * currentRate * (sample.x1 - prototype.x1);
      prototype.x2 += direction * currentRate * (sample.x2 - prototype.x2);
    }
    let correct = 0;
    for (const row of rows) {
      const winner = nearestPrototype(prototypes, row.x1, row.x2);
      if (prototypes[winner.index].label === row.label) {
        correct += 1;
      }
    }
    history.push({ epoch, loss: 1 - correct / Math.max(1, rows.length) });
  }

  const model: LvqModel = {
    prototypes,
    classes,
    prototypesPerClass,
    learningRate,
    epochs,
    accuracy: 0,
    history,
  };
  let correct = 0;
  for (const row of rows) {
    if (predictLvq(model, row.x1, row.x2).label === row.label) {
      correct += 1;
    }
  }
  model.accuracy = rows.length === 0 ? 0 : correct / rows.length;
  return model;
}

export function predictLvq(model: LvqModel, x1: number, x2: number): LvqPrediction {
  const winner = nearestPrototype(model.prototypes, x1, x2);
  return {
    label: model.prototypes[winner.index].label,
    distance: winner.distance,
    prototypeIndex: winner.index,
  };
}
