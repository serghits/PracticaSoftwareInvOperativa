import { useState, type RefObject } from 'react';
import { METHODS } from '../../catalog/methods';
import { Button } from '../../components/ui/Button';
import { useExport } from '../../hooks/useExport';
import { useMethodStore } from '../../store/useMethodStore';
import { DiagramView } from '../diagram';
import { ProcedurePanel } from '../procedure/ProcedurePanel';
import { ResultCard } from './ResultCard';

type ResultsTab = 'diagrama' | 'procedimiento';

interface OutputColumnProps {
  captureRef: RefObject<HTMLDivElement | null>;
}

export function OutputColumn({ captureRef }: OutputColumnProps) {
  const result = useMethodStore((state) => state.result);
  const methodId = useMethodStore((state) => state.currentMethodId);
  const [tabSelection, setTabSelection] = useState<{ methodId: number; tab: ResultsTab }>({
    methodId,
    tab: 'diagrama',
  });
  const activeTab = tabSelection.methodId === methodId ? tabSelection.tab : 'diagrama';
  const diagramData = result?.diagramData;
  const { exporting, downloadPdf, downloadPng } = useExport(captureRef);
  const meta = METHODS.find((method) => method.id === methodId) ?? METHODS[0]!;

  const selectTab = (tab: ResultsTab) => setTabSelection({ methodId, tab });

  const tabClass = (tab: ResultsTab) =>
    `rounded-t-md border border-b-0 px-3 py-2 text-sm font-semibold transition-colors ${
      activeTab === tab
        ? 'border-border bg-surface-low text-primary-text'
        : 'border-transparent text-text-secondary hover:bg-surface-high'
    }`;

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label="Resultados del ejercicio">
      <ResultCard />
      {result?.warnings?.length ? (
        <ul className="m-0 list-disc rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 pl-8 text-sm text-warning">
          {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
        </ul>
      ) : null}

      <div className="rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-1 border-b border-border px-3 pt-3 no-export" role="tablist" aria-label="Secciones del resultado">
          <button id="results-tab-diagram" type="button" role="tab" aria-selected={activeTab === 'diagrama'} aria-controls="results-panel-diagram" onClick={() => selectTab('diagrama')} className={tabClass('diagrama')}>Diagrama</button>
          <button id="results-tab-procedure" type="button" role="tab" aria-selected={activeTab === 'procedimiento'} aria-controls="results-panel-procedure" onClick={() => selectTab('procedimiento')} className={tabClass('procedimiento')}>Procedimiento</button>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2 pb-2 pl-2">
            <Button onClick={() => void downloadPdf(meta.short)} disabled={exporting !== null} className="h-9 px-3 text-xs">
              <span className="material-symbols-outlined">picture_as_pdf</span>
              <span>{exporting === 'pdf' ? 'Generando PDF...' : 'Descargar PDF'}</span>
            </Button>
            <Button onClick={() => void downloadPng(meta.short)} disabled={exporting !== null} className="h-9 px-3 text-xs">
              <span className="material-symbols-outlined">image</span>
              <span>{exporting === 'png' ? 'Generando PNG...' : 'Descargar PNG'}</span>
            </Button>
          </div>
        </div>

        <div id="results-panel-diagram" role="tabpanel" aria-labelledby="results-tab-diagram" hidden={activeTab !== 'diagrama'} className="p-4">
          {diagramData ? <DiagramView data={diagramData} /> : <p className="m-0 text-sm text-text-secondary">Este método no genera un diagrama.</p>}
        </div>
        <div id="results-panel-procedure" role="tabpanel" aria-labelledby="results-tab-procedure" hidden={activeTab !== 'procedimiento'} className="p-4">
          <ProcedurePanel />
        </div>
      </div>

      {diagramData ? <section className="print-only rounded-lg border border-border bg-surface p-4" aria-hidden="true"><h2 className="mb-3 mt-0 text-base font-bold text-text-primary">Diagrama</h2><DiagramView data={diagramData} /></section> : null}
    </section>
  );
}
