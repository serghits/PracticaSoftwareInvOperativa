import type { AnyMethodInput, MethodMeta } from '../types/method.types';
import type { NetworkInput } from '../types/network.types';
import type { NumericInput } from '../types/numeric.types';
import type { PLInput } from '../types/pl.types';
import type { ProjectInput } from '../types/project.types';
import type { TransportInput } from '../types/transport.types';
import { extractNodes } from '../utils/graph';
import { EPS, fmtNum } from '../utils/math';

export interface ValidationOutcome {
  valid: boolean;
  error: string | null;
  invalidKeys: string[];
}

export function validatePL(input: PLInput, meta: MethodMeta): ValidationOutcome {
  const invalidKeys: string[] = [];
  input.z.forEach((v, idx) => {
    if (!Number.isFinite(v)) invalidKeys.push(`z-${idx}`);
  });
  if (invalidKeys.length > 0) {
    return { valid: false, error: 'Todos los coeficientes de la función objetivo Z deben ser números válidos.', invalidKeys };
  }
  if (!input.restricciones || input.restricciones.length === 0) {
    return { valid: false, error: 'Agrega al menos una restricción al modelo.', invalidKeys: ['restricciones'] };
  }
  if (meta.id === 1 && input.z.length !== 2) {
    return { valid: false, error: 'El Método gráfico requiere exactamente 2 variables de decisión.', invalidKeys: ['z-0'] };
  }

  for (let rIdx = 0; rIdx < input.restricciones.length; rIdx++) {
    const r = input.restricciones[rIdx]!;
    if (!r.nombre.trim()) invalidKeys.push(`r-${rIdx}-name`);
    r.coef.forEach((c, cIdx) => {
      if (!Number.isFinite(c)) invalidKeys.push(`r-${rIdx}-c-${cIdx}`);
    });
    if (!Number.isFinite(r.rhs)) invalidKeys.push(`r-${rIdx}-rhs`);
  }

  if (invalidKeys.length > 0) {
    return { valid: false, error: 'Hay restricciones con valores faltantes o no numéricos.', invalidKeys };
  }
  return { valid: true, error: null, invalidKeys: [] };
}

export function validateTransport(input: TransportInput, meta: MethodMeta): ValidationOutcome {
  const invalidKeys: string[] = [];
  for (let i = 0; i < input.filas; i++) {
    const sup = input.oferta[i];
    if (sup === undefined || !Number.isFinite(sup) || sup < 0) invalidKeys.push(`sup-${i}`);
    for (let j = 0; j < input.cols; j++) {
      const cost = input.costos[i]?.[j];
      if (cost === undefined || !Number.isFinite(cost)) invalidKeys.push(`cost-${i}-${j}`);
    }
  }
  for (let j = 0; j < input.cols; j++) {
    const dem = input.demanda[j];
    if (dem === undefined || !Number.isFinite(dem) || dem < 0) invalidKeys.push(`dem-${j}`);
  }
  if (invalidKeys.length > 0) {
    return { valid: false, error: 'Verifica que todos los costos, ofertas y demandas sean números válidos (oferta/demanda ≥ 0).', invalidKeys };
  }

  if (meta.id !== 36) {
    const sumO = input.oferta.slice(0, input.filas).reduce((a, b) => a + b, 0);
    const sumD = input.demanda.slice(0, input.cols).reduce((a, b) => a + b, 0);
    if (Math.abs(sumO - sumD) > EPS * 10) {
      return {
        valid: false,
        error: `El modelo está desbalanceado (Oferta ${fmtNum(sumO)} ≠ Demanda ${fmtNum(sumD)}). Usa "Balancear automáticamente".`,
        invalidKeys: [],
      };
    }
  }
  return { valid: true, error: null, invalidKeys: [] };
}

