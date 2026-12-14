import type { SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { fmtNum } from '../../utils/math';
import { optimizeTransportModi, vogelInitial } from './transportCore';

export function solveSteppingStone(input: TransportInput): SolverResult {
  const init = vogelInitial(input);
  const opt = optimizeTransportModi(input.costos, input.oferta, init);
  return {
    ok: true,
    optimal: opt.totalCost,
    optimalFormatted: fmtNum(opt.totalCost),
    variables: { 'Costo Óptimo': fmtNum(opt.totalCost) },
    iterations: opt.steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc: opt.alloc },
    interpretation: `Método Stepping Stone evaluó circuitos cerrados alternados alcanzando el óptimo Z* = ${fmtNum(opt.totalCost)}.`,
  };
}
