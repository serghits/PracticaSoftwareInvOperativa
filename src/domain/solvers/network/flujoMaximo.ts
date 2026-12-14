import type { SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { solveEdmondsKarp } from './edmondsKarp';

export function solveFlujoMaximo(input: NetworkInput): SolverResult {
  return solveEdmondsKarp(input);
}
