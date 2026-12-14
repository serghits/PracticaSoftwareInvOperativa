import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solveAsignacionRutas(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const paths: Array<{ path: string[]; cost: number }> = [];

  function dfs(u: string, cost: number, path: string[]): void {
    if (paths.length >= 20) return;
    if (u === input.destino) {
      paths.push({ path: [...path], cost });
      return;
    }
    for (const e of input.aristas) {
      if ((e.from === u || (!input.dirigido && e.to === u)) && !path.includes(e.from === u ? e.to : e.from)) {
        const nxt = e.from === u ? e.to : e.from;
        path.push(nxt);
        dfs(nxt, cost + e.peso, path);
        path.pop();
      }
    }
  }

  dfs(input.origen, 0, [input.origen]);
  paths.sort((a, b) => a.cost - b.cost);

  if (paths.length === 0) {
    return { ok: false, error: `No hay rutas disponibles entre ${input.origen} y ${input.destino}.` };
  }

  const topPaths = paths.slice(0, 3);
  const invWeights = topPaths.map((p) => 1 / Math.max(0.1, p.cost));
  const sumW = invWeights.reduce((a, b) => a + b, 0);
  const shares = invWeights.map((w) => (w / sumW) * 100);
  const avgCost = topPaths.reduce((s, p, i) => s + p.cost * ((shares[i] ?? 0) / 100), 0);

  const bestPath = topPaths[0]!;
  const hiEdges = new Set<string>();
  for (let i = 0; i < bestPath.path.length - 1; i++) {
    hiEdges.add(`${bestPath.path[i]}->${bestPath.path[i + 1]}`);
  }

  const steps: IterationStep[] = [
    {
      titulo: 'Asignación de Flujo entre k-Rutas Alternativas (Equilibrio Wardrop)',
      descripcion: `Se identificaron ${topPaths.length} rutas principales entre ${input.origen} y ${input.destino}.`,
      tabla: {
        headers: ['Ruta', 'Secuencia', 'Costo', '% Asignado'],
        rows: topPaths.map((p, idx) => ({
          cells: [`R${idx + 1}`, p.path.join(' → '), fmtNum(p.cost), `${fmtNum(shares[idx] ?? 0)}%`],
          highlight: idx === 0 ? 'optimal' : 'normal',
        })),
      },
    },
  ];

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e) => ({
    from: e.from,
    to: e.to,
    peso: e.peso,
    highlighted: hiEdges.has(`${e.from}->${e.to}`) || hiEdges.has(`${e.to}->${e.from}`),
  }));

  return {
    ok: true,
    optimal: bestPath.cost,
    optimalFormatted: fmtNum(bestPath.cost),
    variables: {
      'Mejor Ruta': bestPath.path.join(' → '),
      'Costo Esperado': fmtNum(avgCost),
    },
    iterations: steps,
    diagramData: {
      kind: 'redes',
      mode: 'ruta',
      nodes,
      edges: visualEdges,
      origen: input.origen,
      destino: input.destino,
    },
    interpretation: `Asignación de rutas: ruta primaria ${bestPath.path.join(' → ')} (${fmtNum(bestPath.cost)}), costo ponderado ${fmtNum(avgCost)}.`,
  };
}
