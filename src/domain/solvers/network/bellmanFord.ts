import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solveBellmanFord(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  for (const n of nodes) {
    dist[n] = Infinity;
    prev[n] = null;
  }
  dist[input.origen] = 0;

  const directedEdges = input.dirigido
    ? input.aristas
    : input.aristas.flatMap((e) => [
        e,
        { from: e.to, to: e.from, peso: e.peso, cap: e.cap },
      ]);

  const steps: IterationStep[] = [];

  for (let pass = 1; pass <= nodes.length - 1; pass++) {
    let updated = false;
    for (const e of directedEdges) {
      const du = dist[e.from] ?? Infinity;
      const dv = dist[e.to] ?? Infinity;
      if (du !== Infinity && du + e.peso < dv - 1e-9) {
        dist[e.to] = du + e.peso;
        prev[e.to] = e.from;
        updated = true;
      }
    }
    steps.push({
      titulo: `Pasada de relajación ${pass} de ${nodes.length - 1}`,
      descripcion: updated ? 'Se actualizaron distancias mínimas.' : 'Sin cambios (convergencia temprana).',
      tabla: {
        headers: ['Nodo', ...nodes],
        rows: [
          {
            cells: ['Dist', ...nodes.map((n) => (dist[n] === Infinity ? '∞' : fmtNum(dist[n])))],
          },
        ],
      },
    });
    if (!updated) break;
  }

  for (const e of directedEdges) {
    const du = dist[e.from] ?? Infinity;
    const dv = dist[e.to] ?? Infinity;
    if (du !== Infinity && du + e.peso < dv - 1e-9) {
      return {
        ok: false,
        error: `Se detectó un ciclo negativo accesible que incluye la arista ${e.from} → ${e.to}.`,
        iterations: steps,
      };
    }
  }

  const destDist = dist[input.destino] ?? Infinity;
  if (destDist === Infinity) {
    return { ok: false, error: `No existe ruta de ${input.origen} a ${input.destino}.`, iterations: steps };
  }

  const path: string[] = [];
  const hiEdges = new Set<string>();
  let cur: string | null = input.destino;
  let guard = 0;
  while (cur && guard++ <= nodes.length) {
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
    interpretation: `Bellman-Ford halló la ruta ${path.join(' → ')} con distancia ${fmtNum(destDist)} sin ciclos negativos.`,
  };
}
