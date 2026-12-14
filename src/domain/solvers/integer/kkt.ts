import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { invertMatrix, matVecMul } from '../../utils/matrix';
import { evalQuad, parseLinearConstraint } from './numericCore';

export function solveKkt(input: NumericInput): SolverResult {
  const con = parseLinearConstraint(input.restriccion);
  const steps: IterationStep[] = [];

  // Candidate 1: Interior point (mu = 0)
  const hMat = [
    [2 * input.a, input.c],
    [input.c, 2 * input.b],
  ];
  const hInv = invertMatrix(hMat);
  let interiorFeasible = false;
  let xInt = 0;
  let yInt = 0;

  if (hInv) {
    const pt = matVecMul(hInv, [-input.d, -input.e]);
    xInt = pt[0] ?? 0;
    yInt = pt[1] ?? 0;
    const gVal = con.px * xInt + con.py * yInt;
    interiorFeasible =
      con.op === '<='
        ? gVal <= con.rhs + 1e-6
        : con.op === '>='
          ? gVal >= con.rhs - 1e-6
          : Math.abs(gVal - con.rhs) < 1e-6;
  }

  steps.push({
    titulo: 'Caso 1: Restricción inactiva (μ = 0)',
    descripcion: interiorFeasible
      ? `El punto interior (${fmtNum(xInt)}, ${fmtNum(yInt)}) satisface la restricción.`
      : `El punto interior (${fmtNum(xInt)}, ${fmtNum(yInt)}) viola la restricción; se evalúa la frontera activa.`,
  });

  if (interiorFeasible) {
    const fOpt = evalQuad(input, xInt, yInt);
    return {
      ok: true,
      optimal: fOpt,
      optimalFormatted: fmtNum(fOpt),
      variables: { x: fmtNum(xInt), y: fmtNum(yInt), mu: '0' },
      iterations: steps,
      interpretation: `Condiciones KKT satisfechas en el punto interior (${fmtNum(xInt)}, ${fmtNum(yInt)}) con μ = 0 y f* = ${fmtNum(fOpt)}.`,
    };
  }

  // Candidate 2: Active boundary
  const kktMat = [
    [2 * input.a, input.c, con.px],
    [input.c, 2 * input.b, con.py],
    [con.px, con.py, 0],
  ];
  const kktInv = invertMatrix(kktMat);
  if (!kktInv) {
    return { ok: false, error: 'Sistema KKT en frontera singular.', iterations: steps };
  }
  const sol = matVecMul(kktInv, [-input.d, -input.e, con.rhs]);
  const xB = sol[0] ?? 0;
  const yB = sol[1] ?? 0;
  const mu = sol[2] ?? 0;
  const fOpt = evalQuad(input, xB, yB);

  steps.push({
    titulo: 'Caso 2: Restricción activa (g(x,y) = b)',
    descripcion: `Solución KKT en frontera: x* = ${fmtNum(xB)}, y* = ${fmtNum(yB)}, μ* = ${fmtNum(mu)}.`,
    formula: `∇f + μ·∇g = 0  ⇒  (x*, y*, μ*) = (${fmtNum(xB)}, ${fmtNum(yB)}, ${fmtNum(mu)})`,
  });

  return {
    ok: true,
    optimal: fOpt,
    optimalFormatted: fmtNum(fOpt),
    variables: { x: fmtNum(xB), y: fmtNum(yB), mu: fmtNum(mu) },
    iterations: steps,
    interpretation: `Condiciones KKT en frontera activa: (${fmtNum(xB)}, ${fmtNum(yB)}), multiplicador μ* = ${fmtNum(mu)} y f* = ${fmtNum(fOpt)}.`,
  };
}
