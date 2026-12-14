import type { IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { matGet, vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from './tableauCore';

export function solveAnalisisSensibilidad(input: PLInput): SolverResult {
  const core = runTwoPhaseTableau(input);
  if (core.infeasible || core.unbounded) {
    return { ok: false, error: 'El modelo base no tiene solución óptima finita.' };
  }

  const m = input.restricciones.length;
  const nVars = input.z.length;
  const rhsCol = (core.tableau[0]?.length ?? 1) - 1;

  // Allowable RHS ranges from slack/surplus columns in B^-1
  const rhsRows = input.restricciones.map((r, i) => {
    const sIdx = core.headers.indexOf(`s${i + 1}`) - 1;
    let inc = Infinity;
    let dec = Infinity;
    if (sIdx >= 0) {
      for (let row = 0; row < m; row++) {
        const bInvCol = matGet(core.tableau, row, sIdx);
        const xB = matGet(core.tableau, row, rhsCol);
        if (bInvCol > EPS) dec = Math.min(dec, xB / bInvCol);
        else if (bInvCol < -EPS) inc = Math.min(inc, xB / -bInvCol);
      }
    }
    const minB = dec === Infinity ? '-∞' : fmtNum(r.rhs - dec);
    const maxB = inc === Infinity ? '+∞' : fmtNum(r.rhs + inc);
    return {
      cells: [
        r.nombre,
        fmtNum(r.rhs),
        fmtNum(core.shadowPrices[i] ?? 0),
        `[${minB}, ${maxB}]`,
      ],
      highlight: Math.abs(core.shadowPrices[i] ?? 0) > EPS ? ('optimal' as const) : ('normal' as const),
    };
  });

  // Objective coefficient sensitivity for decision variables
  const objRows = input.varNames.map((vn, j) => {
    const rowIdx = core.basisIndices.indexOf(j);
    const cj = vecGet(input.z, j);
    if (rowIdx === -1) {
      const rc = matGet(core.tableau, m, j);
      const allowInc = input.objetivo === 'max' ? rc : Infinity;
      const allowDec = input.objetivo === 'min' ? rc : Infinity;
      return {
        cells: [
          vn,
          fmtNum(cj),
          'No básica',
          `[${allowDec === Infinity ? '-∞' : fmtNum(cj - allowDec)}, ${allowInc === Infinity ? '+∞' : fmtNum(cj + allowInc)}]`,
        ],
      };
    }

    let inc = Infinity;
    let dec = Infinity;
    for (let col = 0; col < rhsCol; col++) {
      if (core.basisIndices.includes(col)) continue;
      const aij = matGet(core.tableau, rowIdx, col);
      const zj = matGet(core.tableau, m, col);
      if (aij > EPS) dec = Math.min(dec, zj / aij);
      else if (aij < -EPS) inc = Math.min(inc, zj / -aij);
    }
    return {
      cells: [
        vn,
        fmtNum(cj),
        'Básica',
        `[${dec === Infinity ? '-∞' : fmtNum(cj - dec)}, ${inc === Infinity ? '+∞' : fmtNum(cj + inc)}]`,
      ],
      highlight: 'optimal' as const,
    };
  });

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Sensibilidad de Coeficientes de la Función Objetivo (cⱼ)',
      descripcion: 'Rangos de variación individual en los que la base óptima actual se mantiene invariante.',
      tabla: {
        headers: ['Variable', 'cⱼ actual', 'Estado', 'Rango de optimalidad'],
        rows: objRows,
      },
    },
    {
      titulo: 'Paso 2: Sensibilidad de Lados Derechos (RHS) y Precios Sombra',
      descripcion: 'Rangos de factibilidad donde el precio sombra sigue siendo válido.',
      tabla: {
        headers: ['Restricción', 'RHS actual', 'Precio Sombra', 'Rango de factibilidad'],
        rows: rhsRows,
      },
    },
  ];

  const vars: Record<string, string> = {};
  for (let j = 0; j < nVars; j++) {
    const vn = input.varNames[j] ?? `x${j + 1}`;
    vars[vn] = fmtNum(core.varValues[vn] ?? 0);
  }

  return {
    ok: true,
    optimal: core.optimalZ,
    optimalFormatted: fmtNum(core.optimalZ),
    variables: vars,
    iterations: steps,
    interpretation: `Análisis de sensibilidad completado sobre Z* = ${fmtNum(core.optimalZ)} para ${nVars} variables y ${m} restricciones.`,
  };
}
