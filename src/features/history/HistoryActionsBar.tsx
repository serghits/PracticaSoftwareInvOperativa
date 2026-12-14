import { Button } from '../../components/ui/Button';

interface HistoryActionsBarProps {
  compareMode: boolean;
  selectedCount: number;
  onToggleCompareMode: () => void;
  onOpenCompare: () => void;
  onClearAll: () => void;
}

export function HistoryActionsBar({
  compareMode,
  selectedCount,
  onToggleCompareMode,
  onOpenCompare,
  onClearAll,
}: HistoryActionsBarProps) {
  return (
    <div className="px-4 py-2.5 border-b border-border flex items-center justify-between gap-2 flex-wrap">
      <Button size="sm" onClick={onToggleCompareMode}>
        <span className="material-symbols-outlined text-[16px]">compare_arrows</span>
        <span>{compareMode ? 'Cancelar comparación' : 'COMPARAR'}</span>
      </Button>

      {compareMode ? (
        <Button size="sm" variant="primary" disabled={selectedCount !== 2} onClick={onOpenCompare}>
          Ver comparación ({selectedCount}/2)
        </Button>
      ) : null}

      <Button size="sm" variant="danger" onClick={onClearAll}>
        <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
        <span>Vaciar historial</span>
      </Button>
    </div>
  );
}
