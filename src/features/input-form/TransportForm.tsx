import type { MethodMeta } from '../../domain/types/method.types';
import type { TransportInput } from '../../domain/types/transport.types';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';
import { CostMatrixTable } from './CostMatrixTable';
import { TransportBalanceStatus } from './TransportBalanceStatus';
import { TransportSizeControls } from './TransportSizeControls';

interface TransportFormProps {
  meta: MethodMeta;
  input: TransportInput;
  invalidKeys: readonly string[];
}

export function TransportForm({ meta, input, invalidKeys }: TransportFormProps) {
  const updateInput = useMethodStore((s) => s.updateInput);
  const showToast = useUIStore((s) => s.showToast);

  const sumOferta = input.oferta.slice(0, input.filas).reduce((a, b) => a + (Number(b) || 0), 0);
  const sumDemanda = input.demanda.slice(0, input.cols).reduce((a, b) => a + (Number(b) || 0), 0);
  const balanced = Math.abs(sumOferta - sumDemanda) < 1e-6;

  const resizeMatrix = (newRows: number, newCols: number) => {
    const costos = Array.from({ length: newRows }, (_, i) =>
      Array.from({ length: newCols }, (_, j) => input.costos[i]?.[j] ?? i + j + 2)
    );
    const oferta = Array.from({ length: newRows }, (_, i) => input.oferta[i] ?? 20);
    const demanda = Array.from({ length: newCols }, (_, j) => input.demanda[j] ?? 20);
    const capacidades = Array.from({ length: newRows }, (_, i) =>
      Array.from({ length: newCols }, (_, j) => input.capacidades[i]?.[j] ?? 50)
    );
    updateInput({ filas: newRows, cols: newCols, costos, oferta, demanda, capacidades });
  };

  const handleAutoBalance = () => {
    const diff = sumOferta - sumDemanda;
    if (diff > 0) {
      updateInput({
        ...input,
        cols: input.cols + 1,
        costos: input.costos.map((r) => [...r, 0]),
        demanda: [...input.demanda, diff],
        capacidades: input.capacidades.map((r) => [...r, diff]),
      });
    } else if (diff < 0) {
      const absDiff = Math.abs(diff);
      updateInput({
        ...input,
        filas: input.filas + 1,
        costos: [...input.costos, Array.from({ length: input.cols }, () => 0)],
        oferta: [...input.oferta, absDiff],
        capacidades: [...input.capacidades, Array.from({ length: input.cols }, () => absDiff)],
      });
    }
    showToast('Se agregó fila/columna ficticia con costo 0');
  };

  return (
    <div>
      <TransportSizeControls filas={input.filas} cols={input.cols} onResize={resizeMatrix} />

      <TransportBalanceStatus
        balanced={balanced}
        isUnbalancedMethod={meta.id === 36}
        sumOferta={sumOferta}
        sumDemanda={sumDemanda}
        onAutoBalance={handleAutoBalance}
      />

      <CostMatrixTable
        filas={input.filas}
        cols={input.cols}
        costos={input.costos}
        oferta={input.oferta}
        demanda={input.demanda}
        sumOferta={sumOferta}
        sumDemanda={sumDemanda}
        invalidKeys={invalidKeys}
        onChangeCost={(i, j, val) =>
          updateInput({
            ...input,
            costos: input.costos.map((row, ri) =>
              ri === i ? row.map((c, ci) => (ci === j ? val : c)) : row
            ),
          })
        }
        onChangeSupply={(i, val) =>
          updateInput({
            ...input,
            oferta: input.oferta.map((v, ri) => (ri === i ? val : v)),
          })
        }
        onChangeDemand={(j, val) =>
          updateInput({
            ...input,
            demanda: input.demanda.map((v, ci) => (ci === j ? val : v)),
          })
        }
      />
    </div>
  );
}
