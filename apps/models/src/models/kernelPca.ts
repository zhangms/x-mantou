import type { FeatureSample } from './types';
import { jacobiEigen } from './linalg';

export type KernelPcaOptions = {
  gamma?: number;
};

export type KernelPcaModel = {
  samples: Array<{ x1: number; x2: number }>;
  gamma: number;
  topVectors: number[][];
  eigenvalues: [number, number];
  rowMeans: number[];
  globalMean: number;
  projections: Array<[number, number]>;
  totalVariance: number;
};

export function trainKernelPca(
  samples: FeatureSample[],
  options: KernelPcaOptions = {},
): KernelPcaModel {
  const gamma = Math.min(20, Math.max(0.01, options.gamma ?? 1.5));
  const size = samples.length;
  const kernelMatrix = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const distanceSquared =
        (samples[row].x1 - samples[column].x1) ** 2 +
        (samples[row].x2 - samples[column].x2) ** 2;
      return Math.exp(-gamma * distanceSquared);
    }),
  );
  const rowMeans = kernelMatrix.map(
    (row) => row.reduce((sum, value) => sum + value, 0) / Math.max(1, size),
  );
  const globalMean =
    rowMeans.reduce((sum, value) => sum + value, 0) / Math.max(1, size);
  const centered = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) =>
      kernelMatrix[row][column] - rowMeans[row] - rowMeans[column] + globalMean,
    ),
  );
  const eigen = jacobiEigen(centered);
  const firstIndex = size - 1;
  const secondIndex = size - 2;
  const firstValue = Math.max(0, eigen.values[firstIndex] ?? 0);
  const secondValue = Math.max(0, eigen.values[secondIndex] ?? 0);
  const firstVector = eigen.vectors[firstIndex] ?? new Array<number>(size).fill(0);
  const secondVector =
    eigen.vectors[secondIndex] ?? new Array<number>(size).fill(0);
  const firstScale = Math.sqrt(Math.max(firstValue, 1e-12));
  const secondScale = Math.sqrt(Math.max(secondValue, 1e-12));
  const projections = centered.map((row) => {
    let first = 0;
    let second = 0;
    for (let index = 0; index < size; index += 1) {
      first += row[index] * firstVector[index];
      second += row[index] * secondVector[index];
    }
    return [first / firstScale, second / secondScale] as [number, number];
  });
  const totalVariance = eigen.values.reduce(
    (sum, value) => sum + Math.max(0, value),
    0,
  );
  return {
    samples: samples.map((sample) => ({ x1: sample.x1, x2: sample.x2 })),
    gamma,
    topVectors: [firstVector, secondVector],
    eigenvalues: [firstValue, secondValue],
    rowMeans,
    globalMean,
    projections,
    totalVariance,
  };
}

export function projectKernelPca(
  model: KernelPcaModel,
  x1: number,
  x2: number,
): [number, number] {
  const kernel = model.samples.map((sample) => {
    const distanceSquared = (x1 - sample.x1) ** 2 + (x2 - sample.x2) ** 2;
    return Math.exp(-model.gamma * distanceSquared);
  });
  const meanKernel =
    kernel.reduce((sum, value) => sum + value, 0) / Math.max(1, kernel.length);
  const centered = kernel.map(
    (value, index) => value - meanKernel - model.rowMeans[index] + model.globalMean,
  );
  const projection = (component: number): number => {
    const vector = model.topVectors[component];
    const scale = Math.sqrt(Math.max(model.eigenvalues[component], 1e-12));
    let sum = 0;
    for (let index = 0; index < centered.length; index += 1) {
      sum += centered[index] * vector[index];
    }
    return sum / scale;
  };
  return [projection(0), projection(1)];
}
