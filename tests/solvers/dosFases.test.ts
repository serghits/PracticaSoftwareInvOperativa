import { describe, expect, it } from 'vitest';
import { solveDosFases } from '../../src/domain/solvers/linear/dosFases';
import type { PLInput } from '../../src/domain/types/pl.types';

describe('solveDosFases', () => {
  it('resuelve problema de minimización con restricciones ≥', () => {
    const input: PLInput = {
      objetivo: 'min',
      z: [4, 6],
      varNames: ['x1', 'x2'],
      enteras: [false, false],
      binarias: [false, false],
      restricciones: [
        { nombre: 'Demanda A', coef: [2, 1], op: '>=', rhs: 8 },
        { nombre: 'Demanda B', coef: [1, 2], op: '>=', rhs: 10 },
        { nombre: 'Mezcla', coef: [1, 1], op: '<=', rhs: 9 },
      ],
    };

    const res = solveDosFases(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBeCloseTo(32, 4);
    expect(res.variables?.x1).toBe('2');
    expect(res.variables?.x2).toBe('4');
  });
});
