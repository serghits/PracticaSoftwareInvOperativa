import type { RefObject } from 'react';
import { METHODS } from '../../catalog/methods';
import { Button } from '../../components/ui/Button';
import { useExport } from '../../hooks/useExport';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';

interface ExportBarProps {
  captureRef: RefObject<HTMLDivElement | null>;
}

export function ExportBar({ captureRef }: ExportBarProps) {
  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const currentInput = useMethodStore((s) => s.currentInput);
  const result = useMethodStore((s) => s.result);
  const calculate = useMethodStore((s) => s.calculate);
  const addEntry = useHistoryStore((s) => s.addEntry);
  const items = useHistoryStore((s) => s.items);
  const openInputDialog = useUIStore((s) => s.openInputDialog);
  const showToast = useUIStore((s) => s.showToast);

  const { exporting, downloadPdf, downloadPng } = useExport(captureRef);
  const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;

  const handleSaveNamed = () => {
    const activeResult = result && result.ok ? result : calculate();
    if (!activeResult || !activeResult.ok) return;
    openInputDialog(
      'Guardar ejercicio en historial',
      `Ejercicio ${items.length + 1} - ${meta.short}`,
      (name) => {
        addEntry(meta, currentInput, activeResult, name);
        showToast('Guardado en historial');
      }
    );
  };

  return (
    <div className="flex flex-col md:flex-row flex-wrap gap-2.5 mt-4 no-export">
      <Button onClick={() => window.print()} className="w-full md:w-auto">
        <span className="material-symbols-outlined">print</span>
        <span>Imprimir / guardar PDF</span>
      </Button>

      <Button
        onClick={() => void downloadPdf(meta.short)}
        disabled={exporting !== null}
        className="w-full md:w-auto"
      >
        <span className="material-symbols-outlined">picture_as_pdf</span>
        <span>{exporting === 'pdf' ? 'Generando PDF...' : 'Descargar PDF'}</span>
      </Button>

      <Button
        onClick={() => void downloadPng(meta.short)}
        disabled={exporting !== null}
        className="w-full md:w-auto"
      >
        <span className="material-symbols-outlined">image</span>
        <span>{exporting === 'png' ? 'Generando PNG...' : 'Descargar PNG'}</span>
      </Button>

      <Button onClick={handleSaveNamed} className="w-full md:w-auto">
        <span className="material-symbols-outlined">bookmark</span>
        <span>Guardar en historial</span>
      </Button>
    </div>
  );
}
