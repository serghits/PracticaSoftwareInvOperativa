import { fmtNum } from '../../domain/utils/math';

interface TransportDiagramProps {
  costos: readonly (readonly number[])[];
  alloc: readonly (readonly number[])[];
}

export function TransportDiagram({ costos, alloc }: TransportDiagramProps) {
  const rows = costos.length;
  const cols = costos[0]?.length ?? 0;
  const cellW = 74;
  const cellH = 44;
  const padX = 56;
  const padY = 38;
  const W = padX + cols * cellW + 24;
  const H = padY + rows * cellH + 24;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Matriz visual de asignación de transporte"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {Array.from({ length: cols }, (_, j) => (
        <text
          key={`hdr-${j}`}
          x={padX + j * cellW + 30}
          y={24}
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize={12}
        >
          D{j + 1}
        </text>
      ))}

      {Array.from({ length: rows }, (_, i) => (
        <g key={`row-${i}`}>
          <text
            x={20}
            y={padY + i * cellH + 26}
            fill="var(--text-secondary)"
            fontFamily="var(--font-mono)"
            fontSize={12}
          >
            O{i + 1}
          </text>
          {Array.from({ length: cols }, (_, j) => {
            const val = alloc[i]?.[j] ?? 0;
            const cost = costos[i]?.[j] ?? 0;
            const x = padX + j * cellW;
            const y = padY + i * cellH;
            const active = val > 1e-6;
            return (
              <g key={`cell-${i}-${j}`}>
                <rect
                  x={x}
                  y={y}
                  width={cellW - 4}
                  height={cellH - 4}
                  rx={4}
                  fill={active ? 'var(--success-bg)' : 'var(--surface-high)'}
                  stroke={active ? 'var(--success-border)' : 'var(--border)'}
                  strokeWidth={1.5}
                />
                <text
                  x={x + 8}
                  y={y + 16}
                  fill="var(--text-disabled)"
                  fontFamily="var(--font-mono)"
                  fontSize={10}
                >
                  ${fmtNum(cost)}
                </text>
                <text
                  x={x + 36}
                  y={y + 30}
                  textAnchor="middle"
                  fill={active ? 'var(--success)' : 'var(--text-disabled)'}
                  fontFamily="var(--font-mono)"
                  fontSize={13}
                  fontWeight={700}
                >
                  {active ? fmtNum(val) : '0'}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
