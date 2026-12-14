import { ProcedurePanel } from '../procedure/ProcedurePanel';
import { DiagramAndResultPanel } from './DiagramAndResultPanel';

export function OutputColumn() {
  return (
    <div className="flex flex-col gap-6 min-w-0">
      <ProcedurePanel />
      <DiagramAndResultPanel />
    </div>
  );
}
