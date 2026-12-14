import { useState } from 'react';
import { CATEGORIES } from '../../catalog/categories';
import { METHODS } from '../../catalog/methods';
import { Input } from '../../components/ui/Input';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';

export function Sidebar() {
  const [search, setSearch] = useState('');
  const [collapsedCats, setCollapsedCats] = useState<Record<number, boolean>>({
    2: true,
    3: true,
    4: true,
    5: true,
  });

  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const selectMethod = useMethodStore((s) => s.selectMethod);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const query = search.trim().toLowerCase();

  const handleToggleCat = (catId: number) => {
    setCollapsedCats((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleSelectMethod = (id: number, catId: number) => {
    selectMethod(id);
    setCollapsedCats((prev) => ({ ...prev, [catId]: false }));
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen ? (
        <div
          className="fixed inset-0 bg-black/60 z-[35] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}
      <aside
        aria-label="Catálogo de 59 métodos"
        className={`fixed top-[var(--header-h)] left-0 bottom-0 w-[var(--sidebar-w)] bg-surface-low border-r border-border overflow-y-auto z-40 px-2.5 pt-3 pb-6 transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-1 pb-2.5 border-b border-border mb-2.5">
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar método (1-59)..."
            aria-label="Buscar método en catálogo"
          />
        </div>

        <nav className="flex flex-col gap-1.5">
          {CATEGORIES.map((cat) => {
            const catMethods = METHODS.filter(
              (m) =>
                m.catId === cat.id &&
                (!query || m.name.toLowerCase().includes(query) || String(m.id).includes(query))
            );
            if (query && catMethods.length === 0) return null;

            const hasActive = catMethods.some((m) => m.id === currentMethodId);
            const isCollapsed = !query && !hasActive && Boolean(collapsedCats[cat.id]);

            return (
              <div key={cat.id}>
                <button
                  type="button"
                  onClick={() => handleToggleCat(cat.id)}
                  aria-expanded={!isCollapsed}
                  className="w-full flex items-center justify-between gap-2 bg-surface border border-border text-text-primary px-2.5 py-2 rounded-lg cursor-pointer font-display font-semibold text-[13px] text-left hover:bg-surface-high transition-colors"
                >
                  <span className="truncate">{cat.name}</span>
                  <span
                    className={`material-symbols-outlined text-text-secondary text-[18px] transition-transform duration-150 ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {!isCollapsed ? (
                  <ul className="list-none my-1 p-0 flex flex-col gap-0.5">
                    {catMethods.map((m) => {
                      const active = m.id === currentMethodId;
                      return (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectMethod(m.id, cat.id)}
                            aria-current={active ? 'page' : undefined}
                            className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md cursor-pointer font-body text-[13px] text-left transition-colors ${
                              active
                                ? 'bg-accent text-white font-bold'
                                : 'bg-transparent text-text-secondary hover:bg-surface-high hover:text-text-primary'
                            }`}
                          >
                            <span
                              className={`w-[22px] h-[22px] rounded-full font-mono text-[11px] font-semibold inline-flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-surface-high text-primary-text'
                              }`}
                            >
                              {m.id}
                            </span>
                            <span className="truncate">{m.short}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
