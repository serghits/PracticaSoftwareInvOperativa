import type { IterationStep } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, vecGet } from '../../utils/matrix';
import {
  findEnteringCol,
  findLeavingRow,
  formatTableau,
  pivotTableau,
  type SimplexCoreState,
} from './tableauUtils';

export { formatTableau, pivotTableau, type SimplexCoreState };

export function runTwoPhaseTableau(input: PLInput, maxIter = 25): SimplexCoreState {
  const nVars = input.z.length;
  const m = input.restricciones.length;
  const steps: IterationStep[] = [];

  const normConstraints = input.restricciones.map((r) => {
    if (r.rhs < 0) {
      const flippedOp = r.op === '<=' ? '>=' : r.op === '>=' ? '<=' : '=';
      return { ...r, coef: r.coef.map((c) => -c), op: flippedOp as '<=' | '>=' | '=', rhs: -r.rhs };
    }
    return { ...r, coef: [...r.coef] };
  });

  const colNames: string[] = [...input.varNames];
  const slackColForRow: number[] = [];
  const artColForRow: number[] = [];
  const artCols: number[] = [];

  normConstraints.forEach((r, i) => {
    if (r.op === '<=') {
      colNames.push(`s${i + 1}`);
      slackColForRow.push(colNames.length - 1);
      artColForRow.push(-1);
    } else if (r.op === '>=') {
      colNames.push(`e${i + 1}`);
      slackColForRow.push(colNames.length - 1);
      colNames.push(`a${i + 1}`);
      const aIdx = colNames.length - 1;
      artColForRow.push(aIdx);
      artCols.push(aIdx);
    } else {
      slackColForRow.push(-1);
      colNames.push(`a${i + 1}`);
      const aIdx = colNames.length - 1;
      artColForRow.push(aIdx);
      artCols.push(aIdx);
    }
  });

  const totalCols = colNames.length + 1;
  const rhsCol = totalCols - 1;
  const tableau: number[][] = [];
  const basis: string[] = [];
  const basisIndices: number[] = [];

  for (let i = 0; i < m; i++) {
    const r = normConstraints[i]!;
    const row = Array.from({ length: totalCols }, () => 0);
    for (let j = 0; j < nVars; j++) row[j] = vecGet(r.coef, j);
    const sIdx = slackColForRow[i] ?? -1;
    const aIdx = artColForRow[i] ?? -1;
    if (r.op === '<=' && sIdx >= 0) {
      row[sIdx] = 1;
      basis.push(colNames[sIdx] ?? `s${i + 1}`);
      basisIndices.push(sIdx);
    } else if (r.op === '>=' && sIdx >= 0 && aIdx >= 0) {
      row[sIdx] = -1;
      row[aIdx] = 1;
      basis.push(colNames[aIdx] ?? `a${i + 1}`);
      basisIndices.push(aIdx);
    } else if (aIdx >= 0) {
      row[aIdx] = 1;
      basis.push(colNames[aIdx] ?? `a${i + 1}`);
      basisIndices.push(aIdx);
    }
    row[rhsCol] = r.rhs;
    tableau.push(row);
  }

  let iter = 0;
  let infeasible = false;
  let unbounded = false;

  if (artCols.length > 0) {
    const wRow = Array.from({ length: totalCols }, () => 0);
    for (const aIdx of artCols) wRow[aIdx] = 1;
    for (let i = 0; i < m; i++) {
      if ((artColForRow[i] ?? -1) >= 0) {
        for (let j = 0; j < totalCols; j++) {
          wRow[j] = (wRow[j] ?? 0) - matGet(tableau, i, j);
        }
      }
    }
    tableau.push(wRow);
    const headers = ['Base', ...colNames, 'RHS'];

    while (iter < maxIter) {
      const pivCol = findEnteringCol(tableau[m]!, totalCols - 1);
      if (pivCol === -1) break;
      const pivRow = findLeavingRow(tableau, m, pivCol, rhsCol);
      if (pivRow === -1) {
        unbounded = true;
        break;
      }

      steps.push({
        titulo: `Fase 1 — Iteración ${iter + 1}`,
        descripcion: `Entra ${colNames[pivCol]} y sale ${basis[pivRow]} (pivote = ${fmtNum(matGet(tableau, pivRow, pivCol))}).`,
        tabla: formatTableau(headers, basis, tableau, pivRow, pivCol, false, 'W'),
      });
      pivotTableau(tableau, pivRow, pivCol);
      basis[pivRow] = colNames[pivCol] ?? '';
      basisIndices[pivRow] = pivCol;
      iter++;
    }

    const wOpt = -matGet(tableau, m, rhsCol);
    steps.push({
      titulo: 'Fin de Fase 1',
      descripcion:
        wOpt > 1e-5
          ? `W* = ${fmtNum(wOpt)} > 0: el problema es infactible.`
          : 'W* = 0: todas las variables artificiales se eliminaron de la base.',
      tabla: formatTableau(headers, basis, tableau, -1, -1, wOpt <= 1e-5, 'W'),
    });

    if (wOpt > 1e-5) infeasible = true;
    tableau.pop();
  }

  const artSet = new Set(artCols);
  const keptCols: number[] = [];
  const keptNames: string[] = [];
  for (let j = 0; j < colNames.length; j++) {
    if (!artSet.has(j)) {
      keptCols.push(j);
      keptNames.push(colNames[j] ?? '');
    }
  }
  const remap: Record<number, number> = {};
  keptCols.forEach((oldIdx, newIdx) => {
    remap[oldIdx] = newIdx;
  });

  const p2Cols = keptNames.length + 1;
  const p2Rhs = p2Cols - 1;
  const p2Tableau = tableau.map((row) => [
    ...keptCols.map((oldIdx) => row[oldIdx] ?? 0),
    row[rhsCol] ?? 0,
  ]);
  const p2BasisIndices = basisIndices.map((idx) => remap[idx] ?? -1);

  const zSign = input.objetivo === 'max' ? -1 : 1;
  const objRow = Array.from({ length: p2Cols }, () => 0);
  for (let j = 0; j < nVars; j++) {
    objRow[j] = zSign * vecGet(input.z, j);
  }
  for (let i = 0; i < m; i++) {
    const bIdx = p2BasisIndices[i] ?? -1;
    if (bIdx >= 0 && Math.abs(objRow[bIdx] ?? 0) > EPS) {
      const factor = objRow[bIdx] ?? 0;
      for (let j = 0; j < p2Cols; j++) {
        objRow[j] = (objRow[j] ?? 0) - factor * matGet(p2Tableau, i, j);
      }
    }
  }
  p2Tableau.push(objRow);
  const p2Headers = ['Base', ...keptNames, 'RHS'];

  if (!infeasible) {
    let p2Iter = 0;
    while (p2Iter < maxIter) {
      const pivCol = findEnteringCol(p2Tableau[m]!, p2Cols - 1);
      if (pivCol === -1) {
        steps.push({
          titulo: 'Tabla óptima final (Fase 2)',
          descripcion: 'Todos los costos reducidos en la fila Z son ≥ 0.',
          tabla: formatTableau(p2Headers, basis, p2Tableau, -1, -1, true, 'Z'),
        });
        break;
      }

      const pivRow = findLeavingRow(p2Tableau, m, pivCol, p2Rhs);
      if (pivRow === -1) {
        unbounded = true;
        steps.push({
          titulo: 'Solución no acotada',
          descripcion: `La columna ${keptNames[pivCol]} no tiene elementos positivos.`,
          tabla: formatTableau(p2Headers, basis, p2Tableau, -1, pivCol, false, 'Z'),
        });
        break;
      }

      steps.push({
        titulo: `Iteración ${p2Iter + 1}: Pivoteo`,
        descripcion: `Entra ${keptNames[pivCol]} y sale ${basis[pivRow]} (pivote = ${fmtNum(matGet(p2Tableau, pivRow, pivCol))}).`,
        tabla: formatTableau(p2Headers, basis, p2Tableau, pivRow, pivCol, false, 'Z'),
      });
      pivotTableau(p2Tableau, pivRow, pivCol);
      basis[pivRow] = keptNames[pivCol] ?? '';
      p2BasisIndices[pivRow] = pivCol;
      p2Iter++;
    }
  }

  const varValues: Record<string, number> = {};
  input.varNames.forEach((vn, j) => {
    const rowIdx = p2BasisIndices.indexOf(j);
    varValues[vn] = rowIdx !== -1 ? matGet(p2Tableau, rowIdx, p2Rhs) : 0;
  });

  const zRaw = matGet(p2Tableau, m, p2Rhs);
  const optimalZ = input.objetivo === 'max' ? zRaw : -zRaw;
  const shadowPrices = normConstraints.map((_, i) => {
    const sOrig = slackColForRow[i] ?? -1;
    const sNew = sOrig >= 0 ? (remap[sOrig] ?? -1) : -1;
    if (sNew < 0) return 0;
    const val = matGet(p2Tableau, m, sNew);
    return input.objetivo === 'max' ? val : -val;
  });
  const slacks = normConstraints.map((_, i) => {
    const sOrig = slackColForRow[i] ?? -1;
    const sNew = sOrig >= 0 ? (remap[sOrig] ?? -1) : -1;
    const rIdx = sNew >= 0 ? p2BasisIndices.indexOf(sNew) : -1;
    return rIdx !== -1 ? matGet(p2Tableau, rIdx, p2Rhs) : 0;
  });

  return {
    headers: p2Headers,
    basis,
    basisIndices: p2BasisIndices,
    tableau: p2Tableau,
    steps,
    optimalZ,
    varValues,
    shadowPrices,
    slacks,
    unbounded,
    infeasible,
  };
}
