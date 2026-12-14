import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { EPS, fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

interface McfEdge {
  to: string;
  rev: number;
  cap: number;
  flow: number;
  cost: number;
  origIdx: number;
}

export function solveFlujoCostoMinimo(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const adj: Record<string, McfEdge[]> = {};
  for (const n of nodes) adj[n] = [];

  input.aristas.forEach((e, idx) => {
    const cap = e.cap > 0 ? e.cap : e.peso;
    const uList = (adj[e.from] ??= []);
    const vList = (adj[e.to] ??= []);
    const fwdIdx = uList.length;
    const revIdx = vList.length;
    uList.push({ to: e.to, rev: revIdx, cap, flow: 0, cost: e.peso, origIdx: idx });
    vList.push({ to: e.from, rev: fwdIdx, cap: 0, flow: 0, cost: -e.peso, origIdx: -1 });
  });

  let totalFlow = 0;
  let totalCost = 0;
  const steps: IterationStep[] = [];
  let iter = 1;

  while (iter <= 25) {
    const dist: Record<string, number> = {};
    const parent: Record<string, { u: string; idx: number } | null> = {};
    for (const n of nodes) {
      dist[n] = Infinity;
      parent[n] = null;
    }
    dist[input.origen] = 0;

    for (let pass = 0; pass < nodes.length - 1; pass++) {
      let changed = false;
      for (const u of nodes) {
        if ((dist[u] ?? Infinity) === Infinity) continue;
        const edges = adj[u] ?? [];
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i]!;
          if (e.cap - e.flow > EPS && (dist[u] ?? 0) + e.cost < (dist[e.to] ?? Infinity) - EPS) {
            dist[e.to] = (dist[u] ?? 0) + e.cost;
            parent[e.to] = { u, idx: i };
            changed = true;
          }
        }
      }
      if (!changed) break;
    }

    if ((dist[input.destino] ?? Infinity) === Infinity) break;

    let aug = Infinity;
    const pathNodes = [input.destino];
    let cur = input.destino;
    while (cur !== input.origen) {
      const p = parent[cur]!;
      const e = adj[p.u]![p.idx]!;
      aug = Math.min(aug, e.cap - e.flow);
      cur = p.u;
      pathNodes.unshift(cur);
    }

    cur = input.destino;
    while (cur !== input.origen) {
      const p = parent[cur]!;
      const e = adj[p.u]![p.idx]!;
      e.flow += aug;
      adj[e.to]![e.rev]!.flow -= aug;
      cur = p.u;
    }

    const pathCost = dist[input.destino] ?? 0;
    totalFlow += aug;
    totalCost += aug * pathCost;
    steps.push({
      titulo: `Ruta Aumentante de Costo Mínimo ${iter++}: ${pathNodes.join(' → ')}`,
      descripcion: `Flujo enviado = ${fmtNum(aug)}, costo unitario ruta = ${fmtNum(pathCost)}, costo acumulado = ${fmtNum(totalCost)}.`,
    });
  }

  const edgeFlows = Array.from({ length: input.aristas.length }, () => 0);
  for (const u of nodes) {
    for (const e of adj[u] ?? []) {
      if (e.origIdx >= 0) edgeFlows[e.origIdx] = Math.max(0, e.flow);
    }
  }

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e, idx) => ({
    from: e.from,
    to: e.to,
    peso: e.peso,
    cap: e.cap > 0 ? e.cap : e.peso,
    flow: edgeFlows[idx] ?? 0,
    highlighted: (edgeFlows[idx] ?? 0) > EPS,
  }));

  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: { 'Costo Total': fmtNum(totalCost), 'Flujo Enviado': fmtNum(totalFlow) },
    iterations: steps,
    diagramData: {
      kind: 'redes',
      mode: 'flujo',
      nodes,
      edges: visualEdges,
      origen: input.origen,
      destino: input.destino,
    },
    interpretation: `Flujo de costo mínimo envió ${fmtNum(totalFlow)} unidades con costo total Z* = ${fmtNum(totalCost)}.`,
  };
}
