import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { solveBnBCore } from './bnbCore';

export function solveBranchAndBound(input: PLInput): SolverResult {
  return solveBnBCore(input, {
    includeDiagram: true,
    title: 'Árbol de Ramificación y Acotamiento (Branch & Bound)',
  });
}
