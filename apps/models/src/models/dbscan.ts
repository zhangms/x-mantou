import type { FeatureSample } from './types';

export type DbscanOptions = {
  epsilon?: number;
  minPts?: number;
};

export type DbscanModel = {
  samples: FeatureSample[];
  assignments: number[];
  clusters: number;
  noiseCount: number;
  coreCount: number;
  epsilon: number;
  minPts: number;
};

export type DbscanPrediction = {
  cluster: number;
  distance: number;
  isNoise: boolean;
};

const distanceSquared = (left: FeatureSample, right: FeatureSample): number =>
  (left.x1 - right.x1) ** 2 + (left.x2 - right.x2) ** 2;

export function trainDbscan(
  samples: FeatureSample[],
  options: DbscanOptions = {},
): DbscanModel {
  const epsilon = options.epsilon ?? 0.5;
  const minPts = Math.max(2, Math.round(options.minPts ?? 5));
  const epsilonSquared = epsilon * epsilon;
  const assignments = new Array<number>(samples.length).fill(-2);
  const visited = new Array<boolean>(samples.length).fill(false);
  let clusterId = 0;
  let coreCount = 0;

  const neighborsOf = (index: number): number[] => {
    const neighbors: number[] = [];
    for (let candidate = 0; candidate < samples.length; candidate += 1) {
      if (distanceSquared(samples[index], samples[candidate]) <= epsilonSquared) {
        neighbors.push(candidate);
      }
    }
    return neighbors;
  };

  for (let index = 0; index < samples.length; index += 1) {
    if (visited[index]) {
      continue;
    }
    visited[index] = true;
    const neighbors = neighborsOf(index);
    if (neighbors.length < minPts) {
      assignments[index] = -1;
      continue;
    }
    coreCount += 1;
    assignments[index] = clusterId;
    const queue = [...neighbors];
    const queued = new Set<number>(queue);
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (!visited[current]) {
        visited[current] = true;
        const currentNeighbors = neighborsOf(current);
        if (currentNeighbors.length >= minPts) {
          coreCount += 1;
          for (const neighbor of currentNeighbors) {
            if (!queued.has(neighbor)) {
              queued.add(neighbor);
              queue.push(neighbor);
            }
          }
        }
      }
      if (assignments[current] < 0) {
        assignments[current] = clusterId;
      }
    }
    clusterId += 1;
  }

  const noiseCount = assignments.filter((assignment) => assignment < 0).length;
  return {
    samples: samples.map((sample) => ({ ...sample })),
    assignments,
    clusters: clusterId,
    noiseCount,
    coreCount,
    epsilon,
    minPts,
  };
}

export function predictDbscan(
  model: DbscanModel,
  x1: number,
  x2: number,
): DbscanPrediction {
  const target = { x1, x2, label: 0 };
  let nearestIndex = -1;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < model.samples.length; index += 1) {
    const distance = Math.sqrt(distanceSquared(model.samples[index], target));
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  }
  if (nearestIndex < 0 || nearestDistance > model.epsilon) {
    return { cluster: -1, distance: nearestDistance, isNoise: true };
  }
  const cluster = model.assignments[nearestIndex];
  return {
    cluster,
    distance: nearestDistance,
    isNoise: cluster < 0,
  };
}
