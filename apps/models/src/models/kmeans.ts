import type { FeatureSample, LossPoint } from './types';

export type KMeansOptions = {
  clusters?: number;
  maxIterations?: number;
};

export type Centroid = {
  x1: number;
  x2: number;
};

export type KMeansModel = {
  clusters: number;
  centroids: Centroid[];
  assignments: number[];
  history: LossPoint[];
};

export type KMeansPrediction = {
  cluster: number;
  distance: number;
};

const squaredDistance = (a: Centroid, b: Centroid): number => {
  const deltaX = a.x1 - b.x1;
  const deltaY = a.x2 - b.x2;
  return deltaX * deltaX + deltaY * deltaY;
};

const nearestCentroid = (
  point: Centroid,
  centroids: Centroid[],
): { cluster: number; distance: number } => {
  let cluster = 0;
  let distance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < centroids.length; index += 1) {
    const candidate = squaredDistance(point, centroids[index]);
    if (candidate < distance) {
      distance = candidate;
      cluster = index;
    }
  }
  return { cluster, distance };
};

const chooseInitialCentroids = (samples: FeatureSample[], clusters: number): Centroid[] => {
  const centroids: Centroid[] = [
    { x1: samples[0].x1, x2: samples[0].x2 },
  ];
  while (centroids.length < clusters) {
    let best: Centroid = { x1: samples[0].x1, x2: samples[0].x2 };
    let bestDistance = -1;
    for (const sample of samples) {
      const point = { x1: sample.x1, x2: sample.x2 };
      const distance = Math.min(
        ...centroids.map((centroid) => squaredDistance(point, centroid)),
      );
      if (distance > bestDistance) {
        bestDistance = distance;
        best = point;
      }
    }
    centroids.push(best);
  }
  return centroids;
};

export function trainKMeans(
  samples: FeatureSample[],
  options: KMeansOptions = {},
): KMeansModel {
  const clusters = options.clusters ?? 3;
  const maxIterations = options.maxIterations ?? 40;
  let centroids = chooseInitialCentroids(samples, clusters);
  let assignments = new Array<number>(samples.length).fill(0);
  let inertia = 0;
  const history: LossPoint[] = [];

  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    inertia = 0;
    assignments = samples.map((sample) => {
      const result = nearestCentroid({ x1: sample.x1, x2: sample.x2 }, centroids);
      inertia += result.distance;
      return result.cluster;
    });
    history.push({ epoch: iteration, loss: inertia / samples.length });

    const sums = Array.from({ length: clusters }, () => ({ x1: 0, x2: 0, count: 0 }));
    assignments.forEach((cluster, index) => {
      sums[cluster].x1 += samples[index].x1;
      sums[cluster].x2 += samples[index].x2;
      sums[cluster].count += 1;
    });
    const nextCentroids = centroids.map((centroid, cluster) => {
      const sum = sums[cluster];
      return sum.count === 0
        ? centroid
        : { x1: sum.x1 / sum.count, x2: sum.x2 / sum.count };
    });
    const shift = nextCentroids.reduce(
      (total, centroid, index) => total + squaredDistance(centroid, centroids[index]),
      0,
    );
    centroids = nextCentroids;
    if (shift < 1e-8) {
      break;
    }
  }

  inertia = 0;
  assignments = samples.map((sample) => {
    const result = nearestCentroid({ x1: sample.x1, x2: sample.x2 }, centroids);
    inertia += result.distance;
    return result.cluster;
  });
  if (history.length === 0 || history[history.length - 1].loss !== inertia / samples.length) {
    history.push({ epoch: history.length + 1, loss: inertia / samples.length });
  }

  return {
    clusters,
    centroids,
    assignments,
    history,
  };
}

export function predictKMeans(
  model: KMeansModel,
  x1: number,
  x2: number,
): KMeansPrediction {
  const result = nearestCentroid({ x1, x2 }, model.centroids);
  return {
    cluster: result.cluster,
    distance: Math.sqrt(result.distance),
  };
}
