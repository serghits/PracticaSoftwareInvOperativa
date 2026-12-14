import { describe, expect, it } from 'vitest';
import { solveMetodoGrafico } from '../../src/domain/solvers/linear/metodoGrafico';
import type { PLInput } from '../../src/domain/types/pl.types';

describe('solveMetodoGrafico', () => {
  it('encuentra el óptimo conocido para un modelo 2D con 2 restricciones', () => {
    const input: PLInput = {
      objetivo: 'max',
      z: [3, 5],
      varNames: ['x1', 'x2'],
      enteras: [false, false],
      binarias: [false, false],
      restricciones: [
        { nombre: 'R1', coef: [1, 0], op: '<=', rhs: 4 },
        { nombre: 'R2', coef: [3, 2], op: '<=', rhs: 18 },
      ],
    };

    const res = solveMetodoGrafico(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBeCloseTo(45, 4);
    expect(res.variables?.x1).toBe('0');
    expect(res.variables?.x2).toBe('9');
    expect(res.diagramData?.kind).toBe('grafico');
  });

  it('detecta región factible vacía', () => {
    const input: PLInput = {
      objetivo: 'max',
      z: [1, 1],
      varNames: ['x1', 'x2'],
      enteras: [false, false],
      binarias: [false, false],
      restricciones: [
        { nombre: 'R1', coef: [1, 1], op: '<=', rhs: 2 },
        { nombre: 'R2', coef: [1, 1], op: '>=', rhs: 5 },
      ],
    };

    const res = solveMetodoGrafico(input);
    expect(res.ok).toBe(false);
    expect(res.error).toBeDefined();
  });
});
