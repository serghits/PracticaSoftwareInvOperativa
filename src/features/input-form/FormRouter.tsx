import type {
  AnyMethodInput,
  MethodMeta,
  NetworkInput,
  NumericInput,
  PLInput,
  ProjectInput,
  TransportInput,
} from '../../domain/types';
import { NetworkForm } from './NetworkForm';
import { NumericForm } from './NumericForm';
import { PLForm } from './PLForm';
import { ProjectForm } from './ProjectForm';
import { TransportForm } from './TransportForm';

interface FormRouterProps {
  meta: MethodMeta;
  input: AnyMethodInput;
  invalidKeys: readonly string[];
}

export function FormRouter({ meta, input, invalidKeys }: FormRouterProps) {
  if (meta.type === 'pl') {
    return <PLForm meta={meta} input={input as PLInput} invalidKeys={invalidKeys} />;
  }
  if (meta.type === 'transporte') {
    return <TransportForm meta={meta} input={input as TransportInput} invalidKeys={invalidKeys} />;
  }
  if (meta.type === 'redes') {
    return <NetworkForm meta={meta} input={input as NetworkInput} invalidKeys={invalidKeys} />;
  }
  if (meta.type === 'proyectos') {
    return <ProjectForm meta={meta} input={input as ProjectInput} invalidKeys={invalidKeys} />;
  }
  return <NumericForm input={input as NumericInput} invalidKeys={invalidKeys} />;
}
