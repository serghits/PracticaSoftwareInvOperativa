import type { SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solveGantt(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'cpm');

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
        titulo: 'Cronograma Gantt (Barras Tempranas y Holguras)',
        descripcion: `Se grafican las ${sched.activities.length} actividades con sus intervalos [ES, EF] y holgura total.`,
        tabla: {
          headers: ['Actividad', 'Inicio (ES)', 'Fin (EF)', 'Duración', 'Holgura', 'Estado'],
          rows: sched.activities.map((a) => ({
            cells: [
              a.nombre,
              fmtNum(a.es),
              fmtNum(a.ef),
              fmtNum(a.te),
              fmtNum(a.holgura),
              a.critica ? 'Crítica' : 'Con holgura',
            ],
            highlight: a.critica ? 'optimal' : 'normal',
          })),
        },
      },
    ],
    diagramData: { kind: 'gantt', activities: sched.activities, durTotal: sched.durTotal },
    interpretation: `Diagrama de Gantt generado para ${sched.activities.length} actividades con horizonte de ${fmtNum(sched.durTotal)} unidades.`,
  };
}
