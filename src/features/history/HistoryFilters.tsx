import { CATEGORIES } from '../../catalog/categories';
import { METHODS } from '../../catalog/methods';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';

interface HistoryFiltersProps {
  searchQuery: string;
  filterCategory: string;
  filterMethodId: string;
  onChangeSearch: (q: string) => void;
  onChangeCategory: (cat: string) => void;
  onChangeMethodId: (id: string) => void;
}

export function HistoryFilters({
  searchQuery,
  filterCategory,
  filterMethodId,
  onChangeSearch,
  onChangeCategory,
  onChangeMethodId,
}: HistoryFiltersProps) {
  return (
    <div className="px-4 py-3 border-b border-border flex flex-col gap-2 bg-surface">
      <Input
        type="text"
        value={searchQuery}
        onChange={(e) => onChangeSearch(e.target.value)}
        placeholder="Buscar por nombre..."
        aria-label="Buscar en historial"
      />
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={filterCategory}
          onChange={(e) => onChangeCategory(e.target.value)}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          value={filterMethodId}
          onChange={(e) => onChangeMethodId(e.target.value)}
          aria-label="Filtrar por método"
        >
          <option value="">Todos los métodos</option>
          {METHODS.map((m) => (
            <option key={m.id} value={String(m.id)}>
              {m.id}. {m.short}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
