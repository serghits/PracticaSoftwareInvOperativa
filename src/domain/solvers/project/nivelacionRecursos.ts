import type { IterationStep, ProjectNodeVisual, SolverResult } from '../../types/method.types';
import type { ProjectInput } from '../../types/project.types';
import { fmtNum } from '../../utils/math';
import { evaluateProjectSchedule } from './projectCore';

function computePeak(acts: readonly ProjectNodeVisual[], days: number): number {
  let maxR = 0;
  for (let t = 0; t < days; t++) {
    const load = acts
      .filter((a) => t >= a.es && t < a.ef)
      .reduce((s, a) => s + (a.rec || 1), 0);
    if (load > maxR) maxR = load;
  }
  return maxR;
}

export function solveNivelacionRecursos(input: ProjectInput): SolverResult {
  const sched = evaluateProjectSchedule(input, 'cpm');
  const days = Math.max(1, Math.ceil(sched.durTotal));
  const leveled: ProjectNodeVisual[] = sched.activities.map((a) => ({ ...a }));
  const peakBefore = computePeak(leveled, days);

  // Greedy shift of non-critical activities within available float [es, es + holgura]
  const shifts: string[] = [];
  for (const act of leveled) {
    if (act.critica || act.holgura < 1) continue;
    const origEs = act.es;
    let bestStart = origEs;
    let bestPeak = computePeak(leveled, days);
    const maxShift = Math.floor(act.holgura);

    for (let s = 0; s <= maxShift; s++) {
      act.es = origEs + s;
      act.ef = act.es + act.te;
      const candPeak = computePeak(leveled, days);
      if (candPeak < bestPeak) {
        bestPeak = candPeak;
        bestStart = act.es;
      }
    }
    act.es = bestStart;
    act.ef = bestStart + act.te;
    if (bestStart > origEs) {
      shifts.push(`${act.nombre}: ${fmtNum(origEs)} → ${fmtNum(bestStart)} (+${fmtNum(bestStart - origEs)}d)`);
    }
  }

  const peakAfter = computePeak(leveled, days);
  const steps: IterationStep[] = [
    {
      titulo: 'Paso 1: Demanda Inicial vs. Nivelación dentro de Holguras',
      descripcion: `Pico inicial = ${fmtNum(peakBefore)} rec/día; pico nivelado = ${fmtNum(peakAfter)} rec/día sin extender la duración (${fmtNum(sched.durTotal)}).`,
      formula: shifts.length ? `Desplazamientos aplicados: ${shifts.join(' | ')}` : 'El perfil ya estaba nivelado.',
      tabla: {
        headers: ['Actividad', 'Inicio Nivelado', 'Fin Nivelado', 'Holgura Usada', 'Rec/día'],
        rows: leveled.map((a) => ({
          cells: [a.nombre, fmtNum(a.es), fmtNum(a.ef), fmtNum(a.es - (sched.activities.find((x) => x.nombre === a.nombre)?.es ?? a.es)), fmtNum(a.rec)],
          highlight: a.critica ? 'optimal' : 'normal',
        })),
      },
    },
  ];

  return {
    ok: true,
    optimal: peakAfter,
    optimalFormatted: `${fmtNum(peakAfter)} rec/día`,
    variables: {
      'Pico Inicial': fmtNum(peakBefore),
      'Pico Nivelado': fmtNum(peakAfter),
      'Duración Proyecto': fmtNum(sched.durTotal),
    },
    iterations: steps,
    diagramData: { kind: 'histograma', activities: leveled, durTotal: sched.durTotal },
    interpretation: `Nivelación de recursos redujo/mantuvo el pico diario de ${fmtNum(peakBefore)} a ${fmtNum(peakAfter)} manteniendo la duración en ${fmtNum(sched.durTotal)}.`,
  };
}
