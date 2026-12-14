import type { IterationStep, SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { EPS, fmtNum } from '../../utils/math';
import { createMatrix, matGet, matSet, vecGet } from '../../utils/matrix';
import { buildTransportTable, computeTransportCost } from './transportCore';

export function solveCostoMinimo(input: TransportInput): SolverResult {
  const m = input.filas;
  const n = input.cols;
  const alloc = createMatrix(m, n, 0);
  const sup = [...input.oferta];
  const dem = [...input.demanda];
  const activeR = Array.from({ length: m }, () => true);
  const activeC = Array.from({ length: n }, () => true);
  const steps: IterationStep[] = [];
  let step = 1;

  while (activeR.some(Boolean) && activeC.some(Boolean)) {
    let bi = -1;
    let bj = -1;
    let minC = Infinity;
    for (let i = 0; i < m; i++) {
      if (!activeR[i]) continue;
      for (let j = 0; j < n; j++) {
        if (!activeC[j]) continue;
        const c = matGet(input.costos, i, j);
        if (c < minC) {
          minC = c;
          bi = i;
          bj = j;
        }
      }
    }
    if (bi === -1 || bj === -1) break;

    const qty = Math.min(vecGet(sup, bi), vecGet(dem, bj));
    matSet(alloc, bi, bj, qty);
    sup[bi] = vecGet(sup, bi) - qty;
    dem[bj] = vecGet(dem, bj) - qty;

    if (vecGet(sup, bi) <= EPS && (vecGet(dem, bj) > EPS || activeR.filter(Boolean).length > 1 || activeC.filter(Boolean).length === 1)) {
      activeR[bi] = false;
    } else {
      activeC[bj] = false;
    }

    steps.push({
      titulo: `Paso ${step++}: Menor costo c(${bi + 1},${bj + 1}) = ${fmtNum(minC)}`,
      descripcion: `Se asignan ${fmtNum(qty)} unidades en (O${bi + 1}, D${bj + 1}).`,
      tabla: buildTransportTable(input.costos, alloc, input.oferta, bi, bj),
    });
  }

  const totalCost = computeTransportCost(input.costos, alloc);
  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: { 'Costo Total': fmtNum(totalCost) },
    iterations: steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc },
    interpretation: `Método del Costo Mínimo obtuvo un costo total de ${fmtNum(totalCost)}.`,
  };
}
