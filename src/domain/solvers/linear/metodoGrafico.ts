import type { GraphicalConstraintLine, GraphicalPoint, IterationStep, SolverResult } from '../../types/method.types';
import type { PLInput } from '../../types/pl.types';
import { EPS, fmtNum } from '../../utils/math';
import { vecGet } from '../../utils/matrix';

export function solveMetodoGrafico(input: PLInput): SolverResult {
  const c0 = vecGet(input.z, 0);
  const c1 = vecGet(input.z, 1);

  const lines: Array<{ a: number; b: number; rhs: number; op: string; nombre: string }> = [
    { a: 1, b: 0, rhs: 0, op: '>=', nombre: 'x1 ≥ 0' },
    { a: 0, b: 1, rhs: 0, op: '>=', nombre: 'x2 ≥ 0' },
  ];
  const constraintLines: GraphicalConstraintLine[] = [];

  for (const r of input.restricciones) {
    const a = vecGet(r.coef, 0);
    const b = vecGet(r.coef, 1);
    lines.push({ a, b, rhs: r.rhs, op: r.op, nombre: r.nombre });
    constraintLines.push({ a, b, rhs: r.rhs, nombre: r.nombre });
  }

  const pts: GraphicalPoint[] = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const l1 = lines[i]!;
      const l2 = lines[j]!;
      const det = l1.a * l2.b - l2.a * l1.b;
      if (Math.abs(det) < 1e-9) continue;

      const x = (l1.rhs * l2.b - l2.rhs * l1.b) / det;
      const y = (l1.a * l2.rhs - l2.a * l1.rhs) / det;
      const feasible = lines.every((l) => {
        const val = l.a * x + l.b * y;
        if (l.op === '<=') return val <= l.rhs + 1e-5;
        if (l.op === '>=') return val >= l.rhs - 1e-5;
        return Math.abs(val - l.rhs) <= 1e-5;
      });

      if (feasible && !pts.some((p) => Math.hypot(p.x - x, p.y - y) < 1e-5)) {
        pts.push({ x, y, z: c0 * x + c1 * y });
      }
    }
  }

  if (pts.length === 0) {
    return {
      ok: false,
      error: 'No existe región factible (restricciones incompatibles o sin intersección válida).',
    };
  }

  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  pts.sort((p1, p2) => Math.atan2(p1.y - cy, p1.x - cx) - Math.atan2(p2.y - cy, p2.x - cx));

  let opt = pts[0]!;
  for (const p of pts) {
    if (input.objetivo === 'max' ? p.z > opt.z + EPS : p.z < opt.z - EPS) {
      opt = p;
    }
  }

  const iterations: IterationStep[] = [
    {
      titulo: 'Paso 1: Formulación de rectas frontera',
      descripcion:
        'Se convierten las desigualdades en ecuaciones lineales para delimitar la región factible en el primer cuadrante.',
      formula: input.restricciones
        .map((r) => `${r.nombre}: ${vecGet(r.coef, 0)}x₁ + ${vecGet(r.coef, 1)}x₂ = ${r.rhs}`)
        .join('\n'),
    },
    {
      titulo: 'Paso 2: Evaluación de vértices factibles',
      descripcion: `Se encontraron ${pts.length} vértices y se evaluó Z = ${c0}x₁ + ${c1}x₂.`,
      tabla: {
        headers: ['Vértice', 'x₁', 'x₂', 'Z'],
        rows: pts.map((p, idx) => ({
          cells: [`V${idx + 1}`, fmtNum(p.x), fmtNum(p.y), fmtNum(p.z)],
          highlight:
            Math.abs(p.x - opt.x) < 1e-5 && Math.abs(p.y - opt.y) < 1e-5 ? 'optimal' : 'normal',
        })),
      },
    },
  ];

  const v1 = input.varNames[0] ?? 'x1';
  const v2 = input.varNames[1] ?? 'x2';

  return {
    ok: true,
    optimal: opt.z,
    optimalFormatted: fmtNum(opt.z),
    variables: { [v1]: fmtNum(opt.x), [v2]: fmtNum(opt.y) },
    iterations,
    diagramData: {
      kind: 'grafico',
      z: [c0, c1],
      constraints: constraintLines,
      vertices: pts,
      optimal: opt,
    },
    interpretation: `El óptimo (${input.objetivo === 'max' ? 'máximo' : 'mínimo'}) se alcanza en x₁ = ${fmtNum(opt.x)}, x₂ = ${fmtNum(opt.y)} con Z* = ${fmtNum(opt.z)}.`,
  };
}
