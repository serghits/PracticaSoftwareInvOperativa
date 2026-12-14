import { describe, expect, it } from 'vitest';
import { METHODS } from '../../src/catalog/methods';
import { getDefaultInputForMethod } from '../../src/domain/examples/examples';
import { runSolver } from '../../src/domain/solvers/registry';
import { validateInput } from '../../src/domain/validation/validators';

describe('Registro completo de los 59 métodos de IO', () => {
  it('contiene exactamente 59 métodos numerados del 1 al 59', () => {
    expect(METHODS).toHaveLength(59);
    METHODS.forEach((m, idx) => {
      expect(m.id).toBe(idx + 1);
    });
  });

  it.each(METHODS)('método $id ($fn): valida su ejemplo y resuelve sin error', (meta) => {
    const input = getDefaultInputForMethod(meta);
    const validation = validateInput(meta, input);
    expect(validation.valid).toBe(true);

    const result = runSolver(meta, input);
    expect(result.ok).toBe(true);
    expect(result.optimalFormatted).toBeTruthy();
    expect(result.iterations && result.iterations.length > 0).toBe(true);
  });
});
