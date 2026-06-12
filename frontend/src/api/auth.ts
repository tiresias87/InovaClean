import { api } from './client';
import type { User } from '../types';

export async function login(email: string, password: string) {
  return api<{ access_token: string; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function me() {
  return api<User>('/auth/me');
}

