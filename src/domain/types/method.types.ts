import type { PLInput } from './pl.types';
import type { TransportInput } from './transport.types';
import type { NetworkInput } from './network.types';
import type { ProjectInput } from './project.types';
import type { NumericInput } from './numeric.types';

export type MethodType = 'pl' | 'transporte' | 'redes' | 'proyectos' | 'numericos';

export type MethodSubType = 'ple' | 'binaria' | 'pert' | 'cpm' | 'recursos' | 'crashing' | null;

export type DiagramType =
  | 'grafico'
  | 'bnb'
  | 'transporte'
  | 'transbordo'
  | 'ruta'
  | 'mst'
  | 'flujo'
  | 'tsp'
  | 'aon'
  | 'gantt'
  | 'histograma'
  | 'crashing'
  | 'none';

export interface MethodMeta {
  /** Identificador único del método (1–59). */
  id: number;
  /** Identificador de categoría (1–5). */
  catId: 1 | 2 | 3 | 4 | 5;
  /** Clave del solver en el registro. */
  fn: string;
  /** Nombre completo del método. */
  name: string;
  /** Nombre compacto para el menú lateral. */
  short: string;
  /** Tipo de formulario asociado. */
  type: MethodType;
  /** Subtipo opcional para variantes de formulario/algoritmo. */
  subType?: MethodSubType;
  /** Tipo de diagrama SVG a renderizar. */
  diagram: DiagramType;
  /** Descripción breve del método en español. */
  desc: string;
}

export interface CategoryMeta {
  id: 1 | 2 | 3 | 4 | 5;
  name: string;
}

export interface IterationTableRow {
  cells: (string | number)[];
  highlight?: 'optimal' | 'updated' | 'normal';
  pivRow?: boolean;
  pivColIdx?: number;
  isOptCell?: number;
  optColIdx?: number;
}

export interface IterationTable {
  headers: string[];
  rows: IterationTableRow[];
  isSimplex?: boolean;
}

export interface IterationStep {
  titulo: string;
  descripcion: string;
  formula?: string;
  tabla?: IterationTable;
}

export interface GraphicalPoint {
  x: number;
  y: number;
  z: number;
}

export interface GraphicalConstraintLine {
  a: number;
  b: number;
  rhs: number;
  nombre: string;
}

export interface BnBNodeVisual {
  id: string;
  parentId: string | null;
  branchLabel: string;
  depth: number;
  status: 'integer' | 'infeasible' | 'pruned' | 'branched';
  x: number | null;
  y: number | null;
  z: number | null;
  isIncumbent?: boolean;
}

export interface NetworkEdgeVisual {
  from: string;
  to: string;
  peso: number;
  cap?: number;
  flow?: number;
  highlighted?: boolean;
}

export interface ProjectNodeVisual {
  nombre: string;
  preds: string[];
  te: number;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  holgura: number;
  critica: boolean;
  rec: number;
}

export type DiagramData =
  | {
      kind: 'grafico';
      z: [number, number];
      constraints: GraphicalConstraintLine[];
      vertices: GraphicalPoint[];
      optimal: GraphicalPoint;
    }
  | {
      kind: 'bnb';
      nodes: BnBNodeVisual[];
    }
  | {
      kind: 'transporte';
      costos: number[][];
      alloc: number[][];
    }
  | {
      kind: 'redes';
      mode: 'ruta' | 'mst' | 'flujo' | 'tsp';
      nodes: string[];
      edges: NetworkEdgeVisual[];
      origen?: string;
      destino?: string;
      distances?: Record<string, number>;
    }
  | {
      kind: 'aon' | 'gantt' | 'histograma';
      activities: ProjectNodeVisual[];
      durTotal: number;
    }
  | {
      kind: 'crashing';
      points: Array<{ duration: number; cost: number; label: string }>;
    };

export interface SolverResult<T = unknown> {
  ok: boolean;
  error?: string;
  optimal?: number;
  optimalFormatted?: string;
  variables?: Record<string, number | string>;
  iterations?: IterationStep[];
  interpretation?: string;
  diagramData?: DiagramData;
  warnings?: string[];
  data?: T;
}

export type AnyMethodInput = PLInput | TransportInput | NetworkInput | ProjectInput | NumericInput;

export type SolverFn<TInput extends AnyMethodInput = AnyMethodInput> = (
  input: TInput,
  meta: MethodMeta
) => SolverResult;
