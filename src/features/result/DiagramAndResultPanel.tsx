import { useMethodStore } from '../../store/useMethodStore';
import { DiagramView } from '../diagram';
import { ResultCard } from './ResultCard';

export function DiagramAndResultPanel() {
  const diagramData = useMethodStore((s) => s.result?.diagramData);

  return (
    <section id="zonaD" className="bg-surface border border-border rounded-lg p-[18px]">
      <h2 className="font-display font-bold text-base m-0 mb-3.5 text-text-primary flex items-center gap-2">
        <span className="material-symbols-outlined text-primary-text">hub</span>
        <span>Diagrama y Resultado</span>
      </h2>
      <DiagramView data={diagramData} />
      <ResultCard />
    </section>
  );
}
