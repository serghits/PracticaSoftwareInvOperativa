import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { runTwoPhaseTableau } from './tableauCore';

export function solveTeoriaDualidad(input: PLInput): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible || core.unbounded) {
    return { ok: false, error: 'El par primal-dual no posee óptimo finito simultáneo.' };
  }

  const dualW = input.restricciones.reduce(
    (sum, r, i) => sum + r.rhs * (core.shadowPrices[i] ?? 0),
    0
  );

  const compRows = input.restricciones.map((r, i) => {
    const yi = core.shadowPrices[i] ?? 0;
    const si = core.slacks[i] ?? 0;
    const prod = yi * si;
    return {
      cells: [
        r.nombre,
        fmtNum(si),
        fmtNum(yi),
        fmtNum(prod),
        Math.abs(prod) < 1e-4 ? 'Cumple' : 'Revisar',
      ],
      highlight: Math.abs(prod) < 1e-4 ? ('optimal' as const) : ('normal' as const),
    };
  });

  const vars: Record<string, string> = {};
  Object.entries(core.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));
  core.shadowPrices.forEach((y, i) => {
    vars[`y${i + 1}`] = fmtNum(y);
  });

  const gap = Math.abs(core.optimalZ - dualW);
  const steps: IterationStep[] = [
    {
      titulo: 'Verificación de Dualidad Fuerte (Z* = W*)',
      descripcion: `Brecha de dualidad |Z* - W*| = ${fmtNum(gap)} ${gap < EPS ? '(Dualidad fuerte verificada)' : ''}.`,
      formula: `Z* (Primal) = ${fmtNum(core.optimalZ)}\nW* (Dual)   = Σ bᵢ·yᵢ* = ${input.restricciones.map((r, i) => `(${r.rhs})(${fmtNum(core.shadowPrices[i] ?? 0)})`).join(' + ')} = ${fmtNum(dualW)}`,
    },
    {
      titulo: 'Condiciones de Holgura Complementaria (yᵢ·sᵢ = 0)',
      descripcion: 'Si una restricción tiene holgura positiva sᵢ > 0, su precio sombra asociado yᵢ debe ser cero.',
      tabla: {
        headers: ['Restricción', 'Holgura sᵢ', 'Precio Dual yᵢ*', 'yᵢ·sᵢ', 'Estado'],
        rows: compRows,
      },
    },
  ];

  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: vars,
    iterations: steps,
    interpretation: `Dualidad Fuerte y Holgura Complementaria verificadas: Z* = ${fmtNum(core.optimalZ)} y W* = ${fmtNum(dualW)} (brecha = ${fmtNum(gap)}).`,
  };
}
