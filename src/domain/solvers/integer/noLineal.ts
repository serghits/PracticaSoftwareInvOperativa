import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { evalQuad, parseLinearConstraint } from './numericCore';

export function solveNoLineal(input: NumericInput): SolverResult {
  const con = parseLinearConstraint(input.restriccion);
  const dir = input.objetivo === 'min' ? 1 : -1;
  let x = input.x0;
  let y = input.y0;
  const maxIt = Math.min(Math.max(1, input.maxIter), 20);
  const steps: IterationStep[] = [];
  const mu = 50; // exterior penalty coefficient

  for (let k = 0; k < maxIt; k++) {
    const gVal = con.px * x + con.py * y - con.rhs;
    const viol =
      con.op === '='
        ? gVal
        : con.op === '<='
          ? Math.max(0, gVal)
          : Math.min(0, gVal);

    const gx = 2 * input.a * x + input.c * y + input.d + dir * 2 * mu * viol * con.px;
    const gy = 2 * input.b * y + input.c * x + input.e + dir * 2 * mu * viol * con.py;
    const fCur = evalQuad(input, x, y);
    const norm = Math.hypot(gx, gy);

    steps.push({
      titulo: `Iteración ${k}: Penalización Exterior (μ=${mu})`,
      descripcion: `Punto (${fmtNum(x)}, ${fmtNum(y)}), violación = ${fmtNum(viol)}, ||∇P|| = ${fmtNum(norm)}.`,
      formula: `f(x,y) = ${fmtNum(fCur)}`,
    });

    if (norm < input.tolerancia) break;
    const stepSize = 0.008;
    x -= dir * stepSize * gx;
    y -= dir * stepSize * gy;
  }

  const fFinal = evalQuad(input, x, y);
  return {
    ok: true,
    optimal: fFinal,
    optimalFormatted: fmtNum(fFinal),
    variables: { x: fmtNum(x), y: fmtNum(y) },
    iterations: steps,
    interpretation: `Método de penalización no lineal alcanzó (${fmtNum(x)}, ${fmtNum(y)}) con f* = ${fmtNum(fFinal)}.`,
  };
}
