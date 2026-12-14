import type { IterationStep, SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

export function solveCrashing(input: ProjectInput): SolverResult {
  const durMap: Record<string, number> = {};
  input.actividades.forEach((a) => {
    durMap[a.nombre] = a.dur;
  });

  const initSched = evaluateProjectSchedule(input, 'cpm', durMap);
  const targetRed = Math.max(1, Math.round(input.reduccionObjetivo || 1));
  let totalCrashCost = 0;
  let reducedDays = 0;

  const points: Array<{ duration: number; cost: number; label: string }> = [
    { duration: initSched.durTotal, cost: 0, label: `Normal (${fmtNum(initSched.durTotal)}d)` },
  ];
  const rows: Array<{ cells: string[]; highlight?: 'optimal' | 'normal' }> = [];

  for (let step = 1; step <= targetRed; step++) {
    const curSched = evaluateProjectSchedule(input, 'cpm', durMap);
    const candidates = curSched.activities.filter(
      (a) => a.critica && (durMap[a.nombre] ?? a.raw.dur) > a.raw.crashDur
    );
    if (candidates.length === 0) break;

    candidates.sort((x, y) => x.raw.crashCosto - y.raw.crashCosto);
    const chosen = candidates[0]!;
    durMap[chosen.nombre] = (durMap[chosen.nombre] ?? chosen.raw.dur) - 1;
    totalCrashCost += chosen.raw.crashCosto;
    reducedDays++;

    const nextSched = evaluateProjectSchedule(input, 'cpm', durMap);
    points.push({
      duration: nextSched.durTotal,
      cost: totalCrashCost,
      label: `-${reducedDays}d`,
    });
    rows.push({
      cells: [
        `Paso ${step}`,
        chosen.nombre,
        fmtNum(chosen.raw.crashCosto),
        fmtNum(nextSched.durTotal),
        fmtNum(totalCrashCost),
      ],
      highlight: step === targetRed ? 'optimal' : 'normal',
    });
  }

  const finalSched = evaluateProjectSchedule(input, 'cpm', durMap);
  const steps: IterationStep[] = [
    {
      titulo: 'Compresión Marginal de Actividades Críticas (Crashing)',
      descripcion: `Se comprimió el proyecto de ${fmtNum(initSched.durTotal)} a ${fmtNum(finalSched.durTotal)} días (-${reducedDays} días).`,
      tabla: {
        headers: ['Paso', 'Act. Comprimida', 'Costo Marginal', 'Nueva Duración', 'Costo Acumulado'],
        rows,
      },
    },
  ];

  return {
    ok: true,
    optimal: totalCrashCost,
    optimalFormatted: `$${fmtNum(totalCrashCost)}`,
    variables: {
      'Duración Normal': fmtNum(initSched.durTotal),
      'Duración Comprimida': fmtNum(finalSched.durTotal),
      'Días Reducidos': reducedDays,
      'Costo de Compresión': fmtNum(totalCrashCost),
    },
    iterations: steps,
    diagramData: { kind: 'crashing', points },
    interpretation: `Crashing redujo la duración en ${reducedDays} día(s) (de ${fmtNum(initSched.durTotal)} a ${fmtNum(finalSched.durTotal)}) con un costo adicional mínimo de ${fmtNum(totalCrashCost)}.`,
  };
}
