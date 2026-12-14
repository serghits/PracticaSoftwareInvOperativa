import type { ProjectNodeVisual } from '../../domain/types/method.types';
import { fmtNum } from '../../domain/utils/math';

export function AonDiagram({ activities }: { activities: readonly ProjectNodeVisual[] }) {
  const W = 460;
  const H = 180;
  const stepX = (W - 60) / Math.max(1, activities.length);
  const pos: Record<string, { x: number; y: number }> = {};
  activities.forEach((a, i) => {
    pos[a.nombre] = { x: 40 + i * stepX, y: i % 2 === 0 ? 60 : 120 };
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Red de actividades AON"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {activities.flatMap((a) =>
        a.preds.map((p) => {
          const pPos = pos[p];
          const aPos = pos[a.nombre];
          if (!pPos || !aPos) return null;
          return (
            <line
              key={`${p}-${a.nombre}`}
              x1={pPos.x}
              y1={pPos.y}
              x2={aPos.x}
              y2={aPos.y}
              stroke={a.critica ? 'var(--success)' : 'var(--border)'}
              strokeWidth={a.critica ? 2.5 : 1.5}
            />
          );
        })
      )}
      {activities.map((a) => {
        const p = pos[a.nombre]!;
        return (
          <g key={a.nombre}>
            <rect
              x={p.x - 22}
              y={p.y - 18}
              width={44}
              height={36}
              rx={6}
              fill={a.critica ? 'var(--success-bg)' : 'var(--surface-high)'}
              stroke={a.critica ? 'var(--success)' : 'var(--diagram-constraint)'}
              strokeWidth={2}
            />
            <text
              x={p.x}
              y={p.y - 1}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontFamily="var(--font-display)"
              fontSize={12}
              fontWeight={700}
            >
              {a.nombre}
            </text>
            <text
              x={p.x}
              y={p.y + 12}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize={10}
            >
              t={fmtNum(a.te)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
