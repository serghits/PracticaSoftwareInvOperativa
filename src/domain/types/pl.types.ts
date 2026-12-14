export type OptimizationSense = 'max' | 'min';
export type ConstraintOperator = '<=' | '>=' | '=';

/**
 * Restricción lineal individual en la forma Σ(coef_j * x_j) op rhs.
 */
export interface PLConstraint {
  /** Etiqueta descriptiva de la restricción (p. ej. "Planta 1"). */
  nombre: string;
  /** Coeficientes tecnológicos correspondientes a cada variable de decisión. */
  coef: number[];
  /** Operador relacional de la restricción. */
  op: ConstraintOperator;
  /** Término independiente o lado derecho (RHS). */
  rhs: number;
}

/**
 * Entrada estándar para modelos de Programación Lineal, Entera y Binaria.
 */
export interface PLInput {
  /** Sentido de optimización: maximizar o minimizar Z. */
  objetivo: OptimizationSense;
  /** Coeficientes de la función objetivo Z. */
  z: number[];
  /** Nombres de las variables de decisión (p. ej. ["x1", "x2"]). */
  varNames: string[];
  /** Máscara booleana indicando qué variables requieren valor entero. */
  enteras: boolean[];
  /** Máscara booleana indicando qué variables están restringidas a {0, 1}. */
  binarias: boolean[];
  /** Lista de restricciones lineales del modelo. */
  restricciones: PLConstraint[];
}
