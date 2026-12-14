import type { IterationStep } from '../../types/method.types';
import type { TransportInput } from '../../types/transport.types';
import { EPS, fmtNum } from '../../utils/math';
import { createMatrix, matGet, matSet, vecGet } from '../../utils/matrix';
import {
  buildTransportTable,
  computeTransportCost,
  findClosedLoop,
  type TransportSolution,
} from './transportUtils';

export { buildTransportTable, computeTransportCost, findClosedLoop, type TransportSolution };

export function vogelInitial(input: TransportInput): TransportSolution {
  const m = input.filas;
  const n = input.cols;
  const alloc = createMatrix(m, n, 0);
  const basis = Array.from({ length: m }, () => Array.from({ length: n }, () => false));
  const sup = [...input.oferta];
  const dem = [...input.demanda];
  const activeR = Array.from({ length: m }, () => true);
  const activeC = Array.from({ length: n }, () => true);
  const steps: IterationStep[] = [];
  let step = 1;

  while (activeR.some(Boolean) && activeC.some(Boolean)) {
    let bestIsRow = true;
    let bestIdx = -1;
    let maxPen = -1;

    for (let i = 0; i < m; i++) {
      if (!activeR[i]) continue;
      const vals: number[] = [];
      for (let j = 0; j < n; j++) {
        if (activeC[j]) vals.push(matGet(input.costos, i, j));
      }
      vals.sort((a, b) => a - b);
      const pen = vals.length >= 2 ? (vals[1] ?? 0) - (vals[0] ?? 0) : (vals[0] ?? 0);
      if (pen > maxPen) {
        maxPen = pen;
        bestIsRow = true;
        bestIdx = i;
      }
    }

    for (let j = 0; j < n; j++) {
      if (!activeC[j]) continue;
      const vals: number[] = [];
      for (let i = 0; i < m; i++) {
        if (activeR[i]) vals.push(matGet(input.costos, i, j));
      }
      vals.sort((a, b) => a - b);
      const pen = vals.length >= 2 ? (vals[1] ?? 0) - (vals[0] ?? 0) : (vals[0] ?? 0);
      if (pen > maxPen) {
        maxPen = pen;
        bestIsRow = false;
        bestIdx = j;
      }
    }

    let bi = -1;
    let bj = -1;
    let minC = Infinity;
    if (bestIsRow) {
      bi = bestIdx;
      for (let j = 0; j < n; j++) {
        if (activeC[j] && matGet(input.costos, bi, j) < minC) {
          minC = matGet(input.costos, bi, j);
          bj = j;
        }
      }
    } else {
      bj = bestIdx;
      for (let i = 0; i < m; i++) {
        if (activeR[i] && matGet(input.costos, i, bj) < minC) {
          minC = matGet(input.costos, i, bj);
          bi = i;
        }
      }
    }

    if (bi === -1 || bj === -1) break;
    const qty = Math.min(vecGet(sup, bi), vecGet(dem, bj));
    matSet(alloc, bi, bj, qty);
    basis[bi]![bj] = true;
    sup[bi] = vecGet(sup, bi) - qty;
    dem[bj] = vecGet(dem, bj) - qty;

    const remR = activeR.filter(Boolean).length;
    const remC = activeC.filter(Boolean).length;
    if (vecGet(sup, bi) <= EPS && (vecGet(dem, bj) > EPS || remR > 1 || remC === 1)) {
      activeR[bi] = false;
    } else {
      activeC[bj] = false;
    }

    steps.push({
      titulo: `Vogel Paso ${step++}: Penalización máx = ${fmtNum(maxPen)}`,
      descripcion: `Se asignan ${fmtNum(qty)} unidades en (O${bi + 1}, D${bj + 1}) con costo unitario ${fmtNum(minC)}.`,
      tabla: buildTransportTable(input.costos, alloc, input.oferta, bi, bj),
    });
  }

  return {
    alloc,
    basis,
    totalCost: computeTransportCost(input.costos, alloc),
    steps,
  };
}