export function validateNetwork(input: NetworkInput, meta: MethodMeta): ValidationOutcome {
  const invalidKeys: string[] = [];
  if (!input.aristas || input.aristas.length === 0) {
    return { valid: false, error: 'Agrega al menos una arista a la red.', invalidKeys: ['aristas'] };
  }

  for (let idx = 0; idx < input.aristas.length; idx++) {
    const e = input.aristas[idx]!;
    if (!e.from.trim()) invalidKeys.push(`edge-${idx}-from`);
    if (!e.to.trim()) invalidKeys.push(`edge-${idx}-to`);
    if (!Number.isFinite(e.peso)) invalidKeys.push(`edge-${idx}-peso`);
    if (!Number.isFinite(e.cap) || e.cap < 0) invalidKeys.push(`edge-${idx}-cap`);
  }
  if (invalidKeys.length > 0) {
    return { valid: false, error: 'Completa los nodos y pesos/capacidades válidos en todas las aristas.', invalidKeys };
  }

  if (meta.id === 38) {
    for (let idx = 0; idx < input.aristas.length; idx++) {
      const e = input.aristas[idx]!;
      if (e.peso < 0) {
        return {
          valid: false,
          error: `Dijkstra no admite pesos negativos (${e.from} → ${e.to} = ${e.peso}). Cambia al método 39 (Bellman-Ford).`,
          invalidKeys: [`edge-${idx}-peso`],
        };
      }
    }
  }

  const nodes = extractNodes(input.aristas);
  if (!nodes.includes(input.origen) || !nodes.includes(input.destino)) {
    return {
      valid: false,
      error: 'El nodo origen y el nodo destino deben existir en las aristas de la red.',
      invalidKeys: ['origen', 'destino'],
    };
  }
  return { valid: true, error: null, invalidKeys: [] };
}

export function validateProject(input: ProjectInput, meta: MethodMeta): ValidationOutcome {
  const invalidKeys: string[] = [];
  if (!input.actividades || input.actividades.length === 0) {
    return { valid: false, error: 'Agrega al menos una actividad al proyecto.', invalidKeys: ['actividades'] };
  }

  const isPert = meta.subType === 'pert';
  for (let idx = 0; idx < input.actividades.length; idx++) {
    const act = input.actividades[idx]!;
    if (!act.nombre.trim()) invalidKeys.push(`act-${idx}-nombre`);
    if (isPert) {
      if (!Number.isFinite(act.a) || act.a <= 0) invalidKeys.push(`act-${idx}-a`);
      if (!Number.isFinite(act.m) || act.m <= 0) invalidKeys.push(`act-${idx}-m`);
      if (!Number.isFinite(act.b) || act.b <= 0) invalidKeys.push(`act-${idx}-b`);
      if (act.a > act.m || act.m > act.b) {
        return {
          valid: false,
          error: `En la actividad "${act.nombre}", debe cumplirse a ≤ m ≤ b con valores positivos.`,
          invalidKeys: [`act-${idx}-a`, `act-${idx}-m`, `act-${idx}-b`],
        };
      }
    } else if (!Number.isFinite(act.dur) || act.dur <= 0) {
      invalidKeys.push(`act-${idx}-dur`);
    }
  }

  if (invalidKeys.length > 0) {
    return { valid: false, error: 'Revisa los nombres y duraciones positivas en la tabla de actividades.', invalidKeys };
  }
  return { valid: true, error: null, invalidKeys: [] };
}

export function validateNumeric(input: NumericInput): ValidationOutcome {
  const invalidKeys: string[] = [];
  const fields: Array<[keyof NumericInput, number]> = [
    ['a', input.a],
    ['b', input.b],
    ['c', input.c],
    ['d', input.d],
    ['e', input.e],
    ['x0', input.x0],
    ['y0', input.y0],
    ['tolerancia', input.tolerancia],
    ['maxIter', input.maxIter],
  ];
  for (const [k, val] of fields) {
    if (!Number.isFinite(val)) invalidKeys.push(`num-${String(k)}`);
  }
  if (input.tolerancia <= 0) invalidKeys.push('num-tolerancia');
  if (input.maxIter < 1) invalidKeys.push('num-maxIter');

  if (invalidKeys.length > 0) {
    return {
      valid: false,
      error: 'Todos los parámetros numéricos deben ser válidos (tolerancia > 0, iteraciones ≥ 1).',
      invalidKeys,
    };
  }
  return { valid: true, error: null, invalidKeys: [] };
}

export function validateInput(meta: MethodMeta, input: AnyMethodInput): ValidationOutcome {
  if (meta.type === 'pl') return validatePL(input as PLInput, meta);
  if (meta.type === 'transporte') return validateTransport(input as TransportInput, meta);
  if (meta.type === 'redes') return validateNetwork(input as NetworkInput, meta);
  if (meta.type === 'proyectos') return validateProject(input as ProjectInput, meta);
  return validateNumeric(input as NumericInput);
}
