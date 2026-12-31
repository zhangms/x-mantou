import type { FeatureSample } from './types';
import { jacobiEigen } from './linalg';

export type SpectralOptions = {
  gamma?: number;
};

export type SpectralModel = {
  assignments: number[];
  gamma: number;
  eigenvalues: [number, number];
  algebraicConnectivity: number;
  clusterSizes: [number, number];
};

const splitVector = (values: number[]): number[] => {
  let low = Math.min(...values);
  let high = Math.max(...values);
  let assignments = values.map((value) => (Math.abs(value - low) <= Math.abs(value - high) ? 0 : 1));
  for (let iteration = 0; iteration < 30; iteration += 1) {
    let lowSum = 0;
    let lowCount = 0;
    let highSum = 0;
    let highCount = 0;
    for (let index = 0; index < values.length; index += 1) {
      if (assignments[index] === 0) {
        lowSum += values[index];
        lowCount += 1;
      } else {
        highSum += values[index];
        highCount += 1;
      }
    }
    low = lowCount === 0 ? low : lowSum / lowCount;
    high = highCount === 0 ? high : highSum / highCount;
    const next = values.map((value) =>
      Math.abs(value - low) <= Math.abs(value - high) ? 0 : 1,
    );
    const same = next.every((value, index) => value === assignments[index]);
    assignments = next;
    if (same) {
      break;
    }
  }
  return assignments;
};

export function trainSpectralClustering(
  samples: FeatureSample[],
  options: SpectralOptions = {},
): SpectralModel {
  const gamma = Math.max(0.05, options.gamma ?? 12);
  const size = samples.length;
  const affinity = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const degree = new Array<number>(size).fill(0);
  for (let row = 0; row < size; row += 1) {
    for (let column = row + 1; column < size; column += 1) {
      const distanceSquared =
        (samples[row].x1 - samples[column].x1) ** 2 +
        (samples[row].x2 - samples[column].x2) ** 2;
      const weight = Math.exp(-gamma * distanceSquared);
      affinity[row][column] = weight;
      affinity[column][row] = weight;
      degree[row] += weight;
      degree[column] += weight;
    }
  }
  const inverseSqrtDegree = degree.map((value) => 1 / Math.sqrt(Math.max(value, 1e-12)));
  const normalizedLaplacian = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const identity = row === column ? 1 : 0;
      return (
        identity -
        inverseSqrtDegree[row] * affinity[row][column] * inverseSqrtDegree[column]
      );
    }),
  );
  const eigen = jacobiEigen(normalizedLaplacian);
  const embedding = eigen.vectors[1] ?? new Array<number>(size).fill(0);
  const assignments = splitVector(embedding);
  let firstCount = 0;
  for (const assignment of assignments) {
    if (assignment === 0) {
      firstCount += 1;
    }
  }
  return {
    assignments,
    gamma,
    eigenvalues: [eigen.values[0] ?? 0, eigen.values[1] ?? 0],
    algebraicConnectivity: eigen.values[1] ?? 0,
    clusterSizes: [firstCount, size - firstCount],
  };
}
