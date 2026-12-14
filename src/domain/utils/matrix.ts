export function createMatrix(rows: number, cols: number, fill = 0): number[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));
}

export function matGet(matrix: readonly (readonly number[])[], r: number, c: number): number {
  return matrix[r]?.[c] ?? 0;
}

export function matSet(matrix: number[][], r: number, c: number, value: number): void {
  const row = matrix[r];
  if (row && c >= 0 && c < row.length) {
    row[c] = value;
  }
}

export function vecGet(vec: readonly number[], i: number): number {
  return vec[i] ?? 0;
}

export function vecSet(vec: number[], i: number, value: number): void {
  if (i >= 0 && i < vec.length) {
    vec[i] = value;
  }
}

export function dotProduct(a: readonly number[], b: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    sum += (a[i] ?? 0) * (b[i] ?? 0);
  }
  return sum;
}

export function invertMatrix(mat: readonly (readonly number[])[]): number[][] | null {
  const n = mat.length;
  if (n === 0) return [];
  const aug = mat.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(matGet(aug, col, col));
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(matGet(aug, r, col));
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-9) return null;

    if (pivotRow !== col) {
      const tmp = aug[col]!;
      aug[col] = aug[pivotRow]!;
      aug[pivotRow] = tmp;
    }

    const piv = matGet(aug, col, col);
    for (let j = 0; j < 2 * n; j++) {
      matSet(aug, col, j, matGet(aug, col, j) / piv);
    }

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = matGet(aug, r, col);
      for (let j = 0; j < 2 * n; j++) {
        matSet(aug, r, j, matGet(aug, r, j) - factor * matGet(aug, col, j));
      }
    }
  }

  return aug.map((row) => row.slice(n));
}

export function matVecMul(mat: readonly (readonly number[])[], vec: readonly number[]): number[] {
  return mat.map((row) => dotProduct(row, vec));
}
