import { Select } from '../../components/ui/Select';

interface TransportSizeControlsProps {
  filas: number;
  cols: number;
  onResize: (newRows: number, newCols: number) => void;
}

export function TransportSizeControls({ filas, cols, onResize }: TransportSizeControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 mb-4">
      <div>
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Orígenes (m: 2-8)
        </label>
        <Select
          value={filas}
          onChange={(e) => onResize(Number.parseInt(e.target.value, 10), cols)}
          aria-label="Cantidad de orígenes"
        >
          {[2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n} orígenes
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Destinos (n: 2-8)
        </label>
        <Select
          value={cols}
          onChange={(e) => onResize(filas, Number.parseInt(e.target.value, 10))}
          aria-label="Cantidad de destinos"
        >
          {[2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n} destinos
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
