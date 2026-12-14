import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes, UnionFind } from '../../utils/graph';

export function solveKruskal(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const sorted = [...input.aristas].sort((a, b) => a.peso - b.peso);
  const uf = new UnionFind(nodes);
  const chosen = new Set<string>();
  const steps: IterationStep[] = [];
  let totalW = 0;
  let step = 1;

  for (const e of sorted) {
    if (uf.union(e.from, e.to)) {
      totalW += e.peso;
      chosen.add(`${e.from}->${e.to}`);
      steps.push({
        titulo: `Kruskal Paso ${step++}: Agregar ${e.from}–${e.to}`,
        descripcion: `Peso = ${fmtNum(e.peso)}. No forma ciclo. Peso acumulado = ${fmtNum(totalW)}.`,
        formula: `Aristas seleccionadas: ${Array.from(chosen).join(', ')}`,
      });
    }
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
    interpretation: `Algoritmo de Kruskal conectó los ${nodes.length} nodos con peso mínimo total ${fmtNum(totalW)}.`,
  };
}
