import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { useMethodStore } from '../../store/useMethodStore';
import { DiagramView } from '../diagram';
import { ProcedurePanel } from '../procedure/ProcedurePanel';
import { ResultCard } from './ResultCard';

type ResultsTab = 'resumen' | 'procedimiento';

export function OutputColumn() {
  const [activeTab, setActiveTab] = useState<ResultsTab>('resumen');
  const [diagramOpen, setDiagramOpen] = useState(false);
  const result = useMethodStore((state) => state.result);
  const diagramData = result?.diagramData;

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label="Resultados del ejercicio">
      <ResultCard />

      <div className="rounded-lg border border-border bg-surface">
        <div
          className="flex gap-1 border-b border-border px-3 pt-3 no-export"
          role="tablist"
          aria-label="Secciones del resultado"
        >
          <button
            id="results-tab-summary"
            type="button"
            role="tab"
            aria-selected={activeTab === 'resumen'}
            aria-controls="results-panel-summary"
            onClick={() => setActiveTab('resumen')}
            className={`rounded-t-md border border-b-0 px-3 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'resumen'
                ? 'border-border bg-surface-low text-primary-text'
                : 'border-transparent text-text-secondary hover:bg-surface-high'
            }`}
          >
            Resultado
          </button>
          <button
            id="results-tab-procedure"
            type="button"
            role="tab"
            aria-selected={activeTab === 'procedimiento'}
            aria-controls="results-panel-procedure"
            onClick={() => setActiveTab('procedimiento')}
            className={`rounded-t-md border border-b-0 px-3 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'procedimiento'
                ? 'border-border bg-surface-low text-primary-text'
                : 'border-transparent text-text-secondary hover:bg-surface-high'
            }`}
          >
            Procedimiento
          </button>
        </div>

        <div
          id="results-panel-summary"
          role="tabpanel"
          aria-labelledby="results-tab-summary"
          hidden={activeTab !== 'resumen'}
          className="p-4"
        >
          {result?.warnings?.length ? (
            <ul className="mb-3 mt-0 list-disc pl-5 text-sm text-warning">
              {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          ) : null}
          {diagramData ? (
            <button
              type="button"
              onClick={() => setDiagramOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-high px-3 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="material-symbols-outlined text-primary-text">open_in_full</span>
              Ver diagrama
            </button>
          ) : (
            <p className="m-0 text-sm text-text-secondary">Este método no genera un diagrama.</p>
          )}
        </div>

        <div
          id="results-panel-procedure"
          role="tabpanel"
          aria-labelledby="results-tab-procedure"
          hidden={activeTab !== 'procedimiento'}
          className="p-4"
        >
          <ProcedurePanel />
        </div>
      </div>

      {diagramData ? (
        <section className="print-only rounded-lg border border-border bg-surface p-4" aria-hidden="true">
          <h2 className="mb-3 mt-0 text-base font-bold text-text-primary">Diagrama</h2>
          <DiagramView data={diagramData} />
        </section>
      ) : null}

      <div className="no-export">
        <Modal
          open={diagramOpen}
          onClose={() => setDiagramOpen(false)}
          title={
            <>
              <span className="material-symbols-outlined text-primary-text">hub</span>
              Diagrama del método
            </>
          }
        >
          <DiagramView data={diagramData} />
        </Modal>
      </div>
    </section>
  );
}
