export type BayesNetRow = {
  cloudy: number;
  rain: number;
  sprinkler: number;
  wet: number;
};

export type BayesNetOptions = {
  smoothing?: number;
};

export type BayesNetVariable = 'cloudy' | 'rain' | 'sprinkler' | 'wet';

export type BayesNetModel = {
  cloudPrior: number[];
  rainGivenCloud: number[][];
  sprinklerGivenCloud: number[][];
  wetGivenRainSprinkler: number[][][];
  smoothing: number;
  sampleCount: number;
};

export type BayesNetInference = {
  p1: number;
  p0: number;
};

const normalizeCounts = (counts: number[], smoothing: number): number[] => {
  const adjusted = counts.map((count) => count + smoothing);
  const total = adjusted.reduce((sum, value) => sum + value, 0) || 1;
  return adjusted.map((value) => value / total);
};

export function trainBayesianNetwork(
  rows: BayesNetRow[],
  options: BayesNetOptions = {},
): BayesNetModel {
  const smoothing = Math.max(0.01, options.smoothing ?? 0.5);
  const cloudCounts = [0, 0];
  const rainCounts = [
    [0, 0],
    [0, 0],
  ];
  const sprinklerCounts = [
    [0, 0],
    [0, 0],
  ];
  const wetCounts = [
    [
      [0, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [0, 0],
    ],
  ];
  for (const row of rows) {
    cloudCounts[row.cloudy] += 1;
    rainCounts[row.cloudy][row.rain] += 1;
    sprinklerCounts[row.cloudy][row.sprinkler] += 1;
    wetCounts[row.rain][row.sprinkler][row.wet] += 1;
  }
  return {
    cloudPrior: normalizeCounts(cloudCounts, smoothing),
    rainGivenCloud: rainCounts.map((counts) => normalizeCounts(counts, smoothing)),
    sprinklerGivenCloud: sprinklerCounts.map((counts) =>
      normalizeCounts(counts, smoothing),
    ),
    wetGivenRainSprinkler: wetCounts.map((rainRow) =>
      rainRow.map((counts) => normalizeCounts(counts, smoothing)),
    ),
    smoothing,
    sampleCount: rows.length,
  };
}

export function inferBayesianNetwork(
  model: BayesNetModel,
  evidence: Partial<Record<BayesNetVariable, number>>,
  query: BayesNetVariable,
): BayesNetInference {
  const sums = [0, 0];
  for (let cloudy = 0; cloudy <= 1; cloudy += 1) {
    for (let rain = 0; rain <= 1; rain += 1) {
      for (let sprinkler = 0; sprinkler <= 1; sprinkler += 1) {
        for (let wet = 0; wet <= 1; wet += 1) {
          if (evidence.cloudy !== undefined && evidence.cloudy !== cloudy) {
            continue;
          }
          if (evidence.rain !== undefined && evidence.rain !== rain) {
            continue;
          }
          if (evidence.sprinkler !== undefined && evidence.sprinkler !== sprinkler) {
            continue;
          }
          if (evidence.wet !== undefined && evidence.wet !== wet) {
            continue;
          }
          const probability =
            model.cloudPrior[cloudy] *
            model.rainGivenCloud[cloudy][rain] *
            model.sprinklerGivenCloud[cloudy][sprinkler] *
            model.wetGivenRainSprinkler[rain][sprinkler][wet];
          const values: Record<BayesNetVariable, number> = {
            cloudy,
            rain,
            sprinkler,
            wet,
          };
          sums[values[query]] += probability;
        }
      }
    }
  }
  const total = sums[0] + sums[1];
  if (total <= 0) {
    return { p1: 0.5, p0: 0.5 };
  }
  return { p1: sums[1] / total, p0: sums[0] / total };
}
