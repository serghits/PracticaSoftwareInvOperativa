import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, vecGet } from '../../utils/matrix';
import { formatTableau, pivotTableau } from './tableauCore';

const BIG_M = 10000;

export function solveMGrande(input: PLInput): SolverResult {
  const nVars = input.z.length;
  const m = input.restricciones.length;
  const isMax = input.objetivo === 'max';

  const norm = input.restricciones.map((r) => {
    if (r.rhs < 0) {
      const flipped = r.op === '<=' ? '>=' : r.op === '>=' ? '<=' : '=';
      return { ...r, coef: r.coef.map((c) => -c), op: flipped as '<=' | '>=' | '=', rhs: -r.rhs };
    }
    return { ...r, coef: [...r.coef] };
  });

  const colNames = [...input.varNames];
  const sCols: number[] = [];
  const aCols: number[] = [];
  const artIndices = new Set<number>();

  norm.forEach((r, i) => {
    if (r.op === '<=') {
      colNames.push(`s${i + 1}`);
      sCols.push(colNames.length - 1);
      aCols.push(-1);
    } else if (r.op === '>=') {
      colNames.push(`e${i + 1}`);
      sCols.push(colNames.length - 1);
      colNames.push(`a${i + 1}`);
      const aIdx = colNames.length - 1;
      aCols.push(aIdx);
      artIndices.add(aIdx);
    } else {
      sCols.push(-1);
      colNames.push(`a${i + 1}`);
      const aIdx = colNames.length - 1;
      aCols.push(aIdx);
      artIndices.add(aIdx);
    }
  });

  const totalCols = colNames.length + 1;
  const rhsCol = totalCols - 1;
  const tableau: number[][] = [];
  const basis: string[] = [];
  const basisIndices: number[] = [];

  for (let i = 0; i < m; i++) {
    const r = norm[i]!;
    const row = Array.from({ length: totalCols }, () => 0);
    for (let j = 0; j < nVars; j++) row[j] = vecGet(r.coef, j);
    const sIdx = sCols[i] ?? -1;
    const aIdx = aCols[i] ?? -1;
    if (r.op === '<=' && sIdx >= 0) {
      row[sIdx] = 1;
      basis.push(colNames[sIdx] ?? '');
      basisIndices.push(sIdx);
    } else if (r.op === '>=' && sIdx >= 0 && aIdx >= 0) {
      row[sIdx] = -1;
      row[aIdx] = 1;
      basis.push(colNames[aIdx] ?? '');
      basisIndices.push(aIdx);
    } else if (aIdx >= 0) {
      row[aIdx] = 1;
      basis.push(colNames[aIdx] ?? '');
      basisIndices.push(aIdx);
    }
    row[rhsCol] = r.rhs;
    tableau.push(row);
  }

  const zSign = isMax ? -1 : 1;
  const zRow = Array.from({ length: totalCols }, () => 0);
  for (let j = 0; j < nVars; j++) zRow[j] = zSign * vecGet(input.z, j);
  for (const aIdx of artIndices) zRow[aIdx] = BIG_M;

  for (let i = 0; i < m; i++) {
    const bIdx = basisIndices[i] ?? -1;
    if (artIndices.has(bIdx)) {
      for (let j = 0; j < totalCols; j++) {
        zRow[j] = (zRow[j] ?? 0) - BIG_M * matGet(tableau, i, j);
      }
    }
  }
  tableau.push(zRow);

  const headers = ['Base', ...colNames, 'RHS'];
  const steps: IterationStep[] = [];
  let iter = 0;

  while (iter < 20) {
    const last = tableau[m]!;
    let pivCol = -1;
    let minVal = -EPS;
    for (let j = 0; j < totalCols - 1; j++) {
      if ((last[j] ?? 0) < minVal) {
        minVal = last[j] ?? 0;
        pivCol = j;
      }
    }
    if (pivCol === -1) {
      steps.push({
        titulo: `Iteración ${iter}: Tabla óptima (M = ${BIG_M})`,
        descripcion: 'Ninguna variable no básica mejora la fila Z penalizada.',
        tabla: formatTableau(headers, basis, tableau, -1, -1, true),
      });
      break;
    }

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
    if (pivRow === -1) {
      return { ok: false, error: 'Modelo no acotado en M Grande.', iterations: steps };
    }

    steps.push({
      titulo: `Iteración ${iter + 1}: Pivoteo M Grande`,
      descripcion: `Entra ${colNames[pivCol]} y sale ${basis[pivRow]}.`,
      tabla: formatTableau(headers, basis, tableau, pivRow, pivCol, false),
    });
    pivotTableau(tableau, pivRow, pivCol);
    basis[pivRow] = colNames[pivCol] ?? '';
    basisIndices[pivRow] = pivCol;
    iter++;
  }

  for (let i = 0; i < m; i++) {
    if (artIndices.has(basisIndices[i] ?? -1) && matGet(tableau, i, rhsCol) > 1e-4) {
      return {
        ok: false,
        error: 'Permanece una variable artificial positiva en la base: modelo infactible.',
        iterations: steps,
      };
    }
  }

  const vars: Record<string, string> = {};
  input.varNames.forEach((vn, j) => {
    const rIdx = basisIndices.indexOf(j);
    vars[vn] = rIdx !== -1 ? fmtNum(matGet(tableau, rIdx, rhsCol)) : '0';
  });
  const zRaw = matGet(tableau, m, rhsCol);
  const zOpt = isMax ? zRaw : -zRaw;

  return {
    ok: true,
    optimal: zOpt,
    optimalFormatted: fmtNum(zOpt),
    variables: vars,
    iterations: steps,
    interpretation: `Método de la M Grande (M=${BIG_M}) convergió en ${iter} iteraciones con Z* = ${fmtNum(zOpt)}.`,
  };
}
