import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solveCarteroChino(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const degree: Record<string, number> = {};
  for (const n of nodes) degree[n] = 0;
  let edgeSum = 0;

  for (const e of input.aristas) {
    degree[e.from] = (degree[e.from] ?? 0) + 1;
    degree[e.to] = (degree[e.to] ?? 0) + 1;
    edgeSum += e.peso;
  }

  const oddNodes = nodes.filter((n) => (degree[n] ?? 0) % 2 === 1);

  // All-pairs shortest distances for odd-node matching
  const dist: Record<string, Record<string, number>> = {};
  for (const u of nodes) {
    dist[u] = {};
    for (const v of nodes) dist[u]![v] = u === v ? 0 : Infinity;
  }
  for (const e of input.aristas) {
    dist[e.from]![e.to] = Math.min(dist[e.from]![e.to] ?? Infinity, e.peso);
    dist[e.to]![e.from] = Math.min(dist[e.to]![e.from] ?? Infinity, e.peso);
  }
  for (const k of nodes) {
    for (const i of nodes) {
      for (const j of nodes) {
        const alt = (dist[i]![k] ?? Infinity) + (dist[k]![j] ?? Infinity);
        if (alt < (dist[i]![j] ?? Infinity)) dist[i]![j] = alt;
      }
    }
  }

  // Greedy minimum-weight pairing of odd-degree vertices
  const unmatched = [...oddNodes];
  const pairs: string[] = [];
  let extraCost = 0;
  while (unmatched.length >= 2) {
    const u = unmatched.shift()!;
    let bestIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < unmatched.length; i++) {
      const d = dist[u]?.[unmatched[i]!] ?? Infinity;
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    const v = unmatched.splice(bestIdx, 1)[0]!;
    if (bestD < Infinity) {
      extraCost += bestD;
      pairs.push(`${u}↔${v} (+${fmtNum(bestD)})`);
    }
  }

  const totalCost = edgeSum + extraCost;
  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Análisis de Paridad de Grados',
      descripcion:
        oddNodes.length === 0
          ? 'Todos los vértices tienen grado par: el grafo ya es Euleriano.'
          : `Nodos con grado impar: {${oddNodes.join(', ')}}. Suma base de aristas = ${fmtNum(edgeSum)}.`,
    },
    {
      titulo: 'Paso 2: Emparejamiento Mínimo de Nodos Impares (Eulerización)',
      descripcion:
        pairs.length > 0
          ? `Aristas duplicadas: ${pairs.join(', ')} (costo adicional = ${fmtNum(extraCost)}).`
          : 'No se requieren aristas repetidas.',
      formula: `Longitud Cartero Chino = ${fmtNum(edgeSum)} + ${fmtNum(extraCost)} = ${fmtNum(totalCost)}`,
    },
  ];

  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: {
      'Longitud Total': fmtNum(totalCost),
      'Nodos Impares': oddNodes.join(', ') || 'Ninguno',
    },
    iterations: steps,
    diagramData: {
      kind: 'redes',
      mode: 'tsp',
      nodes,
      edges: input.aristas.map((e) => ({ ...e, highlighted: true })),
    },
    interpretation: `Cartero Chino recorre todas las aristas con longitud mínima de ${fmtNum(totalCost)} (duplicando ${fmtNum(extraCost)}).`,
  };
}
