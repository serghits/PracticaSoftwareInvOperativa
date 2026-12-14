import type { SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { fmtNum } from '../../utils/math';
import { vogelInitial } from './transportCore';

export function solveVogel(input: TransportInput): SolverResult {
  const sol = vogelInitial(input);
  return {
    ok: true,
    optimal: sol.totalCost,
    optimalFormatted: fmtNum(sol.totalCost),
    variables: { 'Costo Total': fmtNum(sol.totalCost) },
    iterations: sol.steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc: sol.alloc },
    interpretation: `Aproximación de Vogel (VAM) produjo una asignación inicial con costo de ${fmtNum(sol.totalCost)}.`,
  };
}
