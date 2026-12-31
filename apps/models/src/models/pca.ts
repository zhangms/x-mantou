export type PcaSample = {
  x1: number;
  x2: number;
};

export type PcaComponent = {
  x1: number;
  x2: number;
  eigenvalue: number;
  explainedVariance: number;
};

export type PcaModel = {
  mean: [number, number];
  components: [PcaComponent, PcaComponent];
  totalVariance: number;
};

export type PcaProjection = {
  score: number;
  reconstructed: [number, number];
};

export function trainPca(samples: PcaSample[]): PcaModel {
  const count = samples.length || 1;
  const meanX = samples.reduce((sum, sample) => sum + sample.x1, 0) / count;
  const meanY = samples.reduce((sum, sample) => sum + sample.x2, 0) / count;
  let covarianceXX = 0;
  let covarianceXY = 0;
  let covarianceYY = 0;
  for (const sample of samples) {
    const dx = sample.x1 - meanX;
    const dy = sample.x2 - meanY;
    covarianceXX += dx * dx;
    covarianceXY += dx * dy;
    covarianceYY += dy * dy;
  }
  covarianceXX /= count;
  covarianceXY /= count;
  covarianceYY /= count;

  const trace = covarianceXX + covarianceYY;
  const determinant = covarianceXX * covarianceYY - covarianceXY * covarianceXY;
  const discriminant = Math.sqrt(Math.max(0, (trace * trace) / 4 - determinant));
  const firstEigenvalue = Math.max(0, trace / 2 + discriminant);
  const secondEigenvalue = Math.max(0, trace / 2 - discriminant);

  let angle = 0;
  if (Math.abs(covarianceXY) > 1e-12) {
    angle = Math.atan2(firstEigenvalue - covarianceXX, covarianceXY);
  } else if (covarianceYY > covarianceXX) {
    angle = Math.PI / 2;
  }
  const first = { x1: Math.cos(angle), x2: Math.sin(angle) };
  const second = { x1: -first.x2, x2: first.x1 };
  const totalVariance = firstEigenvalue + secondEigenvalue || 1;

  return {
    mean: [meanX, meanY],
    components: [
      {
        ...first,
        eigenvalue: firstEigenvalue,
        explainedVariance: firstEigenvalue / totalVariance,
      },
      {
        ...second,
        eigenvalue: secondEigenvalue,
        explainedVariance: secondEigenvalue / totalVariance,
      },
    ],
    totalVariance,
  };
}

export function projectPca(model: PcaModel, x1: number, x2: number): PcaProjection {
  const first = model.components[0];
  const dx = x1 - model.mean[0];
  const dy = x2 - model.mean[1];
  const score = dx * first.x1 + dy * first.x2;
  return {
    score,
    reconstructed: [
      model.mean[0] + score * first.x1,
      model.mean[1] + score * first.x2,
    ],
  };
}
