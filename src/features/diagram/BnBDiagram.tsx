import type { BnBNodeVisual } from '../../domain/types/method.types';
import { fmtNum } from '../../domain/utils/math';

interface BnBDiagramProps {
  nodes: readonly BnBNodeVisual[];
}

export function BnBDiagram({ nodes }: BnBDiagramProps) {
  const W = 520;
  const maxDepth = Math.max(1, ...nodes.map((n) => n.depth));
  const H = Math.max(220, 60 + maxDepth * 68);

  const byDepth: Record<number, BnBNodeVisual[]> = {};
  nodes.forEach((n) => {
    (byDepth[n.depth] ??= []).push(n);
  });

  const pos: Record<string, { x: number; y: number }> = {};
  Object.entries(byDepth).forEach(([depStr, arr]) => {
    const dep = Number(depStr);
    arr.forEach((n, idx) => {
      pos[n.id] = { x: ((idx + 1) / (arr.length + 1)) * W, y: 36 + dep * 66 };
    });
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Árbol de ramificación y acotamiento"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {nodes
        .filter((n) => n.parentId && pos[n.parentId] && pos[n.id])
        .map((n) => {
          const p = pos[n.parentId!]!;
          const c = pos[n.id]!;
          return (
            <g key={`edge-${n.id}`}>
              <line x1={p.x} y1={p.y + 18} x2={c.x} y2={c.y - 18} stroke="var(--text-disabled)" strokeWidth={1.5} />
              <text
                x={(p.x + c.x) / 2}
                y={(p.y + c.y) / 2 - 2}
                textAnchor="middle"
                fill="var(--primary-text)"
                fontFamily="var(--font-mono)"
                fontSize={9}
              >
                {n.branchLabel}
              </text>
            </g>
          );
        })}

      {nodes.map((n) => {
        const p = pos[n.id];
        if (!p) return null;
        const fill =
          n.status === 'integer'
            ? 'var(--success-bg)'
            : n.status === 'infeasible'
              ? 'var(--error-bg)'
              : n.status === 'pruned'
                ? 'var(--surface-highest)'
                : 'var(--surface-high)';
        const stroke = n.isIncumbent
          ? 'var(--success)'
          : n.status === 'integer'
            ? 'var(--success-border)'
            : n.status === 'infeasible'
              ? 'var(--error)'
              : 'var(--diagram-constraint)';

        return (
          <g key={n.id}>
            <rect
              x={p.x - 46}
              y={p.y - 18}
              width={92}
              height={36}
              rx={6}
              fill={fill}
              stroke={stroke}
              strokeWidth={n.isIncumbent ? 2.5 : 1.5}
            />
            <text
              x={p.x}
              y={p.y - 3}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontFamily="var(--font-display)"
              fontSize={11}
              fontWeight={700}
            >
              {n.id}
              {n.isIncumbent ? ' ★' : ''}
            </text>
            <text
              x={p.x}
              y={p.y + 11}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize={9}
            >
              {n.x !== null ? `(${fmtNum(n.x)},${fmtNum(n.y)}) Z=${fmtNum(n.z)}` : 'Infactible'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
