import type { SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { extractGomoryCutStep, solveBnBCore } from './bnbCore';

export function solvePlanosCorte(input: PLInput): SolverResult {
  const cutStep = extractGomoryCutStep(input);
  const res = solveBnBCore(input, {
    useCuts: true,
    includeDiagram: false,
    title: 'Planos de Corte de Gomory',
  });
  if (cutStep && res.iterations) {
    return { ...res, iterations: [cutStep, ...res.iterations] };
  }
  return res;
}
