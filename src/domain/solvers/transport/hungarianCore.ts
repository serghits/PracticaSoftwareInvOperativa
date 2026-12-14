import type { IterationStep } from '../../types/method.types';
import { fmtNum } from '../../utils/math';
import { createMatrix, matGet, matSet } from '../../utils/matrix';

export interface HungarianSolution {
  alloc: number[][];
  totalCost: number;
  steps: IterationStep[];
}

export function solveHungarianMatrix(costMatrix: readonly (readonly number[])[]): HungarianSolution {
  const n = Math.max(costMatrix.length, costMatrix[0]?.length ?? 0);
  const a = createMatrix(n + 1, n + 1, 0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      matSet(a, i + 1, j + 1, costMatrix[i]?.[j] ?? 0);
    }
  }

  const steps: IterationStep[] = [];
  const rowReduced = costMatrix.map((row) => {
    const mVal = Math.min(...row);
    return row.map((v) => v - mVal);
  });
  steps.push({
    titulo: 'Paso 1: Reducción por filas',
    descripcion: 'Se resta el costo mínimo de cada fila.',
    tabla: {
      headers: ['Agente \\ Tarea', ...Array.from({ length: costMatrix[0]?.length ?? n }, (_, j) => `T${j + 1}`)],
      rows: rowReduced.map((r, i) => ({ cells: [`A${i + 1}`, ...r.map((v) => fmtNum(v))] })),
    },
  });

  const colReduced = rowReduced.map((r) => [...r]);
  for (let j = 0; j < (colReduced[0]?.length ?? 0); j++) {
    const minC = Math.min(...colReduced.map((r) => r[j] ?? 0));
    for (let i = 0; i < colReduced.length; i++) {
      colReduced[i]![j] = (colReduced[i]?.[j] ?? 0) - minC;
    }
  }
  steps.push({
    titulo: 'Paso 2: Reducción por columnas',
    descripcion: 'Se resta el mínimo de cada columna para maximizar ceros disponibles.',
    tabla: {
      headers: ['Agente \\ Tarea', ...Array.from({ length: costMatrix[0]?.length ?? n }, (_, j) => `T${j + 1}`)],
      rows: colReduced.map((r, i) => ({ cells: [`A${i + 1}`, ...r.map((v) => fmtNum(v))] })),
    },
  });

  // Standard O(n^3) Hungarian / Jonker-Volgenant potential algorithm
  const u = Array.from({ length: n + 1 }, () => 0);
  const v = Array.from({ length: n + 1 }, () => 0);
  const p = Array.from({ length: n + 1 }, () => 0);
  const way = Array.from({ length: n + 1 }, () => 0);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = Array.from({ length: n + 1 }, () => Infinity);
    const used = Array.from({ length: n + 1 }, () => false);

    do {
      used[j0] = true;
      const i0 = p[j0] ?? 0;
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (!used[j]) {
          const cur = matGet(a, i0, j) - (u[i0] ?? 0) - (v[j] ?? 0);
          if (cur < (minv[j] ?? Infinity)) {
            minv[j] = cur;
            way[j] = j0;
          }
          if ((minv[j] ?? Infinity) < delta) {
            delta = minv[j] ?? Infinity;
            j1 = j;
          }
        }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          const pj = p[j] ?? 0;
          u[pj] = (u[pj] ?? 0) + delta;
          v[j] = (v[j] ?? 0) - delta;
        } else {
          minv[j] = (minv[j] ?? Infinity) - delta;
        }
      }
      j0 = j1;
    } while ((p[j0] ?? 0) !== 0);

    do {
      const j1 = way[j0] ?? 0;
      p[j0] = p[j1] ?? 0;
      j0 = j1;
    } while (j0 !== 0);
  }

  const rowsOut = costMatrix.length;
  const colsOut = costMatrix[0]?.length ?? 0;
  const alloc = createMatrix(rowsOut, colsOut, 0);
  let totalCost = 0;
  const pairs: string[] = [];

  for (let j = 1; j <= n; j++) {
    const i = p[j] ?? 0;
    if (i >= 1 && i <= rowsOut && j >= 1 && j <= colsOut) {
      matSet(alloc, i - 1, j - 1, 1);
      const c = matGet(costMatrix, i - 1, j - 1);
      totalCost += c;
      pairs.push(`A${i} → T${j} ($${fmtNum(c)})`);
    }
  }

  steps.push({
    titulo: 'Paso 3: Asignación Óptima (Cobertura Mínima de Ceros)',
    descripcion: `Emparejamiento óptimo completo con costo mínimo total = ${fmtNum(totalCost)}.`,
    formula: pairs.join('  |  '),
  });

  return { alloc, totalCost, steps };
}
