import { api } from './client';

export const list = <T>(path: string) => api<T[]>(path);
export const create = <T>(path: string, body: unknown) => api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const update = <T>(path: string, body: unknown) => api<T>(path, { method: 'PUT', body: JSON.stringify(body) });

export const get = <T>(path: string) => api<T>(path);
export const remove = <T = { message: string }>(path: string) => api<T>(path, { method: 'DELETE' });
