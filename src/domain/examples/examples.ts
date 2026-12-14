import type { AnyMethodInput, MethodMeta } from '../types/method.types';
import type { NetworkInput } from '../types/network.types';
import type { NumericInput } from '../types/numeric.types';
import type { PLInput } from '../types/pl.types';
import type { ProjectInput } from '../types/project.types';
import type { TransportInput } from '../types/transport.types';
import { cloneData } from '../utils/math';

export function getDefaultInputForMethod(meta: MethodMeta): AnyMethodInput {
  if (meta.type === 'pl') {
    if (meta.subType === 'binaria') {
      const data: PLInput = {
        objetivo: 'max',
        z: [12, 8, 15],
        varNames: ['x1', 'x2', 'x3'],
        enteras: [true, true, true],
        binarias: [true, true, true],
        restricciones: [
          { nombre: 'Presupuesto', coef: [4, 3, 6], op: '<=', rhs: 10 },
          { nombre: 'Personal', coef: [2, 2, 3], op: '<=', rhs: 5 },
        ],
      };
      return cloneData(data);
    }
    if (meta.subType === 'ple') {
      const data: PLInput = {
        objetivo: 'max',
        z: [5, 4],
        varNames: ['x1', 'x2'],
        enteras: meta.id === 15 ? [true, false] : [true, true],
        binarias: [false, false],
        restricciones: [
          { nombre: 'R1', coef: [1, 1], op: '<=', rhs: 5 },
          { nombre: 'R2', coef: [10, 6], op: '<=', rhs: 45 },
        ],
      };
      return cloneData(data);
    }
    if (meta.id === 4 || meta.id === 5 || meta.id === 8) {
      const data: PLInput = {
        objetivo: 'min',
        z: [4, 6],
        varNames: ['x1', 'x2'],
        enteras: [false, false],
        binarias: [false, false],
        restricciones: [
          { nombre: 'Demanda A', coef: [2, 1], op: '>=', rhs: 8 },
          { nombre: 'Demanda B', coef: [1, 2], op: '>=', rhs: 10 },
          { nombre: 'Mezcla', coef: [1, 1], op: '<=', rhs: 9 },
        ],
      };
      return cloneData(data);
    }
    const data: PLInput = {
      objetivo: 'max',
      z: [3, 5],
      varNames: ['x1', 'x2'],
      enteras: [false, false],
      binarias: [false, false],
      restricciones: [
        { nombre: 'Planta 1', coef: [1, 0], op: '<=', rhs: 4 },
        { nombre: 'Planta 2', coef: [0, 2], op: '<=', rhs: 12 },
        { nombre: 'Planta 3', coef: [3, 2], op: '<=', rhs: 18 },
      ],
    };
    return cloneData(data);
  }

  if (meta.type === 'transporte') {
    if (meta.id === 32 || meta.id === 33) {
      const data: TransportInput = {
        filas: 3,
        cols: 3,
        costos: [
          [8, 6, 7],
          [5, 9, 4],
          [7, 5, 6],
        ],
        oferta: [1, 1, 1],
        demanda: [1, 1, 1],
        capacidades: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1],
        ],
      };
      return cloneData(data);
    }
    if (meta.id === 36) {
      const data: TransportInput = {
        filas: 3,
        cols: 3,
        costos: [
          [4, 6, 8],
          [5, 3, 7],
          [6, 8, 4],
        ],
        oferta: [30, 40, 25],
        demanda: [25, 35, 20],
        capacidades: [
          [50, 50, 50],
          [50, 50, 50],
          [50, 50, 50],
        ],
      };
      return cloneData(data);
    }
    const data: TransportInput = {
      filas: 3,
      cols: 4,
      costos: [
        [8, 6, 10, 9],
        [9, 12, 13, 7],
        [14, 9, 16, 5],
      ],
      oferta: [35, 50, 40],
      demanda: [45, 20, 30, 30],
      capacidades: [
        [35, 35, 35, 35],
        [50, 50, 50, 50],
        [40, 40, 40, 40],
      ],
    };
    return cloneData(data);
  }

  if (meta.type === 'redes') {
    const data: NetworkInput = {
      origen: 'A',
      destino: 'F',
      dirigido: (meta.id >= 44 && meta.id <= 48) || meta.id === 38 || meta.id === 39 || meta.id === 40,
      aristas: [
        { from: 'A', to: 'B', peso: 4, cap: 10 },
        { from: 'A', to: 'C', peso: 2, cap: 8 },
        { from: 'B', to: 'C', peso: 1, cap: 5 },
        { from: 'B', to: 'D', peso: 5, cap: 7 },
        { from: 'C', to: 'D', peso: 8, cap: 6 },
        { from: 'C', to: 'E', peso: 10, cap: 9 },
        { from: 'D', to: 'E', peso: 2, cap: 4 },
        { from: 'D', to: 'F', peso: 6, cap: 8 },
        { from: 'E', to: 'F', peso: 3, cap: 10 },
      ],
    };
    return cloneData(data);
  }

  if (meta.type === 'proyectos') {
    const data: ProjectInput = {
      fechaObjetivo: 18,
      reduccionObjetivo: 3,
      actividades: [
        { nombre: 'A', pred: '-', dur: 4, a: 2, m: 4, b: 6, rec: 3, crashDur: 2, crashCosto: 120 },
        { nombre: 'B', pred: 'A', dur: 5, a: 3, m: 5, b: 7, rec: 4, crashDur: 3, crashCosto: 150 },
        { nombre: 'C', pred: 'A', dur: 3, a: 2, m: 3, b: 4, rec: 2, crashDur: 2, crashCosto: 90 },
        { nombre: 'D', pred: 'B,C', dur: 6, a: 4, m: 6, b: 10, rec: 5, crashDur: 4, crashCosto: 200 },
        { nombre: 'E', pred: 'D', dur: 3, a: 2, m: 3, b: 4, rec: 3, crashDur: 2, crashCosto: 110 },
      ],
    };
    return cloneData(data);
  }

  const data: NumericInput = {
    objetivo: 'min',
    a: 2,
    b: 2,
    c: 0,
    d: -8,
    e: -12,
    restriccion: 'x + y = 5',
    x0: 1,
    y0: 1,
    tolerancia: 0.001,
    maxIter: 8,
  };
  return cloneData(data);
}
