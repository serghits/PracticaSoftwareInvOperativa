import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { runTwoPhaseTableau } from './tableauCore';

export function solveDosFases(input: PLInput): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible) {
    return {
      ok: false,
      error: 'Fase 1 finalizó con W* > 0: la región factible está vacía (modelo infactible).',
      iterations: core.steps,
    };
  }
  if (core.unbounded) {
    return { ok: false, error: 'El modelo es no acotado.', iterations: core.steps };
  }
  const vars: Record<string, string> = {};
  Object.entries(core.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));
  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: vars,
    iterations: core.steps,
    interpretation: `Método de Dos Fases completado: Fase 1 halló base factible y Fase 2 optimizó Z* = ${fmtNum(core.optimalZ)}.`,
  };
}
