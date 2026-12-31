export type LossPoint = {
  epoch: number;
  loss: number;
};

export type RegressionSample = {
  x: number;
  y: number;
};

export type FeatureSample = {
  x1: number;
  x2: number;
  label: number;
};

export const sigmoid = (value: number): number => {
  if (value >= 0) {
    return 1 / (1 + Math.exp(-value));
  }
  const exp = Math.exp(value);
  return exp / (1 + exp);
};
