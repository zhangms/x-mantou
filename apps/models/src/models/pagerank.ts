import type { LossPoint } from './types';

export type GraphEdge = {
  from: number;
  to: number;
};

export type PageRankOptions = {
  damping?: number;
  iterations?: number;
};

export type PageRankModel = {
  nodeCount: number;
  edges: GraphEdge[];
  scores: number[];
  history: LossPoint[];
  damping: number;
  iterations: number;
  outDegree: number[];
};

export function trainPageRank(
  rows: GraphEdge[],
  options: PageRankOptions = {},
): PageRankModel {
  const nodeCount = Math.max(...rows.flatMap((row) => [row.from, row.to])) + 1;
  const damping = Math.min(0.99, Math.max(0, options.damping ?? 0.85));
  const maxIterations = Math.max(1, Math.round(options.iterations ?? 50));
  const edges = rows.map((row) => ({ ...row }));
  const outDegree = new Array<number>(nodeCount).fill(0);
  const outgoing = Array.from({ length: nodeCount }, () => [] as number[]);
  for (const edge of edges) {
    outDegree[edge.from] += 1;
    outgoing[edge.from].push(edge.to);
  }
  let scores = new Array<number>(nodeCount).fill(1 / nodeCount);
  const history: LossPoint[] = [];
  let iterations = 0;

  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    iterations = iteration;
    const next = new Array<number>(nodeCount).fill((1 - damping) / nodeCount);
    let danglingSum = 0;
    for (let node = 0; node < nodeCount; node += 1) {
      if (outDegree[node] === 0) {
        danglingSum += scores[node];
        continue;
      }
      const share = (damping * scores[node]) / outDegree[node];
      for (const target of outgoing[node]) {
        next[target] += share;
      }
    }
    if (danglingSum > 0) {
      const danglingShare = (damping * danglingSum) / nodeCount;
      for (let node = 0; node < nodeCount; node += 1) {
        next[node] += danglingShare;
      }
    }
    let residual = 0;
    for (let node = 0; node < nodeCount; node += 1) {
      residual += Math.abs(next[node] - scores[node]);
    }
    history.push({ epoch: iteration, loss: residual });
    scores = next;
    if (residual < 1e-9) {
      break;
    }
  }

  return {
    nodeCount,
    edges,
    scores,
    history,
    damping,
    iterations,
    outDegree,
  };
}

export function outgoingOf(model: PageRankModel, node: number): number[] {
  return model.edges
    .filter((edge) => edge.from === node)
    .map((edge) => edge.to);
}

export function rankOrder(model: PageRankModel): number[] {
  return model.scores
    .map((score, node) => ({ node, score }))
    .sort((left, right) => right.score - left.score)
    .map((entry) => entry.node);
}
