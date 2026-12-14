import { Button } from '../../components/ui/Button';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';

export function Header() {
  const historyCount = useHistoryStore((s) => s.items.length);
  const resetAll = useMethodStore((s) => s.resetAll);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setHistoryDrawerOpen = useUIStore((s) => s.setHistoryDrawerOpen);
  const openConfirmDialog = useUIStore((s) => s.openConfirmDialog);
  const showToast = useUIStore((s) => s.showToast);

  const handleReset = () => {
    openConfirmDialog(
      'Reiniciar todo',
      '¿Restaurar el método actual al ejemplo por defecto y limpiar errores?',
      () => {
        resetAll();
        showToast('Aplicación reiniciada');
      }
    );
  };

  return (
    <header className="app-header fixed top-0 left-0 right-0 h-[var(--header-h)] bg-surface-low border-b border-border z-50 flex items-center justify-between px-4 md:px-5 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? 'Plegar menú de métodos' : 'Desplegar menú de métodos'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface-high border border-border text-text-primary hover:bg-surface-highest transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined">{sidebarOpen ? 'menu_open' : 'menu'}</span>
        </button>

        <div className="brand-mark w-10 h-10 rounded-lg bg-accent text-white flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined">functions</span>
        </div>

        <div className="app-brand flex flex-col min-w-0">
          <span className="font-display font-bold text-[17px] leading-tight text-text-primary truncate">
            OptiGraf Lab
          </span>
          <span className="hidden md:block text-xs text-text-secondary truncate">
            Calculadora de IO · 59 métodos
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button onClick={() => setHistoryDrawerOpen(true)} aria-label="Abrir historial">
          <span className="material-symbols-outlined">history</span>
          <span className="hidden sm:inline">Historial</span>
          <span className="bg-accent text-white font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
            {historyCount}
          </span>
        </Button>

        <Button onClick={handleReset} title="Reiniciar todo" aria-label="Reiniciar todo">
          <span className="material-symbols-outlined">restart_alt</span>
          <span className="hidden md:inline">Reiniciar todo</span>
        </Button>
      </div>
    </header>
  );
}
