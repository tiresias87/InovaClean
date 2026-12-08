import { describe, expect, it } from 'vitest';
import { normalizeQuoteResult } from '../api/quotes';
import { buildScenarios, calculatePreview, defaultQuoteInput, parseConsoleCommand, toApiInput } from './pricing';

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

  it('uses manual line items as benchmark and offer price', () => {
    const input = {
      ...defaultQuoteInput,
      lucrari: [
        { nume: 'Pardoseli hala', cantitate: 400, unitate: 'mp', pret_unitar: 4 },
        { nume: 'Geamuri', cantitate: 80, unitate: 'mp', pret_unitar: 10.5 },
      ],
    };
    const result = calculatePreview(input);

    expect(result.lines_total).toBe(2440);
    expect(result.benchmark_total).toBe(2440);
    expect(result.offer_without_vat).toBe(2440);
    expect(buildScenarios(input, result)[4].price).toBe(2440);
  });

  it('keeps a manual price over the line items total', () => {
    const input = { ...defaultQuoteInput, lucrari: [{ nume: 'Pavaje', cantitate: 100, unitate: 'mp', pret_unitar: 8 }], oferta_fara_tva: 750, manual_offer_override: true };
    const result = calculatePreview(input);

    expect(result.lines_total).toBe(800);
    expect(result.offer_without_vat).toBe(750);
  });

  it('names unnamed lines before sending them to the server', () => {
    const input = { ...defaultQuoteInput, lucrari: [{ nume: '  ', cantitate: 1, unitate: '', pret_unitar: 1 }] };
    expect(toApiInput(input).lucrari[0]).toEqual({ nume: 'Lucrare 1', cantitate: 1, unitate: 'mp', pret_unitar: 1 });
  });

  it('parses the add line console command', () => {
    expect(parseConsoleCommand('lucrare')).toEqual({ type: 'add_line' });
  });

  it('turns decimal strings from the server into numbers', () => {
    const result = normalizeQuoteResult({ transport_cost: '76.00', extra_cost: '0.00', margin_status: 'verde', warnings: [] });

    expect(result.transport_cost + result.extra_cost).toBe(76);
    expect(result.margin_status).toBe('verde');
  });
});
