import type { IterationStep, SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solveCpm(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'cpm');

  const steps: IterationStep[] = [
    {
      titulo: 'Cálculo CPM: Pasadas Adelante (ES/EF) y Atrás (LS/LF)',
      descripcion: `Duración total del proyecto = ${fmtNum(sched.durTotal)}. Ruta crítica: ${sched.criticalPath.join(' → ')}.`,
      tabla: {
        headers: ['Act.', 'Duración', 'ES', 'EF', 'LS', 'LF', 'Holgura', 'Crítica'],
        rows: sched.activities.map((a) => ({
          cells: [
            a.nombre,
            fmtNum(a.te),
            fmtNum(a.es),
            fmtNum(a.ef),
            fmtNum(a.ls),
            fmtNum(a.lf),
            fmtNum(a.holgura),
            a.critica ? 'Sí' : 'No',
          ],
          highlight: a.critica ? 'optimal' : 'normal',
        })),
      },
    },
  ];

  return {
    ok: true,
    optimal: sched.durTotal,
    optimalFormatted: `${fmtNum(sched.durTotal)} días`,
    variables: {
      'Ruta Crítica': sched.criticalPath.join(' → '),
      Duración: fmtNum(sched.durTotal),
    },
    iterations: steps,
    diagramData: { kind: 'aon', activities: sched.activities, durTotal: sched.durTotal },
    interpretation: `CPM determina una duración mínima de ${fmtNum(sched.durTotal)} unidades siguiendo la ruta crítica ${sched.criticalPath.join(' → ')}.`,
  };
}
