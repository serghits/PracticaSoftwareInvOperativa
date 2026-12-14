import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { EPS, fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

interface ResidualEdge {
  to: string;
  rev: number;
  cap: number;
  flow: number;
  origIdx: number;
}

export function runMaxFlowCore(input: NetworkInput, strategy: 'bfs' | 'dfs'): SolverResult {
  const nodes = extractNodes(input.aristas);
  const adj: Record<string, ResidualEdge[]> = {};
  for (const n of nodes) adj[n] = [];

  input.aristas.forEach((e, idx) => {
    const capacity = e.cap > 0 ? e.cap : e.peso;
    const fwdList = (adj[e.from] ??= []);
    const revList = (adj[e.to] ??= []);
    const fwdIdx = fwdList.length;
    const revIdx = revList.length;
    fwdList.push({ to: e.to, rev: revIdx, cap: capacity, flow: 0, origIdx: idx });
    revList.push({ to: e.from, rev: fwdIdx, cap: input.dirigido ? 0 : capacity, flow: 0, origIdx: -1 });
  });

  let maxFlow = 0;
  const steps: IterationStep[] = [];
  let iter = 1;

  while (iter <= 30) {
    const parent: Record<string, { node: string; edgeIdx: number } | null> = {};
    const visited = new Set<string>([input.origen]);

    if (strategy === 'bfs') {
      const queue = [input.origen];
      while (queue.length > 0 && !visited.has(input.destino)) {
        const u = queue.shift()!;
        const list = adj[u] ?? [];
        for (let i = 0; i < list.length; i++) {
          const edge = list[i]!;
          if (!visited.has(edge.to) && edge.cap - edge.flow > EPS) {
            visited.add(edge.to);
            parent[edge.to] = { node: u, edgeIdx: i };
            queue.push(edge.to);
          }
        }
      }
    } else {
      const stack = [input.origen];
      while (stack.length > 0 && !visited.has(input.destino)) {
        const u = stack.pop()!;
        const list = adj[u] ?? [];
        for (let i = 0; i < list.length; i++) {
          const edge = list[i]!;
          if (!visited.has(edge.to) && edge.cap - edge.flow > EPS) {
            visited.add(edge.to);
            parent[edge.to] = { node: u, edgeIdx: i };
            stack.push(edge.to);
          }
        }
      }
    }

    if (!visited.has(input.destino)) break;

    let pathFlow = Infinity;
    const pathNodes = [input.destino];
    let cur = input.destino;
    while (cur !== input.origen) {
      const p = parent[cur]!;
      const e = adj[p.node]![p.edgeIdx]!;
      pathFlow = Math.min(pathFlow, e.cap - e.flow);
      cur = p.node;
      pathNodes.unshift(cur);
    }

    cur = input.destino;
    while (cur !== input.origen) {
      const p = parent[cur]!;
      const e = adj[p.node]![p.edgeIdx]!;
      e.flow += pathFlow;
      adj[e.to]![e.rev]!.flow -= pathFlow;
      cur = p.node;
    }

    maxFlow += pathFlow;
    steps.push({
      titulo: `Ruta aumentante ${iter++}: ${pathNodes.join(' → ')}`,
      descripcion: `Flujo aumentado = ${fmtNum(pathFlow)}. Flujo acumulado = ${fmtNum(maxFlow)}.`,
      formula: `Cuello de botella = ${fmtNum(pathFlow)}`,
    });
  }

  // Min-cut reachable set in residual graph
  const cutSet = new Set<string>([input.origen]);
  const q = [input.origen];
  while (q.length > 0) {
    const u = q.shift()!;
    for (const e of adj[u] ?? []) {
      if (!cutSet.has(e.to) && e.cap - e.flow > EPS) {
        cutSet.add(e.to);
        q.push(e.to);
      }
    }
  }
  const minCutEdges: string[] = [];
  const edgeFlows: number[] = Array.from({ length: input.aristas.length }, () => 0);

  for (const u of nodes) {
    for (const e of adj[u] ?? []) {
      if (e.origIdx >= 0) {
        edgeFlows[e.origIdx] = Math.max(0, e.flow);
      }
      if (e.origIdx >= 0 && cutSet.has(u) && !cutSet.has(e.to)) {
        minCutEdges.push(`${u}→${e.to}`);
      }
    }
  }

  steps.push({
    titulo: 'Corte Mínimo Saturado (Teorema Max-Flow Min-Cut)',
    descripcion: `Partición S = {${Array.from(cutSet).join(', ')}}. Capacidad del corte = ${fmtNum(maxFlow)}.`,
    formula: `Aristas del corte mínimo: ${minCutEdges.join(', ') || 'N/A'}`,
  });

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e, idx) => {
    const cap = e.cap > 0 ? e.cap : e.peso;
    const fl = edgeFlows[idx] ?? 0;
    return {
      from: e.from,
      to: e.to,
      peso: e.peso,
      cap,
      flow: fl,
      highlighted: fl >= cap - EPS && fl > EPS,
    };
  });

  return {
    ok: true,
    optimal: maxFlow,
    optimalFormatted: fmtNum(maxFlow),
    variables: {
      'Flujo Máximo': fmtNum(maxFlow),
      'Corte Mínimo': minCutEdges.join(', ') || '—',
    },
    iterations: steps,
    diagramData: {
      kind: 'redes',
      mode: 'flujo',
      nodes,
      edges: visualEdges,
      origen: input.origen,
      destino: input.destino,
    },
    interpretation: `Flujo máximo de ${input.origen} a ${input.destino} igual a ${fmtNum(maxFlow)} unidades (corte mínimo: ${minCutEdges.join(', ') || '—'}).`,
  };
}

export function solveFordFulkerson(input: NetworkInput): SolverResult {
  return runMaxFlowCore(input, 'dfs');
}
