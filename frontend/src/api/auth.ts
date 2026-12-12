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


export async function setupStatus() {
  return api<{ needs_setup: boolean }>('/setup/status');
}

export async function runSetup(full_name: string, email: string, password: string) {
  return api<{ status: string }>('/setup', {
    method: 'POST',
    body: JSON.stringify({ full_name, email, password }),
  });
}
