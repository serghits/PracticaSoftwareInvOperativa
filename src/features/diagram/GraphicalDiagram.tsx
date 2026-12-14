import type { GraphicalConstraintLine, GraphicalPoint } from '../../domain/types/method.types';
import { fmtNum } from '../../domain/utils/math';

interface GraphicalDiagramProps {
  z: readonly [number, number];
  constraints: readonly GraphicalConstraintLine[];
  vertices: readonly GraphicalPoint[];
  optimal: GraphicalPoint;
}

export function GraphicalDiagram({ z, constraints, vertices, optimal }: GraphicalDiagramProps) {
  const W = 460;
  const H = 320;
  const pad = 42;

  const maxX = Math.max(
    8,
    ...vertices.map((p) => p.x * 1.25),
    ...constraints.map((r) => (r.a > 0 ? r.rhs / r.a : 0))
  );
  const maxY = Math.max(
    8,
    ...vertices.map((p) => p.y * 1.25),
    ...constraints.map((r) => (r.b > 0 ? r.rhs / r.b : 0))
  );

  const sx = (x: number) => pad + (x / maxX) * (W - pad * 2);
  const sy = (y: number) => H - pad - (y / maxY) * (H - pad * 2);

  const polyPoints = vertices.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label="Diagrama de región factible del método gráfico"
      className="max-w-full h-auto block rounded-md bg-surface-low"
    >
      {[1, 2, 3, 4].map((i) => {
        const gx = pad + (i / 4) * (W - pad * 2);
        const gy = H - pad - (i / 4) * (H - pad * 2);
        return (
          <g key={i}>
            <line x1={gx} y1={16} x2={gx} y2={H - pad} stroke="var(--surface-high)" strokeWidth={1} />
            <line x1={pad} y1={gy} x2={W - 16} y2={gy} stroke="var(--surface-high)" strokeWidth={1} />
          </g>
        );
      })}

      <line x1={pad} y1={H - pad} x2={W - 16} y2={H - pad} stroke="var(--text-disabled)" strokeWidth={1.5} />
      <line x1={pad} y1={H - pad} x2={pad} y2={16} stroke="var(--text-disabled)" strokeWidth={1.5} />

      <polygon
        points={polyPoints}
        fill="rgba(16, 185, 129, 0.2)"
        stroke="var(--success-border)"
        strokeWidth={1.5}
      />

      {constraints.map((r, idx) => {
        let x1 = 0;
        let y1 = 0;
        let x2 = 0;
        let y2 = 0;
        if (Math.abs(r.b) > 1e-6 && Math.abs(r.a) > 1e-6) {
          x1 = 0;
          y1 = r.rhs / r.b;
          x2 = r.rhs / r.a;
          y2 = 0;
        } else if (Math.abs(r.a) > 1e-6) {
          x1 = r.rhs / r.a;
          y1 = 0;
          x2 = r.rhs / r.a;
          y2 = maxY;
        } else if (Math.abs(r.b) > 1e-6) {
          x1 = 0;
          y1 = r.rhs / r.b;
          x2 = maxX;
          y2 = r.rhs / r.b;
        }
        const lx = sx((x1 + x2) / 2);
        const ly = sy((y1 + y2) / 2);
        return (
          <g key={idx}>
            <line
              x1={sx(x1)}
              y1={sy(y1)}
              x2={sx(x2)}
              y2={sy(y2)}
              stroke="var(--diagram-constraint)"
              strokeWidth={2}
            />
            <text
              x={lx + 4}
              y={ly - 4}
              fill="var(--primary-text)"
              fontFamily="var(--font-mono)"
              fontSize={10}
            >
              R{idx + 1}
            </text>
          </g>
        );
      })}

      {Math.abs(z[1]) > 1e-6 ? (
        <line
          x1={sx(0)}
          y1={sy(optimal.z / z[1])}
          x2={sx(Math.abs(z[0]) > 1e-6 ? optimal.z / z[0] : maxX)}
          y2={sy(0)}
          stroke="var(--diagram-objective)"
          strokeWidth={2}
          strokeDasharray="6,4"
        />
      ) : null}

      {vertices.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill="var(--text-secondary)" />
      ))}

      <circle
        cx={sx(optimal.x)}
        cy={sy(optimal.y)}
        r={7}
        fill="var(--success)"
        stroke="var(--success-bg)"
        strokeWidth={2}
      />
      <text
        x={sx(optimal.x) + 10}
        y={sy(optimal.y) - 8}
        fill="var(--success)"
        fontFamily="var(--font-mono)"
        fontSize={12}
        fontWeight={600}
      >
        ({fmtNum(optimal.x)}, {fmtNum(optimal.y)})
      </text>
      <text x={W - 28} y={H - pad + 18} fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize={11}>
        x₁
      </text>
      <text x={pad - 18} y={24} fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize={11}>
        x₂
      </text>
    </svg>
  );
}
