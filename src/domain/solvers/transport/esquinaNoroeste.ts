import type { IterationStep, SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { EPS, fmtNum } from '../../utils/math';
import { createMatrix, matGet, matSet, vecGet } from '../../utils/matrix';
import { buildTransportTable, computeTransportCost } from './transportCore';

export function solveEsquinaNoroeste(input: TransportInput): SolverResult {
  const m = input.filas;
  const n = input.cols;
  const alloc = createMatrix(m, n, 0);
  const sup = [...input.oferta];
  const dem = [...input.demanda];
  const steps: IterationStep[] = [];

  let i = 0;
  let j = 0;
  let step = 1;
  while (i < m && j < n) {
    const qty = Math.min(vecGet(sup, i), vecGet(dem, j));
    matSet(alloc, i, j, qty);
    sup[i] = vecGet(sup, i) - qty;
    dem[j] = vecGet(dem, j) - qty;

    steps.push({
      titulo: `Paso ${step++}: Celda (O${i + 1}, D${j + 1})`,
      descripcion: `Se asignan ${fmtNum(qty)} unidades con costo unitario ${fmtNum(matGet(input.costos, i, j))}.`,
      tabla: buildTransportTable(input.costos, alloc, input.oferta, i, j),
    });

    if (vecGet(sup, i) <= EPS && i < m - 1) i++;
    else if (vecGet(dem, j) <= EPS && j < n - 1) j++;
    else {
      i++;
      j++;
    }
  }

  const totalCost = computeTransportCost(input.costos, alloc);
  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: { 'Costo Total': fmtNum(totalCost) },
    iterations: steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc },
    interpretation: `Solución inicial por Esquina Noroeste con costo total de ${fmtNum(totalCost)}.`,
  };
}
