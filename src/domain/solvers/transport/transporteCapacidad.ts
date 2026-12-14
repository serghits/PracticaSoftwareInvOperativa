import type { IterationStep, SolverResult } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { EPS, fmtNum } from '../../utils/math';
import { createMatrix, matGet, matSet, vecGet } from '../../utils/matrix';
import { buildTransportTable, computeTransportCost } from './transportCore';

export function solveTransporteCapacidad(input: TransportInput): SolverResult {
  const m = input.filas;
  const n = input.cols;
  const alloc = createMatrix(m, n, 0);
  const sup = [...input.oferta];
  const dem = [...input.demanda];
  const cap = input.capacidades;

  const cells: Array<{ i: number; j: number; cost: number; maxCap: number }> = [];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const cCap = matGet(cap, i, j) > 0 ? matGet(cap, i, j) : Math.min(vecGet(sup, i), vecGet(dem, j));
      cells.push({ i, j, cost: matGet(input.costos, i, j), maxCap: cCap });
    }
  }
  cells.sort((a, b) => a.cost - b.cost);

  const steps: IterationStep[] = [];
  let step = 1;
  for (const cell of cells) {
    const availS = vecGet(sup, cell.i);
    const availD = vecGet(dem, cell.j);
    if (availS <= EPS || availD <= EPS) continue;
    const qty = Math.min(availS, availD, cell.maxCap);
    if (qty <= EPS) continue;
    matSet(alloc, cell.i, cell.j, qty);
    sup[cell.i] = availS - qty;
    dem[cell.j] = availD - qty;
    steps.push({
      titulo: `Paso ${step++}: Celda (O${cell.i + 1}, D${cell.j + 1})`,
      descripcion: `Costo = ${fmtNum(cell.cost)}, Capacidad máx = ${fmtNum(cell.maxCap)}. Enviadas ${fmtNum(qty)} unidades.`,
      tabla: buildTransportTable(input.costos, alloc, input.oferta, cell.i, cell.j),
    });
  }

  const remaining = sup.reduce((s, v) => s + v, 0);
  const totalCost = computeTransportCost(input.costos, alloc);
  if (remaining > 1e-3) {
    return {
      ok: false,
      error: `Las capacidades de ruta no alcanzan para satisfacer toda la oferta/demanda (faltan ${fmtNum(remaining)} unidades).`,
      iterations: steps,
    };
  }

  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: { 'Costo Total': fmtNum(totalCost) },
    iterations: steps,
    diagramData: { kind: 'transporte', costos: input.costos, alloc },
    interpretation: `Transporte con capacidades resuelto respetando cotas por ruta con costo total Z* = ${fmtNum(totalCost)}.`,
  };
}
