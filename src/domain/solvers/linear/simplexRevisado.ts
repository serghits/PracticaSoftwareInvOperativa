import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { invertMatrix, matGet, matVecMul, vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solveSimplexRevisado(input: PLInput): SolverResult {
  const m = input.restricciones.length;
  const n = input.z.length;
  const allLeq = input.restricciones.every((r) => r.op === '<=' && r.rhs >= 0);

  if (!allLeq) {
    const fallback = runTwoPhaseTableau(input);
    if (fallback.infeasible || fallback.unbounded) {
      return { ok: false, error: 'Modelo infactible o no acotado.', iterations: fallback.steps };
    }
    const vars: Record<string, string> = {};
    Object.entries(fallback.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));
    return {
      ok: true,
      optimal: fallback.optimalZ,
      optimalFormatted: fmtNum(fallback.optimalZ),
      variables: vars,
      iterations: fallback.steps,
      interpretation: `Simplex Revisado (con Fase 1 previa) alcanzó Z* = ${fmtNum(fallback.optimalZ)}.`,
    };
  }

  // Standard form A = [A_orig | I_m], c = [z | 0..0] (converted to max)
  const sign = input.objetivo === 'max' ? 1 : -1;
  const totalCols = n + m;
  const colNames = [...input.varNames, ...input.restricciones.map((_, i) => `s${i + 1}`)];
  const c = [...input.z.map((v) => sign * v), ...Array.from({ length: m }, () => 0)];
  const b = input.restricciones.map((r) => r.rhs);
  const A: number[][] = input.restricciones.map((r, i) => [
    ...Array.from({ length: n }, (_, j) => vecGet(r.coef, j)),
    ...Array.from({ length: m }, (_, k) => (k === i ? 1 : 0)),
  ]);

  const basisIdx = Array.from({ length: m }, (_, i) => n + i);
  const steps: IterationStep[] = [];
  let iter = 0;

  while (iter < 20) {
    const B = Array.from({ length: m }, (_, i) =>
      basisIdx.map((colIdx) => matGet(A, i, colIdx))
    );
    const Binv = invertMatrix(B);
    if (!Binv) break;

    const xB = matVecMul(Binv, b);
    const cB = basisIdx.map((idx) => vecGet(c, idx));
    // y = cB^T * Binv
    const y = Array.from({ length: m }, (_, j) =>
      cB.reduce((acc, cbVal, i) => acc + cbVal * matGet(Binv, i, j), 0)
    );

    let entering = -1;
    let bestRc = EPS;
    const rcList: string[] = [];
    for (let j = 0; j < totalCols; j++) {
      if (basisIdx.includes(j)) continue;
      const colVec = A.map((row) => vecGet(row, j));
      const yAj = y.reduce((s, yi, i) => s + yi * vecGet(colVec, i), 0);
      const rc = vecGet(c, j) - yAj;
      rcList.push(`${colNames[j]}:${fmtNum(rc)}`);
      if (rc > bestRc) {
        bestRc = rc;
        entering = j;
      }
    }

    const zCur = sign * cB.reduce((s, v, i) => s + v * vecGet(xB, i), 0);

    if (entering === -1) {
      steps.push({
        titulo: `Iteración ${iter}: Optimalidad verificada con B⁻¹`,
        descripcion: `Todos los costos reducidos c_j - y·A_j ≤ 0. Z* = ${fmtNum(zCur)}.`,
        formula: `y = [${y.map((v) => fmtNum(v)).join(', ')}]\nx_B = [${xB.map((v) => fmtNum(v)).join(', ')}]`,
        tabla: {
          headers: ['Base', 'x_B', ...Array.from({ length: m }, (_, k) => `B⁻¹[,${k + 1}]`)],
          rows: basisIdx.map((bCol, i) => ({
            cells: [
              colNames[bCol] ?? '',
              fmtNum(xB[i]),
              ...Array.from({ length: m }, (_, k) => fmtNum(matGet(Binv, i, k))),
            ],
            highlight: 'optimal',
          })),
        },
      });
      break;
    }

    const aEnter = A.map((row) => vecGet(row, entering));
    const d = matVecMul(Binv, aEnter);
    let leavingPos = -1;
    let minRatio = Infinity;
    for (let i = 0; i < m; i++) {
      const di = vecGet(d, i);
      if (di > EPS) {
        const ratio = vecGet(xB, i) / di;
        if (ratio >= -EPS && ratio < minRatio) {
          minRatio = ratio;
          leavingPos = i;
        }
      }
    }
    if (leavingPos === -1) {
      return { ok: false, error: 'Problema no acotado en Simplex Revisado.', iterations: steps };
    }

    steps.push({
      titulo: `Iteración ${iter + 1}: Base = [${basisIdx.map((idx) => colNames[idx]).join(', ')}]`,
      descripcion: `Entra ${colNames[entering]} (c_r=${fmtNum(bestRc)}), sale ${colNames[basisIdx[leavingPos]!]}.`,
      formula: `y = [${y.map((v) => fmtNum(v)).join(', ')}]  |  Costos reducidos: ${rcList.join(', ')}`,
    });

    basisIdx[leavingPos] = entering;
    iter++;
  }

  const Bfinal = Array.from({ length: m }, (_, i) => basisIdx.map((cIdx) => matGet(A, i, cIdx)));
  const BinvFinal = invertMatrix(Bfinal) ?? Bfinal;
  const xBFinal = matVecMul(BinvFinal, b);
  const cBFinal = basisIdx.map((idx) => vecGet(c, idx));
  const zOpt = sign * cBFinal.reduce((s, v, i) => s + v * vecGet(xBFinal, i), 0);

  const vars: Record<string, string> = {};
  input.varNames.forEach((vn, j) => {
    const pos = basisIdx.indexOf(j);
    vars[vn] = pos !== -1 ? fmtNum(xBFinal[pos]) : '0';
  });

  return {
    ok: true,
    optimal: zOpt,
    optimalFormatted: fmtNum(zOpt),
    variables: vars,
    iterations: steps,
    interpretation: `Simplex Revisado convergió en ${iter} actualizaciones de B⁻¹ con Z* = ${fmtNum(zOpt)}.`,
  };
}
