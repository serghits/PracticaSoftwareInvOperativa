export const EPS = 1e-7;

export function roundNum(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return value;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function fmtNum(value: number | null | undefined, decimals = 3): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  const clean = Math.abs(value) < 1e-9 ? 0 : value;
  if (Number.isInteger(clean)) return String(clean);
  return String(Number(clean.toFixed(decimals)));
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp((-z * z) / 2);
  const poly =
    t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - d * poly;
  return z >= 0 ? p : 1 - p;
}

export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
