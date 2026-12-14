import type { IterationStep, IterationTable } from '../../types/method.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, vecGet } from '../../utils/matrix';

export interface TransportSolution {
  alloc: number[][];
  basis: boolean[][];
  totalCost: number;
  steps: IterationStep[];
}

export function buildTransportTable(
  costos: readonly (readonly number[])[],
  alloc: readonly (readonly number[])[],
  oferta: readonly number[],
  hi: number,
  hj: number
): IterationTable {
  const m = costos.length;
  const n = costos[0]?.length ?? 0;
  const headers = ['O \\ D', ...Array.from({ length: n }, (_, j) => `D${j + 1}`), 'Oferta'];
  const rows = Array.from({ length: m }, (_, i) => ({
    cells: [
      `O${i + 1}`,
      ...Array.from({ length: n }, (_, j) => {
        const val = matGet(alloc, i, j);
        const cost = matGet(costos, i, j);
        return val > EPS ? `${fmtNum(val)} ($${fmtNum(cost)})` : `— ($${fmtNum(cost)})`;
      }),
      fmtNum(vecGet(oferta, i)),
    ],
    optColIdx: i === hi ? hj + 1 : -1,
  }));
  return { headers, rows };
}

export function computeTransportCost(
  costos: readonly (readonly number[])[],
  alloc: readonly (readonly number[])[]
): number {
  let total = 0;
  for (let i = 0; i < costos.length; i++) {
    for (let j = 0; j < (costos[0]?.length ?? 0); j++) {
      total += matGet(alloc, i, j) * matGet(costos, i, j);
    }
  }
  return total;
}

export function findClosedLoop(
  basis: readonly (readonly boolean[])[],
  startR: number,
  startC: number
): Array<[number, number]> | null {
  const m = basis.length;
  const n = basis[0]?.length ?? 0;

  function dfs(
    r: number,
    c: number,
    horizontal: boolean,
    path: Array<[number, number]>
  ): Array<[number, number]> | null {
    if (horizontal) {
      for (let nc = 0; nc < n; nc++) {
        if (nc === c) continue;
        if (nc === startC && path.length >= 3 && r === startR) return path;
        if (basis[r]?.[nc]) {
          if (r === startR && nc === startC) continue;
          if (path.some(([pr, pc]) => pr === r && pc === nc)) continue;
          const res = dfs(r, nc, false, [...path, [r, nc]]);
          if (res) return res;
        }
      }
    } else {
      for (let nr = 0; nr < m; nr++) {
        if (nr === r) continue;
        if (nr === startR && c === startC && path.length >= 3) return path;
        if (basis[nr]?.[c]) {
          if (path.some(([pr, pc]) => pr === nr && pc === c)) continue;
          const res = dfs(nr, c, true, [...path, [nr, c]]);
          if (res) return res;
        }
      }
    }
    return null;
  }

  return dfs(startR, startC, true, [[startR, startC]]) ?? dfs(startR, startC, false, [[startR, startC]]);
}
