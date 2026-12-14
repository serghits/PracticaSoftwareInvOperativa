import { Bookmark } from 'lucide-react';
import { CATEGORIES } from '../../catalog/categories';
import { METHODS } from '../../catalog/methods';
import { Button } from '../../components/ui/Button';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';

export function MethodHeader() {
  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const loadExample = useMethodStore((s) => s.loadExample);
  const clearInputs = useMethodStore((s) => s.clearInputs);
  const currentInput = useMethodStore((s) => s.currentInput);
  const calculate = useMethodStore((s) => s.calculate);
  const result = useMethodStore((s) => s.result);
  const isStale = useMethodStore((s) => s.isStale);
  const addEntry = useHistoryStore((s) => s.addEntry);
  const historyItems = useHistoryStore((s) => s.items);
  const openInputDialog = useUIStore((s) => s.openInputDialog);
  const showToast = useUIStore((s) => s.showToast);

  const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;
  const cat = CATEGORIES.find((c) => c.id === meta.catId);

  const handleLoadExample = () => {
    loadExample();
    showToast('Ejemplo restaurado');
  };

  const handleCalculate = () => {
    const result = calculate();
    if (result?.ok) {
      showToast('Cálculo completado');
    }
  };

  const handleSaveToHistory = () => {
    const activeResult = result?.ok && !isStale ? result : calculate();
    if (!activeResult?.ok) return;
    openInputDialog(
      'Guardar ejercicio en historial',
      `Ejercicio ${historyItems.length + 1} - ${meta.short}`,
      (name) => {
        addEntry(meta, currentInput, activeResult, name);
        showToast('Guardado en historial');
      }
    );
  };

  return (
    <section className="method-heading bg-surface border border-border rounded-lg px-5 py-4 mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="method-copy flex-1 min-w-0">
        <div className="text-xs font-semibold text-primary-text mb-1.5">
          {cat?.name ?? 'Investigación Operativa'}
        </div>
        <h1 className="method-name font-display font-bold text-2xl leading-tight m-0 text-text-primary text-balance">
          {meta.id}. {meta.name}
        </h1>
        <p className="method-description mt-1.5 mb-0 text-text-secondary text-sm max-w-[72ch]">{meta.desc}</p>
      </div>

      <div className="method-actions flex items-center gap-2 flex-wrap no-export">
        <Button variant="primary" onClick={handleCalculate} className="h-11 px-5 text-sm">
          <span className="material-symbols-outlined">play_arrow</span>
          <span>CALCULAR</span>
        </Button>
        <Button onClick={handleSaveToHistory} aria-label="Guardar en historial" title="Guardar en historial" className="h-11 w-11 rounded-lg p-0">
          <Bookmark size={22} strokeWidth={2.5} aria-hidden="true" />
        </Button>
        <Button size="sm" onClick={handleLoadExample}>
          <span className="material-symbols-outlined text-[16px]">science</span>
          <span>Cargar ejemplo</span>
        </Button>
        <Button size="sm" onClick={clearInputs}>
          <span className="material-symbols-outlined text-[16px]">ink_eraser</span>
          <span>Limpiar</span>
        </Button>
      </div>
    </section>
  );
}
