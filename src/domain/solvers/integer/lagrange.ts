import type { IterationStep, SolverResult } from '../../types/method.types';
import type { NumericInput } from '../../types/numeric.types';
import { fmtNum } from '../../utils/math';
import { invertMatrix, matVecMul } from '../../utils/matrix';
import { evalQuad, parseLinearConstraint } from './numericCore';

export function solveLagrange(input: NumericInput): SolverResult {
  const con = parseLinearConstraint(input.restriccion);
  const sys = [
    [2 * input.a, input.c, -con.px],
    [input.c, 2 * input.b, -con.py],
    [con.px, con.py, 0],
  ];
  const inv = invertMatrix(sys);
  if (!inv) {
    return {
      ok: false,
      error: 'La matriz del sistema Lagrangiano es singular para esta función y restricción.',
    };
  }
  const sol = matVecMul(inv, [-input.d, -input.e, con.rhs]);
  const x = sol[0] ?? 0;
  const y = sol[1] ?? 0;
  const lambda = sol[2] ?? 0;
  const fOpt = evalQuad(input, x, y);

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Formulación de la Función Lagrangiana',
      descripcion: 'Se introduce el multiplicador λ asociado a la restricción de igualdad g(x,y) = 0.',
      formula: `L(x, y, λ) = ${input.a}x² + ${input.b}y² + ${input.c}xy + ${input.d}x + ${input.e}y - λ(${con.px}x + ${con.py}y - ${con.rhs})`,
    },
    {
      titulo: 'Paso 2: Resolución de ∇L(x, y, λ) = 0',
      descripcion: 'Sistema de 3 ecuaciones lineales en x, y, λ.',
      formula: `∂L/∂x = ${2 * input.a}x + ${input.c}y - ${con.px}λ = ${-input.d}\n∂L/∂y = ${input.c}x + ${2 * input.b}y - ${con.py}λ = ${-input.e}\n∂L/∂λ = ${con.px}x + ${con.py}y = ${con.rhs}`,
      tabla: {
        headers: ['Incógnita', 'Valor Exacto'],
        rows: [
          { cells: ['x*', fmtNum(x)], highlight: 'optimal' },
          { cells: ['y*', fmtNum(y)], highlight: 'optimal' },
          { cells: ['λ*', fmtNum(lambda)] },
        ],
      },
    },
  ];

  return {
    ok: true,
    optimal: fOpt,
    optimalFormatted: fmtNum(fOpt),
    variables: { x: fmtNum(x), y: fmtNum(y), lambda: fmtNum(lambda) },
    iterations: steps,
    interpretation: `Multiplicadores de Lagrange: punto estacionario en (${fmtNum(x)}, ${fmtNum(y)}) con λ* = ${fmtNum(lambda)} y f* = ${fmtNum(fOpt)}.`,
  };
}
