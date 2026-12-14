import type { SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { solveKruskal } from './kruskal';

export function solveMst(input: NetworkInput): SolverResult {
  return solveKruskal(input);
}
