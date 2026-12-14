import { create } from 'zustand';
import { METHODS } from '../catalog/methods';
import { getDefaultInputForMethod } from '../domain/examples/examples';
import { runSolver } from '../domain/solvers/registry';
import type { AnyMethodInput, MethodMeta, SolverResult } from '../domain/types/method.types';
import type { NetworkInput } from '../domain/types/network.types';
import type { PLInput } from '../domain/types/pl.types';
import type { ProjectInput } from '../domain/types/project.types';
import type { TransportInput } from '../domain/types/transport.types';
import { validateInput } from '../domain/validation/validators';
import { safeGetStorage, safeSetStorage } from '../hooks/useLocalStorage';

const LAST_METHOD_KEY = 'optigraf_ultimo_metodo';

function resolveInitialMethod(): MethodMeta {
  const saved = Number.parseInt(safeGetStorage(LAST_METHOD_KEY) ?? '1', 10);
  return METHODS.find((m) => m.id === saved) ?? METHODS[0]!;
}

const initialMeta = resolveInitialMethod();
const initialInput = getDefaultInputForMethod(initialMeta);
const initialResult = runSolver(initialMeta, initialInput);

interface MethodState {
  currentMethodId: number;
  currentInput: AnyMethodInput;
  result: SolverResult | null;
  isStale: boolean;
  validationError: string | null;
  invalidKeys: string[];
  selectMethod: (id: number, customInput?: AnyMethodInput, customResult?: SolverResult) => void;
  updateInput: (nextInput: AnyMethodInput) => void;
  updateLiveDiagram: () => void;
  loadExample: () => void;
  clearInputs: () => void;
  calculate: () => SolverResult | null;
  resetAll: () => void;
}

export const useMethodStore = create<MethodState>((set, get) => ({
  currentMethodId: initialMeta.id,
  currentInput: initialInput,
  result: initialResult,
  isStale: false,
  validationError: null,
  invalidKeys: [],

  selectMethod: (id, customInput, customResult) => {
    const meta = METHODS.find((m) => m.id === id) ?? METHODS[0]!;
    safeSetStorage(LAST_METHOD_KEY, String(meta.id));
    const nextInput = customInput
      ? (JSON.parse(JSON.stringify(customInput)) as AnyMethodInput)
      : getDefaultInputForMethod(meta);

    if (customResult) {
      set({
        currentMethodId: meta.id,
        currentInput: nextInput,
        result: customResult,
        isStale: false,
        validationError: null,
        invalidKeys: [],
      });
      return;
    }

    const check = validateInput(meta, nextInput);
    const nextResult = check.valid ? runSolver(meta, nextInput) : null;
    set({
      currentMethodId: meta.id,
      currentInput: nextInput,
      result: nextResult,
      isStale: false,
      validationError: check.error,
      invalidKeys: check.invalidKeys,
    });
  },

  updateInput: (nextInput) => {
    set((state) => ({
      currentInput: nextInput,
      isStale: state.result !== null,
      validationError: null,
      invalidKeys: [],
    }));
  },

  updateLiveDiagram: () => {
    const { currentMethodId, currentInput, result } = get();
    const meta = METHODS.find((m) => m.id === currentMethodId);
    if (!meta || meta.diagram === 'none') return;
    const check = validateInput(meta, currentInput);
    if (!check.valid) return;
    const liveRes = runSolver(meta, currentInput);
    if (liveRes.ok && liveRes.diagramData && result) {
      set({
        result: {
          ...result,
          diagramData: liveRes.diagramData,
        },
      });
    }
  },

  loadExample: () => {
    const meta = METHODS.find((m) => m.id === get().currentMethodId) ?? METHODS[0]!;
    const example = getDefaultInputForMethod(meta);
    const nextResult = runSolver(meta, example);
    set({
      currentInput: example,
      result: nextResult,
      isStale: false,
      validationError: null,
      invalidKeys: [],
    });
  },

  clearInputs: () => {
    const { currentMethodId, currentInput } = get();
    const meta = METHODS.find((m) => m.id === currentMethodId);
    if (!meta) return;

    let cleared: AnyMethodInput = currentInput;
    if (meta.type === 'pl') {
      const d = currentInput as PLInput;
      cleared = {
        ...d,
        z: d.z.map(() => 0),
        restricciones: d.restricciones.map((r) => ({
          ...r,
          coef: r.coef.map(() => 0),
          rhs: 0,
        })),
      };
    } else if (meta.type === 'transporte') {
      const d = currentInput as TransportInput;
      cleared = {
        ...d,
        costos: d.costos.map((row) => row.map(() => 0)),
        oferta: d.oferta.map(() => 0),
        demanda: d.demanda.map(() => 0),
      };
    } else if (meta.type === 'redes') {
      const d = currentInput as NetworkInput;
      cleared = {
        ...d,
        aristas: d.aristas.map((a) => ({ ...a, peso: 0, cap: 0 })),
      };
    } else if (meta.type === 'proyectos') {
      const d = currentInput as ProjectInput;
      cleared = {
        ...d,
        actividades: d.actividades.map((a) => ({ ...a, dur: 1, a: 1, m: 1, b: 1 })),
      };
    }

    set({
      currentInput: cleared,
      validationError: null,
      invalidKeys: [],
      isStale: true,
    });
  },

  calculate: () => {
    const { currentMethodId, currentInput } = get();
    const meta = METHODS.find((m) => m.id === currentMethodId) ?? METHODS[0]!;
    const check = validateInput(meta, currentInput);
    if (!check.valid) {
      set({
        validationError: check.error,
        invalidKeys: check.invalidKeys,
      });
      return null;
    }

    const res = runSolver(meta, currentInput);
    if (!res.ok) {
      set({
        validationError: res.error ?? 'Error al resolver el modelo.',
        invalidKeys: [],
      });
      return null;
    }

    set({
      result: res,
      isStale: false,
      validationError: null,
      invalidKeys: [],
    });
    return res;
  },

  resetAll: () => {
    get().selectMethod(get().currentMethodId);
  },
}));
