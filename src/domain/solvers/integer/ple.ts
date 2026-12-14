import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { solveBnBCore } from './bnbCore';

export function solvePle(input: PLInput): SolverResult {
  const allIntInput: PLInput = { ...input, enteras: input.varNames.map(() => true) };
  return solveBnBCore(allIntInput, {
    includeDiagram: false,
    title: 'Programación Lineal Entera Pura (PLE)',
  });
}
