import { api } from './client';
import type { Quote, QuoteResult } from '../types';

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
export const saveQuote = (body: unknown) => api<Quote>('/quotes', { method: 'POST', body: JSON.stringify(body) });
export const updateQuote = (id: number, body: unknown) => api<Quote>(`/quotes/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const setQuoteStatus = (id: number, status: string) => api<Quote>(`/quotes/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
export const executeQuote = (id: number, body: { scheduled_start: string; scheduled_end: string; instructions?: string }) => api<Quote>(`/quotes/${id}/execute`, { method: 'POST', body: JSON.stringify(body) });
export const deleteQuote = (id: number) => api<{ message: string }>(`/quotes/${id}`, { method: 'DELETE' });
