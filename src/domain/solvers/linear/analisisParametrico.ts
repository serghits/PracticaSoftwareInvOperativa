import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { runTwoPhaseTableau } from './tableauCore';

export function solveAnalisisParametrico(input: PLInput): SolverResult {
  const lambdas = [0, 0.25, 0.5, 1, 1.5, 2];
  const rows: Array<{ cells: string[]; highlight?: 'optimal' | 'normal' }> = [];
  let baseZ = 0;
  const baseVars: Record<string, string> = {};

  lambdas.forEach((lam, idx) => {
    const modInput: PLInput = {
      ...input,
      z: input.z.map((c, j) => (j === 0 ? c + lam : c - 0.5 * lam)),
    };
    const core = runTwoPhaseTableau(modInput);
    if (!core.infeasible && !core.unbounded) {
      if (idx === 0) {
        baseZ = core.optimalZ;
        Object.entries(core.varValues).forEach(([k, v]) => (baseVars[k] = fmtNum(v)));
      }
      rows.push({
        cells: [
          `λ = ${fmtNum(lam)}`,
          modInput.z.map((c) => fmtNum(c)).join(', '),
          Object.entries(core.varValues)
            .map(([k, v]) => `${k}=${fmtNum(v)}`)
            .join(', '),
          fmtNum(core.optimalZ),
        ],
        highlight: idx === 0 ? 'optimal' : 'normal',
      });
    }
  });

  const steps: IterationStep[] = [
    {
      titulo: 'Análisis Paramétrico de Coeficientes c(λ) = c + λ·Δc',
      descripcion: 'Perturbación direccional Δc = (+1, -0.5, ...) evaluada en puntos discretos λ ∈ [0, 2].',
      tabla: {
        headers: ['Parámetro λ', 'Vector c(λ)', 'Solución óptima', 'Z*(λ)'],
        rows,
      },
    },
  ];

  return {
    ok: true,
    optimal: baseZ,
    optimalFormatted: fmtNum(baseZ),
    variables: baseVars,
    iterations: steps,
    interpretation: `Trayectoria paramétrica evaluada en ${rows.length} valores de λ partiendo de Z*(0) = ${fmtNum(baseZ)}.`,
  };
}
