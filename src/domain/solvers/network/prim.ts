import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solvePrim(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const start = nodes.includes(input.origen) ? input.origen : (nodes[0] ?? 'A');
  const inTree = new Set<string>([start]);
  const chosen = new Set<string>();
  const steps: IterationStep[] = [];
  let totalW = 0;
  let step = 1;

  while (inTree.size < nodes.length) {
    let bestEdge = null;
    for (const e of input.aristas) {
      const aIn = inTree.has(e.from);
      const bIn = inTree.has(e.to);
      if (aIn !== bIn) {
        if (!bestEdge || e.peso < bestEdge.peso) {
          bestEdge = e;
        }
      }
    }
    if (!bestEdge) break;
    inTree.add(bestEdge.from);
    inTree.add(bestEdge.to);
    totalW += bestEdge.peso;
    chosen.add(`${bestEdge.from}->${bestEdge.to}`);

    steps.push({
      titulo: `Prim Paso ${step++}: Conectar ${bestEdge.from}–${bestEdge.to}`,
      descripcion: `Arista frontera de menor peso (${fmtNum(bestEdge.peso)}). Peso acumulado = ${fmtNum(totalW)}.`,
      formula: `Nodos en árbol: {${Array.from(inTree).join(', ')}}`,
    });
  }

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e) => ({
    from: e.from,
    to: e.to,
    peso: e.peso,
    highlighted: chosen.has(`${e.from}->${e.to}`) || chosen.has(`${e.to}->${e.from}`),
  }));

  return {
    ok: true,
    optimal: totalW,
    optimalFormatted: fmtNum(totalW),
    variables: { 'Peso MST': fmtNum(totalW), Aristas: chosen.size },
    iterations: steps,
    diagramData: { kind: 'redes', mode: 'mst', nodes, edges: visualEdges },
    interpretation: `Algoritmo de Prim desde ${start} construyó el MST con ${chosen.size} aristas y peso total ${fmtNum(totalW)}.`,
  };
}
