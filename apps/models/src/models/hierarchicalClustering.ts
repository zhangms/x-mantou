import type { FeatureSample } from './types';

export type Linkage = 'single' | 'complete' | 'average';

export type HierarchicalOptions = {
  clusters?: number;
  linkage?: Linkage;
};

export type HierarchicalMerge = {
  nodeId: number;
  left: number;
  right: number;
  distance: number;
  size: number;
};

export type HierarchicalModel = {
  assignments: number[];
  clusters: number;
  linkage: Linkage;
  merges: HierarchicalMerge[];
  leafCount: number;
  finalMergeDistance: number;
};

type Cluster = {
  id: number;
  members: number[];
};

const clusterDistance = (
  left: number[],
  right: number[],
  distances: number[][],
  linkage: Linkage,
): number => {
  let minimum = Number.POSITIVE_INFINITY;
  let maximum = Number.NEGATIVE_INFINITY;
  let total = 0;
  let pairs = 0;
  for (const leftIndex of left) {
    for (const rightIndex of right) {
      const value = distances[leftIndex][rightIndex];
      minimum = Math.min(minimum, value);
      maximum = Math.max(maximum, value);
      total += value;
      pairs += 1;
    }
  }
  if (linkage === 'single') {
    return minimum;
  }
  if (linkage === 'complete') {
    return maximum;
  }
  return pairs === 0 ? 0 : total / pairs;
};

export function trainHierarchicalClustering(
  samples: FeatureSample[],
  options: HierarchicalOptions = {},
): HierarchicalModel {
  const leafCount = samples.length;
  const linkage = options.linkage ?? 'average';
  const targetClusters = Math.min(
    Math.max(1, Math.round(options.clusters ?? 3)),
    Math.max(1, leafCount),
  );
  const distances = Array.from({ length: leafCount }, (_, row) =>
    Array.from({ length: leafCount }, (_, column) =>
      Math.hypot(
        samples[row].x1 - samples[column].x1,
        samples[row].x2 - samples[column].x2,
      ),
    ),
  );
  let active: Cluster[] = samples.map((_, index) => ({
    id: index,
    members: [index],
  }));
  const merges: HierarchicalMerge[] = [];
  let nextNodeId = leafCount;

  while (active.length > targetClusters) {
    let bestLeft = 0;
    let bestRight = 1;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let left = 0; left < active.length; left += 1) {
      for (let right = left + 1; right < active.length; right += 1) {
        const distance = clusterDistance(
          active[left].members,
          active[right].members,
          distances,
          linkage,
        );
        if (distance < bestDistance - 1e-12) {
          bestDistance = distance;
          bestLeft = left;
          bestRight = right;
        }
      }
    }
    const leftCluster = active[bestLeft];
    const rightCluster = active[bestRight];
    const merged: Cluster = {
      id: nextNodeId,
      members: [...leftCluster.members, ...rightCluster.members],
    };
    merges.push({
      nodeId: nextNodeId,
      left: leftCluster.id,
      right: rightCluster.id,
      distance: bestDistance,
      size: merged.members.length,
    });
    nextNodeId += 1;
    active = active.filter((_, index) => index !== bestLeft && index !== bestRight);
    active.push(merged);
  }

  const assignments = new Array<number>(leafCount).fill(0);
  active.forEach((cluster, clusterIndex) => {
    for (const member of cluster.members) {
      assignments[member] = clusterIndex;
    }
  });

  return {
    assignments,
    clusters: active.length,
    linkage,
    merges,
    leafCount,
    finalMergeDistance: merges.at(-1)?.distance ?? 0,
  };
}
