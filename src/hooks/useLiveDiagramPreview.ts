import { useEffect } from 'react';
import { useMethodStore } from '../store/useMethodStore';
import { useDebouncedValue } from './useDebouncedValue';

export function useLiveDiagramPreview() {
  const currentInput = useMethodStore((s) => s.currentInput);
  const updateLiveDiagram = useMethodStore((s) => s.updateLiveDiagram);
  const debouncedInput = useDebouncedValue(currentInput, 300);

  useEffect(() => {
    updateLiveDiagram();
  }, [debouncedInput, updateLiveDiagram]);
}
