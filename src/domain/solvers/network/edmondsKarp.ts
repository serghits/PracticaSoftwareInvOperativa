import type { SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { runMaxFlowCore } from './fordFulkerson';

export function solveEdmondsKarp(input: NetworkInput): SolverResult {
  return runMaxFlowCore(input, 'bfs');
}
