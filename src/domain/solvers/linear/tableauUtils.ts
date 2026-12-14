import type { IterationStep, IterationTable } from '../../types/method.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, matSet } from '../../utils/matrix';

export interface SimplexCoreState {
  headers: string[];
  basis: string[];
  basisIndices: number[];
  tableau: number[][];
  steps: IterationStep[];
  optimalZ: number;
  varValues: Record<string, number>;
  shadowPrices: number[];
  slacks: number[];
  unbounded: boolean;
  infeasible: boolean;
}

export function formatTableau(
  headers: readonly string[],
  basis: readonly string[],
  tableau: readonly (readonly number[])[],
  pivRow: number,
  pivCol: number,
  isOptimal: boolean,
  zLabel = 'Z'
): IterationTable {
  const rows = tableau.map((row, i) => {
    const label = i < basis.length ? (basis[i] ?? '') : zLabel;
    return {
      cells: [label, ...row.map((v) => fmtNum(v))],
      pivRow: i === pivRow,
      pivColIdx: pivCol >= 0 ? pivCol + 1 : -1,
      isOptCell: isOptimal && i === tableau.length - 1 ? row.length : -1,
    };
  });
  return { headers: [...headers], rows, isSimplex: true };
}

export function pivotTableau(tableau: number[][], pivRow: number, pivCol: number): void {
  const pivVal = matGet(tableau, pivRow, pivCol);
  const cols = tableau[0]?.length ?? 0;
  for (let j = 0; j < cols; j++) {
    matSet(tableau, pivRow, j, matGet(tableau, pivRow, j) / pivVal);
  }
  for (let i = 0; i < tableau.length; i++) {
    if (i === pivRow) continue;
    const factor = matGet(tableau, i, pivCol);
    if (Math.abs(factor) < 1e-12) continue;
    for (let j = 0; j < cols; j++) {
      matSet(tableau, i, j, matGet(tableau, i, j) - factor * matGet(tableau, pivRow, j));
    }
  }
}

export function findEnteringCol(zRow: readonly number[], limitCols: number): number {
  let pivCol = -1;
  let minVal = -EPS;
  for (let j = 0; j < limitCols; j++) {
    if ((zRow[j] ?? 0) < minVal) {
      minVal = zRow[j] ?? 0;
      pivCol = j;
    }
  }
  return pivCol;
}

export function findLeavingRow(
  tableau: readonly (readonly number[])[],
  m: number,
  pivCol: number,
  rhsCol: number
): number {
  let pivRow = -1;
  let minRatio = Infinity;
  for (let i = 0; i < m; i++) {
    const aij = matGet(tableau, i, pivCol);
    if (aij > EPS) {
      const ratio = matGet(tableau, i, rhsCol) / aij;
      if (ratio >= -EPS && ratio < minRatio) {
        minRatio = ratio;
        pivRow = i;
      }
    }
  }
  return pivRow;
}
