import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { invertMatrix, matVecMul } from '../../utils/matrix';
import { evalQuad, gradQuad, parseLinearConstraint } from './numericCore';

export function solveCuadratica(input: NumericInput): SolverResult {
  const con = parseLinearConstraint(input.restriccion);
  const kktMat = [
    [2 * input.a, input.c, con.px],
    [input.c, 2 * input.b, con.py],
    [con.px, con.py, 0],
  ];
  const inv = invertMatrix(kktMat);
  if (!inv) {
    return { ok: false, error: 'El sistema KKT cuadrático es singular.' };
  }
  const sol = matVecMul(inv, [-input.d, -input.e, con.rhs]);
  const xOpt = sol[0] ?? 0;
  const yOpt = sol[1] ?? 0;
  const lam = sol[2] ?? 0;
  const fOpt = evalQuad(input, xOpt, yOpt);
  const [gx, gy] = gradQuad(input, xOpt, yOpt);

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Matriz Hessiana y Condiciones de Optimalidad Cuadrática',
      descripcion: `Función cuadrática f(x,y) sujeta a ${con.px}x + ${con.py}y ${con.op} ${con.rhs}.`,
      formula: `H = [[${fmtNum(2 * input.a)}, ${fmtNum(input.c)}], [${fmtNum(input.c)}, ${fmtNum(2 * input.b)}]]\nSistema lineal activo resuelto para (x, y, λ).`,
    },
    {
      titulo: 'Paso 2: Punto Estacionario Cuadrático',
      descripcion: `∇f = (${fmtNum(gx)}, ${fmtNum(gy)}), multiplicador λ = ${fmtNum(lam)}.`,
      tabla: {
        headers: ['Variable', 'Valor Óptimo'],
        rows: [
          { cells: ['x*', fmtNum(xOpt)], highlight: 'optimal' },
          { cells: ['y*', fmtNum(yOpt)], highlight: 'optimal' },
          { cells: ['λ*', fmtNum(lam)] },
          { cells: ['f(x*, y*)', fmtNum(fOpt)], highlight: 'optimal' },
        ],
      },
    },
  ];

  return {
    ok: true,
    optimal: fOpt,
    optimalFormatted: fmtNum(fOpt),
    variables: { x: fmtNum(xOpt), y: fmtNum(yOpt), lambda: fmtNum(lam) },
    iterations: steps,
    interpretation: `Programación cuadrática resuelta en (${fmtNum(xOpt)}, ${fmtNum(yOpt)}) con f* = ${fmtNum(fOpt)}.`,
  };
}
