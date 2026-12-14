import { Input } from '../../components/ui/Input';
import { fmtNum } from '../../domain/utils/math';

interface CostMatrixTableProps {
  filas: number;
  cols: number;
  costos: readonly (readonly number[])[];
  oferta: readonly number[];
  demanda: readonly number[];
  sumOferta: number;
  sumDemanda: number;
  invalidKeys: readonly string[];
  onChangeCost: (i: number, j: number, val: number) => void;
  onChangeSupply: (i: number, val: number) => void;
  onChangeDemand: (j: number, val: number) => void;
}

export function CostMatrixTable({
  filas,
  cols,
  costos,
  oferta,
  demanda,
  sumOferta,
  sumDemanda,
  invalidKeys,
  onChangeCost,
  onChangeSupply,
  onChangeDemand,
}: CostMatrixTableProps) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-text-secondary mb-1.5">
        Matriz de costos unitarios, oferta y demanda
      </label>
      <div className="table-scroll">
        <table className="io-table">
          <thead>
            <tr>
              <th>Origen \ Destino</th>
              {Array.from({ length: cols }, (_, j) => (
                <th key={j}>D{j + 1}</th>
              ))}
              <th>Oferta</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: filas }, (_, i) => (
              <tr key={i}>
                <td>
                  <strong>O{i + 1}</strong>
                </td>
                {Array.from({ length: cols }, (_, j) => {
                  const val = costos[i]?.[j] ?? 0;
                  return (
                    <td key={j}>
                      <Input
                        type="number"
                        step="any"
                        value={Number.isNaN(val) ? '' : val}
                        invalid={invalidKeys.includes(`cost-${i}-${j}`)}
                        onChange={(e) => onChangeCost(i, j, Number.parseFloat(e.target.value))}
                        className="min-w-[54px] px-1.5 py-1 text-xs"
                        aria-label={`Costo O${i + 1} a D${j + 1}`}
                      />
                    </td>
                  );
                })}
                <td>
                  <Input
                    type="number"
                    step="any"
                    value={Number.isNaN(oferta[i] ?? 0) ? '' : (oferta[i] ?? 0)}
                    invalid={invalidKeys.includes(`sup-${i}`)}
                    onChange={(e) => onChangeSupply(i, Number.parseFloat(e.target.value))}
                    className="min-w-[56px] px-1.5 py-1 text-xs border-primary-text"
                    aria-label={`Oferta O${i + 1}`}
                  />
                </td>
              </tr>
            ))}
            <tr>
              <td>
                <strong>Demanda</strong>
              </td>
              {Array.from({ length: cols }, (_, j) => {
                const val = demanda[j] ?? 0;
                return (
                  <td key={j}>
                    <Input
                      type="number"
                      step="any"
                      value={Number.isNaN(val) ? '' : val}
                      invalid={invalidKeys.includes(`dem-${j}`)}
                      onChange={(e) => onChangeDemand(j, Number.parseFloat(e.target.value))}
                      className="min-w-[56px] px-1.5 py-1 text-xs border-primary-text"
                      aria-label={`Demanda D${j + 1}`}
                    />
                  </td>
                );
              })}
              <td className="font-mono font-bold whitespace-nowrap">
                {fmtNum(sumOferta)} / {fmtNum(sumDemanda)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
