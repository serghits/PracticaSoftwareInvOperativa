import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import type { ConstraintOperator, PLConstraint } from '../../domain/types/pl.types';

interface ConstraintTableProps {
  varNames: readonly string[];
  constraints: readonly PLConstraint[];
  invalidKeys: readonly string[];
  onChangeName: (rIdx: number, name: string) => void;
  onChangeCoef: (rIdx: number, cIdx: number, val: number) => void;
  onChangeOp: (rIdx: number, op: ConstraintOperator) => void;
  onChangeRhs: (rIdx: number, rhs: number) => void;
  onDelete: (rIdx: number) => void;
  onAdd: () => void;
}

export function ConstraintTable({
  varNames,
  constraints,
  invalidKeys,
  onChangeName,
  onChangeCoef,
  onChangeOp,
  onChangeRhs,
  onDelete,
  onAdd,
}: ConstraintTableProps) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-text-secondary mb-1.5">Restricciones</label>
      <div className="table-scroll mb-2.5">
        <table className="io-table">
          <thead>
            <tr>
              <th>Nombre</th>
              {varNames.map((v) => (
                <th key={v}>{v}</th>
              ))}
              <th>Op.</th>
              <th>RHS</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {constraints.map((r, rIdx) => (
              <tr key={rIdx}>
                <td>
                  <Input
                    type="text"
                    value={r.nombre}
                    invalid={invalidKeys.includes(`r-${rIdx}-name`)}
                    onChange={(e) => onChangeName(rIdx, e.target.value)}
                    className="min-w-[75px] px-1.5 py-1 text-xs"
                    aria-label={`Nombre restricción ${rIdx + 1}`}
                  />
                </td>
                {r.coef.map((c, cIdx) => (
                  <td key={cIdx}>
                    <Input
                      type="number"
                      step="any"
                      value={Number.isNaN(c) ? '' : c}
                      invalid={invalidKeys.includes(`r-${rIdx}-c-${cIdx}`)}
                      onChange={(e) => onChangeCoef(rIdx, cIdx, Number.parseFloat(e.target.value))}
                      className="min-w-[56px] px-1.5 py-1 text-xs"
                      aria-label={`${r.nombre} coeficiente ${varNames[cIdx]}`}
                    />
                  </td>
                ))}
                <td>
                  <Select
                    value={r.op}
                    onChange={(e) => onChangeOp(rIdx, e.target.value as ConstraintOperator)}
                    className="min-w-[56px] px-1.5 py-1 text-xs"
                    aria-label={`Operador ${r.nombre}`}
                  >
                    <option value="<=">≤</option>
                    <option value=">=">≥</option>
                    <option value="=">=</option>
                  </Select>
                </td>
                <td>
                  <Input
                    type="number"
                    step="any"
                    value={Number.isNaN(r.rhs) ? '' : r.rhs}
                    invalid={invalidKeys.includes(`r-${rIdx}-rhs`)}
                    onChange={(e) => onChangeRhs(rIdx, Number.parseFloat(e.target.value))}
                    className="min-w-[56px] px-1.5 py-1 text-xs"
                    aria-label={`RHS ${r.nombre}`}
                  />
                </td>
                <td>
                  <Button
                    size="icon"
                    onClick={() => onDelete(rIdx)}
                    aria-label={`Eliminar ${r.nombre}`}
                  >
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
        <span>Agregar restricción</span>
      </Button>
    </div>
  );
}
