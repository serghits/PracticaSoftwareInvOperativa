import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { invertMatrix, matVecMul } from '../../utils/matrix';
import { evalQuad, gradQuad } from './numericCore';

export function solveNewton(input: NumericInput): SolverResult {
  const hess = [
    [2 * input.a, input.c],
    [input.c, 2 * input.b],
  ];
  const hInv = invertMatrix(hess);
  if (!hInv) {
    return { ok: false, error: 'La matriz Hessiana es singular; Newton de 2º orden no es aplicable.' };
  }

  let x = input.x0;
  let y = input.y0;
  const maxIt = Math.min(Math.max(1, input.maxIter), 15);
  const steps: IterationStep[] = [];

  for (let k = 0; k < maxIt; k++) {
    const grad = gradQuad(input, x, y);
    const norm = Math.hypot(grad[0], grad[1]);
    const fVal = evalQuad(input, x, y);

    steps.push({
      titulo: `Iteración Newton ${k}`,
      descripcion: `Punto (${fmtNum(x)}, ${fmtNum(y)}), ||∇f|| = ${fmtNum(norm)}.`,
      formula: `f = ${fmtNum(fVal)} | x_{k+1} = x_k - H⁻¹∇f(x_k)`,
    });

    if (norm < input.tolerancia) break;
    const delta = matVecMul(hInv, grad);
    x -= delta[0] ?? 0;
    y -= delta[1] ?? 0;
  }

  const fOpt = evalQuad(input, x, y);
  return {
    ok: true,
    optimal: fOpt,
    optimalFormatted: fmtNum(fOpt),
    variables: { x: fmtNum(x), y: fmtNum(y) },
    iterations: steps,
    interpretation: `Método de Newton convergió cuadráticamente a (${fmtNum(x)}, ${fmtNum(y)}) con f* = ${fmtNum(fOpt)}.`,
  };
}
