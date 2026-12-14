import { describe, expect, it } from 'vitest';
import { METHODS } from '../../src/catalog/methods';
import { getDefaultInputForMethod } from '../../src/domain/examples/examples';
import type { NetworkInput } from '../../src/domain/types/network.types';
import type { NumericInput } from '../../src/domain/types/numeric.types';
import type { PLInput } from '../../src/domain/types/pl.types';
import type { ProjectInput } from '../../src/domain/types/project.types';
import type { TransportInput } from '../../src/domain/types/transport.types';
import { validateInput } from '../../src/domain/validation/validators';

describe('Validadores por tipo de método', () => {
  it('rechaza PL sin restricciones o método gráfico con ≠ 2 variables', () => {
    const m1 = METHODS[0]!;
    const pl = getDefaultInputForMethod(m1) as PLInput;
    expect(validateInput(m1, { ...pl, restricciones: [] }).valid).toBe(false);
    expect(validateInput(m1, { ...pl, z: [1, 2, 3], varNames: ['x1', 'x2', 'x3'] }).valid).toBe(false);
    expect(validateInput(m1, { ...pl, z: [Number.NaN, 5] }).valid).toBe(false);
  });

  it('rechaza transporte negativo o desbalanceado (salvo método 36)', () => {
    const m27 = METHODS[26]!;
    const m36 = METHODS[35]!;
    const tr = getDefaultInputForMethod(m27) as TransportInput;

    expect(validateInput(m27, { ...tr, oferta: [-5, 50, 40] }).valid).toBe(false);
    expect(validateInput(m27, { ...tr, oferta: [10, 50, 40] }).valid).toBe(false);
    expect(validateInput(m36, { ...tr, oferta: [10, 50, 40] }).valid).toBe(true);
  });

  it('rechaza red vacía, nodo inexistente o peso negativo en Dijkstra (método 38)', () => {
    const m38 = METHODS[37]!;
    const net = getDefaultInputForMethod(m38) as NetworkInput;

    expect(validateInput(m38, { ...net, aristas: [] }).valid).toBe(false);
    expect(validateInput(m38, { ...net, destino: 'Z' }).valid).toBe(false);
    expect(
      validateInput(m38, {
        ...net,
        aristas: [{ from: 'A', to: 'F', peso: -2, cap: 5 }],
      }).valid
    ).toBe(false);
  });

  it('rechaza proyecto con duraciones inválidas o a > m en PERT', () => {
    const m53 = METHODS[52]!;
    const m54 = METHODS[53]!;
    const proj = getDefaultInputForMethod(m53) as ProjectInput;

    expect(validateInput(m53, { ...proj, actividades: [] }).valid).toBe(false);
    expect(
      validateInput(m53, {
        ...proj,
        actividades: [{ ...proj.actividades[0]!, a: 8, m: 4, b: 10 }],
      }).valid
    ).toBe(false);
    expect(
      validateInput(m54, {
        ...proj,
        actividades: [{ ...proj.actividades[0]!, dur: 0 }],
      }).valid
    ).toBe(false);
  });

  it('rechaza parámetros numéricos con tolerancia ≤ 0 o iteraciones < 1', () => {
    const m20 = METHODS[19]!;
    const num = getDefaultInputForMethod(m20) as NumericInput;

    expect(validateInput(m20, { ...num, tolerancia: 0 }).valid).toBe(false);
    expect(validateInput(m20, { ...num, maxIter: 0 }).valid).toBe(false);
  });
});
