import { api } from './client';
import type { QuoteResult } from '../types';

export const calculateQuote = (body: unknown) => api<QuoteResult>('/quotes/calculate', { method: 'POST', body: JSON.stringify(body) });
export const saveQuote = (body: unknown) => api('/quotes', { method: 'POST', body: JSON.stringify(body) });

