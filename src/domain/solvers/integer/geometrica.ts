import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';

export function solveGeometrica(input: NumericInput): SolverResult {
  // Posynomial transformation over strictly positive domain (x > 0, y > 0):
  // g0(x, y) = c1*x^2 + c2*y^2 + c3*x^-1*y^-1 using positive magnitudes
  const c1 = Math.max(0.5, Math.abs(input.a));
  const c2 = Math.max(0.5, Math.abs(input.b));
  const c3 = Math.max(1, Math.abs(input.d) + Math.abs(input.e));

  // Dual orthogonality weights for 3 terms in 2 variables (degree of difficulty = 0):
  // 2*w1 - w3 = 0; 2*w2 - w3 = 0; w1 + w2 + w3 = 1 => w1 = 0.25, w2 = 0.25, w3 = 0.5
  const w1 = 0.25;
  const w2 = 0.25;
  const w3 = 0.5;
  const dualVal = Math.pow(c1 / w1, w1) * Math.pow(c2 / w2, w2) * Math.pow(c3 / w3, w3);
  const xOpt = Math.sqrt((w1 * dualVal) / c1);
  const yOpt = Math.sqrt((w2 * dualVal) / c2);

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Formulación Posinomial y Grado de Dificultad',
      descripcion: 'Se normalizan los términos del posinomio con variables positivas x, y > 0 (grado de dificultad = 0).',
      formula: `g₀(x,y) = ${fmtNum(c1)}x² + ${fmtNum(c2)}y² + ${fmtNum(c3)}x⁻¹y⁻¹`,
    },
    {
      titulo: 'Paso 2: Condiciones de Normalidad y Ortogonalidad Dual',
      descripcion: 'Se resuelven los pesos duales δ* = (0.25, 0.25, 0.50) y se recuperan las variables primales.',
      formula: `v(δ*) = (${fmtNum(c1)}/0.25)^0.25 · (${fmtNum(c2)}/0.25)^0.25 · (${fmtNum(c3)}/0.5)^0.5 = ${fmtNum(dualVal)}`,
    },
  ];

  return {
    ok: true,
    optimal: dualVal,
    optimalFormatted: fmtNum(dualVal),
    variables: { x: fmtNum(xOpt), y: fmtNum(yOpt), delta1: '0.25', delta2: '0.25', delta3: '0.5' },
    iterations: steps,
    interpretation: `Programación geométrica dual alcanzó g₀* = ${fmtNum(dualVal)} en x* = ${fmtNum(xOpt)}, y* = ${fmtNum(yOpt)}.`,
  };
}
