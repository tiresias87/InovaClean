import { api } from './client';
import type { QuoteResult } from '../types';

// Serverul trimite sumele (Decimal) ca text, de ex. "76.00". Le transformam in numere,
// altfel adunari precum transport + extra devin concatenari de text.
export function normalizeQuoteResult(raw: Record<string, unknown>): QuoteResult {
  const entries = Object.entries(raw).map(([key, value]) => {
    if (key === 'margin_status' || typeof value !== 'string' || value.trim() === '') return [key, value];
    const parsed = Number(value);
    return [key, Number.isFinite(parsed) ? parsed : value];
  });
  return Object.fromEntries(entries) as QuoteResult;
}

export const calculateQuote = (body: unknown) =>
  api<Record<string, unknown>>('/quotes/calculate', { method: 'POST', body: JSON.stringify(body) }).then(normalizeQuoteResult);
export const saveQuote = (body: unknown) => api('/quotes', { method: 'POST', body: JSON.stringify(body) });
