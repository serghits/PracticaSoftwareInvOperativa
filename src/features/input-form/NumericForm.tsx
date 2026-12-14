import { Input } from '../../components/ui/Input';
import { Toggle } from '../../components/ui/Toggle';
import type { NumericInput } from '../../domain/types/numeric.types';
import { useMethodStore } from '../../store/useMethodStore';

interface NumericFormProps {
  input: NumericInput;
  invalidKeys: readonly string[];
}

export function NumericForm({ input, invalidKeys }: NumericFormProps) {
  const updateInput = useMethodStore((s) => s.updateInput);

  const setNum = (field: keyof NumericInput, val: string) => {
    updateInput({ ...input, [field]: Number.parseFloat(val) });
  };

  return (
    <div>
      <div className="mb-4">
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Tipo de optimización
        </label>
        <Toggle
          value={input.objetivo}
          options={[
            { value: 'min', label: 'Minimizar f(x,y)' },
            { value: 'max', label: 'Maximizar f(x,y)' },
          ]}
          onChange={(objetivo) => updateInput({ ...input, objetivo })}
          ariaLabel="Sentido de optimización no lineal"
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Función objetivo cuadrática: f(x,y) = ax² + by² + cxy + dx + ey
        </label>
        <div className="grid grid-cols-3 gap-2.5 mb-2">
          {(['a', 'b', 'c'] as const).map((k) => (
            <div key={k}>
              <span className="block text-[11px] text-text-secondary mb-1">
                {k === 'a' ? 'a (x²)' : k === 'b' ? 'b (y²)' : 'c (xy)'}
              </span>
              <Input
                type="number"
                step="any"
                value={Number.isNaN(input[k]) ? '' : input[k]}
                invalid={invalidKeys.includes(`num-${k}`)}
                onChange={(e) => setNum(k, e.target.value)}
                aria-label={`Coeficiente ${k}`}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {(['d', 'e'] as const).map((k) => (
            <div key={k}>
              <span className="block text-[11px] text-text-secondary mb-1">
                {k === 'd' ? 'd (x)' : 'e (y)'}
              </span>
              <Input
                type="number"
                step="any"
                value={Number.isNaN(input[k]) ? '' : input[k]}
                invalid={invalidKeys.includes(`num-${k}`)}
                onChange={(e) => setNum(k, e.target.value)}
                aria-label={`Coeficiente ${k}`}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-bold text-text-secondary mb-1.5">
          Restricción (para Lagrange / KKT / Cuadrática)
        </label>
        <Input
          type="text"
          value={input.restriccion}
          onChange={(e) => updateInput({ ...input, restriccion: e.target.value })}
          placeholder="ej. x + y = 5"
          aria-label="Restricción lineal"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Punto inicial x₀
          </label>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(input.x0) ? '' : input.x0}
            invalid={invalidKeys.includes('num-x0')}
            onChange={(e) => setNum('x0', e.target.value)}
            aria-label="Punto inicial x0"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Punto inicial y₀
          </label>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(input.y0) ? '' : input.y0}
            invalid={invalidKeys.includes('num-y0')}
            onChange={(e) => setNum('y0', e.target.value)}
            aria-label="Punto inicial y0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Tolerancia (ε)
          </label>
          <Input
            type="number"
            step="any"
            value={Number.isNaN(input.tolerancia) ? '' : input.tolerancia}
            invalid={invalidKeys.includes('num-tolerancia')}
            onChange={(e) => setNum('tolerancia', e.target.value)}
            aria-label="Tolerancia"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Iteraciones máx.
          </label>
          <Input
            type="number"
            step="1"
            min="1"
            max="30"
            value={Number.isNaN(input.maxIter) ? '' : input.maxIter}
            invalid={invalidKeys.includes('num-maxIter')}
            onChange={(e) => setNum('maxIter', e.target.value)}
            aria-label="Iteraciones máximas"
          />
        </div>
      </div>
    </div>
  );
}
