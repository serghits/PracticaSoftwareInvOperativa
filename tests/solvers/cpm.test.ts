import { describe, expect, it } from 'vitest';
import { solveCpm } from '../../src/domain/solvers/project/cpm';
import type { ProjectInput } from '../../src/domain/types/project.types';

describe('solveCpm', () => {
  it('calcula duración mínima = 18 y ruta crítica A → B → D → E', () => {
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

    const res = solveCpm(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBe(18);
    expect(res.variables?.['Ruta Crítica']).toBe('A → B → D → E');
    expect(res.diagramData?.kind).toBe('aon');
  });
});
