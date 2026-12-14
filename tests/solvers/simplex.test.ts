import { describe, expect, it } from 'vitest';
import { solveSimplex } from '../../src/domain/solvers/linear/simplex';
import type { PLInput } from '../../src/domain/types/pl.types';

describe('solveSimplex', () => {
  it('resuelve Wyndor Glass (max con solución entera x1=2, x2=6, Z*=36)', () => {
    const input: PLInput = {
      objetivo: 'max',
      z: [3, 5],
      varNames: ['x1', 'x2'],
      enteras: [false, false],
      binarias: [false, false],
      restricciones: [
        { nombre: 'Planta 1', coef: [1, 0], op: '<=', rhs: 4 },
        { nombre: 'Planta 2', coef: [0, 2], op: '<=', rhs: 12 },
        { nombre: 'Planta 3', coef: [3, 2], op: '<=', rhs: 18 },
      ],
    };

    const res = solveSimplex(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBeCloseTo(36, 4);
    expect(res.variables?.x1).toBe('2');
    expect(res.variables?.x2).toBe('6');
    expect((res.iterations ?? []).length).toBeGreaterThanOrEqual(2);
  });
});
