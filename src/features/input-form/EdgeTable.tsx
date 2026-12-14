import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import type { NetworkEdge } from '../../domain/types/network.types';

interface EdgeTableProps {
  edges: readonly NetworkEdge[];
  isFlow: boolean;
  invalidKeys: readonly string[];
  onChangeEdge: (idx: number, patch: Partial<NetworkEdge>) => void;
  onDelete: (idx: number) => void;
  onAdd: () => void;
}

export function EdgeTable({
  edges,
  isFlow,
  invalidKeys,
  onChangeEdge,
  onDelete,
  onAdd,
}: EdgeTableProps) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-text-secondary mb-1.5">
        Aristas de la red
      </label>
      <div className="table-scroll mb-2.5">
        <table className="io-table">
          <thead>
            <tr>
              <th>Origen</th>
              <th>Destino</th>
              <th>{isFlow ? 'Capacidad' : 'Peso / Distancia'}</th>
              {isFlow ? <th>Costo</th> : null}
              <th />
            </tr>
          </thead>
          <tbody>
            {edges.map((edge, idx) => (
              <tr key={idx}>
                <td>
                  <Input
                    type="text"
                    value={edge.from}
                    invalid={invalidKeys.includes(`edge-${idx}-from`)}
                    onChange={(e) => onChangeEdge(idx, { from: e.target.value.trim() })}
                    className="min-w-[56px] px-1.5 py-1 text-xs"
                    aria-label={`Arista ${idx + 1} origen`}
                  />
                </td>
                <td>
                  <Input
                    type="text"
                    value={edge.to}
                    invalid={invalidKeys.includes(`edge-${idx}-to`)}
                    onChange={(e) => onChangeEdge(idx, { to: e.target.value.trim() })}
                    className="min-w-[56px] px-1.5 py-1 text-xs"
                    aria-label={`Arista ${idx + 1} destino`}
                  />
                </td>
                <td>
                  <Input
                    type="number"
                    step="any"
                    value={Number.isNaN(isFlow ? edge.cap : edge.peso) ? '' : isFlow ? edge.cap : edge.peso}
                    invalid={invalidKeys.includes(isFlow ? `edge-${idx}-cap` : `edge-${idx}-peso`)}
                    onChange={(e) => {
                      const val = Number.parseFloat(e.target.value);
                      onChangeEdge(idx, isFlow ? { cap: val } : { peso: val });
                    }}
                    className="min-w-[60px] px-1.5 py-1 text-xs"
                    aria-label={isFlow ? `Capacidad arista ${idx + 1}` : `Peso arista ${idx + 1}`}
                  />
                </td>
                {isFlow ? (
                  <td>
                    <Input
                      type="number"
                      step="any"
                      value={Number.isNaN(edge.peso) ? '' : edge.peso}
                      invalid={invalidKeys.includes(`edge-${idx}-peso`)}
                      onChange={(e) => onChangeEdge(idx, { peso: Number.parseFloat(e.target.value) })}
                      className="min-w-[56px] px-1.5 py-1 text-xs"
                      aria-label={`Costo arista ${idx + 1}`}
                    />
                  </td>
                ) : null}
                <td>
                  <Button size="icon" onClick={() => onDelete(idx)} aria-label={`Eliminar arista ${idx + 1}`}>
                    <span className="material-symbols-outlined text-error text-[16px]">delete</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button size="sm" onClick={onAdd}>
        <span className="material-symbols-outlined text-[16px]">add</span>
        <span>Agregar arista</span>
      </Button>
    </div>
  );
}
