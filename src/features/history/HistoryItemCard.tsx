import { Button } from '../../components/ui/Button';
import type { HistoryEntry } from '../../store/useHistoryStore';

interface HistoryItemCardProps {
  entry: HistoryEntry;
  compareMode: boolean;
  selectedForCompare: boolean;
  onToggleCompare: () => void;
  onLoad: () => void;
  onRename: () => void;
  onPdf: () => void;
  onPng: () => void;
  onDelete: () => void;
}

export function HistoryItemCard({
  entry,
  compareMode,
  selectedForCompare,
  onToggleCompare,
  onLoad,
  onRename,
  onPdf,
  onPng,
  onDelete,
}: HistoryItemCardProps) {
  return (
    <div
      className={`bg-surface border rounded-lg p-3 flex flex-col gap-2 ${
        selectedForCompare ? 'border-accent ring-1 ring-accent' : 'border-border'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {compareMode ? (
            <input
              type="checkbox"
              checked={selectedForCompare}
              onChange={onToggleCompare}
              aria-label={`Seleccionar ${entry.nombre} para comparar`}
              className="w-4 h-4 accent-accent shrink-0"
            />
          ) : null}
          <span className="font-bold text-sm text-text-primary break-words">{entry.nombre}</span>
        </div>
        <Button size="icon" onClick={onRename} title="Renombrar" aria-label={`Renombrar ${entry.nombre}`}>
          <span className="material-symbols-outlined text-[16px]">edit</span>
        </Button>
      </div>

      <div className="text-[11px] text-text-disabled font-mono">
        {entry.metodoId}. {entry.metodoNombre} · {entry.fecha}
      </div>

      <div className="text-xs text-success font-mono bg-surface-low px-2 py-1.5 rounded border border-border">
        Z* = {entry.resultado.valor}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" onClick={onLoad}>
          Ver
        </Button>
        <Button size="sm" onClick={onPdf}>
          PDF
        </Button>
        <Button size="sm" onClick={onPng}>
          PNG
        </Button>
        <Button size="sm" variant="danger" onClick={onDelete}>
          Eliminar
        </Button>
      </div>
    </div>
  );
}
