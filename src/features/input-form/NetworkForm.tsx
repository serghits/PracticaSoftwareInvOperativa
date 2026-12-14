import { Select } from '../../components/ui/Select';
import type { MethodMeta } from '../../domain/types/method.types';
import type { NetworkEdge, NetworkInput } from '../../domain/types/network.types';
import { extractNodes } from '../../domain/utils/graph';
import { useMethodStore } from '../../store/useMethodStore';
import { EdgeTable } from './EdgeTable';

interface NetworkFormProps {
  meta: MethodMeta;
  input: NetworkInput;
  invalidKeys: readonly string[];
}

export function NetworkForm({ meta, input, invalidKeys }: NetworkFormProps) {
  const updateInput = useMethodStore((s) => s.updateInput);
  const nodes = extractNodes(input.aristas);
  const isFlow = meta.id >= 44 && meta.id <= 48;

  const handleChangeEdge = (idx: number, patch: Partial<NetworkEdge>) => {
    updateInput({
      ...input,
      aristas: input.aristas.map((e, i) => (i === idx ? { ...e, ...patch } : e)),
    });
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">Nodo origen</label>
          <Select
            value={input.origen}
            invalid={invalidKeys.includes('origen')}
            onChange={(e) => updateInput({ ...input, origen: e.target.value })}
            aria-label="Nodo origen"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">Nodo destino</label>
          <Select
            value={input.destino}
            invalid={invalidKeys.includes('destino')}
            onChange={(e) => updateInput({ ...input, destino: e.target.value })}
            aria-label="Nodo destino"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <EdgeTable
        edges={input.aristas}
        isFlow={isFlow}
        invalidKeys={invalidKeys}
        onChangeEdge={handleChangeEdge}
        onDelete={(idx) => {
          if (input.aristas.length <= 1) return;
          updateInput({ ...input, aristas: input.aristas.filter((_, i) => i !== idx) });
        }}
        onAdd={() =>
          updateInput({
            ...input,
            aristas: [
              ...input.aristas,
              { from: input.origen || 'A', to: input.destino || 'F', peso: 5, cap: 5 },
            ],
          })
        }
      />
    </div>
  );
}
