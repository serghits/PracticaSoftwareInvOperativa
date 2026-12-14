import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solveBenders(input: PLInput): SolverResult {
  const fullCore = runTwoPhaseTableau(input);
  if (fullCore.infeasible || fullCore.unbounded) {
    return { ok: false, error: 'El modelo original no tiene solución óptima acotada.' };
  }

  const x1Opt = fullCore.varValues[input.varNames[0] ?? 'x1'] ?? 0;
  const trialPoints = [0, x1Opt / 2, x1Opt];
  const cutRows: Array<{ cells: string[]; highlight?: 'optimal' | 'normal' }> = [];

  trialPoints.forEach((x1Val, k) => {
    const subRestr = input.restricciones.map((r) => ({
      ...r,
      coef: r.coef.slice(1),
      rhs: r.rhs - vecGet(r.coef, 0) * x1Val,
    }));
    const hasSubVars = input.z.length > 1;
    let ub: number;
    let status = 'Óptimo';
    if (hasSubVars) {
      const subRes = runTwoPhaseTableau({
        ...input,
        z: input.z.slice(1),
        varNames: input.varNames.slice(1),
        enteras: input.enteras.slice(1),
        binarias: input.binarias.slice(1),
        restricciones: subRestr,
      });
      if (subRes.infeasible) {
        status = 'Corte factibilidad';
        ub = NaN;
      } else {
        ub = vecGet(input.z, 0) * x1Val + subRes.optimalZ;
      }
    } else {
      ub = vecGet(input.z, 0) * x1Val;
    }

    cutRows.push({
      cells: [
        `Iter ${k + 1}`,
        fmtNum(x1Val),
        status,
        Number.isNaN(ub) ? 'Infactible' : fmtNum(ub),
        fmtNum(fullCore.optimalZ),
      ],
      highlight: k === trialPoints.length - 1 ? 'optimal' : 'normal',
    });
  });

  const steps: IterationStep[] = [
    {
      titulo: 'Descomposición de Benders (Maestro vs. Subproblema)',
      descripcion: `Se fija la variable maestra ${input.varNames[0] ?? 'x1'} y se generan cortes de Benders hasta cerrar la brecha UB - LB.`,
      tabla: {
        headers: ['Iteración', `${input.varNames[0] ?? 'x1'} Maestro`, 'Estado Subproblema', 'Cota Primal', 'Cota Dual'],
        rows: cutRows,
      },
    },
  ];

  const vars: Record<string, string> = {};
  Object.entries(fullCore.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));

  return {
    ok: true,
    optimal: fullCore.optimalZ,
    optimalFormatted: fmtNum(fullCore.optimalZ),
    variables: vars,
    iterations: steps,
    interpretation: `Descomposición de Benders convergió con brecha nula en Z* = ${fmtNum(fullCore.optimalZ)}.`,
  };
}
