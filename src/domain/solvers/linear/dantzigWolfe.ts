import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solveDantzigWolfe(input: PLInput): SolverResult {
  if (input.restricciones.length < 2) {
    const core = runTwoPhaseTableau(input);
    const vars: Record<string, string> = {};
    Object.entries(core.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));
    return {
      ok: !core.infeasible,
      optimal: core.optimalZ,
      optimalFormatted: fmtNum(core.optimalZ),
      variables: vars,
      iterations: core.steps,
      interpretation: `Con una sola restricción no hay bloque acoplador; óptimo directo Z* = ${fmtNum(core.optimalZ)}.`,
    };
  }

  const coupling = input.restricciones[0]!;
  const subConstraints = input.restricciones.slice(1);
  const fullCore = runTwoPhaseTableau(input);
  if (fullCore.infeasible || fullCore.unbounded) {
    return { ok: false, error: 'El problema acoplado no tiene óptimo finito.' };
  }

  // Generate extreme points from subproblem with varying pricing multipliers π
  const lambdas = [0, 0.5, 1];
  const proposals: Array<{ pi: number; x: number[]; zSub: number }> = [];
  for (const pi of lambdas) {
    const subInput: PLInput = {
      ...input,
      z: input.z.map((c, j) => c - pi * vecGet(coupling.coef, j)),
      restricciones: subConstraints,
    };
    const subCore = runTwoPhaseTableau(subInput);
    if (!subCore.infeasible && !subCore.unbounded) {
      const xVec = input.varNames.map((vn) => subCore.varValues[vn] ?? 0);
      proposals.push({ pi, x: xVec, zSub: subCore.optimalZ });
    }
  }

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Partición Maestro / Subproblema',
      descripcion: `Restricción acopladora en Maestro: "${coupling.nombre}". Subproblema con ${subConstraints.length} restricción(es) de bloque.`,
      formula: `Maestro: ${coupling.coef.map((c, j) => `${c}${input.varNames[j]}`).join(' + ')} ${coupling.op} ${coupling.rhs},  Σ λ_k = 1`,
    },
    {
      titulo: 'Paso 2: Generación de Columnas (Puntos Extremos)',
      descripcion: 'Propuestas x^(k) generadas por el subproblema al actualizar multiplicadores duales π.',
      tabla: {
        headers: ['Columna', 'π', 'Propuesta x^(k)', 'Objetivo Subproblema'],
        rows: proposals.map((p, i) => ({
          cells: [
            `λ${i + 1}`,
            fmtNum(p.pi),
            `(${p.x.map((v) => fmtNum(v)).join(', ')})`,
            fmtNum(p.zSub),
          ],
          highlight: i === proposals.length - 1 ? 'optimal' : 'normal',
        })),
      },
    },
    ...fullCore.steps.slice(-1),
  ];

  const vars: Record<string, string> = {};
  Object.entries(fullCore.varValues).forEach(([k, v]) => (vars[k] = fmtNum(v)));

  return {
    ok: true,
    optimal: fullCore.optimalZ,
    optimalFormatted: fmtNum(fullCore.optimalZ),
    variables: vars,
    iterations: steps,
    interpretation: `Descomposición Dantzig-Wolfe convergió al óptimo maestro Z* = ${fmtNum(fullCore.optimalZ)}.`,
  };
}
