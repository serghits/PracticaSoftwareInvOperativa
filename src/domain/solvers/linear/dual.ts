import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solveDual(input: PLInput): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible || core.unbounded) {
    return {
      ok: false,
      error: 'No existe solución dual acotada debido a infactibilidad o no acotación del primal.',
      iterations: core.steps,
    };
  }

  const dualSense = input.objetivo === 'max' ? 'Min' : 'Max';
  const yNames = input.restricciones.map((_, i) => `y${i + 1}`);
  const wExpr = input.restricciones.map((r, i) => `${r.rhs}${yNames[i]}`).join(' + ');
  const dualCons = input.varNames.map((vn, j) => {
    const lhs = input.restricciones
      .map((r, i) => `${vecGet(r.coef, j)}${yNames[i]}`)
      .join(' + ');
    const op = input.objetivo === 'max' ? '≥' : '≤';
    return `Restricción (${vn}): ${lhs} ${op} ${vecGet(input.z, j)}`;
  });

  const vars: Record<string, string> = {};
  yNames.forEach((yn, i) => {
    vars[yn] = fmtNum(core.shadowPrices[i] ?? 0);
  });

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Construcción del Modelo Dual',
      descripcion: `Cada restricción primal genera una variable dual yᵢ y cada variable primal genera una restricción dual.`,
      formula: `${dualSense} W = ${wExpr}\nSujeto a:\n${dualCons.join('\n')}`,
    },
    {
      titulo: 'Paso 2: Solución Óptima Dual (Precios Sombra)',
      descripcion: 'Por el Teorema de Dualidad Fuerte, W* = Z* en el óptimo.',
      tabla: {
        headers: ['Variable Dual', 'Restricción Primal', 'Valor Óptimo yᵢ*', 'Holgura Primal'],
        rows: yNames.map((yn, i) => ({
          cells: [
            yn,
            input.restricciones[i]?.nombre ?? `R${i + 1}`,
            fmtNum(core.shadowPrices[i] ?? 0),
            fmtNum(core.slacks[i] ?? 0),
          ],
          highlight: Math.abs(core.shadowPrices[i] ?? 0) > 1e-6 ? 'optimal' : 'normal',
        })),
      },
    },
  ];

  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: vars,
    iterations: steps,
    interpretation: `El problema dual alcanza W* = Z* = ${fmtNum(core.optimalZ)} con precios sombra [${yNames.map((y, i) => `${y}=${fmtNum(core.shadowPrices[i])}`).join(', ')}].`,
  };
}
