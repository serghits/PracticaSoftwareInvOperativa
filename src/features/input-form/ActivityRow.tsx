import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import type { ProjectActivity } from '../../domain/types/project.types';

interface ActivityRowProps {
  act: ProjectActivity;
  idx: number;
  isPert: boolean;
  isCrashing: boolean;
  invalidKeys: readonly string[];
  onChangeActivity: (idx: number, patch: Partial<ProjectActivity>) => void;
  onDelete: (idx: number) => void;
}

export function ActivityRow({
  act,
  idx,
  isPert,
  isCrashing,
  invalidKeys,
  onChangeActivity,
  onDelete,
}: ActivityRowProps) {
  return (
    <tr>
      <td>
        <Input
          type="text"
          value={act.nombre}
          invalid={invalidKeys.includes(`act-${idx}-nombre`)}
          onChange={(e) => onChangeActivity(idx, { nombre: e.target.value.trim() })}
          className="min-w-[46px] px-1.5 py-1 text-xs"
          aria-label={`Nombre actividad ${idx + 1}`}
        />
      </td>
      <td>
        <Input
          type="text"
          value={act.pred}
          placeholder="-"
          onChange={(e) => onChangeActivity(idx, { pred: e.target.value.trim() })}
          className="min-w-[60px] px-1.5 py-1 text-xs"
          aria-label={`Predecesoras ${act.nombre}`}
        />
      </td>
      {isPert ? (
        (['a', 'm', 'b'] as const).map((field) => (
          <td key={field}>
            <Input
              type="number"
              step="any"
              value={Number.isNaN(act[field]) ? '' : act[field]}
              invalid={invalidKeys.includes(`act-${idx}-${field}`)}
              onChange={(e) =>
                onChangeActivity(idx, { [field]: Number.parseFloat(e.target.value) })
              }
              className="min-w-[48px] px-1.5 py-1 text-xs"
              aria-label={`${act.nombre} tiempo ${field}`}
            />
          </td>
        ))
      ) : (
        <td>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(act.dur) ? '' : act.dur}
            invalid={invalidKeys.includes(`act-${idx}-dur`)}
            onChange={(e) => onChangeActivity(idx, { dur: Number.parseFloat(e.target.value) })}
            className="min-w-[54px] px-1.5 py-1 text-xs"
            aria-label={`Duración ${act.nombre}`}
          />
        </td>
      )}
      {isCrashing ? (
        <>
          <td>
            <Input
              type="number"
              step="any"
              value={Number.isNaN(act.crashDur) ? '' : act.crashDur}
              onChange={(e) =>
                onChangeActivity(idx, { crashDur: Number.parseFloat(e.target.value) })
              }
              className="min-w-[54px] px-1.5 py-1 text-xs"
              aria-label={`Duración tope ${act.nombre}`}
            />
          </td>
          <td>
            <Input
              type="number"
              step="any"
              value={Number.isNaN(act.crashCosto) ? '' : act.crashCosto}
              onChange={(e) =>
                onChangeActivity(idx, { crashCosto: Number.parseFloat(e.target.value) })
              }
              className="min-w-[58px] px-1.5 py-1 text-xs"
              aria-label={`Costo compresión ${act.nombre}`}
            />
          </td>
        </>
      ) : (
        <td>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(act.rec) ? '' : act.rec}
            onChange={(e) => onChangeActivity(idx, { rec: Number.parseFloat(e.target.value) })}
            className="min-w-[48px] px-1.5 py-1 text-xs"
            aria-label={`Recursos ${act.nombre}`}
          />
        </td>
      )}
      <td>
        <Button
          size="icon"
          onClick={() => onDelete(idx)}
          aria-label={`Eliminar actividad ${act.nombre}`}
        >
          <span className="material-symbols-outlined text-error text-[16px]">delete</span>
        </Button>
      </td>
    </tr>
  );
}
