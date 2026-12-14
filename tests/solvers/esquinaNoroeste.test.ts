import { describe, expect, it } from 'vitest';
import { solveEsquinaNoroeste } from '../../src/domain/solvers/transport/esquinaNoroeste';
import { solveModi } from '../../src/domain/solvers/transport/modi';
import type { TransportInput } from '../../src/domain/types/transport.types';

describe('solveEsquinaNoroeste', () => {
  it('asigna matriz 3×4 balanceada con costo inicial 1180 y MODI óptimo 1020', () => {
    const input: TransportInput = {
      filas: 3,
      cols: 4,
      costos: [
        [8, 6, 10, 9],
        [9, 12, 13, 7],
        [14, 9, 16, 5],
      ],
      oferta: [35, 50, 40],
      demanda: [45, 20, 30, 30],
      capacidades: [
        [35, 35, 35, 35],
        [50, 50, 50, 50],
        [40, 40, 40, 40],
      ],
    };

    const nw = solveEsquinaNoroeste(input);
    expect(nw.ok).toBe(true);
    expect(nw.optimal).toBe(1180);
    expect(nw.diagramData?.kind).toBe('transporte');

    const modi = solveModi(input);
    expect(modi.ok).toBe(true);
    expect(modi.optimal).toBe(1020);
  });
});
