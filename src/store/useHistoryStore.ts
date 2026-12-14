import { create } from 'zustand';
import type {
  AnyMethodInput,
  DiagramData,
  IterationStep,
  MethodMeta,
  SolverResult,
} from '../domain/types/method.types';
import { safeGetStorage, safeSetStorage } from '../hooks/useLocalStorage';
import { historyApi } from '../services/historyApi';
import { METHODS } from '../catalog/methods';
import { CATEGORIES } from '../catalog/categories';

export const HISTORY_STORAGE_KEY = 'optigraf_historial';

export interface HistoryEntry {
  id: string;
  fecha: string;
  nombre: string;
  metodoId: number;
  metodoNombre: string;
  categoria: string;
  datosEntrada: AnyMethodInput;
  resultado: {
    valor: string;
    variables: Record<string, number | string>;
    interpretacion: string;
  };
  pasos: IterationStep[];
  diagramData?: DiagramData;
}

interface HistoryState {
  items: HistoryEntry[];
  searchQuery: string;
  filterCategory: string;
  filterMethodId: string;
  compareMode: boolean;
  compareSelectedIds: string[];
  addEntry: (meta: MethodMeta, input: AnyMethodInput, result: SolverResult, customName?: string) => HistoryEntry;
  renameEntry: (id: string, newName: string) => void;
  removeEntry: (id: string) => void;
  clearAll: () => void;
  setSearchQuery: (q: string) => void;
  setFilterCategory: (cat: string) => void;
  setFilterMethodId: (methodId: string) => void;
  toggleCompareMode: () => void;
  toggleSelectCompare: (id: string) => 'added' | 'removed' | 'limit';
  clearCompareSelection: () => void;
  syncWithDatabase: () => Promise<void>;
}

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function loadInitialHistory(): HistoryEntry[] {
  try {
    const raw = safeGetStorage(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function persistHistory(items: HistoryEntry[]): void {
  safeSetStorage(HISTORY_STORAGE_KEY, JSON.stringify(items));
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: loadInitialHistory(),
  searchQuery: '',
  filterCategory: '',
  filterMethodId: '',
  compareMode: false,
  compareSelectedIds: [],

  addEntry: (meta, input, result, customName) => {
    const cat = CATEGORIES.find((c) => c.id === meta.catId)?.name ?? 'Investigación Operativa';
    const current = get().items;
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      fecha: formatNow(),
      nombre: customName?.trim() || `Ejercicio ${current.length + 1} - ${meta.short}`,
      metodoId: meta.id,
      metodoNombre: meta.name,
      categoria: cat,
      datosEntrada: JSON.parse(JSON.stringify(input)) as AnyMethodInput,
      resultado: {
        valor: result.optimalFormatted ?? '—',
        variables: result.variables ?? {},
        interpretacion: result.interpretation ?? '',
      },
      pasos: result.iterations ?? [],
      diagramData: result.diagramData,
    };
    const next = [entry, ...current];
    persistHistory(next);
    set({ items: next });
    void historyApi.save(entry);
    return entry;
  },

  renameEntry: (id, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const next = get().items.map((item) => (item.id === id ? { ...item, nombre: trimmed } : item));
    persistHistory(next);
    set({ items: next });
    void historyApi.rename(id, trimmed);
  },

  removeEntry: (id) => {
    const next = get().items.filter((item) => item.id !== id);
    const nextSel = get().compareSelectedIds.filter((x) => x !== id);
    persistHistory(next);
    set({ items: next, compareSelectedIds: nextSel });
    void historyApi.remove(id);
  },

  clearAll: () => {
    persistHistory([]);
    set({ items: [], compareSelectedIds: [], compareMode: false });
    void historyApi.clear();
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilterCategory: (filterCategory) => set({ filterCategory }),
  setFilterMethodId: (filterMethodId) => set({ filterMethodId }),

  toggleCompareMode: () =>
    set((s) => ({ compareMode: !s.compareMode, compareSelectedIds: [] })),

  toggleSelectCompare: (id) => {
    const selected = get().compareSelectedIds;
    if (selected.includes(id)) {
      set({ compareSelectedIds: selected.filter((x) => x !== id) });
      return 'removed';
    }
    if (selected.length >= 2) {
      return 'limit';
    }
    set({ compareSelectedIds: [...selected, id] });
    return 'added';
  },

  clearCompareSelection: () => set({ compareSelectedIds: [], compareMode: false }),

  syncWithDatabase: async () => {
    const remoteItems = await historyApi.list();
    if (!remoteItems) return;

    const initialRemoteIds = new Set(remoteItems.map((item) => item.id));
    const localOnlyItems = get().items.filter((item) => !initialRemoteIds.has(item.id));
    await Promise.all(localOnlyItems.map((item) => historyApi.save(item)));

    const refreshedRemoteItems = (await historyApi.list()) ?? remoteItems;
    const remoteIds = new Set(refreshedRemoteItems.map((item) => item.id));
    const currentLocalOnly = get().items.filter((item) => !remoteIds.has(item.id));
    const merged = [...refreshedRemoteItems, ...currentLocalOnly];
    persistHistory(merged);
    set({ items: merged });
  },
}));

export function getHistoryFilterMethods(): readonly MethodMeta[] {
  return METHODS;
}
