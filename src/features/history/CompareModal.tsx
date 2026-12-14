import { Modal } from '../../components/ui/Modal';
import { fmtNum } from '../../domain/utils/math';
import { useHistoryStore, type HistoryEntry } from '../../store/useHistoryStore';
import { useUIStore } from '../../store/useUIStore';
import { DiagramView } from '../diagram';

function CompareColumn({ entry, label }: { entry: HistoryEntry; label: string }) {
  const varsStr = Object.entries(entry.resultado.variables)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ');

  return (
    <div className="bg-surface-low border border-border rounded-lg p-3.5 min-w-0">
      <div className="text-xs font-semibold text-primary-text mb-1.5">{label}</div>
      <h3 className="m-0 mb-1 font-display font-bold text-base text-text-primary">{entry.nombre}</h3>
      <div className="text-[11px] text-text-disabled font-mono mb-2.5">{entry.fecha}</div>

      <div className="bg-surface border border-success-border rounded-md p-3 mb-3">
        <div className="font-display font-bold text-[15px] text-text-primary">
          Z* = {entry.resultado.valor}
        </div>
        {varsStr ? <div className="font-mono text-xs text-success mt-1">{varsStr}</div> : null}
      </div>

      <div className="text-xs text-text-secondary mb-2.5">
        <strong>Pasos realizados:</strong> {entry.pasos.length}
      </div>

      {entry.diagramData ? <DiagramView data={entry.diagramData} /> : null}
    </div>
  );
}

export function CompareModal() {
  const open = useUIStore((s) => s.compareModalOpen);
  const setOpen = useUIStore((s) => s.setCompareModalOpen);
  const items = useHistoryStore((s) => s.items);
  const selectedIds = useHistoryStore((s) => s.compareSelectedIds);

  const a = items.find((h) => h.id === selectedIds[0]);
  const b = items.find((h) => h.id === selectedIds[1]);

  if (!open || !a || !b) return null;

  const numA = Number.parseFloat(a.resultado.valor);
  const numB = Number.parseFloat(b.resultado.valor);
  const diffZ = Number.isFinite(numA) && Number.isFinite(numB) ? fmtNum(numB - numA) : 'Ver detalle';

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title={
        <>
          <span className="material-symbols-outlined text-primary-text">compare_arrows</span>
          <span>Comparación: {a.metodoNombre}</span>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <CompareColumn entry={a} label="Ejercicio A" />
        <CompareColumn entry={b} label="Ejercicio B" />
      </div>

      <div className="table-scroll">
        <table className="io-table">
          <thead>
            <tr>
              <th>Métrica</th>
              <th>Ejercicio A</th>
              <th>Ejercicio B</th>
              <th>Diferencia</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Resultado Z*</td>
              <td>{a.resultado.valor}</td>
              <td>{b.resultado.valor}</td>
              <td className="cell-updated">{diffZ}</td>
            </tr>
            <tr>
              <td>Iteraciones / Pasos</td>
              <td>{a.pasos.length}</td>
              <td>{b.pasos.length}</td>
              <td>{b.pasos.length - a.pasos.length}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
