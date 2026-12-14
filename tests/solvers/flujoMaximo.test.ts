import { describe, expect, it } from 'vitest';
import { solveEdmondsKarp } from '../../src/domain/solvers/network/edmondsKarp';
import { solveFlujoMaximo } from '../../src/domain/solvers/network/flujoMaximo';
import { solveFordFulkerson } from '../../src/domain/solvers/network/fordFulkerson';
import type { NetworkInput } from '../../src/domain/types/network.types';

describe('Flujo Máximo (Ford-Fulkerson & Edmonds-Karp)', () => {
  const input: NetworkInput = {
    origen: 'A',
    destino: 'F',
    dirigido: true,
    aristas: [
      { from: 'A', to: 'B', peso: 4, cap: 10 },
      { from: 'A', to: 'C', peso: 2, cap: 8 },
      { from: 'B', to: 'C', peso: 1, cap: 5 },
      { from: 'B', to: 'D', peso: 5, cap: 7 },
      { from: 'C', to: 'D', peso: 8, cap: 6 },
      { from: 'C', to: 'E', peso: 10, cap: 9 },
      { from: 'D', to: 'E', peso: 2, cap: 4 },
      { from: 'D', to: 'F', peso: 6, cap: 8 },
      { from: 'E', to: 'F', peso: 3, cap: 10 },
    ],
  };

  it('calcula flujo máximo exacto = 18 con corte mínimo', () => {
    const ff = solveFordFulkerson(input);
    const ek = solveEdmondsKarp(input);
    const fm = solveFlujoMaximo(input);

    expect(ff.ok).toBe(true);
    expect(ek.ok).toBe(true);
    expect(fm.ok).toBe(true);
    expect(ff.optimal).toBe(18);
    expect(ek.optimal).toBe(18);
    expect(fm.optimal).toBe(18);
    expect(ek.diagramData?.kind).toBe('redes');
  });
});
