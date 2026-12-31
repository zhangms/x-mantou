export type EigenResult = {
  values: number[];
  vectors: number[][];
};

export function jacobiEigen(input: number[][]): EigenResult {
  const size = input.length;
  const matrix = input.map((row) => [...row]);
  const rotation = Array.from({ length: size }, (_, row): number[] =>
    Array.from({ length: size }, (_, column) => (row === column ? 1 : 0)),
  );

  for (let sweep = 0; sweep < 60; sweep += 1) {
    let offDiagonal = 0;
    for (let row = 0; row < size; row += 1) {
      for (let column = row + 1; column < size; column += 1) {
        offDiagonal += matrix[row][column] * matrix[row][column];
      }
    }
    if (offDiagonal < 1e-12) {
      break;
    }
    for (let p = 0; p < size - 1; p += 1) {
      for (let q = p + 1; q < size; q += 1) {
        if (Math.abs(matrix[p][q]) < 1e-14) {
          continue;
        }
        const theta = (matrix[q][q] - matrix[p][p]) / (2 * matrix[p][q]);
        const sign = theta >= 0 ? 1 : -1;
        const t = sign / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const cosine = 1 / Math.sqrt(t * t + 1);
        const sine = t * cosine;
        for (let k = 0; k < size; k += 1) {
          const kp = matrix[k][p];
          const kq = matrix[k][q];
          matrix[k][p] = cosine * kp - sine * kq;
          matrix[k][q] = sine * kp + cosine * kq;
        }
        for (let k = 0; k < size; k += 1) {
          const pk = matrix[p][k];
          const qk = matrix[q][k];
          matrix[p][k] = cosine * pk - sine * qk;
          matrix[q][k] = sine * pk + cosine * qk;
        }
        for (let k = 0; k < size; k += 1) {
          const kp = rotation[k][p];
          const kq = rotation[k][q];
          rotation[k][p] = cosine * kp - sine * kq;
          rotation[k][q] = sine * kp + cosine * kq;
        }
      }
    }
  }

  const order = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => matrix[left][left] - matrix[right][right],
  );
  return {
    values: order.map((index) => matrix[index][index]),
    vectors: order.map((index) =>
      Array.from({ length: size }, (_, row) => rotation[row][index]),
    ),
  };
}

export function solveLinearSystem(matrix: number[][], rhs: number[]): number[] {
  const size = rhs.length;
  const augmented = matrix.map((row, index) => [...row, rhs[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivot][column])) {
        pivot = row;
      }
    }
    const temporary = augmented[column];
    augmented[column] = augmented[pivot];
    augmented[pivot] = temporary;
    const diagonal = augmented[column][column];
    if (Math.abs(diagonal) < 1e-12) {
      continue;
    }
    for (let index = column; index <= size; index += 1) {
      augmented[column][index] /= diagonal;
    }
    for (let row = 0; row < size; row += 1) {
      if (row === column) {
        continue;
      }
      const factor = augmented[row][column];
      for (let index = column; index <= size; index += 1) {
        augmented[row][index] -= factor * augmented[column][index];
      }
    }
  }
  return augmented.map((row) => row[size]);
}
