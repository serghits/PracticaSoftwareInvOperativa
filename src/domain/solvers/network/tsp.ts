import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solveTsp(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const n = nodes.length;
  if (n < 2) return { ok: false, error: 'Se requieren al menos 2 nodos para el Agente Viajero (TSP).' };

  // Build shortest-distance matrix between all pairs so incomplete graphs remain navigable
  const distMap: Record<string, Record<string, number>> = {};
  for (const u of nodes) {
    distMap[u] = {};
    for (const v of nodes) distMap[u]![v] = u === v ? 0 : 1e6;
  }
  for (const e of input.aristas) {
    distMap[e.from]![e.to] = Math.min(distMap[e.from]![e.to] ?? 1e6, e.peso);
    if (!input.dirigido) {
      distMap[e.to]![e.from] = Math.min(distMap[e.to]![e.from] ?? 1e6, e.peso);
    }
  }
  for (const k of nodes) {
    for (const i of nodes) {
      for (const j of nodes) {
        const alt = (distMap[i]![k] ?? 1e6) + (distMap[k]![j] ?? 1e6);
        if (alt < (distMap[i]![j] ?? 1e6)) distMap[i]![j] = alt;
      }
    }
  }

  const start = nodes.includes(input.origen) ? input.origen : nodes[0]!;
  const tour: string[] = [start];
  const visited = new Set<string>([start]);

  while (tour.length < n) {
    const cur = tour[tour.length - 1]!;
    let bestNext: string | null = null;
    let bestD = Infinity;
    for (const cand of nodes) {
      if (!visited.has(cand)) {
        const d = distMap[cur]?.[cand] ?? 1e6;
        if (d < bestD) {
          bestD = d;
          bestNext = cand;
        }
      }
    }
    if (!bestNext) break;
    visited.add(bestNext);
    tour.push(bestNext);
  }

  const tourCost = (t: string[]): number => {
    let sum = 0;
    for (let i = 0; i < t.length; i++) {
      const u = t[i]!;
      const v = t[(i + 1) % t.length]!;
      sum += distMap[u]?.[v] ?? 1e6;
    }
    return sum;
  };

  const nnCost = tourCost(tour);

  // 2-opt local improvement
  let improved = true;
  let swaps = 0;
  while (improved && swaps < 50) {
    improved = false;
    for (let i = 1; i < tour.length - 1; i++) {
      for (let j = i + 1; j < tour.length; j++) {
        const cand = [
          ...tour.slice(0, i),
          ...tour.slice(i, j + 1).reverse(),
          ...tour.slice(j + 1),
        ];
        if (tourCost(cand) < tourCost(tour) - 1e-6) {
          tour.splice(0, tour.length, ...cand);
          improved = true;
          swaps++;
        }
      }
    }
  }

  const finalCost = tourCost(tour);
  const fullCycle = [...tour, tour[0]!];
  const tourEdges = new Set<string>();
  for (let i = 0; i < tour.length; i++) {
    tourEdges.add(`${tour[i]}->${tour[(i + 1) % tour.length]}`);
  }

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Heurística del Vecino Más Cercano (Nearest Neighbor)',
      descripcion: `Construcción voraz partiendo desde ${start}. Longitud inicial = ${fmtNum(nnCost)}.`,
    },
    {
      titulo: 'Paso 2: Mejora Local 2-opt',
      descripcion: `Se realizaron ${swaps} intercambios 2-opt eliminando cruces. Longitud final = ${fmtNum(finalCost)}.`,
      formula: `Ciclo TSP: ${fullCycle.join(' → ')}`,
    },
  ];

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e) => ({
    from: e.from,
    to: e.to,
    peso: e.peso,
    highlighted: tourEdges.has(`${e.from}->${e.to}`) || tourEdges.has(`${e.to}->${e.from}`),
  }));

  return {
    ok: true,
    optimal: finalCost,
    optimalFormatted: fmtNum(finalCost),
    variables: { Ciclo: fullCycle.join(' → '), 'Distancia Total': fmtNum(finalCost) },
    iterations: steps,
    diagramData: { kind: 'redes', mode: 'tsp', nodes, edges: visualEdges },
    interpretation: `Heurística TSP (Vecino más cercano + 2-opt): ciclo ${fullCycle.join(' → ')} con costo ${fmtNum(finalCost)}.`,
  };
}
