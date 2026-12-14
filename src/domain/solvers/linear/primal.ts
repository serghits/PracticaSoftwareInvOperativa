import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solvePrimal(input: PLInput): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible || core.unbounded) {
    return {
      ok: false,
      error: core.infeasible ? 'Modelo primal infactible.' : 'Modelo primal no acotado.',
      iterations: core.steps,
    };
  }

  const zExpr = input.varNames.map((vn, j) => `${vecGet(input.z, j)}${vn}`).join(' + ');
  const stdStep: IterationStep = {
    titulo: 'Formulación del Modelo Primal Estándar',
    descripcion: 'Expresión canónica con variables de holgura/exceso y no negatividad.',
    formula: `${input.objetivo === 'max' ? 'Max' : 'Min'} Z = ${zExpr}\n${input.restricciones
      .map(
        (r) =>
          `${r.nombre}: ${input.varNames.map((vn, j) => `${vecGet(r.coef, j)}${vn}`).join(' + ')} ${r.op} ${r.rhs}`
      )
      .join('\n')}`,
  };

  const vars: Record<string, string> = {};
  Object.entries(core.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));

  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: vars,
    iterations: [stdStep, ...core.steps],
    interpretation: `El modelo primal alcanza Z* = ${fmtNum(core.optimalZ)} con holguras [${core.slacks.map((s) => fmtNum(s)).join(', ')}].`,
  };
}
