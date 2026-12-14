/**
 * Arista o arco en un modelo de redes y grafos.
 */
export interface NetworkEdge {
  /** Identificador del nodo de salida. */
  from: string;
  /** Identificador del nodo de llegada. */
  to: string;
  /** Peso, distancia o costo unitario de la arista. */
  peso: number;
  /** Capacidad máxima de flujo para problemas de flujo máximo/costo mínimo. */
  cap: number;
}

/**
 * Entrada estándar para algoritmos de Redes y Grafos (métodos 37–52).
 */
export interface NetworkInput {
  /** Nodo fuente o punto de partida. */
  origen: string;
  /** Nodo sumidero o destino final. */
  destino: string;
  /** Indica si las aristas son dirigidas (true) o no dirigidas (false). */
  dirigido: boolean;
  /** Lista de aristas que conforman la red. */
  aristas: NetworkEdge[];
}
