import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { solveBnBCore } from './bnbCore';

export function solveBinaria01(input: PLInput): SolverResult {
  return solveBnBCore(input, {
    useBinaryBounds: true,
    includeDiagram: false,
    title: 'Programación Entera Binaria 0-1',
  });
}
