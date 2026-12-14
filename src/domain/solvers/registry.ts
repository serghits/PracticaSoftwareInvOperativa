import type { AnyMethodInput, MethodMeta, SolverFn, SolverResult } from '../types/method.types';
import type { NetworkInput } from '../types/network.types';
import type { NumericInput } from '../types/numeric.types';
import type { PLInput } from '../types/pl.types';
import type { ProjectInput } from '../types/project.types';
import type { TransportInput } from '../types/transport.types';

import { solveAnalisisParametrico } from './linear/analisisParametrico';
import { solveAnalisisSensibilidad } from './linear/analisisSensibilidad';
import { solveBenders } from './linear/benders';
import { solveDantzigWolfe } from './linear/dantzigWolfe';
import { solveDosFases } from './linear/dosFases';
import { solveDual } from './linear/dual';
import { solveDualSimplex } from './linear/dualSimplex';
import { solveMetodoGrafico } from './linear/metodoGrafico';
import { solveMGrande } from './linear/mGrande';
import { solvePrimal } from './linear/primal';
import { solveSimplex } from './linear/simplex';
import { solveSimplexRevisado } from './linear/simplexRevisado';
import { solveTeoriaDualidad } from './linear/teoriaDualidad';

import { solveBinaria01 } from './integer/binaria01';
import { solveBranchAndBound } from './integer/branchAndBound';
import { solveBranchAndCut } from './integer/branchAndCut';
import { solveCuadratica } from './integer/cuadratica';
import { solveGeometrica } from './integer/geometrica';
import { solveGradiente } from './integer/gradiente';
import { solveKkt } from './integer/kkt';
import { solveLagrange } from './integer/lagrange';
import { solveNewton } from './integer/newton';
import { solveNoLineal } from './integer/noLineal';
import { solvePlanosCorte } from './integer/planosCorte';
import { solvePle } from './integer/ple';
import { solvePleMixta } from './integer/pleMixta';

import { solveAsignacion } from './transport/asignacion';
import { solveCostoMinimo } from './transport/costoMinimo';
import { solveEsquinaNoroeste } from './transport/esquinaNoroeste';
import { solveHungaro } from './transport/hungaro';
import { solveModi } from './transport/modi';
import { solveSteppingStone } from './transport/steppingStone';
import { solveTransbordo } from './transport/transbordo';
import { solveTransporteCapacidad } from './transport/transporteCapacidad';
import { solveTransporteDesequilibrado } from './transport/transporteDesequilibrado';
import { solveVogel } from './transport/vogel';

import { solveAsignacionRutas } from './network/asignacionRutas';
import { solveBellmanFord } from './network/bellmanFord';
import { solveCarteroChino } from './network/carteroChino';
import { solveCirculacion } from './network/circulacion';
import { solveDijkstra } from './network/dijkstra';
import { solveEdmondsKarp } from './network/edmondsKarp';
import { solveFloydWarshall } from './network/floydWarshall';
import { solveFlujoCostoMinimo } from './network/flujoCostoMinimo';
import { solveFlujoMaximo } from './network/flujoMaximo';
import { solveFordFulkerson } from './network/fordFulkerson';
import { solveKruskal } from './network/kruskal';
import { solveMst } from './network/mst';
import { solvePrim } from './network/prim';
import { solveRutaMasCorta } from './network/rutaMasCorta';
import { solveTsp } from './network/tsp';
import { solveVrp } from './network/vrp';

import { solveCpm } from './project/cpm';
import { solveCrashing } from './project/crashing';
import { solveGantt } from './project/gantt';
import { solveNivelacionRecursos } from './project/nivelacionRecursos';
import { solvePdm } from './project/pdm';
import { solvePert } from './project/pert';
import { solveRevisionPert } from './project/revisionPert';

