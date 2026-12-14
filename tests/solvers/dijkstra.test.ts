import { describe, expect, it } from 'vitest';
import { solveDijkstra } from '../../src/domain/solvers/network/dijkstra';
import type { NetworkInput } from '../../src/domain/types/network.types';

describe('solveDijkstra', () => {
  it('calcula ruta más corta con pesos positivos', () => {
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
        { from: 'D', to: 'E', peso: 2, cap: 4 },
        { from: 'D', to: 'F', peso: 6, cap: 8 },
        { from: 'E', to: 'F', peso: 3, cap: 10 },
      ],
    };

    const res = solveDijkstra(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBe(14);
    expect(res.variables?.Ruta).toBe('A → B → D → E → F');
  });

  it('bloquea aristas negativas con mensaje claro', () => {
    const input: NetworkInput = {
      origen: 'A',
      destino: 'B',
      dirigido: true,
      aristas: [{ from: 'A', to: 'B', peso: -3, cap: 5 }],
    };

    const res = solveDijkstra(input);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('Bellman-Ford');
  });
});
