import { describe, expect, it } from 'vitest';
import { solvePert } from '../../src/domain/solvers/project/pert';
import type { ProjectInput } from '../../src/domain/types/project.types';

describe('solvePert', () => {
  it('calcula tiempo esperado te y varianza crítica exacta σ² = 2', () => {
    const input: ProjectInput = {
      fechaObjetivo: 18,
      reduccionObjetivo: 3,
      actividades: [
        { nombre: 'A', pred: '-', dur: 4, a: 2, m: 4, b: 6, rec: 3, crashDur: 2, crashCosto: 120 },
        { nombre: 'B', pred: 'A', dur: 5, a: 3, m: 5, b: 7, rec: 4, crashDur: 3, crashCosto: 150 },
        { nombre: 'C', pred: 'A', dur: 3, a: 2, m: 3, b: 4, rec: 2, crashDur: 2, crashCosto: 90 },
        { nombre: 'D', pred: 'B,C', dur: 6, a: 4, m: 6, b: 10, rec: 5, crashDur: 4, crashCosto: 200 },
        { nombre: 'E', pred: 'D', dur: 3, a: 2, m: 3, b: 4, rec: 3, crashDur: 2, crashCosto: 110 },
      ],
    };

    const res = solvePert(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBeCloseTo(55 / 3, 4);
    expect(res.variables?.['Varianza Crítica (σ²)']).toBe('2');
    expect(res.variables?.['Ruta Crítica']).toBe('A → B → D → E');
  });
});