function wrapPL(fn: (input: PLInput, meta: MethodMeta) => SolverResult): SolverFn<PLInput> {
  return (input, meta) => fn(input, meta);
}
function wrapNum(fn: (input: NumericInput, meta: MethodMeta) => SolverResult): SolverFn<NumericInput> {
  return (input, meta) => fn(input, meta);
}
function wrapTrans(
  fn: (input: TransportInput, meta: MethodMeta) => SolverResult
): SolverFn<TransportInput> {
  return (input, meta) => fn(input, meta);
}
function wrapNet(fn: (input: NetworkInput, meta: MethodMeta) => SolverResult): SolverFn<NetworkInput> {
  return (input, meta) => fn(input, meta);
}
function wrapProj(fn: (input: ProjectInput, meta: MethodMeta) => SolverResult): SolverFn<ProjectInput> {
  return (input, meta) => fn(input, meta);
}

export const SOLVER_REGISTRY: Record<string, SolverFn<AnyMethodInput>> = {
  metodoGrafico: wrapPL((i) => solveMetodoGrafico(i)) as SolverFn<AnyMethodInput>,
  simplex: wrapPL((i, m) => solveSimplex(i, m)) as SolverFn<AnyMethodInput>,
  simplexRevisado: wrapPL((i) => solveSimplexRevisado(i)) as SolverFn<AnyMethodInput>,
  dosFases: wrapPL((i) => solveDosFases(i)) as SolverFn<AnyMethodInput>,
  mGrande: wrapPL((i) => solveMGrande(i)) as SolverFn<AnyMethodInput>,
  primal: wrapPL((i) => solvePrimal(i)) as SolverFn<AnyMethodInput>,
  dual: wrapPL((i) => solveDual(i)) as SolverFn<AnyMethodInput>,
  dualSimplex: wrapPL((i) => solveDualSimplex(i)) as SolverFn<AnyMethodInput>,
  analisisSensibilidad: wrapPL((i) => solveAnalisisSensibilidad(i)) as SolverFn<AnyMethodInput>,
  analisisParametrico: wrapPL((i) => solveAnalisisParametrico(i)) as SolverFn<AnyMethodInput>,
  teoriaDualidad: wrapPL((i) => solveTeoriaDualidad(i)) as SolverFn<AnyMethodInput>,
  dantzigWolfe: wrapPL((i) => solveDantzigWolfe(i)) as SolverFn<AnyMethodInput>,
  benders: wrapPL((i) => solveBenders(i)) as SolverFn<AnyMethodInput>,

  ple: wrapPL((i) => solvePle(i)) as SolverFn<AnyMethodInput>,
  pleMixta: wrapPL((i) => solvePleMixta(i)) as SolverFn<AnyMethodInput>,
  binaria01: wrapPL((i) => solveBinaria01(i)) as SolverFn<AnyMethodInput>,
  branchAndBound: wrapPL((i) => solveBranchAndBound(i)) as SolverFn<AnyMethodInput>,
  planosCorte: wrapPL((i) => solvePlanosCorte(i)) as SolverFn<AnyMethodInput>,
  branchAndCut: wrapPL((i) => solveBranchAndCut(i)) as SolverFn<AnyMethodInput>,

  cuadratica: wrapNum((i) => solveCuadratica(i)) as SolverFn<AnyMethodInput>,
  noLineal: wrapNum((i) => solveNoLineal(i)) as SolverFn<AnyMethodInput>,
  lagrange: wrapNum((i) => solveLagrange(i)) as SolverFn<AnyMethodInput>,
  kkt: wrapNum((i) => solveKkt(i)) as SolverFn<AnyMethodInput>,
  gradiente: wrapNum((i) => solveGradiente(i)) as SolverFn<AnyMethodInput>,
  newton: wrapNum((i) => solveNewton(i)) as SolverFn<AnyMethodInput>,
  geometrica: wrapNum((i) => solveGeometrica(i)) as SolverFn<AnyMethodInput>,

  esquinaNoroeste: wrapTrans((i) => solveEsquinaNoroeste(i)) as SolverFn<AnyMethodInput>,
  costoMinimo: wrapTrans((i) => solveCostoMinimo(i)) as SolverFn<AnyMethodInput>,
  vogel: wrapTrans((i) => solveVogel(i)) as SolverFn<AnyMethodInput>,
  modi: wrapTrans((i) => solveModi(i)) as SolverFn<AnyMethodInput>,
  steppingStone: wrapTrans((i) => solveSteppingStone(i)) as SolverFn<AnyMethodInput>,
  asignacion: wrapTrans((i) => solveAsignacion(i)) as SolverFn<AnyMethodInput>,
  hungaro: wrapTrans((i) => solveHungaro(i)) as SolverFn<AnyMethodInput>,
  transbordo: wrapTrans((i) => solveTransbordo(i)) as SolverFn<AnyMethodInput>,
  transporteCapacidad: wrapTrans((i) => solveTransporteCapacidad(i)) as SolverFn<AnyMethodInput>,
  transporteDesequilibrado: wrapTrans((i) =>
    solveTransporteDesequilibrado(i)
  ) as SolverFn<AnyMethodInput>,

  rutaMasCorta: wrapNet((i) => solveRutaMasCorta(i)) as SolverFn<AnyMethodInput>,
  dijkstra: wrapNet((i) => solveDijkstra(i)) as SolverFn<AnyMethodInput>,
  bellmanFord: wrapNet((i) => solveBellmanFord(i)) as SolverFn<AnyMethodInput>,
  floydWarshall: wrapNet((i) => solveFloydWarshall(i)) as SolverFn<AnyMethodInput>,
  mst: wrapNet((i) => solveMst(i)) as SolverFn<AnyMethodInput>,
  prim: wrapNet((i) => solvePrim(i)) as SolverFn<AnyMethodInput>,
  kruskal: wrapNet((i) => solveKruskal(i)) as SolverFn<AnyMethodInput>,
  flujoMaximo: wrapNet((i) => solveFlujoMaximo(i)) as SolverFn<AnyMethodInput>,
  fordFulkerson: wrapNet((i) => solveFordFulkerson(i)) as SolverFn<AnyMethodInput>,
  edmondsKarp: wrapNet((i) => solveEdmondsKarp(i)) as SolverFn<AnyMethodInput>,
  flujoCostoMinimo: wrapNet((i) => solveFlujoCostoMinimo(i)) as SolverFn<AnyMethodInput>,
  circulacion: wrapNet((i) => solveCirculacion(i)) as SolverFn<AnyMethodInput>,
  tsp: wrapNet((i) => solveTsp(i)) as SolverFn<AnyMethodInput>,
  carteroChino: wrapNet((i) => solveCarteroChino(i)) as SolverFn<AnyMethodInput>,
  vrp: wrapNet((i) => solveVrp(i)) as SolverFn<AnyMethodInput>,
  asignacionRutas: wrapNet((i) => solveAsignacionRutas(i)) as SolverFn<AnyMethodInput>,

  pert: wrapProj((i) => solvePert(i)) as SolverFn<AnyMethodInput>,
  cpm: wrapProj((i) => solveCpm(i)) as SolverFn<AnyMethodInput>,
  gantt: wrapProj((i) => solveGantt(i)) as SolverFn<AnyMethodInput>,
  pdm: wrapProj((i) => solvePdm(i)) as SolverFn<AnyMethodInput>,
  nivelacionRecursos: wrapProj((i) => solveNivelacionRecursos(i)) as SolverFn<AnyMethodInput>,
  crashing: wrapProj((i) => solveCrashing(i)) as SolverFn<AnyMethodInput>,
  revisionPert: wrapProj((i) => solveRevisionPert(i)) as SolverFn<AnyMethodInput>,
};

export function runSolver(meta: MethodMeta, input: AnyMethodInput): SolverResult {
  const solver = SOLVER_REGISTRY[meta.fn];
  if (!solver) {
    return { ok: false, error: `No se encontró el solver "${meta.fn}".` };
  }
  return solver(input, meta);
}
