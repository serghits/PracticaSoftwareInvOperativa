import { describe, expect, it } from 'vitest';
import { solveHungaro } from '../../src/domain/solvers/transport/hungaro';
import type { TransportInput } from '../../src/domain/types/transport.types';

describe('solveHungaro', () => {
  it('encuentra la asignación mínima óptima para matriz 3×3', () => {
    const input: TransportInput = {
      filas: 3,
      cols: 3,
      costos: [
        [8, 6, 7],
        [5, 9, 4],
        [7, 5, 6],
      ],
      oferta: [1, 1, 1],
      demanda: [1, 1, 1],
      capacidades: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
    };

    // Optimal: A1->T1 (8) no, A1->T2(6)+A2->T3(4)+A3->T1(7)=17 vs A1->T3(7)+A2->T1(5)+A3->T2(5)=17 vs A1->T2(6) + ... = 15?
    // Wait: (0,1)=6, (1,2)=4, (2,0)=7 -> 17; (0,0)=8,(1,2)=4,(2,1)=5 -> 17; (0,2)=7,(1,0)=5,(2,1)=5 -> 17; (0,1)=6,(1,0)=5,(2,2)=6 -> 17
    const res = solveHungaro(input);
    expect(res.ok).toBe(true);
    expect(res.optimal).toBe(17);
  });
});
