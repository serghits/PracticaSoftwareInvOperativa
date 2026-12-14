import type { ProjectNodeVisual } from '../../domain/types/method.types';

export function ResourceHistogramDiagram({
  activities,
  durTotal,
}: {
  activities: readonly ProjectNodeVisual[];
  durTotal: number;
}) {
  const W = 460;
  const H = 180;
  const pad = 35;
  const days = Math.max(1, Math.ceil(durTotal));
  const recPerDay = Array.from({ length: days }, (_, t) =>
    activities.filter((a) => t >= a.es && t < a.ef).reduce((s, a) => s + (a.rec || 1), 0)
  );
  const maxR = Math.max(4, ...recPerDay);
  const barW = (W - pad * 2) / days;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Histograma de recursos nivelados"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {recPerDay.map((r, i) => {
        const h = (r / maxR) * (H - pad * 2);
        const x = pad + i * barW;
        const y = H - pad - h;
        return (
          <g key={i}>
            <rect
              x={x + 2}
              y={y}
              width={Math.max(4, barW - 4)}
              height={h}
              fill="var(--diagram-constraint)"
              rx={2}
            />
            <text
              x={x + barW / 2}
              y={y - 4}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize={10}
            >
              {r}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
