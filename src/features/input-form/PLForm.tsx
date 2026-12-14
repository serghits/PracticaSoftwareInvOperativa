import type { MethodMeta } from '../../domain/types/method.types';
import type { ConstraintOperator, PLInput } from '../../domain/types/pl.types';
import { useMethodStore } from '../../store/useMethodStore';
import { ConstraintTable } from './ConstraintTable';
import { ObjectiveSection } from './ObjectiveSection';

interface PLFormProps {
  meta: MethodMeta;
  input: PLInput;
  invalidKeys: readonly string[];
}

export function PLForm({ meta, input, invalidKeys }: PLFormProps) {
  const updateInput = useMethodStore((s) => s.updateInput);
  const showIntCheckboxes = meta.subType === 'ple' || meta.subType === 'binaria';

  const handleToggleInt = (idx: number, checked: boolean) => {
    if (meta.subType === 'binaria') {
      updateInput({ ...input, binarias: input.binarias.map((v, i) => (i === idx ? checked : v)) });
    } else {
      updateInput({ ...input, enteras: input.enteras.map((v, i) => (i === idx ? checked : v)) });
    }
  };

  return (
    <div>
      <ObjectiveSection
        input={input}
        invalidKeys={invalidKeys}
        onChangeObjective={(objetivo) => updateInput({ ...input, objetivo })}
        onChangeZ={(idx, val) =>
          updateInput({ ...input, z: input.z.map((v, i) => (i === idx ? val : v)) })
        }
      />

      {showIntCheckboxes ? (
        <div className="mb-4">
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            {meta.subType === 'binaria' ? 'Variables binarias (0-1)' : 'Variables enteras'}
          </label>
          <div className="flex gap-3.5 flex-wrap">
            {input.varNames.map((vn, idx) => {
              const checked =
                meta.subType === 'binaria'
                  ? Boolean(input.binarias[idx])
                  : Boolean(input.enteras[idx]);
              return (
                <label
                  key={vn}
                  className="inline-flex items-center gap-1.5 text-[13px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => handleToggleInt(idx, e.target.checked)}
                    className="accent-accent"
                  />
                  <span className="font-mono">{vn}</span>
                </label>
              );
            })}
          </div>
        </div>
      ) : null}

      <ConstraintTable
        varNames={input.varNames}
        constraints={input.restricciones}
        invalidKeys={invalidKeys}
        onChangeName={(rIdx, nombre) =>
          updateInput({
            ...input,
            restricciones: input.restricciones.map((r, i) =>
              i === rIdx ? { ...r, nombre } : r
            ),
          })
        }
        onChangeCoef={(rIdx, cIdx, val) =>
          updateInput({
            ...input,
            restricciones: input.restricciones.map((r, i) =>
              i === rIdx
                ? { ...r, coef: r.coef.map((c, j) => (j === cIdx ? val : c)) }
                : r
            ),
          })
        }
        onChangeOp={(rIdx, op: ConstraintOperator) =>
          updateInput({
            ...input,
            restricciones: input.restricciones.map((r, i) => (i === rIdx ? { ...r, op } : r)),
          })
        }
        onChangeRhs={(rIdx, rhs) =>
          updateInput({
            ...input,
            restricciones: input.restricciones.map((r, i) => (i === rIdx ? { ...r, rhs } : r)),
          })
        }
        onDelete={(rIdx) => {
          if (input.restricciones.length <= 1) return;
          updateInput({
            ...input,
            restricciones: input.restricciones.filter((_, i) => i !== rIdx),
          });
        }}
        onAdd={() =>
          updateInput({
            ...input,
            restricciones: [
              ...input.restricciones,
              {
                nombre: `R${input.restricciones.length + 1}`,
                coef: input.z.map(() => 1),
                op: '<=',
                rhs: 10,
              },
            ],
          })
        }
      />
    </div>
  );
}
