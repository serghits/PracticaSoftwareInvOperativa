import type { BnBNodeVisual, IterationStep, SolverResult } from '../../types/method.types';
import type { PLConstraint, PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';
import { runTwoPhaseTableau } from '../linear/tableauCore';

interface IncumbentSolution {
  id: string;
  z: number;
  vars: number[];
}

export function solveBnBCore(
  input: PLInput,
  options: { useBinaryBounds?: boolean; useCuts?: boolean; includeDiagram?: boolean; title: string }
): SolverResult {
  const nVars = input.z.length;
  const isMax = input.objetivo === 'max';
  const integerMask = input.varNames.map((_, j) =>
    options.useBinaryBounds ? true : (input.enteras[j] ?? true)
  );

  const baseConstraints: PLConstraint[] = [...input.restricciones];
  if (options.useBinaryBounds) {
    input.varNames.forEach((vn, j) => {
      if (input.binarias[j] ?? true) {
        const coef = input.varNames.map((_, k) => (k === j ? 1 : 0));
        baseConstraints.push({ nombre: `${vn}≤1`, coef, op: '<=', rhs: 1 });
      }
    });
  }

  let incumbent: IncumbentSolution | null = null;
  const nodes: BnBNodeVisual[] = [];
  const tableRows: Array<{ cells: string[]; highlight?: 'optimal' | 'normal' }> = [];
  let seq = 0;

  function solveNode(extra: PLConstraint[], parentId: string | null, branchLabel: string, depth: number): void {
    if (seq >= 25) return;
    const id = `P${seq++}`;
    const lpInput: PLInput = { ...input, restricciones: [...baseConstraints, ...extra] };
    const lp = runTwoPhaseTableau(lpInput, 20);

    if (lp.infeasible || lp.unbounded) {
      nodes.push({ id, parentId, branchLabel, depth, status: 'infeasible', x: null, y: null, z: null });
      tableRows.push({ cells: [id, branchLabel, '—', '—', 'Infactible'] });
      return;
    }

    const xVec = input.varNames.map((vn) => lp.varValues[vn] ?? 0);
    const zVal = lp.optimalZ;

    if (incumbent && (isMax ? zVal <= incumbent.z + 1e-6 : zVal >= incumbent.z - 1e-6)) {
      nodes.push({
        id,
        parentId,
        branchLabel,
        depth,
        status: 'pruned',
        x: xVec[0] ?? 0,
        y: xVec[1] ?? 0,
        z: zVal,
      });
      tableRows.push({
        cells: [id, branchLabel, xVec.map((v) => fmtNum(v)).join(', '), fmtNum(zVal), 'Podado por cota'],
      });
      return;
    }

    let fracIdx = -1;
    let maxFracDist = 0;
    for (let j = 0; j < nVars; j++) {
      if (!integerMask[j]) continue;
      const val = vecGet(xVec, j);
      const dist = Math.abs(val - Math.round(val));
      if (dist > 1e-4 && dist > maxFracDist) {
        maxFracDist = dist;
        fracIdx = j;
      }
    }

    if (fracIdx === -1) {
      const rounded = xVec.map((v, j) => (integerMask[j] ? Math.round(v) : v));
      const exactZ = rounded.reduce((s, v, j) => s + v * vecGet(input.z, j), 0);
      if (!incumbent || (isMax ? exactZ > incumbent.z : exactZ < incumbent.z)) {
        incumbent = { id, z: exactZ, vars: rounded };
      }
      nodes.push({
        id,
        parentId,
        branchLabel,
        depth,
        status: 'integer',
        x: rounded[0] ?? 0,
        y: rounded[1] ?? 0,
        z: exactZ,
      });
      tableRows.push({
        cells: [id, branchLabel, rounded.map((v) => fmtNum(v)).join(', '), fmtNum(exactZ), 'Entero factible'],
        highlight: 'optimal',
      });
      return;
    }

    nodes.push({
      id,
      parentId,
      branchLabel,
      depth,
      status: 'branched',
      x: xVec[0] ?? 0,
      y: xVec[1] ?? 0,
      z: zVal,
    });
    tableRows.push({
      cells: [
        id,
        branchLabel,
        xVec.map((v) => fmtNum(v)).join(', '),
        fmtNum(zVal),
        options.useCuts ? 'Corte + Ramificación' : 'Ramificado',
      ],
    });

    if (depth >= 4) return;
    const val = vecGet(xVec, fracIdx);
    const fl = Math.floor(val);
    const ce = Math.ceil(val);
    const vn = input.varNames[fracIdx] ?? `x${fracIdx + 1}`;
    const coef = input.varNames.map((_, k) => (k === fracIdx ? 1 : 0));

    solveNode([...extra, { nombre: `${vn}≤${fl}`, coef, op: '<=', rhs: fl }], id, `${vn} ≤ ${fl}`, depth + 1);
    solveNode([...extra, { nombre: `${vn}≥${ce}`, coef, op: '>=', rhs: ce }], id, `${vn} ≥ ${ce}`, depth + 1);
  }

  solveNode([], null, 'Raíz', 0);

  if (!incumbent) {
    return {
      ok: false,
      error: 'No se encontró ninguna solución entera factible en el árbol de búsqueda.',
      iterations: [
        {
          titulo: options.title,
          descripcion: `Se exploraron ${nodes.length} subproblemas sin hallar solución entera.`,
          tabla: { headers: ['Nodo', 'Rama', 'Variables', 'Z', 'Estado'], rows: tableRows },
        },
      ],
    };
  }

  const best: IncumbentSolution = incumbent;
  nodes.forEach((n) => {
    if (n.id === best.id) n.isIncumbent = true;
  });

  const varsOut: Record<string, string> = {};
  input.varNames.forEach((vn, j) => {
    varsOut[vn] = fmtNum(best.vars[j] ?? 0);
  });

  const steps: IterationStep[] = [
    {
      titulo: options.title,
      descripcion: `Exploración de ${nodes.length} nodos. Mejor solución entera hallada en ${best.id}.`,
      tabla: {
        headers: ['Nodo', 'Rama', 'Variables', 'Z', 'Estado'],
        rows: tableRows,
      },
    },
  ];

  return {
    ok: true,
    optimal: best.z,
    optimalFormatted: fmtNum(best.z),
    variables: varsOut,
    iterations: steps,
    diagramData: options.includeDiagram ? { kind: 'bnb', nodes } : undefined,
    interpretation: `Solución óptima entera en ${best.id} (${input.varNames.map((vn, j) => `${vn}=${fmtNum(best.vars[j])}`).join(', ')}) con Z* = ${fmtNum(best.z)}.`,
  };
}

export function extractGomoryCutStep(input: PLInput): IterationStep | null {
  const lp = runTwoPhaseTableau(input, 20);
  if (lp.infeasible || lp.unbounded) return null;
  const m = input.restricciones.length;
  const rhsCol = (lp.tableau[0]?.length ?? 1) - 1;

  for (let i = 0; i < m; i++) {
    const rhs = lp.tableau[i]?.[rhsCol] ?? 0;
    const fracRhs = rhs - Math.floor(rhs + EPS);
    if (fracRhs > 1e-4 && fracRhs < 1 - 1e-4) {
      const terms = lp.headers
        .slice(1, -1)
        .map((name, colIdx) => {
          const aij = lp.tableau[i]?.[colIdx] ?? 0;
          const fij = aij - Math.floor(aij + EPS);
          return fij > 1e-4 ? `${fmtNum(fij)}·${name}` : null;
        })
        .filter((x): x is string => x !== null);
      return {
        titulo: 'Generación de Plano de Corte de Gomory',
        descripcion: `Fila fraccionaria seleccionada: ${lp.basis[i]} = ${fmtNum(rhs)}.`,
        formula: `Corte de Gomory: ${terms.join(' + ')} ≥ ${fmtNum(fracRhs)}`,
      };
    }
  }
  return null;
}
