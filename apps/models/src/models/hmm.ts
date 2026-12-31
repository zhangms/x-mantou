export type HmmRow = {
  step: number;
  state: number;
  observation: number;
};

export type HmmOptions = {
  smoothing?: number;
};

export type HmmModel = {
  stateCount: number;
  observationCount: number;
  initial: number[];
  transition: number[][];
  emission: number[][];
  smoothing: number;
  transitionCounts: number[][];
  emissionCounts: number[][];
};

export type HmmDecodeResult = {
  states: number[];
  logProbability: number;
};

export function trainHmm(rows: HmmRow[], options: HmmOptions = {}): HmmModel {
  const smoothing = Math.max(0, options.smoothing ?? 0.1);
  const ordered = [...rows].sort((left, right) => left.step - right.step);
  const stateCount = Math.max(...ordered.map((row) => row.state)) + 1;
  const observationCount = Math.max(...ordered.map((row) => row.observation)) + 1;
  const initialCounts = new Array<number>(stateCount).fill(0);
  const transitionCounts = Array.from({ length: stateCount }, () =>
    new Array<number>(stateCount).fill(0),
  );
  const emissionCounts = Array.from({ length: stateCount }, () =>
    new Array<number>(observationCount).fill(0),
  );

  for (let index = 0; index < ordered.length; index += 1) {
    const current = ordered[index];
    if (index === 0 || current.step !== ordered[index - 1].step + 1) {
      initialCounts[current.state] += 1;
    }
    emissionCounts[current.state][current.observation] += 1;
    if (index < ordered.length - 1 && ordered[index + 1].step === current.step + 1) {
      transitionCounts[current.state][ordered[index + 1].state] += 1;
    }
  }

  const normalize = (counts: number[]): number[] => {
    const adjusted = counts.map((count) => count + smoothing);
    const total = adjusted.reduce((sum, value) => sum + value, 0) || 1;
    return adjusted.map((value) => value / total);
  };

  return {
    stateCount,
    observationCount,
    initial: normalize(initialCounts),
    transition: transitionCounts.map(normalize),
    emission: emissionCounts.map(normalize),
    smoothing,
    transitionCounts,
    emissionCounts,
  };
}

export function decodeHmm(model: HmmModel, observations: number[]): HmmDecodeResult {
  if (observations.length === 0) {
    return { states: [], logProbability: 0 };
  }
  const log = (value: number): number => Math.log(Math.max(1e-12, value));
  const firstObservation = Math.min(
    model.observationCount - 1,
    Math.max(0, Math.round(observations[0])),
  );
  let previous = model.initial.map((prior, state) =>
    log(prior) + log(model.emission[state][firstObservation]),
  );
  const backpointers: number[][] = [];

  for (let time = 1; time < observations.length; time += 1) {
    const observation = Math.min(
      model.observationCount - 1,
      Math.max(0, Math.round(observations[time])),
    );
    const current = new Array<number>(model.stateCount).fill(Number.NEGATIVE_INFINITY);
    const pointers = new Array<number>(model.stateCount).fill(0);
    for (let state = 0; state < model.stateCount; state += 1) {
      let bestPrevious = 0;
      let bestScore = Number.NEGATIVE_INFINITY;
      for (let candidate = 0; candidate < model.stateCount; candidate += 1) {
        const score = previous[candidate] + log(model.transition[candidate][state]);
        if (score > bestScore) {
          bestScore = score;
          bestPrevious = candidate;
        }
      }
      current[state] = bestScore + log(model.emission[state][observation]);
      pointers[state] = bestPrevious;
    }
    backpointers.push(pointers);
    previous = current;
  }

  let bestState = 0;
  for (let state = 1; state < model.stateCount; state += 1) {
    if (previous[state] > previous[bestState]) {
      bestState = state;
    }
  }
  const states = new Array<number>(observations.length).fill(bestState);
  for (let time = observations.length - 2; time >= 0; time -= 1) {
    states[time] = backpointers[time][states[time + 1]];
  }
  return {
    states,
    logProbability: previous[bestState],
  };
}
