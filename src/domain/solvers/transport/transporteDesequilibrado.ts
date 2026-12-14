import type { IterationStep, SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { EPS, fmtNum } from '../../utils/math';
import { optimizeTransportModi, vogelInitial } from './transportCore';

export function solveTransporteDesequilibrado(input: TransportInput): SolverResult {
  const sumO = input.oferta.reduce((a, b) => a + b, 0);
  const sumD = input.demanda.reduce((a, b) => a + b, 0);
  const diff = sumO - sumD;

  const balCostos = input.costos.map((r) => [...r]);
  const balOferta = [...input.oferta];
  const balDemanda = [...input.demanda];
  let balNote = 'El modelo ya se encuentra balanceado.';

  if (diff > EPS) {
    balCostos.forEach((r) => r.push(0));
    balDemanda.push(diff);
    balNote = `Oferta (${fmtNum(sumO)}) > Demanda (${fmtNum(sumD)}): se agrega destino ficticio D${balDemanda.length} con demanda ${fmtNum(diff)} y costo 0.`;
  } else if (diff < -EPS) {
    const absDiff = Math.abs(diff);
    balCostos.push(Array.from({ length: input.cols }, () => 0));
    balOferta.push(absDiff);
    balNote = `Demanda (${fmtNum(sumD)}) > Oferta (${fmtNum(sumO)}): se agrega origen ficticio O${balOferta.length} con oferta ${fmtNum(absDiff)} y costo 0.`;
  }

  const balancedInput: TransportInput = {
    filas: balOferta.length,
    cols: balDemanda.length,
    costos: balCostos,
    oferta: balOferta,
    demanda: balDemanda,
    capacidades: input.capacidades,
  };

  const init = vogelInitial(balancedInput);
  const opt = optimizeTransportModi(balCostos, balOferta, init);

  const prepStep: IterationStep = {
    titulo: 'Paso 0: Balanceo con Nodo Ficticio',
    descripcion: balNote,
  };

  return {
    ok: true,
    optimal: opt.totalCost,
    optimalFormatted: fmtNum(opt.totalCost),
    variables: { 'Costo Óptimo': fmtNum(opt.totalCost), 'Diferencia O-D': fmtNum(diff) },
    iterations: [prepStep, ...opt.steps],
    diagramData: { kind: 'transporte', costos: balCostos, alloc: opt.alloc },
    interpretation: `Transporte desequilibrado balanceado y optimizado con costo Z* = ${fmtNum(opt.totalCost)}.`,
  };
}
