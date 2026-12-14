import { METHODS } from '../../catalog/methods';
import { Button } from '../../components/ui/Button';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { useLiveDiagramPreview } from '../../hooks/useLiveDiagramPreview';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useMethodStore } from '../../store/useMethodStore';
import { useUIStore } from '../../store/useUIStore';
import { FormRouter } from './FormRouter';

export function InputForm() {
  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const currentInput = useMethodStore((s) => s.currentInput);
  const validationError = useMethodStore((s) => s.validationError);
  const invalidKeys = useMethodStore((s) => s.invalidKeys);
  const calculate = useMethodStore((s) => s.calculate);
  const addEntry = useHistoryStore((s) => s.addEntry);
  const showToast = useUIStore((s) => s.showToast);

  useLiveDiagramPreview();

  const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;

  const handleCalculate = () => {
    const res = calculate();
    if (res && res.ok) {
      addEntry(meta, currentInput, res);
      showToast('Calculado y guardado en historial');
    }
  };

  return (
    <section id="zonaB" className="bg-surface border border-border rounded-lg p-[18px]">
      <h2 className="font-display font-bold text-base m-0 mb-3.5 text-text-primary flex items-center gap-2">
        <span className="material-symbols-outlined text-primary-text">tune</span>
        <span>Datos de entrada</span>
      </h2>

      <FormRouter meta={meta} input={currentInput} invalidKeys={invalidKeys} />

      <ErrorBox message={validationError} />

      <Button
        variant="primary"
        onClick={handleCalculate}
        className="w-full h-11 text-sm no-export"
      >
        <span className="material-symbols-outlined">play_arrow</span>
        <span>CALCULAR</span>
      </Button>
    </section>
  );
}
