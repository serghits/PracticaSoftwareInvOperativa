import { Input } from '../../components/ui/Input';
import type { MethodMeta } from '../../domain/types/method.types';
import type { ProjectActivity, ProjectInput } from '../../domain/types/project.types';
import { useMethodStore } from '../../store/useMethodStore';
import { ActivityTable } from './ActivityTable';

interface ProjectFormProps {
  meta: MethodMeta;
  input: ProjectInput;
  invalidKeys: readonly string[];
}

export function ProjectForm({ meta, input, invalidKeys }: ProjectFormProps) {
  const updateInput = useMethodStore((s) => s.updateInput);
  const isPert = meta.subType === 'pert';
  const isCrashing = meta.subType === 'crashing';

  const handleChangeActivity = (idx: number, patch: Partial<ProjectActivity>) => {
    updateInput({
      ...input,
      actividades: input.actividades.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    });
  };

  const handleAdd = () => {
    const nextChar = String.fromCharCode(65 + input.actividades.length);
    updateInput({
      ...input,
      actividades: [
        ...input.actividades,
        {
          nombre: nextChar,
          pred: '-',
          dur: 4,
          a: 2,
          m: 4,
          b: 6,
          rec: 2,
          crashDur: 2,
          crashCosto: 100,
        },
      ],
    });
  };

  return (
    <div>
      {meta.id === 59 ? (
        <div className="mb-4">
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Fecha objetivo del proyecto (días/semanas)
          </label>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(input.fechaObjetivo) ? '' : input.fechaObjetivo}
            onChange={(e) =>
              updateInput({ ...input, fechaObjetivo: Number.parseFloat(e.target.value) })
            }
            aria-label="Fecha objetivo"
          />
        </div>
      ) : null}

      {isCrashing ? (
        <div className="mb-4">
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Días a comprimir (reducción objetivo)
          </label>
          <Input
            type="number"
            step="1"
            min="1"
            value={Number.isNaN(input.reduccionObjetivo) ? '' : input.reduccionObjetivo}
            onChange={(e) =>
              updateInput({ ...input, reduccionObjetivo: Number.parseFloat(e.target.value) })
            }
            aria-label="Días a comprimir"
          />
        </div>
      ) : null}

      <ActivityTable
        activities={input.actividades}
        isPert={isPert}
        isCrashing={isCrashing}
        invalidKeys={invalidKeys}
        onChangeActivity={handleChangeActivity}
        onDelete={(idx) => {
          if (input.actividades.length <= 1) return;
          updateInput({ ...input, actividades: input.actividades.filter((_, i) => i !== idx) });
        }}
        onAdd={handleAdd}
      />
    </div>
  );
}
