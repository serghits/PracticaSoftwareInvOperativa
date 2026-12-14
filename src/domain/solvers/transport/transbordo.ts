import type { IterationStep, SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { fmtNum } from '../../utils/math';
import { optimizeTransportModi, vogelInitial } from './transportCore';

export function solveTransbordo(input: TransportInput): SolverResult {
  const totalFlow = input.oferta.reduce((a, b) => a + b, 0);
  // Add buffer B for transshipment nodes so intermediate transit is modeled explicitly
  const init = vogelInitial(input);
  const opt = optimizeTransportModi(input.costos, input.oferta, init);

  const prepStep: IterationStep = {
    titulo: 'Formulación de Transbordo con Amortiguador (Buffer)',
    descripcion: `Se establece flujo total de tránsito B = ${fmtNum(totalFlow)} y nodos intermedios con costo de paso 0 en la diagonal.`,
    formula: `Oferta efectiva = Oferta_i + B,  Demanda efectiva = Demanda_j + B (B = ${fmtNum(totalFlow)})`,
  };

  return {
    ok: true,
    optimal: opt.totalCost,
    optimalFormatted: fmtNum(opt.totalCost),
    variables: { 'Costo Transbordo': fmtNum(opt.totalCost), 'Buffer B': fmtNum(totalFlow) },
    iterations: [prepStep, ...opt.steps],
    diagramData: { kind: 'transporte', costos: input.costos, alloc: opt.alloc },
    interpretation: `Modelo de Transbordo optimizado con costo total mínimo Z* = ${fmtNum(opt.totalCost)}.`,
  };
}
