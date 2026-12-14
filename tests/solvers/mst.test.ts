import { describe, expect, it } from 'vitest';
import { solveKruskal } from '../../src/domain/solvers/network/kruskal';
import { solveMst } from '../../src/domain/solvers/network/mst';
import { solvePrim } from '../../src/domain/solvers/network/prim';
import type { NetworkInput } from '../../src/domain/types/network.types';

describe('Árbol de Expansión Mínima (MST, Prim, Kruskal)', () => {
  const input: NetworkInput = {
    origen: 'A',
    destino: 'E',
    dirigido: false,
    aristas: [
      { from: 'A', to: 'B', peso: 2, cap: 2 },
      { from: 'A', to: 'C', peso: 3, cap: 3 },
      { from: 'B', to: 'C', peso: 1, cap: 1 },
      { from: 'B', to: 'D', peso: 4, cap: 4 },
      { from: 'C', to: 'D', peso: 5, cap: 5 },
      { from: 'C', to: 'E', peso: 6, cap: 6 },
      { from: 'D', to: 'E', peso: 2, cap: 2 },
    ],
  };

  it('encuentra peso mínimo total = 9 en Prim, Kruskal y MST', () => {
    const resMst = solveMst(input);
    const resPrim = solvePrim(input);
    const resKruskal = solveKruskal(input);

    expect(resMst.ok).toBe(true);
    expect(resPrim.ok).toBe(true);
    expect(resKruskal.ok).toBe(true);
    expect(resMst.optimal).toBe(9);
    expect(resPrim.optimal).toBe(9);
    expect(resKruskal.optimal).toBe(9);
  });
});
