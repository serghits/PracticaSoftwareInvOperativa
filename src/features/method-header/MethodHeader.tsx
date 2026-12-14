import { CATEGORIES } from '../../catalog/categories';
import { METHODS } from '../../catalog/methods';
import { Button } from '../../components/ui/Button';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';

export function MethodHeader() {
  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const loadExample = useMethodStore((s) => s.loadExample);
  const clearInputs = useMethodStore((s) => s.clearInputs);
  const showToast = useUIStore((s) => s.showToast);

  const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;
  const cat = CATEGORIES.find((c) => c.id === meta.catId);

  const handleLoadExample = () => {
    loadExample();
    showToast('Ejemplo restaurado');
  };

  return (
    <section className="bg-surface border border-border rounded-lg px-5 py-4 mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="flex-1 min-w-[240px]">
        <div className="text-xs font-semibold text-primary-text mb-1.5">
          {cat?.name ?? 'Investigación Operativa'}
        </div>
        <h1 className="font-display font-bold text-2xl leading-tight m-0 text-text-primary text-balance">
          {meta.id}. {meta.name}
        </h1>
        <p className="mt-1.5 mb-0 text-text-secondary text-sm max-w-[72ch]">{meta.desc}</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap no-export">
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
