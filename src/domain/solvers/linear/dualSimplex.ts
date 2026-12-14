import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, vecGet } from '../../utils/matrix';
import { formatTableau, pivotTableau, runTwoPhaseTableau } from './tableauCore';

export function solveDualSimplex(input: PLInput): SolverResult {
  const nVars = input.z.length;
  const m = input.restricciones.length;
  const isMax = input.objetivo === 'max';

  // Convert >= to <= by multiplying by -1 so initial tableau has slacks as basis
  const hasEq = input.restricciones.some((r) => r.op === '=');
  const zSign = isMax ? -1 : 1;
  const dualFeasibleInit = input.z.every((c) => zSign * c >= -EPS);

  if (hasEq || !dualFeasibleInit) {
    const core = runTwoPhaseTableau(input);
    if (core.infeasible || core.unbounded) {
      return { ok: false, error: 'El modelo es infactible o no acotado.', iterations: core.steps };
    }
    const vars: Record<string, string> = {};
    Object.entries(core.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));
    return {
      ok: true,
      optimal: core.optimalZ,
      optimalFormatted: fmtNum(core.optimalZ),
      variables: vars,
      iterations: core.steps,
      interpretation: `Dual Simplex (asistido por Fase 1) obtuvo Z* = ${fmtNum(core.optimalZ)}.`,
    };
  }

  const colNames = [...input.varNames, ...input.restricciones.map((_, i) => `s${i + 1}`)];
  const totalCols = nVars + m + 1;
  const rhsCol = totalCols - 1;
  const basis = input.restricciones.map((_, i) => `s${i + 1}`);
  const basisIdx = input.restricciones.map((_, i) => nVars + i);

  const tableau: number[][] = input.restricciones.map((r, i) => {
    const mult = r.op === '>=' ? -1 : 1;
    const row = Array.from({ length: totalCols }, () => 0);
    for (let j = 0; j < nVars; j++) row[j] = mult * vecGet(r.coef, j);
    row[nVars + i] = 1;
    row[rhsCol] = mult * r.rhs;
    return row;
  });

  const zRow = Array.from({ length: totalCols }, () => 0);
  for (let j = 0; j < nVars; j++) zRow[j] = zSign * vecGet(input.z, j);
  tableau.push(zRow);

  const headers = ['Base', ...colNames, 'RHS'];
  const steps: IterationStep[] = [];
  let iter = 0;

  while (iter < 20) {
    let pivRow = -1;
    let minRhs = -EPS;
    for (let i = 0; i < m; i++) {
      const val = matGet(tableau, i, rhsCol);
      if (val < minRhs) {
        minRhs = val;
        pivRow = i;
      }
    }

    if (pivRow === -1) {
      steps.push({
        titulo: `Iteración ${iter}: Factibilidad primal restaurada`,
        descripcion: 'Todos los lados derechos (RHS) son ≥ 0 manteniendo optimalidad dual.',
        tabla: formatTableau(headers, basis, tableau, -1, -1, true),
      });
      break;
    }

    let pivCol = -1;
    let minRatio = Infinity;
    for (let j = 0; j < totalCols - 1; j++) {
      const aij = matGet(tableau, pivRow, j);
      if (aij < -EPS) {
        const ratio = Math.abs(matGet(tableau, m, j) / aij);
        if (ratio < minRatio) {
          minRatio = ratio;
          pivCol = j;
        }
      }
    }

    if (pivCol === -1) {
      return {
        ok: false,
        error: 'El problema primal es infactible (no existe columna pivote negativa en Dual Simplex).',
        iterations: steps,
      };
    }

    steps.push({
      titulo: `Iteración Dual Simplex ${iter + 1}`,
      descripcion: `Sale ${basis[pivRow]} (RHS=${fmtNum(minRhs)}) y entra ${colNames[pivCol]} (cociente dual=${fmtNum(minRatio)}).`,
      tabla: formatTableau(headers, basis, tableau, pivRow, pivCol, false),
    });

    pivotTableau(tableau, pivRow, pivCol);
    basis[pivRow] = colNames[pivCol] ?? '';
    basisIdx[pivRow] = pivCol;
    iter++;
  }

  const vars: Record<string, string> = {};
  input.varNames.forEach((vn, j) => {
    const rIdx = basisIdx.indexOf(j);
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
    interpretation: `Dual Simplex restauró la factibilidad en ${iter} pivoteos alcanzando Z* = ${fmtNum(zOpt)}.`,
  };
}
