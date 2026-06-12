import { describe, expect, it } from 'vitest';
import { buildScenarios, calculatePreview, defaultQuoteInput, parseConsoleCommand } from './pricing';

describe('pricing console utilities', () => {
  it('uses the reference console defaults', () => {
    expect(defaultQuoteInput.tva_percent).toBe(21);
    expect(defaultQuoteInput.cota_dividende_percent).toBe(16);
    expect(defaultQuoteInput.risc_incasare_percent).toBe(2);
    expect(defaultQuoteInput.regim_fiscal).toBe('profit');
    expect(defaultQuoteInput.marja_dorita_percent).toBe(25);
  });

  it('builds break-even, target and benchmark scenarios', () => {
    const input = { ...defaultQuoteInput, cantitate: 100, pret_benchmark_per_unitate: 10, oferta_fara_tva: 1000 };
    const result = calculatePreview(input);
    const scenarios = buildScenarios(input, result);

    expect(scenarios.map((item) => item.id)).toEqual(['break_even', 'minimum', 'target', 'strong', 'benchmark']);
    expect(scenarios[0].price).toBe(result.break_even_price);
    expect(scenarios[2].price).toBe(result.recommended_price);
    expect(scenarios[4].price).toBe(1000);
  });

  it('parses console commands that update numeric fields', () => {
    expect(parseConsoleCommand('pret 6000')).toEqual({ type: 'set', field: 'oferta_fara_tva', value: 6000 });
    expect(parseConsoleCommand('profit 30')).toEqual({ type: 'set', field: 'marja_dorita_percent', value: 30 });
    expect(parseConsoleCommand('ocupare 50')).toEqual({ type: 'set', field: 'ocupare_zi_percent', value: 50 });
  });

  it('parses console action commands', () => {
    expect(parseConsoleCommand('recomandat')).toEqual({ type: 'recommended' });
    expect(parseConsoleCommand('impozit profit')).toEqual({ type: 'tax_regime', value: 'profit' });
    expect(parseConsoleCommand('calcul nou')).toEqual({ type: 'reset' });
  });
});

