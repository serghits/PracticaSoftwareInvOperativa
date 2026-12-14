import { Button } from '../../components/ui/Button';
import type { ProjectActivity } from '../../domain/types/project.types';
import { ActivityRow } from './ActivityRow';

interface ActivityTableProps {
  activities: readonly ProjectActivity[];
  isPert: boolean;
  isCrashing: boolean;
  invalidKeys: readonly string[];
  onChangeActivity: (idx: number, patch: Partial<ProjectActivity>) => void;
  onDelete: (idx: number) => void;
  onAdd: () => void;
}

export function ActivityTable({
  activities,
  isPert,
  isCrashing,
  invalidKeys,
  onChangeActivity,
  onDelete,
  onAdd,
}: ActivityTableProps) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-text-secondary mb-1.5">
        Tabla de actividades
      </label>
      <div className="table-scroll mb-2.5">
        <table className="io-table">
          <thead>
            <tr>
              <th>Act.</th>
              <th>Predec.</th>
              {isPert ? (
                <>
                  <th>a</th>
                  <th>m</th>
                  <th>b</th>
                </>
              ) : (
                <th>Duración</th>
              )}
              {isCrashing ? (
                <>
                  <th>Dur. Tope</th>
                  <th>Costo/día</th>
                </>
              ) : (
                <th>Rec.</th>
              )}
              <th />
            </tr>
          </thead>
          <tbody>
            {activities.map((act, idx) => (
              <ActivityRow
                key={idx}
                act={act}
                idx={idx}
                isPert={isPert}
                isCrashing={isCrashing}
                invalidKeys={invalidKeys}
                onChangeActivity={onChangeActivity}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Button size="sm" onClick={onAdd}>
        <span className="material-symbols-outlined text-[16px]">add</span>
        <span>Agregar actividad</span>
      </Button>
    </div>
  );
}
