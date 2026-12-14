import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { solveBnBCore } from './bnbCore';

export function solvePleMixta(input: PLInput): SolverResult {
  return solveBnBCore(input, {
    includeDiagram: false,
    title: 'Programación Lineal Entera Mixta (MILP)',
  });
}
