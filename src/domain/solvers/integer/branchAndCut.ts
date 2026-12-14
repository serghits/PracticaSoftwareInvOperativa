import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { extractGomoryCutStep, solveBnBCore } from './bnbCore';

export function solveBranchAndCut(input: PLInput): SolverResult {
  const cutStep = extractGomoryCutStep(input);
  const res = solveBnBCore(input, {
    useCuts: true,
    includeDiagram: true,
    title: 'Branch & Cut (Cortes de Gomory + Ramificación)',
  });
  if (cutStep && res.iterations) {
    return { ...res, iterations: [cutStep, ...res.iterations] };
  }
  return res;
}
