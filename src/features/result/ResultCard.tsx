import { useMethodStore } from '../../store/useMethodStore';

export function ResultCard() {
  const result = useMethodStore((s) => s.result);

  if (!result || !result.ok) {
    return (
      <p className="text-text-disabled text-[13px] m-0">
        Sin resultados calculados aún.
      </p>
    );
  }

  const varsEntries = Object.entries(result.variables ?? {});
  const varsStr = varsEntries.map(([k, v]) => `${k} = ${v}`).join(', ');

  return (
    <div className="bg-surface-low border border-success-border rounded-lg p-4">
      <div className="flex items-center gap-2.5 mb-2">
        <span
          className="material-symbols-outlined text-success text-2xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          check_circle
        </span>
        <h3 className="font-display font-bold text-lg text-text-primary m-0 font-mono-tabular">
          Resultado: Z* = {result.optimalFormatted ?? '—'}
        </h3>
      </div>

      {varsStr ? (
        <div className="font-mono text-[13px] text-success mt-1 mb-2 font-mono-tabular">
          {varsStr}
        </div>
      ) : null}

      {result.interpretation ? (
        <p className="text-[13px] text-text-secondary m-0">
          <strong className="text-text-primary">Interpretación:</strong> {result.interpretation}
        </p>
      ) : null}
    </div>
  );
}
