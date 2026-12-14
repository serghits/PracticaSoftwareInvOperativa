import type { IterationStep, SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum, normalCdf } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solveRevisionPert(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'pert');
  const sd = Math.sqrt(sched.criticalVariance);
  const tObj = input.fechaObjetivo || sched.durTotal;
  const z = sd > 1e-6 ? (tObj - sched.durTotal) / sd : tObj >= sched.durTotal ? 3 : -3;
  const probPct = Math.round(normalCdf(z) * 1000) / 10;

  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Cálculo PERT de Media y Desviación Crítica',
      descripcion: `Duración esperada μ = ${fmtNum(sched.durTotal)}, desviación estándar σ = ${fmtNum(sd)}.`,
      tabla: {
        headers: ['Act.', 'te', 'σ²', 'Holgura', 'Crítica'],
        rows: sched.activities.map((a) => ({
          cells: [a.nombre, fmtNum(a.te), fmtNum(a.varT), fmtNum(a.holgura), a.critica ? 'Sí' : 'No'],
          highlight: a.critica ? 'optimal' : 'normal',
        })),
      },
    },
    {
      titulo: 'Paso 2: Estandarización Normal Z y Probabilidad de Cumplimiento',
      descripcion: `Evaluación para fecha objetivo T_obj = ${fmtNum(tObj)}.`,
      formula: `Z = (T_obj - μ) / σ = (${fmtNum(tObj)} - ${fmtNum(sched.durTotal)}) / ${fmtNum(sd)} = ${fmtNum(z)}\nP(T ≤ ${fmtNum(tObj)}) = Φ(${fmtNum(z)}) = ${probPct}%`,
    },
  ];

  return {
    ok: true,
    optimal: probPct,
    optimalFormatted: `${probPct}%`,
    variables: {
      'Duración Esperada (μ)': fmtNum(sched.durTotal),
      'Desv. Estándar (σ)': fmtNum(sd),
      'Valor Z': fmtNum(z),
      'Probabilidad P(T ≤ T_obj)': `${probPct}%`,
    },
    iterations: steps,
    diagramData: { kind: 'aon', activities: sched.activities, durTotal: sched.durTotal },
    interpretation: `La probabilidad de concluir en ≤ ${fmtNum(tObj)} unidades es de ${probPct}% (Z = ${fmtNum(z)}).`,
  };
}
