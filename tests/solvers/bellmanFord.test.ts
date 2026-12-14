import { describe, expect, it } from 'vitest';
import { solveBellmanFord } from '../../src/domain/solvers/network/bellmanFord';
import type { NetworkInput } from '../../src/domain/types/network.types';

describe('solveBellmanFord', () => {
  it('admite arista negativa sin ciclo negativo', () => {
    const input: NetworkInput = {
      origen: 'A',
      destino: 'C',
      dirigido: true,
      aristas: [
        { from: 'A', to: 'B', peso: 6, cap: 5 },
        { from: 'B', to: 'C', peso: -2, cap: 5 },
        { from: 'A', to: 'C', peso: 7, cap: 5 },
      ],
    };

    const res = solveBellmanFord(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBe(4);
    expect(res.variables?.Ruta).toBe('A → B → C');
  });

  it('detecta ciclos negativos', () => {
    const input: NetworkInput = {
      origen: 'A',
      destino: 'C',
      dirigido: true,
      aristas: [
        { from: 'A', to: 'B', peso: 2, cap: 5 },
        { from: 'B', to: 'C', peso: -4, cap: 5 },
        { from: 'C', to: 'B', peso: 1, cap: 5 },
      ],
    };

    const res = solveBellmanFord(input);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('ciclo negativo');
  });
});
