import { Banner } from '../../components/ui/Banner';
import { Table } from '../../components/ui/Table';
import { useMethodStore } from '../../store/useMethodStore';

export function ProcedurePanel() {
  const result = useMethodStore((s) => s.result);
  const isStale = useMethodStore((s) => s.isStale);
  const steps = result?.iterations ?? [];

  return (
    <section id="zonaC" className="bg-surface border border-border rounded-lg p-[18px]">
      <h2 className="font-display font-bold text-base m-0 mb-3.5 text-text-primary flex items-center gap-2">
        <span className="material-symbols-outlined text-primary-text">format_list_numbered</span>
        <span>Procedimiento</span>
      </h2>

      {isStale ? (
        <div className="no-export">
          <Banner variant="warning" icon="warning">
            <span>
              Los datos de entrada cambiaron. Presiona <strong>CALCULAR</strong> para actualizar el
              resultado.
            </span>
          </Banner>
        </div>
      ) : null}

      {steps.length === 0 ? (
        <p className="text-text-disabled text-[13px] m-0">
          Presiona CALCULAR para ver el desarrollo paso a paso.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {steps.map((step, idx) => (
            <div
              key={`${step.titulo}-${idx}`}
              className="pb-4 border-b border-border last:border-b-0 last:pb-0"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="bg-surface-high border border-border text-primary-text font-mono text-[11px] px-1.5 py-0.5 rounded">
                  Paso {idx + 1}
                </span>
                <h3 className="font-display font-semibold text-sm text-text-primary m-0">
                  {step.titulo}
                </h3>
              </div>

              <p className="text-[13px] text-text-secondary m-0 mb-2.5">{step.descripcion}</p>

              {step.formula ? (
                <pre className="bg-surface-low border border-border rounded-md px-3 py-2 font-mono text-xs text-primary-text mb-2.5 overflow-x-auto whitespace-pre-wrap">
                  {step.formula}
                </pre>
              ) : null}

              {step.tabla ? <Table table={step.tabla} /> : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
