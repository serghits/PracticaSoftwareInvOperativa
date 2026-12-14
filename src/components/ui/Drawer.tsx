import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from './Button';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  ariaLabel: string;
  children: ReactNode;
}

export function Drawer({ open, onClose, title, ariaLabel, children }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const panel = drawerRef.current;
    const first = panel?.querySelector<HTMLElement>('button, input, select');
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panel) {
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled])'
          )
        );
        if (focusables.length === 0) return;
        const firstEl = focusables[0]!;
        const lastEl = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 bg-black/60 z-[60]"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-label={ariaLabel}
        aria-hidden={!open}
        className={`fixed top-0 right-0 bottom-0 w-full md:w-[var(--drawer-w)] bg-surface-low border-l border-border z-[70] flex flex-col transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="px-4 py-4 border-b border-border flex items-center justify-between gap-2.5">
          <div className="font-display font-bold text-[17px] text-text-primary flex items-center gap-2">
            {title}
          </div>
          <Button size="icon" variant="secondary" onClick={onClose} aria-label="Cerrar panel">
            <span className="material-symbols-outlined">close</span>
          </Button>
        </div>
        {children}
      </aside>
    </>
  );
}
