import { METHODS } from '../../catalog/methods';
import { ErrorBox } from '../../components/ui/ErrorBox';
import { useLiveDiagramPreview } from '../../hooks/useLiveDiagramPreview';
import { useMethodStore } from '../../store/useMethodStore';
import { FormRouter } from './FormRouter';

export function InputForm() {
  const currentMethodId = useMethodStore((s) => s.currentMethodId);
  const currentInput = useMethodStore((s) => s.currentInput);
  const validationError = useMethodStore((s) => s.validationError);
  const invalidKeys = useMethodStore((s) => s.invalidKeys);
  useLiveDiagramPreview();

  const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;

  return (
    <section id="zonaB" className="bg-surface border border-border rounded-lg p-[18px]">
      <h2 className="font-display font-bold text-base m-0 mb-3.5 text-text-primary flex items-center gap-2">
        <span className="material-symbols-outlined text-primary-text">tune</span>
        <span>Datos de entrada</span>
      </h2>

      <FormRouter meta={meta} input={currentInput} invalidKeys={invalidKeys} />

      <ErrorBox message={validationError} />

    </section>
  );
}
