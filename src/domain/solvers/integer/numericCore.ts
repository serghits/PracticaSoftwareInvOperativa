import type { NumericInput } from '../../types/numeric.types';

export interface ParsedLinearConstraint {
  px: number;
  py: number;
  op: '=' | '<=' | '>=';
  rhs: number;
}

export function evalQuad(d: NumericInput, x: number, y: number): number {
  return d.a * x * x + d.b * y * y + d.c * x * y + d.d * x + d.e * y;
}

export function gradQuad(d: NumericInput, x: number, y: number): [number, number] {
  return [2 * d.a * x + d.c * y + d.d, 2 * d.b * y + d.c * x + d.e];
}

export function parseLinearConstraint(expr: string): ParsedLinearConstraint {
  const cleaned = expr.replace(/\s+/g, '').toLowerCase();
  const match = cleaned.match(/^(.+?)(<=|>=|=)(.+)$/);
  if (!match) {
    return { px: 1, py: 1, op: '=', rhs: 5 };
  }
  const lhs = match[1] ?? 'x+y';
  const op = (match[2] ?? '=') as '=' | '<=' | '>=';
  const rhs = parseFloat(match[3] ?? '5');

  const extractCoef = (varChar: string): number => {
    const re = new RegExp(`([+-]?\\d*\\.?\\d*)${varChar}`);
    const m = lhs.match(re);
    if (!m) return 0;
    const raw = m[1] ?? '';
    if (raw === '' || raw === '+') return 1;
    if (raw === '-') return -1;
    const parsed = parseFloat(raw);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const px = extractCoef('x');
  const py = extractCoef('y');
  return {
    px: px === 0 && py === 0 ? 1 : px,
    py: px === 0 && py === 0 ? 1 : py,
    op,
    rhs: Number.isFinite(rhs) ? rhs : 5,
  };
}