export function optimizeTransportModi(
  costos: readonly (readonly number[])[],
  oferta: readonly number[],
  init: TransportSolution
): TransportSolution {
  const m = costos.length;
  const n = costos[0]?.length ?? 0;
  const alloc = init.alloc.map((r) => [...r]);
  const basis = init.basis.map((r) => [...r]);
  const steps = [...init.steps];

  for (let iter = 1; iter <= 15; iter++) {
    let basicCount = 0;
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (basis[i]?.[j]) basicCount++;
      }
    }
    for (let i = 0; i < m && basicCount < m + n - 1; i++) {
      for (let j = 0; j < n && basicCount < m + n - 1; j++) {
        if (!basis[i]?.[j]) {
          basis[i]![j] = true;
          if (findClosedLoop(basis, i, j)) {
            basis[i]![j] = false;
          } else {
            basicCount++;
          }
        }
      }
    }

    const u: Array<number | null> = Array.from({ length: m }, () => null);
    const v: Array<number | null> = Array.from({ length: n }, () => null);
    u[0] = 0;

    for (let pass = 0; pass < m + n; pass++) {
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
          if (basis[i]?.[j]) {
            if (u[i] !== null && v[j] === null) v[j] = matGet(costos, i, j) - (u[i] ?? 0);
            else if (v[j] !== null && u[i] === null) u[i] = matGet(costos, i, j) - (v[j] ?? 0);
          }
        }
      }
    }

    let bestI = -1;
    let bestJ = -1;
    let minDelta = -1e-6;
    const deltas: string[] = [];

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (!basis[i]?.[j] && u[i] !== null && v[j] !== null) {
          const delta = matGet(costos, i, j) - ((u[i] ?? 0) + (v[j] ?? 0));
          deltas.push(`Δ(${i + 1},${j + 1})=${fmtNum(delta)}`);
          if (delta < minDelta) {
            minDelta = delta;
            bestI = i;
            bestJ = j;
          }
        }
      }
    }

    if (bestI === -1 || bestJ === -1) {
      steps.push({
        titulo: `MODI Iteración ${iter}: Optimalidad confirmada`,
        descripcion: 'Todos los costos reducidos Δᵢⱼ ≥ 0.',
        formula: `u = [${u.map((x) => fmtNum(x)).join(', ')}]\nv = [${v.map((x) => fmtNum(x)).join(', ')}]\n${deltas.slice(0, 8).join('  |  ')}`,
        tabla: buildTransportTable(costos, alloc, oferta, -1, -1),
      });
      break;
    }

    const loop = findClosedLoop(basis, bestI, bestJ);
    if (!loop || loop.length < 4) break;

    let theta = Infinity;
    let leaveIdx = 1;
    for (let k = 1; k < loop.length; k += 2) {
      const [lr, lc] = loop[k]!;
      const val = matGet(alloc, lr, lc);
      if (val < theta) {
        theta = val;
        leaveIdx = k;
      }
    }

    for (let k = 0; k < loop.length; k++) {
      const [lr, lc] = loop[k]!;
      const cur = matGet(alloc, lr, lc);
      matSet(alloc, lr, lc, k % 2 === 0 ? cur + theta : cur - theta);
    }
    basis[bestI]![bestJ] = true;
    const [leaveR, leaveC] = loop[leaveIdx]!;
    basis[leaveR]![leaveC] = false;

    steps.push({
      titulo: `MODI Iteración ${iter}: Mejora en (O${bestI + 1}, D${bestJ + 1})`,
      descripcion: `Δ = ${fmtNum(minDelta)} < 0. Circuito: ${loop.map(([r, c]) => `(O${r + 1},D${c + 1})`).join(' → ')}, θ = ${fmtNum(theta)}.`,
      tabla: buildTransportTable(costos, alloc, oferta, bestI, bestJ),
    });
  }

  return {
    alloc,
    basis,
    totalCost: computeTransportCost(costos, alloc),
    steps,
  };
}
