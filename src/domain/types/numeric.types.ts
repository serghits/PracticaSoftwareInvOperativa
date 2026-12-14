import type { OptimizationSense } from './pl.types';

/**
 * Entrada para optimización cuadrática, no lineal y métodos numéricos (métodos 20–26).
 * Modela f(x, y) = a·x² + b·y² + c·x·y + d·x + e·y.
 */
export interface NumericInput {
  /** Sentido de optimización: minimizar o maximizar f(x, y). */
  objetivo: OptimizationSense;
  /** Coeficiente cuadrático de x². */
  a: number;
  /** Coeficiente cuadrático de y². */
  b: number;
  /** Coeficiente bilineal de xy. */
  c: number;
  /** Coeficiente lineal de x. */
  d: number;
  /** Coeficiente lineal de y. */
  e: number;
  /** Expresión de restricción lineal, p. ej. "x + y = 5" o "x + y <= 5". */
  restriccion: string;
  /** Coordenada inicial x₀. */
  x0: number;
  /** Coordenada inicial y₀. */
  y0: number;
  /** Tolerancia de parada ε sobre la norma del gradiente o paso. */
  tolerancia: number;
  /** Número máximo de iteraciones permitidas. */
  maxIter: number;
}
