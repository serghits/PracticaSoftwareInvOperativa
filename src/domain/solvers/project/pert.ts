import type { IterationStep, SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solvePert(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'pert');
  const sd = Math.sqrt(sched.criticalVariance);

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Tiempos Esperados te = (a + 4m + b) / 6 y Holguras',
      descripcion: `Duración esperada del proyecto = ${fmtNum(sched.durTotal)}. Ruta crítica: ${sched.criticalPath.join(' → ')}.`,
      tabla: {
        headers: ['Act.', 'te', 'σ²', 'ES', 'EF', 'LS', 'LF', 'Holgura', 'Crítica'],
        rows: sched.activities.map((a) => ({
          cells: [
            a.nombre,
            fmtNum(a.te),
            fmtNum(a.varT),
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
    {
      titulo: 'Paso 2: Varianza y Desviación Estándar de la Ruta Crítica',
      descripcion: `Suma de varianzas críticas σ² = ${fmtNum(sched.criticalVariance)}.`,
      formula: `σ = √(${fmtNum(sched.criticalVariance)}) = ${fmtNum(sd)}`,
    },
  ];

  return {
    ok: true,
    optimal: sched.durTotal,
    optimalFormatted: `${fmtNum(sched.durTotal)} días`,
    variables: {
      'Ruta Crítica': sched.criticalPath.join(' → '),
      'Duración Esperada': fmtNum(sched.durTotal),
      'Varianza Crítica (σ²)': fmtNum(sched.criticalVariance),
      'Desv. Estándar (σ)': fmtNum(sd),
    },
    iterations: steps,
    diagramData: { kind: 'aon', activities: sched.activities, durTotal: sched.durTotal },
    interpretation: `PERT estima una duración esperada de ${fmtNum(sched.durTotal)} con desviación estándar σ = ${fmtNum(sd)} sobre la ruta crítica ${sched.criticalPath.join(' → ')}.`,
  };
}
