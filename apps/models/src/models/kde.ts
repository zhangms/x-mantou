import type { LossPoint } from './types';

export type KdeRow = {
  x: number;
};

export type KdeOptions = {
  bandwidth?: number;
  optimize?: boolean;
};

export type KdeModel = {
  samples: number[];
  bandwidth: number;
  logLikelihood: number;
  history: LossPoint[];
};

const gaussianKernel = (value: number): number =>
  Math.exp(-0.5 * value * value) / Math.sqrt(2 * Math.PI);

const density = (samples: number[], bandwidth: number, x: number): number => {
  let total = 0;
  for (const sample of samples) {
    total += gaussianKernel((x - sample) / bandwidth);
  }
  return total / (samples.length * bandwidth);
};

const leaveOneOutLogLikelihood = (samples: number[], bandwidth: number): number => {
  let total = 0;
  for (let index = 0; index < samples.length; index += 1) {
    let contribution = 0;
    for (let other = 0; other < samples.length; other += 1) {
      if (other !== index) {
        contribution += gaussianKernel((samples[index] - samples[other]) / bandwidth);
      }
    }
    const value = contribution / ((samples.length - 1) * bandwidth);
    total += Math.log(Math.max(value, 1e-12));
  }
  return total / samples.length;
};

export function trainKde(rows: KdeRow[], options: KdeOptions = {}): KdeModel {
  const samples = rows.map((row) => row.x);
  const baseBandwidth = Math.min(2, Math.max(0.05, options.bandwidth ?? 0.5));
  const optimize = options.optimize ?? true;
  const multipliers = optimize ? [0.45, 0.6, 0.75, 1, 1.25, 1.55, 1.9, 2.3] : [1];
  let bestBandwidth = baseBandwidth;
  let bestLogLikelihood = Number.NEGATIVE_INFINITY;
  const history: LossPoint[] = [];

  for (let index = 0; index < multipliers.length; index += 1) {
    const bandwidth = Math.min(3, Math.max(0.03, baseBandwidth * multipliers[index]));
    const score = leaveOneOutLogLikelihood(samples, bandwidth);
    if (score > bestLogLikelihood) {
      bestLogLikelihood = score;
      bestBandwidth = bandwidth;
    }
    history.push({ epoch: index + 1, loss: bestLogLikelihood });
  }

  return {
    samples,
    bandwidth: bestBandwidth,
    logLikelihood: bestLogLikelihood,
    history,
  };
}

export function predictKde(model: KdeModel, x: number): number {
  return density(model.samples, model.bandwidth, x);
}
