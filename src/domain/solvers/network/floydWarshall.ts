import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';
import { createMatrix, matGet, matSet } from '../../utils/matrix';

export function solveFloydWarshall(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const n = nodes.length;
  const idxMap: Record<string, number> = {};
  nodes.forEach((nd, i) => (idxMap[nd] = i));

  const dist = createMatrix(n, n, Infinity);
  const next = createMatrix(n, n, -1);

  for (let i = 0; i < n; i++) matSet(dist, i, i, 0);
  for (const e of input.aristas) {
    const u = idxMap[e.from];
    const v = idxMap[e.to];
    if (u === undefined || v === undefined) continue;
    if (e.peso < matGet(dist, u, v)) {
      matSet(dist, u, v, e.peso);
      matSet(next, u, v, v);
    }
    if (!input.dirigido && e.peso < matGet(dist, v, u)) {
      matSet(dist, v, u, e.peso);
      matSet(next, v, u, u);
    }
  }

  const steps: IterationStep[] = [];
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const throughK = matGet(dist, i, k) + matGet(dist, k, j);
        if (throughK < matGet(dist, i, j)) {
          matSet(dist, i, j, throughK);
          matSet(next, i, j, matGet(next, i, k));
        }
      }
    }
    if (k === 0 || k === n - 1) {
      steps.push({
        titulo: `Matriz D^(${k + 1}) usando pivote ${nodes[k]}`,
        descripcion: `Distancias mínimas entre todos los pares considerando nodos intermedios {${nodes.slice(0, k + 1).join(', ')}}.`,
        tabla: {
          headers: ['D', ...nodes],
          rows: nodes.map((rowNode, i) => ({
            cells: [
              rowNode,
              ...nodes.map((_, j) => {
                const dVal = matGet(dist, i, j);
                return dVal === Infinity ? '∞' : fmtNum(dVal);
              }),
            ],
          })),
        },
      });
    }
  }

  const sIdx = idxMap[input.origen] ?? 0;
  const tIdx = idxMap[input.destino] ?? 0;
  const optDist = matGet(dist, sIdx, tIdx);
  if (optDist === Infinity) {
    return { ok: false, error: `No hay camino entre ${input.origen} y ${input.destino}.`, iterations: steps };
  }

  const path: string[] = [input.origen];
  const hiEdges = new Set<string>();
  let cur = sIdx;
  let guard = 0;
  while (cur !== tIdx && guard++ <= n) {
    const nxt = matGet(next, cur, tIdx);
    if (nxt < 0) break;
    hiEdges.add(`${nodes[cur]}->${nodes[nxt]}`);
    path.push(nodes[nxt] ?? '');
    cur = nxt;
  }

  const distObj: Record<string, number> = {};
  nodes.forEach((nd, j) => (distObj[nd] = matGet(dist, sIdx, j)));

  return {
    ok: true,
    optimal: optDist,
    optimalFormatted: fmtNum(optDist),
    variables: { Ruta: path.join(' → '), Distancia: fmtNum(optDist) },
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
      distances: distObj,
    },
    interpretation: `Floyd-Warshall calculó todas las rutas mínimas; de ${input.origen} a ${input.destino}: ${path.join(' → ')} (${fmtNum(optDist)}).`,
  };
}
