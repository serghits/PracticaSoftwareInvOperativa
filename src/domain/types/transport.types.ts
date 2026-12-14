/**
 * Entrada para problemas de Transporte, Transbordo y Asignación.
 */
export interface TransportInput {
  /** Cantidad de orígenes o agentes (entre 2 y 8). */
  filas: number;
  /** Cantidad de destinos o tareas (entre 2 y 8). */
  cols: number;
  /** Matriz m×n de costos unitarios de envío c_ij. */
  costos: number[][];
  /** Vector de oferta disponible por cada origen. */
  oferta: number[];
  /** Vector de demanda requerida por cada destino. */
  demanda: number[];
  /** Matriz opcional m×n de capacidades máximas por ruta (método 35). */
  capacidades: number[][];
}
