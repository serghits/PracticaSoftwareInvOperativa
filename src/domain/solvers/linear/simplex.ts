import type { MethodMeta, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { runTwoPhaseTableau } from './tableauCore';

export function solveSimplex(input: PLInput, meta?: MethodMeta): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible) {
    return {
      ok: false,
      error: 'El problema no tiene solución factible.',
      iterations: core.steps,
    };
  }
  if (core.unbounded) {
    return {
      ok: false,
      error: 'El problema es no acotado en la dirección de optimización.',
      iterations: core.steps,
    };
  }
  const formattedVars: Record<string, string> = {};
  for (const [k, v] of Object.entries(core.varValues)) {
    formattedVars[k] = fmtNum(v);
  }
  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: formattedVars,
    iterations: core.steps,
    interpretation: `Óptimo obtenido mediante ${meta?.name ?? 'Simplex'} con Z* = ${fmtNum(core.optimalZ)}.`,
  };
}
