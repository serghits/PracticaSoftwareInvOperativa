import type { ProjectNodeVisual } from '../../types/method.types';
import type { ProjectActivity, ProjectInput } from '../../types/project.types';
import { EPS } from '../../utils/math';

export interface EvaluatedActivity extends ProjectNodeVisual {
  varT: number;
  raw: ProjectActivity;
}

export interface ProjectSchedule {
  activities: EvaluatedActivity[];
  durTotal: number;
  criticalPath: string[];
  criticalVariance: number;
}

export function evaluateProjectSchedule(
  input: ProjectInput,
  mode: 'pert' | 'cpm',
  durOverrides?: Record<string, number>
): ProjectSchedule {
  const parsed = input.actividades.map((raw) => {
    const te =
      durOverrides?.[raw.nombre] !== undefined
        ? durOverrides[raw.nombre]!
        : mode === 'pert'
          ? (raw.a + 4 * raw.m + raw.b) / 6
          : raw.dur;
    const varT = mode === 'pert' ? Math.pow((raw.b - raw.a) / 6, 2) : 0;
    const preds =
      raw.pred && raw.pred.trim() !== '-'
        ? raw.pred
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    return {
      nombre: raw.nombre,
      preds,
      te,
      varT,
      es: 0,
      ef: 0,
      ls: 0,
      lf: 0,
      holgura: 0,
      critica: false,
      rec: raw.rec,
      raw,
    };
  });

  // Topological sort so activities work even if entered out of order
  const byName: Record<string, EvaluatedActivity> = {};
  parsed.forEach((a) => (byName[a.nombre] = a));

  const ordered: EvaluatedActivity[] = [];
  const placed = new Set<string>();
  let guard = 0;
  while (ordered.length < parsed.length && guard++ < parsed.length * parsed.length + 5) {
    for (const act of parsed) {
      if (placed.has(act.nombre)) continue;
      if (act.preds.every((p) => !byName[p] || placed.has(p))) {
        ordered.push(act);
        placed.add(act.nombre);
      }
    }
  }
  for (const act of parsed) {
    if (!placed.has(act.nombre)) ordered.push(act);
  }

  // Forward pass
  for (const act of ordered) {
    act.es = act.preds.length
      ? Math.max(...act.preds.map((p) => byName[p]?.ef ?? 0))
      : 0;
    act.ef = act.es + act.te;
  }

  const durTotal = ordered.length ? Math.max(...ordered.map((a) => a.ef)) : 0;

  // Backward pass
  for (let i = ordered.length - 1; i >= 0; i--) {
    const act = ordered[i]!;
    const succs = ordered.filter((x) => x.preds.includes(act.nombre));
    act.lf = succs.length ? Math.min(...succs.map((s) => s.ls)) : durTotal;
    act.ls = act.lf - act.te;
    act.holgura = act.ls - act.es;
    act.critica = Math.abs(act.holgura) < EPS * 100;
  }

  const criticalActs = ordered.filter((a) => a.critica);
  return {
    activities: ordered,
    durTotal,
    criticalPath: criticalActs.map((a) => a.nombre),
    criticalVariance: criticalActs.reduce((s, a) => s + a.varT, 0),
  };
}
