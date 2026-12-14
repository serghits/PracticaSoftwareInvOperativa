import type { NetworkEdgeVisual } from '../../domain/types/method.types';
import { fmtNum } from '../../domain/utils/math';

interface NetworkDiagramProps {
  mode: 'ruta' | 'mst' | 'flujo' | 'tsp';
  nodes: readonly string[];
  edges: readonly NetworkEdgeVisual[];
  origen?: string;
  destino?: string;
  distances?: Record<string, number>;
}

export function NetworkDiagram({
  mode,
  nodes,
  edges,
  origen,
  destino,
  distances,
}: NetworkDiagramProps) {
  const W = 460;
  const H = 260;
  const cx = W / 2;
  const cy = H / 2;
  const r = 95;

  const pos: Record<string, { x: number; y: number }> = {};
  nodes.forEach((n, i) => {
    const ang = (2 * Math.PI * i) / Math.max(1, nodes.length) - Math.PI / 2;
    pos[n] = { x: cx + r * 1.45 * Math.cos(ang), y: cy + r * Math.sin(ang) };
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Diagrama de red y grafo"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {edges.map((e, idx) => {
        const p1 = pos[e.from];
        const p2 = pos[e.to];
        if (!p1 || !p2) return null;
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        const isHi = Boolean(e.highlighted);
        const label =
          mode === 'flujo'
            ? `${fmtNum(e.flow ?? 0)}/${fmtNum(e.cap ?? e.peso)}`
            : fmtNum(e.peso);
        const boxW = mode === 'flujo' ? 38 : 26;

        return (
          <g key={`${e.from}-${e.to}-${idx}`}>
            <line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={isHi ? 'var(--success)' : 'var(--border)'}
              strokeWidth={isHi ? 3 : 1.5}
              strokeDasharray={mode === 'mst' && !isHi ? '4,4' : undefined}
            />
            <rect
              x={mx - boxW / 2}
              y={my - 9}
              width={boxW}
              height={16}
              rx={3}
              fill="var(--bg-base)"
            />
            <text
              x={mx}
              y={my + 3}
              textAnchor="middle"
              fill={isHi ? 'var(--success)' : 'var(--text-secondary)'}
              fontFamily="var(--font-mono)"
              fontSize={10}
            >
              {label}
            </text>
          </g>
        );
      })}

      {nodes.map((n) => {
        const p = pos[n]!;
        let stroke = 'var(--primary-text)';
        let fill = 'var(--surface-high)';
        if (n === origen) {
          stroke = 'var(--diagram-constraint)';
          fill = 'var(--surface-highest)';
        } else if (n === destino) {
          stroke = 'var(--success)';
          fill = 'var(--success-bg)';
        }
        const dVal = distances?.[n];
        const distLbl = dVal !== undefined && Number.isFinite(dVal) ? `d=${fmtNum(dVal)}` : '';

        return (
          <g key={n}>
            <circle cx={p.x} cy={p.y} r={16} fill={fill} stroke={stroke} strokeWidth={2} />
            <text
              x={p.x}
              y={p.y + 4}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontFamily="var(--font-display)"
              fontSize={12}
              fontWeight={700}
            >
              {n}
            </text>
            {distLbl ? (
              <text
                x={p.x}
                y={p.y + 27}
                textAnchor="middle"
                fill="var(--primary-text)"
                fontFamily="var(--font-mono)"
                fontSize={9}
              >
                {distLbl}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
