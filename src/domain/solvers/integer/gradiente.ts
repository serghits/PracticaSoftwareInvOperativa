import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { evalQuad, gradQuad } from './numericCore';

export function solveGradiente(input: NumericInput): SolverResult {
  let x = input.x0;
  let y = input.y0;
  const dir = input.objetivo === 'min' ? -1 : 1;
  const maxIt = Math.min(Math.max(1, input.maxIter), 30);
  const steps: IterationStep[] = [];

  for (let k = 0; k < maxIt; k++) {
    const [gx, gy] = gradQuad(input, x, y);
    const fVal = evalQuad(input, x, y);
    const norm = Math.hypot(gx, gy);

    // Exact quadratic line search step size alpha* along d = dir * grad
    const dx = dir * gx;
    const dy = dir * gy;
    const denom = 2 * (input.a * dx * dx + input.c * dx * dy + input.b * dy * dy);
    const alpha = Math.abs(denom) > 1e-9 ? Math.abs((gx * dx + gy * dy) / denom) : 0.15;

    steps.push({
      titulo: `Iteración ${k}: (${fmtNum(x)}, ${fmtNum(y)})`,
      descripcion: `∇f = (${fmtNum(gx)}, ${fmtNum(gy)}), ||∇f|| = ${fmtNum(norm)}, paso α* = ${fmtNum(alpha)}.`,
      formula: `f(${fmtNum(x)}, ${fmtNum(y)}) = ${fmtNum(fVal)}`,
    });

    if (norm < input.tolerancia) break;
    x += alpha * dx;
    y += alpha * dy;
  }

  const fFinal = evalQuad(input, x, y);
  return {
    ok: true,
    optimal: fFinal,
    optimalFormatted: fmtNum(fFinal),
    variables: { x: fmtNum(x), y: fmtNum(y) },
    iterations: steps,
    interpretation: `Método del Gradiente convergió en (${fmtNum(x)}, ${fmtNum(y)}) con f* = ${fmtNum(fFinal)}.`,
  };
}
