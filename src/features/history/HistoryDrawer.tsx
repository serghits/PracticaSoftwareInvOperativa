import { Drawer } from '../../components/ui/Drawer';
import { useExport } from '../../hooks/useExport';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';
import { HistoryActionsBar } from './HistoryActionsBar';
import { HistoryFilters } from './HistoryFilters';
import { HistoryItemCard } from './HistoryItemCard';

export function HistoryDrawer() {
  const open = useUIStore((s) => s.historyDrawerOpen);
  const setOpen = useUIStore((s) => s.setHistoryDrawerOpen);
  const setCompareModalOpen = useUIStore((s) => s.setCompareModalOpen);
  const openConfirmDialog = useUIStore((s) => s.openConfirmDialog);
  const openInputDialog = useUIStore((s) => s.openInputDialog);
  const showToast = useUIStore((s) => s.showToast);

  const items = useHistoryStore((s) => s.items);
  const searchQuery = useHistoryStore((s) => s.searchQuery);
  const filterCategory = useHistoryStore((s) => s.filterCategory);
  const filterMethodId = useHistoryStore((s) => s.filterMethodId);
  const compareMode = useHistoryStore((s) => s.compareMode);
  const compareSelectedIds = useHistoryStore((s) => s.compareSelectedIds);
  const setSearchQuery = useHistoryStore((s) => s.setSearchQuery);
  const setFilterCategory = useHistoryStore((s) => s.setFilterCategory);
  const setFilterMethodId = useHistoryStore((s) => s.setFilterMethodId);
  const toggleCompareMode = useHistoryStore((s) => s.toggleCompareMode);
  const toggleSelectCompare = useHistoryStore((s) => s.toggleSelectCompare);
  const renameEntry = useHistoryStore((s) => s.renameEntry);
  const removeEntry = useHistoryStore((s) => s.removeEntry);
  const clearAll = useHistoryStore((s) => s.clearAll);

  const selectMethod = useMethodStore((s) => s.selectMethod);
  const { downloadPdf, downloadPng } = useExport();

  const q = searchQuery.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (q && !item.nombre.toLowerCase().includes(q) && !item.metodoNombre.toLowerCase().includes(q)) {
      return false;
    }
    if (filterCategory && item.categoria !== filterCategory) return false;
    if (filterMethodId && String(item.metodoId) !== filterMethodId) return false;
    return true;
  });

  const handleOpenCompare = () => {
    if (compareSelectedIds.length !== 2) return;
    const first = items.find((h) => h.id === compareSelectedIds[0]);
    const second = items.find((h) => h.id === compareSelectedIds[1]);
    if (!first || !second || first.metodoId !== second.metodoId) {
      showToast('Solo se pueden comparar ejercicios del mismo método.');
      return;
    }
    setCompareModalOpen(true);
  };

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      ariaLabel="Historial de ejercicios"
      title={
        <>
          <span className="material-symbols-outlined text-primary-text">history</span>
          <span>Historial</span>
        </>
      }
    >
      <HistoryFilters
        searchQuery={searchQuery}
        filterCategory={filterCategory}
        filterMethodId={filterMethodId}
        onChangeSearch={setSearchQuery}
        onChangeCategory={setFilterCategory}
        onChangeMethodId={setFilterMethodId}
      />

      <HistoryActionsBar
        compareMode={compareMode}
        selectedCount={compareSelectedIds.length}
        onToggleCompareMode={toggleCompareMode}
        onOpenCompare={handleOpenCompare}
        onClearAll={() =>
          openConfirmDialog(
            'Vaciar historial',
            '¿Seguro que deseas eliminar todos los ejercicios guardados?',
            () => {
              clearAll();
              showToast('Historial vaciado');
            }
          )
        }
      />

      <div className="flex-1 overflow-y-auto px-4 py-3.5 flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <p className="text-text-disabled text-center py-6 m-0">
            No hay ejercicios guardados aún.
          </p>
        ) : (
          filtered.map((item) => (
            <HistoryItemCard
              key={item.id}
              entry={item}
              compareMode={compareMode}
              selectedForCompare={compareSelectedIds.includes(item.id)}
              onToggleCompare={() => {
                if (toggleSelectCompare(item.id) === 'limit') {
                  showToast('Solo puedes seleccionar 2 ejercicios para comparar.');
                }
              }}
              onLoad={() => {
                selectMethod(item.metodoId, item.datosEntrada, {
                  ok: true,
                  optimalFormatted: item.resultado.valor,
                  variables: item.resultado.variables,
                  interpretation: item.resultado.interpretacion,
                  iterations: item.pasos,
                  diagramData: item.diagramData,
                });
                setOpen(false);
              }}
              onRename={() =>
                openInputDialog('Renombrar ejercicio', item.nombre, (val) => renameEntry(item.id, val))
              }
              onPdf={() => void downloadPdf(item.metodoNombre, item)}
              onPng={() => void downloadPng(item.metodoNombre, item)}
              onDelete={() =>
                openConfirmDialog(
                  'Eliminar ejercicio',
                  '¿Seguro que deseas eliminar este ejercicio del historial?',
                  () => removeEntry(item.id)
                )
              }
            />
          ))
        )}
      </div>
    </Drawer>
  );
}
