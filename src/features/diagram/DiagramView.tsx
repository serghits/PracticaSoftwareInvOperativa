import type { DiagramData } from '../../domain/types/method.types';
import { BnBDiagram } from './BnBDiagram';
import { GraphicalDiagram } from './GraphicalDiagram';
import { NetworkDiagram } from './NetworkDiagram';
import { TransportDiagram } from './TransportDiagram';
import {
  AonDiagram,
  CrashingDiagram,
  GanttDiagram,
  ResourceHistogramDiagram,
} from './projectDiagrams';

export function DiagramView({ data }: { data?: DiagramData }) {
  if (!data) return null;

  return (
    <div className="bg-surface-low border border-border rounded-lg p-3 mb-4 overflow-x-auto flex justify-center items-center">
      {data.kind === 'grafico' ? (
        <GraphicalDiagram
          z={data.z}
          constraints={data.constraints}
          vertices={data.vertices}
          optimal={data.optimal}
        />
      ) : data.kind === 'bnb' ? (
        <BnBDiagram nodes={data.nodes} />
      ) : data.kind === 'transporte' ? (
        <TransportDiagram costos={data.costos} alloc={data.alloc} />
      ) : data.kind === 'redes' ? (
        <NetworkDiagram
          mode={data.mode}
          nodes={data.nodes}
          edges={data.edges}
          origen={data.origen}
          destino={data.destino}
          distances={data.distances}
        />
      ) : data.kind === 'gantt' ? (
        <GanttDiagram activities={data.activities} durTotal={data.durTotal} />
      ) : data.kind === 'aon' ? (
        <AonDiagram activities={data.activities} />
      ) : data.kind === 'histograma' ? (
        <ResourceHistogramDiagram activities={data.activities} durTotal={data.durTotal} />
      ) : data.kind === 'crashing' ? (
        <CrashingDiagram points={data.points} />
      ) : null}
    </div>
  );
}
