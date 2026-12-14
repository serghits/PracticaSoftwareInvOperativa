import type { ProjectNodeVisual } from '../../domain/types/method.types';
import { fmtNum } from '../../domain/utils/math';

interface GanttDiagramProps {
  activities: readonly ProjectNodeVisual[];
  durTotal: number;
}

export function GanttDiagram({ activities, durTotal }: GanttDiagramProps) {
  const W = 460;
  const rowH = 30;
  const padL = 45;
  const padT = 26;
  const H = padT + activities.length * rowH + 20;
  const scale = (W - padL - 28) / Math.max(1, durTotal);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Diagrama de Gantt del proyecto"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {activities.map((a, i) => {
        const y = padT + i * rowH;
        const x = padL + a.es * scale;
        const w = Math.max(6, a.te * scale);
        return (
          <g key={a.nombre}>
            <text
              x={16}
              y={y + 16}
              fill="var(--text-primary)"
              fontFamily="var(--font-mono)"
              fontSize={12}
              fontWeight={600}
            >
              {a.nombre}
            </text>
            <rect
              x={x}
              y={y + 4}
              width={w}
              height={18}
              rx={4}
              fill={a.critica ? 'var(--success-bg)' : 'var(--surface-high)'}
              stroke={a.critica ? 'var(--success)' : 'var(--diagram-constraint)'}
              strokeWidth={1.5}
            />
            <text
              x={x + w + 6}
              y={y + 17}
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize={10}
            >
              {fmtNum(a.es)}–{fmtNum(a.ef)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
