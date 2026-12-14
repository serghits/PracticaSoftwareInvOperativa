/**
 * Actividad individual dentro de un cronograma de proyecto PERT/CPM.
 */
export interface ProjectActivity {
  /** Código o nombre identificador de la actividad (p. ej. "A"). */
  nombre: string;
  /** Predecesoras separadas por coma o "-" si no tiene predecesoras. */
  pred: string;
  /** Duración determinista normal (CPM/Gantt/PDM). */
  dur: number;
  /** Tiempo optimista (PERT). */
  a: number;
  /** Tiempo más probable (PERT). */
  m: number;
  /** Tiempo pesimista (PERT). */
  b: number;
  /** Requerimiento diario de recurso para nivelación (método 57). */
  rec: number;
  /** Duración mínima tras compresión o crashing (método 58). */
  crashDur: number;
  /** Costo marginal por unidad de tiempo comprimida (método 58). */
  crashCosto: number;
}

/**
 * Entrada para modelos de Gestión de Proyectos (métodos 53–59).
 */
export interface ProjectInput {
  /** Fecha límite objetivo para cálculo de probabilidad PERT (método 59). */
  fechaObjetivo: number;
  /** Días objetivo de compresión para Crashing (método 58). */
  reduccionObjetivo: number;
  /** Lista ordenada de actividades del proyecto. */
  actividades: ProjectActivity[];
}
