import type { SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { fmtNum } from '../../utils/math';
import { solveHungarianMatrix } from './hungarianCore';

export function solveHungaro(input: TransportInput): SolverResult {
  const sol = solveHungarianMatrix(input.costos);
  const vars: Record<string, string> = {};
  sol.alloc.forEach((row, i) => {
    const j = row.findIndex((v) => v > 0);
    if (j !== -1) vars[`A${i + 1}`] = `T${j + 1}`;
  });
  return {
    ok: true,
    optimal: sol.totalCost,
    optimalFormatted: fmtNum(sol.totalCost),
    variables: vars,
    iterations: sol.steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc: sol.alloc },
    interpretation: `Método Húngaro obtuvo la asignación óptima con costo total Z* = ${fmtNum(sol.totalCost)}.`,
  };
}
