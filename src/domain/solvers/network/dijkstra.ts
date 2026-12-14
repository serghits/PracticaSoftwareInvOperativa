import type { SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { runDijkstraCore } from './rutaMasCorta';

export function solveDijkstra(input: NetworkInput): SolverResult {
  const neg = input.aristas.find((a) => a.peso < 0);
  if (neg) {
    return {
      ok: false,
      error: `Dijkstra no admite pesos negativos (${neg.from} → ${neg.to} = ${neg.peso}). Usa el método 39 (Bellman-Ford).`,
    };
  }
  return runDijkstraCore(input);
}
