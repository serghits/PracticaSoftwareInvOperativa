import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';
import { runMaxFlowCore } from './fordFulkerson';

export function solveCirculacion(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const mf = runMaxFlowCore(input, 'bfs');
  if (!mf.ok || mf.diagramData?.kind !== 'redes') return mf;

  const balance: Record<string, number> = {};
  for (const n of nodes) balance[n] = 0;
  for (const e of mf.diagramData.edges) {
    const fl = e.flow ?? 0;
    balance[e.from] = (balance[e.from] ?? 0) - fl;
    balance[e.to] = (balance[e.to] ?? 0) + fl;
  }

  const circStep: IterationStep = {
    titulo: 'Conservación de Flujo en Circulación Cerrada (Σ entrada = Σ salida)',
    descripcion: `Se cierra la red con arco de retorno ${input.destino} → ${input.origen} de flujo ${fmtNum(mf.optimal)}.`,
    tabla: {
      headers: ['Nodo', 'Flujo Neto en Red Abierta', 'Flujo Neto con Retorno (t→s)'],
      rows: nodes.map((n) => {
        const net = balance[n] ?? 0;
        const closed =
          n === input.origen
            ? net + (mf.optimal ?? 0)
            : n === input.destino
              ? net - (mf.optimal ?? 0)
              : net;
        return {
          cells: [n, fmtNum(net), fmtNum(closed)],
          highlight: Math.abs(closed) < 1e-6 ? 'optimal' : 'normal',
        };
      }),
    },
  };

  return {
    ...mf,
    iterations: [...(mf.iterations ?? []), circStep],
    interpretation: `Circulación factible verificada con flujo circulante ${fmtNum(mf.optimal)} y conservación neta nula en todos los nodos.`,
  };
}
