export function CrashingDiagram({
  points,
}: {
  points: ReadonlyArray<{ duration: number; cost: number; label: string }>;
}) {
  const W = 460;
  const H = 180;
  const pad = 42;
  const minD = Math.min(...points.map((p) => p.duration));
  const maxD = Math.max(minD + 1, ...points.map((p) => p.duration));
  const maxC = Math.max(100, ...points.map((p) => p.cost));

  const sx = (d: number) => pad + ((d - minD) / (maxD - minD)) * (W - pad * 2);
  const sy = (c: number) => H - pad - (c / maxC) * (H - pad * 2);
  const poly = points.map((p) => `${sx(p.duration).toFixed(1)},${sy(p.cost).toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Curva costo-duración de compresión (Crashing)"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      <line x1={pad} y1={H - pad} x2={W - 20} y2={H - pad} stroke="var(--text-disabled)" strokeWidth={1.5} />
      <line x1={pad} y1={H - pad} x2={pad} y2={20} stroke="var(--text-disabled)" strokeWidth={1.5} />
      <polyline points={poly} fill="none" stroke="var(--success)" strokeWidth={2.5} />
      {points.map((p, i) => (
        <g key={i}>
          <circle
            cx={sx(p.duration)}
            cy={sy(p.cost)}
            r={5}
            fill={i === points.length - 1 ? 'var(--diagram-objective)' : 'var(--success)'}
          />
          <text
            x={sx(p.duration)}
            y={sy(p.cost) - 9}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize={9}
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
