import type { LossPoint } from './types';

export type SomRow = {
  x1: number;
  x2: number;
};

export type SomOptions = {
  gridSize?: number;
  learningRate?: number;
  epochs?: number;
  seed?: number;
};

export type SomNeuron = {
  row: number;
  col: number;
  x1: number;
  x2: number;
};

export type SomModel = {
  gridSize: number;
  neurons: SomNeuron[];
  assignments: number[];
  quantizationError: number;
  history: LossPoint[];
  learningRate: number;
  epochs: number;
};

export type SomPrediction = {
  neuronIndex: number;
  row: number;
  col: number;
  x1: number;
  x2: number;
  distance: number;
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

const nearestNeuron = (
  neurons: SomNeuron[],
  x1: number,
  x2: number,
): { index: number; distance: number } => {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < neurons.length; index += 1) {
    const distance = Math.hypot(neurons[index].x1 - x1, neurons[index].x2 - x2);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  return { index: bestIndex, distance: bestDistance };
};

export function trainSom(rows: SomRow[], options: SomOptions = {}): SomModel {
  const gridSize = Math.max(2, Math.round(options.gridSize ?? 5));
  const learningRate = Math.min(1, Math.max(0.01, options.learningRate ?? 0.3));
  const epochs = Math.max(20, Math.round(options.epochs ?? 300));
  const random = createRandom(options.seed ?? 47);
  const minX = Math.min(...rows.map((row) => row.x1)) - 0.3;
  const maxX = Math.max(...rows.map((row) => row.x1)) + 0.3;
  const minY = Math.min(...rows.map((row) => row.x2)) - 0.3;
  const maxY = Math.max(...rows.map((row) => row.x2)) + 0.3;
  const neurons: SomNeuron[] = [];
  for (let row = 0; row < gridSize; row += 1) {
    for (let col = 0; col < gridSize; col += 1) {
      neurons.push({
        row,
        col,
        x1: minX + random() * (maxX - minX),
        x2: minY + random() * (maxY - minY),
      });
    }
  }
  const initialRadius = gridSize / 1.8;
  const history: LossPoint[] = [];
  const stride = Math.max(1, Math.floor(epochs / 70));
  const order = rows.map((_, index) => index);

  const quantizationError = (): number => {
    let total = 0;
    for (const sample of rows) {
      total += nearestNeuron(neurons, sample.x1, sample.x2).distance;
    }
    return total / Math.max(1, rows.length);
  };

  for (let epoch = 1; epoch <= epochs; epoch += 1) {
    const progress = (epoch - 1) / Math.max(1, epochs - 1);
    const currentLearningRate = Math.max(0.01, learningRate * (1 - progress));
    const radius = Math.max(0.5, initialRadius * (1 - progress) + 0.5);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      const temp = order[index];
      order[index] = order[swapIndex];
      order[swapIndex] = temp;
    }
    for (const sampleIndex of order) {
      const sample = rows[sampleIndex];
      const winner = nearestNeuron(neurons, sample.x1, sample.x2).index;
      const winnerNeuron = neurons[winner];
      for (const neuron of neurons) {
        const gridDistance = Math.hypot(
          neuron.row - winnerNeuron.row,
          neuron.col - winnerNeuron.col,
        );
        const influence = Math.exp(
          -(gridDistance * gridDistance) / (2 * radius * radius),
        );
        const factor = currentLearningRate * influence;
        neuron.x1 += factor * (sample.x1 - neuron.x1);
        neuron.x2 += factor * (sample.x2 - neuron.x2);
      }
    }
    if (epoch === 1 || epoch % stride === 0 || epoch === epochs) {
      history.push({ epoch, loss: quantizationError() });
    }
  }

  const assignments = rows.map(
    (row) => nearestNeuron(neurons, row.x1, row.x2).index,
  );
  return {
    gridSize,
    neurons,
    assignments,
    quantizationError: quantizationError(),
    history,
    learningRate,
    epochs,
  };
}

export function predictSom(model: SomModel, x1: number, x2: number): SomPrediction {
  const winner = nearestNeuron(model.neurons, x1, x2);
  const neuron = model.neurons[winner.index];
  return {
    neuronIndex: winner.index,
    row: neuron.row,
    col: neuron.col,
    x1: neuron.x1,
    x2: neuron.x2,
    distance: winner.distance,
  };
}
