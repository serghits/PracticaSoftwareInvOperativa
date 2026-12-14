import { Input } from '../../components/ui/Input';
import { Toggle } from '../../components/ui/Toggle';
import type { PLInput } from '../../domain/types/pl.types';

interface ObjectiveSectionProps {
  input: PLInput;
  invalidKeys: readonly string[];
  onChangeObjective: (objetivo: 'max' | 'min') => void;
  onChangeZ: (idx: number, val: number) => void;
}

export function ObjectiveSection({
  input,
  invalidKeys,
  onChangeObjective,
  onChangeZ,
}: ObjectiveSectionProps) {
  return (
    <>
      <div className="mb-4">
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Tipo de optimización
        </label>
        <Toggle
          value={input.objetivo}
          options={[
            { value: 'max', label: 'Maximizar Z' },
            { value: 'min', label: 'Minimizar Z' },
          ]}
          onChange={onChangeObjective}
          ariaLabel="Sentido de optimización"
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Función Objetivo (Z)
        </label>
        <div className={`grid gap-2.5 ${input.z.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {input.z.map((val, idx) => (
            <div key={idx}>
              <span className="block text-[11px] text-text-secondary mb-1">
                Coef. {input.varNames[idx]}
              </span>
              <Input
                type="number"
                step="any"
                value={Number.isNaN(val) ? '' : val}
                invalid={invalidKeys.includes(`z-${idx}`)}
                onChange={(e) => onChangeZ(idx, Number.parseFloat(e.target.value))}
                aria-label={`Coeficiente objetivo ${input.varNames[idx]}`}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
