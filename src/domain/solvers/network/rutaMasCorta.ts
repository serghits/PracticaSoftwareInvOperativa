import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function runDijkstraCore(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const n of nodes) {
    dist[n] = Infinity;
    prev[n] = null;
  }
  dist[input.origen] = 0;

  const steps: IterationStep[] = [];
  let step = 1;

  while (visited.size < nodes.length) {
    let u: string | null = null;
    for (const n of nodes) {
      if (!visited.has(n) && (u === null || (dist[n] ?? Infinity) < (dist[u] ?? Infinity))) {
        u = n;
      }
    }
    if (u === null || (dist[u] ?? Infinity) === Infinity) break;
    visited.add(u);

    for (const a of input.aristas) {
      if (a.from === u || (!input.dirigido && a.to === u)) {
        const v = a.from === u ? a.to : a.from;
        const alt = (dist[u] ?? Infinity) + a.peso;
        if (alt < (dist[v] ?? Infinity)) {
          dist[v] = alt;
          prev[v] = u;
        }
      }
    }

    steps.push({
      titulo: `Iteración ${step++}: Visita nodo ${u}`,
      descripcion: `Distancia permanente d(${u}) = ${fmtNum(dist[u])}. Se relajan aristas salientes.`,
      tabla: {
        headers: ['Nodo', ...nodes],
        rows: [
          {
            cells: [
              'Distancia',
              ...nodes.map((n) => (dist[n] === Infinity ? '∞' : fmtNum(dist[n]))),
            ],
            highlight: 'normal',
          },
        ],
      },
    });
  }

  const destDist = dist[input.destino] ?? Infinity;
  if (destDist === Infinity) {
    return {
      ok: false,
      error: `No existe camino desde ${input.origen} hasta ${input.destino}.`,
      iterations: steps,
    };
  }

  const path: string[] = [];
  const hiEdges = new Set<string>();
  let cur: string | null = input.destino;
  while (cur) {
    path.unshift(cur);
    const p: string | null | undefined = prev[cur];
    if (p) hiEdges.add(`${p}->${cur}`);
    cur = p ?? null;
  }

  return {
    ok: true,
    optimal: destDist,
    optimalFormatted: fmtNum(destDist),
    variables: { Ruta: path.join(' → '), Distancia: fmtNum(destDist) },
    iterations: steps,
    diagramData: {
      kind: 'redes',
      mode: 'ruta',
      nodes,
      edges: input.aristas.map((e) => ({
        from: e.from,
        to: e.to,
        peso: e.peso,
        highlighted: hiEdges.has(`${e.from}->${e.to}`) || (!input.dirigido && hiEdges.has(`${e.to}->${e.from}`)),
      })),
      origen: input.origen,
      destino: input.destino,
      distances: dist,
    },
    interpretation: `La ruta más corta de ${input.origen} a ${input.destino} es ${path.join(' → ')} con costo total ${fmtNum(destDist)}.`,
  };
}

export function solveRutaMasCorta(input: NetworkInput): SolverResult {
  return runDijkstraCore(input);
}
