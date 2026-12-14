import type { IterationStep, NetworkEdgeVisual, SolverResult } from '../../types/method.types';
import type { NetworkInput } from '../../types/network.types';
import { fmtNum } from '../../utils/math';
import { extractNodes } from '../../utils/graph';

export function solveVrp(input: NetworkInput): SolverResult {
  const nodes = extractNodes(input.aristas);
  const depot = nodes.includes(input.origen) ? input.origen : (nodes[0] ?? 'A');
  const customers = nodes.filter((n) => n !== depot);
  if (customers.length === 0) {
    return { ok: false, error: 'Se requiere al menos un cliente distinto del depósito.' };
  }

  const dist: Record<string, Record<string, number>> = {};
  for (const u of nodes) {
    dist[u] = {};
    for (const v of nodes) dist[u]![v] = u === v ? 0 : 1e6;
  }
  for (const e of input.aristas) {
    dist[e.from]![e.to] = Math.min(dist[e.from]![e.to] ?? 1e6, e.peso);
    dist[e.to]![e.from] = Math.min(dist[e.to]![e.from] ?? 1e6, e.peso);
  }
  for (const k of nodes) {
    for (const i of nodes) {
      for (const j of nodes) {
        const alt = (dist[i]![k] ?? 1e6) + (dist[k]![j] ?? 1e6);
        if (alt < (dist[i]![j] ?? 1e6)) dist[i]![j] = alt;
      }
    }
  }

  // Clarke-Wright savings with max 3 customers per vehicle route
  const maxStops = Math.max(2, Math.ceil(customers.length / 2));
  const savings: Array<{ i: string; j: string; s: number }> = [];
  for (let a = 0; a < customers.length; a++) {
    for (let b = a + 1; b < customers.length; b++) {
      const ci = customers[a]!;
      const cj = customers[b]!;
      const s = (dist[depot]![ci] ?? 0) + (dist[depot]![cj] ?? 0) - (dist[ci]![cj] ?? 0);
      savings.push({ i: ci, j: cj, s });
    }
  }
  savings.sort((x, y) => y.s - x.s);

  const routes: string[][] = customers.map((c) => [c]);
  const findRoute = (c: string): number => routes.findIndex((r) => r.includes(c));

  for (const sav of savings) {
    const r1Idx = findRoute(sav.i);
    const r2Idx = findRoute(sav.j);
    if (r1Idx === -1 || r2Idx === -1 || r1Idx === r2Idx) continue;
    const r1 = routes[r1Idx]!;
    const r2 = routes[r2Idx]!;
    if (r1.length + r2.length > maxStops) continue;

    if (r1[r1.length - 1] === sav.i && r2[0] === sav.j) {
      routes[r1Idx] = [...r1, ...r2];
      routes.splice(r2Idx, 1);
    } else if (r2[r2.length - 1] === sav.j && r1[0] === sav.i) {
      routes[r2Idx] = [...r2, ...r1];
      routes.splice(r1Idx, 1);
    }
  }

  let totalCost = 0;
  const routeEdges = new Set<string>();
  const routeLabels = routes.map((r, idx) => {
    const full = [depot, ...r, depot];
    let cost = 0;
    for (let k = 0; k < full.length - 1; k++) {
      cost += dist[full[k]!]?.[full[k + 1]!] ?? 0;
      routeEdges.add(`${full[k]}->${full[k + 1]}`);
    }
    totalCost += cost;
    return `Vehículo ${idx + 1}: ${full.join(' → ')} (${fmtNum(cost)})`;
  });

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Matriz de Ahorros de Clarke-Wright S(i,j) = d(0,i) + d(0,j) - d(i,j)',
      descripcion: `Depósito en ${depot}, ${customers.length} clientes, máx ${maxStops} paradas por vehículo.`,
      tabla: {
        headers: ['Par (i, j)', 'Ahorro S(i,j)'],
        rows: savings.slice(0, 6).map((sv) => ({ cells: [`(${sv.i}, ${sv.j})`, fmtNum(sv.s)] })),
      },
    },
    {
      titulo: 'Paso 2: Rutas Consolidadas',
      descripcion: `Se generaron ${routes.length} rutas vehiculares.`,
      formula: routeLabels.join('\n'),
    },
  ];

  const visualEdges: NetworkEdgeVisual[] = input.aristas.map((e) => ({
    from: e.from,
    to: e.to,
    peso: e.peso,
    highlighted: routeEdges.has(`${e.from}->${e.to}`) || routeEdges.has(`${e.to}->${e.from}`),
  }));

  return {
    ok: true,
    optimal: totalCost,
    optimalFormatted: fmtNum(totalCost),
    variables: { Vehiculos: routes.length, 'Distancia Total': fmtNum(totalCost) },
    iterations: steps,
    diagramData: { kind: 'redes', mode: 'tsp', nodes, edges: visualEdges },
    interpretation: `Heurística Clarke-Wright VRP asignó ${routes.length} rutas desde ${depot} con costo total ${fmtNum(totalCost)}.`,
  };
}
