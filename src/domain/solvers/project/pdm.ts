import type { SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solvePdm(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'cpm');
  const relations = sched.activities.flatMap((a) =>
    a.preds.map((p) => `${p} → ${a.nombre} (FC, lag=0)`)
  );

  return {
    ok: true,
    optimal: sched.durTotal,
    optimalFormatted: `${fmtNum(sched.durTotal)} días`,
    variables: {
      'Ruta Crítica': sched.criticalPath.join(' → '),
      Duración: fmtNum(sched.durTotal),
    },
    iterations: [
      {
        titulo: 'Red de Precedencias PDM (Nodos AON)',
        descripcion: `Relaciones Fin-Comienzo (FC) activas: ${relations.join(', ') || 'Ninguna'}.`,
        tabla: {
          headers: ['Nodo', 'Predecesoras', 'ES', 'EF', 'LS', 'LF', 'Holgura'],
          rows: sched.activities.map((a) => ({
            cells: [
              a.nombre,
              a.preds.join(', ') || '—',
              fmtNum(a.es),
              fmtNum(a.ef),
              fmtNum(a.ls),
              fmtNum(a.lf),
              fmtNum(a.holgura),
            ],
            highlight: a.critica ? 'optimal' : 'normal',
          })),
        },
      },
    ],
    diagramData: { kind: 'aon', activities: sched.activities, durTotal: sched.durTotal },
    interpretation: `Método PDM completado con duración ${fmtNum(sched.durTotal)} y ruta crítica ${sched.criticalPath.join(' → ')}.`,
  };
}
